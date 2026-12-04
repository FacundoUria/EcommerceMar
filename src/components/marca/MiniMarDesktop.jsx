import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';
import { AnimatePresence, m } from 'motion/react';
import Icon from '../ui/Icon.jsx';
import Destellos from './Destellos.jsx';
import { imgFija, urlImagen } from '../../lib/imagenes.js';

const DESTELLO_GLOBO = [{ x: '-6%', y: '-45%', tam: 11 }];
// El chat guiado va en un chunk aparte (ChatMar.jsx): se pide al tocar a mini Mar y se precarga después del load
const cargarChat = () => import('./ChatMar.jsx');
const Chat = lazy(cargarChat);
const TEXTO = '¿Te ayudo a elegir?';
const ABIERTA_MS = 6000; // a los 6 s se achica
const EASE = [0.22, 1, 0.36, 1];

// Ilustración (assets/marca/mini-mar.png, 451×661): cortada a la derecha y abajo → va pegada a esos bordes.
// Punta del dedo (señala arriba a la izquierda), en fracción del ancho / alto de la imagen.
const ASPECTO = 451 / 661;
const DEDO = { x: 0.062, y: 0.342 };
const ALTO = 300;
const BOTON = 56;
const MARGEN = 24;

// Geometría (px desde la esquina inferior derecha de la pantalla)
const ANCHO = Math.round(ALTO * ASPECTO);
const DEDO_POS = { der: ANCHO * (1 - DEDO.x), abajo: ALTO * (1 - DEDO.y) }; // pegada al borde de abajo
// Botón abierto: a la izquierda y un poco arriba de la punta del dedo. Compacto: en la esquina.
const ABIERTO_POS = { der: DEDO_POS.der + 6, abajo: DEDO_POS.abajo - 4 };
const COMPACTO_POS = { der: MARGEN, abajo: MARGEN };

// Lo que no tiene que tapar: [data-evitar-mini-mar] (letra chica, botones de las promos, mini-card de Skala del
// hero…), con AIRE px de margen alrededor. Abierta, la figura + el botón + el globito; compacta, el botón con la
// carita (asoma 12 px arriba a la izquierda). Cajas en px de la pantalla.
const AIRE = 12;
const cajaDesde = (W, H, der, abajo, ancho, alto) => ({ l: W - der - ancho, r: W - der, t: H - abajo - alto, b: H - abajo });
function zonas(abierta, anchoGlobo) {
  const W = document.documentElement.clientWidth; // sin la barra de scroll (como `fixed right-0`)
  const H = window.innerHeight;
  if (!abierta) return [cajaDesde(W, H, COMPACTO_POS.der, COMPACTO_POS.abajo, BOTON + 12, BOTON + 12)];
  return [
    cajaDesde(W, H, 0, 0, ANCHO, ALTO),
    cajaDesde(W, H, ABIERTO_POS.der, ABIERTO_POS.abajo, BOTON + 10 + anchoGlobo, BOTON),
  ];
}
function tapaAlgo(cajas) {
  return [...document.querySelectorAll('[data-evitar-mini-mar]')].some((el) => {
    const e = el.getBoundingClientRect();
    if (!e.width || !e.height) return false;
    return cajas.some((c) => e.left - AIRE < c.r && e.right + AIRE > c.l && e.top - AIRE < c.b && e.bottom + AIRE > c.t);
  });
}

/**
 * La ilustración dibujada en un <canvas> y no en un <img>: aparece después de la carga y en páginas con
 * poco contenido (/carrito) pasaba a ser el elemento LCP (2.86 → 3.21 s). Un canvas no cuenta para el LCP.
 */
function FiguraCanvas({ ancho, alto }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);
    const img = new Image();
    img.decoding = 'async';
    img.src = urlImagen('/img/marca/mini-mar.webp', canvas.width);
    let vivo = true;
    img.onload = () => {
      if (!vivo) return;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    return () => {
      vivo = false;
    };
  }, [ancho, alto]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ width: ancho, height: alto }}
      className="block drop-shadow-[0_10px_18px_rgb(34_56_43/0.18)]"
    />
  );
}

/**
 * Mini Mar señalando el botón del chat (abajo a la derecha, en todas las páginas) — SOLO DESKTOP.
 * En mobile no hay widget flotante: el chat se abre desde el botón central del bottom nav (MiniMarMobile.jsx).
 * Tocar la figura, el botón o la carita abre el chat (ChatMar.jsx) en una ventana de 400×600 en la
 * esquina; mientras está abierto, la mini Mar flotante se oculta (la de adentro del chat la reemplaza).
 * - NO entra al cargar: en el home, cuando el hero salió de pantalla (scroll > 70% de su alto); en páginas
 *   sin hero, a los 300px de scroll o a los 8 s. Entra desde abajo con un rebote; a su izquierda, donde
 *   apunta el dedo, el botón de WhatsApp y el globito "¿Te ayudo a elegir?".
 * - A los 6 s se achica: queda el botón en la esquina con su carita. Hover (mouse) la vuelve a mostrar;
 *   tocar la carita abre el chat.
 * - Nunca tapa lo marcado con [data-evitar-mini-mar] (letra chica y botones de las promos, card del regalo, mini-card
 *   de Skala del hero…): abierta, si la figura o el globito lo pisan, se achica en el acto (y el hover no la vuelve
 *   a abrir encima); compacta, el botón se esconde mientras dure la superposición.
 * - Con el footer en pantalla se achica sola (no tapa los links del footer).
 * - Oculta con el carrito, el quick view o los filtros abiertos (<html data-overlay="abierto">).
 * - Movimiento reducido: sin desplazamientos (MotionConfig reducedMotion="user"), solo fades.
 * Solo transform + opacity. La imagen se pide recién después del `load` (no compite con el LCP) y va en
 * un canvas (no se vuelve el elemento LCP).
 */
export default function MiniMarDesktop() {
  const alto = ALTO;
  const boton = BOTON;
  const { pathname } = useLocation();
  const [montada, setMontada] = useState(false);
  const [abierta, setAbierta] = useState(true);
  const [tapando, setTapando] = useState(false); // compacta encima de algo que no debe tapar
  const [chat, setChat] = useState(false); // ventana de chat abierta
  const timer = useRef(null);
  const imagen = useRef(null);
  const globo = useRef(null);
  const anchoGlobo = () => globo.current?.offsetWidth ?? 170;

  // La imagen se baja después del load y antes de mostrarla (el canvas no tiene "cargando": entraría vacío)
  useEffect(() => {
    const precargar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const img = new Image();
      img.src = urlImagen('/img/marca/mini-mar.webp', Math.round(ALTO * ASPECTO * dpr));
      imagen.current = img.decode().catch(() => {});
      cargarChat();
    };
    if (document.readyState === 'complete') precargar();
    else window.addEventListener('load', precargar, { once: true });
    return () => window.removeEventListener('load', precargar);
  }, []);

  // Cuándo entra: NO al cargar. Con hero ([data-hero], el home): cuando se scrolleó más del 70% de su
  // alto. Sin hero: a los 300px de scroll o a los 8 s en la página, lo que pase primero.
  useEffect(() => {
    if (montada) return;
    let hecho = false;
    const mostrar = () => {
      if (hecho) return;
      hecho = true;
      const listo = () =>
        (imagen.current ?? Promise.resolve()).then(() => {
          setAbierta(!tapaAlgo(zonas(true, anchoGlobo()))); // entra compacta si abierta taparía algo
          setMontada(true);
        });
      if (document.readyState === 'complete') listo();
      else window.addEventListener('load', () => setTimeout(listo, 50), { once: true });
    };
    const chequear = () => {
      const hero = document.querySelector('[data-hero]');
      if (hero ? window.scrollY > hero.offsetHeight * 0.7 : window.scrollY > 300) mostrar();
    };
    const t = setTimeout(() => !document.querySelector('[data-hero]') && mostrar(), 8000);
    window.addEventListener('scroll', chequear, { passive: true });
    chequear();
    return () => {
      clearTimeout(t);
      window.removeEventListener('scroll', chequear);
    };
  }, [montada, pathname]);

  const cerrarEn = useCallback((ms) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAbierta(false), ms);
  }, []);
  // Chat abierto: la mini Mar flotante se oculta; al cerrarlo vuelve compacta (botón con su carita)
  const abrirChat = () => {
    clearTimeout(timer.current);
    setAbierta(false);
    setChat(true);
  };
  const cerrarChat = useCallback(() => setChat(false), []);
  // Cambio de página (links del chat) → se cierra
  useEffect(() => {
    setChat(false);
  }, [pathname]);
  const abrir = (ms) => {
    if (tapaAlgo(zonas(true, anchoGlobo()))) return; // abierta taparía algo marcado: queda compacta
    setAbierta(true);
    if (ms) cerrarEn(ms);
    else clearTimeout(timer.current);
  };

  useEffect(() => {
    if (montada) cerrarEn(ABIERTA_MS);
    return () => clearTimeout(timer.current);
  }, [montada, cerrarEn]);

  // Con el footer en pantalla se achica sola (no tapa sus links). Con hover se puede volver a abrir.
  const [conFooter, setConFooter] = useState(false);
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setConFooter(e.isIntersecting), { rootMargin: '0px 0px -40px 0px' });
    io.observe(footer);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!conFooter) return;
    clearTimeout(timer.current);
    setAbierta(false);
  }, [conFooter, montada]);

  // Lo marcado con data-evitar-mini-mar siempre queda a la vista: abierta y encima de algo → se achica (y queda
  // compacta: no rebota al seguir scrolleando); compacta y encima de algo → el botón se esconde mientras dure.
  useEffect(() => {
    if (!montada) return;
    let raf = 0;
    const chequear = () => {
      raf = 0;
      if (!abierta) {
        setTapando(tapaAlgo(zonas(false)));
        return;
      }
      setTapando(false);
      if (tapaAlgo(zonas(true, anchoGlobo()))) {
        clearTimeout(timer.current);
        setAbierta(false);
      }
    };
    const programar = () => !raf && (raf = requestAnimationFrame(chequear));
    chequear();
    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar);
    const id = setInterval(programar, 1000); // la card también se mueve sola (flota, parallax)
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
      window.removeEventListener('scroll', programar);
      window.removeEventListener('resize', programar);
    };
  }, [montada, abierta, pathname]);

  if (!montada) return null;

  const ancho = ANCHO;
  const pie = 0; // pegada al borde de abajo
  const abiertoPos = ABIERTO_POS;
  const dx = ABIERTO_POS.der - COMPACTO_POS.der; // cuánto se corre a la derecha al achicarse
  const dy = ABIERTO_POS.abajo - COMPACTO_POS.abajo; // y hacia abajo

  const hover = {
    onPointerEnter: (e) => e.pointerType === 'mouse' && !chat && abrir(0),
    onPointerLeave: (e) => e.pointerType === 'mouse' && cerrarEn(1200),
  };

  return (
    <div
      className="pointer-events-none fixed right-0 bottom-0 z-[29] transition-[opacity,visibility] duration-300 in-data-[overlay=abierto]:invisible in-data-[overlay=abierto]:opacity-0"
      data-mini-mar
    >
      {/* La figura: tocarla abre el chat */}
      <m.div
        aria-hidden="true"
        onClick={abrirChat}
        {...hover}
        className={`absolute right-0 block cursor-pointer ${abierta ? 'pointer-events-auto' : 'pointer-events-none'}`}
        style={{ bottom: pie, width: ancho, height: alto }}
        initial={{ y: '105%', opacity: 0 }}
        animate={abierta ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
        transition={
          abierta
            ? { y: { type: 'spring', bounce: 0.38, duration: 0.85 }, opacity: { duration: 0.35 } }
            : { y: { duration: 0.5, ease: EASE }, opacity: { duration: 0.35, delay: 0.15 } }
        }
      >
        <FiguraCanvas ancho={ancho} alto={alto} />
      </m.div>

      {/* Botón + globito + carita: se mueven juntos entre la posición "abierta" y la esquina */}
      <m.div
        className="absolute"
        style={{ right: abiertoPos.der, bottom: abiertoPos.abajo, width: boton, height: boton }}
        initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
        animate={{ x: abierta ? 0 : dx, y: abierta ? 0 : dy, opacity: tapando || chat ? 0 : 1, scale: 1 }}
        transition={{
          x: { duration: 0.6, ease: EASE },
          y: { duration: 0.6, ease: EASE },
          opacity: { duration: 0.3, delay: tapando || chat ? 0 : 0.25 },
          scale: { type: 'spring', bounce: 0.45, duration: 0.6, delay: 0.25 },
        }}
        {...hover}
      >
        <button
          type="button"
          onClick={abrirChat}
          aria-expanded={chat}
          aria-haspopup="dialog"
          aria-label={`${TEXTO} Abrir el chat con Mar`}
          className={`${tapando || chat ? 'pointer-events-none' : 'pointer-events-auto'} relative flex size-full items-center justify-center rounded-full text-arena shadow-flotante transition hover:scale-105 active:scale-95`}
          style={{ backgroundImage: 'linear-gradient(135deg, #3e6450 0%, #2f5240 100%)' }}
        >
          <span className="pulso absolute inset-0 rounded-full" aria-hidden="true" />
          <Icon name="chat" size={27} strokeWidth={2} />
        </button>

        {/* Globito, a la izquierda del botón */}
        <m.span
          ref={globo}
          aria-hidden="true"
          className="absolute top-1/2 right-[calc(100%+0.6rem)] -translate-y-1/2 rounded-2xl rounded-br-md bg-crema-card px-3.5 py-2 text-[13px] font-bold whitespace-nowrap text-tinta shadow-flotante ring-1 ring-linea"
          initial={{ opacity: 0, x: 8 }}
          animate={abierta ? { opacity: 1, x: 0 } : { opacity: 0, x: 8 }}
          transition={{ duration: 0.35, ease: EASE, delay: abierta ? 0.55 : 0 }}
        >
          {TEXTO}
          <Destellos puntos={DESTELLO_GLOBO} />
        </m.span>

        {/* Carita (modo compacto): tocarla abre el chat */}
        <m.button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={abrirChat}
          className={`absolute -top-3 -left-3 size-8 overflow-hidden rounded-full bg-arena shadow-suave ring-2 ring-crema-card ${abierta || tapando || chat ? 'pointer-events-none' : 'pointer-events-auto'}`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={abierta ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: EASE, delay: abierta ? 0 : 0.35 }}
        >
          <img {...imgFija('/img/marca/mini-mar-cara.webp', 32)} alt="" width="192" height="192" className="size-full object-cover" />
        </m.button>
      </m.div>

      {/* Ventana de chat en la esquina (portal: por encima del header) */}
      {createPortal(
        <AnimatePresence>
          {chat && (
            <Suspense key="chat" fallback={null}>
              <Chat modo="ventana" onClose={cerrarChat} />
            </Suspense>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
