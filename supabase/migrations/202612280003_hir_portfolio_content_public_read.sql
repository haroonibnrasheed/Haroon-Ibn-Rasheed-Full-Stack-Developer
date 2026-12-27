-- Public visitors may read only the editable portfolio content document.
-- All writes remain restricted to authenticated administrators by existing RLS policies.
drop policy if exists "Public can read portfolio content setting" on public.site_settings;
create policy "Public can read portfolio content setting" on public.site_settings
for select to anon, authenticated using (setting_key = 'portfolio_content');
