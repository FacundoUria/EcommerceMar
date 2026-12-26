// Sección de promos del inicio (Black Friday, Promos de fin de año): las ofertas vigentes en cards grandes, con el
// precio tachado y el nuevo, "Termina en X días" y el botón para agregar (o elegir, si es un kit con opciones o
// tiene variantes). Con `destacados` (las Box navideñas) van primero en cards más grandes, con lo que traen y el
// «Valor por separado»: mobile en un carrusel, desde 768 px en tres columnas.
// Chunk aparte: Home.jsx lo pide solo si hay alguna promo vigente (el resto del año no se baja).
import { Link } from 'react-router';
import Icon from '../components/ui/Icon.jsx';
import Reveal, { cascada } from '../components/ui/Reveal.jsx';
import RevealText from '../components/ui/RevealText.jsx';
import Carrusel from '../components/ui/Carrusel.jsx';
import { ConDestellos } from '../components/marca/Destellos.jsx';
import FotoProducto from '../components/product/FotoProducto.jsx';
import CartelPromo from '../components/product/CartelPromo.jsx';
import Precio from '../components/ui/Precio.jsx';
import Roll from '../components/ui/Roll.jsx';
import { useCartAcciones } from '../context/CartContext.jsx';
import { useUIAcciones } from '../context/UIContext.jsx';
import { useProducts } from '../hooks/useCatalog.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { explotarDestellos } from '../lib/destellos.js';
import { colorDe } from '../lib/colores.js';
import { formatPrecio, imgSm } from '../lib/format.js';
import { valorPorSeparado } from '../lib/kits.js';
import { terminaEn } from '../lib/promo.js';

/**
 * `sinFondo`: va junto con el Especial Fiestas, que comparte el fondo (lo pone Home.jsx).
 * `anidada`: es un bloque del Especial Fiestas (Promos de fin de año): sin fondo, título h3 más chico (debajo del
 * «Especial Fiestas» de la sección) y menos aire abajo.
 * `destacados`: [{ id, bajada }] van primero, en cards grandes (las Box navideñas); `orden`: ids de las otras en
 * el orden en que van (las que no están, al final).
 */
export default function PromoInicio({ productos, titulo, hasta, sinFondo = false, anidada = false, destacados = [], orden = [] }) {
  const [primera, ...resto] = titulo.split(' ');
  const grandes = destacados.map((d) => ({ ...d, producto: productos.find((p) => p.id === d.id) })).filter((d) => d.producto);
  const ids = new Set(grandes.map((d) => d.id));
  const lugar = (id) => (orden.includes(id) ? orden.indexOf(id) : orden.length);
  const otras = productos.filter((p) => !ids.has(p.id)).sort((a, b) => lugar(a.id) - lugar(b.id));
  return (
    <section
      aria-labelledby="promo-titulo"
      className={anidada ? 'pt-12 md:pt-16' : sinFondo ? 'pt-6 pb-12 md:pt-10 md:pb-16' : 'fondo-salvia pt-6 pb-12 md:pt-10 md:pb-16'}
    >
      <Reveal className="contenedor mb-6 flex flex-wrap items-end justify-between gap-3">
        <ConDestellos>
          <RevealText
            as={anidada ? 'h3' : 'h2'}
            id="promo-titulo"
            className={anidada ? 'text-[2rem] leading-tight md:text-[2.6rem]' : 'text-4xl leading-tight md:text-5xl'}
          >
            {primera} {resto.length > 0 && <em className="texto-dorado">{resto.join(' ')}</em>}
          </RevealText>
        </ConDestellos>
        {/* Promos sin último día (precio de lanzamiento): sin "Termina en…" */}
        {hasta && (
          <p className="inline-flex items-center gap-2 rounded-full bg-tinta px-4 py-2 text-sm font-bold text-arena">
            <Icon name="reloj" size={16} strokeWidth={2} />
            {terminaEn(hasta)}
          </p>
        )}
      </Reveal>
      {grandes.length > 0 && <Destacados lista={grandes} nivel={anidada ? 4 : 3} />}
      {otras.length > 0 && (
        <ul className={`contenedor grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 ${grandes.length ? 'mt-4 md:mt-8' : ''}`}>
          {otras.map((p, i) => (
            <Reveal as="li" key={p.id} delay={cascada(i)} className="min-w-0">
              <Oferta producto={p} nivel={anidada ? 4 : 3} />
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Box destacadas: carrusel en mobile (una card con las vecinas asomando), tres columnas desde 768 px. */
function Destacados({ lista, nivel }) {
  const ancha = useMediaQuery('(min-width: 768px)');
  const { data: productos } = useProducts();
  const cards = lista.map((d, i) => (
    <Reveal key={d.id} delay={cascada(i)} className="h-full min-w-0">
      <Box producto={d.producto} bajada={d.bajada} valor={valorPorSeparado(d.producto, productos ?? [])} nivel={nivel} />
    </Reveal>
  ));
  if (!ancha) {
    return (
      <Carrusel label="Box navideñas" anchoMobile="78%" fondo="var(--color-salvia)">
        {cards}
      </Carrusel>
    );
  }
  return <div className="contenedor grid grid-cols-3 gap-5 lg:gap-6">{cards}</div>;
}

/** Agregar al carrito desde una card (sin variantes ni nada para elegir), con destellos y toast. */
function useAgregar(producto) {
  const { agregar } = useCartAcciones();
  const { mostrarToast } = useUIAcciones();
  return (e) => {
    explotarDestellos(e.currentTarget, colorDe(producto.imagen));
    agregar(producto, null, 1, { abrir: false });
    mostrarToast({ tipo: 'carrito', titulo: 'Agregado', texto: producto.nombreCorto, imagen: imgSm(producto.imagen) });
  };
}

/**
 * Box navideña: foto cuadrada, nombre, la bajada con el ícono de regalo, qué trae, «Valor por separado» (solo si se
 * puede sumar con precios reales: lib/kits.js), el precio y "Agregar" / "Ver más".
 */
function Box({ producto, bajada, valor, nivel = 3 }) {
  const Titulo = `h${nivel}`;
  const alAgregar = useAgregar(producto);
  const url = `/producto/${producto.id}`;
  const elegir = producto.elecciones || producto.variantes.length > 0;
  return (
    <article
      style={{ '--color-producto': colorDe(producto.imagen) }}
      className="card borde-producto group flex h-full flex-col overflow-hidden rounded-3xl transition duration-500 ease-out md:hover:-translate-y-1.5 md:hover:shadow-flotante"
    >
      <Link to={url} tabIndex={-1} aria-hidden="true" className="relative block aspect-square w-full shrink-0">
        <FotoProducto
          src={producto.imagen}
          srcSm={imgSm(producto.imagen)}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 31vw, 80vw"
          alt=""
          placeholderTitulo={producto.nombreCorto}
        />
        <CartelPromo promo={producto.promo} className="absolute top-3 left-3" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-5 lg:p-6">
        <Titulo className="font-serif text-2xl leading-snug text-balance text-tinta md:text-[1.7rem]">
          <Link to={url} className="hover:text-verde">
            {producto.nombreCorto}
          </Link>
        </Titulo>
        {bajada && (
          <p className="flex items-start gap-1.5 text-sm font-semibold text-dorado">
            <Icon name="regalo" size={16} strokeWidth={1.8} className="mt-px shrink-0" />
            {bajada}
          </p>
        )}
        {producto.incluye && <p className="mt-1 text-sm leading-snug text-texto-suave">{producto.incluye.join(' + ')}</p>}
        <div className="mt-auto pt-3">
          {valor && (
            <p className="text-sm text-texto-suave">
              Valor por separado <span className="precio">{formatPrecio(valor)}</span>
            </p>
          )}
          <Precio as="p" valor={producto.precio} desde={producto.desde} antes={producto.precioAntes} className="text-3xl text-tinta" />
          {producto.sinStock && <p className="text-sm font-bold tracking-wide text-red-800 uppercase">Sin stock</p>}
        </div>
        {/* «Agregar» más ancho: en la card del carrusel de 360 px entra en un renglón */}
        <div data-evitar-mini-mar className="mt-3 grid grid-cols-[3fr_2fr] gap-2">
          {producto.sinStock ? null : elegir ? (
            <Link to={url} className="btn btn-primario px-3 py-3 text-[15px]">
              <Roll>Elegir</Roll>
            </Link>
          ) : (
            <button type="button" onClick={alAgregar} className="btn btn-primario px-3 py-3 text-[15px]" aria-label={`Agregar ${producto.nombreCorto} al carrito`}>
              <Roll>
                <Icon name="carrito" size={17} /> Agregar
              </Roll>
            </button>
          )}
          <Link to={url} className={`btn btn-borde px-3 py-3 text-[15px] ${producto.sinStock ? 'col-span-2' : ''}`}>
            <Roll>Ver más</Roll>
          </Link>
        </div>
      </div>
    </article>
  );
}

function Oferta({ producto, nivel = 3 }) {
  const Titulo = `h${nivel}`;
  const alAgregar = useAgregar(producto);
  const url = `/producto/${producto.id}`;
  const color = colorDe(producto.imagen);
  // Kit con opciones o producto con variantes: se elige en su página
  const elegir = producto.elecciones || producto.variantes.length > 0;

  return (
    <article
      style={{ '--color-producto': color }}
      className="card borde-producto group flex h-full w-full min-w-0 overflow-hidden rounded-3xl transition duration-500 ease-out sm:flex-col md:hover:-translate-y-1.5 md:hover:shadow-flotante"
    >
      <Link to={url} className="relative block w-[42%] min-w-0 shrink-0 sm:w-auto" tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <FotoProducto src={producto.imagen} srcSm={imgSm(producto.imagen)} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 42vw" alt="" placeholderTitulo={producto.nombreCorto} />
          <CartelPromo promo={producto.promo} className="absolute top-2.5 left-2.5 scale-90 origin-top-left sm:scale-100" />
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-4 sm:p-5">
        {producto.marca && <p className="text-[11px] font-bold tracking-[0.14em] text-dorado uppercase">{producto.marca}</p>}
        <Titulo className="font-sans text-[17px] leading-snug font-bold text-tinta">
          <Link to={url} className="hover:text-verde">
            {producto.nombreCorto}
          </Link>
        </Titulo>
        {producto.incluye && <p className="line-clamp-3 text-sm leading-snug text-texto-suave">{producto.incluye.join(' + ')}</p>}
        <Precio as="p" valor={producto.precio} desde={producto.desde} antes={producto.precioAntes} className="mt-auto pt-2 text-2xl text-tinta" />
        {producto.sinStock && <p className="text-sm font-bold tracking-wide text-red-800 uppercase">Sin stock</p>}
        {producto.sinStock ? (
          <Link to={url} className="btn btn-borde mt-2 w-full py-3 text-[15px]">
            <Roll>Ver más</Roll>
          </Link>
        ) : elegir ? (
          <Link to={url} className="btn btn-primario mt-2 w-full py-3 text-[15px]">
            <Roll>Elegir</Roll>
          </Link>
        ) : (
          <button type="button" onClick={alAgregar} className="btn btn-primario mt-2 w-full py-3 text-[15px]">
            <Roll>
              <Icon name="carrito" size={17} /> Agregar
            </Roll>
          </button>
        )}
      </div>
    </article>
  );
}
