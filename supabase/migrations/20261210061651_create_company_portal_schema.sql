-- Company Information Portal
-- Initial database schema

-- 1. User roles
create type public.app_role as enum (
  'admin',
  'hr',
  'manager',
  'employee'
);

-- 2. Departments
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz default now()
);

-- 3. User profiles
create table public.profiles (
  id uuid primary key references auth.users(id)
    on delete cascade,
  full_name text not null,
  role public.app_role not null default 'employee',
  department_id uuid references public.departments(id)
    on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. Companies
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  registration_number text,
  address text,
  phone text,
  email text,
  website text,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. Employees
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id)
    on delete set null,
  employee_code text unique not null,
  full_name text not null,
  email text,
  phone text,
  job_title text,
  department_id uuid references public.departments(id)
    on delete set null,
  employment_status text default 'active',
  joining_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. Announcements
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  created_by uuid references auth.users(id),
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 7. Contacts
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text,
  email text,
  phone text,
  department_id uuid references public.departments(id),
  created_at timestamptz default now()
);

-- 8. Performance indexes
create index employees_department_idx
  on public.employees(department_id);

create index profiles_department_idx
  on public.profiles(department_id);

create index announcements_created_at_idx
  on public.announcements(created_at desc);

-- 9. Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.companies enable row level security;
alter table public.employees enable row level security;
alter table public.announcements enable row level security;
alter table public.contacts enable row level security;
