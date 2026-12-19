-- Crea el perfil solo cuando el correo está confirmado.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  base_username text := lower(new.raw_user_meta_data ->> 'username');
begin
  begin
    insert into public.profiles (id, username, display_name)
    values (new.id, base_username, new.raw_user_meta_data ->> 'display_name')
    on conflict (id) do nothing;
  exception when unique_violation then
    -- el nombre de usuario lo cogió otra persona mientras tanto: sufijo corto
    insert into public.profiles (id, username, display_name)
    values (
      new.id,
      left(base_username, 14) || '_' || substr(replace(new.id::text, '-', ''), 1, 4),
      new.raw_user_meta_data ->> 'display_name'
    )
    on conflict (id) do nothing;
  end;
  return new;
end;
$function$;

-- Se reemplaza el trigger antiguo (AFTER INSERT) por dos nuevos.
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_confirmed on auth.users;
drop trigger if exists on_auth_user_created_confirmed on auth.users;

-- 1) Usuario que se confirma después (el caso normal)
create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_new_user();

-- 2) Usuario que ya nace confirmado (creado desde el panel, por ejemplo)
create trigger on_auth_user_created_confirmed
  after insert on auth.users
  for each row
  when (new.email_confirmed_at is not null)
  execute function public.handle_new_user();