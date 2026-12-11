// "Especial de Navidad" (promo de servicios, no va al carrito). Todo lo editable está acá: textos, precios,
// códigos y fechas. Se prende y se apaga sola por fecha, en el navegador, como el Black Friday
// (config/promo.js), sin deploy. Vista previa: ?promo=navidad-preview (simula el primer día sin el Black Friday,
// el 28/11, al mediodía). Fechas con la zona de Argentina (-03:00). Desde el 25/11 (pedido de Mar: ya agenda
// turnos de diciembre): hasta el viernes 27/11 23:59 convive con el Black Friday (en el inicio va debajo de él y
// la barra de anuncio rota los dos mensajes).
// En los textos, {precio} se reemplaza por el precio ("$70.000"), {codigo} y {nombre} por los de cada opción.
// Ojo (Mar, 26/11): su "corte + tratamiento" común vale $63.000. En la promo NUNCA "corte + tratamiento" a secas
// (parece más caro): siempre con ozonoterapia o infrarrojo.
export const NAVIDAD = {
  desde: '2026-11-25T00:00:00-03:00',
  hasta: '2026-12-31T23:59:59-03:00',

  titulo: 'Súper combo navideño', // la última palabra va en cursiva dorada
  bajada: 'Corte en seco + finalización + tratamiento de ozonoterapia o infrarrojo',
  precio: 70000,
  antes: 100000,
  incluye: '', // "Incluye: …" debajo de la bajada (vacío = no se muestra: la bajada ya dice qué trae)
  // Una card por opción: el nombre va arriba del precio
  opciones: [
    { codigo: 'NAVIDADOZONO', nombre: 'Corte + Ozonoterapia capilar' },
    { codigo: 'NAVIDADINFRARROJO', nombre: 'Corte + Tratamiento infrarrojo' },
  ],
  letraChica: 'Válido para canjear durante diciembre con turno previo. Reservá con tu código.',

  // Productos de la tienda destacados en la sección del inicio (debajo de los combos), por id, con una bajada
  // corta. Si Mar lo oculta o lo borra, no se ve. Mientras dura la Navidad no se repiten en la sección de promos.
  // Al lado va el regalo con la compra (config/regalo.js), si está activo.
  destacados: [{ id: 'calendario-de-adviento', bajada: '¡12 sorpresas para abrir hasta Navidad!' }],

  // Barra de anuncio (reemplaza a los mensajes de siempre mientras dura; con el Black Friday, rotan los dos). En
  // mobile va partida en dos.
  anuncio: '🎄 Súper combo navideño · corte + ozono o infrarrojo {precio} · reservá con tu código',
  anuncioMobile: ['🎄 Súper combo navideño · reservá con tu código', '🎄 Corte + ozono o infrarrojo {precio}'],

  // WhatsApp de cada opción ("Reservar con este código")
  mensaje: '¡Hola Mar! 🎄 Quiero reservar turno con el código {codigo} ({nombre} · Súper combo navideño {precio}). ¿Qué días tenés?',
};

// "Promos navideñas" de productos (Mar, 10/12; hoy del lunes 15/12 0:00 al martes 23/12 23:59). Las FECHAS salen de
// un solo lugar: la «Promoción» de cada producto en Supabase (/admin). La sección del inicio (dentro de la franja de
// Navidad, debajo del Súper combo) y el mensaje de la barra de anuncio duran el rango más amplio de los productos de
// esta lista que estén activos (lib/promo.js → rangoDePromos): si Mar cambia una fecha desde /admin, se adaptan
// solos. Acá solo va qué productos son, en qué orden y los textos. Vista previa: ?promo=2026-12-15 (o cualquier
// fecha AAAA-MM-DD, al mediodía). Ojo: si Mar reusa uno de estos productos para otra promo, sacarlo de la lista: si
// no, el rango se estira hasta esa otra promo. El Kit de Satén (`kit-antifrizz`, que Mar repite seguido) ya no está:
// terminó Navidad y queda libre para sus próximas promos.
const EN_CAJA = '¡En caja lista para regalar o regalarte!'; // texto del flyer de Mar
export const PROMOS_NAVIDAD = {
  titulo: 'Promos navideñas', // la última palabra va en cursiva dorada
  // Box destacadas: cards grandes arriba de las otras promos, en este orden, con una bajada corta. Si Mar oculta
  // una, no se ve.
  destacados: [
    { id: 'box-inicial', bajada: EN_CAJA },
    { id: 'box-mantenimiento', bajada: EN_CAJA },
    { id: 'box-bye-frizz', bajada: EN_CAJA },
  ],
  // Las otras promos (las del flyer), en este orden; una promo vigente que no esté en la lista va al final
  orden: ['cepillo-detangle-bounce', 'spray-revitalizante', 'kit-han-skala'],
  // Barra de anuncio: rota con los mensajes del Súper combo. En mobile, partido en dos. {hasta}: el último día del
  // rango ("23/12"); si alguna promo no tiene último día, se saca " · hasta el {hasta}".
  anuncio: '🎁 Box navideñas en caja lista para regalar · hasta el {hasta}',
  anuncioMobile: ['🎁 Box navideñas en caja lista para regalar', '🎁 Box navideñas · hasta el {hasta}'],
};

/** Ids de los productos de las Promos navideñas (las Box y las otras): de sus fechas sale el rango. */
export const idsPromosNavidad = () => [...PROMOS_NAVIDAD.destacados.map((d) => d.id), ...PROMOS_NAVIDAD.orden];

const diaMes = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' });
/** Reemplaza {hasta} por el último día ("23/12", hora argentina); sin último día, saca " · hasta el {hasta}". */
export const textoPromosNavidad = (plantilla, hasta) =>
  hasta ? plantilla.replaceAll('{hasta}', diaMes.format(new Date(hasta))) : plantilla.replace(/\s*·?\s*hasta el \{hasta\}/g, '');

/** "$70.000" (así lo escribe Mar en los textos; en la página los precios van con formatPrecio). */
const precioTexto = (n) => `$${new Intl.NumberFormat('es-AR').format(n)}`;

/** Reemplaza {precio}, {codigo} y {nombre}. */
export const textoNavidad = (plantilla, opcion = {}) =>
  plantilla.replaceAll('{precio}', precioTexto(NAVIDAD.precio)).replaceAll('{codigo}', opcion.codigo ?? '').replaceAll('{nombre}', opcion.nombre ?? '');
