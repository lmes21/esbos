create table public.collab_requests (
    id           uuid primary key default gen_random_uuid(),
    project_id   uuid not null references public.projects(id) on delete cascade,
    sender_id    uuid not null references public.profiles(id) on delete cascade,
    recipient_id uuid not null references public.profiles(id) on delete cascade,
    message      text not null check (char_length(message) between 10 and 1000),
    contact      text check (contact is null or char_length(contact) <= 200),
    status       text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
    created_at   timestamptz not null default now(),
    responded_at timestamptz,
    unique (project_id, sender_id),
    check (sender_id <> recipient_id)
);
create index collab_requests_recipient_idx on public.collab_requests (recipient_id, status);
create index collab_requests_sender_idx on public.collab_requests (sender_id);

alter table public.collab_requests enable row level security;

-- Solo emisor y destinatario ven una propuesta
create policy "collab_select_parties" on public.collab_requests
    for select to authenticated
    using ((select auth.uid()) in (sender_id, recipient_id));

-- Solo se puede enviar como uno mismo, "pending", a proyectos que buscan colaboradores
-- y con el autor real del proyecto como destinatario
create policy "collab_insert_own" on public.collab_requests
    for insert to authenticated
    with check (
        (select auth.uid()) = sender_id
        and status = 'pending'
        and exists (
            select 1 from public.projects p
            where p.id = project_id
              and p.author_id = recipient_id
              and p.seeking_collaborators
        )
    );

-- El destinatario solo puede aceptar o rechazar
create policy "collab_update_recipient" on public.collab_requests
    for update to authenticated
    using ((select auth.uid()) = recipient_id)
    with check ((select auth.uid()) = recipient_id and status in ('accepted', 'declined'));

-- El emisor puede retirar una propuesta pendiente
create policy "collab_delete_sender" on public.collab_requests
    for delete to authenticated
    using ((select auth.uid()) = sender_id and status = 'pending');

-- Permisos: el destinatario solo puede cambiar estado y fecha de respuesta
revoke all on public.collab_requests from anon, authenticated;
grant select, insert, delete on public.collab_requests to authenticated;
grant update (status, responded_at) on public.collab_requests to authenticated;