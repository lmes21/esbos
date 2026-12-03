create table public.comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index comments_project_created_idx on public.comments (project_id, created_at);

alter table public.comments enable row level security;

-- Ver: comentarios no ocultos de proyectos que puedas ver
grant select on public.comments to anon, authenticated;
create policy "Comentarios visibles"
  on public.comments for select
  to anon, authenticated
  using (
    not hidden
    and exists (select 1 from public.projects p where p.id = comments.project_id)
  );

-- Comentar: a tu nombre, en proyectos no ocultos ('hidden' no se puede tocar desde la app)
grant insert (project_id, author_id, body) on public.comments to authenticated;
create policy "Comentar con tu cuenta"
  on public.comments for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (select 1 from public.projects p where p.id = comments.project_id and not p.hidden)
  );

-- Borrar: tus comentarios, o cualquiera en tus proyectos
grant delete on public.comments to authenticated;
create policy "Borrar tus comentarios o los de tus proyectos"
  on public.comments for delete
  to authenticated
  using (
    author_id = (select auth.uid())
    or exists (
      select 1 from public.projects p
      where p.id = comments.project_id and p.author_id = (select auth.uid())
    )
  );