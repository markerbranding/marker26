# Medición del cotizador

## Auditoría

El repositorio carecía de carga de Google Tag Manager, GA4, Meta Pixel, `dataLayer` y un mecanismo de consentimiento para cookies o analítica. Contacto y Newsletter gestionan sus respuestas sin eventos de medición. El consentimiento comercial del formulario y el de Newsletter tienen finalidades distintas de la analítica.

## Integración y consentimiento

`NEXT_PUBLIC_GTM_ID` configura el contenedor web en `src/app/[locale]/layout.tsx`. `AnalyticsBootstrap.tsx` lee la configuración en cliente y `src/app/globals/analytics/client.ts` ofrece el emisor tipado. Un identificador ausente o inválido, SSR o la ausencia de consentimiento dejan inertes el script y los eventos. No se acumulan eventos para enviarlos después de obtener permiso. El script se inserta de forma asíncrona cuando coinciden configuración y consentimiento.

Antes de activar GTM, conectar el mecanismo aprobado de consentimiento con `setAnalyticsConsent(boolean)`. Inicializar con la decisión vigente del usuario y llamar al adaptador cuando cambie. El cotizador no obtiene autorización de casillas comerciales, variables de entorno, parámetros de URL, idioma ni acciones de navegación. A la primera carga autorizada, Google recibe consentimiento inicial denegado y la actualización de analítica concedida antes del arranque del contenedor. Las señales de publicidad siguen denegadas. Al revocar, se detienen los eventos del sitio y se actualiza la señal a denegada. Una etiqueta externa ya ejecutada solo respeta la revocación si fue configurada para ello. El mecanismo aprobado y el contenedor deben pasar una prueba de revocación antes de producción.

El contenedor debe exigir el consentimiento aplicable en todas las etiquetas relevantes, incluidas las personalizadas. Esta integración queda preparada para analítica. Cualquier publicidad posterior requiere su propia aprobación y configuración. Desactivar la detección automática de formularios y cualquier variable, etiqueta o función de recopilación que lea datos personales o el contenido del formulario. Para los parámetros del cotizador, mapear únicamente los campos que se describen abajo.

## Eventos

Todos los eventos incluyen `quote_flow_id` (UUID aleatorio por recorrido), `catalog_version` y `locale`. El emisor añade `marker_analytics_consent` como señal operativa de GTM, sin necesidad de enviarla a GA4.

| Evento | Clasificación | Activación y campos adicionales |
|---|---|---|
| `quote_started` | Interacción | Inicio explícito del recorrido. |
| `quote_service_selected` | Interacción | Confirmación de áreas. `selected_services` contiene IDs separados por coma y `marketing_selected` indica si se eligió Marketing Digital. |
| `quote_step_completed` | Interacción | Avance válido con Continuar o Ver estimación. `step_id` y `step_index` identifican el paso confirmado, con índice a partir de 1. Omitir una pregunta no cuenta como responderla. |
| `quote_completed` | Microconversión | Primer acceso por acción del usuario a una estimación válida. `quote_status`, `is_minimum`, `has_pending_valuation`, `marketing_selected` y, cuando aplican, `branding_services`, `web_type`, `static_pages_count`, `catalogs_count`, `ecommerce_features_count`, `additional_languages_count`, `estimated_subtotal` y `currency`. |
| `quote_email_submitted` | Microconversión | Primera solicitud válida enviada al endpoint, con `quote_status`. |
| `generate_lead` | Conversión comercial principal | El servidor confirma aceptación de la notificación interna por el proveedor, incluso si sigue pendiente el correo del prospecto. Incluye `quote_status`, `is_minimum` y `has_pending_valuation`. |
| `quote_submission_failed` | Diagnóstico | Fallo de proveedor (incluido parcial), solicitud o red. Incluye `failure_reason` con `provider`, `request` o `network`. Una solicitud que aún está en curso no cuenta como fallo. |
| `quote_contact_clicked` | Microconversión | Clic hacia Contacto, con `contact_channel: contact_page`. |
| `quote_related_project_clicked` | Interacción | Apertura desde las tarjetas contextuales, con `related_project_slug`. |

`estimated_subtotal` representa intención de inversión en pesos MXN antes de IVA. Las valoraciones sin importe omiten el campo y la moneda. Mantenerlo como métrica separada. No mapearlo a `value`, ingresos, ventas ni optimización monetaria de conversiones. Se omite `budget_fit` para reducir los datos enviados. No se transmite el identificador de propuesta, nombres, empresas, correos, teléfonos, comentarios, objetivos seleccionados ni la configuración completa.

La deduplicación ocurre por recorrido, paso o destino según el evento. Se guarda un registro separado en `sessionStorage` solo al emitir con consentimiento. Las interacciones anteriores al permiso no se reproducen. Si se habilita a mitad del recorrido se mide desde la interacción siguiente. Volver atrás, recargar con el borrador o reintentar un envío interno aceptado conservan la deduplicación en la misma pestaña si el almacenamiento está disponible. Un nuevo proyecto la reinicia. Sin almacenamiento, solo dura el documento actual. Distintas pestañas, sesiones, bloqueadores, pérdida de red y reinicios del servidor impiden garantías de conteo exacto. Un reintento tardío de un recorrido anterior no se atribuye al nuevo proyecto de esa pestaña.

## Configuración externa y prueba

1. Tras aprobar privacidad y consentimiento, configurar un contenedor autorizado y una propiedad GA4 de revisión. Añadir activadores de evento personalizado y etiquetas GA4 con asignación individual de los parámetros anteriores. Mantener como evento clave principal `generate_lead`. Usar eventos de interacción y microconversiones para analizar el embudo.
2. Registrar como dimensiones de ámbito de evento los campos categóricos que se requieran para informes, como `locale`, `step_id`, `web_type`, `selected_services`, `branding_services`, `quote_status`, `failure_reason`, `contact_channel` y `related_project_slug`. Para los indicadores, mapear booleanos a categorías si el informe lo necesita. Registrar conteos o `estimated_subtotal` como métricas personalizadas solo cuando tengan un uso analítico. Mantener el UUID fuera de dimensiones de informes por su alta cardinalidad. [Dimensiones y métricas de GA4](https://support.google.com/analytics/answer/14240153)
3. En GTM, usar **Preview** y abrir el entorno autorizado en Tag Assistant. Comprobar que sin permiso no se carga el contenedor y que tras concederlo se emiten únicamente acciones nuevas. Revisar los campos de cada evento, navegación hacia atrás y revocación. Con un proveedor de correo simulado, comprobar que un fallo interno no genera conversión hasta un reintento aceptado. [Preview y depuración de GTM](https://support.google.com/tagmanager/answer/6107056)
4. En la propiedad de revisión, abrir **DebugView** con el modo de depuración habilitado para la prueba. Verificar nombres, parámetros, tipos, casos sin importe y recepción única del evento clave. Retirar el modo de depuración de la configuración general. [Eventos clave y DebugView](https://support.google.com/analytics/answer/12571843)

## Pruebas locales sin servicios externos

Desde la raíz del repositorio, TypeScript y el runner de Node ejecutan las pruebas con transportes simulados.

```sh
build_dir=$(mktemp -d)
./node_modules/.bin/tsc --target ES2022 --module commonjs --esModuleInterop \
  --strict --skipLibCheck --outDir "$build_dir" \
  src/features/marker-quotation/{analytics,calculateQuote,proposal}.test.ts &&
NODE_PATH="$PWD/node_modules" node --test "$build_dir"/features/marker-quotation/*.test.js
```

## Lista de publicación

- **Terminado en código:** emisión tipada, bloqueo por defecto, medición por acción y deduplicación local, confirmación interna como conversión y pruebas con simuladores.
- **Antes de publicar el formulario:** aprobar el aviso HTTPS y restaurar los enlaces del footer y Contacto en ambos idiomas o enlazarlos al aviso aprobado. Verificar que `QUOTE_PRIVACY_URL` entrega un documento accesible. El código valida la sintaxis y HTTPS. El equipo debe comprobar el contenido y la respuesta de la URL.
- **Antes de publicar el envío:** configurar las variables de Resend y destinatarios, verificar el dominio remitente y probar recepción en ambos buzones autorizados. Validar en un entorno de revisión de Vercel la URL, el origen, el encabezado de IP, fallos parciales y el tiempo disponible de ejecución. [Requisitos de envío](PROPOSAL_DELIVERY.md)
- **Antes de activar la medición:** aprobar el mecanismo de consentimiento, conectarlo al adaptador, configurar el contenedor y GA4 y completar Preview y DebugView. La primera publicación puede operar con medición desactivada.
- **Decisión comercial:** aprobación final de alcance, tarifas y textos visibles.
- **Operación:** considerar una primera publicación supervisada de bajo volumen. Los límites y recibos viven en memoria por instancia y la plataforma puede atender solicitudes en instancias distintas. Si se requiere deduplicación, recuperación o limitación distribuida garantizada, resolver esa infraestructura antes de abrir tráfico general. [Ciclo de instancias en Vercel](https://vercel.com/docs/functions)
- **Después del lanzamiento:** evaluar conversión por canales, refinamiento visual y retención operativa. HubSpot y las integraciones publicitarias requieren aprobación independiente.
