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

/** Icons and colour styles editors can give any button or link. */
export const buttonIcons = [
  "none",
  "arrow-right",
  "download",
  "file-text",
  "book-open",
  "calendar",
  "graduation-cap",
  "phone",
  "mail",
  "map-pin",
  "message-circle",
  "external-link",
  "globe",
  "instagram",
  "facebook",
  "youtube",
  "whatsapp",
  "x-twitter",
] as const;
export const buttonStyles = ["crimson", "navy", "gold", "green", "outline", "link"] as const;
const buttonLook = { icon: z.enum(buttonIcons), style: z.enum(buttonStyles) };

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
  z.object({ id, type: z.literal("button"), label: bi, href: link, ...buttonLook }),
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
  footerLinks: z.array(z.object({ label: bi, href: link, ...buttonLook })),
  /** Who receives website enquiries by email (empty = the address set on the server). */
  enquiryEmails: z.array(z.union([z.literal(""), z.email("Enter a valid email address")])).max(10),
  /** Questions the chat button answers. `keywords` = other words parents might type. */
  faqs: z.array(z.object({ id, question: bi, keywords: text, answer: bi, href: link })),
  whatsappChat: z.object({
    enabled: z.boolean(),
    number: z.string().regex(/^\+?[\d\s-]{0,20}$/, "Digits only, e.g. +91 98765 43210"),
  }),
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
  enquiryEmails: [],
  faqs: [
    {
      id: "admission",
      question: { en: "How do I apply for admission?", hi: "प्रवेश के लिए आवेदन कैसे करें?" },
      keywords:
        "admission admit apply application join enrol enroll registration form प्रवेश दाखिला आवेदन",
      answer: {
        en: "Read about the school, then send an enquiry from the Admission page. The school office will contact you with the next steps.",
        hi: "विद्यालय के बारे में पढ़ें, फिर प्रवेश पृष्ठ से पूछताछ भेजें। विद्यालय कार्यालय अगले चरणों के लिए आपसे संपर्क करेगा।",
      },
      href: "/admission",
    },
    {
      id: "fees",
      question: { en: "What are the fees?", hi: "शुल्क कितना है?" },
      keywords: "fee fees cost charges payment tuition money शुल्क फीस भुगतान",
      answer: {
        en: "The fee structure is shared by the school office. Leave your mobile number below and the office will call you with the details.",
        hi: "शुल्क विवरण विद्यालय कार्यालय द्वारा दिया जाता है। नीचे अपना मोबाइल नंबर दें, कार्यालय आपको विवरण के साथ कॉल करेगा।",
      },
      href: "",
    },
    {
      id: "classes",
      question: {
        en: "Which classes does the school teach?",
        hi: "विद्यालय में कौन-सी कक्षाएँ हैं?",
      },
      keywords: "classes class grade standard nursery higher secondary 12 कक्षा कक्षाएँ",
      answer: {
        en: "The school teaches students up to Class 12 (higher secondary).",
        hi: "विद्यालय में कक्षा 12 (हायर सेकेंडरी) तक पढ़ाई होती है।",
      },
      href: "/academics",
    },
    {
      id: "medium",
      question: { en: "What is the medium of instruction?", hi: "पढ़ाई का माध्यम क्या है?" },
      keywords: "medium language english hindi teaching माध्यम भाषा अंग्रेज़ी",
      answer: { en: "Classes are taught in English.", hi: "पढ़ाई अंग्रेज़ी माध्यम में होती है।" },
      href: "/academics",
    },
    {
      id: "location",
      question: { en: "Where is the school?", hi: "विद्यालय कहाँ है?" },
      keywords: "where location located address map directions reach पता स्थान कहाँ",
      answer: {
        en: "The school is in Bhilai, Chhattisgarh. See the Contact page for the location.",
        hi: "विद्यालय भिलाई, छत्तीसगढ़ में है। स्थान के लिए संपर्क पृष्ठ देखें।",
      },
      href: "/contact",
    },
    {
      id: "books",
      question: { en: "Where can I find the book list?", hi: "पुस्तक सूची कहाँ मिलेगी?" },
      keywords: "book books list syllabus textbooks study material पुस्तक किताब सूची",
      answer: {
        en: "The book list is published under Rules & Regulations → Book List.",
        hi: "पुस्तक सूची नियम और विनियम → पुस्तक सूची में प्रकाशित है।",
      },
      href: "/book-list",
    },
    {
      id: "calendar",
      question: { en: "When are the holidays and exams?", hi: "छुट्टियाँ और परीक्षाएँ कब हैं?" },
      keywords:
        "holiday holidays vacation exam exams calendar timetable dates छुट्टी परीक्षा कैलेंडर",
      answer: {
        en: "Holidays and exam dates are in the Academic Calendar.",
        hi: "छुट्टियों और परीक्षाओं की तिथियाँ शैक्षणिक कैलेंडर में हैं।",
      },
      href: "/academic-calendar",
    },
    {
      id: "contact",
      question: { en: "How do I contact the school?", hi: "विद्यालय से संपर्क कैसे करें?" },
      keywords: "contact phone call number email talk office principal संपर्क फोन नंबर",
      answer: {
        en: "Send an enquiry from the Contact page, or leave your mobile number below and the office will call you.",
        hi: "संपर्क पृष्ठ से पूछताछ भेजें, या नीचे अपना मोबाइल नंबर दें और कार्यालय आपको कॉल करेगा।",
      },
      href: "/contact",
    },
  ],
  whatsappChat: { enabled: false, number: schoolFacts.whatsapp ?? "" },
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

/** Buttons saved before icons and colours existed get the look they had then. */
function withLook<T extends object>(b: T) {
  const style = (b as { style?: string }).style;
  return {
    icon: "arrow-right" as const,
    ...b,
    style: buttonStyles.includes(style as never)
      ? (style as (typeof buttonStyles)[number])
      : "crimson",
  };
}

export function withSeed(saved: unknown): SiteContent {
  const content = mergeUnder(seedContent, saved);
  content.footerLinks = content.footerLinks.map(withLook);
  for (const slug of Object.keys(content.sections)) {
    content.sections[slug] = content.sections[slug]!.map((s) =>
      s.type === "button" ? withLook(s) : s,
    );
  }
  return content;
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
