# Informe de calidad (QA) · ECOM-002 KUBIK Tech

Fecha: 2 de diciembre de 2026 · Entorno: contenedor Linux, servidor `python3 -m http.server`, Chromium con Playwright.

## Cómo leer este informe

- **SUPERADA**: la prueba automática se ejecutó y pasó.
- **FALLIDA**: se ejecutó y no pasó.
- **NO EJECUTADA**: no se pudo o no se hizo; se dice por qué.
- **SIMULADA**: se ejecutó contra una imitación (por ejemplo, autenticación falsa de Supabase). No cuenta como integración real.

No se reportan porcentajes de calidad ni puntajes: solo lo que se ejecutó y su resultado. El detalle de cada prueba está en `herramientas/pruebas/resultados.md`.

## 1. Pruebas de navegador (Playwright) — última corrida

| Grupo | Superadas | Fallidas | No ejecutadas |
|---|---|---|---|
| A. Carga y vistas (18 vistas, datos, specs, territorio) | 22 | 0 | 0 |
| B. Búsqueda, filtros combinados, chips, vacío, orden | 10 | 0 | 0 |
| C. Detalle, carrito, stock, cupones, favoritos, checkout | 12 | 0 | 0 |
| D. Comparador (4 máx., specs, diferencias, quitar, limpiar) | 4 | 0 | 0 |
| E. Panel demo (aviso, precio, ocultar, crear, editar, estado, CSV, config) | 8 | 0 | 0 |
| F. Responsive 375 / 390 / 768 / 1280 / 1440 px (7 vistas + panel cada una) | 40 | 0 | 0 |
| G. Calidad: enlaces, archivos, teclado, foco, nombres accesibles, Escape, movimiento reducido, errores de consola y recursos | 10 | 0 | 0 |
| H. Fuera del alcance automático | 0 | 0 | 4 |
| **Total** | **106** | **0** | **4** |

La prueba final de G revisa toda la corrida: **0 errores de JavaScript, 0 errores de consola y 0 recursos con fallo o código HTTP ≥ 400** (se excluyen solo las fuentes de Google, que dependen de la red).

### Primera corrida y correcciones

La primera corrida dio 99 superadas y 7 fallidas. Qué pasó:

| Falla | Causa | Arreglo |
|---|---|---|
| 18 productos sin variantes | Faltaba el dato que pide el brief | Se agregaron variantes (color, almacenamiento o presentación) a esos 18 productos |
| Conteo con filtro "Disponible" | La prueba contaba "Últimas unidades" como disponible; la tienda los separa | Se corrigió la prueba |
| "Limpiar todos" no aparecía | Con un solo filtro activo no se muestra (comportamiento intencional); la prueba usaba 2 | Se corrigió la prueba (usa 3 filtros) |
| Cantidad del carrito | La prueba leía un campo con otro nombre | Se corrigió la prueba |
| Filas del comparador | La prueba asumía un número fijo de filas | Ahora verifica que cada fila sea una especificación de la categoría o un dato general |
| Primer foco / foco visible | La prueba no recargaba la página; además enfocaba sin teclado | Se corrigió la prueba (recarga y usa Tab) |

Tras los arreglos se corrió la suite completa de nuevo: 106 superadas, 0 fallidas.

## 2. Revisión visual (manual, con capturas)

Revisadas a ojo por quien construyó la plantilla, no por una persona externa:

- Tienda a 375, 768 y 1280 px: inicio, catálogo, categoría, producto, comparador, carrito, checkout, perfil y páginas de información.
- Panel a 375 y 1280 px: entrada, resumen, productos, editor, categorías, pedidos y configuración.
- Problemas encontrados y corregidos en esta revisión: anillo de foco sobre el título al navegar, cortes en chips con coma decimal, numeración "1. 2." en migas, desbordes de 27 px en carrito y checkout móvil, texto "Mayor memoria ram", `h3` dentro de `span`, oyente de eventos que se acumulaba en el catálogo.

## 3. SQL de ejemplo (SIMULADA)

`supabase/esquema-ejemplo.sql` se cargó en **PostgreSQL 16 local** junto con `supabase/simulacion-auth-local.sql`, que imita `auth.uid()`, `auth.jwt()` y los roles `anon` / `authenticated`. Se ejecutaron 12 comprobaciones (`supabase/pruebas-rls-local.sql`) y todas dieron el resultado esperado:

1. El público ve solo productos visibles en categorías visibles.
2. El público no ve pedidos ni puede insertarlos directo.
3. El público no puede cambiar precios.
4. `crear_pedido` recalcula precio en el servidor (ignora el precio enviado) y suma envío estándar.
5. Envío gratis desde $300.000.
6. Sin existencias → error.
7. Producto oculto → error.
8. Sin autorización de datos → error.
9. Usuario autenticado que no es admin no ve pedidos ni puede volverse admin.
10. Admin ve pedidos y cambia el estado; un estado inválido se rechaza.
11. El stock se descuenta.
12. Producto visible en categoría oculta → error.

**Esto no es una prueba contra Supabase real.** Antes de producción hay que repetirlo en un proyecto Supabase.

## 4. No ejecutado

| Qué | Por qué |
|---|---|
| Lectores de pantalla reales (NVDA, VoiceOver) | Requiere prueba manual |
| Safari / iOS y Firefox | Solo se probó con Chromium |
| Conexión real a Supabase o pasarela de pagos | La plantilla no está conectada (ver punto 3) |
| Despliegue en Netlify con encabezados y CSP en vivo | Netlify no es accesible desde este entorno |
| Lighthouse / Core Web Vitals | No se corrió; no se reporta puntaje |

## 5. Riesgos conocidos

- Todo vive en localStorage: si la persona borra los datos del navegador, se pierden carrito, favoritos, compras demo y cambios del panel.
- El panel no tiene acceso protegido (es intencional y está avisado en pantalla).
- SEO limitado por rutas `#` (ver ficha técnica).
- Textos legales son modelo y requieren revisión jurídica.
