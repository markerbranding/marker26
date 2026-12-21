import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import "./page.scss";

const updatedAt = "2026-12-20";
type Props = { params: Promise<{ locale: string; document: string }> };

function legalDocument(document: string) {
  if (document !== "privacy" && document !== "terms") notFound();
  return document;
}

export function generateStaticParams() {
  return [{ document: "privacy" }, { document: "terms" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, document } = await params;
  const key = legalDocument(document);
  const t = await getTranslations({ locale, namespace: "Legal" });
  return {
    title: `${t(`${key}.title`)} | Marker`,
    description: t(`${key}.description`),
    metadataBase: new URL("https://marker.com.mx"),
    alternates: {
      canonical: `/${locale}/legal/${key}`,
      languages: { es: `/es/legal/${key}`, en: `/en/legal/${key}` },
    },
    robots: { index: false, follow: true },
  };
}

export default async function LegalPage({ params }: Props) {
  const { locale, document } = await params;
  const key = legalDocument(document);
  setRequestLocale(locale);
  const t = await getTranslations("Legal");
  const sections = t.raw(`${key}.sections`) as { title: string; body: string }[];
  const date = new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(updatedAt));

  return (
    <main id="MarkerLegal">
      <PageBackgroundSetter color="var(--color-initial)" navMode="light" />
      <article className="column__1">
        <header>
          <h1>{t(`${key}.title`)}</h1>
          <p>{t("draft")}</p>
          <p>{t("updated")} <time dateTime={updatedAt}>{date}</time></p>
        </header>
        {sections.map(({ title, body }) => (
          <div className="legal__section" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </div>
        ))}
        <a href="mailto:info@marker.com.mx">info@marker.com.mx</a>
      </article>
    </main>
  );
}
