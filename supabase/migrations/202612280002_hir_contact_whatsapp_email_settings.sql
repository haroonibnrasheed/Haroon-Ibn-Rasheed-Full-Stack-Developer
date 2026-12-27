-- HIR public contact, WhatsApp and email settings.
-- Public visitors can read only these explicitly public setting keys.
drop policy if exists "Public can read contact settings" on public.site_settings;
create policy "Public can read contact settings"
on public.site_settings for select to anon, authenticated
using (setting_key in ('contact_whatsapp','contact_email','public_profile_image'));

insert into public.site_settings(setting_key,setting_value)
values
('contact_whatsapp', jsonb_build_object(
  'phones', jsonb_build_array(
    jsonb_build_object('id','primary','label','Primary Phone','number','+923478140162','enabled',true,'isPrimary',true),
    jsonb_build_object('id','secondary','label','Secondary Phone','number','+923189842581','enabled',true,'isPrimary',false)
  ),
  'whatsappNumber','923478140162',
  'floatingEnabled',true,
  'greetingEnabled',false,
  'greetingText','Need help with a project? Let''s talk!',
  'visibility','all'
)),
('contact_email', jsonb_build_object('emails',jsonb_build_array()))
on conflict(setting_key) do nothing;
