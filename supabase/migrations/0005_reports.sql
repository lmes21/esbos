create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('project', 'comment')),
  target_id uuid not null,
  reason text not null check (reason in ('spam', 'inappropriate', 'harassment', 'copyright', 'other')),
  details text check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create index reports_status_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;

-- Solo se puede ENVIAR un aviso a tu nombre. No hay permiso de lectura: nadie
-- puede leer los avisos desde la app; solo tú, como administrador, desde el panel de Supabase.
grant insert (reporter_id, target_type, target_id, reason, details) on public.reports to authenticated;
create policy "Enviar tus propios avisos"
  on public.reports for insert
  to authenticated
  with check (reporter_id = (select auth.uid()));