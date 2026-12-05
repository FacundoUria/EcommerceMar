// Regalo con la compra (Navidad 2026: Óleo Bifásico edición especial). Mar lo prende o lo apaga («Agotado») y
// cambia el monto mínimo y las fechas; la tienda lo muestra en el inicio, su página (/regalo), el carrito y el
// pedido. Nombre, foto y
// textos están en src/config/regalo.js. Se llega desde la lista de productos (tarjeta de arriba).
import { useState } from 'react';
import { REGALO } from '../config/regalo.js';
import { imgFija } from '../lib/imagenes.js';
import { vigente } from '../lib/promo.js';
import { useCambiosSinGuardar, useDatos } from './contexto.jsx';
import { guardarRegalo } from './datos.js';
import { diaArg } from './PromoCampos.jsx';
import { BarraGuardar, EncabezadoForm, ErrorCarga } from './partes.jsx';
import { Enlace } from './ruta.jsx';
import { Campo, Cargando, ENTRADA, EntradaPrecio, Interruptor, useAvisos } from './ui.jsx';
import { formatPrecio, leerPrecio, mensajeError, textoPrecio } from './util.js';

const filaDe = (datos) => datos?.regalos?.find((r) => r.id === REGALO.id) ?? null;
/** "2026-12-31T…" → "31/12/2026" (día de Argentina) */
const diaLargo = (iso) => diaArg(iso).split('-').reverse().join('/');
// Del día elegido: desde las 0:00 del primero hasta las 23:59 del último (hora de Argentina)
const desdeIso = (dia) => `${dia}T00:00:00-03:00`;
const hastaIso = (dia) => `${dia}T23:59:59-03:00`;

/** { texto, tipo: 'ok' | 'agotado' | 'fuera' } para la tarjeta de la lista. */
function estadoDe(fila) {
  if (!fila.activo) return { texto: 'Agotado: no se ofrece', tipo: 'agotado' };
  if (!vigente(fila.desde, fila.hasta)) return { texto: 'Fuera de fecha: no se ofrece', tipo: 'fuera' };
  return { texto: `Activo · desde ${formatPrecio(fila.minimo)} · hasta el ${diaLargo(fila.hasta)}`, tipo: 'ok' };
}
const COLORES_ESTADO = { ok: 'bg-salvia text-verde', agotado: 'bg-red-50 text-red-800', fuera: 'bg-amber-50 text-amber-900' };

/** Tarjeta de arriba de la lista de productos (lleva al formulario). Sin la tabla en la base: nada. */
export function TarjetaRegalo() {
  const { datos } = useDatos();
  const fila = filaDe(datos);
  if (!fila) return null;
  const estado = estadoDe(fila);
  return (
    <Enlace to="/admin/regalo" className="card flex min-h-24 items-center gap-4 rounded-2xl border-2 border-dorado/40 p-3 transition hover:border-verde">
      <img {...imgFija(REGALO.foto, 72)} alt="" width="72" height="72" className="size-18 shrink-0 rounded-xl object-cover" />
      <span className="min-w-0 flex-1 space-y-1">
        <span className="block text-[17px] leading-snug font-bold text-tinta">🎁 Regalo con la compra</span>
        <span className="block text-base text-texto-suave">{REGALO.nombre}</span>
        <span className={`inline-flex rounded-full px-3 py-1 text-[15px] font-bold ${COLORES_ESTADO[estado.tipo]}`}>{estado.texto}</span>
      </span>
      <span className="text-2xl text-texto-suave" aria-hidden="true">
        ›
      </span>
    </Enlace>
  );
}

const aForm = (f) => ({ activo: f.activo, minimo: textoPrecio(f.minimo), desde: diaArg(f.desde), hasta: diaArg(f.hasta) });

export function FormRegalo() {
  const { datos, error, recargar } = useDatos();
  if (!datos) return error ? <ErrorCarga onReintentar={() => recargar().catch(() => {})} /> : <Cargando />;
  const fila = filaDe(datos);
  if (!fila)
    return (
      <div className="space-y-4">
        <p className="text-lg">El regalo todavía no está preparado. Avisale a Facu.</p>
        <Enlace to="/admin/productos" className="text-[17px] font-bold text-verde underline">
          Volver a productos
        </Enlace>
      </div>
    );
  return <Formulario key={fila.id} fila={fila} recargar={recargar} />;
}

function Formulario({ fila, recargar }) {
  const avisar = useAvisos();
  const [inicial, setInicial] = useState(() => aForm(fila));
  const [form, setForm] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const sucio = JSON.stringify(form) !== JSON.stringify(inicial);
  const dialogoSinGuardar = useCambiosSinGuardar(sucio);

  const cambiar = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined, ...(campo === 'desde' || campo === 'hasta' ? { fechas: undefined } : null) }));
  };

  const guardar = async () => {
    const e = {};
    const minimo = leerPrecio(form.minimo);
    if (!minimo) e.minimo = 'Escribí el monto mínimo (ej: 50.000).';
    if (!form.desde || !form.hasta) e.fechas = 'Elegí el primer y el último día.';
    else if (form.hasta < form.desde) e.fechas = 'El último día tiene que ser después del primero.';
    setErrores(e);
    if (Object.keys(e).length) {
      avisar('Revisá lo que está marcado en rojo.', 'error');
      return;
    }
    setGuardando(true);
    try {
      await guardarRegalo(fila.id, { activo: form.activo, minimo, desde: desdeIso(form.desde), hasta: hastaIso(form.hasta) });
      const listo = aForm(filaDe(await recargar()));
      setInicial(listo);
      setForm(listo);
      avisar(listo.activo ? 'Guardado ✓' : 'Guardado ✓ El regalo ya no aparece en la tienda.');
    } catch (err) {
      avisar(mensajeError(err), 'error');
    } finally {
      setGuardando(false);
    }
  };

  const fueraDeFecha = form.activo && form.desde && form.hasta && !vigente(desdeIso(form.desde), hastaIso(form.hasta));

  return (
    <div className="space-y-8 pb-8">
      <EncabezadoForm volverA="/admin/productos" textoVolver="Volver a productos" titulo="Regalo con la compra" />

      <div className="card flex items-center gap-4 rounded-2xl p-4">
        <img {...imgFija(REGALO.foto, 96)} alt="" width="96" height="96" className="size-24 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 space-y-1">
          <p className="text-lg leading-snug font-bold">{REGALO.nombre}</p>
          <p className="text-base text-texto-suave">
            {REGALO.detalle}. No se vende: va de regalo en los pedidos desde el monto mínimo (sin contar el envío).
          </p>
        </div>
      </div>

      <Interruptor
        activo={form.activo}
        onCambio={(v) => cambiar('activo', v)}
        etiqueta="Regalo activo"
        descripcion={
          form.activo
            ? 'La tienda lo ofrece en el inicio, en su página y en el carrito, y va en el pedido. Si se terminan, apagalo.'
            : 'Agotado: su página dice «Agotado», no se puede pedir y se saca de los carritos (con un aviso).'
        }
        textoSi="Activo"
        textoNo="Agotado"
      />
      {fueraDeFecha && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-base font-semibold text-amber-900">
          Con estos días, hoy no se ofrece (está fuera de fecha).
        </p>
      )}

      <Campo etiqueta="Monto mínimo" ayuda="La suma de los productos del pedido, sin contar el envío." error={errores.minimo}>
        {(id, a) => <EntradaPrecio id={id} {...a} valor={form.minimo} onCambio={(v) => cambiar('minimo', v)} placeholder="Ej: 50.000" />}
      </Campo>

      <div className="space-y-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Primer día">
            {(id, a) => (
              <input id={id} {...a} aria-invalid={errores.fechas ? true : undefined} type="date" className={ENTRADA} value={form.desde} onChange={(e) => cambiar('desde', e.target.value)} />
            )}
          </Campo>
          <Campo etiqueta="Último día" ayuda="Incluido: termina a las 23:59. Después se apaga solo.">
            {(id, a) => (
              <input id={id} {...a} aria-invalid={errores.fechas ? true : undefined} type="date" className={ENTRADA} value={form.hasta} onChange={(e) => cambiar('hasta', e.target.value)} />
            )}
          </Campo>
        </div>
        {errores.fechas && (
          <p className="text-base font-semibold text-red-800" role="alert">
            {errores.fechas}
          </p>
        )}
      </div>

      <BarraGuardar sucio={sucio} guardando={guardando} onGuardar={guardar} />
      {dialogoSinGuardar}
    </div>
  );
}
