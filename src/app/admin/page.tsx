import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDraft, listHistory, readJson, storageConfigured } from "@/lib/cms";
import { builtInGroups } from "@/lib/admin-groups";
import type { SiteContent } from "@/content/site-content";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { PublishBar, PublishHistory } from "@/components/admin/PublishBar";
import { ActionForm } from "@/components/admin/forms";
import { btnPrimary, input } from "@/components/admin/styles";
import { createPage } from "./actions";

export const metadata = { title: "Pages" };

const when = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(new Date(iso))
    : "never";

export default async function AdminHome() {
  const session = await requireUser();
  const [draft, savedDraft, live, history] = await Promise.all([
    getDraft(),
    readJson<SiteContent>("draft"),
    readJson<SiteContent & { publishedAt?: string; publishedBy?: string }>("published"),
    session.role === "admin" ? listHistory() : Promise.resolve([]),
  ]);
  const unpublished = Boolean(savedDraft && savedDraft.updatedAt !== live?.updatedAt);
  const viewPath = (slug?: string) => `/en${slug ? `/${slug}` : ""}`;

  return (
    <>
      <AdminHeader session={session} />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8">
        {!storageConfigured() && (
          <p role="alert" className="bg-crimson-50 text-crimson-800 rounded-2xl p-4 font-semibold">
            Storage is not connected, so changes cannot be saved. Connect a Vercel Blob store to the
            project.
          </p>
        )}

        <PublishBar
          isAdmin={session.role === "admin"}
          unpublished={unpublished}
          draftInfo={
            savedDraft
              ? `Draft saved ${when(savedDraft.updatedAt)} by ${savedDraft.updatedBy ?? "—"}`
              : "No draft changes yet"
          }
          liveInfo={
            live
              ? `Live version published ${when(live.publishedAt)} by ${live.publishedBy ?? "—"}`
              : "The site shows its original built-in content"
          }
        />

        <section aria-labelledby="pages" className="rounded-3xl bg-white p-6">
          <h1 id="pages" className="text-navy-900 text-2xl font-bold">
            Pages
          </h1>
          <p className="text-muted mt-1">
            Pick a page to edit its text in English and Hindi, its pictures and downloads, and add
            sections of your own.
          </p>
          <ul className="divide-line mt-6 divide-y">
            {builtInGroups.map((group) => (
              <li
                key={group.key}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span>
                  <span className="text-navy-900 block font-semibold">{group.label}</span>
                  <span className="text-muted block text-sm">{group.hint}</span>
                </span>
                <span className="flex gap-2">
                  {group.slug !== undefined && (
                    <a
                      href={`/api/admin/preview?path=${viewPath(group.slug)}`}
                      target="_blank"
                      className="text-navy-800 hover:bg-navy-50 rounded-full px-3 py-2 text-sm font-semibold"
                    >
                      Preview ↗
                    </a>
                  )}
                  <Link href={`/admin/edit/${group.key}`} className={btnPrimary}>
                    Edit
                  </Link>
                </span>
              </li>
            ))}
            {draft.pages.map((page) => (
              <li
                key={page.slug}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span>
                  <span className="text-navy-900 block font-semibold">
                    {page.title.en || page.slug}{" "}
                    <span className="bg-gold-100 ml-1 rounded-full px-2 py-0.5 text-xs">
                      Added page
                    </span>
                  </span>
                  <span className="text-muted block text-sm">/{page.slug}</span>
                </span>
                <span className="flex gap-2">
                  <a
                    href={`/api/admin/preview?path=${viewPath(page.slug)}`}
                    target="_blank"
                    className="text-navy-800 hover:bg-navy-50 rounded-full px-3 py-2 text-sm font-semibold"
                  >
                    Preview ↗
                  </a>
                  <Link href={`/admin/edit/page:${page.slug}`} className={btnPrimary}>
                    Edit
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="add-page" className="rounded-3xl bg-white p-6">
          <h2 id="add-page" className="text-navy-900 text-xl font-bold">
            Add a new page
          </h2>
          <p className="text-muted mt-1">
            For example “Transport”, “Fee Structure” or “Annual Day 2026”. You add its sections on
            the next screen.
          </p>
          <ActionForm
            action={createPage}
            className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
          >
            <label className="grid gap-1 text-sm font-semibold">
              Page title (English)
              <input name="title" required className={input} placeholder="Fee Structure" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Web address (optional)
              <input name="slug" className={input} placeholder="fee-structure" />
            </label>
            <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
              <input type="checkbox" name="inMenu" className="h-5 w-5" /> Show in main menu
            </label>
            <button type="submit" className={btnPrimary}>
              Add page
            </button>
          </ActionForm>
        </section>

        {session.role === "admin" && (
          <section aria-labelledby="history" className="rounded-3xl bg-white p-6">
            <h2 id="history" className="text-navy-900 text-xl font-bold">
              Published versions
            </h2>
            <p className="text-muted mt-1">
              Every publish is kept. Load an older version into the draft to undo changes.
            </p>
            <PublishHistory
              items={history.map((h) => ({
                name: h.pathname.replace(/\.json$/, "").replace(/^cms\//, ""),
                label: when(h.uploadedAt.toISOString()),
              }))}
            />
          </section>
        )}
      </main>
    </>
  );
}
