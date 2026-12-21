# Modelo comercial

El [catálogo TypeScript](../../src/features/marker-knowledge/catalog.ts) es la referencia vigente de tarifas, alcances, exclusiones y dependencias. Las [políticas](../../src/features/marker-knowledge/policies.ts) contienen las condiciones comunes y los plazos combinados.

## Categorías y alcance

- **Branding** incluye estrategia de marca, logo con identidad visual y naming. Estrategia, naming e identidad visual se pueden contratar por separado. El diseño de logotipo forma parte de identidad visual. Se excluyen de los alcances respectivos la implementación de campañas, la producción física y el registro legal. La consulta del naming ante el IMPI es preliminar.
- **Complementos de Branding** requieren identidad visual. Las aplicaciones estándar adicionales se ofrecen por unidad y las especiales pasan a valoración. El brochure habitual abarca de 12 a 16 páginas, incluidas portada y contraportada. El máximo base es 16. Mayor extensión o complejidad requiere valoración. El brochure toma como base el material del cliente y excluye impresión, fotografía y redacción especializada. El manual extendido amplía los lineamientos del manual básico. El plazo de los complementos depende del alcance.
- **Desarrollo Web** usa infraestructura compartida una vez por proyecto. Incluye dirección visual, Next.js, Sanity, navegación, footer, componentes, fundamentos responsive, SEO y GEO técnicos, medición, puesta en marcha y garantía vigente.
- **Páginas y catálogos.** Una página estática es una estructura informativa convencional. Un catálogo incluye listado y ficha dinámica reutilizable, modelo de contenidos, administración y metadatos individuales. Se cobra una unidad de catálogo por par de estructuras. El blog es un catálogo seleccionable. La carga ilimitada y funcionalidades especiales quedan fuera de la tarifa convencional.
- **Landing, corporativo y e-commerce.** La landing combina infraestructura y una página. Corporativo requiere al menos un contenido, entre páginas y catálogos. E-commerce agrega el módulo transaccional y requiere una página y Productos. Carrito, checkout de invitado, Stripe, administración básica, órdenes, precios, disponibilidad, confirmaciones y entrega básica son parte del módulo. Cuentas, historial, favoritos, descuentos, reseñas y demás opciones se cotizan por separado. Historial y favoritos requieren cuentas. Plataformas personalizadas quedan a valoración.
- **Complementos web.** Se incluye un idioma y se conserva la tarifa para implementación convencional por idioma adicional. El cliente proporciona traducciones. Los requisitos especiales, la plataforma personalizada y la complejidad extraordinaria se valoran por alcance. Mantenimiento correctivo se consulta por separado.
- **Marketing Digital** permite registrar interés junto con otras categorías. Está en redefinición, requiere valoración y queda fuera de la estimación monetaria.

## Precios, plazos y condiciones

- `fixed` indica una tarifa definida. `minimum` indica un importe de partida sujeto a confirmación de alcance. `custom` indica valoración personalizada y carece de importe.
- Las tarifas base son en MXN antes de IVA. La política central registra el porcentaje de IVA y el reparto del anticipo y cierre por etapa o servicio. Se pueden combinar categorías y no hay descuentos automáticos. La vigencia de referencia es de 30 días naturales. Toda estimación queda sujeta a confirmación de alcance y condiciones.
- Los servicios de Branding seleccionados se suman para determinar el precio de referencia. Los plazos de las combinaciones se consultan en la política y naming añade una semana al calendario de un proyecto combinado. Los plazos son estimados y quedan sujetos a confirmación. El orden de referencia es estrategia, naming e identidad visual.
- La política web recoge la garantía por errores atribuibles al desarrollo original, los requisitos de entrega de información y traducciones, y los gastos externos a cargo del cliente según el alcance. El SEO técnico y los fundamentos para GEO no garantizan posicionamiento, resultados comerciales ni seguridad absoluta.

## Referencias del modelo modular

El [modelo TypeScript](../../src/features/marker-knowledge/webModel.ts) contiene las tarifas por unidad. Como ejemplos antes de IVA, landing suma 22,000 MXN, corporativo con Inicio y Blog suma 27,500 MXN y e-commerce con Inicio y Productos suma 48,000 MXN. El catálogo tiene una tarifa unitaria de 5,500 MXN. Productos usa la misma partida en e-commerce. El precio de entrada se calcula desde las mismas partidas.

## Confirmaciones pendientes

- Las tarifas 2.1.0 son preliminares y requieren revisión comercial de Marker antes de publicación.
- Conservar los plazos como referencia inicial y revisarlos con los datos de productividad de Marker Dev Master. Las unidades adicionales no generan semanas automáticamente.

- Por proyecto, confirmar plazos de complementos y aplicaciones especiales, condiciones de e-commerce como envíos, impuestos y variantes, y diagnóstico de mantenimiento.
- Los servicios y reglas de Marketing Digital quedan sujetos a su definición comercial.
