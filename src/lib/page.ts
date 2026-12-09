import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/lib/cms";

/** Resolve and validate the [locale] route param, returning the locale and its dictionary. */
export async function resolveLocale(
  params: Promise<{ locale: string }>,
): Promise<{ locale: Locale; dict: Dictionary }> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, dict: (await getContent()).dict[locale] };
}
