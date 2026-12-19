import { categories, complements, services } from "../marker-knowledge/catalog";
import { commerceFeatures, webModules } from "../marker-knowledge/webModel";
import type { OfferingReference } from "./types";

export function getOffering(reference: OfferingReference) {
  switch (reference.kind) {
    case "service": return services[reference.id];
    case "complement": return complements[reference.id];
    case "category": return categories[reference.id];
    case "web-module": return webModules[reference.id];
    case "commerce-feature": return commerceFeatures[reference.id];
  }
}
