create type public.weekday as enum(
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday'
);
create table public.doctor_availability (
    id uuid primary key default gen_random_uuid(),
    doctor_id uuid references public.doctors(id) on delete cascade,
    day_of_week public.weekday not null,
    starts_time time not null,
    ends_time time not null,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    constraint valid_time_range check (ends_time > starts_time),
    constraint unique_doctor_slot unique (doctor_id, day_of_week, starts_time, ends_time)
);