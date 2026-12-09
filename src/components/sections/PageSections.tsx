import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, FileText } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/lib/cms";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { downloadHref } from "@/components/ui/DocumentList";
import type { Section } from "@/content/site-content";

/** Text falls back to English when the Hindi copy has not been written yet. */
const pick = (value: { en: string; hi: string }, locale: Locale) => value[locale] || value.en;

function SectionView({
  section,
  locale,
  dict,
}: {
  section: Section;
  locale: Locale;
  dict: Dictionary;
}) {
  switch (section.type) {
    case "text":
      return (
        <section className="max-w-4xl">
          {pick(section.heading, locale) && (
            <h2 className="text-heading text-navy-900">{pick(section.heading, locale)}</h2>
          )}
          <div className="measure text-body text-ink mt-4 space-y-4">
            {pick(section.body, locale)
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
          </div>
        </section>
      );
    case "image":
      if (!section.src) return null;
      return (
        <figure className="max-w-4xl">
          <Image
            src={section.src}
            alt={pick(section.alt, locale)}
            width={section.width || 1600}
            height={section.height || 1000}
            sizes="(min-width: 1024px) 900px, 92vw"
            className="h-auto w-full rounded-[4px]"
          />
          {pick(section.caption, locale) && (
            <figcaption className="text-muted mt-3 text-sm">
              {pick(section.caption, locale)}
            </figcaption>
          )}
        </figure>
      );
    case "documents": {
      const items = section.items.filter((item) => item.file);
      if (items.length === 0) return null;
      return (
        <section className="max-w-4xl">
          <h2 className="text-heading text-navy-900">
            {pick(section.heading, locale) || dict.documents.heading}
          </h2>
          <ul className="mt-6 grid gap-2">
            {items.map((item) => (
              <li
                key={item.file}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5"
              >
                <span className="flex items-start gap-3">
                  <FileText aria-hidden="true" className="text-crimson-800 mt-1 shrink-0" />
                  <span className="text-title text-navy-900">{item.title}</span>
                </span>
                <span className="flex gap-2">
                  <a
                    href={item.file}
                    target="_blank"
                    rel="noopener"
                    className="text-navy-800 ring-navy-800 hover:bg-navy-50 inline-flex min-h-11 items-center rounded-full px-4 font-semibold ring-2 ring-inset"
                  >
                    {dict.common.view}
                    <span className="sr-only">
                      {" "}
                      {item.title} {dict.common.opensInNewTab}
                    </span>
                  </a>
                  <a
                    href={downloadHref(item.file)}
                    download
                    className="bg-crimson-800 hover:bg-crimson-700 inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold text-white"
                  >
                    <Download aria-hidden="true" size={16} />
                    {dict.common.download}
                    <span className="sr-only"> {item.title}</span>
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "button":
      if (!section.href) return null;
      return (
        <p>
          <Link href={section.href} className={buttonClasses("primary")}>
            {pick(section.label, locale)}
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </p>
      );
  }
}

/** Sections added to a page in the website editor, in the order the editor set. */
export async function PageSections({
  slug,
  locale,
  dict,
  bare = false,
}: {
  slug: string;
  locale: Locale;
  dict: Dictionary;
  /** Leave out the page container (when the caller already provides one). */
  bare?: boolean;
}) {
  const sections = (await getContent()).sections[slug] ?? [];
  if (sections.length === 0) return null;
  const body = sections.map((section) => (
    <SectionView key={section.id} section={section} locale={locale} dict={dict} />
  ));
  if (bare) return <>{body}</>;
  return (
    <div className="container-page grid gap-12 pb-16" data-testid="page-sections">
      {body}
    </div>
  );
}
