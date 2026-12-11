// Lo navideño de la tienda. Inicio: la «Edición Navidad» (`EdicionNavidad`, id="navidad"), UNA sección con todo, en
// este orden: los VOUCHERS DE REGALO (servicios; se compran por WhatsApp, no van al carrito ni a envíos; se canjean en
// enero), las Promos navideñas con las Box (PromoInicio, que arma Home.jsx: es otro chunk), los productos destacados
// (Calendario de Adviento) y el regalo con la compra (config/regalo.js). Cada bloque respeta sus fechas; Home.jsx
// decide cuáles van y si va la sección. /servicios: los vouchers solos (default). Chunk aparte: las dos páginas lo
// piden solo mientras hay algo navideño (el resto del año no se baja).
// Textos, precios, códigos y fechas: src/config/navidad.js.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import Icon from '../ui/Icon.jsx';
import FotoProducto from '../product/FotoProducto.jsx';
import CartelPromo from '../product/CartelPromo.jsx';
import Etiquetas from '../product/Etiquetas.jsx';
import Reveal, { cascada } from '../ui/Reveal.jsx';
import RevealText from '../ui/RevealText.jsx';
import Precio from '../ui/Precio.jsx';
import Roll from '../ui/Roll.jsx';
import Destellos, { ConDestellos, Estrella } from '../marca/Destellos.jsx';
import { BotonLoQuiero, Gratis } from '../cart/Regalo.jsx';
import FlyerVouchers from './FlyerVouchers.jsx';
import { EDICION_NAVIDAD, NAVIDAD, textoNavidad } from '../../config/navidad.js';
import { REGALO } from '../../config/regalo.js';
import { whatsappCon } from '../../config/negocio.js';
import { copiarTexto } from '../../lib/copiar.js';
import { textoRegalo } from '../../lib/regalo.js';
import { explotarDestellos } from '../../lib/destellos.js';
import { colorDe } from '../../lib/colores.js';
import { formatPrecio, imgSm } from '../../lib/format.js';
import { fuenteImagen } from '../../lib/imagenes.js';
import { scrollAElemento } from '../../lib/smooth.js';
import { useProducts, useRegalo } from '../../hooks/useCatalog.js';
import { useCartAcciones } from '../../context/CartContext.jsx';
import { useUIAcciones } from '../../context/UIContext.jsx';

// Destellos dorados sueltos en el fondo de la sección (toque navideño suave)
const DESTELLOS_FONDO = [
  { x: '6%', y: '10%', tam: 10 },
  { x: '92%', y: '8%', tam: 14 },
  { x: '84%', y: '46%', tam: 8 },
  { x: '3%', y: '62%', tam: 12 },
  { x: '48%', y: '94%', tam: 9 },
];

/**
 * /servicios: los vouchers de regalo, debajo del título de la página, con la mini Mar con gorro al lado del suyo.
 * id="vouchers": el ancla de siempre.
 */
export default function EspecialNavidad() {
  useIrAlAncla();
  return (
    <section id="vouchers" aria-labelledby="vouchers-titulo" className="relative isolate mt-6 scroll-mt-16 md:mt-8 md:scroll-mt-20">
      <Vouchers conFoto />
    </section>
  );
}

/**
 * Inicio: la «Edición Navidad» (id="navidad"; la mini Mar con gorro del hero baja hasta acá). Encabezado general con
 * la mini Mar y, debajo, cada bloque con lo suyo: `vouchers` (vigentes, con su subtítulo; id="vouchers", el ancla
 * vieja), `promos` (las Promos navideñas ya armadas por Home.jsx, o null) y el Calendario + el regalo (TiendaNavidad,
 * que se fija solo si van). `sinFondo`: comparte el fondo con otras promos de arriba (lo pone Home.jsx).
 * scroll-mt: el header fijo y la guirnalda no tapan el título al llegar.
 */
export function EdicionNavidad({ vouchers = false, promos = null, sinFondo = false }) {
  const [titulo, ultima] = partirTitulo(EDICION_NAVIDAD.titulo);
  useIrAlAncla();
  return (
    <section
      id="navidad"
      aria-labelledby="navidad-titulo"
      className={`${sinFondo ? '' : 'fondo-salvia '}relative isolate scroll-mt-16 overflow-hidden pt-8 pb-12 md:scroll-mt-20 md:pt-12 md:pb-16`}
    >
      <Destellos puntos={DESTELLOS_FONDO} className="-z-10" />
      <Reveal className="contenedor flex items-center gap-4 md:gap-7">
        <FotoMar className="size-24 md:size-36" sizes="(min-width: 768px) 144px, 96px" />
        <ConDestellos>
          <RevealText as="h2" id="navidad-titulo" className="text-[2.6rem] leading-[1.02] text-bordo md:text-6xl">
            {titulo} <em className="texto-dorado">{ultima}</em>
          </RevealText>
        </ConDestellos>
      </Reveal>
      {vouchers && (
        <div id="vouchers" className="contenedor mt-9 scroll-mt-16 md:mt-12 md:scroll-mt-20">
          <Vouchers nivel={3} />
        </div>
      )}
      {promos}
      <TiendaNavidad />
    </section>
  );
}

/**
 * Con #navidad o #vouchers en la URL (un link compartido), va hasta ahí cuando la sección ya está: llega en un chunk
 * aparte, después de que el navegador buscó el ancla.
 */
function useIrAlAncla() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash !== '#navidad' && hash !== '#vouchers') return undefined;
    const id = requestAnimationFrame(() => scrollAElemento(document.getElementById(hash.slice(1)), { inmediato: true }));
    return () => cancelAnimationFrame(id);
  }, [hash]);
}

/**
 * Los vouchers de regalo: subtítulo, la frase del flyer, el aviso de enero, «Ver flyer», una card por voucher y la
 * aclaración de la tarjeta de regalo. `nivel`: el del subtítulo (2 en /servicios, 3 adentro de la Edición Navidad);
 * `conFoto`: la mini Mar con gorro al lado (en el inicio va en el encabezado general).
 */
function Vouchers({ nivel = 2, conFoto = false }) {
  const [titulo, ultima] = partirTitulo(NAVIDAD.titulo);
  const [flyer, setFlyer] = useState(false);
  return (
    <>
      {/* Con la foto: mobile foto + título en una fila y el resto debajo, a lo ancho; desktop la foto alta a la
          izquierda de todo el encabezado */}
      <Reveal className={conFoto ? 'grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 md:gap-x-8 md:gap-y-2' : ''}>
        {conFoto && <FotoMar className="size-24 self-center md:row-span-2 md:size-44" sizes="(min-width: 768px) 176px, 96px" />}
        <div className={conFoto ? 'md:self-end' : ''}>
          <ConDestellos>
            <RevealText
              as={`h${nivel}`}
              id="vouchers-titulo"
              className={nivel === 2 ? 'text-4xl leading-tight md:text-5xl' : 'text-[2rem] leading-tight md:text-[2.6rem]'}
            >
              {titulo} <em className="texto-dorado">{ultima}</em>
            </RevealText>
          </ConDestellos>
        </div>
        <div className={conFoto ? 'col-span-2 md:col-span-1 md:col-start-2 md:self-start' : 'mt-2'}>
          <p className="font-serif text-xl leading-snug text-tinta md:text-2xl">{NAVIDAD.bajada}</p>
          <p className="mt-3 inline-flex items-start gap-2 rounded-2xl bg-crema-card/80 px-3.5 py-2 text-[15px] leading-snug font-semibold text-bordo ring-1 ring-bordo/15">
            <Icon name="reloj" size={18} strokeWidth={1.8} className="mt-px shrink-0" />
            {NAVIDAD.aviso}
          </p>
          <div className="mt-3">
            <button type="button" onClick={() => setFlyer(true)} className="btn btn-borde px-5 py-2.5 text-[15px]">
              <Roll>
                <Icon name="ojo" size={17} /> Ver flyer
              </Roll>
            </button>
          </div>
        </div>
      </Reveal>

      <ul className="mt-7 grid gap-4 md:mt-9 md:grid-cols-2 md:gap-6">
        {NAVIDAD.vouchers.map((v, i) => (
          <Reveal as="li" key={v.id} delay={cascada(i)} className="min-w-0">
            <Voucher voucher={v} nivel={nivel + 1} />
          </Reveal>
        ))}
      </ul>
      {/* Es una tarjeta de regalo, no un turno. La mini Mar de desktop nunca lo tapa (w-fit: la caja mide lo que
          el texto, no toda la fila) */}
      <p data-evitar-mini-mar className="mt-4 flex w-fit items-start gap-2 text-[15px] leading-snug text-texto-suave">
        <Icon name="regalo" size={18} strokeWidth={1.8} className="mt-px shrink-0 text-dorado" />
        {NAVIDAD.tarjeta}
      </p>
      <FlyerVouchers abierto={flyer} onClose={() => setFlyer(false)} />
    </>
  );
}

/** Mini Mar con gorro y un regalo: la ilustración entera (con su fondo beige) en un marco redondeado dorado. */
function FotoMar({ className, sizes }) {
  const { src, srcSet } = fuenteImagen(NAVIDAD.foto, 320);
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <span className="block size-full overflow-hidden rounded-[1.6rem] border-2 border-dorado/45 bg-crema-card p-1 shadow-suave md:rounded-[2.2rem] md:p-1.5">
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt=""
          width={446}
          height={446}
          loading="lazy"
          decoding="async"
          className="size-full rounded-[1.25rem] object-cover md:rounded-[1.8rem]"
        />
      </span>
      <Acebo className="absolute -right-2 -bottom-2 w-10 md:-right-3 md:-bottom-3 md:w-14" />
    </span>
  );
}

/**
 * Inicio: los productos destacados de Navidad (card grande) y, al lado, el regalo con la compra (card chica).
 * Desde 1024 px en una fila (2/3 y 1/3); antes, uno debajo del otro. Sin el producto (oculto) ni el regalo
 * (apagado o fuera de fecha), no se dibuja nada.
 */
function TiendaNavidad() {
  const { data: productos } = useProducts();
  const { data: regalo } = useRegalo();
  const destacados = EDICION_NAVIDAD.destacados.map((d) => ({ ...d, producto: productos?.find((p) => p.id === d.id) })).filter((d) => d.producto);
  if (!destacados.length && !regalo) return null;
  return (
    <div className={`contenedor mt-9 grid gap-4 md:mt-12 md:gap-6 ${destacados.length && regalo ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : ''}`}>
      {destacados.map((d, i) => (
        <Reveal key={d.id} delay={cascada(i)} className="min-w-0">
          <Destacado producto={d.producto} bajada={d.bajada} />
        </Reveal>
      ))}
      {regalo && (
        <Reveal delay={cascada(destacados.length)} className="min-w-0">
          <CardRegalo regalo={regalo} />
        </Reveal>
      )}
    </div>
  );
}

/** Producto destacado (Calendario de Adviento): foto cuadrada entera, precio con el tachado y "Agregar". */
function Destacado({ producto, bajada }) {
  const { agregar } = useCartAcciones();
  const { mostrarToast } = useUIAcciones();
  const url = `/producto/${producto.id}`;
  const color = colorDe(producto.imagen);
  // Con variantes o cosas para elegir: se elige en su página
  const elegir = producto.elecciones || producto.variantes.length > 0;
  const alAgregar = (e) => {
    explotarDestellos(e.currentTarget, color);
    agregar(producto, null, 1, { abrir: false });
    mostrarToast({ tipo: 'carrito', titulo: 'Agregado', texto: producto.nombreCorto, imagen: imgSm(producto.imagen) });
  };
  return (
    <article
      style={{ '--color-producto': color }}
      className="card borde-producto group flex h-full flex-col overflow-hidden rounded-3xl transition duration-500 ease-out sm:flex-row md:hover:-translate-y-1.5 md:hover:shadow-flotante"
    >
      <Link to={url} tabIndex={-1} aria-hidden="true" className="relative block aspect-square w-full shrink-0 sm:w-[46%] sm:self-center">
        <FotoProducto
          src={producto.imagen}
          srcSm={imgSm(producto.imagen)}
          sizes="(min-width: 1280px) 370px, (min-width: 640px) 46vw, 100vw"
          alt=""
          placeholderTitulo={producto.nombreCorto}
        />
        <CartelPromo promo={producto.promo} className="absolute top-3 left-3" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-5 md:p-7">
        {producto.marca && <p className="text-[11px] font-bold tracking-[0.14em] text-dorado uppercase">{producto.marca}</p>}
        <h3 className="font-serif text-2xl leading-snug text-tinta md:text-[1.7rem]">
          <Link to={url} className="hover:text-verde">
            {producto.nombreCorto}
          </Link>
        </h3>
        <Etiquetas producto={producto} />
        {bajada && <p className="text-[15px] leading-relaxed text-texto-suave">{bajada}</p>}
        <Precio as="p" valor={producto.precio} desde={producto.desde} antes={producto.precioAntes} className="mt-auto pt-3 text-3xl text-tinta" />
        {producto.sinStock && <p className="text-sm font-bold tracking-wide text-red-800 uppercase">Sin stock</p>}
        <div data-evitar-mini-mar className="mt-3 grid grid-cols-2 gap-2">
          {producto.sinStock ? null : elegir ? (
            <Link to={url} className="btn btn-primario py-3 text-[15px]">
              <Roll>Elegir</Roll>
            </Link>
          ) : (
            <button type="button" onClick={alAgregar} className="btn btn-primario py-3 text-[15px]" aria-label={`Agregar ${producto.nombreCorto} al carrito`}>
              <Roll>
                <Icon name="carrito" size={17} /> Agregar
              </Roll>
            </button>
          )}
          <Link to={url} className={`btn btn-borde py-3 text-[15px] ${producto.sinStock ? 'col-span-2' : ''}`}>
            <Roll>Ver más</Roll>
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Regalo con la compra (no se vende): "Obsequio navideño", "GRATIS" bien grande, «Lo quiero 🎁» (al carrito a $ 0,
 * «Pendiente» hasta llegar al mínimo), "Ver más" (/regalo) y la condición en letra chica. La mini Mar de desktop
 * nunca tapa la card.
 */
function CardRegalo({ regalo }) {
  const foto = useRef(null);
  const [titulo, ultima] = partirTitulo(REGALO.titulo);
  return (
    <article
      data-evitar-mini-mar
      style={{ '--color-producto': colorDe(regalo.imagen) }}
      className="card borde-producto relative flex h-full flex-col justify-center overflow-hidden rounded-3xl p-4 sm:p-5 lg:p-6"
    >
      <div className="flex items-center gap-4 lg:flex-col lg:gap-4 lg:text-center">
        <Link to="/regalo" ref={foto} tabIndex={-1} aria-hidden="true" className="relative size-28 shrink-0 sm:size-32 lg:size-40">
          <span className="block size-full overflow-hidden rounded-2xl">
            <FotoProducto src={regalo.imagen} sizes="(min-width: 1024px) 160px, 128px" alt="" zoom={false} cover />
          </span>
          <span aria-hidden="true" className="absolute -right-1.5 -bottom-1.5 flex size-8 items-center justify-center rounded-full bg-dorado text-arena ring-4 ring-crema-card">
            <Icon name="regalo" size={16} strokeWidth={2} />
          </span>
        </Link>
        <div className="min-w-0">
          <h3 className="font-serif text-2xl leading-tight text-tinta md:text-[1.7rem]">
            <Link to="/regalo" className="hover:text-verde">
              {titulo} <em className="texto-dorado">{ultima}</em>
            </Link>
          </h3>
          <p className="mt-1 text-sm leading-snug text-texto-suave">
            {regalo.nombre} · {regalo.detalle.toLowerCase()}
          </p>
          <Gratis className="mt-1 text-[2.75rem] md:text-5xl" />
        </div>
      </div>
      {/* «Lo quiero 🎁» más ancho: a 360 px entra en un renglón */}
      <div className="mt-4 grid grid-cols-[3fr_2fr] gap-2">
        <BotonLoQuiero foto={foto} claseBoton="px-3 py-3 text-[15px]" />
        <Link to="/regalo" className="btn btn-borde px-3 py-3 text-[15px]">
          <Roll>Ver más</Roll>
        </Link>
      </div>
      <p className="mt-3 text-xs leading-snug text-texto-suave lg:text-center">{textoRegalo(REGALO.condicion, regalo)}</p>
    </article>
  );
}

/** "Obsequio navideño" → ["Obsequio", "navideño"] (la última palabra va en cursiva dorada). */
const partirTitulo = (t) => {
  const palabras = t.split(' ');
  const ultima = palabras.pop();
  return [palabras.join(' '), ultima];
};


/**
 * Una card por voucher, como las del flyer de Mar: marco dorado fino, acebo en dos esquinas, el nombre en bordó, qué
 * trae, "Antes" tachado y el precio en una cinta dorada. Abajo el código (VERANO) y «Comprar voucher 🎁» → WhatsApp
 * con el mensaje armado (config/navidad.js). No pasa por el carrito ni por envíos.
 */
function Voucher({ voucher, nivel = 3 }) {
  const Titulo = `h${nivel}`;
  const [copiado, setCopiado] = useState(null); // null | 'ok' | 'error'
  const copiar = async () => {
    setCopiado((await copiarTexto(voucher.codigo)) ? 'ok' : 'error');
    setTimeout(() => setCopiado(null), 2500);
  };
  return (
    <article className="card relative flex h-full flex-col items-center overflow-hidden rounded-3xl px-5 pt-8 pb-5 text-center md:px-8 md:pt-10 md:pb-7">
      {/* Toque del flyer: filete dorado por dentro y acebo arriba a la izquierda y abajo a la derecha */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[1.1rem] border border-dorado/30" />
      <Acebo className="absolute top-0.5 left-0.5 w-12 md:w-16" />
      <Acebo className="absolute right-0.5 bottom-0.5 w-12 rotate-180 md:w-16" />
      <span aria-hidden="true" className="absolute top-4 right-5 flex items-start gap-1 text-dorado">
        <Estrella className="size-2.5 opacity-60" />
        <Estrella className="size-4" />
      </span>

      <Titulo className="px-6 font-serif text-2xl leading-tight tracking-wide text-balance text-bordo uppercase md:text-[1.75rem]">{voucher.nombre}</Titulo>
      {/* "c/ células" no se separa en dos renglones */}
      <p className="mt-2 max-w-xs text-[17px] leading-snug text-balance text-tinta md:max-w-md">{voucher.detalle.replaceAll('c/ ', 'c/\u00a0')}</p>

      {/* Precio, código y botón abajo de todo: en desktop las dos cards los tienen a la misma altura */}
      <p className="precio mt-auto pt-4 text-[15px] text-texto-suave">
        Antes <s className="decoration-[1.5px]">{formatPrecio(voucher.antes)}</s>
      </p>
      <span className="cinta-precio mt-1.5 px-10 py-1.5 md:px-12">
        <Precio valor={voucher.precio} className="text-3xl text-bordo md:text-4xl" />
      </span>

      {/* El código va en el mensaje de WhatsApp; acá, a la vista y para copiar */}
      <div className="mt-5 flex w-full max-w-sm items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-dorado/45 bg-arena px-4 py-2.5 text-left">
        <p className="min-w-0">
          <span className="block text-[11px] font-bold tracking-[0.18em] text-dorado uppercase">Código</span>
          <span className="block text-xl leading-tight font-extrabold tracking-[0.08em] break-all text-bordo">{voucher.codigo}</span>
        </p>
        <button
          type="button"
          onClick={copiar}
          aria-label={`Copiar código ${voucher.codigo}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-verde/30 bg-crema-card px-3 py-1.5 text-sm font-semibold text-verde transition hover:bg-salvia active:scale-95"
        >
          <Icon name={copiado === 'ok' ? 'check' : 'copiar'} size={16} strokeWidth={2} />
          {copiado === 'ok' ? '¡Copiado!' : copiado === 'error' ? 'No se pudo' : 'Copiar'}
        </button>
        <span role="status" className="sr-only">
          {copiado === 'ok' ? `Código ${voucher.codigo} copiado` : ''}
        </span>
      </div>

      <a
        href={whatsappCon(textoNavidad(NAVIDAD.mensaje, voucher))}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Comprar el ${voucher.nombre} por WhatsApp`}
        data-evitar-mini-mar // la mini Mar (desktop) no tapa el botón
        className="btn btn-primario btn-bordo mt-5 w-full max-w-sm py-3.5 text-base"
      >
        <Roll>
          <Icon name="whatsapp" size={18} /> Comprar voucher 🎁
        </Roll>
      </a>
    </article>
  );
}

/** Ramita de acebo (dos hojas verdes y tres frutos rojos), como las del flyer. SVG en línea, decorativa. */
function Acebo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 40" className={`pointer-events-none ${className}`} aria-hidden="true" focusable="false">
      <path
        d="M32 22C26 14 16 9 3 11c4 2 3 5 6 6-2 2-1 5 2 5-1 3 1 5 4 4 4 3 11 2 17-4Z"
        fill="#3e6450"
      />
      <path
        d="M32 22c4-9 13-15 27-15-3 3-2 6-5 7 2 2 1 5-2 6 1 3-1 5-4 4-3 4-10 4-16-2Z"
        fill="#2f5240"
      />
      <path d="M31 21C23 16 14 13 6 12M33 21c6-6 14-11 23-13" fill="none" stroke="#e3e8da" strokeOpacity=".45" strokeWidth=".9" strokeLinecap="round" />
      <circle cx="28.5" cy="25" r="3.4" fill="#a3283a" />
      <circle cx="35" cy="24.5" r="3.4" fill="#b8323f" />
      <circle cx="31.5" cy="29.8" r="3.4" fill="#93202f" />
      <circle cx="27.5" cy="23.8" r="1" fill="#fff" fillOpacity=".55" />
      <circle cx="34" cy="23.3" r="1" fill="#fff" fillOpacity=".55" />
      <circle cx="30.5" cy="28.6" r="1" fill="#fff" fillOpacity=".5" />
    </svg>
  );
}
