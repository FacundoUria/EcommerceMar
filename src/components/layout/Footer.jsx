import { Link } from 'react-router';
import Icon from '../ui/Icon.jsx';
import Rulos from '../marca/Rulos.jsx';
import { NEGOCIO, whatsappCon } from '../../config/negocio.js';

const LINKS = [
  { to: '/tienda', label: 'Productos' },
  { to: '/rutina', label: 'Rutina' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/carrito', label: 'Carrito' },
];

// Firma del desarrollador (no es el WhatsApp del negocio: es el de Facu)
const FIRMA_WHATSAPP =
  'https://wa.me/5492615668160?text=Hola%20Facu!%20Vi%20tu%20trabajo%20en%20https://dreamhair.ar/%20y%20quiero%20consultarte%20por%20una%20p%C3%A1gina%20web';

/**
 * Footer de borde a borde: degradé arena → salvia con grano. Termina en la línea del copyright y la firma
 * del desarrollador. En mobile, espacio abajo para que no la tapen el bottom nav (7rem; crece con el área
 * segura del iPhone, como el bottom nav) ni una barra fija de la página (`--alto-barra-fija`, useAltoBarraFija).
 */
export default function Footer() {
  return (
    <footer className="fondo-salvia-abajo grano pt-16 pb-[calc(6.25rem+max(0.75rem,env(safe-area-inset-bottom))+var(--alto-barra-fija,0px))] md:pt-24 md:pb-10">
      {/* Rulos que terminan de dibujarse justo al llegar al final de la página */}
      <Rulos variante="footer" hastaElFinal />
      <div className="contenedor text-tinta">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-serif text-4xl md:text-5xl">{NEGOCIO.nombre}</p>
            <p className="text-xs font-bold tracking-[0.28em] text-dorado uppercase">{NEGOCIO.bajada}</p>
          </div>
          <nav aria-label="Pie de página">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <Link className="text-tinta hover:text-verde" to={l.to}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="text-sm text-texto-suave">
            {NEGOCIO.direccion && <p>{NEGOCIO.direccion}</p>}
            {NEGOCIO.horarios && <p>{NEGOCIO.horarios}</p>}
            {/* Links de texto: el WhatsApp principal es mini Mar (desktop) / el botón central del bottom nav (mobile) */}
            <div data-evitar-mini-mar className={`flex flex-wrap gap-x-6 gap-y-2 font-semibold ${NEGOCIO.direccion || NEGOCIO.horarios ? 'mt-4' : ''}`}>
              <a href={whatsappCon()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-tinta transition-colors hover:text-verde">
                <Icon name="whatsapp" size={17} /> WhatsApp
              </a>
              <a href={NEGOCIO.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-tinta transition-colors hover:text-verde">
                <Icon name="instagram" size={17} /> Instagram
              </a>
            </div>
          </div>
        </div>
        <p className="mt-10 border-t border-linea pt-5 text-xs text-texto-suave">
          © {new Date().getFullYear()} {NEGOCIO.nombre} · {NEGOCIO.ciudad}
        </p>
        {/* Firma discreta: texto chico y suave, sin fondo ni verde, para que nadie la confunda con el
            WhatsApp de Mar. min-h-6 = área táctil de 24 px. */}
        <p className="mt-4 text-center text-xs">
          <a
            href={FIRMA_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-6 items-center gap-1.5 text-texto-suave underline-offset-2 transition-colors hover:text-tinta hover:underline"
          >
            Desarrollado por Facundo Uria
            <Icon name="whatsapp" size={12} className="opacity-70" />
            <span className="sr-only">(WhatsApp, se abre en otra pestaña)</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
