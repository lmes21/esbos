create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null check (char_length(display_name) between 1 and 60),
  bio text check (char_length(bio) <= 500),
  discipline text check (discipline in (
    'pintura','escultura','dibujo','grabado','fotografia','videoarte',
    'diseno','ilustracion','ceramica','arte_digital','otras'
  )),
  avatar_path text,
  terms_accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Permisos de la API: leer perfiles es público; editar, solo tu propio perfil
-- y solo estas columnas (el username no se puede cambiar).
grant select on public.profiles to anon, authenticated;
grant update (display_name, bio, discipline, avatar_path) on public.profiles to authenticated;

create policy "Perfiles visibles para todos"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "Cada usuario edita solo su perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Crea el perfil automáticamente al registrarse
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    new.raw_user_meta_data ->> 'display_name'
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();