"use client";

import { useTranslations } from "next-intl";
import type { Price } from "@/features/marker-knowledge/types";
import { webCatalogIds, webModules, webPageIds, webStructurePolicy } from "@/features/marker-knowledge/webModel";
import { otherContentLimit, type WebStructure } from "@/features/marker-quotation/webStructure";
import { Choice, Quantity, toggle } from "./QuoteControls";

export default function WebContent({ mode, structure, onChange, tariff }: {
  mode: "corporate" | "ecommerce";
  structure: WebStructure;
  onChange: (structure: WebStructure) => void;
  tariff: (price: Price) => string;
}) {
  const t = useTranslations("MarkerQuotation");
  return <>
    <p>{t("webContent.description")}</p>
    <p className="quote__note">{t("price.beforeTax")}</p>
    <fieldset>
      <legend>{t("price.perUnit", { label: t("webContent.pageGroup"), price: tariff(webModules["static-page"].price) })}</legend>
      <div className="quote__sections">
        {webPageIds.map((id) => <Choice key={id} checked={structure.pages.includes(id)}
          onChange={() => onChange({ ...structure, pages: toggle(structure.pages, id) })}>{t(`webContent.pages.${id}`)}</Choice>)}
      </div>
      <Quantity label={t("webContent.otherPages")} value={structure.otherPages} max={otherContentLimit}
        onChange={(otherPages) => onChange({ ...structure, otherPages })} />
    </fieldset>
    <fieldset>
      <legend>{t("price.perUnit", { label: t("webContent.catalogGroup"), price: tariff(webModules["catalog-section"].price) })}</legend>
      <p className="quote__note">{t("webContent.catalogDescription")}</p>
      <div className="quote__sections">
        {webCatalogIds.map((id) => {
          const required = mode === "ecommerce" && id === webStructurePolicy.requiredCommerceCatalog;
          return <Choice key={id} disabled={required} checked={structure.catalogs.includes(id)}
            onChange={() => onChange({ ...structure, catalogs: toggle(structure.catalogs, id) })}>
            {t(`webContent.catalogs.${id}`)}
            {required && <small>{t("webContent.requiredProducts")}</small>}
            {id === "blog" && <small>{t("webContent.blogHint")}</small>}
          </Choice>;
        })}
      </div>
      <Quantity label={t("webContent.otherCatalogs")} value={structure.otherCatalogs} max={otherContentLimit}
        onChange={(otherCatalogs) => onChange({ ...structure, otherCatalogs })} />
    </fieldset>
  </>;
}
