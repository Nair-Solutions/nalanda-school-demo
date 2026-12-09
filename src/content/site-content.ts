import { z } from "zod";
import en from "@/i18n/dictionaries/en";
import hi from "@/i18n/dictionaries/hi";
import type { Dictionary } from "@/i18n/get-dictionary";
import { school as schoolFacts, mapsPhotoCollections, legacyGuidelinesUrl } from "./school";
import { notices } from "./notices";
import { documents } from "./documents";
import { heroImage } from "./hero";
import { galleryItems } from "./gallery";
import { facilities } from "./facilities";
import { judoPoster, judoResults2026 } from "./achievements";
import { pageSlugs } from "./routes";

/**
 * Everything the website editor (/admin) can change. The TS files in this
 * folder are the seed: the site shows them until something is saved in the
 * editor, and new dictionary keys added in code are merged under saved copy.
 * Empty strings mean "not supplied yet" (the site hides or shows "being updated").
 */

// Links editors type: site paths, web, mail, phone, or empty.
const link = z
  .string()
  .max(2000)
  .refine((s) => s === "" || /^(https?:\/\/|\/|mailto:|tel:)/.test(s), {
    message: "Links must start with https://, /, mailto: or tel:",
  });
const text = z.string().max(20000);
const bi = z.object({ en: text, hi: text });
const id = z.string().min(1).max(100);

// next/image only serves pictures stored on this site; another site's address would break the page.
const imageSrc = z
  .string()
  .max(2000)
  .refine((s) => s === "" || (s.startsWith("/") && !s.startsWith("//")), {
    message: "Upload the picture here (pictures from other websites can’t be shown)",
  });

const picture = z.object({
  src: imageSrc,
  width: z.number().int().nonnegative(),
  height: z.number().int().nonnegative(),
  alt: bi,
  caption: bi,
});

export const galleryCategories = [
  "campus",
  "classrooms",
  "sports",
  "events",
  "achievements",
] as const;
export const medalResults = ["gold", "silver", "medal"] as const;

const section = z.discriminatedUnion("type", [
  z.object({ id, type: z.literal("text"), heading: bi, body: bi }),
  z.object({ id, type: z.literal("image"), ...picture.shape }),
  z.object({
    id,
    type: z.literal("documents"),
    heading: bi,
    items: z.array(z.object({ title: text, file: link, sizeKb: z.number().nonnegative() })),
  }),
  z.object({ id, type: z.literal("button"), label: bi, href: link }),
]);

export const builtInSlugs = pageSlugs.filter(Boolean) as string[];
const customSlug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes")
  .max(60)
  .refine((s) => !builtInSlugs.includes(s), "That address is already used by a built-in page");

export const partsSchema = z.object({
  school: z.object({
    officialName: text,
    initials: text,
    motto: text,
    city: text,
    state: text,
    country: text,
    postalAddress: text,
    phone: text,
    whatsapp: text,
    email: text,
    existingWebsite: link,
    parentPortalUrl: link,
    legacyGuidelinesUrl: link,
    mapsPhotoCollections: z.array(link),
  }),
  notices: z.array(
    z.object({ id, date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), title: bi, href: link }),
  ),
  documents: z.array(
    z.object({
      id,
      page: z.string(),
      title: text,
      file: link,
      source: text,
      date: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/),
      sizeKb: z.number().nonnegative(),
    }),
  ),
  heroImage: picture.extend({
    credit: z.object({ text, licence: text, sourceUrl: link }),
  }),
  gallery: z.array(picture.extend({ id, category: z.enum(galleryCategories), title: bi })),
  facilities: z.array(z.object({ id, name: bi, description: bi, photo: picture })),
  achievements: z.object({
    poster: z.object({
      src: imageSrc.refine((s) => s !== "", "Upload the poster"),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
    results: z.array(
      z.object({
        student: text,
        className: text,
        ageGroup: z.number().int().nonnegative(),
        weightKg: z.number().nonnegative(),
        result: z.enum(medalResults),
      }),
    ),
  }),
  pages: z.array(z.object({ slug: customSlug, title: bi, lead: bi, inMenu: z.boolean() })),
  sections: z.record(z.string(), z.array(section)),
  footerLinks: z.array(z.object({ label: bi, href: link, style: z.enum(["button", "link"]) })),
  /** Pages whose "being updated" box the school chose to hide. */
  hiddenNotices: z.array(z.string()),
});

export type SiteParts = z.infer<typeof partsSchema>;
export type Section = z.infer<typeof section>;
export type CustomPage = SiteParts["pages"][number];
export type SiteContent = SiteParts & {
  dict: { en: Dictionary; hi: Dictionary };
  updatedAt?: string;
  updatedBy?: string;
};

const noBi = { en: "", hi: "" };

export const seedContent: SiteContent = {
  dict: { en, hi },
  school: {
    ...schoolFacts,
    postalAddress: schoolFacts.postalAddress ?? "",
    phone: schoolFacts.phone ?? "",
    whatsapp: schoolFacts.whatsapp ?? "",
    email: schoolFacts.email ?? "",
    parentPortalUrl: schoolFacts.parentPortalUrl ?? "",
    legacyGuidelinesUrl,
    mapsPhotoCollections: [...mapsPhotoCollections],
  },
  notices: notices.map((n) => ({ ...n, href: n.href ?? "" })),
  documents: documents.map((d) => ({
    ...d,
    file: d.file ?? "",
    source: d.source ?? "",
    date: d.date ?? "",
    sizeKb: d.sizeKb ?? 0,
  })),
  heroImage: heroImage
    ? {
        ...heroImage,
        caption: heroImage.caption ?? noBi,
        credit: heroImage.credit ?? { text: "", licence: "", sourceUrl: "" },
      }
    : {
        src: "",
        width: 0,
        height: 0,
        alt: noBi,
        caption: noBi,
        credit: { text: "", licence: "", sourceUrl: "" },
      },
  gallery: galleryItems.map((g) => ({ ...g, caption: g.caption ?? noBi })),
  facilities: facilities.map((f) => ({
    ...f,
    photo: { ...f.photo, caption: f.photo.caption ?? noBi },
  })),
  achievements: { poster: { ...judoPoster }, results: judoResults2026 },
  pages: [],
  sections: {},
  footerLinks: [],
  hiddenNotices: [],
};

/** Saved values win; anything missing (e.g. a dictionary key added in code later) comes from the seed. */
function mergeUnder<T>(seed: T, saved: unknown): T {
  if (Array.isArray(seed)) return (Array.isArray(saved) ? saved : seed) as T;
  if (seed && typeof seed === "object") {
    const out: Record<string, unknown> = {};
    const s = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
    for (const [k, v] of Object.entries(seed)) out[k] = mergeUnder(v, s[k]);
    for (const [k, v] of Object.entries(s)) if (!(k in out)) out[k] = v;
    return out as T;
  }
  return (typeof saved === typeof seed ? saved : seed) as T;
}

export function withSeed(saved: unknown): SiteContent {
  return mergeUnder(seedContent, saved);
}

/** True when `value` has exactly the seed's shape with strings at every leaf (dictionary sections). */
export function sameStringShape(seed: unknown, value: unknown): boolean {
  if (typeof seed === "string") return typeof value === "string" && value.length <= 20000;
  if (!seed || typeof seed !== "object" || !value || typeof value !== "object") return false;
  const a = Object.keys(seed);
  const b = Object.keys(value);
  return (
    a.length === b.length &&
    a.every((k) =>
      sameStringShape((seed as Record<string, unknown>)[k], (value as Record<string, unknown>)[k]),
    )
  );
}
