alter table public.companies
  add column full_name text,
  add column tagline text not null default '',
  add column founded_year integer,
  add column employee_count integer not null default 0 check (employee_count >= 0),
  add column department_count integer not null default 0 check (department_count >= 0),
  add column locations_count integer not null default 0 check (locations_count >= 0),
  add column industry text not null default '',
  add column headquarters text not null default '';

update public.companies
set full_name = name
where full_name is null;

alter table public.companies
  alter column full_name set not null;

insert into public.companies (
  id, name, full_name, tagline, description, founded_year,
  employee_count, department_count, locations_count, website,
  industry, headquarters, address, phone, email
)
select
  '10000000-0000-4000-8000-000000000001',
  'Northstar',
  'Northstar Technologies, Inc.',
  'Building what’s next, together.',
  'Northstar is a global technology company helping teams do their best work through thoughtful software, trusted partnerships, and a commitment to lasting progress.',
  2012, 248, 8, 5, 'northstar.example', 'Technology', 'San Francisco, CA',
  '455 Mission Street, Suite 1800, San Francisco, CA 94105',
  '+1 (415) 555-0148', 'hello@northstar.example'
where not exists (select 1 from public.companies);

alter table public.departments
  add column company_id uuid references public.companies(id) on delete cascade,
  add column lead_name text not null default '',
  add column member_count integer not null default 0 check (member_count >= 0),
  add column icon text not null default 'code',
  add column color text not null default 'blue'
    check (color in ('blue', 'violet', 'amber', 'pink', 'rose', 'green', 'cyan', 'orange')),
  add column updated_at timestamptz not null default now();

update public.departments
set company_id = (select id from public.companies order by created_at limit 1)
where company_id is null;

alter table public.departments
  alter column company_id set not null;

alter table public.employees
  add column company_id uuid references public.companies(id) on delete cascade,
  add column location text not null default '',
  add column color text not null default 'blue'
    check (color in ('blue', 'violet', 'amber', 'pink', 'rose', 'green', 'cyan', 'orange'));

update public.employees
set company_id = (select id from public.companies order by created_at limit 1)
where company_id is null;

alter table public.employees
  alter column company_id set not null;

alter table public.announcements
  add column company_id uuid references public.companies(id) on delete cascade,
  add column category text not null default 'Company news',
  add column excerpt text not null default '',
  add column author text not null default 'Company Updates',
  add column featured boolean not null default false;

update public.announcements
set
  company_id = (select id from public.companies order by created_at limit 1),
  excerpt = case when excerpt = '' then pg_catalog.left(content, 280) else excerpt end,
  author = coalesce(
    (select profiles.full_name from public.profiles where profiles.id = announcements.created_by),
    author
  )
where company_id is null;

alter table public.announcements
  alter column company_id set not null;

alter table public.contacts
  add column company_id uuid references public.companies(id) on delete cascade,
  add column contact_type text not null default 'general'
    check (contact_type in ('general', 'people', 'partnerships', 'press')),
  add column description text not null default '',
  add column icon text not null default 'building',
  add column tone text not null default 'blue'
    check (tone in ('blue', 'violet', 'amber', 'pink', 'rose', 'green', 'cyan', 'orange')),
  add column updated_at timestamptz not null default now();

update public.contacts
set
  company_id = (select id from public.companies order by created_at limit 1),
  description = coalesce(position, '')
where company_id is null;

alter table public.contacts
  alter column company_id set not null;

create index departments_company_id_idx on public.departments(company_id);
create index employees_company_id_idx on public.employees(company_id);
create index announcements_company_created_idx on public.announcements(company_id, created_at desc);
create index announcements_created_by_idx on public.announcements(created_by);
create index contacts_company_id_idx on public.contacts(company_id);
create index contacts_department_id_idx on public.contacts(department_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger departments_set_updated_at
before update on public.departments
for each row execute function public.set_updated_at();

create trigger companies_set_updated_at
before update on public.companies
for each row execute function public.set_updated_at();

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger employees_set_updated_at
before update on public.employees
for each row execute function public.set_updated_at();

create trigger announcements_set_updated_at
before update on public.announcements
for each row execute function public.set_updated_at();

create trigger contacts_set_updated_at
before update on public.contacts
for each row execute function public.set_updated_at();

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.create_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(pg_catalog.split_part(new.email, '@', 1), ''),
      'Employee'
    )
  );
  return new;
end;
$$;

revoke all on function private.create_user_profile() from public, anon, authenticated;

insert into public.profiles (id, full_name)
select
  users.id,
  coalesce(
    nullif(pg_catalog.btrim(users.raw_user_meta_data ->> 'full_name'), ''),
    nullif(pg_catalog.split_part(users.email, '@', 1), ''),
    'Employee'
  )
from auth.users as users
on conflict (id) do nothing;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.create_user_profile();

alter table public.companies enable row level security;
alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.announcements enable row level security;
alter table public.contacts enable row level security;

revoke all on table
  public.companies,
  public.departments,
  public.profiles,
  public.employees,
  public.announcements,
  public.contacts
from anon, authenticated;

grant select on table
  public.companies,
  public.departments,
  public.profiles,
  public.employees,
  public.announcements,
  public.contacts
to authenticated;

create policy "Signed-in employees can read company profiles"
on public.companies for select to authenticated
using (true);

create policy "Signed-in employees can read departments"
on public.departments for select to authenticated
using (true);

create policy "Users can read their own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy "Signed-in employees can read the employee directory"
on public.employees for select to authenticated
using (true);

create policy "Signed-in employees can read published announcements"
on public.announcements for select to authenticated
using (published);

create policy "Signed-in employees can read company contacts"
on public.contacts for select to authenticated
using (true);

alter table public.companies replica identity full;
alter table public.departments replica identity full;
alter table public.employees replica identity full;
alter table public.announcements replica identity full;
alter table public.contacts replica identity full;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['companies', 'departments', 'employees', 'announcements', 'contacts']
  loop
    if not exists (
      select 1
      from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute pg_catalog.format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;