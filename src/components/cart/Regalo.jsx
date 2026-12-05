// Regalo con la compra (config/regalo.js) en el carrito, el checkout, la card del inicio y su página /regalo. No es
// una línea del carrito: va 1 a $ 0 y no cuenta en el total. Lo que eligió la clienta está en CartContext
// (`regalo`: 'si' | 'no' | null):
// - Sin pedirlo: barra de progreso hasta el mínimo con «Lo quiero 🎁» (BarraRegalo).
// - Pedido ('si', con «Lo quiero» o porque llegó al mínimo: se agrega solo): su línea (LineaRegalo) con
//   «Pendiente: sumá $ X…» (dorado) o «¡Confirmado!…» (verde). Se puede sacar ('no': ya no entra solo).
// - Mar lo apaga («Agotado») o terminó: VigiaRegalo lo saca del carrito con un aviso y no aparece nada.
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { m } from 'motion/react';
import Icon from '../ui/Icon.jsx';
import Roll from '../ui/Roll.jsx';
import FotoProducto from '../product/FotoProducto.jsx';
import { useCart, useCartAcciones } from '../../context/CartContext.jsx';
import { useUIAcciones } from '../../context/UIContext.jsx';
import { useRegalo } from '../../hooks/useCatalog.js';
import { REGALO } from '../../config/regalo.js';
import { estadoRegalo, regaloEnCarrito, textoRegalo } from '../../lib/regalo.js';
import { explotarDestellos } from '../../lib/destellos.js';
import { flyToCart } from '../../lib/flyToCart.js';
import { formatPrecio, imgSm } from '../../lib/format.js';

const EASE = [0.22, 1, 0.36, 1];
const COLOR = '#d3575b'; // cereza: los destellos al pedirlo o al llegar al mínimo

/**
 * { regalo, gana, faltan, progreso, enCarrito } con el subtotal del carrito (sin envío), o null (sin regalo:
 * apagado, fuera de fecha o todavía cargando).
 */
export function useEstadoRegalo() {
  const { total, regalo: elegido } = useCart();
  const { data: regalo } = useRegalo();
  const estado = estadoRegalo(regalo, total);
  return estado && { ...estado, regalo, enCarrito: regaloEnCarrito(elegido, estado.gana) };
}

/**
 * Sin montar en la página: agrega el regalo solo al llegar al mínimo (si no lo sacó antes) y, si Mar lo apaga o
 * terminó, lo saca del carrito con un aviso. Va una vez en App.
 */
export function VigiaRegalo() {
  const { total, regalo: elegido, agregarRegalo, olvidarRegalo } = useCart();
  const { data: regalo, loading, error } = useRegalo();
  const { mostrarToast } = useUIAcciones();
  const gana = !!estadoRegalo(regalo, total)?.gana;
  useEffect(() => {
    if (loading || error) return; // sin saber todavía si está prendido, no se toca nada
    if (!regalo) {
      if (elegido === 'si') mostrarToast({ tipo: 'aviso', ...REGALO.sacado, imagen: REGALO.foto, duracion: 6000 });
      if (elegido) olvidarRegalo();
      return;
    }
    if (gana && elegido == null) agregarRegalo();
  }, [loading, error, regalo, gana, elegido, agregarRegalo, olvidarRegalo, mostrarToast]);
  return null;
}

// Último estado visto en el carrito (entre aperturas del drawer): al pasar de "falta" a "llegó", destellos
let ganaVisto = null;
function useAlGanar(gana, ref) {
  useEffect(() => {
    if (gana == null) return;
    if (gana && ganaVisto === false) explotarDestellos(ref.current, COLOR);
    ganaVisto = gana;
  }, [gana, ref]);
}

/**
 * «Lo quiero 🎁» (card del inicio, /regalo y la barra del carrito): lo agrega al carrito (máximo 1). Ya pedido:
 * «En tu carrito ✓» (abre el carrito). `foto`: ref de la foto que vuela al carrito. `conEstado`: debajo, si ya
 * está pedido, «Pendiente…» o «¡Confirmado!…».
 */
export function BotonLoQuiero({ foto, className = '', claseBoton = '', chico = false, conEstado = false }) {
  const { abrir, agregarRegalo } = useCartAcciones();
  const { mostrarToast } = useUIAcciones();
  const estado = useEstadoRegalo();
  if (!estado) return null;
  const { regalo, gana, faltan, enCarrito } = estado;
  const loQuiero = async (e) => {
    explotarDestellos(e.currentTarget, COLOR);
    if (foto?.current) await flyToCart(foto.current.querySelector('img'));
    agregarRegalo();
    mostrarToast({
      tipo: 'carrito',
      titulo: '¡Agregado!',
      texto: textoRegalo(gana ? REGALO.agregadoConfirmado : REGALO.agregadoPendiente, regalo),
      imagen: regalo.imagen,
    });
  };
  const clase = chico
    ? 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition active:scale-95'
    : `btn w-full ${claseBoton}`;
  return (
    <div className={className}>
      {enCarrito ? (
        <button type="button" onClick={abrir} className={`${clase} ${chico ? 'bg-salvia text-verde' : 'btn-borde'}`}>
          <Icon name="check" size={chico ? 15 : 18} strokeWidth={2.6} /> En tu carrito
        </button>
      ) : (
        <button
          type="button"
          onClick={loQuiero}
          aria-label={`Lo quiero: agregar de regalo el ${regalo.nombre}`}
          className={`${clase} ${chico ? 'bg-verde text-arena hover:bg-verde-700' : 'btn-primario'}`}
        >
          {chico ? 'Lo quiero 🎁' : <Roll>Lo quiero 🎁</Roll>}
        </button>
      )}
      {conEstado && enCarrito && (
        <p className={`mt-2 text-sm leading-snug font-bold ${gana ? 'text-verde' : 'text-dorado'}`}>
          {gana ? REGALO.confirmado : textoRegalo(REGALO.pendiente, { minimo: regalo.minimo, faltan })}
        </p>
      )}
    </div>
  );
}

/** "GRATIS" bien grande (card del inicio y /regalo). `apagado`: agotado (atenuado). */
export function Gratis({ className = '', apagado = false }) {
  return <p className={`leading-none font-extrabold tracking-[0.02em] ${apagado ? 'text-texto-suave/50' : 'text-verde'} ${className}`}>GRATIS</p>;
}

/** Carrito sin el regalo: "Te faltan $ X para…" / "¡Ganaste…!" + «Lo quiero 🎁» + barra + letra chica. */
export function BarraRegalo({ estado, className = '' }) {
  const foto = useRef(null);
  const visible = !!estado && !estado.enCarrito;
  useAlGanar(visible ? estado.gana : null, foto);
  if (!visible) return null;
  const { regalo, gana, faltan, progreso } = estado;
  return (
    <div className={`rounded-3xl border border-dorado/25 bg-arena px-4 py-3 ${className}`}>
      <div className="flex items-start gap-3">
        <Link to="/regalo" ref={foto} aria-label={`Ver el ${regalo.nombre}`} className="relative size-11 shrink-0">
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
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-semibold text-tinta">{gana ? REGALO.ganaste : textoRegalo(REGALO.faltan, { minimo: regalo.minimo, faltan })}</p>
          <BotonLoQuiero chico className="mt-2" />
        </div>
      </div>
      <Progreso progreso={progreso} gana={gana} className="mt-2.5 h-2" />
      <p className="mt-2 text-[11px] leading-snug text-texto-suave">{textoRegalo(REGALO.letraChica, regalo)}</p>
    </div>
  );
}

function Progreso({ progreso, gana, className = '' }) {
  return (
    <div
      role="progressbar"
      aria-label="Para llevarte el regalo"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progreso * 100)}
      className={`overflow-hidden rounded-full bg-salvia ${className}`}
    >
      <span
        className={`block h-full origin-left rounded-full transition-transform duration-700 ease-out ${gana ? 'bg-verde' : 'bg-linear-to-r from-dorado to-verde'}`}
        style={{ transform: `scaleX(${progreso})` }}
      />
    </div>
  );
}

/**
 * El regalo como una línea más (a $ 0, con su foto), al final de la lista: «Pendiente: sumá $ X…» hasta llegar
 * al mínimo, después «¡Confirmado!…». Se puede sacar. Va dentro del AnimatePresence de las líneas.
 */
export function LineaRegalo({ estado, compacta = false }) {
  const { quitarRegalo } = useCartAcciones();
  const foto = useRef(null);
  const { regalo, gana, faltan, progreso } = estado;
  useAlGanar(gana, foto);
  const texto = gana ? REGALO.confirmado : textoRegalo(REGALO.pendiente, { minimo: regalo.minimo, faltan });
  return (
    <m.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
      className="card rounded-4xl p-3 ring-1 ring-dorado/30"
    >
      <div className="flex gap-4">
        <Link to="/regalo" ref={foto} tabIndex={-1} aria-hidden="true" className={`shrink-0 overflow-hidden rounded-3xl ${compacta ? 'size-20' : 'size-24 md:size-28'}`}>
          <FotoProducto src={imgSm(regalo.imagen)} alt="" zoom={false} compacta cover />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1 text-[11px] font-bold tracking-[0.14em] text-dorado uppercase">
                <Icon name="regalo" size={13} strokeWidth={2} /> Regalo
              </p>
              <Link to="/regalo" className="block text-sm leading-snug font-bold text-tinta hover:text-verde">
                {regalo.nombre}
              </Link>
              <p className="text-xs text-texto-suave">{regalo.detalle}</p>
            </div>
            <button
              type="button"
              onClick={quitarRegalo}
              aria-label={`Quitar el regalo (${regalo.nombre}) del carrito`}
              className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-texto-suave transition hover:bg-red-50 hover:text-red-700 active:scale-90"
            >
              <Icon name="basura" size={18} />
            </button>
          </div>
          <p className={`mt-1.5 text-[13px] leading-snug font-bold ${gana ? 'text-verde' : 'text-dorado'}`}>{texto}</p>
          {!gana && <Progreso progreso={progreso} gana={false} className="mt-1.5 h-1.5" />}
          <div className="mt-auto flex items-end justify-between gap-2 pt-2">
            <span className="text-xs font-semibold text-texto-suave">1 de regalo</span>
            <p className="precio text-lg text-tinta">{formatPrecio(0)}</p>
          </div>
        </div>
      </div>
      <p className="mt-2 px-1 text-[11px] leading-snug text-texto-suave">{textoRegalo(REGALO.letraChica, regalo)}</p>
      {/* Lectores de pantalla: cuando se confirma (no en cada cambio de cantidad) */}
      <span role="status" className="sr-only">
        {gana ? REGALO.confirmado : ''}
      </span>
    </m.li>
  );
}
