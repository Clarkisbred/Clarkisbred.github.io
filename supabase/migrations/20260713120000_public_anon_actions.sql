create table if not exists public.anon_message_likes (
  message_id text not null,
  visitor_id uuid not null,
  created_at timestamptz not null default clock_timestamp(),
  primary key (message_id, visitor_id)
);

alter table public.anon_message_likes enable row level security;
revoke all on public.anon_message_likes from public, anon, authenticated;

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

  if p_liked then
    insert into public.anon_message_likes (message_id, visitor_id)
    values (p_message_id, p_visitor_id)
    on conflict do nothing;
    get diagnostics changed_rows = row_count;
  else
    delete from public.anon_message_likes
    where message_id = p_message_id and visitor_id = p_visitor_id;
    get diagnostics changed_rows = row_count;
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

revoke all on function public.set_anon_message_like(text, uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.set_anon_message_like(text, uuid, boolean)
  to anon, authenticated;

create or replace function public.cleanup_anon_message_likes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.anon_message_likes where message_id = old.id::text;
  return old;
end;
$$;

revoke all on function public.cleanup_anon_message_likes()
  from public, anon, authenticated;

drop trigger if exists anon_message_likes_cleanup on public.anon_messages;
create trigger anon_message_likes_cleanup
after delete on public.anon_messages
for each row execute function public.cleanup_anon_message_likes();
