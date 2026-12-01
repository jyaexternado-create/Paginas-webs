# COR-001 · Página corporativa empresarial

Plantilla de JSA Ztudio para presentar cualquier empresa (tecnología, consultoría, ingeniería, servicios, comercio). Etapa 2: diseño visual «Premium Corporate Editorial» sobre la estructura de la etapa 1. Informe de cambios en `CAMBIOS-ETAPA-2.md`.

Viene con una empresa **ficticia** de ejemplo: *Cumbrera Soluciones Digitales S.A.S.* (Pereira). Personas, cifras, proyectos, testimonios, correos (dominio reservado `.example`) y teléfonos son inventados.

## Archivos

```
COR-001/
├─ index.html               estructura de la página
├─ politica-privacidad.html política de datos demostrativa (archivo extra: el pie y el formulario la enlazan)
├─ css/styles.css           estilos básicos
├─ js/data.js               TODOS los datos de la empresa  ← lo único que se edita por cliente
├─ js/main.js               lógica (no se edita)
├─ assets/images/           hero, nosotros, proyectos/ (6), equipo/ (4), og-demo.png (redes)
├─ assets/icons/            favicon.svg
├─ herramientas/            generar-ilustraciones.py (vuelve a crear las ilustraciones con otros colores)
├─ CAMBIOS-ETAPA-2.md / CAMBIOS-ETAPA-3.md  informes de cambios
├─ FOTOS-PENDIENTES.md      qué foto real va dónde (nombre, tamaño, licencia)
├─ README.md
└─ FICHA-TECNICA.md
```

## Ver la página en su computador

Doble clic en `index.html` funciona. Para probar como en internet, desde la carpeta: `python -m http.server` y abra `http://localhost:8000`.

## Personalizar para un cliente

1. Copie la carpeta `COR-001` y renómbrela con el nombre del cliente.
2. Edite **solo `js/data.js`**: empresa, logo, hero, nosotros, indicadores, servicios, proyectos, equipo, testimonios, preguntas, contacto, WhatsApp, redes y privacidad. Para agregar o quitar un servicio, proyecto, persona o pregunta, copie o borre un bloque `{ ... }` de la lista.
3. **Imágenes:** ponga las fotos del cliente en `assets/images/` y cambie la ruta en `data.js` (`hero.imagen`, `nosotros.imagen`, `proyectos[].imagen`, `equipo[].foto`). Tamaños sugeridos: hero 1920×1200, nosotros 1000×1200, proyectos 1200×900, retratos 800×1000, en JPG o WebP de menos de 300 KB. Una foto de equipo vacía (`foto: ''`) muestra las iniciales.
   **Colores y tipografía:** todo está en las variables del inicio de `css/styles.css` (`--petroleo`, `--marfil`, `--terracota`, `--fuente-titulos`, etc.). Si cambia las fuentes, cambie también el enlace de Google Fonts en `index.html` y `politica-privacidad.html`.
4. En `data.js` ponga `modoDemostracion: false` (quita la franja y las etiquetas "demostrativo").
5. En el `<head>` de `index.html` cambie a mano: `title`, `description`, las etiquetas `og:`, `canonical` (dominio real) y **borre la línea `robots noindex`**. Esto no sale de `data.js` porque Google y las redes leen el `<head>` sin ejecutar JavaScript.
6. Revise la política de privacidad con el cliente (es un modelo, no asesoría a la medida).

## Formulario de contacto

`config.formulario.modo` en `data.js`:

| Modo | Qué hace | Necesita |
|---|---|---|
| `demo` (por defecto) | Valida todo y dice claramente que **no** se envió nada | Nada |
| `whatsapp` | Abre WhatsApp con el mensaje armado | Número real en `whatsapp.numero` |
| `endpoint` | Envía JSON por POST | Cuenta en Formspree, Getform o una API propia; poner la URL en `endpoint` |
| `netlify` | Usa Netlify Forms | Agregar `data-netlify="true"` a la etiqueta `<form>` de `index.html` y activar Forms en Netlify |

## Publicar en Netlify

1. Entre a app.netlify.com → **Add new site → Deploy manually**.
2. Arrastre la carpeta `COR-001` completa (la que contiene `index.html`).
3. Para actualizar: en el sitio, **Deploys** → arrastre de nuevo la carpeta.

No hay paso de compilación ni dependencias: es un sitio estático.

## Origen de las imágenes

Todas las ilustraciones (hero, nosotros, 6 proyectos, 4 retratos, favicon e imagen para redes) las hizo JSA Ztudio con código (`herramientas/generar-ilustraciones.py`), así que no tienen restricciones de licencia. **No hay fotografías.** Intentamos usar fotos de Unsplash, Wikimedia Commons y un generador de imágenes, pero desde el entorno de trabajo esos servicios estaban bloqueados o sin cupo, así que no se incorporó ninguna. Los retratos son ilustraciones sin rasgos de personas ficticias, a propósito: no representan a personas reales.

Para la entrega a un cliente real se recomienda reemplazarlas por fotos propias del cliente o de bancos con licencia libre (Unsplash, Pexels), descargadas en `assets/images/` y anotadas en esta sección.
