// Regalo con la compra en el carrito (drawer y /carrito; config/regalo.js): barra de progreso hasta el monto
// mínimo y, al llegar, la línea del regalo a $ 0 con su foto. No es una línea del carrito: no se puede sacar ni
// cambiar la cantidad, y no cuenta en el total. Con el regalo apagado (Mar, /admin) o fuera de fecha: nada.
import { useEffect, useRef } from 'react';
import { m } from 'motion/react';
import Icon from '../ui/Icon.jsx';
import FotoProducto from '../product/FotoProducto.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useRegalo } from '../../hooks/useCatalog.js';
import { REGALO } from '../../config/regalo.js';
import { estadoRegalo, textoRegalo } from '../../lib/regalo.js';
import { explotarDestellos } from '../../lib/destellos.js';
import { formatPrecio, imgSm } from '../../lib/format.js';

const EASE = [0.22, 1, 0.36, 1];

/** { regalo, gana, faltan, progreso } con el subtotal del carrito (sin envío), o null (sin regalo o vacío). */
export function useEstadoRegalo() {
  const { total } = useCart();
  const { data: regalo } = useRegalo();
  const estado = estadoRegalo(regalo, total);
  return estado && { ...estado, regalo };
}

/** "Te faltan $ X para…" / "¡Ganaste…!" + barra + letra chica. `estado`: el de useEstadoRegalo. */
export function BarraRegalo({ estado, className = '' }) {
  const foto = useRef(null);
  const gana = estado?.gana ?? null;
  const antes = useRef(gana);
  // Al llegar al mínimo (no al abrir el carrito ya con el regalo): destellos desde la foto
  useEffect(() => {
    if (gana && antes.current === false) explotarDestellos(foto.current, '#d3575b');
    antes.current = gana;
  }, [gana]);
  if (!estado) return null;
  const { regalo, faltan, progreso } = estado;
  return (
    <div className={`rounded-3xl border border-dorado/25 bg-arena px-4 py-3 ${className}`}>
      <div className="flex items-center gap-3">
        <span ref={foto} className="relative size-11 shrink-0">
          <span className="block size-full overflow-hidden rounded-full ring-2 ring-crema-card">
            <FotoProducto src={imgSm(regalo.imagen)} sizes="44px" zoom={false} halo={false} compacta cover />
          </span>
          <span
            aria-hidden="true"
            className={`absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full ring-2 ring-arena transition duration-300 ${
              gana ? 'scale-100 bg-verde text-arena' : 'scale-90 bg-dorado text-arena'
            }`}
          >
            <Icon name={gana ? 'check' : 'regalo'} size={11} strokeWidth={2.6} />
          </span>
        </span>
        <p className="text-sm leading-snug font-semibold text-tinta">
          {gana ? REGALO.ganaste : textoRegalo(REGALO.faltan, { minimo: regalo.minimo, faltan })}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Para llevarte el regalo"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progreso * 100)}
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-salvia"
      >
        <span
          className={`block h-full origin-left rounded-full transition-transform duration-700 ease-out ${gana ? 'bg-verde' : 'bg-linear-to-r from-dorado to-verde'}`}
          style={{ transform: `scaleX(${progreso})` }}
        />
      </div>
      <p className="mt-2 text-[11px] leading-snug text-texto-suave">{textoRegalo(REGALO.letraChica, regalo)}</p>
      {/* Lectores de pantalla: solo cuando se gana (no en cada cambio de cantidad) */}
      <span role="status" className="sr-only">
        {gana ? REGALO.ganaste : ''}
      </span>
    </div>
  );
}

/** El regalo como una línea más (a $ 0), al final de la lista. Va dentro del AnimatePresence de las líneas. */
export function LineaRegalo({ regalo, compacta = false }) {
  return (
    <m.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="card flex gap-4 rounded-4xl p-3 ring-1 ring-dorado/30"
    >
      <span className={`shrink-0 overflow-hidden rounded-3xl ${compacta ? 'size-20' : 'size-24 md:size-28'}`}>
        <FotoProducto src={imgSm(regalo.imagen)} alt={regalo.nombre} placeholderTitulo={regalo.nombre} zoom={false} compacta />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="inline-flex items-center gap-1 text-[11px] font-bold tracking-[0.14em] text-dorado uppercase">
          <Icon name="regalo" size={13} strokeWidth={2} /> Regalo
        </p>
        <p className="text-sm leading-snug font-bold text-tinta">{regalo.nombre}</p>
        <p className="text-xs text-texto-suave">{regalo.detalle}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <span className="text-xs font-semibold text-verde">1 de regalo</span>
          <p className="precio text-lg text-tinta">{formatPrecio(0)}</p>
        </div>
      </div>
    </m.li>
  );
}
