// Funciones que usan las dos páginas. No hace falta tocar este archivo.
const VISIBLES = PRODUCTOS.filter((p) => !p.oculto);

function linkWhatsApp(mensaje) {
  return `https://wa.me/${WHATSAPP_NUMERO}` + (mensaje ? `?text=${encodeURIComponent(mensaje)}` : "");
}

function botonConsulta(p) {
  const hay = obtenerEstadoStock(p.stock).disponible;
  const mensaje = hay
    ? `Hola! Me interesa "${p.nombre}" (${p.precio}). ¿Tenés stock?`
    : `Hola! ¿Me avisás cuando vuelva a entrar "${p.nombre}"?`;
  return `<a class="boton" href="${linkWhatsApp(mensaje)}" target="_blank" rel="noopener">
    ${hay ? "Consultar por WhatsApp" : "Avisame cuando vuelva"}</a>`;
}

function etiquetaStock(p) {
  const estado = obtenerEstadoStock(p.stock);
  return `<span class="stock ${estado.clase}">${estado.texto}</span>`;
}

document.getElementById("anio").textContent = new Date().getFullYear();
document.querySelectorAll("[data-whatsapp]").forEach((a) => (a.href = linkWhatsApp()));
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
  setTimeout(() => (location.href = link.href), 550);
});
// Si volvés con la flecha "atrás" del navegador, la cortina no queda tapando
addEventListener("pageshow", (e) => e.persisted && cortina.classList.remove("cerrando"));
