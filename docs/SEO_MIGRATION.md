# Migración de marker.com.mx a www.marker.mx

La activación queda deshabilitada por defecto. El mapa se ejecuta antes de next-intl y solo para solicitudes GET y HEAD en `marker.com.mx` o `www.marker.com.mx`. Cada equivalencia definitiva devuelve un 308 hacia la ruta final HTTPS, conservando el idioma y la consulta. Las variantes con diagonal final llegan directamente al destino sin diagonal. Para las categorías, la ruta antigua determina `category` y se conservan los demás parámetros. El host canónico mantiene el comportamiento de Next.js.

## Inventario y equivalencias

El [inventario de prueba](../scripts/marker-legacy-paths.json) contiene 97 rutas únicas procedentes del sitemap público anterior, más la raíz y los avisos de privacidad enlazados desde ambas portadas. Son rutas por host, no redirects encadenados entre hosts. Complementa este inventario con las URL que aparezcan en Search Console, analítica o registros del servidor antes del corte.

| Origen | Destino preparado |
| --- | --- |
| `/` | `/es` |
| `/{idioma}/`, `/{idioma}/about/`, `/{idioma}/contact/` | Misma ruta e idioma sin diagonal final |
| `/{idioma}/services/`, `/{idioma}/services/branding/`, `/{idioma}/services/web/`, `/{idioma}/services/marketing/` | Misma ruta e idioma sin diagonal final |
| `/{idioma}/privacy/` | `/{idioma}/legal/privacy`. Excepción explícita al criterio de indexación. Conserva `noindex` y queda fuera del sitemap. |
| `/{idioma}/work/` | `/{idioma}/projects` |
| `/{idioma}/work/branding/`, `/{idioma}/work/web/` | `/{idioma}/projects?category=branding` o `?category=web` |
| `/{idioma}/work/{slug}/` | `/{idioma}/projects/{slug}` si está en el catálogo y es indexable |

El mapa de proyectos usa `projects.data.ts`, como las fichas y el sitemap. Una categoría solo se redirige al filtro si tiene al menos un proyecto indexable. La canónica y los enlaces de idioma de los filtros apuntan al listado limpio. Las rutas desconocidas se quedan sin equivalencia automática.

### Pendientes en ambos idiomas

| Rutas anteriores bajo `/es` y `/en` | Condición para incorporar |
| --- | --- |
| `/work/altozano/`, `/work/iotam/`, `/work/mg-promotora-de-vivienda/`, `/work/nonacsa/`, `/work/omen/`, `/work/tubos-industriales/`, `/work/turena/` | Publicar sus fichas indexables en el catálogo. Si un slug cambia, registrar una equivalencia explícita tras validar el destino. |
| `/work/marketing/` | Incorporar proyectos indexables a esa categoría o definir una página de categoría equivalente. |
| `/blog/`, `/blog/branding/`, `/blog/logo/`, `/blog/marketing/`, `/blog/web/` | Publicar el índice y las categorías correspondientes. |
| Los seis artículos por idioma del inventario | Publicar sus destinos conservando el slug original por idioma. |

Con las páginas de servicios y la excepción de privacidad se prepararon 59 equivalencias de las 97 rutas inventariadas. Quedan 38 rutas pendientes.

El inventario JSON conserva por separado los slugs ES y EN de cada artículo. `legacyMigration.ts` admite redirigir a la misma ruta del blog sin diagonal final solo si está en el conjunto de rutas publicadas e indexables del idioma correspondiente. Ese conjunto está vacío porque todavía no hay blog en App Router. Al implementarlo, conéctalo a la misma fuente de publicación del blog y del sitemap. Mantén los artículos pendientes fuera del mapa hasta que respondan 200 con su canónica final.

## Ensayo antes del cambio

Desde la raíz del repositorio, inicia un servidor local de producción con el interruptor activo solo para el proceso de prueba. En otra terminal, ejecuta el comprobador. Al pasar la ruta de exportación se genera un JSON con las equivalencias confirmadas y el inventario pendiente.

```sh
MARKER_LEGACY_REDIRECTS=true npm run build
MARKER_LEGACY_REDIRECTS=true npm run start -- -p 3398
```

```sh
node scripts/check-seo-migration.mjs http://localhost:3398 /tmp/marker-migration-verified.json
```

El comprobador usa los dos hosts antiguos contra localhost. Comprueba código 308, idioma, consulta, canónica, variantes `hreflang`, ausencia de `noindex` y presencia del destino en el sitemap. La excepción de privacidad se valida por separado y exige HTTP 200, canónica localizada, `noindex` y ausencia del sitemap. Los destinos se verifican sin seguir redirecciones. Al terminar, detén el servidor de prueba. Una compilación ordinaria deja el interruptor apagado.

## Activación posterior

1. Publica primero el build canónico en `www.marker.mx`. Comprueba en ese host los destinos prioritarios, el sitemap y las canónicas. Conserva el sitio anterior para las rutas pendientes.
2. **Si mantienes el servidor anterior**, instala allí las equivalencias verificadas como reglas exactas para ambos hosts, con y sin diagonal final. Conserva la consulta y sirve las rutas pendientes con la aplicación anterior. Aplica las equivalencias también a HTTP si gestionas ese ingreso. Cada host anterior debe redirigir directamente al destino nuevo, sin saltar antes por el otro host. Si la plataforma fuerza HTTPS antes de evaluar las reglas, verifica ese salto adicional por separado. Esta opción permite migrar por etapas sin mover tráfico pendiente.
3. **Si los hosts anteriores se asociarán al proyecto de Vercel**, verifica antes que las rutas pendientes tengan destino o se sigan sirviendo mediante una capa anterior. Activa `MARKER_LEGACY_REDIRECTS=true` para el build y el entorno de ejecución de producción cuando autorices el corte. Los dominios anteriores deben llegar al proxy sin una regla global de redirección de dominio que lo anteceda. El proxy del nuevo sitio por sí solo no sirve el contenido anterior de rutas pendientes.
4. Comprueba las respuestas desde fuera con ambos hosts y verifica que la primera respuesta 301 o 308 apunte al destino final que devuelve 200. Mantén el despliegue anterior disponible durante la transición. Si una equivalencia debe retirarse, restaura el enrutamiento anterior. Los clientes pueden conservar en caché redirecciones permanentes ya emitidas.
5. Después del corte, envía el sitemap nuevo en Search Console y vigila errores de rastreo y cobertura. Usa Cambio de dirección solo cuando el movimiento del sitio esté en marcha y puedas verificar ambas propiedades.

Referencias: [Next.js Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy), [redirecciones en Vercel](https://vercel.com/docs/routing/redirects) y [guía de migración de Google](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).
