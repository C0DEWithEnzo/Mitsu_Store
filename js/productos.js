// ===== Datos del negocio: cambiá estos datos =====
const WHATSAPP_NUMERO = "5493425910333"; // Tu número con código de país, sin + ni espacios
const NOMBRE_TIENDA = "MITSU";
const REFRAN = "Mejora continua en cada detalle."; // La frase debajo del saludo
const VIDEO_FONDO = ""; // Opcional: "fondo.mp4" para usar un video en vez de las ondas
const INSTAGRAM_URL = "https://instagram.com/mitsu.store"; // Ej.: https://instagram.com/tu_usuario
const STOCK_API_URL = "https://script.google.com/macros/s/AKfycbyD_042JBCO6pKK34Sn8l6MF544YQAj1AJftyYdsIaSeqN7GuRGhqFh0ecf5LlVe0Yjcg/exec"; // Opcional: pegá acá la URL /exec de tu Web App de Google Apps Script

// Con "oculto: true" un producto queda guardado pero no se muestra.
// Usá estadoStock ("ok", "mid", "low" o "out") para no exponer cantidades exactas en el código.
const PRODUCTOS = [
  {
    id: "airpods-pro-gen-2",
    nombre: "AirPods Pro Gen 2",
    precio: 30000,
    categoria: "Audio",
    estadoStock: "ok",
    resumen: "Comodidad para escuchar lo que te gusta.",
    descripcion:
      "Hay canciones que se disfrutan distinto cuando suenan como a vos te gusta: los AirPods Pro Gen 2 se conectan automáticamente por Bluetooth, se guardan en un estuche con carga inalámbrica y también por cable, y traen almohadillas intercambiables para un calce cómodo. Su formato compacto los vuelve fáciles de llevar a todos lados.",
    detalles: [
      "Control táctil, simple y directo",
      "Revisado antes de la entrega",
      "Garantía de funcionamiento",
      "Batería pensada para el uso diario"
    ],
    modelo3d: "assets/modelos/airpods_pro.glb",
    imagen: "assets/img/airpods_pro.webp", // Imagen sin fondo
    galeria: [
      "assets/img/airpods_pro_caja.webp",
      "assets/img/airpods_pro_contenido.webp"
    ] // Fotos reales que se muestran en la ficha
  },

  // Plantillas para tus próximos productos: completá los datos y borrá "oculto".
  {
    oculto: true,
    id: "producto-2",
    nombre: "Nombre del producto",
    precio: 0,
    categoria: "Accesorios",
    estadoStock: "mid",
    resumen: "Una línea corta.",
    descripcion: "Descripción completa.",
    detalles: ["Característica 1", "Característica 2"],
    modelo3d: "",
    imagen: "",
    galeria: []
  }
];

const ESTADOS_STOCK = {
  ok: { texto: "Hay stock", clase: "stock-ok", disponible: true },
  mid: { texto: "Stock moderado", clase: "stock-mid", disponible: true },
  low: { texto: "Quedan pocos", clase: "stock-low", disponible: true },
  out: { texto: "Sin stock", clase: "stock-out", disponible: false }
};

function formatearPrecio(valor) {
  const numero = typeof valor === "number" ? valor : Number(String(valor).replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(numero)) return String(valor);
  return "$" + numero.toLocaleString("es-AR", { maximumFractionDigits: 0 });
}

function obtenerEstadoStock(valor) {
  if (valor === "loading") {
    return { texto: "Consultando…", clase: "stock-cargando", disponible: true };
  }
  if (typeof valor === "string") {
    const clave = valor.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ESTADOS_STOCK, clave)) {
      return ESTADOS_STOCK[clave];
    }
  }
  const cantidad = Number(valor);
  if (Number.isFinite(cantidad)) {
    if (cantidad <= 0) return ESTADOS_STOCK.out;
    if (cantidad <= 3) return ESTADOS_STOCK.low;
    if (cantidad <= 10) return ESTADOS_STOCK.mid;
    return ESTADOS_STOCK.ok;
  }
  return ESTADOS_STOCK.out;
}
