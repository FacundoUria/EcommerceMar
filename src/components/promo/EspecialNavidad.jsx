// "Especial de Navidad" (promo de servicios: se reserva por WhatsApp con un código, no va al carrito). Se usa en
// el inicio (entre el hero y las categorías; mientras dura el Black Friday, debajo de él) y arriba de /servicios.
// En el inicio, debajo de los combos: los productos destacados de Navidad (Calendario de Adviento) y el regalo con
// la compra (config/regalo.js), si está activo. Chunk aparte:
// las dos páginas lo piden solo mientras la promo está vigente (el resto del año no se baja).
// Textos, precios, códigos y fechas: src/config/navidad.js.
import { useRef, useState } from 'react';
import { Link } from 'react-router';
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
import { NAVIDAD, textoNavidad } from '../../config/navidad.js';
import { REGALO } from '../../config/regalo.js';
import { whatsappCon } from '../../config/negocio.js';
import { copiarTexto } from '../../lib/copiar.js';
import { textoRegalo } from '../../lib/regalo.js';
import { explotarDestellos } from '../../lib/destellos.js';
import { colorDe } from '../../lib/colores.js';
import { imgSm } from '../../lib/format.js';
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
 * `enInicio`: sección de borde a borde con su fondo (en /servicios va dentro de la página, sin fondo).
 * `sinFondo`: en el inicio debajo del Black Friday, que comparte el fondo con ella (lo pone Home.jsx).
 */
export default function EspecialNavidad({ enInicio = false, sinFondo = false }) {
  const palabras = NAVIDAD.titulo.split(' ');
  const ultima = palabras.pop();
  return (
    <section
      aria-labelledby="navidad-titulo"
      className={
        enInicio
          ? `${sinFondo ? '' : 'fondo-salvia '}relative isolate overflow-hidden pt-8 pb-12 md:pt-12 md:pb-16`
          : 'relative isolate mt-6 md:mt-8'
      }
    >
      {enInicio && <Destellos puntos={DESTELLOS_FONDO} className="-z-10" />}
      <div className={enInicio ? 'contenedor' : ''}>
        <Reveal>
          <ConDestellos>
            <RevealText as="h2" id="navidad-titulo" className="text-4xl leading-tight md:text-5xl">
              {palabras.join(' ')} <em className="texto-dorado">{ultima}</em>
            </RevealText>
          </ConDestellos>
          <p className="mt-2 font-serif text-xl text-tinta md:text-2xl">{NAVIDAD.bajada}</p>
          {NAVIDAD.incluye && (
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-texto-suave">
              <span className="font-bold text-tinta">Incluye:</span> {NAVIDAD.incluye}
            </p>
          )}
        </Reveal>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-6">
          {NAVIDAD.opciones.map((o, i) => (
            <Reveal as="li" key={o.codigo} delay={cascada(i)} className="min-w-0">
              <Opcion opcion={o} />
            </Reveal>
          ))}
        </ul>
        {/* Letra chica: la mini Mar de desktop nunca la tapa (w-fit: la caja mide lo que el texto, no toda la fila) */}
        <p data-evitar-mini-mar className="mt-4 w-fit text-sm leading-relaxed text-texto-suave">
          {NAVIDAD.letraChica}
        </p>
        {enInicio && <TiendaNavidad />}
      </div>
    </section>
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
  const destacados = NAVIDAD.destacados.map((d) => ({ ...d, producto: productos?.find((p) => p.id === d.id) })).filter((d) => d.producto);
  if (!destacados.length && !regalo) return null;
  return (
    <div className={`mt-8 grid gap-4 md:mt-10 md:gap-6 ${destacados.length && regalo ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : ''}`}>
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

function Opcion({ opcion }) {
  const [copiado, setCopiado] = useState(null); // null | 'ok' | 'error'
  const copiar = async () => {
    setCopiado((await copiarTexto(opcion.codigo)) ? 'ok' : 'error');
    setTimeout(() => setCopiado(null), 2500);
  };
  return (
    <article className="card relative flex h-full flex-col overflow-hidden rounded-3xl p-5 md:p-7">
      {/* Toque navideño: filete dorado arriba y dos estrellitas en la esquina */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-dorado/70 to-transparent" />
      <span aria-hidden="true" className="absolute top-4 right-4 flex items-start gap-1 text-dorado">
        <Estrella className="size-3 opacity-60" />
        <Estrella className="size-5" />
      </span>
      <h3 className="pr-10 font-serif text-2xl leading-snug text-tinta md:text-[1.7rem]">{opcion.nombre}</h3>
      <Precio as="p" valor={NAVIDAD.precio} antes={NAVIDAD.antes} className="mt-2 text-3xl text-tinta" />

      {/* El código, bien visible: "ticket" con borde punteado dorado */}
      <div className="mt-5 rounded-2xl border-2 border-dashed border-dorado/50 bg-arena px-4 py-3.5">
        <p className="text-[11px] font-bold tracking-[0.18em] text-dorado uppercase">Tu código</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="min-w-0 text-xl font-extrabold tracking-[0.06em] break-all text-verde md:text-2xl">{opcion.codigo}</p>
          <button
            type="button"
            onClick={copiar}
            aria-label={`Copiar código ${opcion.codigo}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-verde/30 bg-crema-card px-3 py-1.5 text-sm font-semibold text-verde transition hover:bg-salvia active:scale-95"
          >
            <Icon name={copiado === 'ok' ? 'check' : 'copiar'} size={16} strokeWidth={2} />
            {copiado === 'ok' ? '¡Copiado!' : copiado === 'error' ? 'No se pudo' : 'Copiar código'}
          </button>
        </div>
        <span role="status" className="sr-only">
          {copiado === 'ok' ? `Código ${opcion.codigo} copiado` : ''}
        </span>
      </div>

      <a
        href={whatsappCon(textoNavidad(NAVIDAD.mensaje, opcion))}
        target="_blank"
        rel="noopener noreferrer"
        data-evitar-mini-mar // la mini Mar (desktop) no tapa el botón
        className="btn btn-primario mt-5 w-full py-3.5 text-[15px]"
      >
        <Roll>
          <Icon name="whatsapp" size={18} /> Reservar con este código
        </Roll>
      </a>
    </article>
  );
}
