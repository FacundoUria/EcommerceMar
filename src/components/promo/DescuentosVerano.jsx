// «Descuentos de verano» (config/verano.js): promo de servicios de enero. Misma estructura que los vouchers de
// Navidad (CardCodigo, Flyer) con la estética de su flyer: crema, dorado, bordó y hojas. Chunk aparte: el inicio y
// /servicios lo piden solo mientras dura.
import { useState } from 'react';
import Icon from '../ui/Icon.jsx';
import Reveal, { cascada } from '../ui/Reveal.jsx';
import RevealText from '../ui/RevealText.jsx';
import Roll from '../ui/Roll.jsx';
import { ConDestellos } from '../marca/Destellos.jsx';
import CardCodigo from './CardCodigo.jsx';
import Flyer from './Flyer.jsx';
import { VERANO, mensajeVerano } from '../../config/verano.js';
import { whatsappCon } from '../../config/negocio.js';
import { useIrAlAncla } from '../../hooks/useIrAlAncla.js';

/** `enInicio`: sección de borde a borde con su fondo crema; si no (/servicios), dentro del contenedor de la página. */
export default function DescuentosVerano({ enInicio = false }) {
  const [flyer, setFlyer] = useState(false);
  useIrAlAncla('verano');
  const corte = VERANO.titulo.lastIndexOf(' ');
  return (
    <section
      id="verano"
      aria-labelledby="verano-titulo"
      className={`relative isolate scroll-mt-16 md:scroll-mt-20 ${enInicio ? 'fondo-verano overflow-hidden pt-8 pb-12 md:pt-12 md:pb-16' : 'mt-6 md:mt-8'}`}
    >
      {enInicio && <Hojas className="absolute -top-2 right-0 -z-10 w-32 -scale-x-100 opacity-60 md:w-56" />}
      <div className={enInicio ? 'contenedor' : ''}>
        <Reveal>
          <ConDestellos>
            <RevealText as="h2" id="verano-titulo" className="text-4xl leading-tight text-bordo md:text-5xl">
              {VERANO.titulo.slice(0, corte)} <em className="texto-dorado">{VERANO.titulo.slice(corte + 1)}</em>
            </RevealText>
          </ConDestellos>
          <p className="mt-2 font-serif text-xl leading-snug text-tinta md:text-2xl">{VERANO.bajada}</p>
          <p className="mt-3 inline-flex items-start gap-2 rounded-2xl bg-crema-card/80 px-3.5 py-2 text-[15px] leading-snug font-semibold text-bordo ring-1 ring-bordo/15">
            <Icon name="reloj" size={18} strokeWidth={1.8} className="mt-px shrink-0" />
            {VERANO.aviso}
          </p>
          <div className="mt-3">
            <button type="button" onClick={() => setFlyer(true)} className="btn btn-borde px-5 py-2.5 text-[15px]">
              <Roll>
                <Icon name="ojo" size={17} /> Ver flyer
              </Roll>
            </button>
          </div>
        </Reveal>

        <ul className="mt-7 grid gap-4 md:mt-9 md:grid-cols-2 md:gap-6">
          {VERANO.descuentos.map((d, i) => (
            <Reveal as="li" key={d.id} delay={cascada(i)} className="min-w-0">
              <CardCodigo
                item={d}
                nivel={3}
                adornos={
                  <>
                    <Hojas className="absolute top-2 left-2 w-16 md:w-24" />
                    <Hojas className="absolute top-2 right-2 w-16 -scale-x-100 md:w-24" />
                    <Hojas className="absolute bottom-2 left-2 hidden w-24 -scale-y-100 md:block" />
                    <Hojas className="absolute right-2 bottom-2 hidden w-24 rotate-180 md:block" />
                  </>
                }
                href={whatsappCon(mensajeVerano(d))}
                boton={VERANO.boton}
                etiqueta={`Reservar ${d.nombre} por WhatsApp`}
              />
            </Reveal>
          ))}
        </ul>
        {/* La mini Mar de desktop nunca lo tapa (w-fit: la caja mide lo que el texto) */}
        <p data-evitar-mini-mar className="mt-4 w-fit text-sm leading-snug text-texto-suave">
          {VERANO.pie}
        </p>
      </div>
      <Flyer abierto={flyer} onClose={() => setFlyer(false)} src={VERANO.flyer} alt={VERANO.flyerAlt} etiqueta="Flyer de los descuentos de verano" />
    </section>
  );
}

const HOJA = 'M0 0Q5-4.5 13 0Q5 4.5 0 0Z';

/** Ramita que sale de la esquina a lo largo del borde de arriba, con hojitas de a pares. */
function Ramita() {
  return (
    <>
      <path d="M22 12Q56 20 92 9" />
      {[34, 47, 60, 73].map((x) => (
        <g key={x} transform={`translate(${x} 14.5)`}>
          <path d={HOJA} transform="rotate(-38)" />
          <path d={HOJA} transform="rotate(34)" />
        </g>
      ))}
      <path d={HOJA} transform="translate(86 11) rotate(-16)" />
    </>
  );
}

/** Adorno de esquina (arriba a la izquierda) como los del flyer: hoja de palmera y dos ramitas, en línea dorada. */
function Hojas({ className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={`pointer-events-none text-[#c9a24f] ${className}`} aria-hidden="true" focusable="false">
      <g fill="#e9cf94" fillOpacity=".28" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <Ramita />
        <g transform="matrix(0 1 1 0 0 0)">
          <Ramita />
        </g>
        {/* Palmera: nervadura en diagonal y hojas largas que se achican hacia la punta */}
        <g transform="translate(9 9) rotate(45)">
          {[8, 14, 20, 26, 32, 38].map((x, i) => (
            <g key={x} transform={`translate(${x} 0) scale(${1.65 - i * 0.17} ${1 - i * 0.08})`}>
              <path d={HOJA} transform="rotate(-48)" />
              <path d={HOJA} transform="rotate(48)" />
            </g>
          ))}
          <path d={HOJA} transform="translate(43 0)" />
          <path d="M0 0H44" fill="none" />
        </g>
      </g>
    </svg>
  );
}
