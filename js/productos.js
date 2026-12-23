// ===== Datos del negocio: cambiá estos datos =====
const WHATSAPP_NUMERO = "5493425910333"; // Tu número con código de país, sin + ni espacios
const NOMBRE_TIENDA = "MITSU";
const REFRAN = "Mejora continua en cada detalle."; // La frase debajo del saludo
const VIDEO_FONDO = ""; // Opcional: "fondo.mp4" para usar un video en vez de las ondas
const INSTAGRAM_URL = "https://instagram.com/mitsu.store"; // Ej.: https://instagram.com/tu_usuario

// Con "oculto: true" un producto queda guardado pero no se muestra.
const PRODUCTOS = [
  {
    id: "airpods-pro-gen-2",
    nombre: "AirPods Pro Gen 2",
    precio: "$30.000",
    categoria: "Audio",
    stock: 15,
    resumen: "Cancelación de ruido, modo ambiente y estuche de carga.",
    descripcion:
      "Auriculares inalámbricos con cancelación activa de ruido y modo ambiente, en un estuche compacto. Para el colectivo, para estudiar o para entrenar.",
    detalles: [
      "Estuche de carga inalámbrica",
      "Almohadillas intercambiables",
      "Conexión automática por Bluetooth",
      "Garantía de funcionamiento"
    ],
    modelo3d: "assets/modelos/airpods_pro.glb",
    imagen: "assets/img/airpods_pro.webp" // Imagen sin fondo
  },

  // Plantillas para tus próximos productos: completá los datos y borrá "oculto".
  {
    oculto: true,
    id: "producto-2",
    nombre: "Nombre del producto",
    precio: "$0",
    categoria: "Accesorios",
    stock: 6,
    resumen: "Una línea corta.",
    descripcion: "Descripción completa.",
    detalles: ["Característica 1", "Característica 2"],
    modelo3d: "",
    imagen: ""
  }
];

function obtenerEstadoStock(cantidad) {
  if (cantidad <= 0) {
    return { texto: "Sin stock", clase: "stock-out", disponible: false };
  }
  if (cantidad <= 3) {
    return { texto: "Quedan pocos", clase: "stock-low", disponible: true };
  }
  if (cantidad <= 10) {
    return { texto: "Stock moderado", clase: "stock-mid", disponible: true };
  }
  return { texto: "Hay stock", clase: "stock-ok", disponible: true };
}
