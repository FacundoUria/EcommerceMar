// Arma los objetos del catálogo tal cual los usa la web desde las filas de Supabase (las mismas del respaldo
// src/data/respaldo-catalogo.json): la UI no se entera de dónde vienen. Lo usan el service, el panel (precio
// de la lista) y, con productoLocal / servicioLocal, products.js para los scripts.

import { ahoraPromo, vigente } from './promo.js';
import { COLOR_A_COORDINAR, COLOR_UNICO } from '../config/color.js';

const img = (carpeta, nombre) => `/img/${carpeta}/${nombre}.webp`;

/**
 * Producto de la web. `imagen`: su foto; cada variante trae { nombre, precio, imagen } con null = la del
 * producto. Precio base: el del producto o, si solo lo traen las variantes, el más bajo de ellas. Con
 * variantes de precios distintos, el producto vale el más bajo y `desde` = true ("Desde $ X").
 * Los campos opcionales (marca, tamaño, alias, destacado, activo: false) solo aparecen si tienen valor.
 */
function armarProducto({ id, nombre, nombreCorto, marca, tamano, categoria, paso, precio, alias, destacado, activo, agotado, imagen, galeria, variantes, promo, incluye, elecciones, perfumado, llavero, edicionLimitada }) {
  // Promo vigente (ver promoDe): con precio promo, ese precio va para todo el producto (también sus variantes)
  const enPromo = promo?.precio != null;
  const propios = variantes.map((v) => v.precio).filter((x) => x != null);
  const base = enPromo ? promo.precio : (precio ?? (propios.length ? Math.min(...propios) : null));
  // propia: la variante tiene foto suya (la galería de /producto muestra solo esas además de la principal).
  // color: '#rrggbb' si la variante es un color (Mar lo marca en /admin)
  const vs = variantes.map((v) => ({
    nombre: v.nombre,
    imagen: v.imagen || imagen,
    propia: !!v.imagen,
    precio: enPromo ? base : (v.precio ?? base),
    ...(v.color && { color: v.color }),
    ...(v.agotado && { agotado: true }), // sin stock: se ve tachada y no se puede elegir
  }));
  const precios = vs.map((v) => v.precio).filter((x) => x != null);
  return {
    // promo: { nombre (el cartel), hasta } y precioAntes (tachado). Solo mientras está vigente.
    ...(promo && { promo: { nombre: promo.nombre, hasta: promo.hasta } }),
    ...(promo?.antes != null && { precioAntes: promo.antes }),
    // Kits: qué trae (renglones) y qué se elige al comprarlo ([{ titulo, clave, opciones }])
    ...(incluye?.length && { incluye }),
    ...(elecciones?.length && { elecciones }),
    id,
    nombre,
    nombreCorto: nombreCorto || nombre,
    ...(marca && { marca }),
    ...(tamano && { tamano }),
    categoria,
    // Paso de /rutina propio (1-4; Mar lo elige en /admin). Sin uno propio, el service le pone el de su categoría.
    ...(paso && { paso }),
    imagen,
    // Más fotos del producto (después de la principal): van en la galería de /producto
    ...(galeria?.length && { galeria }),
    precio: precios.length ? Math.min(...precios) : base,
    desde: new Set(precios).size > 1,
    variantes: vs,
    // Todas sus variantes son colores: la ficha las muestra como cuadraditos de color
    ...(vs.length && vs.every((v) => v.color) && { deColores: true }),
    // "Sin stock" (no se puede agregar ni sale en /rutina): todas sus variantes agotadas, o el producto entero
    // (agotado: interruptor de Mar en /admin; la tienda dice "Sin stock · llega pronto", ver lib/stock.js)
    ...(((vs.length && vs.every((v) => v.agotado)) || agotado) && { sinStock: true }),
    ...(agotado && { agotado: true }),
    // Sin selector de color (config/color.js), solo si ninguna variante es un color: "color a coordinar" o un
    // único color
    ...(!vs.some((v) => v.color) && COLOR_A_COORDINAR.includes(id) && { colorACoordinar: true }),
    ...(!vs.some((v) => v.color) && COLOR_UNICO[id] && { colorUnico: COLOR_UNICO[id] }),
    // Etiquetas (las prende Mar en /admin): "Perfumado: cada color tiene su aroma", "Llavero de regalo"
    // (llavero.colores: "Rosa y Lila" si viene solo en algunos colores; null = en todos) y "Edición limitada"
    ...(perfumado && { perfumado: true }),
    ...(llavero && { llavero }),
    ...(edicionLimitada && { edicionLimitada: true }),
    ...(alias?.length && { alias }),
    ...(destacado && { destacado: true }),
    ...(activo === false && { activo: false }),
  };
}

const porOrden = (a, b) => (a.orden ?? 0) - (b.orden ?? 0);

// ───────── Desde Supabase (filas tal cual las devuelve la API) ─────────

/**
 * Promo vigente de una fila (a la hora de `ahoraPromo`), o null. precio: el promo (null = el de siempre);
 * antes: el tachado (si Mar no lo cargó y hay precio promo, el precio de siempre); hasta: null = sin último día.
 */
export function promoDe(f, t = ahoraPromo()) {
  if (!vigente(f.promo_desde, f.promo_hasta, t)) return null;
  const precio = f.precio_promo ?? null;
  const antes = f.precio_antes ?? (precio != null ? f.precio : null);
  return { nombre: f.promo_nombre?.trim() || 'Promo', hasta: f.promo_hasta, precio, antes: antes != null && antes > (precio ?? f.precio ?? 0) ? antes : null };
}

/** Opciones de un "Elegí…" de kit: las escritas a mano o las variantes de otro producto (`variantesDe`). */
const opcionesDe = (e, filas) =>
  e.variantesDe
    ? [...(filas.find((p) => p.id === e.variantesDe)?.variantes ?? [])].sort(porOrden).map((v) => v.nombre)
    : (e.opciones ?? []).map((o) => String(o).trim()).filter(Boolean);

export const productoDeFila = (f, filas = [], t = ahoraPromo()) => {
  const promo = promoDe(f, t);
  const elecciones = (Array.isArray(f.elecciones) ? f.elecciones : [])
    .map((e) => ({ titulo: e.titulo?.trim() || `Elegí ${e.clave}`, clave: e.clave?.trim() || e.titulo, opciones: opcionesDe(e, filas) }))
    .filter((e) => e.clave && e.opciones.length);
  return armarProducto({
    id: f.id,
    nombre: f.nombre,
    nombreCorto: f.nombre_corto,
    marca: f.marca,
    tamano: f.tamano,
    categoria: f.categoria_id,
    paso: f.paso,
    precio: f.precio,
    alias: f.alias,
    destacado: f.destacado,
    agotado: f.agotado,
    // Kit "solo durante la promo": fuera de fechas, como oculto
    activo: f.activo === false || (f.solo_en_promo && !promo) ? false : f.activo,
    imagen: f.fotos?.[0] ?? img('productos', f.id),
    galeria: (f.fotos ?? []).slice(1),
    variantes: [...(f.variantes ?? [])]
      .sort(porOrden)
      .map((v) => ({ nombre: v.nombre, precio: v.precio, imagen: v.foto, color: v.color_hex, agotado: v.agotado })),
    promo,
    incluye: (f.incluye ?? '').split('\n').map((x) => x.trim()).filter(Boolean),
    elecciones,
    perfumado: f.perfumado,
    llavero: f.llavero_regalo ? { colores: f.llavero_colores?.trim() || null } : null,
    edicionLimitada: f.edicion_limitada,
  });
};

export const categoriaDeFila = (f) => ({ id: f.id, nombre: f.nombre, paso: f.paso ?? null, imagen: f.portada });

export const servicioDeFila = (f) => ({
  id: f.id,
  nombre: f.nombre,
  grupo: f.grupo,
  ...(f.duracion && { duracion: f.duracion }),
  ...(f.descripcion && { descripcion: f.descripcion }),
  imagen: f.foto,
});

// ───────── Desde src/data/products.js (carga inicial; lo usan los scripts) ─────────

/** Variantes como [nombre, foto, precio]; `foto` = nombre del archivo en /img/productos (sin extensión). */
export const productoLocal = (p) =>
  armarProducto({
    ...p,
    imagen: img('productos', p.foto || p.id),
    variantes: (p.variantes || []).map(([nombre, foto, precio]) => ({ nombre, precio, imagen: foto ? img('productos', foto) : null })),
  });

export const categoriaLocal = (c) => ({ id: c.id, nombre: c.nombre, paso: c.paso ?? null, imagen: img('productos', c.portada) });

export const servicioLocal = ({ foto, ...s }) => servicioDeFila({ ...s, foto: img('estudio', foto) });
