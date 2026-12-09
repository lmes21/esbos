-- Reemplaza, en una sola transacción, las imágenes de un proyecto.
-- Es "security invoker": se aplican tus políticas RLS, así que solo funciona con proyectos tuyos.
create function public.replace_project_images(p_project_id uuid, p_images jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(p_images) is distinct from 'array' then
    raise exception 'invalid_images';
  end if;
  if jsonb_array_length(p_images) not between 1 and 6 then
    raise exception 'invalid_images';
  end if;

  delete from public.project_images where project_id = p_project_id;

  insert into public.project_images (project_id, path, position, alt_text)
  select
    p_project_id,
    img ->> 'path',
    (ord - 1)::smallint,
    nullif(img ->> 'alt', '')
  from jsonb_array_elements(p_images) with ordinality as t(img, ord);
end;
$$;

revoke execute on function public.replace_project_images(uuid, jsonb) from public, anon;
grant execute on function public.replace_project_images(uuid, jsonb) to authenticated;