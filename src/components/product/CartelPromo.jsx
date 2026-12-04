/**
 * Cartel de promo sobre la foto ("Black Friday", "Lanzamiento"): píldora tinta con letra arena, en la paleta de la
 * marca (nada de negro neón). El corazón negro, solo en el Black Friday; las otras, un destello. Solo se dibuja
 * con promo vigente.
 */
export default function CartelPromo({ promo, className = '' }) {
  if (!promo) return null;
  const icono = /black/i.test(promo.nombre) ? '🖤' : '✨';
  return (
    <span
      className={`pointer-events-none inline-flex items-center gap-1.5 rounded-full whitespace-nowrap bg-tinta px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-arena uppercase shadow-suave ${className}`}
    >
      <span aria-hidden="true">{icono}</span>
      {promo.nombre}
    </span>
  );
}
