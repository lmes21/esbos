-- Respuestas: un solo nivel, siempre dentro del mismo proyecto
alter table public.comments
    add column if not exists parent_id uuid references public.comments(id) on delete cascade;
create index if not exists comments_parent_idx on public.comments (parent_id);
create index if not exists comments_project_created_idx on public.comments (project_id, created_at);

create or replace function public.comments_check_parent()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    p record;
begin
    if new.parent_id is null then
        return new;
    end if;
    select project_id, parent_id into p from public.comments where id = new.parent_id;
    if not found or p.project_id <> new.project_id or p.parent_id is not null then
        raise exception 'invalid_parent';
    end if;
    return new;
end;
$$;

drop trigger if exists comments_check_parent_trg on public.comments;
create trigger comments_check_parent_trg
    before insert on public.comments
    for each row execute function public.comments_check_parent();

grant select (parent_id) on public.comments to anon, authenticated;
grant insert (parent_id) on public.comments to authenticated;

-- Me gusta de comentarios
create table if not exists public.comment_likes (
    user_id    uuid not null references auth.users(id) on delete cascade,
    comment_id uuid not null references public.comments(id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, comment_id)
);
create index if not exists comment_likes_comment_idx on public.comment_likes (comment_id);

alter table public.comment_likes enable row level security;

drop policy if exists "comment_likes_select_all" on public.comment_likes;
create policy "comment_likes_select_all" on public.comment_likes
    for select to anon, authenticated using (true);

drop policy if exists "comment_likes_insert_own" on public.comment_likes;
create policy "comment_likes_insert_own" on public.comment_likes
    for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "comment_likes_delete_own" on public.comment_likes;
create policy "comment_likes_delete_own" on public.comment_likes
    for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.comment_likes from anon, authenticated;
grant select on public.comment_likes to anon, authenticated;
grant insert, delete on public.comment_likes to authenticated;