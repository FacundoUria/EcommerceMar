import { useCallback, useRef } from 'react';

/**
 * Barra fija de abajo (mobile) que tapa el final de la página, como el resumen de /rutina: publica su alto en
 * `--alto-barra-fija` (en <html>) y el footer lo suma a su espacio de abajo → la última línea (copyright y firma)
 * queda a la vista, también cuando la barra crece ("¡Tu rutina está lista!"). Oculta (md:hidden) mide 0.
 * Callback ref: anda aunque la barra se monte después del skeleton y limpia la variable al desmontarse.
 */
export function useAltoBarraFija() {
  const observador = useRef(null);
  return useCallback((el) => {
    observador.current?.disconnect();
    observador.current = null;
    const raiz = document.documentElement.style;
    if (!el) {
      raiz.removeProperty('--alto-barra-fija');
      return;
    }
    observador.current = new ResizeObserver(() => raiz.setProperty('--alto-barra-fija', `${el.offsetHeight}px`));
    observador.current.observe(el);
  }, []);
}
