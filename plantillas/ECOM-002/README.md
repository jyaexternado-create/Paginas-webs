# ECOM-002 · KUBIK Tech — Plantilla de tienda de tecnología

Plantilla reutilizable de JSA Ztudio para tiendas de tecnología (celulares, computadores, tablets, audio, gaming, monitores, smart home y accesorios). Es un sitio **estático** (HTML, CSS y JavaScript sin compilación) listo para Netlify.

> **Es una demostración.** Productos, marcas, precios, existencias, pedidos y textos legales son ficticios. No se cobra dinero, no se crean pedidos reales y no se envía información a ningún servidor. Todo lo que se guarda (carrito, favoritos, compras demo y cambios del panel) queda **solo en el navegador** (localStorage) y no se sincroniza entre dispositivos.

## Qué incluye

| Parte | Dónde | Qué hace |
|---|---|---|
| Tienda | `index.html` | Inicio, catálogo con búsqueda y filtros combinables, categorías, ficha de producto, comparador (hasta 4), favoritos, carrito, checkout de 3 pasos, perfil demo y 8 páginas de confianza |
| Panel demo | `admin.html` (o `/admin` en Netlify) | Resumen con indicadores, productos (crear, editar, ocultar, precios y existencias), categorías, pedidos demo con estados y CSV, configuración. **Sin contraseña porque no protege nada** |
| Datos | `js/config.js`, `js/productos.js`, `js/contenido.js` | Marca, envíos, cupones, 8 categorías con sus especificaciones, 36 productos, textos de páginas |
| Dibujos | `js/ilustraciones.js` | 22 tipos de dibujo SVG original por producto; acepta fotos reales con el campo `imagen` |
| Backend futuro | `supabase/`, `.env.example` | SQL de ejemplo con RLS (probado en Postgres local), variables de entorno |
| Pruebas | `herramientas/pruebas/` | 110 pruebas de navegador con Playwright y su informe |

## Probar en local

```bash
cd plantillas/ECOM-002
python3 -m http.server 8770
# abrir http://localhost:8770/  y  http://localhost:8770/admin.html
```

También abre con doble clic en `index.html`, aunque algunas funciones del navegador (descargas, almacenamiento) se comportan mejor con un servidor.

## Publicar en Netlify

1. Arrastre la carpeta `ECOM-002` (o el ZIP descomprimido) a *Netlify → Add new site → Deploy manually*.
2. `netlify.toml` ya trae encabezados de seguridad, caché, la ruta `/admin` y `noindex` para el panel.
3. Antes de entregar a un cliente real: cambie dominio en `robots.txt` y `sitemap.xml`, quite `noindex` de `index.html`, agregue `canonical` y revise los textos legales con un abogado.

## Pasar la plantilla a otro cliente

Lea `DOCUMENTACION-PERSONALIZACION.md`. En resumen: marca y colores en `js/config.js` y `css/styles.css`; catálogo en `js/productos.js` o desde el panel; textos en `js/contenido.js`.

## Documentos

- `FICHA-TECNICA.md` — arquitectura, rutas, almacenamiento, decisiones.
- `INFORME-QA.md` — qué se probó, cómo, resultados y límites.
- `DOCUMENTACION-PERSONALIZACION.md` — cómo adaptar la plantilla.
- `DOCUMENTACION-ADMIN.md` — guía del panel demo.
- `DOCUMENTACION-INTEGRACIONES.md` — cómo conectar un backend real (Supabase, pagos, correo) y qué no hacer.

## Volver a correr las pruebas

```bash
python3 -m http.server 8770 &
node herramientas/pruebas/pruebas.js   # requiere Node y Playwright con Chromium
```
