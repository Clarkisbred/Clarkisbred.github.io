create table if not exists public.secret_replies (
  id bigint generated always as identity primary key,
  message text not null
    check (char_length(btrim(message)) between 1 and 280),
  created_at timestamptz not null default clock_timestamp()
);

create index if not exists secret_replies_created_at_idx
  on public.secret_replies (created_at desc);

alter table public.secret_replies enable row level security;
revoke all on public.secret_replies from public, anon, authenticated;
grant select on public.secret_replies to anon, authenticated;

drop policy if exists "secret replies are publicly readable" on public.secret_replies;
create policy "secret replies are publicly readable"
  on public.secret_replies
  for select
  to anon, authenticated
  using (true);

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

  if not public.consume_site_api_limit(
    'secret-reply:' || p_visitor_id::text,
    3600,
    5
  ) then
    raise exception 'Reply limit reached. Please try again later';
  end if;

  insert into public.secret_replies (message)
  values (normalized_message)
  returning id into inserted_id;

  return inserted_id;
end;
$$;

revoke all on function public.submit_secret_reply(text, uuid)
  from public, anon, authenticated;
grant execute on function public.submit_secret_reply(text, uuid)
  to anon, authenticated;
