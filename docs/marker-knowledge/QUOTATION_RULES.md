# Marker Quotation

`calculateQuote(input)`, en `src/features/marker-quotation/calculateQuote.ts`, ejecuta el mismo cálculo para cualquier consumidor. Importa `QuoteConfiguration` y `QuoteResult` desde `src/features/marker-quotation/types.ts`. La función recibe `unknown` para validar también configuraciones de consumidores que envían JSON.

## Contrato

- Indica `catalogVersion`. El motor usa exclusivamente la versión activa y devuelve un error si la versión solicitada es distinta.
- `branding.services` admite identificadores únicos. Los complementos seleccionados requieren `visual-identity`. `brochure: true` selecciona el alcance base. `brochure: { pages, complex }` permite especificar su alcance para determinar si requiere valoración. `specialApplications` registra una valoración independiente de las aplicaciones adicionales estándar.
- `web` admite una modalidad. Corporativo y e-commerce reciben `structure` con IDs de `pages`, `catalogs` y contadores `otherPages`, `otherCatalogs`. El motor deriva las unidades desde las selecciones y rechaza identificadores repetidos, totales calculados por un cliente y contadores superiores a 1,000 por campo como límite técnico.
- En e-commerce, `features` admite IDs únicos. Productos y al menos una página son obligatorios. Historial y favoritos requieren cuentas. Las funcionalidades sin tarifa, incluidas otras funcionalidades, quedan pendientes. Para evitar duplicidad, el campo genérico `specialFunctionality` se reserva para las otras modalidades.
- `additionalLanguages` conserva su tarifa en modalidades convencionales. En plataforma personalizada, `multilingual` requiere valoración.
- `digitalMarketing: true` registra interés sin tarifa automática. El mantenimiento correctivo se consulta por separado.
- Cero y omisión se conservan como entradas distintas. Omitir un complemento opcional deja el alcance sin seleccionar. Los errores de entrada producen `{ ok: false, errors }`, con código y ruta de campo, más detalles cuando corresponden.

## Resultado y cálculo

El resultado válido contiene la configuración validada, servicios en orden de referencia, líneas calculadas, conceptos pendientes, plazos por categoría, advertencias, pago y vigencia. Las referencias se resuelven mediante `getOffering`, incluidos módulos y funcionalidades web para consultar alcances y exclusiones.

- `complete` indica que todos los conceptos seleccionados tienen tarifa calculable. `partial` combina importes calculados y conceptos pendientes. `custom-valuation` devuelve `amounts: null`.
- `isMinimum` indica que alguna línea calculada usa tarifa mínima, independientemente del estado. No hay descuentos automáticos.
- Una sola infraestructura por proyecto web cotizable, más páginas estáticas y catálogos seleccionados. Landing incluye exactamente una página. E-commerce añade el módulo transaccional. Los listados y fichas se cobran por catálogo y carrito y checkout pertenecen al módulo. Idiomas y funcionalidades calculables se suman según sus propias tarifas.
- Landing con una página suma 22,000 MXN. Con Inicio y Blog, corporativo suma 28,500 MXN. La tienda de 56,000 MXN con cuentas, historial y descuentos resulta desde 72,000 MXN. Todos los ejemplos son antes de IVA.
- Los productos y sumas se realizan con `bigint` en centavos de MXN. El IVA se aplica al subtotal y se redondea una vez al centavo más cercano, con mitades hacia arriba. Si el total supera el rango de enteros seguros de JavaScript, se devuelve `amount-out-of-range`. La respuesta contiene números seguros serializables.
- Los plazos se presentan por categoría. Los extras pueden modificar los tiempos y la planificación conjunta requiere confirmación. Cualquier fecha de vencimiento se calcula fuera del motor a partir de una fecha de emisión explícita. El anticipo y cierre aplican por etapa o servicio.

## Ejemplo

```ts
import { catalogVersion } from "@/features/marker-knowledge/catalog";
import { calculateQuote } from "@/features/marker-quotation/calculateQuote";
import type { QuoteConfiguration } from "@/features/marker-quotation/types";

const configuration = { catalogVersion, digitalMarketing: true } satisfies QuoteConfiguration;
const result = calculateQuote(configuration);
```

El ejemplo devuelve el siguiente JSON.

```json
{
  "ok": true,
  "quote": {
    "catalogVersion": "2.0.0",
    "currency": "MXN",
    "configuration": { "catalogVersion": "2.0.0", "digitalMarketing": true },
    "selectedServices": [],
    "lines": [],
    "pending": [
      { "reference": { "kind": "category", "id": "digital-marketing" }, "reason": "custom-pricing" }
    ],
    "warnings": [],
    "timelines": [],
    "payment": { "depositPercent": 50, "completionPercent": 50, "appliesPer": "contracted-stage-or-service" },
    "validity": { "calendarDays": 30 },
    "preliminary": true,
    "status": "custom-valuation",
    "amounts": null,
    "isMinimum": false
  }
}
```

El futuro asistente puede usar esta misma función con una configuración estructurada y resolver las referencias mediante Marker Knowledge.

## Pruebas

Desde la raíz del repositorio, con TypeScript y el runner integrado de Node.

```sh
build_dir=$(mktemp -d)
./node_modules/.bin/tsc --target ES2020 --module commonjs --esModuleInterop \
  --strict --skipLibCheck --outDir "$build_dir" \
  src/features/marker-quotation/calculateQuote.test.ts &&
NODE_PATH="$PWD/node_modules" node --test "$build_dir/marker-quotation/calculateQuote.test.js"
```
