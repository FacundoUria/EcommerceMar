// Regalo con la compra (Navidad 2026, pedido de Mar): Óleo Bifásico Hidronutritivo, edición especial aroma
// cereza. NO se vende ni se puede agregar al carrito: va de regalo en los pedidos desde un monto mínimo (la suma
// de los productos, sin el envío).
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

  // Carrito: barra de progreso y, al llegar, la línea del regalo a $ 0
  faltan: 'Te faltan {faltan} para llevarte de regalo el Óleo Bifásico edición especial 🎁',
  ganaste: '¡Ganaste tu Óleo Bifásico de regalo! 🎁',
  // Pedido de WhatsApp (debajo de los productos)
  pedido: '🎁 Regalo: Óleo Bifásico edición especial (compra +{minimo})',
  // Card del inicio (sección navideña)
  inicio: 'Regalo con tu compra desde {minimo}',
  letraChica: 'Regalo para clientas frecuentes en compras desde {minimo}. Unidades limitadas, válido durante diciembre o hasta agotar stock.',
};
