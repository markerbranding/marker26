<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Convenciones de SCSS

- Anida los estilos según la jerarquía real del HTML de la página o el componente, incluso si eso supone repetir algunas clases en bloques distintos.
- Escribe una declaración por línea. Después de cada punto y coma, continúa en la línea siguiente.
- Al reorganizar estilos existentes, conserva las clases, las declaraciones, la especificidad y el orden de la cascada. Si hace falta añadir un contenedor solo para reflejar la jerarquía, usa `:where()` para conservar la especificidad.
