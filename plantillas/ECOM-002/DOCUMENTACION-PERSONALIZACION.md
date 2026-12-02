# Personalización · ECOM-002 KUBIK Tech

Guía para adaptar la plantilla a otro cliente sin programar mucho. Edite con cualquier editor de texto y recargue el navegador.

## 1. Marca, contacto y redes — `js/config.js` → `marca`

```js
marca: {
  nombre: 'KUBIK Tech',
  eslogan: 'Tecnología para llevar tus ideas más lejos.',
  logo: { texto: 'KUBIK', sufijo: 'tech', imagen: '' },   // imagen: 'assets/logo.svg' para usar un archivo
  ciudad: 'Medellín, Colombia',
  legal: { razonSocial: '... (ficticia)', nit: '... (ficticio)' },
  contacto: { correo, telefono, whatsappEnlace, direccion, horario },
  redes: [{ nombre: 'Instagram', url: '#' }, ...],
  hero: { productoPrincipal: 'KT-PC01', productosSecundarios: ['KT-SP01', 'KT-AU02'] },
  promo: { categoria: 'monitores', ... }
}
```

- Reemplace `hola@kubik.example` y los teléfonos por los reales. Use solo datos que el cliente confirme.
- `hero` decide qué productos salen en la portada; `promo` la categoría del bloque promocional.
- El título de pestaña y las etiquetas `og:` están en `index.html` (cabecera).

## 2. Colores y tipografías — `css/styles.css` → `:root`

Cambie `--grafito`, `--violeta`, `--turquesa`, `--hielo` y sus versiones `-suave`/`-texto`. Verifique el contraste del texto sobre los botones (mínimo 4,5:1). Para otra tipografía, cambie el enlace de Google Fonts en `index.html`, `admin.html` y `404.html` y las variables `--f-titulo` / `--f-texto`.

Logo: por defecto se dibuja con código (`js/utils.js → K.logoHTML`). Si el cliente tiene logo propio, ponga la ruta en `marca.logo.imagen`. Cambie también `assets/icons/favicon.svg`.

## 3. Envíos, cupones y reglas — `js/config.js` → `config`

`envioGratisDesde`, `metodosEntrega`, `cupones`, `rangosPrecio`, `maxPorLinea`, `pocasUnidades`, `diasCambio`. Los valores van en pesos enteros. También se cambian desde el panel (Configuración), pero ahí solo quedan en ese navegador.

## 4. Categorías — `js/config.js` → `categorias`

Cada categoría tiene `id`, `nombre`, `corto` (menú), `icono`, `tono` (color de fondo) y `specs`. Cada spec:

| Campo | Para qué |
|---|---|
| `clave` | Nombre interno usado en los productos |
| `etiqueta` | Texto visible |
| `filtro: true` | Aparece como filtro técnico al elegir solo esa categoría |
| `num: true` | Se puede comparar numéricamente (se entiende "16 GB", "1 TB", "2,4 kg"…) |
| `mejor: 'mayor' \| 'menor'` | Cuál valor resalta el comparador |

Regla: **solo ponga en un producto las especificaciones que de verdad tiene**. Si no se conoce un dato, no lo invente: déjelo fuera y no aparecerá.

## 5. Productos — `js/productos.js`

```js
{ id: 'KT-SP01', nombre: 'Lumen 12', marca: 'Aurix', categoria: 'smartphones',
  precio: 2499900, precioAnterior: 2899900,      // precioAnterior opcional (oferta)
  descripcion: '...', caracteristicas: ['...', '...'],
  specs: { pantalla: '6,7" OLED 120 Hz', ram: '8 GB', ... },
  variantes: [opciones('almacenamiento', 'Almacenamiento', [['256 GB'], ['512 GB', 350000]]), colores('grafito', 'violeta')],
  existencias: 14, etiquetas: ['nuevo', 'destacado'], fecha: '2026-11-02', relevancia: 95, ventas: 340,
  visual: { tipo: 'telefono', estilo: 'pro', color: '#2B2E3B' },
  imagen: 'assets/productos/lumen-12.webp'   // opcional: foto real
}
```

- En `opciones`, el segundo valor (por ejemplo `350000`) se **suma** al precio.
- `colores(...)` usa la paleta definida arriba del archivo; el color cambia el dibujo.
- **Con fotos reales:** guarde la foto en `assets/productos/` (WebP, fondo claro, cuadrada, ≈ 800 px) y ponga la ruta en `imagen`. Revise que la ruta exista: si la foto no carga, no hay dibujo de respaldo automático.
- **Con marcas y modelos reales:** use solo especificaciones oficiales del fabricante. No combine nombres comerciales reales con datos inventados.
- Para ver qué dibujos existen: `KUBIK.tiposIlustracion` y `KUBIK.estilosSugeridos` en la consola del navegador.

## 6. Textos de páginas — `js/contenido.js`

Nosotros, Contacto, Preguntas, Privacidad, Términos, Envíos, Cambios y Garantías. Los marcadores `{marca}`, `{correo}`, `{telefono}`, `{direccion}`, `{horario}`, `{ciudad}`, `{razonSocial}`, `{nit}`, `{envioGratis}` y `{diasCambio}` se reemplazan solos con los datos de `config.js`. **Todos son texto modelo**: un abogado debe revisarlos antes de publicarlos con un cliente real (Ley 1581 de 2012 y Decreto 1377 de 2013 para datos; Ley 1480 de 2011 para consumidor, incluido el retracto del artículo 47).

## 7. Antes de entregar

1. Quitar `noindex` de `index.html`, poner `canonical` y `og:image` con URL completa.
2. Cambiar dominio en `robots.txt` (y `Allow: /`) y `sitemap.xml`.
3. Cambiar los avisos "DEMOSTRACIÓN" solo cuando exista un backend real probado (ver `DOCUMENTACION-INTEGRACIONES.md`).
4. Volver a correr `node herramientas/pruebas/pruebas.js` y revisar el informe.
5. Regenerar la imagen OG con `herramientas/og.html` (captura de 1200×630).
