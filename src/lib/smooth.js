// Scroll nativo (sin Lenis). Lenis con lerp 0.1 tardaba ~540 ms en llegar al destino de una muesca de
// la rueda y con touchpad iba 20–30 px atrasado todo el tiempo ("input lag"). El scroll suave queda solo
// para anclas y scroll por código (scroll-behavior: smooth en html).

/** Ir a una posición (inmediato: sin animación, ej. al cambiar de página). */
export function scrollA(y, { inmediato = false } = {}) {
  window.scrollTo({ top: y, behavior: inmediato ? 'instant' : 'smooth' });
}

/**
 * Ir a un elemento, dejando arriba su scroll-margin-top (en CSS, p. ej. `scroll-mt-16`: el header fijo y la
 * guirnalda no tapan su título).
 */
export function scrollAElemento(el, opciones) {
  if (!el) return;
  const margen = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  scrollA(el.getBoundingClientRect().top + window.scrollY - margen, opciones);
}
