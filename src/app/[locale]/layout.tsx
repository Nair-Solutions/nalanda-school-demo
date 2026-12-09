import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { htmlLang, locales } from "@/i18n/config";
import { resolveLocale } from "@/lib/page";
import { getSiteUrl } from "@/lib/site";
import { jsonLdString } from "@/lib/json-ld";
import { draftMode } from "next/headers";
import { getContent } from "@/lib/cms";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ChatWidget } from "@/components/forms/ChatWidget";
import { SearchDialog } from "@/components/navigation/SearchDialog";
import { buildSearchIndex } from "@/lib/search-index";

// Unknown locales still 404: resolveLocale() calls notFound(). Pages added in the editor need on-demand params.

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: dict.meta.siteName, template: `%s | ${dict.meta.siteName}` },
    description: dict.meta.defaultDescription,
    applicationName: dict.meta.siteName,
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#002d67",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale, dict } = await resolveLocale(params);
  const content = await getContent();
  const waDigits = content.whatsappChat.number.replace(/\D/g, "");
  const whatsapp = content.whatsappChat.enabled && waDigits.length >= 10 ? waDigits : null;
  const { school } = content;
  const preview = (await draftMode()).isEnabled;
  const extraPages = content.pages.map((p) => ({
    slug: p.slug,
    label: p.title[locale] || p.title.en,
  }));
  const siteUrl = getSiteUrl();
  const organization = {
    "@context": "https://schema.org",
    "@type": "School",
    name: school.officialName,
    alternateName: school.initials,
    slogan: school.motto,
    url: `${siteUrl}/${locale}`,
    logo: `${siteUrl}/branding/nalanda-official-logo.png`,
    address: {
      "@type": "PostalAddress",
      addressLocality: school.city,
      addressRegion: school.state,
      addressCountry: school.country,
    },
  };

  return (
    <html lang={htmlLang[locale]} className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Marks the page as scripted so homepage entrances can pre-hide content (see globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js='1'" }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        {preview && (
          <div className="bg-gold-400 text-navy-950 sticky top-0 z-[60] flex flex-wrap items-center justify-center gap-3 px-4 py-2 text-sm font-semibold">
            Preview: you are seeing unpublished changes.
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- different root layout, full load needed */}
            <a href="/admin" className="underline">
              Back to editor
            </a>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- route handler, not a page */}
            <a href="/api/admin/preview?off=1" className="underline">
              Exit preview
            </a>
          </div>
        )}
        <a
          href="#main"
          className="text-navy-800 sr-only z-50 rounded-md bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {dict.common.skipToContent}
        </a>
        <SiteHeader
          locale={locale}
          header={dict.header}
          nav={dict.nav}
          searchLabel={dict.search.open}
          extra={extraPages.filter((p) => content.pages.some((c) => c.slug === p.slug && c.inMenu))}
        />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter
          locale={locale}
          dict={dict}
          extra={extraPages}
          links={content.footerLinks
            .filter((l) => l.href && (l.label[locale] || l.label.en))
            .map((l) => ({ ...l, label: l.label[locale] || l.label.en }))}
        />
        {(content.faqs.length > 0 || whatsapp) && (
          <ChatWidget
            faqs={content.faqs.map((f) => ({
              question: f.question[locale] || f.question.en,
              keywords: f.keywords,
              answer: f.answer[locale] || f.answer.en,
              href: f.href,
            }))}
            whatsapp={whatsapp}
            locale={locale}
            t={dict.whatsappChat}
          />
        )}
        <MobileActionBar
          locale={locale}
          t={dict.mobileBar}
          phone={school.phone || null}
          whatsapp={school.whatsapp || null}
        />
        <SearchDialog index={buildSearchIndex(locale, content)} t={dict.search} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(organization) }}
        />
      </body>
    </html>
  );
}
