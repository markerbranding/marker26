# Solicitud y envío de propuestas

El resultado muestra la estimación completa. Enviar por correo es opcional y requiere un correo válido. Nombre, empresa, plazo, presupuesto y comentarios son opcionales. La casilla comercial es independiente, comienza desmarcada y no controla el envío. No se suscribe automáticamente al prospecto.

## Contrato

`POST /api/quote` recibe JSON del mismo origen con:

- `requestKey`, UUID para reintentar la misma solicitud, y `locale`, español o inglés.
- `configuration`, configuración del motor con versión del catálogo. Toda cantidad económica adicional se rechaza.
- `structures`, selecciones detalladas de contenidos corporativos cuando aplica. El servidor vuelve a transformarlas y comprueba ambos totales y la inclusión del blog.
- `context`, respuesta inicial opcional. `contact` contiene correo, campos opcionales, decisión de consentimiento y honeypot vacío.

El servidor calcula precios y plazos con Marker Quotation y consulta Marker Knowledge para el contenido comercial. Un catálogo desactualizado devuelve `409 catalog_changed` antes de enviar. El usuario recarga y revisa el resultado actualizado con su borrador conservado. El identificador se genera en servidor. La fecha de emisión y el vencimiento se expresan en el calendario de Mérida, con 30 días naturales según la política vigente.

La respuesta de envío contiene `id`, `prospect` e `internal`. Un indicador verdadero significa que Resend aceptó el correo correspondiente. No acredita entrega en bandeja. El envío al prospecto aceptado devuelve HTTP 200 incluso si la copia interna queda pendiente. Si el prospecto sigue pendiente se devuelve 502 con ambos indicadores. Los errores de origen, entrada, concurrencia, configuración y frecuencia incluyen un código. El resultado de cotización sigue visible.

## Correos y variables

- **Prospecto** recibe la estimación localizada en HTML y texto plano, con alcance, configuración, inversión, pendientes, plazos, condiciones, identificador y datos de Marker.
- **Marker** recibe un correo independiente con el mismo identificador que incorpora contexto, datos de contacto, totales internos, respuestas y registro de consentimiento. El registro incluye la elección, su propósito, el aviso mostrado y el momento de captura. La dirección del prospecto se usa como Reply-To del correo interno.

Configura `RESEND_API_KEY` y `RESEND_FROM_EMAIL` con el remitente autorizado. `QUOTE_RECEIVER_EMAIL` admite uno o varios correos internos separados por comas. `QUOTE_PRIVACY_URL` debe apuntar a un aviso vigente y accesible por HTTPS. Las rutas de aviso enlazadas por Contacto y Footer devuelven 404 en este repositorio. La captación permanece inactiva hasta configurar el aviso aprobado. La URL del aviso es pública y las credenciales permanecen exclusivamente en servidor.

## Datos, errores y límites operativos

El borrador de pestaña contiene configuración y contexto sin datos de contacto. El formulario mantiene sus datos en memoria para reintentar el mismo payload. El servidor limita el tamaño, comprueba origen JSON, valida campos, usa honeypot y aplica límites en memoria por origen y correo. El despliegue debe normalizar o sobrescribir `X-Forwarded-For` en su proxy de confianza. El contenido enviado por el usuario se escapa en HTML. El correo interno es el registro operativo de la solicitud y del consentimiento cuando se acepta su envío.

En un mismo proceso se conserva durante 24 horas un recibo técnico con hash, identificador, fecha y estados de envío. El mismo contenido durante los primeros 15 minutos reutiliza el recibo. Cada correo tiene su propia clave de idempotencia en Resend y el reintento local omite los canales ya aceptados. La copia interna pendiente se puede reintentar desde la confirmación. En reinicios o en otra instancia se puede perder el estado local. Las claves de Resend ayudan a evitar duplicados para el mismo intento y un conflicto de contenido puede impedir recuperar el resultado anterior. La limitación distribuida y la recuperación verificable entre instancias requieren infraestructura compartida aprobada. No hay una base de datos propia ni recuperación de solicitudes por identificador en el sitio.

Newsletter está asociada a su formulario y tipo de suscripción de marketing. HubspotForm envía campos a un formulario preexistente y este repositorio no acredita una configuración dedicada para registrar propuestas, sus selecciones y el consentimiento diferenciado. Sigue pendiente aprobar un formulario o destino comercial en HubSpot, sus permisos y el mapeo de propiedades. Resend funciona de forma independiente.

## Pruebas controladas

Desde la raíz, compila y ejecuta las pruebas de transformación, cálculo y envío con el runner de Node. El transporte de correo se sustituye por un mock.

```sh
build_dir=$(mktemp -d)
./node_modules/.bin/tsc --target ES2020 --module commonjs --esModuleInterop \
  --strict --skipLibCheck --outDir "$build_dir" \
  src/features/marker-quotation/calculateQuote.test.ts src/features/marker-quotation/proposal.test.ts &&
NODE_PATH="$PWD/node_modules" node --test "$build_dir"/marker-quotation/*.test.js
```

Antes de publicar, verifica el aviso, el dominio remitente y los destinatarios internos. La aceptación y entrega reales requieren una prueba autorizada.
