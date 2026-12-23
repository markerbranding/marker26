import type {MetadataRoute} from "next";
import {locales} from "i18n";
import {projects} from "@/app/globals/data/projects.data";
import {languageAlternates, localizedUrl, publicPaths} from "@/app/globals/lib/siteSeo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.values(publicPaths),
    ...projects.filter(({indexable}) => indexable !== false).map(({slug}) => `/projects/${slug}`),
  ];

  return paths.flatMap((path) => {
    const languages = languageAlternates(path);
    return locales.map((locale) => ({
      url: localizedUrl(locale, path),
      alternates: {languages},
    }));
  });
}
