import {defaultLocale, locales} from "i18n";

export const siteOrigin = "https://marker.com.mx";

export const publicPaths = {
  home: "",
  about: "/about",
  projects: "/projects",
  contact: "/contact",
  web: "/services/web",
  quote: "/quote",
} as const;

export function localizedUrl(locale: string, path: string) {
  return new URL(`/${locale}${path}`, siteOrigin).href;
}

export function languageAlternates(path: string) {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, localizedUrl(locale, path)])),
    "x-default": localizedUrl(defaultLocale, path),
  };
}

export const noIndex = {index: false, follow: true} as const;
