create table if not exists public.site_api_rate_limits (
  bucket text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0
);

alter table public.site_api_rate_limits enable row level security;
revoke all on public.site_api_rate_limits from public, anon, authenticated;

create or replace function public.consume_site_api_limit(
  p_bucket text,
  p_window_seconds integer,
  p_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_window_seconds < 1 or p_limit < 1 then
    raise exception 'Rate limit window and limit must be positive';
  end if;

  insert into public.site_api_rate_limits (bucket, window_started_at, request_count)
  values (p_bucket, clock_timestamp(), 1)
  on conflict (bucket) do update
  set
    window_started_at = case
      when public.site_api_rate_limits.window_started_at
        <= clock_timestamp() - make_interval(secs => p_window_seconds)
      then clock_timestamp()
      else public.site_api_rate_limits.window_started_at
    end,
    request_count = case
      when public.site_api_rate_limits.window_started_at
        <= clock_timestamp() - make_interval(secs => p_window_seconds)
      then 1
      else least(public.site_api_rate_limits.request_count + 1, p_limit + 1)
    end
  returning request_count into current_count;

  return current_count <= p_limit;
end;
$$;

revoke all on function public.consume_site_api_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_site_api_limit(text, integer, integer)
  to service_role;

create or replace function public.increment_anon_message_likes(
  p_message_id text,
  p_delta integer
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_likes integer;
begin
  if p_delta not in (-1, 1) then
    raise exception 'Like delta must be -1 or 1';
  end if;

  update public.anon_messages
  set likes = greatest(0, coalesce(likes, 0) + p_delta)
  where id::text = p_message_id
  returning likes into updated_likes;

  if not found then
    raise exception 'Anonymous message not found';
  end if;

  return updated_likes;
end;
$$;

revoke all on function public.increment_anon_message_likes(text, integer)
  from public, anon, authenticated;
grant execute on function public.increment_anon_message_likes(text, integer)
  to service_role;
