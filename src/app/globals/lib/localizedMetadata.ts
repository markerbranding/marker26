import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {locales} from "i18n";
import {languageAlternates, localizedUrl, noIndex, publicPaths, siteOrigin} from "./siteSeo";

const socialLocales = {es: "es_MX", en: "en_US"} as const;

export function localizedPageMetadata(
  locale: string,
  path: string,
  title: string,
  description?: string,
  image?: string,
): Metadata {
  const canonical = localizedUrl(locale, path);
  return {
    title,
    description,
    alternates: {canonical, languages: languageAlternates(path)},
    openGraph: {
      type: "website",
      siteName: "Marker",
      url: canonical,
      title,
      description,
      locale: locale === "en" ? socialLocales.en : socialLocales.es,
      alternateLocale: locales.filter((language) => language !== locale).map((language) => socialLocales[language]),
      images: image ? [{url: new URL(image, siteOrigin).href}] : undefined,
    },
  };
}

export function pageMetadata(
  page: keyof typeof publicPaths | "thankYou",
  path: string,
) {
  return async ({params}: {params: Promise<{locale: string}>}): Promise<Metadata> => {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "Seo"});
    return {
      ...localizedPageMetadata(locale, path, t(`${page}.title`), t(`${page}.description`)),
      ...(page === "thankYou" ? {robots: noIndex} : {}),
    };
  };
}
