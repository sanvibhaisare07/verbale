-- Re-runnable. No table truncation or service-role access from the client.
create table if not exists public.notebooks (
 owner uuid primary key references auth.users(id) on delete cascade,
 version bigint not null check (version>0),
 payload jsonb not null check (payload->>'version'='2' and jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now()
);
alter table public.notebooks enable row level security;
revoke all on public.notebooks from anon,authenticated;
grant select on public.notebooks to authenticated;
drop policy if exists read_own on public.notebooks;
create policy read_own on public.notebooks for select to authenticated using ((select auth.uid())=owner);
create or replace function public.save_notebook(subject uuid,expected bigint,body jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare rev bigint;
begin
 if auth.uid() is null or auth.uid() is distinct from subject or expected is null or body is null or (body->>'version') is distinct from '2' or jsonb_typeof(body->'sessions') is distinct from 'object' then raise exception 'Invalid notebook'; end if;
 if expected=0 then
 insert into public.notebooks(owner,version,payload) values(auth.uid(),1,body) on conflict do nothing returning version into rev;
 else
 update public.notebooks set payload=body,version=version+1,updated_at=now() where owner=auth.uid() and version=expected returning version into rev;
 end if;
 if rev is null then raise exception 'Conflict'; end if;
 return rev;
end $$;
revoke all on function public.save_notebook(uuid,bigint,jsonb) from public,anon;
grant execute on function public.save_notebook(uuid,bigint,jsonb) to authenticated;
create table if not exists public.ai_usage (
 owner uuid references auth.users(id) on delete cascade, day date, calls integer not null,primary key(owner,day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon,authenticated;
create or replace function public.take_ai_call(subject uuid, quota integer) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 insert into public.ai_usage(owner,day,calls) values(subject,current_date,1)
 on conflict(owner,day) do update set calls=public.ai_usage.calls+1 where public.ai_usage.calls<quota;
 return found;
end $$;
revoke all on function public.take_ai_call(uuid,integer) from public,anon,authenticated;
grant execute on function public.take_ai_call(uuid,integer) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('recordings','recordings',false,10485760,array['audio/webm','audio/mp4','audio/ogg'])
 on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists recordings_read on storage.objects;
create policy recordings_read on storage.objects for select to authenticated using (bucket_id='recordings' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists recordings_add on storage.objects;
create policy recordings_add on storage.objects for insert to authenticated with check (bucket_id='recordings' and (storage.foldername(name))[1]=(select auth.uid())::text and name ~ '\.(webm|mp4|ogg)$');
drop policy if exists recordings_remove on storage.objects;
create policy recordings_remove on storage.objects for delete to authenticated using (bucket_id='recordings' and (storage.foldername(name))[1]=(select auth.uid())::text);
