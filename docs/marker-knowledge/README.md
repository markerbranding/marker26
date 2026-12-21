# Marker Knowledge

Fuente de conocimiento comercial de Marker para el sitio, propuestas y preguntas frecuentes. El módulo es TypeScript sin dependencias de React, Next.js ni servicios externos.

## Archivos

- `types.ts` define categorías, ofertas, precios, plazos y complementos.
- `catalog.ts` exporta `catalogVersion`, `categories`, `services`, `complements` y los tipos de sus identificadores.
- `policies.ts` contiene condiciones comerciales, plazos de combinaciones y el estándar web.
- `faq.ts` vincula preguntas y respuestas localizadas con servicios, complementos, categorías y políticas.
- `src/messages/es.json` y `src/messages/en.json` contienen el namespace `MarkerKnowledge`. Los importes, cantidades, porcentajes y plazos operativos se consultan en TypeScript.

## Consulta y mantenimiento

```ts
import { catalogVersion, services } from "@/features/marker-knowledge/catalog";
import { commercialPolicy } from "@/features/marker-knowledge/policies";
import { faq } from "@/features/marker-knowledge/faq";

const { price, label } = services["visual-identity"];
const currency = commercialPolicy.currency;
const relatedServices = faq["identity-price"].services;
```

Los consumidores resuelven las claves de localización en su idioma. En next-intl pueden consultarse como claves completas desde el traductor raíz o sin el prefijo `MarkerKnowledge.` desde el traductor de ese namespace.

Para actualizar una tarifa, modifica la fuente de la oferta en `catalog.ts` o `webModel.ts`. `amountMinor` se guarda en centavos de MXN y la política indica cómo convertirlo a pesos. Si la tarifa pasa a requerir valoración, usa `{ kind: "custom" }`. Actualiza `catalogVersion` al publicar cambios comerciales. La versión mayor 2.0.0 sustituyó los paquetes web. La versión 2.1.0 reduce la tarifa de catálogo y conserva el contrato de configuración, por lo que los borradores compatibles vuelven a calcularse sin perder selecciones. `webModel.ts` centraliza las tarifas por módulo y funcionalidad. Las tarifas son preliminares para revisión interna. El motor registra la versión utilizada en cada cotización. Git conserva el historial de versiones.

Marker Quotation consulta el catálogo y las políticas mediante su [motor de cotización](QUOTATION_RULES.md). La [interfaz del cotizador](QUOTATION_UX.md) usa ese motor. Marker AI podrá recuperar las mismas referencias para responder preguntas o invocar ese motor.

El catálogo y los mensajes reúnen conocimiento comercial destinado a consulta. Los campos marcados como provisionales o pendientes deben presentarse como tales. Mantén costos internos, credenciales, márgenes y datos de clientes fuera de este módulo y de los archivos de traducciones. Si más adelante existe conocimiento reservado, mantenlo separado y restringe su acceso desde la integración que lo consuma.

## Publicación y dirección de arte

La [guía de analítica y publicación](ANALYTICS.md) reúne el catálogo de eventos, consentimiento, verificaciones y requisitos pendientes externos. El [contrato de la interfaz](UI_CONTRACT.md) identifica los componentes y las clases que deben conservarse durante el refinamiento.
