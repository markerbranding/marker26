import {defaultLocale, locales} from "i18n";
import {projects} from "@/app/globals/data/projects.data";
import {localizedUrl, privacyPath, publicPaths} from "./siteSeo";

const legacySections = new Map<string, string>([
  ["", publicPaths.home],
  ["about", publicPaths.about],
  ["contact", publicPaths.contact],
  ["work", publicPaths.projects],
  ["services", publicPaths.services],
  ["services/branding", publicPaths.branding],
  ["services/web", publicPaths.web],
  ["services/marketing", publicPaths.marketing],
  ["privacy", privacyPath],
]);

const legacyProjectCategories = new Set(["branding", "web", "marketing"]);
const indexedProjects = new Map(
  projects.filter(({indexable}) => indexable !== false).map((project) => [project.slug, project]),
);
const indexedCategories = new Set(Array.from(indexedProjects.values(), ({categoryKey}) => categoryKey));

// Populate from the same published, indexable source as the future blog pages and sitemap.
const publishedBlogPaths: ReadonlySet<string> = new Set<string>();

export function isLegacyMarkerHost(host: string | null) {
  return /^(?:www\.)?marker\.com\.mx$/i.test(host ?? "");
}

export function legacyDestination(
  pathname: string,
  search: string,
  blogPaths: ReadonlySet<string> = publishedBlogPaths,
): URL | undefined {
  const segments = pathname.replace(/\/$/, "").slice(1).split("/");
  const first = segments[0];
  const locale = locales.find((language) => language === first) ?? defaultLocale;
  const path = (first === locale ? segments.slice(1) : segments).join("/");
  let destination = legacySections.get(path);
  let category: string | undefined;

  const work = /^work\/([^/]+)$/.exec(path);
  if (work) {
    const slug = work[1];
    if (legacyProjectCategories.has(slug)) {
      if (!indexedCategories.has(slug)) return;
      destination = publicPaths.projects;
      category = slug;
    } else if (indexedProjects.has(slug)) {
      destination = `${publicPaths.projects}/${slug}`;
    }
  }

  const blog = /^blog(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(path);
  if (blog && blogPaths.has(`/${locale}/${path}`)) destination = `/${path}`;
  if (destination === undefined) return;

  const url = new URL(localizedUrl(locale, destination));
  url.search = search;
  if (category) url.searchParams.set("category", category);
  return url;
}
