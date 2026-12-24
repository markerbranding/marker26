import {getTranslations} from "next-intl/server";
import Link from "next/link";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import {pageMetadata} from "@/app/globals/lib/localizedMetadata";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import "./components/services.scss";

const services = ["branding", "web", "marketing"] as const;

export const generateMetadata = pageMetadata("services", publicPaths.services);

export default async function ServicesPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: "ServicePages"});

  return (
    <main id="Services" className="service-editorial">
      <PageBackgroundSetter color="var(--color-initial)" navMode="light" />
      <section className="service-editorial__section">
        <div className="column__1">
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
        </div>
      </section>
      {services.map((service) => (
        <section className="service-editorial__section" key={service}>
          <div className="column__2">
            <div className="col__left">
              <h2>
                <Link className="underline" href={`/${locale}${publicPaths[service]}`}>
                  {t(`overview.${service}.title`)}
                </Link>
              </h2>
            </div>
            <div className="col__right">
              <p>{t(`overview.${service}.description`)}</p>
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}
