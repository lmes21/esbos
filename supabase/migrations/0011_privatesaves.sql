create table public.saves (
    user_id    uuid not null references auth.users(id) on delete cascade,
    project_id uuid not null references public.projects(id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, project_id)
);
create index saves_user_created_idx on public.saves (user_id, created_at desc);

alter table public.saves enable row level security;

create policy "saves_select_own" on public.saves
    for select to authenticated
    using ((select auth.uid()) = user_id);
create policy "saves_insert_own" on public.saves
    for insert to authenticated
    with check ((select auth.uid()) = user_id);
create policy "saves_delete_own" on public.saves
    for delete to authenticated
    using ((select auth.uid()) = user_id);

revoke all on public.saves from anon, authenticated;
grant select, insert, delete on public.saves to authenticated;