create or replace function public.submit_secret_reply(
  p_message text,
  p_visitor_id uuid
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_message text := btrim(coalesce(p_message, ''));
  inserted_id bigint;
begin
  if p_visitor_id is null
    or char_length(normalized_message) not between 1 and 280
  then
    raise exception 'Enter a reply between 1 and 280 characters';
  end if;

  insert into public.secret_replies (message)
  values (normalized_message)
  returning id into inserted_id;

  return inserted_id;
end;
$$;
