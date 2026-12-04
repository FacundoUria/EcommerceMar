-- Regalo con la compra (Óleo Bifásico edición especial, Navidad 2026) y etiqueta «Edición limitada».
-- Pegar entero en el SQL Editor de Supabase. Se puede correr dos veces: tabla y columna se crean si faltan (es lo
-- mismo que agrega supabase/schema.sql), el regalo se carga solo si no está y el calendario se marca como
-- «Edición limitada» solo la primera vez (cuando la columna todavía no existía): no pisa lo que Mar cambie después.

-- ───────── Edición limitada (etiqueta de la ficha, como «Perfumado») ─────────
do $$
declare
  primera boolean := not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'productos' and column_name = 'edicion_limitada'
  );
begin
  alter table public.productos add column if not exists edicion_limitada boolean not null default false;
  if primera then
    update public.productos set edicion_limitada = true where id = 'calendario-de-adviento';
  end if;
end $$;

-- ───────── Regalo con la compra ─────────
-- Lo maneja Mar desde /admin (Productos → «Regalo con la compra»): prendido / agotado, monto mínimo (suma de los
-- productos, sin el envío) y fechas. Nombre, foto y textos están en src/config/regalo.js (el id es el de ahí).
create table if not exists public.regalos (
  id          text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  activo      boolean not null default true,                   -- «Regalo activo» (apagado = agotado: no aparece)
  minimo      integer not null check (minimo > 0),             -- desde este subtotal de productos va de regalo
  desde       timestamptz not null,
  hasta       timestamptz not null,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  constraint regalos_fechas check (hasta > desde)
);

drop trigger if exists tocar_actualizado on public.regalos;
create trigger tocar_actualizado before update on public.regalos
  for each row execute function public.tocar_actualizado();

-- Lo lee cualquiera (la tienda decide si se muestra); solo los admins lo cambian (y solo cambiarlo: el regalo se
-- carga desde acá, no se crea ni se borra por la API).
revoke all on public.regalos from anon, authenticated;
grant select on public.regalos to anon, authenticated;
grant update on public.regalos to authenticated;
grant all on public.regalos to service_role;

alter table public.regalos enable row level security;

drop policy if exists "regalos: lectura publica" on public.regalos;
create policy "regalos: lectura publica" on public.regalos
  for select to anon, authenticated using (true);

drop policy if exists "regalos: admins editan" on public.regalos;
create policy "regalos: admins editan" on public.regalos
  for update to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));

-- Óleo Bifásico edición especial: desde $ 50.000, solo en diciembre (hasta el 31/12/2026 23:59; Mar, 04/12)
insert into public.regalos (id, activo, minimo, desde, hasta)
values ('oleo-bifasico-navidad', true, 50000, '2026-12-04T00:00:00-03:00', '2026-12-31T23:59:59-03:00')
on conflict (id) do nothing;

notify pgrst, 'reload schema';
