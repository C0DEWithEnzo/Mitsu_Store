// Capa de fondo. En la página del producto, styles.css le dibuja las ramas de cerezo.
// Si cargás un VIDEO_FONDO en productos.js, se muestra ese video.
(() => {
  const caja = document.createElement("div");
  caja.className = "fondo";
  caja.setAttribute("aria-hidden", "true");
  if (VIDEO_FONDO) {
    const video = document.createElement("video");
    Object.assign(video, { src: VIDEO_FONDO, autoplay: true, muted: true, loop: true, playsInline: true });
    caja.append(video);
  }
  document.body.prepend(caja);
})();
