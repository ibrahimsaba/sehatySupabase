create type public.appointment_status as enum(
    'pending',
    'approved',
    'rejected',
    'canceled',
    'completed',
    'no_show'
);
create table public.appointments (
    id uuid primary key default gen_random_uuid(),
    patient_id uuid references public.patients(id) on delete  restrict,
    doctor_id uuid references public.doctors(id) on delete restrict,
    starts_at timestamptz not null,
    ends_at timestamptz not null,
    status public.appointment_status not null default 'pending',
    reason text,
    requested_by uuid references public.profiles(id) on delete set null,
    approved_by uuid references public.profiles(id) on delete set null,
    approved_at timestamptz,
    rejection_reason text,
    created_at timestamptz not null default now(),
    constraint valid_appointment_time check(ends_at > starts_at)

);