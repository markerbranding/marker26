import { z } from "zod";

export const corporateSections = ["home", "about", "contact"] as const;
export const serviceModes = ["none", "overview", "individual"] as const;
export const managedContentOptions = ["products", "projects", "properties"] as const;
export const quantity = z.number().int().nonnegative();

function unique<T>(values: T[]) {
  return new Set(values).size === values.length;
}

export const webStructureSchema = z.strictObject({
  sections: z.array(z.enum(corporateSections)).refine(unique),
  informationCount: quantity,
  services: z.enum(serviceModes),
  managed: z.array(z.enum(managedContentOptions)).refine(unique),
  managedCount: quantity,
});

export type WebStructure = z.infer<typeof webStructureSchema>;

export function getWebTotals(structure: WebStructure) {
  const catalogs = structure.managed.length + structure.managedCount + Number(structure.services === "individual");
  return {
    catalogs,
    customViews: structure.sections.length + structure.informationCount + Number(structure.services === "overview") + catalogs * 2,
  };
}
