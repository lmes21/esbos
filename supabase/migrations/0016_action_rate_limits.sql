-- Registro de acciones (solo lo usa la base de datos)
create table if not exists public.rate_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup_idx
  on public.rate_events (user_id, action, created_at desc);

alter table public.rate_events enable row level security;
revoke all on public.rate_events from anon, authenticated;

-- Cuenta las acciones recientes y, si se pasa del máximo, bloquea
create or replace function public.rate_limit_check(
  p_user uuid, p_action text, p_max int, p_window interval
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_count int;
begin
  if p_user is null then return; end if;
  select count(*) into v_count
  from public.rate_events
  where user_id = p_user and action = p_action and created_at > now() - p_window;
  if v_count >= p_max then
    raise exception 'rate_limit';
  end if;
  insert into public.rate_events (user_id, action) values (p_user, p_action);
end;
$$;
revoke all on function public.rate_limit_check(uuid, text, int, interval)
  from public, anon, authenticated;

-- Función genérica para los triggers
-- Argumentos: acción, máximo, ventana en segundos, columna con el id de la persona
create or replace function public.enforce_rate_limit() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (to_jsonb(new) ->> TG_ARGV[3])::uuid;
begin
  perform public.rate_limit_check(
    v_user, TG_ARGV[0], TG_ARGV[1]::int, (TG_ARGV[2] || ' seconds')::interval
  );
  return new;
end;
$$;

-- Límites (por hora)
drop trigger if exists rate_limit_likes on public.likes;
create trigger rate_limit_likes before insert on public.likes
  for each row execute function public.enforce_rate_limit('project_like', '60', '3600', 'user_id');

drop trigger if exists rate_limit_comment_likes on public.comment_likes;
create trigger rate_limit_comment_likes before insert on public.comment_likes
  for each row execute function public.enforce_rate_limit('comment_like', '60', '3600', 'user_id');

drop trigger if exists rate_limit_follows on public.follows;
create trigger rate_limit_follows before insert on public.follows
  for each row execute function public.enforce_rate_limit('follow', '30', '3600', 'follower_id');

drop trigger if exists rate_limit_saves on public.saves;
create trigger rate_limit_saves before insert on public.saves
  for each row execute function public.enforce_rate_limit('save', '60', '3600', 'user_id');

drop trigger if exists rate_limit_collab on public.collab_requests;
create trigger rate_limit_collab before insert on public.collab_requests
  for each row execute function public.enforce_rate_limit('collab_request', '10', '3600', 'sender_id');

drop trigger if exists rate_limit_projects on public.projects;
create trigger rate_limit_projects before insert on public.projects
  for each row execute function public.enforce_rate_limit('project_create', '10', '3600', 'author_id');

drop trigger if exists rate_limit_reports on public.reports;
create trigger rate_limit_reports before insert on public.reports
  for each row execute function public.enforce_rate_limit('report', '10', '3600', 'reporter_id');

-- Limpieza diaria del registro
select cron.schedule(
  'purge-rate-events',
  '40 3 * * *',
  $$ delete from public.rate_events where created_at < now() - interval '1 day' $$
);