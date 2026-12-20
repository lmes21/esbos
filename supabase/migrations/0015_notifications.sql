-- Tabla de notificaciones
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in
    ('project_like','comment','reply','comment_like','follow','collab_request')),
  project_id uuid references public.projects(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_recipient_idx
  on public.notifications (recipient_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications (recipient_id) where read_at is null;

-- Evita duplicados (mismo actor, mismo tipo, mismo proyecto/comentario)
create unique index if not exists notifications_dedupe_idx
  on public.notifications (
    recipient_id, actor_id, type,
    coalesce(project_id, '00000000-0000-0000-0000-000000000000'::uuid),
    coalesce(comment_id, '00000000-0000-0000-0000-000000000000'::uuid)
  );

-- Función interna que crea la notificación (nunca a uno mismo)
create or replace function public.create_notification(
  p_recipient uuid, p_actor uuid, p_type text, p_project uuid, p_comment uuid
) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_recipient is null or p_actor is null or p_recipient = p_actor then
    return;
  end if;
  insert into public.notifications (recipient_id, actor_id, type, project_id, comment_id)
  values (p_recipient, p_actor, p_type, p_project, p_comment)
  on conflict do nothing;
end;
$$;
revoke all on function public.create_notification(uuid, uuid, text, uuid, uuid)
  from public, anon, authenticated;

-- Me gusta en un proyecto
create or replace function public.notify_on_like() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  select author_id into v_owner from public.projects where id = new.project_id;
  perform public.create_notification(v_owner, new.user_id, 'project_like', new.project_id, null);
  return new;
end;
$$;
drop trigger if exists notify_on_like_trg on public.likes;
create trigger notify_on_like_trg after insert on public.likes
  for each row execute function public.notify_on_like();

-- Comentario nuevo o respuesta
create or replace function public.notify_on_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_recipient uuid; v_type text;
begin
  if new.hidden then return new; end if;
  if new.parent_id is null then
    select author_id into v_recipient from public.projects where id = new.project_id;
    v_type := 'comment';
  else
    select author_id into v_recipient from public.comments where id = new.parent_id;
    v_type := 'reply';
  end if;
  perform public.create_notification(v_recipient, new.author_id, v_type, new.project_id, new.id);
  return new;
end;
$$;
drop trigger if exists notify_on_comment_trg on public.comments;
create trigger notify_on_comment_trg after insert on public.comments
  for each row execute function public.notify_on_comment();

-- Me gusta en un comentario
create or replace function public.notify_on_comment_like() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_author uuid; v_project uuid;
begin
  select author_id, project_id into v_author, v_project
  from public.comments where id = new.comment_id;
  perform public.create_notification(v_author, new.user_id, 'comment_like', v_project, new.comment_id);
  return new;
end;
$$;
drop trigger if exists notify_on_comment_like_trg on public.comment_likes;
create trigger notify_on_comment_like_trg after insert on public.comment_likes
  for each row execute function public.notify_on_comment_like();

-- Nuevo seguidor
create or replace function public.notify_on_follow() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.create_notification(new.following_id, new.follower_id, 'follow', null, null);
  return new;
end;
$$;
drop trigger if exists notify_on_follow_trg on public.follows;
create trigger notify_on_follow_trg after insert on public.follows
  for each row execute function public.notify_on_follow();

-- Propuesta de colaboración
create or replace function public.notify_on_collab() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.create_notification(new.recipient_id, new.sender_id, 'collab_request', new.project_id, null);
  return new;
end;
$$;
drop trigger if exists notify_on_collab_trg on public.collab_requests;
create trigger notify_on_collab_trg after insert on public.collab_requests
  for each row execute function public.notify_on_collab();

-- Seguridad: cada persona solo ve y gestiona las suyas
alter table public.notifications enable row level security;

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select to authenticated using (recipient_id = (select auth.uid()));

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

drop policy if exists notifications_delete_own on public.notifications;
create policy notifications_delete_own on public.notifications
  for delete to authenticated using (recipient_id = (select auth.uid()));

revoke all on public.notifications from anon, authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;