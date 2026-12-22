"use client";

import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ProjectDiscipline } from "@/app/globals/data/projects.data";
import { services, type ServiceId } from "@/features/marker-knowledge/catalog";
import type { CategoryId } from "@/features/marker-knowledge/types";

import { analyticsContext, quoteAnalytics } from "./quoteAnalytics";

export type ContextProject = {
  slug: string;
  thumbnail: string;
  client: string;
  description: string;
  disciplines: ProjectDiscipline[];
};

const disciplinesByService: Record<ServiceId, readonly ProjectDiscipline[]> = {
  "brand-strategy": ["brand-strategy"],
  naming: ["naming"],
  "visual-identity": ["logo-design", "visual-identity"],
  "landing-page": ["landing-page"],
  "corporate-website": ["corporate-website"],
  ecommerce: ["ecommerce"],
  "custom-platform": ["web-development"],
};

const disciplinesByCategory: Record<CategoryId, readonly ProjectDiscipline[]> = {
  branding: ["brand-strategy", "naming", "logo-design", "visual-identity"],
  "web-development": ["web-design", "web-development", "landing-page", "corporate-website", "ecommerce"],
  "digital-marketing": ["social-media-design"],
};

export function selectRelated(projects: ContextProject[], categoryIds: readonly CategoryId[], serviceIds: readonly ServiceId[]) {
  const selections = [...new Set(categoryIds)].map((category) => ({
    category,
    services: [...new Set(serviceIds)].filter((service) => services[service].category === category),
  }));
  const ranked = projects.map((project) => {
    let categories = 0;
    let specificCategories = 0;
    let specificServices = 0;
    const matches = (disciplines: readonly ProjectDiscipline[]) => disciplines.some((id) => project.disciplines.includes(id));

    for (const selection of selections) {
      const count = selection.services.filter((id) => matches(disciplinesByService[id])).length;
      if (count) {
        categories++;
        specificCategories++;
        specificServices += count;
      } else if (!selection.services.length && matches(disciplinesByCategory[selection.category])) {
        categories++;
      }
    }

    return { project, categories, specificCategories, specificServices };
  }).filter(({ categories }) => categories > 0)
    .sort((a, b) => b.specificCategories - a.specificCategories || b.categories - a.categories || b.specificServices - a.specificServices);

  const seen = new Set<string>();
  return ranked.filter(({ project }) => {
    if (seen.has(project.slug)) return false;
    seen.add(project.slug);
    return true;
  }).slice(0, 3).map(({ project }) => project);
}

export default function RelatedProjects({ projects, compact = false }: { projects: ContextProject[]; compact?: boolean }) {
  const t = useTranslations("MarkerQuotation");
  const locale = useLocale();
  if (!projects.length) return null;
  const trackProject = (slug: string) => quoteAnalytics.track(
    "quote_related_project_clicked", { ...analyticsContext(locale), related_project_slug: slug }, { key: slug },
  );

  return (
    <div className={compact ? "quote__related quote__related--compact" : "quote__related"}>
      <h2>{t("portfolio.title")}</h2>
      <ul role="list">
        {projects.map(({ slug, thumbnail, client, description }) => (
          <li key={slug}>
            <Link href={`/${locale}/projects/${slug}`} target="_blank" rel="noopener noreferrer" prefetch={false}
              onClick={() => trackProject(slug)} onAuxClick={(event) => { if (event.button === 1) trackProject(slug); }}>
              <Image src={thumbnail} {...blurPlaceholder(thumbnail)} alt="" width={640} height={400} sizes={compact ? "(max-width: 1024px) 120px, 260px" : "(max-width: 768px) 90vw, 30vw"} />
              <div>
                <h3>{client}</h3>
                <p>{description}</p>
                <small>{t("portfolio.newTab")} <span aria-hidden="true">↗</span></small>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
