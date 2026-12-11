// «Ver flyer» de los vouchers de regalo: el flyer de Mar a pantalla completa (lightbox). Va en el chunk de
// EspecialNavidad; la imagen se pide recién al abrirlo. Se cierra con la X, tocando afuera o con Esc.
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import Icon from '../ui/Icon.jsx';
import { NAVIDAD } from '../../config/navidad.js';
import { fuenteImagen, infoImagen } from '../../lib/imagenes.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { useBloquearScroll } from '../../hooks/useBloquearScroll.js';
import { useOcultarBottomNav } from '../../hooks/useOcultarBottomNav.js';

const EASE = [0.22, 1, 0.36, 1];

export default function FlyerVouchers({ abierto, onClose }) {
  return createPortal(<AnimatePresence>{abierto && <Lightbox onClose={onClose} />}</AnimatePresence>, document.body);
}

function Lightbox({ onClose }) {
  const ref = useRef(null);
  useFocusTrap(ref, onClose, true, { enfocarContenedor: true });
  useBloquearScroll();
  useOcultarBottomNav(); // oculta el bottom nav y la mini Mar
  const { src, srcSet } = fuenteImagen(NAVIDAD.flyer, 720);
  const [ancho, alto] = infoImagen(NAVIDAD.flyer)?.o ?? [720, 1280];
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 md:p-8">
      <m.div
        className="absolute inset-0 bg-tinta/85 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <m.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Flyer de los vouchers de regalo"
        tabIndex={-1}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative outline-none"
      >
        {/* Lo más grande que entre en la pantalla sin deformarse (9:16) */}
        <img
          src={src}
          srcSet={srcSet}
          sizes={`min(calc(100vw - 2rem), calc((100dvh - 2rem) * ${ancho / alto}))`}
          alt={NAVIDAD.flyerAlt}
          width={ancho}
          height={alto}
          decoding="async"
          className="block h-auto max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-2rem)] rounded-2xl shadow-flotante md:max-h-[calc(100dvh-4rem)]"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar el flyer"
          className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full bg-crema-card/90 text-tinta shadow-suave backdrop-blur transition hover:bg-crema-card active:scale-90"
        >
          <Icon name="cerrar" size={22} />
        </button>
      </m.div>
    </div>
  );
}
