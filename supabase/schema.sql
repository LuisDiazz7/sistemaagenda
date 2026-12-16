-- Esquema para "Ventas Feria Navideña".
-- Ejecútalo completo en Supabase: Dashboard → SQL Editor → New query → Run.

-- Cada fila es una venta (una o varias cosas vendidas juntas).
create table if not exists public.ventas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fecha       date not null default (now() at time zone 'America/Santiago')::date,
  -- [{ "id": "fruna", "nombre": "Fruna", "precio": 700, "cantidad": 2, "subtotal": 1400 }, ...]
  items       jsonb not null check (jsonb_typeof(items) = 'array'),
  total       integer not null check (total >= 0),
  metodo_pago text not null default 'efectivo' check (metodo_pago in ('efectivo', 'transferencia')),
  created_at  timestamptz not null default now()
);

create index if not exists ventas_user_fecha_idx on public.ventas (user_id, fecha);

-- Seguridad: cada usuario solo ve y modifica sus propias ventas.
alter table public.ventas enable row level security;

drop policy if exists "Ver mis ventas" on public.ventas;
create policy "Ver mis ventas" on public.ventas
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Registrar mis ventas" on public.ventas;
create policy "Registrar mis ventas" on public.ventas
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Borrar mis ventas" on public.ventas;
create policy "Borrar mis ventas" on public.ventas
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Total por día (respeta la seguridad de la tabla gracias a security_invoker).
create or replace view public.resumen_diario
with (security_invoker = true) as
select
  fecha,
  count(*)::int     as ventas,
  sum(total)::bigint as total,
  coalesce(sum(total) filter (where metodo_pago = 'efectivo'), 0)::bigint      as efectivo,
  coalesce(sum(total) filter (where metodo_pago = 'transferencia'), 0)::bigint as transferencia
from public.ventas
group by fecha;

-- Total por producto de toda la temporada.
create or replace view public.resumen_productos
with (security_invoker = true) as
select
  item ->> 'nombre'                    as producto,
  sum((item ->> 'cantidad')::int)::int as cantidad,
  sum((item ->> 'subtotal')::int)::bigint as monto
from public.ventas v,
     jsonb_array_elements(v.items) as item
group by item ->> 'nombre';

revoke all on public.ventas, public.resumen_diario, public.resumen_productos from anon;
grant select, insert, delete on public.ventas to authenticated;
grant select on public.resumen_diario, public.resumen_productos to authenticated;
