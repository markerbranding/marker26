import "./page.scss";
import {notFound} from "next/navigation";
import {getTranslations} from "next-intl/server";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import {getAllSlugs, getProjectBySlug} from "@/app/globals/data/projects.data";
import HeroProjectDetail from "./components/HeroProjectDetail";
import ProjectAbout from "./components/ProjectAbout";
import ProjectContentBlocks from "./components/ProjectContentBlocks";
import type {ProjectEditorialCopy} from "./components/ProjectEditorialBlock";
import ProjectGalleryBlock from "./components/ProjectGalleryBlock";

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
  sector: string;
  challenge?: string[];
  solution?: string[];
  weDo?: string[];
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
    title: data.metaTitle ?? data.title ?? data.client,
    description: data.metaDescription ?? data.description,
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
  const projectTitle = project.blocks ? data.client : (data.title ?? data.client);
  const year = new Date(project.createdAt).getUTCFullYear();

  const sectionLabel = t("section");
  const titleDescriptionLabel = t("titleDescription");
  const titleWeDoLabel = t("titleWeDo");
  const titleYear = t("titleYear");
  const titleChallengeLabel = t("titleChallenge");
  const titleSolutionLabel = t("titleSolution");

  return (
    <main id="ProjectDetail" className={`cat__${data.category.toLowerCase().replace(/\s+/g, '-')} project__${data.client.toLowerCase().replace(/\s+/g, '-')}`}>
      <PageBackgroundSetter color={project.color} navMode={project.navMode} />

      <HeroProjectDetail
        locale={locale}
        projectColor2={project.color2}
        cover={project.cover}
        data={{
          category: data.category,
          categoryKey: project.categoryKey,
          coverAlt: projectTitle,
          client: data.client,
          description: data.description ?? "",
          sector: data.sector,
          sectorKey: project.sectorKey,
        }}
        disciplines={project.disciplineKeys?.map((key) => ({key, label: t(`disciplineLabels.${key}`)}))}
        editorial={project.blocks ? {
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
        } : undefined}
        labels={{
          section: sectionLabel,
          titleDescription: titleDescriptionLabel,
          disciplines: t("projectDisciplines"),
        }}
      />

      {project.blocks ? (
        <ProjectContentBlocks
          blocks={project.blocks}
          editorial={data.editorial}
          concepts={data.concepts}
          logoLabel={t("projectLogo", {client: data.client})}
          projectTitle={projectTitle}
          gifBackground={project.bgColorGif}
        />
      ) : (
        <>
          <section className="section__intro fadeInOut">
            <div className="column__2">
              <div className="col__left">
                <h3 style={{color: project.color2}}>{titleYear}</h3>
                <p>{year}</p>
              </div>
              <div className="col__right">
                <h3 style={{color: project.color2}}>{titleChallengeLabel}</h3>
                {data.challenge?.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="column__1">
              {project.introImage.map((block, index) => (
                <ProjectGalleryBlock
                  key={index}
                  block={block}
                  projectTitle={projectTitle}
                  rowNumber={index + 1}
                  gifBackground={project.bgColorGif}
                />
              ))}
            </div>
          </section>

          <section className="section__solution fadeInOut">
            <div className="column__2">
              <div className="col__left">
                <h3 style={{color: project.color2}}>{titleWeDoLabel}</h3>
                <ul role="list">
                  {data.weDo?.map((item, index) => (
                    <li key={index} className="project__gallery-item">{item}</li>
                  ))}
                </ul>
              </div>
              <div className="col__right">
                <h3 style={{color: project.color2}}>{titleSolutionLabel}</h3>
                {data.solution?.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>

          <section className="section__gallery">
            <div className="project__gallery fadeInOut">
              {project.gallery.map((block, index) => (
                <ProjectGalleryBlock
                  key={index}
                  block={block}
                  projectTitle={projectTitle}
                  rowNumber={index + 1}
                  gifBackground={project.bgColorGif}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
