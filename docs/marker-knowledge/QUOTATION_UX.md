# Experiencia del cotizador

Las rutas localizadas son `/es/quote` y `/en/quote`. La página de servidor localiza los metadatos y comparte el layout, la tipografía y la navegación del sitio.

## Recorrido

1. Introducción con la propuesta editorial y acceso al recorrido.
2. Contexto de la empresa obligatorio. La respuesta se conserva como contexto y queda fuera de la configuración económica.
3. Selección múltiple de Branding, Desarrollo Web y Marketing Digital.
4. Si se selecciona Branding, elección de servicios y complementos. Los complementos están disponibles con identidad visual.
5. Si se selecciona Desarrollo Web, elección de una modalidad. Corporativo y e-commerce comparten la pantalla de páginas y catálogos. E-commerce agrega una pantalla de funcionalidades. Landing, corporativo y e-commerce tienen una pantalla de complementos. La plataforma personalizada pasa a valoración.
6. Si se selecciona Marketing Digital, selección de al menos un objetivo. Las respuestas solo aportan contexto comercial.
7. Resultado con inversión preliminar, conceptos por valorar, plazos por categoría, condiciones y un enlace al Contacto del idioma activo.

## Estado y cálculo

`Quotation.tsx` mantiene el identificador del paso actual y el borrador en memoria. `quotationState.ts` resuelve la lista de pasos activos y transforma el borrador al contrato de Marker Quotation. Las selecciones económicas se validan antes del resultado. El resumen puede mostrar un importe calculable mientras otras categorías siguen pendientes de configurar, con una indicación de que es una vista previa.

Al regresar se conservan las respuestas. Una categoría desactivada, los complementos de otra modalidad web y los de identidad visual sin su servicio principal quedan fuera de la configuración activa. Si se vuelve a activar la selección, se recupera su borrador. Los complementos web se guardan por modalidad. La entrada al cotizador empieza sin servicios contratados.

El configurador corporativo preselecciona únicamente Inicio. Blog sigue disponible como recomendación y se conservan las selecciones de borradores compatibles. Productos es obligatorio en e-commerce y la tienda requiere una página informativa. Cada catálogo agrega un listado y su plantilla de detalle mediante una sola tarifa. El paso de tienda separa funcionalidades con tarifa mínima y valoración, y bloquea las dependientes hasta seleccionar cuentas. Al quitar cuentas, se retiran las funcionalidades dependientes. Los borradores de corporativo y e-commerce se conservan independientemente al alternar modalidad.

El borrador en `sessionStorage` usa el esquema 2. Al leer borradores de paquetes, se retienen las selecciones compatibles, el contexto y los complementos web como borrador. Corporativo y tienda requieren volver a elegir el alcance. Se muestra un aviso antes de cotizar. JSON inválido o esquemas desconocidos se descartan. Los datos personales permanecen en memoria y la acción de nuevo proyecto elimina el borrador.

## Presentación y accesibilidad

La introducción y el recorrido comparten el fondo claro y los estilos de Marker. El área reserva como mínimo la altura visible menos la navegación. En escritorio el resumen muestra el subtotal más IVA con un desglose y en móvil se integra al flujo antes de las acciones. Los radios, checkboxes y controles de cantidad conservan navegación por teclado. El progreso segmentado usa la misma lista de pasos que el recorrido adaptativo.

Cada paso enfoca el título con `preventScroll`. El cotizador excluye su contenido del anclaje automático y conserva la posición vertical si el título sigue visible. Si hace falta recuperar el inicio del paso, el destino se limita a un movimiento hacia arriba. Lenis y el scroll nativo son caminos alternativos. Las transiciones respetan la preferencia de movimiento reducido.

El namespace `MarkerQuotation` contiene preguntas, acciones y mensajes. Los nombres, descripciones, entregables y exclusiones se recuperan de `MarkerKnowledge`. Los importes se formatean por idioma como MXN. La propuesta final organiza inversión, alcance, tiempos y condiciones, y permite editar el borrador o contactar a Marker.

## Portafolio y siguientes fases

El servidor prepara una ficha localizada por proyecto a partir de `projects.data.ts`, con los datos de portada, texto de tarjeta y disciplinas. El configurador y el resultado muestran hasta tres proyectos únicos. Se priorizan las coincidencias de disciplinas específicas y los proyectos que abarcan varias categorías activas. Se omite el bloque cuando no hay coincidencias. Los enlaces abren una pestaña nueva para conservar el borrador.

El resultado conserva la estimación disponible y ofrece [recibir la propuesta por correo](PROPOSAL_DELIVERY.md) cuando está configurado el aviso de privacidad. La ruta de envío recalcula la configuración en servidor.

Para la siguiente revisión de dirección de arte, la ruta conserva sus clases y composición en `page.scss`, `Quotation.tsx`, `QuoteControls.tsx`, `QuoteSummary.tsx`, `QuoteResult.tsx` y `ProposalForm.tsx`.

Durante la configuración, el panel lateral presenta una introducción comercial si no hay servicios seleccionados, diferenciadores de los servicios activos mientras no exista un importe calculable y el desglose económico al obtenerlo. Los textos bilingües se centralizan en `MarkerKnowledge.quotationPanel`. El resultado final conserva el estado de valoración personalizada cuando corresponde.
