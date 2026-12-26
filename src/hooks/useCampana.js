import { useEffect, useState } from 'react';
import { CAMPANA } from '../config/promo.js';
import { DECORACION_NAVIDAD, EDICION_NAVIDAD, NAVIDAD } from '../config/navidad.js';
import { VERANO } from '../config/verano.js';
import { ahoraPromo, proximoCambio, vigente } from '../lib/promo.js';

/** true mientras `rango` ({ desde, hasta }) está vigente. Se prende y se apaga sola, aunque la página quede abierta. */
function useVigente(rango) {
  const ahora = () => vigente(rango.desde, rango.hasta);
  const [activa, setActiva] = useState(ahora);
  useEffect(() => {
    const t = ahoraPromo();
    const prox = proximoCambio([rango], t);
    // setTimeout no aguanta esperas tan largas: más de 20 días, se resuelve al volver a abrir
    if (prox === null || prox - t > 20 * 86400000) return undefined;
    const id = setTimeout(() => setActiva(vigente(rango.desde, rango.hasta)), prox - t + 50);
    return () => clearTimeout(id);
  }, [activa, rango]);
  return activa;
}

/** true mientras dura la campaña (Black Friday). */
export const useCampanaActiva = () => useVigente(CAMPANA);

/** true mientras dura el Especial de Navidad (los vouchers de regalo). */
export const useNavidadActiva = () => useVigente(NAVIDAD);

/** true mientras puede estar el «Especial Fiestas» del inicio (cada bloque además respeta sus fechas). */
export const useEdicionNavidad = () => useVigente(EDICION_NAVIDAD);

/** true mientras se ven los «Descuentos de verano» (servicios): 26/12/2026 al 31/1/2027. */
export const useVeranoActivo = () => useVigente(VERANO);

/** true antes de enero: la barra de anuncio dice «reservá para enero» (VERANO.previa). */
export const useVeranoPrevia = () => useVigente(VERANO.previa);

/** true en diciembre: guirnalda bajo el header y logo con gorro (config/navidad.js → DECORACION_NAVIDAD). */
export const useDecoracionNavidad = () => useVigente(DECORACION_NAVIDAD);
// (Las Promos de fin de año de productos no van acá: sus fechas salen de Supabase, usePromosNavidad de useCatalog.js)
