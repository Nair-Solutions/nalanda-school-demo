"use client";

import Link from "next/link";
import { upload } from "@vercel/blob/client";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { deletePage, saveGroup, type ActionResult } from "@/app/admin/actions";
import type { EditorPanel, GroupValue } from "@/lib/admin-groups";
import { buttonIcons, buttonStyles, galleryCategories, medalResults } from "@/content/site-content";
import { ActionButton, Message, btn, btnPrimary, btnQuiet, btnSecondary, input } from "./forms";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Obj = { [key: string]: Json };

const friendly: Record<string, string> = {
  en: "English",
  hi: "हिन्दी (Hindi)",
  src: "File",
  file: "File",
  href: "Link (https://… or /en/page)",
  sizeKb: "Size (KB, filled in on upload)",
  lead: "Introduction (under the title)",
  metaTitle: "Browser tab title (Google)",
  metaDescription: "Google description",
  width: "Width in pixels (filled in on upload)",
  height: "Height in pixels (filled in on upload)",
  className: "Class",
  ageGroup: "Age group (under)",
  weightKg: "Weight (kg)",
  inMenu: "Show in main menu",
  mapsPhotoCollections: "Google Maps photo links",
  heroImage: "Homepage hero picture",
  notices: "Notices (newest first, homepage strip)",
  school: "School details (used across the site)",
  facilities: "Facilities",
  gallery: "Gallery photos",
  achievements: "Achievements",
  results: "Results table",
  poster: "Poster image",
  items: "Files",
  alt: "Picture description (for screen readers)",
  officialName: "Official name",
  postalAddress: "Postal address",
  whatsapp: "WhatsApp number (with country code, e.g. +91…)",
  parentPortalUrl: "Parent portal link",
  existingWebsite: "Old website link",
  legacyGuidelinesUrl: "Old guidelines page link",
};

const label = (key: string) =>
  friendly[key] ?? key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

const enums: Record<string, readonly string[]> = {
  result: medalResults,
  category: galleryCategories,
  style: buttonStyles,
  icon: buttonIcons,
};
const hidden = new Set(["id", "page", "type"]);
const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
const newId = () => crypto.randomUUID().slice(0, 8);
const bi = () => ({ en: "", hi: "" });
const pic = () => ({ src: "", width: 0, height: 0, alt: bi(), caption: bi() });

/** New items for lists that may start empty. */
const templates: Record<string, () => Json> = {
  notices: () => ({ id: newId(), date: today(), title: bi(), href: "" }),
  documents: () => ({
    id: newId(),
    page: "",
    title: "",
    file: "",
    source: "Supplied by school",
    date: today(),
    sizeKb: 0,
  }),
  gallery: () => ({ id: newId(), category: "campus", title: bi(), ...pic() }),
  facilities: () => ({ id: newId(), name: bi(), description: bi(), photo: pic() }),
  results: () => ({ student: "", className: "", ageGroup: 0, weightKg: 0, result: "gold" }),
  items: () => ({ title: "", file: "", sizeKb: 0 }),
  mapsPhotoCollections: () => "",
  footerLinks: () => ({ label: bi(), href: "", icon: "arrow-right", style: "crimson" }),
  enquiryEmails: () => "",
  faqs: () => ({ id: newId(), question: bi(), keywords: "", answer: bi(), href: "" }),
};

const addLabel: Record<string, string> = {
  notices: "notice",
  documents: "document",
  gallery: "photo",
  facilities: "facility",
  results: "result",
  items: "file",
  mapsPhotoCollections: "link",
  footerLinks: "button or link",
  enquiryEmails: "email address",
  faqs: "question",
};

const sectionTemplates: Record<string, { label: string; make: () => Json }> = {
  text: { label: "Text", make: () => ({ id: newId(), type: "text", heading: bi(), body: bi() }) },
  image: { label: "Picture", make: () => ({ id: newId(), type: "image", ...pic() }) },
  documents: {
    label: "Downloads (PDFs etc.)",
    make: () => ({ id: newId(), type: "documents", heading: bi(), items: [] }),
  },
  button: {
    label: "Button link",
    make: () => ({
      id: newId(),
      type: "button",
      label: bi(),
      href: "",
      icon: "arrow-right",
      style: "crimson",
    }),
  },
};

function blank(value: Json): Json {
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        k === "id" ? newId() : k === "type" ? v : blank(v),
      ]),
    );
  }
  return value;
}

const isBi = (v: Json): v is { en: string; hi: string } =>
  !!v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).sort().join() === "en,hi";

function imageSize(file: File): Promise<{ width: number; height: number } | null> {
  if (!file.type.startsWith("image/")) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = URL.createObjectURL(file);
  });
}

function TextInput({
  name,
  value,
  onChange,
  lang,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  lang?: string;
}) {
  const long = value.length > 70 || /body|description|lead|blurb|caption|alt|address/i.test(name);
  return long ? (
    <textarea
      lang={lang}
      value={value}
      rows={Math.min(
        10,
        Math.max(2, Math.ceil(value.length / 70) + (value.match(/\n/g)?.length ?? 0)),
      )}
      onChange={(e) => onChange(e.target.value)}
      className={input}
    />
  ) : (
    <input lang={lang} value={value} onChange={(e) => onChange(e.target.value)} className={input} />
  );
}

function FileField({
  value,
  onChange,
  onUpload,
}: {
  value: string;
  onChange: (v: string) => void;
  onUpload: (file: File) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isImage = /\.(png|jpe?g|webp|gif|avif)$/i.test(value);
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${input} flex-1`}
          placeholder="Upload a file or paste a link"
        />
        <label className={`${btnSecondary} cursor-pointer`}>
          {busy ? "Uploading…" : "Upload"}
          <input
            type="file"
            className="sr-only"
            disabled={busy}
            accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              setError("");
              try {
                await onUpload(file);
              } catch (err) {
                setError((err as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-crimson-800 text-sm">
          {error}
        </p>
      )}
      {value && isImage && (
        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of whatever was uploaded
        <img src={value} alt="" className="h-28 w-auto self-start rounded-lg object-cover" />
      )}
      {value && !isImage && (
        <a href={value} target="_blank" className="text-navy-800 text-sm underline">
          Open current file ↗
        </a>
      )}
    </div>
  );
}

function Field({
  name,
  value,
  onChange,
}: {
  name: string;
  value: Json;
  onChange: (v: Json) => void;
}) {
  if (typeof value === "string") {
    if (enums[name]) {
      return (
        <select value={value} onChange={(e) => onChange(e.target.value)} className={input}>
          {enums[name].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
    }
    if (name === "date")
      return (
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={input}
        />
      );
    return <TextInput name={name} value={value} onChange={onChange} />;
  }
  if (typeof value === "number") {
    return (
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={input}
      />
    );
  }
  if (typeof value === "boolean") {
    return (
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5"
      />
    );
  }
  if (Array.isArray(value)) return <ListField name={name} value={value} onChange={onChange} />;
  if (isBi(value)) {
    return (
      <div className="grid gap-2 md:grid-cols-2">
        {(["en", "hi"] as const).map((l) => (
          <label key={l} className="grid gap-1">
            <span className="text-muted text-xs font-semibold">{label(l)}</span>
            <TextInput
              name={name}
              value={value[l]}
              lang={l}
              onChange={(v) => onChange({ ...value, [l]: v })}
            />
          </label>
        ))}
      </div>
    );
  }
  if (value && typeof value === "object") return <ObjectField value={value} onChange={onChange} />;
  return null;
}

function ObjectField({ value, onChange }: { value: Obj; onChange: (v: Obj) => void }) {
  const uploadInto = (key: string) => async (file: File) => {
    const size = await imageSize(file);
    const safe =
      file.name
        .toLowerCase()
        .replace(/[^a-z0-9.]+/g, "-")
        .replace(/\.{2,}/g, ".")
        .replace(/^[^a-z0-9]+/, "") || "file";
    const blob = await upload(`uploads/${safe}`, file, {
      access: "private",
      handleUploadUrl: "/api/admin/upload",
    });
    const next: Obj = { ...value, [key]: `/files/${blob.pathname.replace(/^uploads\//, "")}` };
    if (size && "width" in value) Object.assign(next, size);
    if ("sizeKb" in value) next.sizeKb = Math.max(1, Math.round(file.size / 1024));
    if ("title" in value && value.title === "") next.title = file.name.replace(/\.[^.]+$/, "");
    onChange(next);
  };
  const keys = Object.keys(value).filter((k) => !hidden.has(k));
  return (
    <div className="grid gap-4">
      {keys.map((key) => (
        <div key={key} className="grid gap-1">
          <span className="text-navy-900 text-sm font-semibold">{label(key)}</span>
          {(key === "src" || key === "file") && typeof value[key] === "string" ? (
            <FileField
              value={value[key] as string}
              onChange={(v) => onChange({ ...value, [key]: v })}
              onUpload={uploadInto(key)}
            />
          ) : (
            <Field
              name={key}
              value={value[key] ?? null}
              onChange={(v) => onChange({ ...value, [key]: v })}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function summary(item: Json, index: number): string {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const o = item as Obj;
    const pickText = (v: Json | undefined) =>
      isBi(v ?? null) ? (v as { en: string }).en : typeof v === "string" ? v : "";
    const text =
      pickText(o.title) ||
      pickText(o.name) ||
      pickText(o.heading) ||
      pickText(o.label) ||
      pickText(o.student);
    const kind = typeof o.type === "string" ? `${sectionTemplates[o.type]?.label ?? o.type}: ` : "";
    return `${index + 1}. ${kind}${text || "(untitled)"}`;
  }
  return `${index + 1}. ${String(item) || "(empty)"}`;
}

function ListField({
  name,
  value,
  onChange,
  addButtons,
}: {
  name: string;
  value: Json[];
  onChange: (v: Json[]) => void;
  addButtons?: ReactNode;
}) {
  const move = (from: number, to: number) => {
    const next = [...value];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  const add = () => {
    const make = templates[name];
    const item = make ? make() : value[0] !== undefined ? blank(value[0]) : "";
    onChange([...value, item]);
  };
  return (
    <div className="grid gap-3">
      {value.length === 0 && <p className="text-muted text-sm">Nothing here yet.</p>}
      {value.map((item, i) => (
        <div
          key={((item as Obj)?.id as string) ?? i}
          className="border-line rounded-2xl border bg-white p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-navy-900 font-semibold">{summary(item, i)}</span>
            <span className="flex gap-1">
              <button
                type="button"
                className={btnQuiet}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                className={btnQuiet}
                disabled={i === value.length - 1}
                onClick={() => move(i, i + 1)}
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className={`${btnQuiet} text-crimson-800`}
                onClick={() =>
                  window.confirm("Remove this item?") && onChange(value.filter((_, j) => j !== i))
                }
              >
                Remove
              </button>
            </span>
          </div>
          {typeof item === "string" ? (
            <TextInput
              name={name}
              value={item}
              onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))}
            />
          ) : (
            <Field
              name={name}
              value={item}
              onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))}
            />
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {addButtons ?? (
          <button type="button" className={btnSecondary} onClick={add}>
            + Add {addLabel[name] ?? "item"}
          </button>
        )}
      </div>
    </div>
  );
}

/** Dictionary text: English and Hindi side by side, same keys in both. */
function DictFields({
  en,
  hi,
  onChange,
}: {
  en: Obj;
  hi: Obj;
  onChange: (en: Obj, hi: Obj) => void;
}) {
  return (
    <div className="grid gap-4">
      {Object.keys(en).map((key) => {
        const e = en[key];
        const h = hi[key];
        if (typeof e === "string") {
          return (
            <div key={key} className="grid gap-1">
              <span className="text-navy-900 text-sm font-semibold">{label(key)}</span>
              <div className="grid gap-2 md:grid-cols-2">
                <TextInput
                  name={key}
                  value={e}
                  lang="en"
                  onChange={(v) => onChange({ ...en, [key]: v }, hi)}
                />
                <TextInput
                  name={key}
                  value={String(h ?? "")}
                  lang="hi"
                  onChange={(v) => onChange(en, { ...hi, [key]: v })}
                />
              </div>
            </div>
          );
        }
        return (
          <fieldset key={key} className="border-line rounded-2xl border p-4">
            <legend className="text-navy-900 px-2 font-bold">{label(key)}</legend>
            <DictFields
              en={e as Obj}
              hi={(h ?? {}) as Obj}
              onChange={(ne, nh) => onChange({ ...en, [key]: ne }, { ...hi, [key]: nh })}
            />
          </fieldset>
        );
      })}
    </div>
  );
}

const panelId = (title: string) => `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

function Panel({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <details open id={panelId(title)} className="group scroll-mt-28 rounded-3xl bg-white p-6">
      <summary className="text-navy-900 cursor-pointer text-xl font-bold">{title}</summary>
      {hint && <p className="text-muted mt-1 text-sm">{hint}</p>}
      <div className="mt-5">{children}</div>
    </details>
  );
}

export function Editor({
  groupKey,
  title,
  hint,
  previewPath,
  isAdmin,
  initial,
  panels,
}: {
  panels: EditorPanel[];
  groupKey: string;
  title: string;
  hint: string;
  previewPath: string | null;
  isAdmin: boolean;
  initial: GroupValue;
}) {
  const [value, setValue] = useState<GroupValue>(initial);
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [saving, startSave] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (patch: Partial<GroupValue>) => {
    setValue((v) => ({ ...v, ...patch }));
    setDirty(true);
    setResult(null);
  };
  const save = () =>
    startSave(async () => {
      const r = await saveGroup(groupKey, JSON.stringify(value));
      setResult(r);
      if (r.ok) setDirty(false);
    });

  const page = value.page;
  const pick = (obj: unknown, keys: string[]) =>
    Object.fromEntries(keys.map((k) => [k, (obj as Obj)[k]])) as Obj;
  const setDict = (section: string, en: Obj, hi: Obj) =>
    set({
      dict: {
        en: { ...value.dict.en, [section]: { ...(value.dict.en[section] as Obj), ...en } },
        hi: { ...value.dict.hi, [section]: { ...(value.dict.hi[section] as Obj), ...hi } },
      },
    });
  const jump = [
    ...(page ? ["Page details"] : []),
    ...(value.showPending !== undefined ? ["“Being updated” box"] : []),
    ...panels.map((p) => p.title),
    ...(value.documents ? ["Downloadable documents"] : []),
    ...(value.sections ? [page ? "Sections" : "Extra sections"] : []),
  ];

  return (
    <div className="grid gap-6">
      <div className="bg-navy-50/95 sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 backdrop-blur">
        <div>
          <Link href="/admin" className="text-navy-800 text-sm font-semibold hover:underline">
            ← All pages
          </Link>
          <h1 className="text-navy-900 text-2xl font-bold">{title}</h1>
          <p className="text-muted text-sm">{hint}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dirty && <span className="text-sm font-semibold text-[#6b4a0c]">Unsaved changes</span>}
          {previewPath !== null && (
            <a
              href={`/api/admin/preview?path=${previewPath}`}
              target="_blank"
              className={btnSecondary}
            >
              Preview ↗
            </a>
          )}
          <button type="button" onClick={save} disabled={saving || !dirty} className={btnPrimary}>
            {saving ? "Saving…" : "Save draft"}
          </button>
        </div>
      </div>
      <Message result={result} />

      <nav
        aria-label="Sections of this screen"
        className="flex flex-wrap items-center gap-2 text-sm"
      >
        <span className="text-muted font-semibold">Jump to:</span>
        {jump.map((t) => (
          <a
            key={t}
            href={`#${panelId(t)}`}
            className="text-navy-800 hover:bg-navy-100 rounded-full bg-white px-3 py-1.5 font-semibold"
          >
            {t}
          </a>
        ))}
        {previewPath !== null &&
          !["header", "footer", "school", "shared", "enquiries"].includes(groupKey) && (
            <span className="text-muted ml-auto">
              Header and footer are shared by every page:{" "}
              <Link href="/admin/edit/header" className="text-navy-800 font-semibold underline">
                edit header
              </Link>{" "}
              ·{" "}
              <Link href="/admin/edit/footer" className="text-navy-800 font-semibold underline">
                edit footer
              </Link>
            </span>
          )}
      </nav>

      {page && (
        <Panel title="Page details" hint="Title and introduction shown at the top of the page.">
          <ObjectField
            value={{ title: page.title, lead: page.lead, inMenu: page.inMenu }}
            onChange={(v) => set({ page: { ...page, ...(v as unknown as typeof page) } })}
          />
          <p className="text-muted mt-4 text-sm">
            Address: /en/{page.slug} and /hi/{page.slug}
          </p>
          {isAdmin && (
            <div className="mt-4">
              <ActionButton
                run={() => deletePage(page.slug)}
                confirm="Delete this page from the draft? It disappears from the website when you next publish."
                className={`${btn} text-crimson-800 hover:bg-crimson-50`}
              >
                Delete page
              </ActionButton>
            </div>
          )}
        </Panel>
      )}

      {value.showPending !== undefined && (
        <Panel
          title="“Being updated” box"
          hint="This page shows a yellow box saying the information is being updated, until the school supplies it. Its wording is in the matching box below (the shared sentence is under Shared labels → “Being updated” box)."
        >
          <label className="flex items-center gap-3 font-semibold">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={value.showPending}
              onChange={(e) => set({ showPending: e.target.checked })}
            />
            Show the “being updated” box on this page
          </label>
        </Panel>
      )}

      {panels.map((panel) => (
        <Panel key={panel.title} title={panel.title} hint={panel.hint}>
          <div className="grid gap-6">
            {panel.dict && (
              <div>
                <div className="text-muted mb-3 hidden grid-cols-2 gap-2 text-xs font-bold tracking-wide uppercase md:grid">
                  <span>English</span>
                  <span>हिन्दी (Hindi)</span>
                </div>
                <DictFields
                  en={pick(value.dict.en[panel.dict.section], panel.dict.keys)}
                  hi={pick(value.dict.hi[panel.dict.section], panel.dict.keys)}
                  onChange={(en, hi) => setDict(panel.dict!.section, en, hi)}
                />
              </div>
            )}
            {panel.parts?.map((key) => (
              <Field
                key={key}
                name={key}
                value={(value.parts as Record<string, Json>)[key] ?? null}
                onChange={(v) => set({ parts: { ...value.parts, [key]: v } })}
              />
            ))}
          </div>
        </Panel>
      ))}

      {value.documents && (
        <Panel
          title="Downloadable documents"
          hint="PDFs and other files parents can view and download on this page."
        >
          <ListField
            name="documents"
            value={value.documents as unknown as Json[]}
            onChange={(v) => set({ documents: v as unknown as GroupValue["documents"] })}
          />
        </Panel>
      )}

      {value.sections && (
        <Panel
          title={page ? "Sections" : "Extra sections"}
          hint={`Add text, pictures, downloads or buttons. They appear ${page ? "on the page" : "at the end of the page"}, in this order.`}
        >
          <ListField
            name="sections"
            value={value.sections as unknown as Json[]}
            onChange={(v) => set({ sections: v as unknown as GroupValue["sections"] })}
            addButtons={Object.entries(sectionTemplates).map(([type, t]) => (
              <button
                key={type}
                type="button"
                className={btnSecondary}
                onClick={() =>
                  set({
                    sections: [
                      ...(value.sections ?? []),
                      t.make(),
                    ] as unknown as GroupValue["sections"],
                  })
                }
              >
                + {t.label}
              </button>
            ))}
          />
        </Panel>
      )}
    </div>
  );
}
