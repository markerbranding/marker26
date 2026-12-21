# Contrato de interfaz del cotizador

La ruta localizada vive en `src/app/[locale]/quote`. Sus estilos están en `page.scss`, bajo `#MarkerQuotation`. La Fase 5 conserva el HTML visible, las clases y el SCSS. Solo añade manejadores de medición y un componente global sin DOM visible.

| Componente | Responsabilidad y puntos de estilo |
|---|---|
| `page.tsx` | Metadata localizada, fondo y entrada a la ruta. |
| `Quotation.tsx` | Flujo adaptativo y foco. `.quote__intro`, `.quote__flow`, `.quote__progress`, `.quote__segments`, `.quote__step`, `.quote__aside` y `.quote__actions`. |
| `QuoteControls.tsx` | Radios y checkboxes nativos, grupos y cantidades. `.quote__choice`, `.quote__quantity` y `.quote__stepper`. Conservar estados seleccionado, deshabilitado y foco. |
| `WebContent.tsx` | Páginas y catálogos, con selección de Productos obligatoria para e-commerce. `.quote__sections`. |
| `QuoteSummary.tsx` | Estado de inversión, líneas, pendientes, subtotal, IVA y total. `.quote__summary`, modificadores `--preview`, `--final`, `--priced`, `.quote__lines`, `.quote__total` y `.quote__pending`. El contenido comercial del panel usa `.quote__commercial` para el bloque, `.quote__commercial-service` para cada servicio y `.quote__commercial-points` para sus diferenciadores. |
| `QuoteResult.tsx` | Propuesta, alcance, condiciones, edición y portafolio. `.quote__proposal`, `.quote__resultBlock`, `.quote__details` y `.quote__terms`. |
| `ProposalForm.tsx` | Captación, validación, consentimiento independiente, envío, reintento y confirmación. `.quote__leadForm`, `.quote__leadGrid`, `.quote__consent` y `.quote__actions`. |
| `RelatedProjects.tsx` | Portafolio contextual y enlaces en pestaña nueva. `.quote__related` y `.quote__related--compact`. |

Las columnas de configuración usan `.column__2`, `.col__left` y `.col__right`. El resumen lateral es sticky en escritorio y entra al flujo en pantallas pequeñas. Conservar la altura mínima ligada al viewport y al nav, permitir que los pasos largos crezcan, evitar scroll interno y mantener áreas seguras. Los encabezados reciben foco con `preventScroll`. El reposicionamiento, cuando hace falta, solo sube y usa Lenis o scroll nativo como alternativas. Conservar la preferencia de movimiento reducido.

Se pueden ajustar tipografía, espaciado, color, bordes, composición visual y responsive dentro del ámbito local. Preservar controles nativos, etiquetas, fieldsets, mensajes de estado, regiones live, estados visuales, eventos vinculados a acciones y la separación entre presentación y motor. Nunca eliminar ni sustituir clases, estructuras HTML o estilos personalizados sin autorización expresa de la dirección creativa.


En la fase 6A los encabezados de páginas y catálogos siguen en sus fieldsets y las tarifas se concentran en el resumen. Se retiró únicamente la nota de tarifas en esa pantalla. En desarrollo, el formulario puede mostrar una etiqueta de simulación dentro de la estructura existente. La medición observa la altura de `#MarkerQuotation` y actualiza Lenis y el ScrollTrigger del footer al cambiar. El SCSS y las clases se conservan.
