import type { Dictionary } from "@/i18n/get-dictionary";
import type { CustomPage, Section, SiteContent, SiteParts } from "@/content/site-content";

/**
 * How the editor splits the site into screens, page by page in menu order.
 * `dict` = text sections from the language files, `parts` = lists and pictures,
 * `slug` = the page whose downloads and extra sections are edited here.
 */
export interface Group {
  key: string;
  label: string;
  hint: string;
  slug?: string;
  dict: (keyof Dictionary)[];
  parts: (keyof Omit<SiteParts, "pages" | "sections" | "documents">)[];
  /** Rules & Regulations pages list their downloads in the page's document list. */
  documents?: boolean;
  /** The page shows a "being updated" box the school can hide. */
  pending?: boolean;
}

export const builtInGroups: Group[] = [
  {
    key: "school",
    label: "School details",
    hint: "Name, motto, phone, WhatsApp, email, address and links used across the site.",
    dict: ["meta", "school"],
    parts: ["school"],
  },
  {
    key: "header",
    label: "Header & main menu",
    hint: "The bar at the top of every page: menu labels, enquiry button, language switch.",
    dict: ["header", "nav"],
    parts: [],
  },
  {
    key: "footer",
    label: "Footer",
    hint: "The dark band at the bottom of every page: text, headings and your own buttons and links.",
    dict: ["footer"],
    parts: ["footerLinks"],
  },
  {
    key: "enquiries",
    label: "Chat assistant, WhatsApp & enquiry emails",
    hint: "The questions and answers the chat button gives, the WhatsApp number, and who gets enquiry emails. Enquiries themselves are under Enquiries in the top bar.",
    dict: ["whatsappChat"],
    parts: ["faqs", "whatsappChat", "enquiryEmails"],
  },
  {
    key: "shared",
    label: "Shared labels, forms & messages",
    hint: "Words used on many pages: buttons, enquiry form, search, phone action bar, “being updated” box.",
    dict: ["common", "pending", "form", "search", "mobileBar", "documents", "pager", "viewer"],
    parts: [],
  },
  {
    key: "home",
    label: "Home",
    hint: "Hero text and picture, notices strip, and every homepage section.",
    slug: "",
    dict: ["home"],
    parts: ["heroImage", "notices"],
  },
  {
    key: "about",
    label: "About Us",
    hint: "About page text.",
    slug: "about",
    dict: ["about"],
    parts: [],
    pending: true,
  },
  {
    key: "academics",
    label: "Academics",
    hint: "Academics page text.",
    slug: "academics",
    dict: ["academics"],
    parts: [],
    pending: true,
  },
  {
    key: "admission",
    label: "Admission",
    hint: "Admission page text.",
    slug: "admission",
    dict: ["admission"],
    parts: [],
    pending: true,
  },
  {
    key: "facilities",
    label: "Facilities",
    hint: "Facilities with photos.",
    slug: "facilities",
    dict: ["facilities"],
    parts: ["facilities"],
    pending: true,
  },
  {
    key: "achievements",
    label: "Achievements",
    hint: "Results table, poster and event text.",
    slug: "achievements",
    dict: ["achievements", "achievementsData", "poster"],
    parts: ["achievements"],
  },
  {
    key: "gallery",
    label: "Gallery",
    hint: "Photo gallery.",
    slug: "gallery",
    dict: ["gallery"],
    parts: ["gallery"],
    pending: true,
  },
  {
    key: "rules-and-regulations",
    label: "Rules & Regulations (overview)",
    hint: "Overview page text.",
    slug: "rules-and-regulations",
    dict: ["rules"],
    parts: [],
  },
  {
    key: "guidelines",
    label: "— Guidelines",
    hint: "Guidelines text and downloadable documents.",
    slug: "guidelines",
    dict: ["guidelines"],
    parts: [],
    documents: true,
  },
  {
    key: "academic-calendar",
    label: "— Academic Calendar",
    hint: "Calendar text and downloadable documents.",
    slug: "academic-calendar",
    dict: ["academicCalendar"],
    parts: [],
    documents: true,
  },
  {
    key: "book-list",
    label: "— Book List",
    hint: "Book list text and downloadable documents.",
    slug: "book-list",
    dict: ["bookList"],
    parts: [],
    documents: true,
  },
  {
    key: "teachers",
    label: "— Teachers List",
    hint: "Teachers list text and downloadable documents.",
    slug: "teachers",
    dict: ["teachers"],
    parts: [],
    documents: true,
  },
  {
    key: "public-disclosure",
    label: "— Mandatory Public Disclosure",
    hint: "Disclosure text and downloadable documents.",
    slug: "public-disclosure",
    dict: ["publicDisclosure"],
    parts: [],
    documents: true,
  },
  {
    key: "contact",
    label: "Contact Us",
    hint: "Contact page text (phone and email are under School details).",
    slug: "contact",
    dict: ["contact"],
    parts: [],
  },
  {
    key: "privacy",
    label: "Privacy Notice",
    hint: "Privacy notice text.",
    slug: "privacy",
    dict: ["privacy"],
    parts: [],
  },
];

/** What one editor screen loads and saves. */
export interface GroupValue {
  dict: { en: Record<string, unknown>; hi: Record<string, unknown> };
  parts: Partial<SiteParts>;
  documents?: SiteParts["documents"];
  sections?: Section[];
  page?: CustomPage;
  showPending?: boolean;
}

export function findGroup(key: string, content: SiteContent): Group | null {
  const builtIn = builtInGroups.find((g) => g.key === key);
  if (builtIn) return builtIn;
  const page = key.startsWith("page:") && content.pages.find((p) => p.slug === key.slice(5));
  return page
    ? {
        key,
        label: page.title.en || page.slug,
        hint: "A page you added.",
        slug: page.slug,
        dict: [],
        parts: [],
      }
    : null;
}

export function groupValue(group: Group, content: SiteContent): GroupValue {
  const pick = (d: Dictionary) => Object.fromEntries(group.dict.map((k) => [k, d[k]]));
  return {
    dict: { en: pick(content.dict.en), hi: pick(content.dict.hi) },
    parts: Object.fromEntries(group.parts.map((k) => [k, content[k]])),
    documents: group.documents ? content.documents.filter((d) => d.page === group.slug) : undefined,
    sections: group.slug !== undefined ? (content.sections[group.slug] ?? []) : undefined,
    showPending:
      group.pending || group.documents
        ? !content.hiddenNotices.includes(group.slug ?? "")
        : undefined,
    page: group.key.startsWith("page:")
      ? content.pages.find((p) => p.slug === group.slug)
      : undefined,
  };
}

/** One box in the editor, matching one visible part of the page. */
export interface EditorPanel {
  title: string;
  hint?: string;
  /** Text: a dictionary section, optionally only some of its keys. */
  dict?: { section: string; keys: string[] };
  parts?: string[];
}

const sectionTitles: Record<string, string> = {
  meta: "Site name & Google description",
  school: "School name, place & motto (as text)",
  header: "Header",
  nav: "Menu labels",
  footer: "Footer text & headings",
  common: "Common buttons & labels",
  pending: "“Being updated” box (shared wording)",
  form: "Enquiry form labels & messages",
  search: "Search",
  mobileBar: "Phone action bar (Call / WhatsApp / Enquire)",
  whatsappChat: "Chat button wording",
  documents: "Document list labels",
  pager: "Previous / next page links",
  viewer: "Picture viewer",
  achievementsData: "Results table labels",
  poster: "Poster labels",
};

const partTitles: Record<string, string> = {
  school: "Contact details & links",
  footerLinks: "Footer buttons & links",
  enquiryEmails: "Email addresses that receive enquiries",
  faqs: "Chat questions & answers",
  whatsappChat: "WhatsApp in the chat",
  heroImage: "Hero picture",
  notices: "Notices",
  facilities: "Facilities list",
  gallery: "Gallery photos",
  achievements: "Results & poster",
};

const partHints: Record<string, string> = {
  enquiryEmails:
    "Every enquiry from the website forms and the WhatsApp button is emailed to all of these (up to 10). Leave empty to use the address set on the server. Emails only go out once an email service is connected; enquiries are always kept under Enquiries in the top bar.",
  faqs: "The “Ask a question” button on every page answers from this list. Keywords: other words parents might type (fees, cost, शुल्क…). If nothing matches, the chat asks for name and mobile so the office can call back (saved under Enquiries). Link: optional page, e.g. /admission.",
  whatsappChat:
    "Adds a WhatsApp button inside the chat. Visitors leave name and mobile first (saved under Enquiries), then WhatsApp opens on this number.",
};

/** Page text grouped as it appears on the page, top to bottom: [panel title, key prefixes, parts]. */
const pageLayouts: Record<string, [string, string[], string[]?][]> = {
  home: [
    ["Hero (top of the page)", ["hero"], ["heroImage"]],
    ["Call-back form", ["callback"]],
    ["Notices strip", ["notices"], ["notices"]],
    ["Rules & documents block", ["documents"]],
    ["“Nalanda: a name…” block", ["name"]],
    ["Achievements block", ["achievements"]],
    ["Gallery block", ["gallery"]],
  ],
  about: [
    ["School identity", ["identity", "fact"]],
    ["Emblem", ["emblem"]],
    ["History & principal’s message (“being updated” box)", ["story"]],
    ["Links to other pages", ["links"]],
  ],
  academics: [
    ["Medium of instruction", ["medium"]],
    ["Classes", ["levels"]],
    ["CBSE", ["cbse"]],
    ["Streams (“being updated” box)", ["streams"]],
    ["Academic resources", ["resources"]],
  ],
  admission: [
    ["Admission steps", ["step"]],
    ["Fees & dates (“being updated” box)", ["details"]],
    ["Enquiry form", ["form"]],
  ],
  facilities: [["Facilities (“being updated” text while empty)", ["askBody"], ["facilities"]]],
  achievements: [
    ["Judo championship", ["event"], ["achievements"]],
    ["More achievements", ["more"]],
  ],
  gallery: [
    ["Photo gallery", ["featured"], ["gallery"]],
    ["Google Maps photos", ["maps"]],
  ],
  "rules-and-regulations": [
    ["Page descriptions in the list", ["guidelines", "academic", "book", "teachers", "public"]],
  ],
  guidelines: [["Link to the old guidelines page", ["legacy"]]],
  contact: [
    ["Location & contact details", ["location", "details"]],
    ["Enquiry form", ["form"]],
  ],
  privacy: [
    ["Enquiry form data", ["form"]],
    ["Cookies", ["cookie"]],
    ["Analytics", ["analytics"]],
    ["Your rights", ["rights"]],
  ],
};

/**
 * Splits a screen into boxes in page order. Every text key and part lands in exactly
 * one box; keys no layout names fall into "Other text", so text added in code is never hidden.
 */
export function panelsFor(group: Group, value: GroupValue): EditorPanel[] {
  const panels: EditorPanel[] = [];
  const placedParts = new Set<string>();
  const [main, ...rest] = group.slug !== undefined ? group.dict : [];
  if (main) {
    const remaining = Object.keys(value.dict.en[main] as object);
    const take = (match: (k: string) => boolean) => {
      const keys = remaining.filter(match);
      keys.forEach((k) => remaining.splice(remaining.indexOf(k), 1));
      return keys;
    };
    const meta = take((k) => k.startsWith("meta"));
    const band = take((k) => k === "title" || k === "lead");
    if (band.length) panels.push({ title: "Page title band", dict: { section: main, keys: band } });
    for (const [title, prefixes, parts = []] of pageLayouts[group.key] ?? []) {
      const keys = take((k) => prefixes.some((p) => k.startsWith(p)));
      parts.forEach((p) => placedParts.add(p));
      panels.push({ title, dict: keys.length ? { section: main, keys } : undefined, parts });
    }
    if (remaining.length)
      panels.push({ title: "Other text", dict: { section: main, keys: remaining } });
    if (meta.length)
      panels.push({ title: "Google result & browser tab", dict: { section: main, keys: meta } });
  }
  for (const section of group.slug !== undefined ? rest : group.dict) {
    panels.push({
      title: sectionTitles[section] ?? section,
      dict: { section, keys: Object.keys(value.dict.en[section] as object) },
    });
  }
  panels.unshift(
    ...group.parts
      .filter((p) => !placedParts.has(p))
      .map((p) => ({ title: partTitles[p] ?? p, hint: partHints[p], parts: [p] })),
  );
  return panels;
}
