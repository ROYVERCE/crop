alter table public.profiles add column if not exists avatar_url text;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('crop-profile-avatars','crop-profile-avatars',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=2097152,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view CROP profile avatars" on storage.objects;
create policy "Public can view CROP profile avatars" on storage.objects
 for select using (bucket_id='crop-profile-avatars');

drop policy if exists "Users upload their own CROP avatar" on storage.objects;
create policy "Users upload their own CROP avatar" on storage.objects
 for insert to authenticated with check (bucket_id='crop-profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Users update their own CROP avatar" on storage.objects;
create policy "Users update their own CROP avatar" on storage.objects
 for update to authenticated using (bucket_id='crop-profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text)
 with check (bucket_id='crop-profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Users delete their own CROP avatar" on storage.objects;
create policy "Users delete their own CROP avatar" on storage.objects
 for delete to authenticated using (bucket_id='crop-profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);
