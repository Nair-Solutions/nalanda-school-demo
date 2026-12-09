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
    key: "site",
    label: "Site-wide: school details, header, footer",
    hint: "Name, motto, phone, email, address, menu labels, footer and buttons used on every page.",
    dict: [
      "meta",
      "school",
      "header",
      "nav",
      "footer",
      "mobileBar",
      "common",
      "pending",
      "search",
      "form",
      "documents",
      "pager",
      "viewer",
    ],
    parts: ["school"],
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
    hint: "Contact page text (phone and email are under Site-wide).",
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
