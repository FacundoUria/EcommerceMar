// "Especial de Navidad": VOUCHERS DE REGALO (servicios; no van al carrito ni a envíos). Mar no tiene turnos en
// diciembre (11/12): se compran ahora por WhatsApp, se entregan en una tarjeta de regalo y se canjean en enero
// 2027. Reemplazan al combo de corte + tratamiento con código (25/11 al 10/12). Todo lo editable está acá:
// textos, precios, códigos y fechas (no son productos de /admin). Se prende y se apaga sola por fecha, en el
// navegador, como el Black Friday (config/promo.js), sin deploy. Mar los sacó el 26/12 (iban a durar hasta el 31/12). Vista previa: ?promo=navidad-preview (el primer día, al
// mediodía), ?promo=AAAA-MM-DD (ese día) y ?promo=off (vuelve a hoy). Fechas con la zona de Argentina (-03:00).
// En el inicio, primer bloque del «Especial Fiestas» (EDICION_NAVIDAD, abajo); arriba de /servicios, solos.
// En los textos: {nombre}, {detalle} (en minúscula), {precio} ("$69.000") y {codigo} de cada voucher; {desde} = el
// precio más bajo. Ojo (Mar, 26/11): su "corte + tratamiento" común vale $63.000: NUNCA "corte + tratamiento" a
// secas (parece más caro), siempre con ozono o infrarrojo.
export const NAVIDAD = {
  desde: '2026-12-11T00:00:00-03:00',
  hasta: '2026-12-26T00:00:00-03:00', // Mar los sacó el 26/12

  titulo: 'Vouchers de regalo', // la última palabra va en cursiva dorada
  bajada: '¡Regalá para estas fiestas y usalo en todo enero!', // textos del flyer de Mar, tal cual
  aviso: 'Diciembre sin disponibilidad · Válidos para canjear durante todo enero 2027',
  tarjeta: 'Te lo entregamos en tarjeta de regalo, lista para regalar o regalarte',
  // Flyer corregido de Mar (11/12), se abre con «Ver flyer»
  flyer: '/img/banners/vouchers-navidad.webp',
  flyerAlt:
    'Flyer de Dream Hair: Vouchers de regalo. ¡Regalá para estas fiestas y usalo en todo enero! Diciembre sin disponibilidad, válidos para canjear durante todo enero 2027. Voucher de regalo navideño: corte en seco + ozono o infrarrojo c/ células madre, $69.000 (antes $100.000). Voucher tratamientos navideños: tratamiento profundo a elección, ozono o infrarrojo c/ células madre, $55.000 (antes $70.000). En tarjeta de regalo lista para regalar o regalarte.',
  // Mini Mar con gorro y un regalo (marco redondeado con su fondo beige)
  foto: '/img/marca/mini-mar-navidad.webp',

  // Una card por voucher. `codigo`: el código promocional de cada uno (hoy VERANO en los dos; si Mar los separa,
  // se cambia solo acá).
  vouchers: [
    {
      id: 'regalo',
      nombre: 'Voucher de regalo navideño',
      detalle: 'Corte en seco + ozono o infrarrojo c/ células madre',
      precio: 69000,
      antes: 100000,
      codigo: 'VERANO',
    },
    {
      id: 'tratamientos',
      nombre: 'Voucher tratamientos navideños',
      detalle: 'Tratamiento profundo a elección: ozono o infrarrojo c/ células madre',
      precio: 55000,
      antes: 70000,
      codigo: 'VERANO',
    },
  ],

  // WhatsApp de cada voucher («Comprar voucher 🎁»)
  mensaje: '¡Hola Mar! Quiero comprar el {nombre} ({detalle}) a {precio}. Código: {codigo}. Es para regalar a: ',

  // Barra de anuncio (reemplaza a los mensajes de siempre mientras dura; con otras promos, rotan). En mobile va
  // partida en dos.
  anuncio: '🎁 Vouchers de regalo desde {desde} · ¡regalá para estas fiestas y usalo en todo enero!',
  anuncioMobile: ['🎁 Vouchers de regalo desde {desde}', '🎁 Regalá ahora y usalo en todo enero'],
};

// «Especial Fiestas» del inicio (Mar, 11/12; hasta el 26/12 se llamó «Edición Navidad»): UNA sección (id="navidad",
// entre el hero y las categorías) que junta
// todo lo navideño, en este orden: los vouchers de regalo (NAVIDAD), las Promos de fin de año con las Box (PROMOS_NAVIDAD:
// fechas de Supabase), los productos destacados (Calendario de Adviento) y el regalo con la compra (config/regalo.js:
// fechas de /admin). Cada bloque respeta sus propias fechas; estas son las de la sección entera: fuera de ellas no se
// ve ninguno (el Calendario no tiene último día). Sin ningún bloque vigente, la sección no se dibuja. La mini Mar con
// gorro del hero (`boton`) baja hasta acá.
export const EDICION_NAVIDAD = {
  desde: '2026-12-01T00:00:00-03:00',
  hasta: '2026-12-31T23:59:59-03:00',
  titulo: 'Especial Fiestas', // la última palabra va en cursiva dorada
  boton: 'Especial Fiestas 🎉', // píldora de la mini Mar del hero
  // Productos de la tienda destacados (después de los vouchers y las promos), por id, con una bajada corta. Si Mar lo
  // oculta o lo borra, no se ve. Mientras está la sección no se repiten en las promos. Al lado va el regalo con la
  // compra, si está activo. El Calendario está oculto desde el 26/12 (Mar): no se ve.
  destacados: [{ id: 'calendario-de-adviento', bajada: '¡12 sorpresas para abrir hasta Navidad!' }],
};

// Decoración navideña de toda la tienda (guirnalda de luces bajo el header y logo con gorro): solo en diciembre. Se
// prende y se apaga sola por fecha, con las mismas vistas previas (?promo=navidad-preview la muestra,
// ?promo=2027-01-02 no).
export const DECORACION_NAVIDAD = {
  desde: '2026-12-01T00:00:00-03:00',
  hasta: '2026-12-31T23:59:59-03:00',
  logo: '/img/marca/logo-navidad.webp', // mismo encuadre que /img/marca/LOGO.webp
};

// "Promos de fin de año" de productos (Mar, 10/12; hasta el 26/12, "Promos navideñas"). Desde el 15/12 0:00: las 3
// Box terminaron el 23/12; las otras 4, hasta el 31/12 23:59 (Mar, 26/12). Las FECHAS salen de
// un solo lugar: la «Promoción» de cada producto en Supabase (/admin). La sección del inicio (dentro del «Especial
// Fiestas», debajo de los vouchers) y el mensaje de la barra de anuncio duran el rango más amplio de los productos de
// esta lista que estén activos (lib/promo.js → rangoDePromos): si Mar cambia una fecha desde /admin, se adaptan
// solos. Acá solo va qué productos son, en qué orden y los textos. Vista previa: ?promo=2026-12-15 (o cualquier
// fecha AAAA-MM-DD, al mediodía). Ojo: si Mar reusa uno de estos productos para otra promo, sacarlo de la lista: si
// no, el rango se estira hasta esa otra promo. Ojo en enero con el Kit de Satén
// (`kit-antifrizz`), que Mar repite seguido.
const EN_CAJA = '¡En caja lista para regalar o regalarte!'; // texto del flyer de Mar
export const PROMOS_NAVIDAD = {
  titulo: 'Promos de fin de año', // lo que sigue a la primera palabra va en cursiva dorada
  // Box destacadas: cards grandes arriba de las otras promos, en este orden, con una bajada corta. Si Mar oculta
  // una, no se ve.
  destacados: [
    { id: 'box-inicial', bajada: EN_CAJA },
    { id: 'box-mantenimiento', bajada: EN_CAJA },
    { id: 'box-bye-frizz', bajada: EN_CAJA },
  ],
  // Las otras promos (las del flyer), en este orden; una promo vigente que no esté en la lista va al final. Precios y
  // tachado: en la «Promoción» de cada producto (Supabase). La única promo de cepillo es el viral doble (Mar, 15/12:
  // el Detangle que estaba era un error y volvió a su precio).
  orden: [
    'cepillo-viral-doble', // Cepillo viral doble · antes $13.000 → $10.000
    'spray-revitalizante', // Day After de Cantú · antes $25.000 → $10.000
    'kit-han-skala', // Shampoo HAN + Skala + scrunchie de regalo · $21.000
    'kit-antifrizz', // Kit de Satén · $16.000
  ],
  // Barra de anuncio (con otras promos, rotan). No nombra las Box: terminaron el 23/12. {hasta}: el último día del
  // rango ("31/12"); si alguna promo no tiene último día, se saca " · hasta el {hasta}".
  anuncio: '🎁 Promos de fin de año · hasta el {hasta}',
  anuncioMobile: ['🎁 Promos de fin de año · hasta el {hasta}'],
};

/** Ids de los productos de las Promos de fin de año (las Box y las otras): de sus fechas sale el rango. */
export const idsPromosNavidad = () => [...PROMOS_NAVIDAD.destacados.map((d) => d.id), ...PROMOS_NAVIDAD.orden];

const diaMes = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' });
/** Reemplaza {hasta} por el último día ("31/12", hora argentina); sin último día, saca " · hasta el {hasta}". */
export const textoPromosNavidad = (plantilla, hasta) =>
  hasta ? plantilla.replaceAll('{hasta}', diaMes.format(new Date(hasta))) : plantilla.replace(/\s*·?\s*hasta el \{hasta\}/g, '');

/** "$69.000" (así lo escribe Mar en los textos; en la página los precios van con formatPrecio). */
export const precioTexto = (n) => `$${new Intl.NumberFormat('es-AR').format(n)}`;
const minuscula = (t = '') => t.charAt(0).toLowerCase() + t.slice(1);

/** Reemplaza {nombre}, {detalle} (en minúscula), {precio} y {codigo} del voucher, y {desde} (el más barato). */
export const textoNavidad = (plantilla, voucher = {}) =>
  plantilla
    .replaceAll('{desde}', precioTexto(Math.min(...NAVIDAD.vouchers.map((v) => v.precio))))
    .replaceAll('{nombre}', voucher.nombre ?? '')
    .replaceAll('{detalle}', minuscula(voucher.detalle))
    .replaceAll('{precio}', voucher.precio ? precioTexto(voucher.precio) : '')
    .replaceAll('{codigo}', voucher.codigo ?? '');
