select cron.schedule(
  'delete-unconfirmed-users',
  '*/15 * * * *',
  $$ delete from auth.users
     where email_confirmed_at is null
       and created_at < now() - interval '3 hours' $$
);

create table if not exists public.resend_attempts (
  id bigint generated always as identity primary key,
  email_hash text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists resend_attempts_email_idx
  on public.resend_attempts (email_hash, created_at);
create index if not exists resend_attempts_ip_idx
  on public.resend_attempts (ip_hash, created_at);

alter table public.resend_attempts enable row level security;
revoke all on public.resend_attempts from anon, authenticated;

create or replace function public.register_resend(p_email_hash text, p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.resend_attempts
      where email_hash = p_email_hash
        and created_at > now() - interval '1 hour') >= 3 then
    return false;
  end if;
  if (select count(*) from public.resend_attempts
      where ip_hash = p_ip_hash
        and created_at > now() - interval '1 hour') >= 10 then
    return false;
  end if;
  insert into public.resend_attempts (email_hash, ip_hash)
  values (p_email_hash, p_ip_hash);
  return true;
end;
$$;

revoke all on function public.register_resend(text, text) from public;
grant execute on function public.register_resend(text, text) to anon, authenticated;

select cron.schedule(
  'purge-resend-attempts',
  '30 3 * * *',
  $$ delete from public.resend_attempts where created_at < now() - interval '1 day' $$
);