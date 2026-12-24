# Sitemap e indexación de Marker

- `/sitemap.xml` enumera las páginas indexables en español e inglés. Cada entrada contiene las dos variantes y `x-default` apunta a español, el idioma predeterminado.
- Cada página usa su propia canónica HTTPS bajo `https://www.marker.mx`. El listado de proyectos conserva una canónica limpia al aplicar filtros.
- `/robots.txt` anuncia el sitemap y excluye el rastreo de endpoints bajo `/api/`. Agradecimiento, documentos legales en borrador y fichas marcadas con `indexable: false` permiten el rastreo y devuelven `noindex, follow`. Quedan fuera del sitemap.

Para publicar una ficha en el índice, completa el contenido en ambos diccionarios, verifica su título y descripción, y retira `indexable: false` en `projects.data.ts`. Las fichas y el sitemap leen el mismo catálogo local en `projects.data.ts`. En cada compilación, un proyecto con las dos traducciones listas y sin `indexable: false` entra automáticamente en el sitemap con sus rutas en español e inglés. No hay un registro adicional de slugs ni revalidación de CMS para esta fuente local.

Los servicios con rutas nuevas se agregan a `publicPaths` en `src/app/globals/lib/siteSeo.ts` cuando ambas versiones estén publicadas. Si el sitio incorpora artículos o servicios desde un CMS, el sitemap deberá consultar la misma fuente de contenido publicado que sus páginas y compartir su política de revalidación.

Después de publicar, comprueba que `/sitemap.xml`, `/robots.txt` y las URLs listadas responden en el dominio canónico. Envía el sitemap en Google Search Console y usa Inspección de URLs para revisar una página de cada idioma.

## Migración a marker.mx

El origen SEO se define en `src/app/globals/lib/siteSeo.ts`. Sitemap, robots, metadataBase, canónicas, hreflang, Open Graph y el JSON-LD de la organización lo reutilizan. Las rutas localizadas y las exclusiones del sitemap siguen la configuración existente. Los enlaces y remitentes del flujo de correo se gestionan por separado.

En Vercel, verifica en **Settings → Domains** que `www.marker.mx` esté asociado al despliegue de producción. Este cambio de SEO no requiere variables de entorno nuevas. Si el dashboard contiene una configuración histórica que sobrescribe el host o las cabeceras SEO, revísala al publicar. Las redirecciones del dominio anterior quedan para una fase posterior.
