import {localizedAlternates} from "@/app/globals/lib/localizedMetadata";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import { projects } from "@/app/globals/data/projects.data";
import { getQuoteDeliveryConfig, getQuoteFormPreview } from "@/features/marker-quotation/deliveryConfig";
import { getQuotePrivacyPath } from "@/features/marker-quotation/quotePrivacy";
import Quotation from "./components/Quotation";
import "./page.scss";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MarkerQuotation" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: localizedAlternates(locale, publicPaths.quote),
  };
}

export default async function QuotePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Projects" });
  const portfolio = projects.flatMap(({ slug, thumbnail, disciplineKeys }) => {
    if (!disciplineKeys?.length) return [];
    return [{
      slug, thumbnail, disciplines: disciplineKeys,
      client: t(`${slug}.client`),
      description: t(`${slug}.cardDescription`),
    }];
  });
  return (
    <main id="MarkerQuotation">
      <PageBackgroundSetter color="#e2e7eb" navMode="light" />
      <Quotation portfolio={portfolio} privacyUrl={getQuoteDeliveryConfig() || getQuoteFormPreview() ? getQuotePrivacyPath(locale) : undefined} previewMode={getQuoteFormPreview()} />
    </main>
  );
}
