import { z } from "zod";
import { webCatalogIds, webPageIds } from "../marker-knowledge/webModel";

export const quantity = z.number().int().nonnegative();
// Transport and arithmetic guard, independent of the commercial scope.
export const otherContentLimit = 1_000;
export const contentQuantity = quantity.max(otherContentLimit);

export function unique<T>(values: T[]) {
  return new Set(values).size === values.length;
}

export const webStructureSchema = z.strictObject({
  pages: z.array(z.enum(webPageIds)).max(webPageIds.length).refine(unique),
  otherPages: contentQuantity,
  catalogs: z.array(z.enum(webCatalogIds)).max(webCatalogIds.length).refine(unique),
  otherCatalogs: contentQuantity,
});

export type WebStructure = z.infer<typeof webStructureSchema>;

export function getWebTotals(structure: WebStructure) {
  return {
    pages: structure.pages.length + structure.otherPages,
    catalogs: structure.catalogs.length + structure.otherCatalogs,
  };
}
