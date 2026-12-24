import Link from "next/link";
import {getTranslations} from "next-intl/server";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";
import {getProjectBySlug, projects, type ProjectDiscipline} from "@/app/globals/data/projects.data";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import "./services.scss";

type Service = "branding" | "web" | "marketing";
type Section = {title: string; paragraphs?: string[]; items?: string[]};

const brandingSlugs = ["suhissa", "linmex", "nervo", "eje-central"];
const webDisciplines: readonly ProjectDiscipline[] = ["web-development", "corporate-website", "landing-page", "ecommerce"];

export default async function ServiceDetails({locale, service}: {locale: string; service: Service}) {
  const [t, projectCopy] = await Promise.all([
    getTranslations({locale, namespace: "ServicePages"}),
    getTranslations({locale, namespace: "Projects"}),
  ]);
  const sections = t.raw(`${service}.sections`) as Section[];
  const candidates = service === "branding"
    ? brandingSlugs.map(getProjectBySlug)
    : projects.filter(({categoryKey, disciplineKeys}) => service === "web"
      ? disciplineKeys?.some((key) => webDisciplines.includes(key))
      : categoryKey === "marketing" || disciplineKeys?.includes("social-media-design"));
  const related = candidates.flatMap((project) =>
    project && project.indexable !== false && projectCopy.has(`${project.slug}.client`) ? [project] : [],
  );
  const href = (path: string) => `/${locale}${path}`;

  return (
    <div className="service-editorial">
      {service !== "web" && (
        <section className="service-editorial__section">
          <div className="column__1">
            <h1>{t(`${service}.title`)}</h1>
            <p>{t(`${service}.intro`)}</p>
          </div>
        </section>
      )}

      {sections.map(({title, paragraphs, items}) => (
        <section className="service-editorial__section" key={title}>
          <div className="column__2">
            <div className="col__left"><h2>{title}</h2></div>
            <div className="col__right">
              {paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {items && <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>}
            </div>
          </div>
        </section>
      ))}

      {related.length > 0 && (
        <section className="service-editorial__section">
          <div className="column__2">
            <div className="col__left"><h2>{t("relatedProjects")}</h2></div>
            <div className="col__right">
              <ul>
                {related.map(({slug}) => (
                  <li key={slug}>
                    <Link className="underline" href={href(`${publicPaths.projects}/${slug}`)}>
                      {projectCopy(`${slug}.client`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="service-editorial__section">
        <div className="column__1">
          <h2>{t("cta.title")}</h2>
          <p>{t("cta.description")}</p>
          <AnimatedButton
            className="btn__red"
            href={href(service === "marketing" ? publicPaths.contact : publicPaths.quote)}
            label={t(service === "marketing" ? "cta.contact" : "cta.quote")}
          />
          <Link className="underline" href={href(publicPaths.services)}>{t("allServices")}</Link>
        </div>
      </section>
    </div>
  );
}
