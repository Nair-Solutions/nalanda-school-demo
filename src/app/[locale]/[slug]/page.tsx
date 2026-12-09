import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { resolveLocale } from "@/lib/page";
import { pageMetadata } from "@/lib/metadata";
import { getContent } from "@/lib/cms";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSections } from "@/components/sections/PageSections";

// Pages created in the website editor: rendered on first visit, refreshed on publish.
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

async function findPage(slug: string) {
  return (await getContent()).pages.find((page) => page.slug === slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[slug]">): Promise<Metadata> {
  const { locale } = await resolveLocale(params);
  const page = await findPage((await params).slug);
  if (!page) return {};
  return pageMetadata({
    locale,
    slug: page.slug,
    title: page.title[locale] || page.title.en,
    description: page.lead[locale] || page.lead.en || undefined,
  });
}

export default async function CustomPage({ params }: PageProps<"/[locale]/[slug]">) {
  const { locale, dict } = await resolveLocale(params);
  const page = await findPage((await params).slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader
        locale={locale}
        dict={dict}
        slug={page.slug}
        title={page.title[locale] || page.title.en}
        lead={page.lead[locale] || page.lead.en}
      />
      <div className="pt-12 sm:pt-16">
        <PageSections slug={page.slug} locale={locale} dict={dict} />
      </div>
    </>
  );
}
