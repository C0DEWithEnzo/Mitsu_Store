// Funciones que usan las dos páginas. No hace falta tocar este archivo.
const VISIBLES = PRODUCTOS.filter((p) => !p.oculto);

function linkWhatsApp(mensaje) {
  return `https://wa.me/${WHATSAPP_NUMERO}` + (mensaje ? `?text=${encodeURIComponent(mensaje)}` : "");
}

function valorStockLocal(p) {
  return p.estadoStock !== undefined ? p.estadoStock : p.stock;
}

function datosConsulta(p, disponible) {
  const mensaje = disponible
    ? `¡Hola! Vengo desde la web. Me interesa "${p.nombre}" (${formatearPrecio(p.precio)}). ¿Tenés stock?`
    : `¡Hola! Vengo desde la web. ¿Me avisás cuando "${p.nombre}" vuelva a estar disponible?`;
  return {
    href: linkWhatsApp(mensaje),
    texto: disponible ? "Consultar por WhatsApp" : "Avisame cuando vuelva"
  };
}

function botonConsulta(p) {
  const { href, texto } = datosConsulta(p, obtenerEstadoStock(valorStockLocal(p)).disponible);
  return `<a class="boton" data-consulta-id="${p.id}" href="${href}" target="_blank" rel="noopener">${texto}</a>`;
}

function etiquetaStock(p) {
  const estado = obtenerEstadoStock(valorStockLocal(p));
  return `<span class="stock ${estado.clase}" data-stock-id="${p.id}">${estado.texto}</span>`;
}

// Acepta los estados ("ok", "mid", "low", "out") o una cantidad numérica del Sheet.
function normalizarStockRemoto(remoto) {
  if (typeof remoto === "string") {
    const clave = remoto.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ESTADOS_STOCK, clave)) return clave;
    if (clave !== "" && Number.isFinite(Number(clave))) return Number(clave);
  }
  if (typeof remoto === "number" && Number.isFinite(remoto)) return remoto;
  return null;
}

// Si el stock local quedó en "loading" y la red falla, no dejamos "Consultando…" para siempre.
function valorStockRespaldo(p) {
  const local = valorStockLocal(p);
  return local === "loading" ? "out" : local;
}

function valorStockDe(p, mapaRemoto) {
  if (!mapaRemoto || !Object.prototype.hasOwnProperty.call(mapaRemoto, p.id)) {
    return valorStockRespaldo(p);
  }
  const remoto = normalizarStockRemoto(mapaRemoto[p.id]);
  return remoto === null ? valorStockRespaldo(p) : remoto;
}

// Solo aceptamos objetos planos con al menos un producto visible y un valor de stock reconocible.
function esMapaStockValido(datos) {
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) return false;
  const proto = Object.getPrototypeOf(datos);
  if (proto !== Object.prototype && proto !== null) return false;
  return VISIBLES.some(
    (p) => Object.prototype.hasOwnProperty.call(datos, p.id) && normalizarStockRemoto(datos[p.id]) !== null
  );
}

function aplicarStockEnPagina(mapaRemoto) {
  const porId = new Map(VISIBLES.map((p) => [p.id, p]));

  document.querySelectorAll("[data-stock-id]").forEach((el) => {
    const p = porId.get(el.dataset.stockId);
    if (!p) return;
    const estado = obtenerEstadoStock(valorStockDe(p, mapaRemoto));
    el.className = `stock ${estado.clase}`;
    el.textContent = estado.texto;
  });

  document.querySelectorAll("[data-consulta-id]").forEach((el) => {
    const p = porId.get(el.dataset.consultaId);
    if (!p) return;
    const estado = obtenerEstadoStock(valorStockDe(p, mapaRemoto));
    const { href, texto } = datosConsulta(p, estado.disponible);
    el.setAttribute("href", href);
    el.textContent = texto;

    const ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) {
      try {
        const json = JSON.parse(ld.textContent);
        if (json && json.offers) {
          json.offers.availability = `https://schema.org/${estado.disponible ? "InStock" : "OutOfStock"}`;
          ld.textContent = JSON.stringify(json);
        }
      } catch {}
    }
  });
}

// El stock local se muestra al instante; el remoto se aplica en segundo plano.
// Se cachea unos minutos para no repetir el pedido al navegar entre páginas.
const STOCK_CACHE_KEY = "mitsu-stock-v1";
const STOCK_CACHE_MS = 2 * 60 * 1000;

function leerStockCache() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(STOCK_CACHE_KEY) || "null");
    if (
      guardado &&
      Date.now() - guardado.ts < STOCK_CACHE_MS &&
      esMapaStockValido(guardado.datos)
    ) {
      return guardado.datos;
    }
  } catch {}
  return null;
}

function guardarStockCache(datos) {
  try {
    sessionStorage.setItem(STOCK_CACHE_KEY, JSON.stringify({ ts: Date.now(), datos }));
  } catch {}
}

if (STOCK_API_URL) {
  const cacheado = leerStockCache();
  if (cacheado) {
    const aplicar = () => aplicarStockEnPagina(cacheado);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", aplicar, { once: true });
    } else {
      aplicar();
    }
  } else {
    const controlador = new AbortController();
    const corte = setTimeout(() => controlador.abort(), 6000);
    const sep = STOCK_API_URL.includes("?") ? "&" : "?";

    const pedido = fetch(`${STOCK_API_URL}${sep}t=${Date.now()}`, { signal: controlador.signal })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .finally(() => clearTimeout(corte));

    const domListo =
      document.readyState === "loading"
        ? new Promise((res) => document.addEventListener("DOMContentLoaded", res, { once: true }))
        : Promise.resolve();

    Promise.all([pedido, domListo])
      .then(([datos]) => {
        const valido = esMapaStockValido(datos) ? datos : null;
        if (valido) guardarStockCache(valido);
        aplicarStockEnPagina(valido);
      })
      .catch(() => aplicarStockEnPagina(null));
  }
}

// Botón "Compartir" del producto: usa el menú nativo del celular o copia el link.
// Se delega porque la ficha del producto se dibuja después de cargar este archivo.
document.addEventListener("click", async (e) => {
  const boton = e.target.closest("[data-compartir]");
  if (!boton) return;
  const textoOriginal = boton.textContent;
  try {
    if (navigator.share) {
      await navigator.share({ title: document.title, text: document.title, url: location.href });
      return;
    }
    await navigator.clipboard.writeText(location.href);
    boton.textContent = "Enlace copiado";
    setTimeout(() => (boton.textContent = textoOriginal), 1800);
  } catch (error) {
    if (error && error.name === "AbortError") return;
    boton.textContent = "Copiá el enlace de la barra";
    setTimeout(() => (boton.textContent = textoOriginal), 2200);
  }
});

document.getElementById("anio").textContent = new Date().getFullYear();
document.querySelectorAll("[data-whatsapp]").forEach((a) => (a.href = linkWhatsApp(a.dataset.whatsapp || "")));
document.querySelectorAll("[data-instagram]").forEach((a) => (a.href = INSTAGRAM_URL));
document.querySelectorAll("[data-nombre]").forEach((el) => (el.textContent = NOMBRE_TIENDA));

// Menú lateral. En computadora se abre pasando el mouse; en el celular, con el botón de arriba.
const menu = document.getElementById("menu");
const botones = document.querySelectorAll(".menu-flecha, .boton-menu");
function abrirMenu(abierto) {
  menu.classList.toggle("abierto", abierto);
  document.body.classList.toggle("menu-abierto", abierto);
  botones.forEach((b) => {
    b.setAttribute("aria-expanded", abierto);
    b.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });
}
const conMouse = matchMedia("(hover: hover) and (min-width: 861px)");
botones.forEach((b) =>
  b.addEventListener("click", () => abrirMenu(conMouse.matches || !menu.classList.contains("abierto")))
);
menu.addEventListener("mouseenter", () => conMouse.matches && abrirMenu(true));
menu.addEventListener("mouseleave", () => conMouse.matches && abrirMenu(false));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => abrirMenu(false)));
document.querySelector(".velo").addEventListener("click", () => abrirMenu(false));
document.addEventListener("keydown", (e) => e.key === "Escape" && abrirMenu(false));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu, .barra-movil, .velo")) abrirMenu(false);
});

// En el inicio, tocar el nombre de la tienda solo sube
const enInicio = !!document.getElementById("tarjetas");
document.querySelectorAll("a.marca").forEach((a) =>
  a.addEventListener("click", (e) => {
    if (!enInicio) return;
    e.preventDefault();
    abrirMenu(false);
    scrollTo({ top: 0, behavior: "smooth" });
  })
);

// Links internos con ancla: scroll suave sin mostrar el hash en la URL
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const href = link.getAttribute("href");
  if (!href || href === "#") return;
  let id = href.slice(1);
  try { id = decodeURIComponent(id); } catch {}
  const seccion = id && document.getElementById(id);
  if (!seccion) return;
  e.preventDefault();
  abrirMenu(false);
  seccion.scrollIntoView({ behavior: "smooth" });
});

// Si llegamos a la página con un hash, scrolleamos y limpiamos la URL
if (location.hash) {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch {}
  const seccion = id && document.getElementById(id);
  if (seccion) {
    const irAlHash = () => {
      seccion.scrollIntoView({ behavior: "smooth" });
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {}
    };
    // Esperamos a que termine de cargar la página para que las fuentes e imágenes no corran la sección.
    if (document.readyState === "complete") irAlHash();
    else addEventListener("load", irAlHash, { once: true });
  }
}

// Preguntas que se despliegan con animación
document.querySelectorAll(".pregunta button").forEach((boton) =>
  boton.addEventListener("click", () => {
    const abierta = boton.getAttribute("aria-expanded") !== "true";
    boton.setAttribute("aria-expanded", abierta);
    boton.closest(".pregunta").classList.toggle("abierta", abierta);
    document.getElementById(boton.getAttribute("aria-controls")).inert = !abierta;
  })
);

// Animación de paso entre páginas
const cortina = document.getElementById("cortina");
document.addEventListener("click", (e) => {
  // En el producto, el menú y el nombre de la tienda también usan la animación
  const link = e.target.closest(enInicio ? "a.tarjeta" : "a.tarjeta, a.volver, a.marca, .menu nav a");
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  cortina.classList.add("cerrando");
  setTimeout(() => (location.href = link.href), 380);
});
// Si volvés con la flecha "atrás" del navegador, la cortina no queda tapando
addEventListener("pageshow", (e) => e.persisted && cortina.classList.remove("cerrando"));
