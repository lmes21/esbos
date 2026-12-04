create function public.limit_comment_rate()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.comments
      where author_id = new.author_id
        and created_at > now() - interval '1 minute') >= 5
     or (select count(*) from public.comments
      where author_id = new.author_id
        and created_at > now() - interval '1 hour') >= 50 then
    raise exception 'rate_limit';
  end if;
  return new;
end;
$$;

create trigger comments_rate_limit
  before insert on public.comments
  for each row execute function public.limit_comment_rate();

create function public.limit_project_rate()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.projects
      where author_id = new.author_id
        and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate_limit';
  end if;
  return new;
end;
$$;

create trigger projects_rate_limit
  before insert on public.projects
  for each row execute function public.limit_project_rate();