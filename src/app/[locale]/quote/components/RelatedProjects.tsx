"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ProjectDiscipline } from "@/app/globals/data/projects.data";
import type { ServiceId } from "@/features/marker-knowledge/catalog";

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

export function selectRelated(projects: ContextProject[], serviceIds: readonly ServiceId[], limit: number) {
  return projects.map((project) => {
    const matches = serviceIds.filter((id) => disciplinesByService[id].some((key) => project.disciplines.includes(key)));
    return { project, score: matches.filter((id) => id !== "custom-platform").length * 2 + Number(matches.includes("custom-platform")) };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ project }) => project);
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
              <Image src={thumbnail} alt="" width={640} height={400} sizes={compact ? "(max-width: 1024px) 120px, 260px" : "(max-width: 768px) 90vw, 30vw"} />
              <div>
                <h3>{client} <span aria-hidden="true">↗</span></h3>
                <p>{description}</p>
                <small>{t("portfolio.newTab")}</small>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
