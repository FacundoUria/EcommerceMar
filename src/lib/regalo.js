// Regalo con la compra (config/regalo.js): si el pedido llega al monto mínimo y los textos. Funciones puras.
import { REGALO } from '../config/regalo.js';
import { ahoraPromo, vigente } from './promo.js';
import { formatPrecio } from './format.js';

/**
 * Regalo vigente a la hora `t`, o null. `filas`: las de la tabla `regalos` (null = la base todavía no tiene la
 * tabla → lo de config/regalo.js). Apagado por Mar («agotado»), fuera de fecha o sin la fila: null.
 */
export function regaloDe(filas, t = ahoraPromo()) {
  const fila = Array.isArray(filas) ? filas.find((f) => f.id === REGALO.id) : REGALO.porDefecto;
  if (!fila?.activo || !(fila.minimo > 0) || !vigente(fila.desde, fila.hasta, t)) return null;
  return { id: REGALO.id, nombre: REGALO.nombre, detalle: REGALO.detalle, imagen: REGALO.foto, minimo: fila.minimo, hasta: fila.hasta };
}

/** Fechas del regalo (para prenderlo y apagarlo solo, a la hora justa), o null. */
export function rangoRegalo(filas) {
  const fila = Array.isArray(filas) ? filas.find((f) => f.id === REGALO.id) : REGALO.porDefecto;
  return fila?.activo ? { desde: fila.desde, hasta: fila.hasta } : null;
}

/**
 * Con el subtotal de los productos (sin envío): { gana, faltan, progreso (0–1) }, o null si no hay regalo. Sin
 * productos (el regalo pedido solo): falta todo el mínimo.
 */
export function estadoRegalo(regalo, subtotal) {
  if (!regalo) return null;
  const suma = Math.max(0, subtotal || 0);
  const faltan = Math.max(0, regalo.minimo - suma);
  return { gana: faltan === 0, faltan, progreso: Math.min(1, suma / regalo.minimo) };
}

/**
 * ¿El regalo está en el carrito? `elegido`: 'si' (lo pidió con «Lo quiero» o se agregó solo), 'no' (lo sacó) o
 * null (nunca lo tocó: entra solo al llegar al mínimo).
 */
export const regaloEnCarrito = (elegido, gana) => elegido === 'si' || (elegido == null && gana);

/** "$50.000" (como lo escribe Mar en los mensajes). */
const precioTexto = (n) => `$${new Intl.NumberFormat('es-AR').format(n)}`;

/** Reemplaza {minimo} y {faltan} (con el formato de precios del sitio, o el de los mensajes: `formato`). */
export const textoRegalo = (plantilla, { minimo, faltan = 0 }, formato = formatPrecio) =>
  plantilla.replaceAll('{minimo}', formato(minimo)).replaceAll('{faltan}', formato(faltan));

/** Renglón del pedido de WhatsApp: "🎁 Regalo: Óleo Bifásico edición especial (compra +$50.000)". */
export const lineaPedidoRegalo = (regalo) => textoRegalo(REGALO.pedido, regalo, precioTexto);
