-- Public access is limited to the published footer document. Draft remains admin-only.
drop policy if exists "Public can read published footer settings" on public.site_settings;
create policy "Public can read published footer settings" on public.site_settings
for select to anon, authenticated
using (setting_key = 'footer_published');

-- Seed the first published footer from existing contact settings; no duplicate table or fake email/social account.
insert into public.site_settings (setting_key, setting_value)
values (
  'footer_published',
  jsonb_build_object(
    'visible', true,
    'brandName', 'Haroon Ibn Rasheed',
    'role', 'Full-Stack Developer',
    'tagline', 'Building Modern Websites, ERP Systems & AI-Powered Applications.',
    'intro', 'I create thoughtful digital experiences and practical software that help ideas become useful products.',
    'quickHeading', 'Explore',
    'contactHeading', 'Get in touch',
    'socialHeading', 'Connect',
    'ctaHeading', 'Have a project in mind?',
    'ctaText', 'Let’s build something meaningful.',
    'ctaUrl', '#contact',
    'copyright', '© {year} Haroon Ibn Rasheed. All rights reserved.',
    'phones', coalesce((select setting_value->'phones' from public.site_settings where setting_key='contact_whatsapp'), '[]'::jsonb),
    'emails', coalesce((select setting_value->'emails' from public.site_settings where setting_key='contact_email'), '[]'::jsonb),
    'socials', '[]'::jsonb,
    'navigation', jsonb_build_array(
      jsonb_build_object('id','home','label','Home','href','#home','enabled',true),
      jsonb_build_object('id','about','label','About','href','#about','enabled',true),
      jsonb_build_object('id','services','label','Services','href','#services','enabled',true),
      jsonb_build_object('id','projects','label','Projects','href','#projects','enabled',true),
      jsonb_build_object('id','skills','label','Skills','href','#skills','enabled',true),
      jsonb_build_object('id','journey','label','My Journey','href','#journey','enabled',true),
      jsonb_build_object('id','contact','label','Contact','href','#contact','enabled',true)
    )
  )
)
on conflict (setting_key) do nothing;
