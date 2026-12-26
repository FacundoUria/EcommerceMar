import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { scrollAElemento } from '../lib/smooth.js';

/**
 * Con una de estas anclas en la URL (un link compartido, p. ej. /#navidad), va hasta ahí cuando la sección ya está:
 * llega en un chunk aparte, después de que el navegador buscó el ancla. `anclas`: 'navidad vouchers' (separadas por
 * espacio, sin #).
 */
export function useIrAlAncla(anclas) {
  const { hash } = useLocation();
  useEffect(() => {
    const id = hash.slice(1);
    if (!id || !anclas.split(' ').includes(id)) return undefined;
    const cuadro = requestAnimationFrame(() => scrollAElemento(document.getElementById(id), { inmediato: true }));
    return () => cancelAnimationFrame(cuadro);
  }, [hash, anclas]);
}
