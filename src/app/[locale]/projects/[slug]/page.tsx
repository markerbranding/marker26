import "./page.scss";
import Image from "next/image";
import Link from "next/link";
import {blurPlaceholder} from "@/app/globals/components/img/blurPlaceholders";
import {noIndex} from "@/app/globals/lib/siteSeo";
import {localizedPageMetadata} from "@/app/globals/lib/localizedMetadata";
import {notFound} from "next/navigation";
import {getTranslations} from "next-intl/server";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import {getAllSlugs, getNextProject, getProjectBySlug} from "@/app/globals/data/projects.data";
import HeroProjectDetail from "./components/HeroProjectDetail";
import ProjectAbout from "./components/ProjectAbout";
import ProjectContentBlocks from "./components/ProjectContentBlocks";
import type {ProjectEditorialCopy} from "./components/ProjectEditorialBlock";

type PageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

type ProjectCopy = {
  category: string;
  title?: string;
  client: string;
  description?: string;
  cardDescription?: string;
  sector: string;
  challenge?: string[];
  solution?: string[];
  metaTitle?: string;
  metaDescription?: string;
  concepts?: Record<string, string>;
  aboutProject?: string[];
  editorial?: Record<string, string | ProjectEditorialCopy>;
};

// SSG
export async function generateStaticParams() {
  const slugs = getAllSlugs();
  const locales = ["es", "en"];

  return locales.flatMap((locale) =>
    slugs.map((slug) => ({
      locale,
      slug,
    })),
  );
}

export async function generateMetadata({params}: PageProps) {
  const {locale, slug} = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const t = await getTranslations({
    locale,
    namespace: "Projects",
  });

  const data = t.raw(slug) as ProjectCopy;

  return {
    ...localizedPageMetadata(
      locale,
      `/projects/${slug}`,
      data.metaTitle ?? data.title ?? data.client,
      data.metaDescription ?? data.cardDescription ?? data.description,
      project.cover,
    ),
    ...(project.indexable === false ? {robots: noIndex} : {}),
  };
}

export default async function ProjectDetailPage({params}: PageProps) {
  const {locale, slug} = await params;

  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const t = await getTranslations({
    locale,
    namespace: "Projects",
  });

  const data = t.raw(slug) as ProjectCopy;
  const next = getNextProject(slug);
  const nextCopy = next ? t.raw(next.slug) as ProjectCopy : undefined;
  const year = new Date(project.createdAt).getUTCFullYear();

  const sectionLabel = t("section");
  const titleDescriptionLabel = t("titleDescription");

  return (
    <main id="ProjectDetail" className={`cat__${data.category.toLowerCase().replace(/\s+/g, '-')} project__${data.client.toLowerCase().replace(/\s+/g, '-')}`}>
      <PageBackgroundSetter color={project.color} navMode={project.navMode} />

      <HeroProjectDetail
        locale={locale}
        projectColor={project.color}
        projectColor2={project.color2}
        cover={project.cover}
        data={{
          category: data.category,
          categoryKey: project.categoryKey,
          coverAlt: data.client,
          client: data.client,
          description: data.description ?? "",
          sector: data.sector,
          sectorKey: project.sectorKey,
        }}
        disciplines={project.disciplineKeys?.map((key) => ({key, label: t(`disciplineLabels.${key}`)}))}
        editorial={{
          year,
          about: (
            <ProjectAbout
              label={t("aboutProjectLabel")}
              aboutProject={data.aboutProject ?? [...(data.challenge ?? []), ...(data.solution ?? [])]}
            />
          ),
          labels: {
            sector: t("projectSector"),
            year: t("projectYear"),
          },
        }}
        labels={{
          section: sectionLabel,
          titleDescription: titleDescriptionLabel,
          disciplines: t("projectDisciplines"),
        }}
      />

      <ProjectContentBlocks
        blocks={project.blocks}
        editorial={data.editorial}
        concepts={data.concepts}
        logoLabel={t("projectLogo", {client: data.client})}
        projectTitle={data.client}
        gifBackground={project.bgColorGif}
      />
      {next && nextCopy && (
        <section className="project-next">
          <Link className="project-next__link" href={`/${locale}/projects/${next.slug}`}>
            <span className="project-next__label">{t("nextProject")}</span>
            <h2>{nextCopy.client}</h2>
            {(nextCopy.cardDescription || nextCopy.description) && (
              <p>{nextCopy.cardDescription ?? nextCopy.description}</p>
            )}
            <ul className="project-next__disciplines" role="list">
              <li>{nextCopy.category}</li>
              {next.disciplineKeys?.map((key) => <li key={key}>{t(`disciplineLabels.${key}`)}</li>)}
            </ul>
            <div className="project-next__cover">
              <Image
                src={next.cover}
                {...blurPlaceholder(next.cover)}
                alt=""
                width={1920}
                height={1080}
                quality={82}
                sizes="100vw"
              />
            </div>
            
          </Link>
        </section>
      )}
    </main>
  );
}
