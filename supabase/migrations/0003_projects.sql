-- Función auxiliar: etiquetas en minúsculas, 1-30 caracteres, solo letras, números y guion
create function public.valid_tags(tags text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(t ~ '^[[:alnum:]-]{1,30}$' and t = lower(t)), true)
  from unnest(tags) as t
$$;

-- Mantiene updated_at al día
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Proyectos
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 1 and 5000),
  discipline text not null check (discipline in (
    'pintura','escultura','dibujo','grabado','fotografia','videoarte',
    'diseno','ilustracion','ceramica','arte_digital','otras'
  )),
  tags text[] not null default '{}'
    check (cardinality(tags) <= 5 and public.valid_tags(tags)),
  status text not null default 'in_progress' check (status in ('in_progress', 'finished')),
  seeking_collaborators boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create index projects_created_at_idx on public.projects (created_at desc);
create index projects_author_idx on public.projects (author_id);
create index projects_discipline_idx on public.projects (discipline);
create index projects_tags_idx on public.projects using gin (tags);

alter table public.projects enable row level security;

-- Ver: todo lo no oculto; el autor ve también lo suyo aunque esté oculto
grant select on public.projects to anon, authenticated;
create policy "Proyectos visibles"
  on public.projects for select
  to anon, authenticated
  using (not hidden or author_id = (select auth.uid()));

-- Crear: solo a tu nombre. 'hidden' no se puede tocar desde la app (lo usará la moderación)
grant insert (id, author_id, title, description, discipline, tags, status, seeking_collaborators)
  on public.projects to authenticated;
create policy "Crear tus proyectos"
  on public.projects for insert
  to authenticated
  with check (author_id = (select auth.uid()));

grant update (title, description, discipline, tags, status, seeking_collaborators)
  on public.projects to authenticated;
create policy "Editar tus proyectos"
  on public.projects for update
  to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

grant delete on public.projects to authenticated;
create policy "Borrar tus proyectos"
  on public.projects for delete
  to authenticated
  using (author_id = (select auth.uid()));

-- Imágenes de proyecto
create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  path text not null,
  position smallint not null default 0 check (position between 0 and 5),
  alt_text text check (char_length(alt_text) <= 200),
  created_at timestamptz not null default now(),
  unique (project_id, position)
);

create index project_images_project_idx on public.project_images (project_id);

alter table public.project_images enable row level security;

grant select on public.project_images to anon, authenticated;
create policy "Imágenes visibles si el proyecto lo es"
  on public.project_images for select
  to anon, authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_images.project_id
      and (not p.hidden or p.author_id = (select auth.uid()))
  ));

grant insert (project_id, path, position, alt_text) on public.project_images to authenticated;
create policy "Añadir imágenes a tus proyectos"
  on public.project_images for insert
  to authenticated
  with check (exists (
    select 1 from public.projects p
    where p.id = project_images.project_id
      and p.author_id = (select auth.uid())
  ));

grant update (alt_text) on public.project_images to authenticated;
create policy "Editar imágenes de tus proyectos"
  on public.project_images for update
  to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_images.project_id
      and p.author_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.projects p
    where p.id = project_images.project_id
      and p.author_id = (select auth.uid())
  ));

grant delete on public.project_images to authenticated;
create policy "Borrar imágenes de tus proyectos"
  on public.project_images for delete
  to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_images.project_id
      and p.author_id = (select auth.uid())
  ));

-- Almacenamiento de imágenes de proyecto (público de lectura, solo WebP, máx. 3 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 3145728, array['image/webp'])
on conflict (id) do nothing;

create policy "Imágenes de proyecto: ver las tuyas"
  on storage.objects for select to authenticated
  using (bucket_id = 'project-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Imágenes de proyecto: subir en tu carpeta"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Imágenes de proyecto: borrar las tuyas"
  on storage.objects for delete to authenticated
  using (bucket_id = 'project-images' and (storage.foldername(name))[1] = (select auth.uid())::text);