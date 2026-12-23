# Solicitud y envío de propuestas

El resultado muestra la estimación completa. Enviar por correo es opcional y requiere un correo válido. Nombre, empresa, plazo y comentarios son opcionales. La percepción de presupuesto se pide únicamente cuando hay un importe de referencia. Para una valoración sin importe, el servidor también rechaza ese campo. La casilla comercial es independiente, comienza desmarcada y no controla el envío. No se suscribe automáticamente al prospecto.

## Contrato

`POST /api/quote` recibe JSON del mismo origen con:

- `requestKey`, UUID para reintentar la misma solicitud, y `locale`, español o inglés.
- `configuration`, configuración del motor con versión del catálogo. Toda cantidad económica adicional se rechaza.
- `configuration.web.structure` contiene las selecciones de páginas y catálogos para corporativo y e-commerce. `configuration.web.features` contiene las funcionalidades en e-commerce. El servidor deriva las unidades, valida dependencias y vuelve a calcular la inversión. Las selecciones se incluyen en ambos correos.
- `context`, respuesta inicial opcional. `marketingGoals` admite identificadores únicos opcionales cuando la configuración incluye Marketing Digital. Estas respuestas se presentan en ambos correos como necesidades comerciales y quedan fuera del motor. `contact` contiene correo, campos opcionales, decisión de consentimiento y honeypot vacío.

El servidor calcula precios y plazos con Marker Quotation y consulta Marker Knowledge para el contenido comercial. Un catálogo desactualizado devuelve `409 catalog_changed` antes de enviar. El usuario recarga y revisa el resultado actualizado con su borrador conservado. El identificador se genera en servidor. La fecha de emisión y el vencimiento se expresan en el calendario de Mérida, con 30 días naturales según la política vigente.

La respuesta de envío contiene `id`, `prospect` e `internal`. Un indicador verdadero significa que Resend aceptó el correo correspondiente. No acredita entrega en bandeja. El envío al prospecto aceptado devuelve HTTP 200 incluso si la copia interna queda pendiente. Si el prospecto sigue pendiente se devuelve 502 con ambos indicadores. Los errores de origen, entrada, concurrencia, configuración y frecuencia incluyen un código. El resultado de cotización sigue visible.

## Correos y variables

- **Prospecto** recibe la estimación en el idioma del recorrido, con saludo por nombre cuando está disponible, preheader, inversión, alcance por servicio, tiempos, condiciones y enlaces localizados a Contacto, Proyectos y Privacidad. Una valoración personalizada presenta el alcance pendiente de revisión sin importes.
- **Marker** recibe una ficha en español, con el mismo identificador y un asunto que resume los servicios y el subtotal antes de IVA o indica valoración personalizada. La ficha incorpora datos de contacto, totales internos, el idioma original y las respuestas. Los comentarios del prospecto se conservan en el idioma y con los saltos de línea en que se escribieron. El registro incluye la elección, su propósito, el aviso mostrado y el momento de captura. La dirección del prospecto se usa como Reply-To del correo interno.

La composición se controla en `src/features/marker-quotation/proposalMailTemplate.ts`. Ahí se editan la paleta, la tabla de 620 px, el espaciado y los estilos inline de ambos correos. `proposalMail.ts` organiza los datos del cálculo y el contenido de Marker Knowledge. Las traducciones de correo están en `MarkerQuotation.mail`, junto con las etiquetas de cotización reutilizadas. `localizedProposalMail.ts` selecciona el idioma y ejecuta el mismo generador para la vista previa y el transporte real.

La cabecera usa `public/email/marker-logo.png`, una versión rasterizada del logotipo oficial del sitio. En producción el logo y los enlaces web usan el dominio HTTPS canónico. Publica el archivo antes de la prueba real de correo. El texto alternativo y la firma mantienen identificable al remitente si el cliente bloquea las imágenes. La maqueta usa tablas y fuentes de sistema. Algunas versiones de Outlook pueden mostrar el botón sin redondear, y los clientes en modo oscuro pueden invertir colores por su cuenta.

Configura `RESEND_API_KEY` y `RESEND_FROM_EMAIL` con el remitente autorizado. `QUOTE_RECEIVER_EMAIL` es opcional y tiene prioridad. Si se omite, se utiliza `CONTACT_RECEIVER_EMAIL`. La lista puede contener uno o varios correos separados por comas. Una lista configurada con direcciones inválidas bloquea el envío para evitar entregas imprevistas. Las credenciales permanecen exclusivamente en servidor.

El formulario usa `/es/legal/privacy` o `/en/legal/privacy` y el registro interno usa la misma ruta bajo el dominio canónico de Marker. `QUOTE_PRIVACY_URL` queda retirada. Hasta aprobar el aviso, deja `QUOTE_PRIVACY_APPROVED` sin definir. Solo configura `QUOTE_PRIVACY_APPROVED=true` tras revisar y actualizar los borradores. La aprobación se exige en todos los entornos para envíos reales.

## Datos, errores y límites operativos

El borrador de pestaña contiene configuración, contexto y objetivos de Marketing Digital sin datos de contacto. Un éxito o error de envío conserva el borrador. La confirmación muestra el correo indicado y el identificador desde el estado en memoria. El formulario mantiene sus datos en memoria para reintentar el mismo payload. El servidor limita el tamaño, comprueba origen JSON, valida campos, usa honeypot y aplica límites en memoria por origen y correo. El despliegue debe normalizar o sobrescribir `X-Forwarded-For` en su proxy de confianza. El contenido enviado por el usuario se escapa en HTML. El correo interno es el registro operativo de la solicitud y del consentimiento cuando se acepta su envío.

En un mismo proceso se conserva durante 24 horas un recibo técnico con hash, identificador, fecha y estados de envío. El mismo contenido durante los primeros 15 minutos reutiliza el recibo. Cada correo tiene su propia clave de idempotencia en Resend y el reintento local omite los canales ya aceptados. La copia interna pendiente se puede reintentar desde la confirmación. En reinicios o en otra instancia se puede perder el estado local. Las claves de Resend ayudan a evitar duplicados para el mismo intento y un conflicto de contenido puede impedir recuperar el resultado anterior. La limitación distribuida y la recuperación verificable entre instancias requieren infraestructura compartida aprobada. No hay una base de datos propia ni recuperación de solicitudes por identificador en el sitio.

Newsletter está asociada a su formulario y tipo de suscripción de marketing. HubspotForm envía campos a un formulario preexistente y este repositorio no acredita una configuración dedicada para registrar propuestas, sus selecciones y el consentimiento diferenciado. Para habilitarlo, Marker debe aprobar un formulario o destino específico para solicitudes de cotización, autorizar los permisos comerciales necesarios, confirmar el mapeo de identificador, contacto, configuración y contexto, y validar cómo registrar el consentimiento sin cambiar suscripciones existentes. Resend funciona de forma independiente.

## Pruebas controladas

Desde la raíz, compila y ejecuta las pruebas de transformación, cálculo y envío con el runner de Node. El transporte de correo se sustituye por un mock.

```sh
build_dir=$(mktemp -d)
./node_modules/.bin/tsc --target ES2022 --module commonjs --esModuleInterop \
  --strict --skipLibCheck --outDir "$build_dir" \
  src/features/marker-quotation/analytics.test.ts \
  src/features/marker-quotation/calculateQuote.test.ts src/features/marker-quotation/proposal.test.ts &&
NODE_PATH="$PWD/node_modules" node --test "$build_dir"/features/marker-quotation/*.test.js
```

## Prueba real controlada desde localhost

1. Verifica el dominio remitente en Resend y prepara una clave habilitada para enviar desde ese dominio. Usa dos buzones propios o autorizados, uno como prospecto y otro como destinatario interno.
2. Tras aprobar el aviso, configura localmente `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `QUOTE_PRIVACY_APPROVED=true` y el buzón interno de prueba en `QUOTE_RECEIVER_EMAIL` o `CONTACT_RECEIVER_EMAIL`. Mantén los valores en el entorno local. Reinicia el servidor de desarrollo tras configurarlos.
3. Entra a `http://localhost:3000/es/quote` o `http://localhost:3000/en/quote`. Completa una configuración y solicita la propuesta con el buzón de prueba como correo indicado. Deja desmarcado el consentimiento y anota el identificador mostrado.
4. Busca el correo al prospecto y la notificación interna. Comprueba que comparten identificador, que los importes coinciden con el cotizador y que Reply-To del interno apunta al correo de prueba. Repite con un recorrido en inglés y verifica el idioma de cada correo. Revisa el logo, el preheader, los enlaces localizados y la lectura en móvil, modo oscuro y con imágenes bloqueadas. Verifica en Resend los estados de cada mensaje y comprueba recepción en los buzones. La confirmación del cotizador refleja aceptación por el proveedor.
5. Si falla, revisa la respuesta de `POST /api/quote` en la pestaña Network. Un 503 indica configuración de envío no disponible, 409 puede pedir actualizar catálogo o indicar que la solicitud sigue en proceso, 429 indica límite temporal y 502 indica que el correo del prospecto sigue pendiente. Los indicadores `prospect` e `internal` muestran qué canal fue aceptado. Ante un fallo parcial, reintenta desde la misma pantalla.

Para publicar, confirma el enlace al aviso vigente, verifica el remitente y los destinatarios, y realiza la prueba autorizada de aceptación y recepción. HubSpot es opcional para el primer lanzamiento.

## Medición en producción

La aceptación del correo interno alimenta la conversión principal cuando existe autorización de analítica. La medición no interviene en el envío ni registra correos ni identificadores de propuesta. Ver [consentimiento, pruebas y requisitos de publicación](ANALYTICS.md). Para una apertura limitada y supervisada, los límites locales ofrecen mitigación básica. Verificar en un entorno de revisión de Vercel que el origen, la IP del proxy y los tiempos de ejecución funcionan con las variables configuradas. El estado local no protege de forma global contra repeticiones o abuso entre instancias.


## Vista previa de los correos

1. Ejecuta `npm run dev` y abre [el índice de vistas previas](http://localhost:3000/api/quote/mail-preview). Este entorno usa datos ficticios, carga el logo local y no ejecuta el flujo de envío.
2. Selecciona Branding (`branding`), sitio corporativo (`corporate`), tienda (`ecommerce`), servicios combinados (`combined`) o valoración personalizada (`custom`).
3. Usa `locale=es` o `locale=en` y `audience=prospect` o `audience=internal`. La copia interna siempre está en español y muestra el idioma del recorrido. Añade `format=text` para ver el asunto y el cuerpo de texto plano.

Ejemplo en inglés: [estimación combinada para el prospecto](http://localhost:3000/api/quote/mail-preview?scenario=combined&locale=en&audience=prospect). Ejemplo interno: [ficha de e-commerce de un recorrido en inglés](http://localhost:3000/api/quote/mail-preview?scenario=ecommerce&locale=en&audience=internal).

La ruta devuelve 404 fuera del entorno de desarrollo. No usa Resend, el endpoint de envío, datos personales reales, almacenamiento de prospectos ni analítica. El navegador permite revisar el layout a distintos anchos. La recepción y el aspecto final en clientes de correo se verifican en la prueba real autorizada.

## Vista previa del formulario

En el entorno local, añade `QUOTE_FORM_PREVIEW=success` o `QUOTE_FORM_PREVIEW=error` a `.env.local` y reinicia `next dev`. Completa una estimación para abrir el mismo formulario de producción. Usa datos de prueba. La vista previa se identifica en pantalla, conserva la validación y simula el resultado elegido. La vista previa enlaza al borrador interno del aviso, con una etiqueta que identifica el modo simulado. El formulario de valoración sin importe conserva la omisión de la pregunta de presupuesto.

La simulación queda en el navegador y no llama al endpoint, registra prospectos ni emite las conversiones de estimación, contacto o envío desde el formulario. El modo se ignora en producción. Para deshabilitarlo, elimina `QUOTE_FORM_PREVIEW` y reinicia el servidor.
