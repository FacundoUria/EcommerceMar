// «Descuentos de verano» (flyer de Mar, 26/12): promo de SERVICIOS para usar en enero 2027. Se ve desde el 26/12
// (Mar ya agenda los turnos de enero). No va al carrito ni a envíos: se reserva por WhatsApp con el código de cada card. Todo lo editable está acá (no son productos de /admin). Se
// prende y se apaga sola por fecha en el navegador, sin deploy. Vista previa: ?promo=2027-01-01 (?promo=off la saca).
// Va en el inicio (debajo del hero; hasta el 31/12, arriba del Especial Fiestas), arriba de /servicios y en la barra de anuncio.
// Textos tal cual el flyer: acá SÍ va "Corte + tratamiento" (la regla de no usarlo era de la promo de noviembre).
import { precioTexto } from './navidad.js';

export const VERANO = {
  desde: '2026-12-26T00:00:00-03:00',
  hasta: '2027-01-31T23:59:59-03:00',

  titulo: 'Descuentos de verano', // la última palabra va en cursiva dorada
  bajada: 'Recuperá tus rulos este verano',
  aviso: 'Válidos para usar durante el mes de enero con reserva y seña previa',
  pie: 'Aceptamos todos los medios de pago.',
  flyer: '/img/banners/descuentos-verano.webp',
  flyerAlt:
    'Flyer de Dream Hair: Descuentos de verano. Recuperá tus rulos este verano. Válidos para usar durante el mes de enero con reserva y seña previa. Corte + tratamiento: corte, tratamiento, finalización y secado, $50.000 (antes $65.000), código CORTE VERANO. Tratamientos profundos, a elección: Infrarrojo + Células Madres u Ozonoterapia, $55.000 (antes $70.000), código TRATAMIENTO VERANO. Aceptamos todos los medios de pago.',

  // Una card por descuento, cada una con su código
  descuentos: [
    {
      id: 'corte',
      nombre: 'Corte + tratamiento',
      detalle: 'Corte, tratamiento, finalización y secado',
      precio: 50000,
      antes: 65000,
      codigo: 'CORTE VERANO',
    },
    {
      id: 'tratamientos',
      nombre: 'Tratamientos profundos',
      detalle: 'A elección: Infrarrojo + Células Madres u Ozonoterapia',
      precio: 55000,
      antes: 70000,
      codigo: 'TRATAMIENTO VERANO',
    },
  ],

  boton: 'Reservar ✨',
  // WhatsApp de cada card: {nombre}, {precio} ("$50.000") y {codigo}
  mensaje: '¡Hola Mar! Quiero reservar {nombre} ({precio}) con el código {codigo}.',

  // Barra de anuncio (entra entera en mobile). Antes de enero, la de `previa` (rota con las Promos de fin de año)
  anuncio: '☀️ Descuentos de verano · todo enero',
  previa: {
    desde: '2026-12-26T00:00:00-03:00',
    hasta: '2026-12-31T23:59:59-03:00',
    anuncio: '☀️ Descuentos de verano · reservá para enero',
  },
};

/** Mensaje de WhatsApp de un descuento. */
export const mensajeVerano = (d) =>
  VERANO.mensaje.replaceAll('{nombre}', d.nombre).replaceAll('{precio}', precioTexto(d.precio)).replaceAll('{codigo}', d.codigo);
