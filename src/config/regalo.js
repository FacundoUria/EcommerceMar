// Regalo con la compra (Navidad 2026, pedido de Mar): Óleo Bifásico Hidronutritivo, edición especial aroma
// cereza. NO se vende: va de regalo en los pedidos desde un monto mínimo (la suma de los productos, sin el envío).
// Se puede pedir antes de llegar («Lo quiero 🎁», en la card del inicio y en su página /regalo): queda en el
// carrito a $ 0 como «Pendiente» hasta llegar al mínimo. Si se llega sin haberlo pedido, se agrega solo.
// Lo que maneja Mar desde /admin (Productos → «Regalo con la compra», tabla `regalos` de Supabase): prendido o
// agotado, monto mínimo y fechas. Acá: nombre, foto, textos y lo que vale mientras la base no tenga la tabla
// (supabase/migraciones/2026-12-04-regalo-y-edicion-limitada.sql). Se prende y se apaga solo por fecha.
// En los textos: {faltan} = lo que falta ("$ 12.000") y {minimo} = el monto mínimo ("$ 50.000"; en el pedido de
// WhatsApp, "$50.000", como lo escribe Mar).
export const REGALO = {
  id: 'oleo-bifasico-navidad', // fila de la tabla `regalos`
  nombre: 'Óleo Bifásico edición especial',
  detalle: 'Aroma cereza',
  // Recorte del flyer de Mar (assets/productos/originales/), subido al bucket como las fotos del panel
  foto: 'https://muyuflkkgkndkybratso.supabase.co/storage/v1/object/public/productos/fotos/4e1ecece-867f-415b-8f1f-82be55b06d22-678.webp',

  // Sin la tabla en la base (todavía no se corrió la migración): esto. Solo en diciembre (Mar, 04/12); si se queda
  // sin stock antes, lo apaga desde /admin.
  porDefecto: { activo: true, minimo: 50000, desde: '2026-12-04T00:00:00-03:00', hasta: '2026-12-31T23:59:59-03:00' },

  // Card del inicio y página /regalo: "GRATIS" bien grande, el título y la condición en letra chica
  titulo: 'Obsequio navideño',
  nombreLargo: 'Óleo Bifásico Hidronutritivo',
  condicion: 'En compras desde {minimo} · clientas frecuentes · unidades limitadas · diciembre o hasta agotar stock',
  // Lo que dice el flyer de Mar (tal cual)
  beneficios: [
    'Aroma a cereza',
    'Óleo de almendra y coco + Vitamina E',
    'Controla el frizz y ayuda a romper el cast',
    'Repara puntas y aporta nutrición extra para cabellos secos',
  ],

  // Carrito sin el regalo: barra de progreso con «Lo quiero 🎁»
  faltan: 'Te faltan {faltan} para llevarte de regalo el Óleo Bifásico edición especial 🎁',
  ganaste: '¡Ganaste tu Óleo Bifásico de regalo! 🎁',
  // Carrito con el regalo (su línea a $ 0)
  pendiente: 'Pendiente: sumá {faltan} más para llevártelo 🎁',
  confirmado: '¡Confirmado! Va de regalo con tu compra ✓',
  // Aviso al tocar «Lo quiero 🎁» (renglón corto: en el celu no entra más)
  agregadoPendiente: 'Se activa desde {minimo}',
  agregadoConfirmado: 'Va de regalo con tu compra',
  // Checkout con el regalo pedido y sin llegar al mínimo (no se bloquea la compra)
  aviso: 'Tu regalo se activa desde {minimo}. ¿Querés sumar algo más?',
  // Mar lo apagó («Agotado») o terminó: se saca de los carritos con este aviso
  sacado: { titulo: 'Se agotó el Óleo de regalo', texto: 'Lo sacamos de tu carrito' },
  // Pedido de WhatsApp (debajo de los productos; solo si llega al mínimo)
  pedido: '🎁 Regalo: Óleo Bifásico edición especial (compra +{minimo})',
  letraChica: 'Regalo para clientas frecuentes en compras desde {minimo}. Unidades limitadas, válido durante diciembre o hasta agotar stock.',
};
