create table public.departments (
    id uuid primary key default gen_random_uuid(),
    name text unique not null,
    description text,
    created_at timestamptz not null default now()
);
create table public.doctors (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete set null,
    department_id uuid references public.departments(id) on delete set null,
    specialty text not null,
    license_number text unique not null,
    created_at timestamptz not null default now()
)