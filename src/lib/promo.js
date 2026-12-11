// Hora de las promos y si una promo está vigente. Todo en el navegador: la promo se prende y se apaga sola.
// Vista previa: `?promo=preview` en cualquier URL simula estar adentro del Black Friday,
// `?promo=navidad-preview`, adentro del Especial de Navidad (vouchers y decoración navideña: el primer día con los
// dos y sin el Black Friday) y `?promo=2026-12-15` (una fecha AAAA-MM-DD), ese día; siempre al mediodía (hora
// argentina). Queda en la pestaña hasta cerrarla o abrir `?promo=off` (vuelve a la fecha de hoy). No hay link a
// esto en ningún lado.
import { CAMPANA } from '../config/promo.js';
import { DECORACION_NAVIDAD, NAVIDAD } from '../config/navidad.js';

const CLAVE = 'dh-promo-preview';
const MEDIODIA = 12 * 3600 * 1000;
// valor de ?promo= → desde cuándo simula (ms)
const PREVIEWS = {
  preview: Date.parse(CAMPANA.desde),
  'navidad-preview': Math.max(Date.parse(NAVIDAD.desde), Date.parse(DECORACION_NAVIDAD.desde), Date.parse(CAMPANA.hasta) + 1000),
};
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
/** Inicio (ms) de lo que simula un valor de ?promo=, o NaN si no es una vista previa. */
const inicioDe = (p) => (p in PREVIEWS ? PREVIEWS[p] : FECHA.test(p ?? '') ? Date.parse(`${p}T00:00:00-03:00`) : NaN);
let preview; // undefined = sin leer todavía; null = sin vista previa; si no, el valor de ?promo= guardado

function enPreview() {
  if (preview !== undefined) return preview;
  preview = null;
  if (typeof window === 'undefined') return preview;
  const p = new URLSearchParams(window.location.search).get('promo');
  try {
    if (Number.isFinite(inicioDe(p))) sessionStorage.setItem(CLAVE, p);
    if (p === 'off') sessionStorage.removeItem(CLAVE);
    const guardada = sessionStorage.getItem(CLAVE);
    preview = guardada === '1' ? 'preview' : Number.isFinite(inicioDe(guardada)) ? guardada : null; // '1': como se guardaba antes
  } catch {
    preview = Number.isFinite(inicioDe(p)) ? p : null;
  }
  return preview;
}

/** Hora para las promos (ms). En vista previa: el primer día de esa promo (o la fecha pedida) al mediodía. */
export const ahoraPromo = () => {
  const p = enPreview();
  return p ? inicioDe(p) + MEDIODIA : Date.now();
};

const ms = (f) => (f ? Date.parse(f) : NaN);

/**
 * ¿Está vigente entre `desde` y `hasta` (ISO)? Sin `desde`, no. Sin `hasta`: desde `desde` y sin último día
 * (dura hasta que Mar la saca, p. ej. el precio de lanzamiento del Calendario de Adviento).
 */
export function vigente(desde, hasta, t = ahoraPromo()) {
  const d = ms(desde);
  const h = hasta ? ms(hasta) : Infinity;
  return Number.isFinite(d) && !Number.isNaN(h) && t >= d && t <= h;
}

/** ¿Está en curso la campaña de toda la tienda (barra de anuncio, forma de pago, pedido)? */
export const campanaActiva = (t = ahoraPromo()) => vigente(CAMPANA.desde, CAMPANA.hasta, t);

/** ¿Está en curso el Especial de Navidad (los vouchers: inicio, /servicios y barra de anuncio)? Convive con otras promos. */
export const navidadActiva = (t = ahoraPromo()) => vigente(NAVIDAD.desde, NAVIDAD.hasta, t);

/**
 * Promo de un grupo de productos (filas de Supabase, solo las activas; `ids` de config, p. ej. las Promos
 * navideñas): { desde, hasta, activa } con el rango MÁS AMPLIO de sus fechas (el primer día de todas y el último;
 * hasta null = alguna sin último día), o null si ninguna tiene fechas. Así las fechas salen de un solo lugar: lo
 * que Mar pone en /admin → cada producto → «Promoción». `activa`: dentro del rango y con alguna de esas promos
 * vigente (en un hueco entre dos, no).
 */
export function rangoDePromos(filas, ids, t = ahoraPromo()) {
  const conFecha = filas.filter((f) => ids.includes(f.id) && Number.isFinite(ms(f.promo_desde)));
  if (!conFecha.length) return null;
  const desde = conFecha.map((f) => f.promo_desde).reduce((a, b) => (ms(b) < ms(a) ? b : a));
  const hasta = conFecha.some((f) => !f.promo_hasta) ? null : conFecha.map((f) => f.promo_hasta).reduce((a, b) => (ms(b) > ms(a) ? b : a));
  const activa = vigente(desde, hasta, t) && conFecha.some((f) => vigente(f.promo_desde, f.promo_hasta, t));
  return { desde, hasta, activa };
}

/** Próximo momento (ms) en que empieza o termina alguna de estas promos ([{ desde, hasta }], null se saltea), o null. */
export function proximoCambio(rangos, t = ahoraPromo()) {
  let prox = null;
  for (const { desde, hasta } of rangos.filter(Boolean)) {
    for (const f of [ms(desde), ms(hasta) + 1000]) if (Number.isFinite(f) && f > t && (prox === null || f < prox)) prox = f;
  }
  return prox;
}

/** "Termina hoy" / "Termina mañana" / "Termina en 3 días" (días de calendario de Argentina). Sin fin: null. */
export function terminaEn(hasta, t = ahoraPromo()) {
  if (!hasta) return null;
  const dia = (x) => Math.floor((x - 3 * 3600 * 1000) / 86400000); // día en hora argentina (-03:00)
  const n = dia(ms(hasta)) - dia(t);
  if (n <= 0) return 'Termina hoy';
  if (n === 1) return 'Termina mañana';
  return `Termina en ${n} días`;
}
