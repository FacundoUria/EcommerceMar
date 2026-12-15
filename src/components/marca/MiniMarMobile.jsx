import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';
import { AnimatePresence, m } from 'motion/react';
import Icon from '../ui/Icon.jsx';
import Destellos from './Destellos.jsx';
import { imgFija } from '../../lib/imagenes.js';

// El chat va en un chunk aparte: se pide al tocar el botón y se precarga cuando el navegador está ocioso
// después del load.
const cargarChat = () => import('./ChatMar.jsx');
const Chat = lazy(cargarChat);
const ASOMA_MS = 3000; // cuánto se ve el globito
const PAUSA_MS = 700; // asoma cuando deja de scrollear este tanto (no en pleno movimiento)
const CLAVE_ASOMO = 'dh-asomo';
const EASE = [0.22, 1, 0.36, 1];
const DESTELLO_GLOBO = [{ x: '-8%', y: '-50%', tam: 10 }];

/** Corre `fn` cuando el navegador está ocioso, después del load (Safari no tiene requestIdleCallback). */
function enIdle(fn) {
  const correr = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 2000));
  if (document.readyState === 'complete') correr();
  else window.addEventListener('load', correr, { once: true });
}

/** ¿Primera vez en la sesión? (con try/catch: sin sessionStorage, no asoma) */
function primeraVez() {
  try {
    if (sessionStorage.getItem(CLAVE_ASOMO)) return false;
    sessionStorage.setItem(CLAVE_ASOMO, '1');
    return true;
  } catch {
    return false;
  }
}


/**
 * Mini Mar en mobile (en desktop está el widget flotante de MiniMar.jsx). Es el botón central del
 * bottom nav: tocarlo abre el chat de mini Mar (ChatMar.jsx: bottom sheet al 85% del alto; el bottom nav
 * se esconde mientras está abierto). Se cierra con la X del chat, tocando afuera o con Esc.
 * - La primera vez de la sesión, cuando ya bajó del hero (o a los 300px / 8 s en páginas sin hero) y
 *   recién cuando deja de scrollear, el botón da un saltito y le sale arriba un globito chico "¿Te ayudo a
 *   elegir?" (~3 s; si vuelve a scrollear, se va en el acto). Pegado al botón, sobre el borde de la barra:
 *   casi no pisa las cards (antes asomaba la figura hasta la cintura y el globito iba a su izquierda,
 *   encima de los nombres de los productos).
 * - Movimiento reducido: el globito aparece y desaparece con fade (MotionConfig anula los desplazamientos).
 */
export default function BotonMarMobile() {
  const [estado, setEstado] = useState('cerrada'); // 'cerrada' | 'abierta' | 'asomando'
  const { pathname } = useLocation();
  const abierta = estado === 'abierta';
  const asomando = estado === 'asomando';
  const estadoRef = useRef(estado);
  useEffect(() => {
    estadoRef.current = estado;
  }, [estado]);

  const abrir = useCallback(() => setEstado('abierta'), []);
  const cerrar = useCallback(() => setEstado('cerrada'), []);

  // En idle después del load: el chunk del chat (así no espera cuando se abre)
  useEffect(() => enIdle(cargarChat), []);

  // Cambio de página → se cierra
  useEffect(() => cerrar(), [pathname, cerrar]);

  // Abierta: Esc, bloqueo de scroll y foco los maneja el chat (ChatMar.jsx)

  // Asomo de la primera vez: al bajar del hero (home) o a los 300px / 8 s en páginas sin hero, y recién
  // cuando deja de scrollear (PAUSA_MS)
  const asomoHecho = useRef(false);
  const timerAsomo = useRef(0);
  useEffect(() => () => clearTimeout(timerAsomo.current), []);
  useEffect(() => {
    if (asomoHecho.current) return;
    let listo = false;
    let pausa = 0;
    const asomar = () => {
      if (asomoHecho.current) return;
      asomoHecho.current = true;
      // Si ya abrió el chat, no hace falta asomar (y no se lo cierra)
      if (estadoRef.current !== 'cerrada' || !primeraVez() || document.documentElement.dataset.overlay) return;
      setEstado('asomando');
      timerAsomo.current = setTimeout(() => setEstado((e) => (e === 'asomando' ? 'cerrada' : e)), ASOMA_MS);
    };
    const esperarPausa = () => {
      clearTimeout(pausa);
      pausa = setTimeout(asomar, PAUSA_MS);
    };
    const chequear = () => {
      if (!listo) {
        const hero = document.querySelector('[data-hero]');
        listo = hero ? window.scrollY > hero.offsetHeight * 0.7 : window.scrollY > 300;
      }
      if (listo) esperarPausa();
    };
    const t = setTimeout(() => {
      if (document.querySelector('[data-hero]')) return;
      listo = true;
      esperarPausa();
    }, 8000);
    window.addEventListener('scroll', chequear, { passive: true });
    return () => {
      clearTimeout(t);
      clearTimeout(pausa);
      window.removeEventListener('scroll', chequear);
    };
  }, [pathname]);

  // Si vuelve a scrollear mientras está el globito, se va en el acto: nunca queda encima de lo que quiere ver
  useEffect(() => {
    if (!asomando) return;
    const desde = window.scrollY;
    const irse = () => Math.abs(window.scrollY - desde) > 24 && setEstado((e) => (e === 'asomando' ? 'cerrada' : e));
    window.addEventListener('scroll', irse, { passive: true });
    return () => window.removeEventListener('scroll', irse);
  }, [asomando]);

  return (
    <li className="flex flex-1 items-center justify-center self-stretch">
      {/* Al asomar, el botón da un saltito (con movimiento reducido, quieto) */}
      <m.span
        className="relative"
        animate={asomando ? { y: [0, -7, 0, -3, 0] } : { y: 0 }}
        transition={asomando ? { duration: 0.9, ease: 'easeOut', times: [0, 0.3, 0.6, 0.8, 1] } : { duration: 0.2 }}
      >
        {/* Globito chico pegado arriba del botón, con la colita hacia él: tocarlo abre el chat */}
        <AnimatePresence>
          {asomando && (
            <m.div
              key="globo"
              className="absolute bottom-[calc(100%+4px)] left-1/2 z-10 -translate-x-1/2"
              style={{ transformOrigin: '50% 100%' }}
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.92, transition: { duration: 0.2 } }}
              transition={{ duration: 0.35, ease: EASE, delay: 0.15 }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={abrir}
                className="relative block rounded-full bg-crema-card px-3 py-1.5 text-xs leading-tight font-bold whitespace-nowrap text-tinta shadow-flotante ring-1 ring-linea"
              >
                ¿Te ayudo a elegir?
                <span className="absolute top-full left-1/2 size-2.5 -translate-x-1/2 -translate-y-[5px] rotate-45 border-r border-b border-linea bg-crema-card" />
                <Destellos puntos={DESTELLO_GLOBO} />
              </button>
            </m.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => (abierta ? cerrar() : abrir())}
          aria-expanded={abierta}
          aria-label={abierta ? 'Cerrar el chat con Mar' : '¿Te ayudo a elegir? Abrir el chat con Mar'}
          // Fondo arena (por la transparencia del avatar); verde solo cuando muestra la X
          className="relative flex size-[3.6rem] items-center justify-center overflow-hidden rounded-full border-4 border-arena bg-arena shadow-flotante transition active:scale-90"
          style={abierta ? { backgroundImage: 'linear-gradient(135deg, #3e6450 0%, #2f5240 100%)' } : undefined}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {abierta ? (
              <m.span key="x" initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }} transition={{ duration: 0.3 }} className="text-arena">
                <Icon name="cerrar" size={24} strokeWidth={2.4} />
              </m.span>
            ) : (
              <m.img
                key="cara"
                {...imgFija('/img/marca/mini-mar-cara.webp', 50)} // avatar dedicado: cara centrada, llena el círculo
                alt=""
                width="192"
                height="192"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.3 }}
                className="size-full object-cover"
              />
            )}
          </AnimatePresence>
        </button>
        {/* Globito de chat en la esquina del círculo */}
        {!abierta && (
          // Badge chico (18px) sobre el borde del círculo, abajo a la derecha: fuera de la cara
          <span aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 flex size-[18px] items-center justify-center rounded-full bg-verde text-arena ring-2 ring-arena">
            <Icon name="chat" size={11} strokeWidth={2.4} />
          </span>
        )}
      </m.span>
      {createPortal(
        <AnimatePresence>
          {abierta && (
            <Suspense key="chat" fallback={null}>
              <Chat modo="sheet" onClose={cerrar} />
            </Suspense>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </li>
  );
}
