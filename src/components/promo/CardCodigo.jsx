// Card de una promo de servicios con código (vouchers de Navidad, Descuentos de verano), como las de los flyers de Mar.
import { useState } from 'react';
import Icon from '../ui/Icon.jsx';
import Precio from '../ui/Precio.jsx';
import Roll from '../ui/Roll.jsx';
import { copiarTexto } from '../../lib/copiar.js';
import { formatPrecio } from '../../lib/format.js';

/**
 * Marco dorado fino, el nombre en bordó, qué trae, "Antes" tachado y el precio en una cinta dorada; abajo el código
 * con «Copiar» y el botón a WhatsApp con el mensaje armado. No pasa por el carrito ni por envíos.
 * `item`: { nombre, detalle, precio, antes, codigo }; `adornos`: lo de las esquinas (acebo, hojas), decorativo.
 */
export default function CardCodigo({ item, nivel = 3, adornos = null, href, boton, etiqueta }) {
  const Titulo = `h${nivel}`;
  const [copiado, setCopiado] = useState(null); // null | 'ok' | 'error'
  const copiar = async () => {
    setCopiado((await copiarTexto(item.codigo)) ? 'ok' : 'error');
    setTimeout(() => setCopiado(null), 2500);
  };
  return (
    <article className="card relative flex h-full flex-col items-center overflow-hidden rounded-3xl px-5 pt-8 pb-5 text-center md:px-8 md:pt-10 md:pb-7">
      {/* Toque del flyer: filete dorado por dentro y los adornos de cada promo en las esquinas */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[1.1rem] border border-dorado/30" />
      {adornos}

      <Titulo className="relative px-6 font-serif text-2xl leading-tight tracking-wide text-balance text-bordo uppercase md:text-[1.75rem]">{item.nombre}</Titulo>
      {/* "c/ células" no se separa en dos renglones */}
      <p className="mt-2 max-w-xs text-[17px] leading-snug text-balance text-tinta md:max-w-md">{item.detalle.replaceAll('c/ ', 'c/\u00a0')}</p>

      {/* Precio, código y botón abajo de todo: en desktop las dos cards los tienen a la misma altura */}
      <p className="precio mt-auto pt-4 text-[15px] text-texto-suave">
        Antes <s className="decoration-[1.5px]">{formatPrecio(item.antes)}</s>
      </p>
      <span className="cinta-precio mt-1.5 px-10 py-1.5 md:px-12">
        <Precio valor={item.precio} className="text-3xl text-bordo md:text-4xl" />
      </span>

      {/* El código va en el mensaje de WhatsApp; acá, a la vista y para copiar */}
      <div className="mt-5 flex w-full max-w-sm items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-dorado/45 bg-arena px-4 py-2.5 text-left">
        <p className="min-w-0">
          <span className="block text-[11px] font-bold tracking-[0.18em] text-dorado uppercase">Código</span>
          {/* Código de más de una palabra ("TRATAMIENTO VERANO"): más chico, se corta solo entre palabras */}
          <span className={`block leading-tight font-extrabold text-bordo ${item.codigo.length > 10 ? 'text-[17px] tracking-[0.05em]' : 'text-xl tracking-[0.08em]'}`}>{item.codigo}</span>
        </p>
        <button
          type="button"
          onClick={copiar}
          aria-label={`Copiar código ${item.codigo}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-verde/30 bg-crema-card px-3 py-1.5 text-sm font-semibold text-verde transition hover:bg-salvia active:scale-95"
        >
          <Icon name={copiado === 'ok' ? 'check' : 'copiar'} size={16} strokeWidth={2} />
          {copiado === 'ok' ? '¡Copiado!' : copiado === 'error' ? 'No se pudo' : 'Copiar'}
        </button>
        <span role="status" className="sr-only">
          {copiado === 'ok' ? `Código ${item.codigo} copiado` : ''}
        </span>
      </div>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={etiqueta}
        data-evitar-mini-mar // la mini Mar (desktop) no tapa el botón
        className="btn btn-primario btn-bordo mt-5 w-full max-w-sm py-3.5 text-base"
      >
        <Roll>
          <Icon name="whatsapp" size={18} /> {boton}
        </Roll>
      </a>
    </article>
  );
}
