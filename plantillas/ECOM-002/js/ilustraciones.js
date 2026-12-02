/* =====================================================================
   ECOM-002 · Ilustraciones SVG originales de dispositivos
   KUBIK.ilustrar(producto, { color, vista, etiqueta }) devuelve el HTML de la
   imagen del producto. Si el producto trae "imagen" (foto real), se usa esa.
   Cada tipo admite estilos para que productos de la misma categoría se vean
   distintos. Todo se dibuja con formas simples, sin recursos externos.
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const G = '#171923', V = '#7657FF', T = '#38D6C5', H = '#F3F5FA', B = '#FFFFFF';

  // Mezcla un color con blanco (p > 0) o negro (p < 0).
  function tono(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = p < 0 ? 0 : 255, f = Math.abs(p);
    r = Math.round((t - r) * f + r); g = Math.round((t - g) * f + g); b = Math.round((t - b) * f + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  const claro = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 150;
  };
  const sombra = (cx = 160, cy = 292, rx = 100) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="8" fill="${G}" opacity=".09"/>`;

  // Pantalla con un fondo geométrico de la marca (cubo, círculo y líneas de interfaz).
  function pantalla(x, y, w, h, r = 4, tema = 0) {
    const m = Math.min(w, h);
    const fig = [
      `<rect x="${x + w * 0.14}" y="${y + h * 0.22}" width="${m * 0.42}" height="${m * 0.42}" rx="${m * 0.05}" fill="${V}" transform="rotate(-12 ${x + w * 0.35} ${y + h * 0.43})"/><circle cx="${x + w * 0.72}" cy="${y + h * 0.62}" r="${m * 0.17}" fill="${T}"/>`,
      `<circle cx="${x + w * 0.5}" cy="${y + h * 0.48}" r="${m * 0.26}" fill="none" stroke="${T}" stroke-width="${Math.max(2, m * 0.05)}"/><rect x="${x + w * 0.42}" y="${y + h * 0.4}" width="${m * 0.16}" height="${m * 0.16}" fill="${V}"/>`,
      `<path d="M${x + w * 0.1} ${y + h * 0.8} L${x + w * 0.35} ${y + h * 0.45} L${x + w * 0.55} ${y + h * 0.62} L${x + w * 0.9} ${y + h * 0.25}" fill="none" stroke="${T}" stroke-width="${Math.max(2, m * 0.04)}" stroke-linejoin="round"/><circle cx="${x + w * 0.9}" cy="${y + h * 0.25}" r="${m * 0.05}" fill="${V}"/>`
    ][tema % 3];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${G}"/>${fig}` +
      `<rect x="${x + w * 0.08}" y="${y + h * 0.08}" width="${w * 0.3}" height="${Math.max(2, h * 0.025)}" rx="1" fill="${B}" opacity=".55"/>` +
      `<rect x="${x + w * 0.08}" y="${y + h * 0.13}" width="${w * 0.18}" height="${Math.max(2, h * 0.02)}" rx="1" fill="${B}" opacity=".3"/>`;
  }
  const lente = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${G}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="#2D3350"/><circle cx="${cx - r * 0.25}" cy="${cy - r * 0.25}" r="${r * 0.2}" fill="${B}" opacity=".5"/>`;

  const dibujos = {
    telefono(c, e) {
      const chico = e === 'compacto';
      const w = chico ? 96 : 112, h = chico ? 196 : 228, y = chico ? 52 : 36;
      const borde = tono(c, claro(c) ? -0.18 : 0.25);
      let cam = '';
      const bx = 150, by = y;
      if (e === 'isla') cam = `<rect x="${bx + 12}" y="${by + 12}" width="50" height="62" rx="12" fill="${tono(c, claro(c) ? -0.1 : 0.12)}"/>${lente(bx + 28, by + 28, 10)}${lente(bx + 28, by + 56, 10)}${lente(bx + 50, by + 42, 8)}`;
      else if (e === 'doble') cam = `<rect x="${bx + 14}" y="${by + 14}" width="26" height="54" rx="13" fill="${tono(c, 0.12)}"/>${lente(bx + 27, by + 28, 9)}${lente(bx + 27, by + 54, 9)}<circle cx="${bx + 52}" cy="${by + 24}" r="4" fill="#FFE9A8"/>`;
      else if (e === 'cuadruple') cam = `<rect x="${bx + 10}" y="${by + 10}" width="70" height="70" rx="18" fill="${tono(c, 0.14)}"/>${lente(bx + 30, by + 30, 11)}${lente(bx + 60, by + 30, 11)}${lente(bx + 30, by + 60, 11)}${lente(bx + 60, by + 60, 8)}`;
      else if (e === 'vertical') cam = `${lente(bx + 24, by + 26, 9)}${lente(bx + 24, by + 50, 9)}<circle cx="${bx + 24}" cy="${by + 70}" r="4" fill="#FFE9A8"/>`;
      else cam = `<rect x="${bx + 12}" y="${by + 12}" width="44" height="44" rx="12" fill="${tono(c, -0.12)}"/>${lente(bx + 26, by + 26, 8)}${lente(bx + 42, by + 42, 8)}`;
      return `${sombra(160, 290, 90)}
        <rect x="70" y="${y + 14}" width="${w}" height="${h}" rx="18" fill="${G}"/>
        ${pantalla(76, y + 20, w - 12, h - 12, 13, 0)}
        <rect x="${70 + w / 2 - 14}" y="${y + 26}" width="28" height="6" rx="3" fill="#000"/>
        <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="18" fill="${c}" stroke="${borde}" stroke-width="2"/>
        ${cam}
        <text x="${bx + w / 2}" y="${by + h - 26}" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="${claro(c) ? G : B}" opacity=".45">${KUBIK.__marca || ''}</text>`;
    },
    portatil(c, e) {
      const lid = tono(c, claro(c) ? -0.08 : 0.12);
      const bisel = e === 'basico' ? 10 : 6;
      const extra = e === 'gamer'
        ? `<rect x="66" y="246" width="188" height="4" fill="${V}"/><rect x="66" y="246" width="60" height="4" fill="${T}"/><g fill="${G}" opacity=".5"><rect x="40" y="236" width="14" height="3" rx="1"/><rect x="266" y="236" width="14" height="3" rx="1"/></g>`
        : e === 'creador' ? `<rect x="248" y="236" width="10" height="3" rx="1.5" fill="${T}"/>` : '';
      const grosor = e === 'delgado' ? 8 : e === 'gamer' ? 16 : 12;
      return `${sombra(160, 270, 140)}
        <rect x="56" y="58" width="208" height="150" rx="10" fill="${lid}"/>
        ${pantalla(56 + bisel, 58 + bisel, 208 - bisel * 2, 150 - bisel * 2 - 4, 3, e === 'gamer' ? 2 : e === 'creador' ? 1 : 0)}
        <circle cx="160" cy="${58 + bisel / 2 + 1}" r="1.6" fill="${G}"/>
        <path d="M30 ${226} L56 208 H264 L290 ${226} Z" fill="${c}"/>
        <rect x="24" y="226" width="272" height="${grosor}" rx="${grosor / 2}" fill="${tono(c, claro(c) ? -0.2 : 0.18)}"/>
        <rect x="136" y="226" width="48" height="4" rx="2" fill="${tono(c, -0.3)}" opacity=".5"/>
        ${extra}`;
    },
    todoenuno(c) {
      return `${sombra(160, 284, 120)}
        <rect x="40" y="36" width="240" height="160" rx="10" fill="${c}" stroke="#C9CEDA" stroke-width="2"/>
        ${pantalla(48, 44, 224, 132, 4, 1)}
        <rect x="40" y="184" width="240" height="20" rx="0" fill="${tono(c, -0.04)}"/>
        <circle cx="160" cy="194" r="3" fill="#B5BBC8"/>
        <path d="M140 204 L134 254 H186 L180 204 Z" fill="${tono(c, -0.12)}"/>
        <rect x="112" y="252" width="96" height="10" rx="5" fill="${tono(c, -0.18)}"/>
        <rect x="56" y="266" width="150" height="16" rx="4" fill="${tono(c, -0.06)}" stroke="#C9CEDA"/>
        <g fill="#C9CEDA">${Array.from({ length: 14 }, (_, i) => `<rect x="${60 + i * 10.4}" y="270" width="8" height="3" rx="1"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<rect x="${60 + i * 10.4}" y="275" width="8" height="3" rx="1"/>`).join('')}</g>
        <ellipse cx="236" cy="274" rx="14" ry="9" fill="${tono(c, -0.06)}" stroke="#C9CEDA"/>`;
    },
    tablet(c, e) {
      const borde = tono(c, claro(c) ? -0.2 : 0.2);
      if (e === 'estandar' || e === 'pro') {
        const lapiz = e === 'pro' ? `<rect x="58" y="246" width="200" height="9" rx="4.5" fill="${B}" stroke="#C9CEDA"/><path d="M258 246 L272 250.5 L258 255 Z" fill="${G}"/><rect x="66" y="246" width="18" height="9" fill="${V}"/>` : '';
        return `${sombra(160, 278, 130)}
          <rect x="36" y="58" width="248" height="172" rx="16" fill="${c}" stroke="${borde}" stroke-width="2"/>
          ${pantalla(46, 68, 228, 152, 8, e === 'pro' ? 2 : 1)}
          ${lapiz}`;
      }
      const chica = e === 'mini';
      const w = chica ? 132 : 158, h = chica ? 206 : 236, x = 160 - w / 2, y = chica ? 50 : 34;
      return `${sombra(160, 286, 100)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${c}" stroke="${borde}" stroke-width="2"/>
        ${pantalla(x + 9, y + 12, w - 18, h - 24, 6, chica ? 0 : 1)}
        <circle cx="160" cy="${y + 6}" r="1.8" fill="${G}"/>`;
    },
    diadema(c, e) {
      const cup = tono(c, claro(c) ? -0.12 : 0.1);
      const almo = claro(c) ? tono(c, -0.28) : tono(c, 0.22);
      const extra = e === 'gamer'
        ? `<path d="M84 196 C 70 236, 96 262, 140 262" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/><rect x="134" y="254" width="22" height="14" rx="7" fill="${G}"/><rect x="232" y="164" width="8" height="40" rx="4" fill="${T}"/><rect x="80" y="164" width="8" height="40" rx="4" fill="${T}"/>`
        : e === 'estudio'
          ? `<path d="M100 226 c 0 14, 12 14, 12 24 s -12 10, -12 20 s 12 10, 12 20" fill="none" stroke="${G}" stroke-width="4"/>`
          : `<rect x="232" y="176" width="6" height="16" rx="3" fill="${T}"/>`;
      return `${sombra(160, 290, 96)}
        <path d="M76 180 C 76 70, 244 70, 244 180" fill="none" stroke="${tono(c, claro(c) ? -0.3 : 0.08)}" stroke-width="${e === 'estudio' ? 14 : 18}" stroke-linecap="round"/>
        <path d="M86 178 C 88 92, 232 92, 234 178" fill="none" stroke="${almo}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
        <rect x="56" y="152" width="58" height="${e === 'estudio' ? 78 : 88}" rx="26" fill="${cup}"/>
        <rect x="206" y="152" width="58" height="${e === 'estudio' ? 78 : 88}" rx="26" fill="${cup}"/>
        <rect x="104" y="162" width="14" height="66" rx="7" fill="${almo}"/>
        <rect x="202" y="162" width="14" height="66" rx="7" fill="${almo}"/>
        ${extra}`;
    },
    inear(c) {
      const cuerpo = tono(c, claro(c) ? -0.06 : 0.1);
      const sombraC = claro(c) ? '#C9CEDA' : tono(c, 0.25);
      const bud = (x, flip) => `<g transform="translate(${x} 0)${flip ? ' scale(-1 1)' : ''}"><ellipse cx="0" cy="120" rx="24" ry="22" fill="${cuerpo}" stroke="${sombraC}" stroke-width="2"/><rect x="-7" y="126" width="14" height="52" rx="7" fill="${cuerpo}" stroke="${sombraC}" stroke-width="2"/><ellipse cx="-10" cy="112" rx="9" ry="7" fill="${G}" opacity=".85"/><circle cx="8" cy="124" r="3" fill="${T}"/></g>`;
      return `${sombra(160, 288, 104)}
        <rect x="88" y="190" width="144" height="92" rx="40" fill="${cuerpo}" stroke="${sombraC}" stroke-width="2"/>
        <path d="M92 214 H228" stroke="${sombraC}" stroke-width="2"/>
        <circle cx="160" cy="248" r="4" fill="${T}"/>
        ${bud(116, false)}${bud(204, true)}`;
    },
    parlante(c) {
      const osc = tono(c, -0.28);
      let puntos = '';
      for (let f = 0; f < 9; f++) for (let k = 0; k < 7; k++) puntos += `<circle cx="${118 + k * 14 + (f % 2) * 7}" cy="${92 + f * 18}" r="3" fill="${osc}" opacity=".55"/>`;
      return `${sombra(160, 288, 70)}
        <rect x="104" y="64" width="112" height="216" rx="40" fill="${c}"/>
        ${puntos}
        <rect x="104" y="64" width="112" height="26" rx="13" fill="${osc}"/>
        <g fill="${B}" opacity=".85"><rect x="128" y="74" width="10" height="6" rx="2"/><rect x="155" y="74" width="10" height="6" rx="2"/><rect x="182" y="74" width="10" height="6" rx="2"/></g>
        <path d="M216 120 C 250 120, 250 200, 216 210" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/>
        <rect x="140" y="252" width="40" height="10" rx="5" fill="${osc}"/>`;
    },
    barra(c) {
      let rejilla = '';
      for (let i = 0; i < 26; i++) rejilla += `<rect x="${30 + i * 10}" y="118" width="4" height="22" rx="2" fill="${tono(c, 0.2)}"/>`;
      return `${sombra(160, 290, 140)}
        <rect x="18" y="108" width="284" height="42" rx="21" fill="${c}"/>${rejilla}
        <circle cx="160" cy="146" r="2.5" fill="${T}"/>
        <rect x="186" y="170" width="98" height="110" rx="14" fill="${tono(c, -0.1)}"/>
        <circle cx="235" cy="225" r="32" fill="${tono(c, 0.12)}"/><circle cx="235" cy="225" r="16" fill="${tono(c, -0.2)}"/>
        <rect x="40" y="196" width="120" height="70" rx="10" fill="${H}" stroke="#D5DAE6"/>
        <text x="100" y="228" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="${G}">2.1</text>
        <text x="100" y="248" font-family="Inter, sans-serif" font-size="9" text-anchor="middle" fill="#5B6175">HDMI ARC</text>`;
    },
    consola(c) {
      return `${sombra(160, 270, 140)}
        <rect x="20" y="96" width="280" height="140" rx="56" fill="${c}"/>
        ${pantalla(84, 110, 152, 112, 6, 2)}
        <circle cx="52" cy="140" r="15" fill="${tono(c, 0.2)}"/><circle cx="52" cy="140" r="9" fill="${tono(c, 0.32)}"/>
        <g fill="${tono(c, 0.25)}"><rect x="42" y="182" width="22" height="8" rx="2"/><rect x="49" y="175" width="8" height="22" rx="2"/></g>
        <circle cx="268" cy="196" r="13" fill="${tono(c, 0.2)}"/><circle cx="268" cy="196" r="7" fill="${tono(c, 0.32)}"/>
        <circle cx="258" cy="134" r="6" fill="${V}"/><circle cx="276" cy="146" r="6" fill="${T}"/><circle cx="258" cy="158" r="6" fill="${tono(c, 0.3)}"/><circle cx="240" cy="146" r="6" fill="${tono(c, 0.3)}"/>`;
    },
    control(c) {
      const luz = c === '#F4F5F8' ? V : T;
      return `${sombra(160, 272, 120)}
        <path d="M84 104 H236 C 280 104, 300 150, 304 206 C 308 250, 278 268, 256 246 L 226 212 H94 L 64 246 C 42 268, 12 250, 16 206 C 20 150, 40 104, 84 104 Z" fill="${c}" stroke="${tono(c, claro(c) ? -0.2 : 0.18)}" stroke-width="2"/>
        <rect x="118" y="112" width="84" height="6" rx="3" fill="${luz}"/>
        <circle cx="94" cy="150" r="20" fill="${tono(c, claro(c) ? -0.12 : 0.15)}"/><circle cx="94" cy="150" r="12" fill="${tono(c, claro(c) ? -0.25 : 0.28)}"/>
        <circle cx="196" cy="192" r="18" fill="${tono(c, claro(c) ? -0.12 : 0.15)}"/><circle cx="196" cy="192" r="10" fill="${tono(c, claro(c) ? -0.25 : 0.28)}"/>
        <g fill="${tono(c, claro(c) ? -0.3 : 0.3)}"><rect x="108" y="184" width="30" height="10" rx="2"/><rect x="118" y="174" width="10" height="30" rx="2"/></g>
        <circle cx="236" cy="134" r="8" fill="${V}"/><circle cx="256" cy="152" r="8" fill="${T}"/><circle cx="216" cy="152" r="8" fill="#FF8A65"/><circle cx="236" cy="170" r="8" fill="#FFD166"/>`;
    },
    microfono(c) {
      return `${sombra(160, 284, 80)}
        <path d="M96 276 L 96 236 L 196 150" fill="none" stroke="${G}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="70" y="270" width="54" height="12" rx="6" fill="${G}"/>
        <circle cx="196" cy="150" r="7" fill="${T}"/>
        <rect x="170" y="42" width="72" height="120" rx="36" fill="${c}"/>
        <g stroke="${tono(c, 0.25)}" stroke-width="2">${Array.from({ length: 7 }, (_, i) => `<line x1="178" y1="${60 + i * 11}" x2="234" y2="${60 + i * 11}"/>`).join('')}</g>
        <rect x="170" y="128" width="72" height="10" fill="${tono(c, -0.2)}"/>
        <circle cx="206" cy="150" r="4" fill="${V}"/>
        <path d="M150 74 C 130 110, 130 150, 150 186" fill="none" stroke="#C9CEDA" stroke-width="4"/>`;
    },
    monitor(c, e) {
      if (e === 'curvo') {
        return `${sombra(160, 282, 130)}
          <path d="M14 70 Q160 40 306 70 V190 Q160 168 14 190 Z" fill="${c}"/>
          <path d="M22 78 Q160 50 298 78 V182 Q160 160 22 182 Z" fill="${G}"/>
          <rect x="48" y="96" width="70" height="56" rx="6" fill="${V}" transform="rotate(-8 83 124)"/><circle cx="236" cy="120" r="24" fill="${T}"/>
          <rect x="48" y="78" width="80" height="4" rx="2" fill="${B}" opacity=".5"/>
          <path d="M146 182 L140 262 H180 L174 182 Z" fill="${tono(c, 0.15)}"/>
          <path d="M96 262 H224 L232 276 H88 Z" fill="${tono(c, 0.08)}"/>`;
      }
      const oficina = e === 'oficina';
      const marco = oficina ? 5 : 8;
      return `${sombra(160, 282, 110)}
        <rect x="26" y="40" width="268" height="${oficina ? 160 : 168}" rx="8" fill="${c}"/>
        ${pantalla(26 + marco, 40 + marco, 268 - marco * 2, (oficina ? 160 : 168) - marco * 2 - (oficina ? 10 : 0), 3, oficina ? 0 : 2)}
        ${oficina ? `<circle cx="160" cy="194" r="2" fill="${G}"/>` : ''}
        <rect x="146" y="${oficina ? 200 : 208}" width="28" height="${oficina ? 62 : 54}" fill="${tono(c, claro(c) ? -0.12 : 0.14)}"/>
        ${oficina ? `<ellipse cx="160" cy="266" rx="64" ry="12" fill="${tono(c, -0.08)}"/>` : `<path d="M100 262 H220 L228 274 H92 Z" fill="${tono(c, 0.1)}"/><rect x="152" y="220" width="16" height="4" rx="2" fill="${T}"/>`}`;
    },
    teclado(c) {
      const tecla = tono(c, claro(c) ? 0.6 : 0.16), borde = tono(c, claro(c) ? -0.22 : 0.3);
      let teclas = '';
      const filas = [13, 13, 12, 12, 10];
      filas.forEach((n, f) => {
        for (let k = 0; k < n; k++) {
          const ancho = f === 4 && k === 4 ? 66 : 16;
          const x = 34 + k * 19.2 + (f === 4 && k > 4 ? 50 : 0) + (f % 2) * 4;
          if (x + ancho > 286) continue;
          const acento = (f === 0 && k === 0) || (f === 2 && k === 11);
          teclas += `<rect x="${x}" y="${116 + f * 20}" width="${ancho}" height="16" rx="3" fill="${acento ? V : tecla}" stroke="${borde}" stroke-width="1"/>`;
        }
      });
      return `${sombra(160, 252, 140)}
        <rect x="24" y="104" width="272" height="122" rx="12" fill="${c}" stroke="${borde}" stroke-width="2"/>
        ${teclas}
        <circle cx="272" cy="96" r="12" fill="#B5BBC8"/><circle cx="272" cy="96" r="7" fill="#9097A8"/>
        <rect x="150" y="90" width="20" height="8" rx="2" fill="${T}"/>`;
    },
    mouse(c) {
      const borde = tono(c, claro(c) ? -0.2 : 0.25);
      return `${sombra(160, 270, 70)}
        <path d="M160 44 C 222 44, 236 104, 236 168 C 236 236, 200 262, 160 262 C 120 262, 84 236, 84 168 C 84 104, 98 44, 160 44 Z" fill="${c}" stroke="${borde}" stroke-width="2"/>
        <path d="M160 44 V128 M86 128 C 120 134, 200 134, 234 128" fill="none" stroke="${borde}" stroke-width="2"/>
        <rect x="153" y="70" width="14" height="30" rx="7" fill="${tono(c, claro(c) ? -0.3 : 0.3)}"/>
        <path d="M110 220 Q160 236 210 220" fill="none" stroke="${T}" stroke-width="3" opacity=".9"/>
        <g fill="${B}" opacity=".08"><circle cx="128" cy="170" r="5"/><circle cx="146" cy="186" r="5"/><circle cx="174" cy="186" r="5"/><circle cx="192" cy="170" r="5"/></g>`;
    },
    parlanteInteligente(c) {
      let tela = '';
      for (let f = 0; f < 6; f++) tela += `<path d="M${84 - f * 2} ${168 + f * 16} H${236 + f * 2}" stroke="${tono(c, -0.1)}" stroke-width="2"/>`;
      return `${sombra(160, 280, 104)}
        <path d="M76 260 V170 C 76 92, 244 92, 244 170 V260 Z" fill="${c}"/>
        ${tela}
        <ellipse cx="160" cy="120" rx="58" ry="12" fill="${tono(c, -0.08)}"/>
        <ellipse cx="160" cy="120" rx="44" ry="8" fill="none" stroke="${T}" stroke-width="4"/>
        <g fill="${tono(c, -0.35)}"><circle cx="138" cy="119" r="2.5"/><circle cx="182" cy="119" r="2.5"/></g>
        <rect x="76" y="258" width="168" height="8" rx="4" fill="${tono(c, -0.2)}"/>`;
    },
    camara(c) {
      return `${sombra(160, 280, 80)}
        <path d="M110 276 L120 222 H200 L210 276 Z" fill="${tono(c, -0.06)}"/>
        <rect x="112" y="210" width="96" height="18" rx="9" fill="${tono(c, -0.12)}"/>
        <circle cx="160" cy="138" r="80" fill="${c}" stroke="#D3D8E3" stroke-width="2"/>
        <rect x="96" y="104" width="128" height="76" rx="38" fill="${G}"/>
        ${lente(160, 142, 26)}
        <circle cx="114" cy="142" r="5" fill="#FF6B6B" opacity=".9"/><circle cx="206" cy="142" r="4" fill="${T}"/>
        <path d="M100 190 Q160 206 220 190" fill="none" stroke="#D3D8E3" stroke-width="2"/>`;
    },
    bombillo() {
      const foco = (x, color, s) => `<g transform="translate(${x} 0) scale(${s})" transform-origin="0 170">
        <circle cx="0" cy="${110}" r="70" fill="${color}" opacity=".18"/>
        <path d="M-46 110 C -46 50, 46 50, 46 110 C 46 140, 22 152, 20 180 H-20 C -22 152, -46 140, -46 110 Z" fill="${B}" stroke="#D3D8E3" stroke-width="2"/>
        <path d="M-18 130 Q0 100 18 130" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
        <rect x="-22" y="180" width="44" height="12" rx="3" fill="#9097A8"/><rect x="-20" y="194" width="40" height="10" rx="3" fill="#B5BBC8"/><rect x="-16" y="206" width="32" height="10" rx="3" fill="#9097A8"/><path d="M-10 216 H10 L4 228 H-4 Z" fill="${G}"/></g>`;
      return `${sombra(160, 282, 120)}${foco(104, V, 0.95)}${foco(218, T, 0.95)}`;
    },
    cerradura(c) {
      let teclas = '';
      for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) teclas += `<circle cx="${140 + k * 20}" cy="${92 + f * 22}" r="6" fill="${tono(c, 0.25)}"/>`;
      return `${sombra(160, 286, 70)}
        <rect x="112" y="40" width="96" height="236" rx="18" fill="${c}"/>
        <rect x="122" y="54" width="76" height="114" rx="10" fill="${G}"/>
        ${teclas}
        <circle cx="160" cy="196" r="15" fill="${tono(c, 0.2)}"/><circle cx="160" cy="196" r="8" fill="${T}"/>
        <rect x="198" y="214" width="70" height="20" rx="10" fill="${tono(c, 0.12)}"/>
        <rect x="150" y="248" width="20" height="14" rx="4" fill="${tono(c, 0.22)}"/>`;
    },
    cargador(c) {
      return `${sombra(160, 270, 80)}
        <rect x="104" y="90" width="112" height="140" rx="22" fill="${c}" stroke="#D3D8E3" stroke-width="2"/>
        <rect x="132" y="56" width="12" height="40" rx="3" fill="#9097A8"/><rect x="176" y="56" width="12" height="40" rx="3" fill="#9097A8"/>
        <rect x="140" y="132" width="40" height="12" rx="6" fill="${G}"/><rect x="140" y="156" width="40" height="12" rx="6" fill="${G}"/><rect x="136" y="180" width="48" height="14" rx="2" fill="${G}"/>
        <text x="160" y="118" font-family="Space Grotesk, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="${V}">65W</text>
        <path d="M216 150 C 260 150, 270 220, 236 250 S 200 290, 250 296" fill="none" stroke="${G}" stroke-width="6" stroke-linecap="round"/>`;
    },
    powerbank(c) {
      const txt = claro(c) ? G : B;
      return `${sombra(160, 282, 90)}
        <rect x="90" y="50" width="140" height="222" rx="24" fill="${c}"/>
        <rect x="110" y="78" width="100" height="56" rx="10" fill="${G}"/>
        <text x="160" y="116" font-family="Space Grotesk, sans-serif" font-size="26" font-weight="700" text-anchor="middle" fill="${T}">87%</text>
        <g fill="${tono(c, claro(c) ? -0.25 : 0.25)}"><rect x="128" y="246" width="26" height="9" rx="4.5"/><rect x="166" y="246" width="26" height="9" rx="4.5"/></g>
        <text x="160" y="190" font-family="Space Grotesk, sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="${txt}" opacity=".6">20.000</text>
        <text x="160" y="208" font-family="Inter, sans-serif" font-size="10" text-anchor="middle" fill="${txt}" opacity=".5">mAh</text>`;
    },
    hub(c) {
      const p = (x, w, h = 10) => `<rect x="${x}" y="${150 - h / 2}" width="${w}" height="${h}" rx="2" fill="${G}"/>`;
      return `${sombra(160, 214, 130)}
        <path d="M30 150 C 0 150, 10 230, 60 236" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/>
        <rect x="30" y="118" width="260" height="64" rx="18" fill="${c}" stroke="#AEB5C3" stroke-width="2"/>
        ${p(56, 34, 14)}${p(102, 26)}${p(138, 26)}${p(174, 26)}${p(212, 22, 6)}${p(246, 22, 8)}
        <rect x="56" y="168" width="34" height="3" rx="1.5" fill="${V}"/><circle cx="276" cy="134" r="3" fill="${T}"/>`;
    },
    reloj(c) {
      const correa = c;
      return `${sombra(160, 290, 60)}
        <rect x="118" y="24" width="84" height="84" rx="22" fill="${correa}"/>
        <rect x="118" y="212" width="84" height="84" rx="22" fill="${correa}"/>
        <rect x="96" y="86" width="128" height="148" rx="34" fill="${tono(c, claro(c) ? -0.2 : 0.15)}"/>
        <rect x="106" y="96" width="108" height="128" rx="26" fill="${G}"/>
        <text x="160" y="152" font-family="Space Grotesk, sans-serif" font-size="30" font-weight="700" text-anchor="middle" fill="${B}">10:08</text>
        <path d="M128 182 L144 172 L158 186 L174 166 L192 178" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="160" cy="204" r="5" fill="${V}"/>
        <rect x="222" y="130" width="8" height="26" rx="4" fill="${tono(c, -0.2)}"/>`;
    }
  };

  // Recorte para la "vista de detalle" (acercamiento) de cada tipo.
  const acercar = {
    telefono: '130 20 160 160', portatil: '44 50 232 176', todoenuno: '40 30 240 180', tablet: '30 50 160 160',
    diadema: '40 130 120 120', inear: '80 80 160 160', parlante: '90 50 140 140', barra: '170 150 140 140',
    consola: '180 100 140 140', control: '160 100 160 120', microfono: '150 30 120 140', monitor: '120 180 100 100',
    teclado: '20 90 160 120', mouse: '100 40 120 120', parlanteInteligente: '80 90 160 120', camara: '90 70 140 140',
    bombillo: '40 40 240 200', cerradura: '100 40 120 170', cargador: '90 40 150 170', powerbank: '90 60 140 100',
    hub: '30 100 160 100', reloj: '90 80 140 160'
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fotoValida = (u) => typeof u === 'string' && /^(https:\/\/|assets\/|data:image\/(png|jpe?g|webp);base64,)/i.test(u);

  KUBIK.ilustrar = function (p, opc = {}) {
    const alt = opc.etiqueta || `${p.marca || ''} ${p.nombre || ''}`.trim();
    if (fotoValida(p.imagen)) return `<img class="foto-producto" src="${esc(p.imagen)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    const v = p.visual || {};
    const fn = dibujos[v.tipo] || dibujos.cargador;
    KUBIK.__marca = esc((p.marca || '').toUpperCase().slice(0, 10));
    const caja = opc.vista === 'detalle' && acercar[v.tipo] ? acercar[v.tipo] : '0 0 320 320';
    const svg = fn(opc.color || v.color || '#2B2E3B', v.estilo);
    KUBIK.__marca = '';
    return `<svg class="ilustracion" viewBox="${caja}" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`;
  };
  KUBIK.tiposIlustracion = Object.keys(dibujos);
  KUBIK.estilosSugeridos = {
    telefono: ['isla', 'doble', 'cuadruple', 'vertical', 'compacto'], portatil: ['delgado', 'basico', 'creador', 'gamer'],
    tablet: ['estandar', 'pro', 'basica', 'mini'], diadema: ['anc', 'estudio', 'gamer'], monitor: ['plano', 'curvo', 'oficina']
  };
})();
