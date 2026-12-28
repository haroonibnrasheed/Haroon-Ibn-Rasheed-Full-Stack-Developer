-- HIR project showcase preview media support.
alter table public.projects add column if not exists preview_video_url text;
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
where id = 'portfolio-media';
