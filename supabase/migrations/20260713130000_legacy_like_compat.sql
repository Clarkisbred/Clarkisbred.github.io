alter table public.anon_message_likes
  add column if not exists is_liked boolean not null default true;

create or replace function public.set_anon_message_like(
  p_message_id text,
  p_visitor_id uuid,
  p_liked boolean
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_rows integer;
  inserted_rows integer;
  previous_state boolean;
  updated_likes integer;
begin
  if p_message_id is null or p_message_id !~ '^[a-zA-Z0-9_-]{1,64}$'
    or p_visitor_id is null or p_liked is null
  then
    raise exception 'Invalid like request';
  end if;

  if not public.consume_site_api_limit(
    'anonymous-like:' || p_visitor_id::text,
    3600,
    120
  ) then
    raise exception 'Like rate limit reached';
  end if;

  perform 1 from public.anon_messages where id::text = p_message_id;
  if not found then
    raise exception 'Anonymous message not found';
  end if;

  insert into public.anon_message_likes (message_id, visitor_id, is_liked)
  values (p_message_id, p_visitor_id, p_liked)
  on conflict (message_id, visitor_id) do nothing;
  get diagnostics inserted_rows = row_count;

  if inserted_rows > 0 then
    changed_rows := 1;
  else
    select is_liked
    into previous_state
    from public.anon_message_likes
    where message_id = p_message_id and visitor_id = p_visitor_id
    for update;

    if previous_state is distinct from p_liked then
      update public.anon_message_likes
      set is_liked = p_liked
      where message_id = p_message_id and visitor_id = p_visitor_id;
      changed_rows := 1;
    else
      changed_rows := 0;
    end if;
  end if;

  if changed_rows > 0 then
    update public.anon_messages
    set likes = greatest(0, coalesce(likes, 0) + case when p_liked then 1 else -1 end)
    where id::text = p_message_id;
  end if;

  select coalesce(likes, 0)
  into updated_likes
  from public.anon_messages
  where id::text = p_message_id;

  return updated_likes;
end;
$$;
