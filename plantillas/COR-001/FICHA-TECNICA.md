# Ficha técnica · COR-001

| | |
|---|---|
| Código | COR-001 |
| Nombre | Página corporativa empresarial |
| Etapa | 2 de 2: diseño visual «Premium Corporate Editorial» |
| Tecnología | HTML5 semántico, CSS3, JavaScript moderno sin frameworks |
| Dependencias externas | Solo Google Fonts (Fraunces y Manrope), con Georgia y la fuente del sistema como respaldo si no cargan. Sin librerías. Enlaces externos: WhatsApp, Google Maps y redes. |
| Alojamiento | Estático (Netlify, GitHub Pages o cualquier hosting) |
| Peso aproximado | ~210 KB en total (imágenes SVG ~140 KB) |
| Navegadores | Versiones actuales de Chrome, Edge, Firefox y Safari (la ventana modal usa `<dialog>`, soportado desde 2022) |
| Fecha | 1 de diciembre de 2026 |

## Funcionalidades implementadas

1. Menú con enlaces a secciones reales; menú móvil que se cierra al elegir sección, con Escape o con clic afuera.
2. Hero con botones a Servicios y Contacto, y espacio de imagen.
3. Nosotros: presentación, historia, misión, visión, valores y diferenciadores.
4. Indicadores configurables con contador animado (se apaga si el usuario pide reducir movimiento; el valor final siempre está para lectores de pantalla).
5. Servicios desde una lista central; el botón «Consultar» lleva al formulario con el servicio ya elegido.
6. Portafolio con filtros por categoría (con conteo anunciado), ventana modal de detalles que se cierra con ×, Escape o clic afuera y devuelve el foco.
7. Equipo con foto opcional (iniciales si no hay foto).
8. Testimonios marcados como demostrativos.
9. Preguntas frecuentes en acordeón accesible; `faqPermitirVarias` decide si pueden abrirse varias.
10. Contacto: correo, teléfono, dirección con mapa, horarios, redes y botón de WhatsApp (además del botón flotante).
11. Formulario con validación de obligatorios, correo, teléfono (7 a 15 dígitos), mensajes de error claros, foco en el primer error, aceptación de política obligatoria, control de doble envío y campo trampa contra robots.
12. Pie con nombre, descripción, enlaces, contacto, redes, derechos de autor y política de privacidad.
13. Modo demostración que marca todo lo ficticio y se apaga con un solo valor.
14. SEO básico: title, description, canonical, Open Graph, un solo h1, jerarquía de encabezados, alt en imágenes.

## Funcionalidades que requieren backend o servicio externo

- Envío real del formulario (modos `endpoint` o `netlify`). Sin eso, el modo `demo` no envía nada y lo dice.
- Guardar mensajes, enviar correos de confirmación o llevar un CRM.
- Contadores de visitas o analítica (Google Analytics, etc.): no incluidos.

## Pruebas de la etapa 1 (1-dic-2026)

Ejecutadas de verdad con Chromium automatizado (Playwright) sobre un servidor local, 39 comprobaciones, todas correctas:
sin desbordamiento horizontal a 375, 768 y 1280 px; menú móvil (abrir, cerrar al elegir sección, Escape); todos los enlaces internos con destino y ningún enlace vacío; filtros (6 → 2 → 1 → 6); modal (abrir, Escape, clic afuera, ×, retorno del foco); acordeón (una abierta, cerrar, teclado); «Consultar» preselecciona servicio; formulario (errores en vacío, correo y teléfono inválidos, política obligatoria, botón desactivado durante el envío, mensaje honesto de demostración); enlace de WhatsApp; contadores llegan al valor final; Tab inicial va a «Saltar al contenido»; imágenes con alt; campos con etiqueta; un solo h1; la política lee los datos de `data.js`; cero errores de consola y cero archivos rotos.

**No probado:** Safari y Firefox reales, celulares físicos, lectores de pantalla (NVDA, VoiceOver), envío real a Formspree o Netlify Forms, y publicación real en Netlify.
Prueba manual sugerida: abrir en un celular, recorrer el menú, filtrar proyectos, abrir y cerrar un proyecto, abrir preguntas, enviar el formulario vacío y luego lleno, y navegar toda la página solo con Tab, Enter y Escape.

## Pruebas de la etapa 2 (1-dic-2026)

Misma batería automática en Chromium (Playwright), 44 comprobaciones, todas correctas, más estas nuevas: el proyecto destacado cambia con el filtro; todas las imágenes cargan; modo `whatsapp` (se interceptó la apertura: abre wa.me con el mensaje y no envía nada); modo `endpoint` con un servidor **simulado** (muestra «Mensaje recibido») y sin endpoint (muestra «No se pudo enviar»). También se revisaron capturas a 375 px y 1440 px (página completa, menú móvil abierto y modal).
Sigue sin probarse: Safari, Firefox, celulares físicos, lectores de pantalla, Formspree o Netlify Forms reales y la publicación en Netlify.

## Pruebas de la etapa 3 (1-dic-2026)

Se volvió a correr la batería completa en Chromium (Playwright) después de los acabados: 44 comprobaciones, todas correctas (navegación, menú móvil, filtros, modal, acordeón, formulario en sus modos demo, whatsapp y endpoint simulado, imágenes, accesibilidad básica, sin desbordamiento a 375, 768 y 1280 px, sin errores de consola ni rutas rotas). Se revisaron capturas a 375 px. No hubo cambios en `data.js` ni en `main.js`.
Sin probar: Safari, Firefox, celulares físicos, lectores de pantalla. Fotos reales: pendientes (ver `FOTOS-PENDIENTES.md`).
