-- Me gusta
create table public.likes (
    user_id    uuid not null references auth.users(id) on delete cascade,
    project_id uuid not null references public.projects(id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, project_id)
);
create index likes_project_id_idx on public.likes (project_id);

alter table public.likes enable row level security;

create policy "likes_select_public" on public.likes
    for select using (true);
create policy "likes_insert_own" on public.likes
    for insert to authenticated
    with check ((select auth.uid()) = user_id);
create policy "likes_delete_own" on public.likes
    for delete to authenticated
    using ((select auth.uid()) = user_id);

-- Seguidores
create table public.follows (
    follower_id  uuid not null references public.profiles(id) on delete cascade,
    following_id uuid not null references public.profiles(id) on delete cascade,
    created_at   timestamptz not null default now(),
    primary key (follower_id, following_id),
    check (follower_id <> following_id)
);
create index follows_following_id_idx on public.follows (following_id);

alter table public.follows enable row level security;

create policy "follows_select_public" on public.follows
    for select using (true);
create policy "follows_insert_own" on public.follows
    for insert to authenticated
    with check ((select auth.uid()) = follower_id);
create policy "follows_delete_own" on public.follows
    for delete to authenticated
    using ((select auth.uid()) = follower_id);