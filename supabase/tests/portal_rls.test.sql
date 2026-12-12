begin;

select plan(6);

select ok(
  (
    select pg_catalog.bool_and(relrowsecurity)
    from pg_catalog.pg_class
    where oid = any(array[
      'public.companies'::regclass,
      'public.departments'::regclass,
      'public.profiles'::regclass,
      'public.employees'::regclass,
      'public.announcements'::regclass,
      'public.contacts'::regclass
    ])
  ),
  'RLS is enabled on every exposed portal table'
);

select ok(
  not exists (
    select 1
    from unnest(array['companies', 'departments', 'profiles', 'employees', 'announcements', 'contacts']) as portal_table(name)
    where not has_table_privilege('authenticated', 'public.' || portal_table.name, 'SELECT')
  ),
  'authenticated users have read access to portal data'
);

select ok(
  not exists (
    select 1
    from unnest(array['companies', 'departments', 'profiles', 'employees', 'announcements', 'contacts']) as portal_table(name)
    where has_table_privilege('anon', 'public.' || portal_table.name, 'SELECT')
  ),
  'anonymous users cannot read portal data'
);

select ok(
  not exists (
    select 1
    from unnest(array['companies', 'departments', 'profiles', 'employees', 'announcements', 'contacts']) as portal_table(name)
    where has_table_privilege('authenticated', 'public.' || portal_table.name, 'INSERT')
      or has_table_privilege('authenticated', 'public.' || portal_table.name, 'UPDATE')
      or has_table_privilege('authenticated', 'public.' || portal_table.name, 'DELETE')
  ),
  'authenticated portal users have no write privileges'
);

select ok(
  not exists (
    select 1
    from unnest(array['companies', 'departments', 'profiles', 'employees', 'announcements', 'contacts']) as portal_table(name)
    where has_table_privilege('anon', 'public.' || portal_table.name, 'INSERT')
      or has_table_privilege('anon', 'public.' || portal_table.name, 'UPDATE')
      or has_table_privilege('anon', 'public.' || portal_table.name, 'DELETE')
  ),
  'anonymous users have no write privileges'
);

select ok(
  (
    select pg_catalog.count(*) = 6
    from pg_catalog.pg_policies
    where schemaname = 'public'
      and roles @> array['authenticated']::name[]
      and cmd = 'SELECT'
      and policyname in (
        'Signed-in employees can read company profiles',
        'Signed-in employees can read departments',
        'Users can read their own profile',
        'Signed-in employees can read the employee directory',
        'Signed-in employees can read published announcements',
        'Signed-in employees can read company contacts'
      )
  ),
  'each portal table has an authenticated read policy'
);

select * from finish();
rollback;
