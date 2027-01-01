-- The notebook stays at v2. Quotebook v1 is optional on older clients.
create table if not exists public.quotebook_versions (
 owner uuid not null references auth.users(id) on delete cascade,
 version bigint not null,
 created_at timestamptz not null default now(),
 payload jsonb not null check (jsonb_typeof(payload)='object' and payload->>'version'='1'),
 primary key(owner,version)
);
alter table public.quotebook_versions enable row level security;
revoke all on public.quotebook_versions from public,anon,authenticated;
grant select on public.quotebook_versions to authenticated;
drop policy if exists quote_history_owner on public.quotebook_versions;
create policy quote_history_owner on public.quotebook_versions for select to authenticated
 using ((select auth.uid())=owner);

create or replace function public.version_quotebook() returns trigger
language plpgsql security definer set search_path='' as $$
declare q jsonb := new.payload->'quotes';
begin
 if tg_op='UPDATE' and old.payload ? 'quotes' then
  -- Keep the section if an older client saves an unrelated exercise.
  if q is null then
    new.payload := jsonb_set(new.payload,'{quotes}',old.payload->'quotes');
    return new;
  end if;
  if q=old.payload->'quotes' then return new; end if;
  if not exists(select 1 from public.quotebook_versions where owner=old.owner) then
   insert into public.quotebook_versions(owner,version,created_at,payload)
     values(old.owner,old.version,old.updated_at,old.payload->'quotes');
  end if;
 end if;
 if q is null then return new; end if;
 if (q->>'version') is distinct from '1'
   or jsonb_typeof(q->'saved') is distinct from 'object'
   or jsonb_typeof(q->'collections') is distinct from 'object'
   or jsonb_typeof(q->'personal') is distinct from 'object'
   or jsonb_typeof(q->'preferences') is distinct from 'object'
   or jsonb_typeof(q->'history') is distinct from 'object'
   or jsonb_typeof(q->'notes') is distinct from 'object' then
   raise exception 'Invalid Quotebook';
 end if;
 insert into public.quotebook_versions(owner,version,payload) values(new.owner,new.version,q) on conflict do nothing;
 delete from public.quotebook_versions where owner=new.owner and version in
 (select version from public.quotebook_versions where owner=new.owner order by version desc offset 60);
 return new;
end $$;
revoke all on function public.version_quotebook() from public,anon,authenticated;
drop trigger if exists keep_quotebook on public.notebooks;
-- A BEFORE INSERT trigger would run even for a rejected ON CONFLICT insert.
-- save_notebook raises on conflicts so history writes roll back with the save.
create trigger keep_quotebook before insert or update on public.notebooks
 for each row execute function public.version_quotebook();
