import type { MetadataRoute } from "next";
import { htmlLang, locales } from "@/i18n/config";
import { pagePath, pageSlugs } from "@/content/routes";
import { getSiteUrl } from "@/lib/site";
import { getContent } from "@/lib/cms";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const custom = (await getContent()).pages.map((page) => page.slug);
  return [...pageSlugs, ...custom].flatMap((slug) =>
    locales.map((locale) => ({
      url: `${base}${pagePath(locale, slug)}`,
      changeFrequency: "monthly" as const,
      priority: slug === "" ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [htmlLang[l], `${base}${pagePath(l, slug)}`]),
        ),
      },
    })),
  );
}
