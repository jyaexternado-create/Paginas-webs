# COR-001 · Informe de cambios, etapa 2 (rediseño visual)

## Qué cambió visualmente
- **Identidad propia de Cumbrera:** azul petróleo, marfil, terracota y gris piedra; Fraunces (titulares editoriales) + Manrope (texto). Logotipo tipográfico con un símbolo de cordillera («cumbrera»). El terracota de botones se oscureció a #A4552F y el gris de texto a #5A646C para cumplir contraste AA.
- **Encabezado:** transparente sobre el hero y sólido marfil al bajar; subrayado animado al pasar el cursor; menú móvil a pantalla completa con tipografía grande.
- **Hero:** ilustración de cordillera con línea de datos a toda pantalla, titular de hasta 6,4 rem, dos botones diferenciados y una tarjeta marfil con la propuesta de valor y los 3 pasos de trabajo.
- **Nosotros:** texto de entrada editorial, historia a dos columnas, línea de tiempo (2016, 2019, 2022, hoy), ilustración topográfica fija al desplazarse, banda oscura de misión y visión, valores numerados y bloque de diferenciadores.
- **Indicadores:** banda oscura con números grandes en tipografía editorial y etiqueta «Cifras demostrativas».
- **Servicios:** lista editorial numerada (01–05) con icono, descripción, beneficio y «Consultar», no tarjetas.
- **Proyectos:** ilustración propia para cada uno de los 6 proyectos, primer proyecto visible destacado en grande (cambia con el filtro), modal en dos columnas.
- **Equipo:** retratos ilustrados 4:5 en composición escalonada.
- **Testimonios:** uno principal grande en fondo oscuro y dos secundarios, siempre marcados como demostración.
- **Preguntas:** dos columnas con introducción fija y acordeón con icono circular animado.
- **Contacto:** panel oscuro con datos jerarquizados + formulario blanco con estados de foco, error (icono «!») y válido (borde verde) y mensajes de resultado con título.
- **Pie:** llamado grande «¿Hablamos de su próximo proyecto?», cuatro columnas y franja legal.
- Aparición suave de bloques al bajar y efectos de cursor discretos; todo se apaga con «reducir movimiento».

## Qué se conservó
Todo lo de la etapa 1: datos centralizados en `data.js`, render dinámico, anclas, menú móvil (cierre al elegir, Escape, clic afuera), filtros, modal (×, Escape, clic afuera, retorno del foco), acordeón accesible, contadores, formulario con sus 4 modos, validaciones y control de doble envío, WhatsApp configurable, política de privacidad, franja y etiquetas de demostración, SEO técnico y compatibilidad con Netlify.

## Correcciones
- El menú móvil ahora bloquea el desplazamiento del fondo mientras está abierto.
- Se cambió `hero-demo.svg` y `logo-demo.svg` por recursos nuevos; se actualizó la imagen para redes (og-demo.png) y el favicon.
- Los mensajes del formulario ahora tienen título y cuerpo (más claros), sin cambiar lo que dicen en cada modo.

## Pruebas ejecutadas
Ver `FICHA-TECNICA.md`: 45 comprobaciones automáticas en Chromium, todas correctas, y revisión de capturas a 375 y 1440 px.

## Limitaciones pendientes
- **No hay fotografías reales.** Los bancos de fotos y el generador de imágenes no estaban disponibles desde el entorno de trabajo; se usaron ilustraciones propias. Para una demo más fotográfica hay que agregar fotos con licencia (ver README).
- Google Fonts es una dependencia externa (con respaldo).
- No probado en Safari, Firefox, celulares físicos ni lectores de pantalla.
- El formulario sigue sin backend conectado (modo `demo`).

## Evaluación (0 a 100)
| Criterio | Nota | Justificación |
|---|---|---|
| Diseño visual | 78 | Dirección de arte coherente, tipografía editorial y composiciones distintas por sección. Le resta la falta de fotografía real, que el encargo pedía como prioridad. |
| Experiencia de usuario | 84 | Recorrido claro, llamados a la acción visibles, «Consultar» precarga el servicio, estados del formulario claros. |
| Funcionalidad | 90 | Todo lo de la etapa 1 sigue funcionando y probado; falta backend real. |
| Responsive | 82 | Composiciones replanteadas por tamaño (hero, portafolio, equipo, contacto); probado solo en Chromium a 375, 768, 1280 y 1440 px. |
| Calidad técnica | 84 | Sin errores de consola ni rutas rotas, variables CSS, contraste AA ajustado, reducir movimiento. No se midió con Lighthouse. |
| Organización del código | 86 | Datos, lógica y estilos separados; CSS con índice; iconos centralizados. |
| Documentación | 85 | README, ficha técnica e informe al día, con origen de imágenes. |
