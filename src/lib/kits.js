// Lo que trae un kit (renglones de «Qué trae») con el producto de la tienda de cada renglón (config/kits.js) y
// el «Valor por separado». Funciones puras: reciben el kit y los productos visibles del catálogo.
import { CONTENIDO_KITS } from '../config/kits.js';
import { precioDe } from './precios.js';

const normalizar = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Renglones del kit: [{ texto, producto, variante }]. `producto` (visible en la tienda) y `variante` son null si
 * el renglón no está en config/kits.js, si el producto está oculto o si su variante ya no existe.
 */
export function contenidoDe(kit, productos = []) {
  const refs = new Map(Object.entries(CONTENIDO_KITS[kit.id] ?? {}).map(([texto, ref]) => [normalizar(texto), ref]));
  return (kit.incluye ?? []).map((texto) => {
    const ref = refs.get(normalizar(texto));
    const producto = ref ? productos.find((p) => p.id === ref.id) : null;
    const variante = producto && ref.variante ? (producto.variantes.find((v) => v.nombre === ref.variante) ?? null) : null;
    if (!producto || (ref.variante && !variante)) return { texto, producto: null, variante: null };
    return { texto, producto, variante };
  });
}

/**
 * Suma de los precios de hoy de lo que trae el kit, o null: si algún renglón no es un producto con precio (nunca
 * una suma incompleta) o si no da más que el precio del kit.
 */
export function valorPorSeparado(kit, productos) {
  const contenido = contenidoDe(kit, productos);
  if (!contenido.length || contenido.some((x) => !x.producto)) return null;
  const precios = contenido.map((x) => precioDe(x.producto, x.variante));
  if (precios.some((p) => p == null)) return null;
  const total = precios.reduce((a, b) => a + b, 0);
  return total > kit.precio ? total : null;
}

/** Link a la ficha del producto de un renglón, con su variante elegida (?v=). */
export const urlRenglon = ({ producto, variante }) => `/producto/${producto.id}${variante ? `?v=${encodeURIComponent(variante.nombre)}` : ''}`;
