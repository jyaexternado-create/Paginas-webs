/* =====================================================================
   ECOM-001 · ILUSTRACIONES ORIGINALES DE PRENDAS (SVG generado)
   Cada producto se dibuja según su "tipo" y "estampado" de data.js y se
   pinta con el color elegido. Así, al cambiar el color en el detalle,
   la ilustración cambia también, sin archivos de imagen por color.
   Vistas: 'frente', 'espalda' y 'detalle' (acercamiento).
   Para cambiar a fotos reales, ver README ("Usar fotos de producto").
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  let contador = 0;

  /* ---- utilidades de color ---- */
  const valido = (hex) => (/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#999999');
  const mezclar = (hex, otro, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(otro.slice(1), 16);
    const c = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return `#${((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1)}`;
  };
  const luz = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };

  /* ---- siluetas (viewBox 0 0 400 440) ---- */
  const SILUETA = {
    camiseta: 'M150 62 Q200 92 250 62 L328 86 L368 160 L320 180 L300 152 L300 404 L100 404 L100 152 L80 180 L32 160 L72 86 Z',
    oversize: 'M142 56 Q200 88 258 56 L344 82 L384 204 L326 218 L310 178 L316 412 L84 412 L90 178 L74 218 L16 204 L56 82 Z',
    hoodie: 'M140 70 Q200 96 260 70 L340 92 Q372 140 382 330 L384 386 L338 388 L324 212 L318 412 L82 412 L76 212 L62 388 L16 386 L18 330 Q28 140 60 92 Z',
    buzo: 'M146 62 Q200 90 254 62 L332 84 Q362 130 370 320 L372 380 L330 382 L318 206 L314 406 L86 406 L82 206 L70 382 L28 380 L30 320 Q38 130 68 84 Z',
    cargo: 'M118 36 L282 36 L300 424 L218 424 L200 176 L182 424 L100 424 Z',
    jogger: 'M124 36 L276 36 L290 396 L286 424 L218 424 L214 396 L200 176 L186 396 L182 424 L114 424 L110 396 Z',
    jean: 'M120 36 L280 36 L306 424 L214 424 L200 170 L186 424 L94 424 Z',
    bomber: 'M146 66 Q200 84 254 66 L336 90 Q366 136 374 320 L376 376 L332 378 L320 210 L316 390 L84 390 L80 210 L68 378 L24 376 L26 320 Q34 136 64 90 Z',
    'chaqueta-jean': 'M146 60 L254 60 L334 86 Q362 132 370 316 L372 376 L330 378 L318 206 L314 384 L86 384 L82 206 L70 378 L28 376 L30 316 Q38 132 66 86 Z',
    cortavientos: 'M140 74 Q200 96 260 74 L342 96 Q372 142 380 324 L382 382 L336 384 L322 214 L318 404 L82 404 L78 214 L64 384 L18 382 L20 324 Q28 142 58 96 Z'
  };
  const PRENDA_SUPERIOR = ['camiseta', 'oversize', 'hoodie', 'buzo', 'bomber', 'chaqueta-jean', 'cortavientos'];
  const PANTALON = ['cargo', 'jogger', 'jean'];

  function estampado(tipo, est, vista, tinta, base, id) {
    if (PANTALON.includes(tipo)) return est === 'franja' ? `<path d="M118 60 L126 400" stroke="${tinta}" stroke-width="12"/><path d="M282 60 L274 400" stroke="${tinta}" stroke-width="12"/>` : '';
    const y = tipo === 'hoodie' || tipo === 'cortavientos' ? 150 : 140;
    if (vista === 'espalda') {
      if (est === 'numero') return `<text x="200" y="${y + 150}" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="150" fill="${tinta}">09</text>`;
      return `<text x="200" y="${y + 20}" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="34" letter-spacing="6" fill="${tinta}">BRAVA STUDIO</text>`;
    }
    switch (est) {
      case 'grafico':
        return `<g transform="translate(200 ${y + 80})"><path d="M0 -70 L18 -22 L68 -22 L28 8 L44 58 L0 28 L-44 58 L-28 8 L-68 -22 L-18 -22 Z" fill="${tinta}" opacity=".95"/><text y="96" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="46" letter-spacing="3" fill="${tinta}">BRAVA</text></g>`;
      case 'franja':
        return `<rect x="0" y="${y + 40}" width="400" height="44" fill="${tinta}" clip-path="url(#c${id})"/>`;
      case 'numero':
        return `<text x="200" y="${y + 120}" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="110" fill="${tinta}">09</text>`;
      case 'logo':
        return `<g transform="translate(250 ${y + 6})"><rect x="-22" y="-22" width="44" height="44" rx="8" fill="${tinta}"/><text y="13" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="34" fill="${base}">B</text></g>`;
      default: return '';
    }
  }

  function detalles(tipo, base, sombra, borde, vista) {
    const linea = `stroke="${borde}" stroke-width="3" fill="none" stroke-linecap="round"`;
    switch (tipo) {
      case 'camiseta': case 'oversize':
        return vista === 'espalda' ? `<path d="M150 62 Q200 74 250 62" ${linea}/>` : `<path d="M150 62 Q200 106 250 62" fill="${sombra}"/><path d="M150 62 Q200 106 250 62" ${linea}/>`;
      case 'hoodie':
        return (vista === 'espalda'
          ? `<path d="M140 70 Q200 -10 260 70 Q200 150 140 70 Z" fill="${sombra}"/>`
          : `<path d="M140 70 Q200 -6 260 70 Q230 120 200 122 Q170 120 140 70 Z" fill="${sombra}"/><path d="M182 118 L176 196 M218 118 L224 196" ${linea}/><path d="M122 300 L278 300 L296 372 L104 372 Z" fill="${sombra}" opacity=".7"/>`)
          + `<rect x="82" y="392" width="236" height="20" fill="${sombra}"/><rect x="16" y="372" width="48" height="16" fill="${sombra}"/><rect x="336" y="372" width="48" height="16" fill="${sombra}"/>`;
      case 'buzo':
        return `<path d="M146 62 Q200 100 254 62" fill="none" stroke="${sombra}" stroke-width="14"/><rect x="86" y="388" width="228" height="18" fill="${sombra}"/><rect x="28" y="366" width="44" height="16" fill="${sombra}"/><rect x="328" y="366" width="44" height="16" fill="${sombra}"/>`;
      case 'cargo':
        return `<rect x="118" y="36" width="164" height="26" fill="${sombra}"/><rect x="104" y="230" width="58" height="74" rx="6" fill="${sombra}"/><rect x="238" y="230" width="58" height="74" rx="6" fill="${sombra}"/><path d="M104 248 L162 248 M238 248 L296 248" ${linea}/><path d="M200 62 L200 150" ${linea}/>`;
      case 'jogger':
        return `<rect x="124" y="36" width="152" height="26" fill="${sombra}"/><rect x="112" y="396" width="72" height="28" fill="${sombra}"/><rect x="216" y="396" width="72" height="28" fill="${sombra}"/><path d="M186 62 L192 110 M214 62 L208 110" ${linea}/>`;
      case 'jean':
        return `<rect x="120" y="36" width="160" height="22" fill="${sombra}"/><path d="M200 58 L200 150 M132 70 Q150 110 180 104 M268 70 Q250 110 220 104" ${linea}/><path d="M100 404 L184 404 M216 404 L302 404" stroke="${mezclar(base, '#ffffff', .35)}" stroke-width="3" stroke-dasharray="6 6"/>`;
      case 'bomber':
        return `<path d="M146 66 Q200 104 254 66" fill="none" stroke="${sombra}" stroke-width="16"/><rect x="84" y="368" width="232" height="22" fill="${sombra}"/><rect x="24" y="362" width="44" height="16" fill="${sombra}"/><rect x="332" y="362" width="44" height="16" fill="${sombra}"/>${vista === 'espalda' ? '' : `<path d="M200 92 L200 368" stroke="#B8D943" stroke-width="5"/><rect x="330" y="150" width="30" height="40" rx="4" fill="${sombra}"/>`}`;
      case 'chaqueta-jean':
        return vista === 'espalda'
          ? `<path d="M110 150 L290 150 M86 300 L314 300" ${linea}/><rect x="160" y="190" width="80" height="50" rx="6" fill="${sombra}"/>`
          : `<path d="M146 60 L200 120 L254 60 L240 110 L200 132 L160 110 Z" fill="${sombra}"/><path d="M200 132 L200 384" ${linea}/>${[170, 220, 270, 320].map((y) => `<circle cx="214" cy="${y}" r="5" fill="#C9C2B4"/>`).join('')}<rect x="112" y="160" width="60" height="46" rx="4" fill="${sombra}"/><rect x="228" y="160" width="60" height="46" rx="4" fill="${sombra}"/><path d="M86 300 L314 300" ${linea}/>`;
      case 'cortavientos':
        return (vista === 'espalda' ? `<path d="M140 74 Q200 0 260 74 Z" fill="${sombra}"/>` : `<path d="M140 74 Q200 -2 260 74 Q200 120 140 74 Z" fill="${sombra}"/><path d="M200 100 L200 404" ${linea}/><path d="M150 230 L250 230" ${linea}/>`)
          + `<rect x="18" y="368" width="46" height="14" fill="${sombra}"/><rect x="336" y="368" width="46" height="14" fill="${sombra}"/>`;
      default: return '';
    }
  }

  function accesorio(tipo, base, sombra, tinta, borde) {
    const linea = `stroke="${borde}" stroke-width="3" fill="none" stroke-linecap="round"`;
    switch (tipo) {
      case 'gorra':
        return `<path d="M90 250 Q90 110 210 106 Q320 110 320 250 Z" fill="${base}"/><path d="M200 106 L200 250 M150 116 Q130 180 132 250 M260 116 Q280 180 282 250" ${linea}/><path d="M300 236 Q380 232 392 268 Q330 286 290 262 Z" fill="${sombra}"/><circle cx="210" cy="106" r="9" fill="${sombra}"/><g transform="translate(206 200)"><rect x="-24" y="-24" width="48" height="48" rx="8" fill="${tinta}"/><text y="14" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="36" fill="${base}">B</text></g>`;
      case 'gorro':
        return `<path d="M100 300 Q96 110 200 100 Q304 110 300 300 Z" fill="${base}"/>${[130, 160, 190, 220, 250, 280].map((x) => `<path d="M${x} 140 L${x} 290" stroke="${sombra}" stroke-width="5"/>`).join('')}<rect x="88" y="272" width="224" height="80" rx="14" fill="${sombra}"/><rect x="180" y="292" width="40" height="40" rx="4" fill="${tinta}"/>`;
      case 'bolso':
        return `<path d="M150 150 Q150 60 200 60 Q250 60 250 150" fill="none" stroke="${sombra}" stroke-width="16"/><rect x="100" y="140" width="200" height="250" rx="6" fill="${base}"/><g transform="translate(200 250)"><path d="M0 -60 L16 -18 L60 -18 L24 8 L38 52 L0 26 L-38 52 L-24 8 L-60 -18 L-16 -18 Z" fill="${tinta}"/><text y="92" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="36" fill="${tinta}">BRAVA</text></g>`;
      case 'rinonera':
        return `<path d="M20 230 Q200 170 380 230" fill="none" stroke="${sombra}" stroke-width="18"/><rect x="90" y="190" width="220" height="130" rx="60" fill="${base}"/><path d="M110 236 Q200 214 290 236" stroke="#B8D943" stroke-width="5" fill="none"/><rect x="180" y="262" width="40" height="24" rx="4" fill="${tinta}"/>`;
      case 'medias':
        return [0, 1, 2].map((i) => `<g transform="translate(${70 + i * 95} ${40 + (i % 2) * 20}) rotate(${-6 + i * 6})"><path d="M20 0 L90 0 L92 230 Q94 300 30 300 L-10 300 Q-40 300 -40 270 Q-40 245 -10 240 L20 236 Z" fill="${i === 1 ? sombra : base}"/><rect x="20" y="0" width="70" height="30" fill="${tinta}"/><rect x="20" y="44" width="70" height="10" fill="${tinta}"/></g>`).join('');
      default: return '';
    }
  }

  /**
   * Devuelve el SVG (texto) de un producto.
   * @param {object} p producto de data.js
   * @param {string} claveColor clave del color (por defecto el primero)
   * @param {string} vista 'frente' | 'espalda' | 'detalle'
   */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Solo se aceptan fotos propias: archivos del sitio, https o imágenes subidas desde el panel.
  const fotoValida = (u) => typeof u === 'string' && /^(https:\/\/[^\s"'<>]+|assets\/[\w./-]+|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(u);

  B.ilustracion = (p, claveColor, vista = 'frente') => {
    // Si el vendedor subió una foto, se usa en lugar del dibujo (la vista "detalle" la amplía).
    if (fotoValida(p.imagen)) {
      return `<span class="foto-caja"><img class="foto-producto${vista === 'detalle' ? ' foto-producto--detalle' : ''}" src="${esc(p.imagen)}" alt="${esc(`${p.nombre}, vista ${vista}`)}" loading="lazy" decoding="async"></span>`;
    }
    const id = ++contador;
    const base = valido(B.color(claveColor || p.colores[0]).hex);
    const oscuro = luz(base) < 0.45;
    const sombra = mezclar(base, '#000000', 0.18);
    const borde = mezclar(base, oscuro ? '#ffffff' : '#000000', 0.28);
    const tinta = oscuro ? '#B8D943' : '#211C25';
    const titulo = `${p.nombre}, color ${B.color(claveColor || p.colores[0]).nombre}, vista ${vista}`;
    const caja = vista === 'detalle' ? '90 90 220 220' : '0 0 400 440';
    let cuerpo;
    if (SILUETA[p.tipo]) {
      const v = vista === 'detalle' ? 'frente' : vista;
      cuerpo = `<defs><clipPath id="c${id}"><path d="${SILUETA[p.tipo]}"/></clipPath></defs>
        <path d="${SILUETA[p.tipo]}" fill="${base}"/>
        <path d="${SILUETA[p.tipo]}" fill="url(#t${id})" opacity=".5"/>
        ${detalles(p.tipo, base, sombra, borde, v)}
        ${PRENDA_SUPERIOR.includes(p.tipo) || PANTALON.includes(p.tipo) ? estampado(p.tipo, p.estampado, v, tinta, base, id) : ''}
        <path d="${SILUETA[p.tipo]}" fill="none" stroke="${borde}" stroke-width="2.5" stroke-linejoin="round"/>`;
    } else {
      cuerpo = accesorio(p.tipo, base, sombra, tinta, borde);
    }
    return `<svg viewBox="${caja}" role="img" aria-label="${esc(titulo)}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="t${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".18"/></linearGradient></defs>
      <ellipse cx="200" cy="430" rx="150" ry="10" fill="#211C25" opacity=".12"/>${cuerpo}</svg>`;
  };
})();
