import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {languageAlternates, localizedUrl, noIndex} from "./siteSeo";

export function localizedAlternates(locale: string, path: string): Metadata["alternates"] {
  return {
    canonical: localizedUrl(locale, path),
    languages: languageAlternates(path),
  };
}

export function pageMetadata(
  page: "home" | "about" | "projects" | "contact" | "web" | "thankYou",
  path: string,
) {
  return async ({params}: {params: Promise<{locale: string}>}): Promise<Metadata> => {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "Seo"});
    return {
      title: t(`${page}.title`),
      description: t(`${page}.description`),
      alternates: localizedAlternates(locale, path),
      ...(page === "thankYou" ? {robots: noIndex} : {}),
    };
  };
}
