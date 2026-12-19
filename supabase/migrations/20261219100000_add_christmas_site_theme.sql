alter table public.site_theme_settings
  drop constraint if exists site_theme_settings_theme_check;

alter table public.site_theme_settings
  add constraint site_theme_settings_theme_check
  check (theme in ('default', 'birthday', 'christmas'));
