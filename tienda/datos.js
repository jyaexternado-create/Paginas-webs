/* =====================================================================
   CAPA DE DATOS (no hace falta tocar este archivo)
   - Con supabaseUrl y supabaseAnonKey en config.js usa Supabase.
   - Sin ellas usa el MODO DEMOSTRACIÓN (todo queda en este navegador).
   ===================================================================== */
(function () {
  const C = window.TIENDA || {};
  const usarSupabase = !!(C.supabaseUrl && C.supabaseAnonKey);
  const ESTADOS = [
    { id: "nuevo", nombre: "Nuevo" },
    { id: "en_produccion", nombre: "En producción" },
    { id: "enviado", nombre: "Enviado" },
    { id: "entregado", nombre: "Entregado" },
    { id: "cancelado", nombre: "Cancelado" }
  ];

  /* ---------- utilidades compartidas ---------- */
  const util = {
    esc(t) {
      return String(t == null ? "" : t).replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },
    pesos(n) {
      return "$" + Math.round(Number(n) || 0).toLocaleString("es-CO");
    },
    // Convierte un celular colombiano en formato de WhatsApp (57XXXXXXXXXX)
    numeroWhatsApp(tel) {
      let d = String(tel || "").replace(/\D/g, "");
      if (d.length === 10 && d[0] === "3") d = "57" + d;
      return d;
    },
    linkWhatsApp(numero, texto) {
      return "https://wa.me/" + util.numeroWhatsApp(numero) + "?text=" + encodeURIComponent(texto);
    },
    // Imagen de relleno cuando el producto no tiene foto
    imagenRelleno(nombre, categoria) {
      const paletas = [["#FDE68A", "#D97706"], ["#FBCFE8", "#BE185D"], ["#BFDBFE", "#1D4ED8"],
        ["#BBF7D0", "#15803D"], ["#DDD6FE", "#6D28D9"], ["#FED7AA", "#C2410C"]];
      let h = 0;
      for (const ch of String(categoria || nombre)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const [claro, fuerte] = paletas[h % paletas.length];
      const letra = util.esc((String(nombre || "?").trim()[0] || "?").toUpperCase());
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect width="400" height="300" fill="${claro}"/>
        <circle cx="330" cy="40" r="90" fill="${fuerte}" opacity=".15"/>
        <circle cx="60" cy="280" r="70" fill="${fuerte}" opacity=".12"/>
        <text x="200" y="185" font-family="Georgia,serif" font-size="130" font-weight="700"
          fill="${fuerte}" text-anchor="middle" opacity=".85">${letra}</text></svg>`;
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    },
    // Agotado = marcado como agotado o sin unidades
    agotado(p) {
      return p.disponible === false || (p.existencias != null && p.existencias <= 0);
    },
    hace(fecha) {
      const s = Math.max(0, (Date.now() - new Date(fecha).getTime()) / 1000);
      if (s < 60) return "hace un momento";
      if (s < 3600) return "hace " + Math.floor(s / 60) + " min";
      if (s < 86400) return "hace " + Math.floor(s / 3600) + " h";
      return new Date(fecha).toLocaleString("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    }
  };

  /* ---------- MODO SUPABASE ---------- */
  function crearSupabase() {
    const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
    const error = (e) => { if (e) throw new Error(traducir(e.message)); };
    function traducir(m) {
      if (/Invalid login credentials/i.test(m)) return "Correo o contraseña incorrectos.";
      if (/Email not confirmed/i.test(m)) return "El correo aún no está confirmado en Supabase.";
      if (/Failed to fetch/i.test(m)) return "No hay conexión con la base de datos. Revisa tu internet.";
      return m;
    }
    return {
      modo: "supabase",
      async productos(todos) {
        let q = sb.from("productos").select("*").order("orden").order("id");
        if (!todos) q = q.eq("visible", true);
        const { data, error: e } = await q; error(e); return data;
      },
      async crearPedido(p) {
        const { data, error: e } = await sb.rpc("crear_pedido", {
          p_nombre: p.nombre, p_telefono: p.telefono, p_direccion: p.direccion,
          p_ciudad: p.ciudad, p_notas: p.notas, p_metodo: p.metodo,
          p_items: p.items.map((i) => ({ id: i.id, cantidad: i.cantidad }))
        });
        error(e); return data;
      },
      async entrar(email, clave) {
        const { error: e } = await sb.auth.signInWithPassword({ email, password: clave }); error(e);
        const { data, error: e2 } = await sb.rpc("es_vendedor"); error(e2);
        if (!data) { await sb.auth.signOut(); throw new Error("Este correo no está autorizado como vendedor (revisa la tabla vendedores)."); }
      },
      async salir() { await sb.auth.signOut(); },
      async sesion() {
        const { data } = await sb.auth.getSession();
        return data.session ? { email: data.session.user.email } : null;
      },
      async pedidos() {
        const { data, error: e } = await sb.from("pedidos").select("*").order("id", { ascending: false }).limit(500);
        error(e); return data;
      },
      async actualizarPedido(id, cambios) {
        const { error: e } = await sb.from("pedidos").update(cambios).eq("id", id); error(e);
      },
      async guardarProducto(p) {
        const datos = { nombre: p.nombre, descripcion: p.descripcion, precio: p.precio,
          categoria: p.categoria, imagen_url: p.imagen_url, visible: p.visible, orden: p.orden,
          disponible: p.disponible !== false, existencias: p.existencias == null ? null : p.existencias };
        const r = p.id ? await sb.from("productos").update(datos).eq("id", p.id)
                       : await sb.from("productos").insert(datos);
        error(r.error);
      },
      async eliminarProducto(id) {
        const { error: e } = await sb.from("productos").delete().eq("id", id); error(e);
      },
      async subirImagen(archivo) {
        const ext = (archivo.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const ruta = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
        const { error: e } = await sb.storage.from("productos").upload(ruta, archivo, { cacheControl: "3600" });
        error(e);
        return sb.storage.from("productos").getPublicUrl(ruta).data.publicUrl;
      },
      escucharPedidos(cb) {
        sb.channel("pedidos-panel")
          .on("postgres_changes", { event: "INSERT", schema: "public", table: "pedidos" }, (m) => cb(m.new))
          .subscribe();
      }
    };
  }

  /* ---------- MODO DEMOSTRACIÓN (localStorage) ---------- */
  function crearDemo() {
    const CLAVE = "tienda_demo_v1";
    const EJEMPLO = [
      ["Torta de chocolate (1 lb)", "Bizcocho húmedo de chocolate con ganache. Para 8 a 10 porciones.", 48000, "Tortas"],
      ["Torta de zanahoria (1 lb)", "Con nueces y crema de queso. Para 8 a 10 porciones.", 45000, "Tortas"],
      ["Cheesecake de frutos rojos", "Base de galleta, queso crema y salsa de frutos rojos.", 52000, "Tortas"],
      ["Caja de 6 cupcakes", "Sabores surtidos: vainilla, chocolate y red velvet.", 30000, "Postres"],
      ["Brownies x 9", "Brownies de chocolate con nueces, en caja de regalo.", 27000, "Postres"],
      ["Galletas artesanales x 12", "Galletas de mantequilla y chips de chocolate.", 18000, "Galletas"],
      ["Alfajores x 6", "Rellenos de arequipe y cubiertos de coco.", 21000, "Galletas"],
      ["Ancheta dulce", "Caja con brownies, galletas, alfajores y tarjeta personalizada.", 75000, "Regalos"]
    ];
    function leer() {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { /* sin almacenamiento */ }
      if (!d) {
        d = { sigProducto: EJEMPLO.length + 1, sigPedido: 1001, pedidos: [],
          productos: EJEMPLO.map((x, i) => ({ id: i + 1, nombre: x[0], descripcion: x[1], precio: x[2],
            categoria: x[3], imagen_url: "", visible: true, orden: i + 1,
            // Ejemplos: el cheesecake tiene 3 unidades y los alfajores están agotados
            disponible: i !== 6, existencias: i === 2 ? 3 : null })) };
      }
      return d;
    }
    function guardar(d) {
      try { localStorage.setItem(CLAVE, JSON.stringify(d)); }
      catch (e) { throw new Error("El navegador no dejó guardar (¿la foto es muy pesada?)."); }
    }
    const pausa = () => new Promise((r) => setTimeout(r, 150));
    const orden = (a, b) => a.orden - b.orden || a.id - b.id;

    return {
      modo: "demo",
      async productos(todos) {
        await pausa();
        return leer().productos.filter((p) => todos || p.visible).sort(orden);
      },
      async crearPedido(p) {
        await pausa();
        if (![p.nombre, p.telefono, p.direccion, p.metodo].every((x) => String(x || "").trim()))
          throw new Error("Faltan datos obligatorios");
        const d = leer();
        let total = 0;
        const items = p.items.map((i) => {
          const prod = d.productos.find((x) => x.id === i.id && x.visible);
          if (!prod || util.agotado(prod)) throw new Error("Un producto ya no está disponible");
          if (prod.existencias != null && prod.existencias < i.cantidad)
            throw new Error("Solo quedan " + prod.existencias + " de \"" + prod.nombre + "\"");
          if (prod.existencias != null) prod.existencias -= i.cantidad;
          total += prod.precio * i.cantidad;
          return { id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: i.cantidad };
        });
        const pedido = { id: d.sigPedido++, creado_en: new Date().toISOString(),
          cliente_nombre: p.nombre.trim(), cliente_telefono: p.telefono.trim(),
          cliente_direccion: p.direccion.trim(), cliente_ciudad: (p.ciudad || "").trim(),
          notas: (p.notas || "").trim(), metodo_pago: p.metodo, items, total,
          estado: "nuevo", pagado: false };
        d.pedidos.unshift(pedido);
        guardar(d);
        return { id: pedido.id, total, items };
      },
      async entrar(email, clave) {
        await pausa();
        if (email.trim().toLowerCase() !== "demo@tienda.com" || clave !== "demo1234")
          throw new Error("En modo demostración usa demo@tienda.com y demo1234.");
        sessionStorage.setItem("tienda_demo_sesion", "1");
      },
      async salir() { sessionStorage.removeItem("tienda_demo_sesion"); },
      async sesion() {
        return sessionStorage.getItem("tienda_demo_sesion") ? { email: "demo@tienda.com" } : null;
      },
      async pedidos() { await pausa(); return leer().pedidos; },
      async actualizarPedido(id, cambios) {
        const d = leer();
        const p = d.pedidos.find((x) => x.id === id);
        if (!p) return;
        // Igual que en Supabase: cancelar devuelve las unidades al inventario
        const signo = cambios.estado === "cancelado" && p.estado !== "cancelado" ? 1
          : cambios.estado && cambios.estado !== "cancelado" && p.estado === "cancelado" ? -1 : 0;
        if (signo) p.items.forEach((i) => {
          const prod = d.productos.find((x) => x.id === i.id);
          if (prod && prod.existencias != null) prod.existencias = Math.max(0, prod.existencias + signo * i.cantidad);
        });
        Object.assign(p, cambios);
        guardar(d);
      },
      async guardarProducto(p) {
        const d = leer();
        if (p.id) Object.assign(d.productos.find((x) => x.id === p.id), p);
        else d.productos.push(Object.assign({}, p, { id: d.sigProducto++ }));
        guardar(d);
      },
      async eliminarProducto(id) {
        const d = leer();
        d.productos = d.productos.filter((x) => x.id !== id);
        guardar(d);
      },
      // En demo la foto se achica y se guarda dentro del navegador
      subirImagen(archivo) {
        return new Promise((ok, mal) => {
          const img = new Image();
          img.onload = () => {
            const max = 600, k = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement("canvas");
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(img.src);
            ok(c.toDataURL("image/jpeg", 0.75));
          };
          img.onerror = () => mal(new Error("No se pudo leer la imagen."));
          img.src = URL.createObjectURL(archivo);
        });
      },
      // Avisa cuando otra pestaña (la tienda) crea un pedido
      escucharPedidos(cb) {
        window.addEventListener("storage", (e) => {
          if (e.key !== CLAVE || !e.newValue) return;
          try {
            const antes = JSON.parse(e.oldValue || "{}").pedidos || [];
            const ahora = JSON.parse(e.newValue).pedidos || [];
            const ids = new Set(antes.map((x) => x.id));
            ahora.filter((x) => !ids.has(x.id)).reverse().forEach(cb);
          } catch (err) { /* ignorar */ }
        });
      }
    };
  }

  // Si hay claves pero la librería de Supabase no cargó, NO se cae al modo demo
  // (los pedidos se perderían): se muestra un error claro.
  function crearSinConexion() {
    const falla = async () => { throw new Error("No se pudo conectar con la base de datos. Revisa tu internet y recarga la página."); };
    return { modo: "supabase", productos: falla, crearPedido: falla, entrar: falla, salir: falla,
      sesion: async () => null, pedidos: falla, actualizarPedido: falla, guardarProducto: falla,
      eliminarProducto: falla, subirImagen: falla, escucharPedidos() {} };
  }
  const base = !usarSupabase ? crearDemo() : (window.supabase ? crearSupabase() : crearSinConexion());
  window.DATOS = Object.assign(base, { util, ESTADOS, config: C });
})();
