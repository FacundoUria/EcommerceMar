// /regalo: ficha del regalo con la compra (config/regalo.js; Navidad 2026, Óleo Bifásico edición especial). No se
// vende: "GRATIS" bien grande, «Lo quiero 🎁» (va al carrito a $ 0, «Pendiente» hasta llegar al mínimo) y lo que
// dice el flyer de Mar. Apagado por Mar («Agotado» en /admin) o fuera de fecha: dice "Agotado" y no se puede pedir.
import { useRef } from 'react';
import { Link } from 'react-router';
import Icon from '../components/ui/Icon.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import RevealText from '../components/ui/RevealText.jsx';
import { PageSkeleton } from '../components/ui/Skeleton.jsx';
import { ConDestellos } from '../components/marca/Destellos.jsx';
import FotoProducto from '../components/product/FotoProducto.jsx';
import { BotonLoQuiero, Gratis } from '../components/cart/Regalo.jsx';
import { useRegalo } from '../hooks/useCatalog.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { REGALO } from '../config/regalo.js';
import { textoRegalo } from '../lib/regalo.js';

export default function Obsequio() {
  usePageTitle(REGALO.titulo);
  const { data: regalo, loading } = useRegalo();
  const foto = useRef(null);
  if (loading) return <PageSkeleton />;
  const agotado = !regalo;
  const palabras = REGALO.titulo.split(' ');
  const ultima = palabras.pop();
  // Agotado: la condición con el mínimo de siempre (la fila ya no se lee)
  const condicion = textoRegalo(REGALO.condicion, { minimo: regalo?.minimo ?? REGALO.porDefecto.minimo });

  return (
    <div className="contenedor pt-2 pb-28 md:pt-6 md:pb-12">
      <nav aria-label="Migas de pan" className="mb-4 text-sm text-texto-suave">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="hover:text-tinta">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{REGALO.titulo}</li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <Reveal className="min-w-0 md:sticky md:top-24 md:self-start">
          <div ref={foto} className="relative aspect-square overflow-hidden rounded-3xl">
            <FotoProducto
              src={REGALO.foto}
              alt={`${REGALO.nombre}, ${REGALO.detalle.toLowerCase()}`}
              placeholderTitulo={REGALO.nombre}
              sizes="(min-width: 1344px) 624px, (min-width: 768px) 46vw, 100vw"
              priority
              zoom={false}
              cover
              className={agotado ? 'grayscale-[0.6]' : ''}
            />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-tinta px-3.5 py-1.5 text-sm font-bold text-arena shadow-suave">
              <Icon name="regalo" size={16} strokeWidth={2} /> Regalo
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="flex min-w-0 flex-col gap-6">
          <div>
            <ConDestellos>
              <RevealText as="h1" className="text-4xl leading-tight md:text-5xl">
                {palabras.join(' ')} <em className="texto-dorado">{ultima}</em>
              </RevealText>
            </ConDestellos>
            <p className="mt-2 font-serif text-xl text-tinta md:text-2xl">{REGALO.nombreLargo}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Edición especial', REGALO.detalle].map((t) => (
                <p key={t} className="inline-flex rounded-full bg-salvia px-3 py-1 text-xs font-bold text-verde">
                  {t}
                </p>
              ))}
            </div>
            <Gratis apagado={agotado} className="mt-5 text-6xl md:text-7xl" />
            {agotado && <p className="mt-2 text-sm font-bold tracking-wide text-red-800 uppercase">Agotado</p>}
            {/* La condición, en letra chica debajo (la mini Mar de desktop no la tapa) */}
            <p data-evitar-mini-mar className="mt-3 w-fit max-w-md text-sm leading-relaxed text-texto-suave">
              {condicion}
            </p>
          </div>

          <div data-evitar-mini-mar className="max-w-md">
            {agotado ? (
              <button type="button" disabled className="btn btn-primario w-full py-4 text-base opacity-50">
                Agotado
              </button>
            ) : (
              <BotonLoQuiero foto={foto} conEstado claseBoton="py-4 text-base" />
            )}
          </div>

          {/* Lo que dice el flyer de Mar */}
          <ul className="space-y-2.5">
            {REGALO.beneficios.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-[15px] leading-snug text-tinta">
                <Icon name="check" size={18} strokeWidth={2.4} className="mt-0.5 shrink-0 text-verde" />
                {b}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}
