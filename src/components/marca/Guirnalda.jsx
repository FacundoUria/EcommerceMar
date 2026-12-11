// Guirnalda de luces que cuelga del borde de abajo del header (solo en diciembre: DECORACION_NAVIDAD de
// config/navidad.js; la monta Header.jsx). Liviana: SVG como fondo repetido de 4 capas (el cable y 3 grupos de
// lamparitas), sin imágenes ni librerías. Las lamparitas titilan cambiando solo la opacidad de su capa (compositor,
// sin repintar); con movimiento reducido quedan quietas y prendidas (index.css, .guirnalda-luces).
// pointer-events: none y fuera del header: no tapa el menú, el buscador ni el carrito.

const ANCHO = 96; // px de cada tramo (dos curvas del cable con 3 lamparitas cada una)
const ALTO = 20;

// Altura del cable en x (dos curvas cuadráticas de 48 px que bajan 7 px en el medio)
const yCable = (x) => {
  const t = (x % 48) / 48;
  return 1.5 + 23 * t * (1 - t);
};

/** Lamparita colgando del cable en x: halo suave, portalámparas y la luz. */
const lamparita = (x, color) => {
  const y = yCable(x);
  const cy = y + 5.6;
  return (
    `<circle cx='${x}' cy='${cy}' r='5.2' fill='${color}' fill-opacity='.22'/>` +
    `<rect x='${x - 1.3}' y='${y - 0.2}' width='2.6' height='2.6' rx='.6' fill='#5b4a2a'/>` +
    `<ellipse cx='${x}' cy='${cy}' rx='2.3' ry='3.3' fill='${color}'/>` +
    `<ellipse cx='${x - 0.7}' cy='${cy - 1.2}' rx='.6' ry='1' fill='#fff' fill-opacity='.6'/>`
  );
};

const svg = (contenido) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${ANCHO}' height='${ALTO}' viewBox='0 0 ${ANCHO} ${ALTO}'>${contenido}</svg>`,
  )}")`;

const ROJO = '#c23a45';
const DORADO = '#e3b84f';
const CALIDA = '#fff1c9';
const VERDE = '#74b08a';

const CABLE = svg(`<path d='M0 1.5Q24 13 48 1.5Q72 13 96 1.5' fill='none' stroke='#7e602b' stroke-opacity='.7' stroke-width='1.1'/>`);
// 3 grupos que titilan desfasados (cada uno con 2 lamparitas por tramo)
const GRUPOS = [
  svg(lamparita(12, ROJO) + lamparita(60, VERDE)),
  svg(lamparita(24, DORADO) + lamparita(72, ROJO)),
  svg(lamparita(36, CALIDA) + lamparita(84, DORADO)),
];
const DESFASES = ['0s', '-1.2s', '-2.4s'];

const capa = (imagen) => ({
  backgroundImage: imagen,
  backgroundSize: `${ANCHO}px ${ALTO}px`,
  backgroundRepeat: 'repeat-x',
  backgroundPosition: 'center 0',
});

/** `oculta`: el header se escondió al scrollear (la guirnalda se desvanece con él). */
export default function Guirnalda({ oculta = false }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-full h-5 transition-opacity duration-300 ${oculta ? 'opacity-0' : ''}`}
    >
      <div className="absolute inset-0" style={capa(CABLE)} />
      {GRUPOS.map((g, i) => (
        <div key={i} className="guirnalda-luces absolute inset-0" style={{ ...capa(g), animationDelay: DESFASES[i] }} />
      ))}
    </div>
  );
}
