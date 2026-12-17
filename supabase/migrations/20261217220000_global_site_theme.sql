create table if not exists public.site_theme_settings (
  id smallint primary key default 1 check (id = 1),
  theme text not null default 'default' check (theme in ('default', 'birthday'))
);

insert into public.site_theme_settings (id, theme)
values (1, 'default')
on conflict (id) do nothing;

alter table public.site_theme_settings enable row level security;

revoke all on public.site_theme_settings from public, anon, authenticated;
grant select on public.site_theme_settings to anon, authenticated;
grant select, insert, update, delete on public.site_theme_settings to service_role;

create policy "site theme is publicly readable"
  on public.site_theme_settings
  for select
  to anon, authenticated
  using (true);
