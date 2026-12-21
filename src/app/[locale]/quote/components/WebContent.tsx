"use client";

import { useTranslations } from "next-intl";
import { webPageIds, webStructurePolicy } from "@/features/marker-knowledge/webModel";
import { otherContentLimit, type WebStructure } from "@/features/marker-quotation/webStructure";
import { Choice, Quantity, toggle } from "./QuoteControls";
import { selectableWebCatalogs } from "./quotationState";

export default function WebContent({ mode, structure, onChange }: {
  mode: "corporate" | "ecommerce";
  structure: WebStructure;
  onChange: (structure: WebStructure) => void;
}) {
  const t = useTranslations("MarkerQuotation");
  return <>
    <p>{t("webContent.description")}</p>
    <fieldset className="choices">
      <h2>{t("webContent.pageGroup")}</h2>
      <div className="quote__sections">
        {webPageIds.map((id) => <Choice key={id} checked={structure.pages.includes(id)}
          onChange={() => onChange({ ...structure, pages: toggle(structure.pages, id) })}>{t(`webContent.pages.${id}`)}</Choice>)}
      </div>
      <Quantity label={t("webContent.otherPages")} value={structure.otherPages} max={otherContentLimit}
        onChange={(otherPages) => onChange({ ...structure, otherPages })} />
    </fieldset>
    <fieldset className="choices">
      <h2>{t("webContent.catalogGroup")}</h2>
      <p className="quote__note">{t("webContent.catalogDescription")}</p>
      <div className="quote__sections">
        {selectableWebCatalogs.map((id) => {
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
