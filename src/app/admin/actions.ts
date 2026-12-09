"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { CONTENT_TAG, getDraft, readJson, writeJson } from "@/lib/cms";
import {
  checkLogin,
  endSession,
  getUsers,
  hashPassword,
  requireUser,
  saveUsers,
  startSession,
  type Role,
} from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { deleteLead, isLeadId, leadStatuses, updateLead } from "@/lib/leads";
import { findGroup, type GroupValue } from "@/lib/admin-groups";
import {
  partsSchema,
  sameStringShape,
  seedContent,
  type SiteContent,
} from "@/content/site-content";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

export async function login(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000) || !rateLimit(`login:${email}`, 10, 15 * 60_000)) {
    return { ok: false, error: "Too many attempts. Please wait 15 minutes and try again." };
  }
  const user = await checkLogin(email, password);
  if (!user) return { ok: false, error: "Wrong email or password." };
  await startSession(user.email);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

async function saveDraft(draft: SiteContent, by: string): Promise<void> {
  await writeJson("draft", { ...draft, updatedAt: new Date().toISOString(), updatedBy: by });
}

/** Saves one editor screen into the draft, after checking every value. */
export async function saveGroup(key: string, json: string): Promise<ActionResult> {
  const session = await requireUser();
  const draft = await getDraft();
  const group = findGroup(key, draft);
  if (!group) return { ok: false, error: "This page no longer exists." };

  let value: GroupValue;
  try {
    value = JSON.parse(json) as GroupValue;
  } catch {
    return { ok: false, error: "Could not read the changes." };
  }

  for (const locale of ["en", "hi"] as const) {
    for (const k of group.dict) {
      if (!sameStringShape(seedContent.dict[locale][k], value.dict?.[locale]?.[k])) {
        return { ok: false, error: `Text section "${k}" (${locale}) is incomplete.` };
      }
      (draft.dict[locale] as Record<string, unknown>)[k] = value.dict[locale][k];
    }
  }

  for (const k of group.parts) {
    const parsed = partsSchema.shape[k].safeParse(value.parts?.[k]);
    if (!parsed.success) return { ok: false, error: describe(k, parsed.error) };
    (draft as Record<string, unknown>)[k] = parsed.data;
  }

  if (group.documents) {
    const parsed = partsSchema.shape.documents.safeParse(
      (value.documents ?? []).map((d) => ({ ...d, page: group.slug })),
    );
    if (!parsed.success) return { ok: false, error: describe("documents", parsed.error) };
    draft.documents = [...draft.documents.filter((d) => d.page !== group.slug), ...parsed.data];
  }

  if (group.slug !== undefined) {
    const parsed = partsSchema.shape.sections.valueType.safeParse(value.sections ?? []);
    if (!parsed.success) return { ok: false, error: describe("sections", parsed.error) };
    draft.sections = { ...draft.sections, [group.slug]: parsed.data };
  }

  if ((group.pending || group.documents) && typeof value.showPending === "boolean") {
    const others = draft.hiddenNotices.filter((s) => s !== group.slug);
    draft.hiddenNotices = value.showPending ? others : [...others, group.slug!];
  }

  if (key.startsWith("page:")) {
    const parsed = partsSchema.shape.pages.element.safeParse({ ...value.page, slug: group.slug });
    if (!parsed.success) return { ok: false, error: describe("page", parsed.error) };
    draft.pages = draft.pages.map((p) => (p.slug === group.slug ? parsed.data : p));
  }

  await saveDraft(draft, session.name);
  return { ok: true, message: "Saved as draft. Preview it, then publish when ready." };
}

function describe(part: string, error: z.ZodError): string {
  const issue = error.issues[0];
  return `${part} → ${issue?.path.join(" → ") || "value"}: ${issue?.message ?? "invalid"}`;
}

export async function createPage(
  _prev: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  const draft = await getDraft();
  const title = String(form.get("title") ?? "").trim();
  const slug =
    String(form.get("slug") ?? "")
      .trim()
      .toLowerCase() ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const parsed = partsSchema.shape.pages.element.safeParse({
    slug,
    title: { en: title, hi: "" },
    lead: { en: "", hi: "" },
    inMenu: form.get("inMenu") === "on",
  });
  if (!title) return { ok: false, error: "Give the page a title." };
  if (!parsed.success) return { ok: false, error: describe("page", parsed.error) };
  if (draft.pages.some((p) => p.slug === slug))
    return { ok: false, error: "A page with that address already exists." };
  draft.pages.push(parsed.data);
  draft.sections[slug] = [];
  await saveDraft(draft, session.name);
  redirect(`/admin/edit/page:${slug}`);
}

export async function deletePage(slug: string): Promise<void> {
  const session = await requireUser("admin");
  const draft = await getDraft();
  draft.pages = draft.pages.filter((p) => p.slug !== slug);
  delete draft.sections[slug];
  await saveDraft(draft, session.name);
  redirect("/admin");
}

/** Makes the draft the live site and keeps a copy in the history. */
export async function publish(): Promise<ActionResult> {
  const session = await requireUser("admin");
  const draft = await readJson<SiteContent>("draft");
  if (!draft) return { ok: false, error: "There are no changes to publish." };
  const stamp = new Date().toISOString();
  const live = { ...draft, publishedAt: stamp, publishedBy: session.name };
  await writeJson(`history/${stamp.replace(/[:.]/g, "-")}`, live);
  await writeJson("published", live);
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
  return { ok: true, message: "Published. The website now shows your changes." };
}

/** Throws away unpublished changes. */
export async function discardDraft(): Promise<ActionResult> {
  await requireUser("admin");
  const live = await readJson<SiteContent>("published");
  await writeJson("draft", live ?? { ...seedContent, updatedAt: new Date().toISOString() });
  return { ok: true, message: "Unpublished changes discarded." };
}

/** Loads an earlier published version into the draft, ready to preview and publish. */
export async function restoreVersion(name: string): Promise<ActionResult> {
  const session = await requireUser("admin");
  if (!/^history\/[\w-]+$/.test(name)) return { ok: false, error: "Unknown version." };
  const version = await readJson<SiteContent>(name);
  if (!version) return { ok: false, error: "That version could not be found." };
  await saveDraft(version, session.name);
  return { ok: true, message: "Version loaded into the draft. Preview it, then publish." };
}

const newUser = z.object({
  name: z.string().trim().min(1, "Enter a name").max(100),
  email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
  role: z.enum(["admin", "editor"]),
  password: z.string().min(10, "Passwords need at least 10 characters").max(200),
});

export async function addUser(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  await requireUser("admin");
  const parsed = newUser.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  const users = await getUsers();
  if (users.some((u) => u.email === parsed.data.email))
    return { ok: false, error: "That email already has an account." };
  const { password, ...rest } = parsed.data;
  users.push({ ...rest, hash: hashPassword(password), createdAt: new Date().toISOString() });
  await saveUsers(users);
  return { ok: true, message: `Account created for ${rest.email}.` };
}

export async function removeUser(email: string): Promise<ActionResult> {
  const session = await requireUser("admin");
  if (email === session.email) return { ok: false, error: "You cannot remove your own account." };
  await saveUsers((await getUsers()).filter((u) => u.email !== email));
  return { ok: true, message: `Removed ${email}.` };
}

export async function setUserPassword(
  email: string,
  password: string,
  role?: Role,
): Promise<ActionResult> {
  const session = await requireUser();
  if (session.role !== "admin" && email !== session.email)
    return { ok: false, error: "Not allowed." };
  if (password.length < 10) return { ok: false, error: "Passwords need at least 10 characters." };
  const users = await getUsers();
  const user = users.find((u) => u.email === email);
  if (!user) return { ok: false, error: "No such account." };
  user.hash = hashPassword(password);
  if (role && session.role === "admin" && email !== session.email) user.role = role;
  await saveUsers(users);
  return { ok: true, message: "Password updated." };
}

/* ---------- Enquiries inbox ---------- */

export async function saveLead(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  await requireUser();
  const parsed = z
    .object({ id: z.string(), status: z.enum(leadStatuses), note: z.string().max(2000) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success || !isLeadId(parsed.data.id)) return { ok: false, error: "Invalid update." };
  try {
    await updateLead(parsed.data.id, parsed.data);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save." };
  }
  revalidatePath("/admin/enquiries");
  return { ok: true, message: "Saved." };
}

export async function removeLead(id: string): Promise<ActionResult> {
  await requireUser("admin");
  await deleteLead(id);
  revalidatePath("/admin/enquiries");
  return { ok: true, message: "Deleted." };
}
