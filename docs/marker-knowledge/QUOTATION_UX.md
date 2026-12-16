# Experiencia del cotizador

Las rutas localizadas son `/es/quote` y `/en/quote`. La página de servidor localiza los metadatos y comparte el layout, la tipografía y la navegación del sitio.

## Recorrido

1. Introducción con la propuesta editorial y acceso al recorrido.
2. Contexto de la empresa opcional. La respuesta se conserva como contexto y queda fuera de la configuración económica.
3. Selección múltiple de Branding, Desarrollo Web y Marketing Digital.
4. Si se selecciona Branding, elección de servicios y complementos. Los complementos están disponibles con identidad visual.
5. Si se selecciona Desarrollo Web, elección de una modalidad. El sitio corporativo agrega la pantalla de estructuras. Landing, corporativo y e-commerce tienen una pantalla de complementos. La plataforma personalizada pasa a valoración.
6. Resultado con inversión preliminar, conceptos por valorar, plazos por categoría, condiciones y un enlace al Contacto del idioma activo.

## Estado y cálculo

`Quotation.tsx` mantiene el identificador del paso actual y el borrador en memoria. `quotationState.ts` resuelve la lista de pasos activos y transforma el borrador al contrato de Marker Quotation. Las selecciones económicas se validan antes del resultado. El resumen puede mostrar un importe calculable mientras otras categorías siguen pendientes de configurar, con una indicación de que es una vista previa.

Al regresar se conservan las respuestas. Una categoría desactivada, los complementos de otra modalidad web y los de identidad visual sin su servicio principal quedan fuera de la configuración activa. Si se vuelve a activar la selección, se recupera su borrador. Los complementos web se guardan por modalidad. La entrada al cotizador empieza sin servicios contratados.

Para estimar estructuras corporativas, Inicio, Nosotros, Contacto y cada sección informativa aportan una vista. Una presentación general de servicios aporta una vista. La modalidad con páginas individuales aporta dos vistas y un sistema administrable. Productos, proyectos, propiedades y cada grupo adicional aportan un listado y una ficha reutilizable, más un sistema administrable interno. El usuario elige contenidos y el transformador `getWebTotals` entrega `customViews` y `catalogs` al motor. El blog y la plantilla editorial se mantienen incluidos y fuera del conteo. Los excesos de vistas y sistemas aparecen por separado en el resumen. La arquitectura definitiva sigue sujeta a revisión de alcance.

El borrador guarda selecciones, contexto, paso activo y versión del catálogo en `sessionStorage`. La restauración valida su forma después de hidratar React. Una estructura incompatible o JSON inválido se descarta. Los borradores compatibles se recalculan con el catálogo vigente y muestran un aviso cuando cambió la versión. La acción de nuevo proyecto elimina el borrador. Los datos del formulario y los estados de correo permanecen en memoria.

## Presentación y accesibilidad

La introducción y el recorrido comparten el fondo claro y los estilos de Marker. El área reserva como mínimo la altura visible menos la navegación. En escritorio el resumen muestra el subtotal más IVA con un desglose y en móvil se integra al flujo antes de las acciones. Los radios, checkboxes y controles de cantidad conservan navegación por teclado. El progreso segmentado usa la misma lista de pasos que el recorrido adaptativo.

Cada paso enfoca el título con `preventScroll`. El cotizador excluye su contenido del anclaje automático y conserva la posición vertical si el título sigue visible. Si hace falta recuperar el inicio del paso, el destino se limita a un movimiento hacia arriba. Lenis y el scroll nativo son caminos alternativos. Las transiciones respetan la preferencia de movimiento reducido.

El namespace `MarkerQuotation` contiene preguntas, acciones y mensajes. Los nombres, descripciones, entregables y exclusiones se recuperan de `MarkerKnowledge`. Los importes se formatean por idioma como MXN. La propuesta final organiza inversión, alcance, tiempos y condiciones, y permite editar el borrador o contactar a Marker.

## Portafolio y siguientes fases

El servidor prepara una ficha localizada por proyecto a partir de `projects.data.ts`, con los datos de portada, texto de tarjeta y disciplinas. El configurador muestra hasta una coincidencia contextual y el resultado hasta tres. Se priorizan las coincidencias específicas de disciplina y se omite el bloque cuando no hay coincidencias. Los enlaces abren una pestaña nueva para conservar el borrador.

El resultado conserva la estimación disponible y ofrece [recibir la propuesta por correo](PROPOSAL_DELIVERY.md) cuando está configurado el aviso de privacidad. La ruta de envío recalcula la configuración en servidor.
