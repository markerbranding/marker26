# Sitemap e indexación de Marker

- `/sitemap.xml` enumera las páginas indexables en español e inglés. Cada entrada contiene las dos variantes y `x-default` apunta a español, el idioma predeterminado.
- Cada página usa su propia canónica HTTPS bajo `https://marker.com.mx`. El listado de proyectos conserva una canónica limpia al aplicar filtros.
- `/robots.txt` anuncia el sitemap y excluye el rastreo de endpoints bajo `/api/`. Agradecimiento, documentos legales en borrador y fichas marcadas con `indexable: false` permiten el rastreo y devuelven `noindex, follow`. Quedan fuera del sitemap.

Para publicar una ficha en el índice, completa el contenido en ambos diccionarios, verifica su título y descripción, y retira `indexable: false` en `projects.data.ts`. Los proyectos registrados se incorporan al sitemap al compilar el sitio.

Después de publicar, comprueba que `/sitemap.xml`, `/robots.txt` y las URLs listadas responden en el dominio canónico. Envía el sitemap en Google Search Console y usa Inspección de URLs para revisar una página de cada idioma.
