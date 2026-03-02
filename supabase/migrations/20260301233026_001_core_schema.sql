create type public.user_role as enum(
    'admin',
    'doctor',
    'nurse',
    'receptionist',
    'patient'
);
create type public.user_language as enum(
    'Arabic',
    'English'
);
create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null,
    phone varchar(20),
    role public.user_role not null default 'patient',
    language_preference public.user_language not null default 'Arabic',
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);
 