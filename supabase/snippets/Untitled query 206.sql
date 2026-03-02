select d.id as doctor_id, d.specialty, da.day_of_week, da.starts_time, da.ends_time
from public.doctors d
join public.doctor_availability da on da.doctor_id = d.id
order by d.created_at, da.day_of_week, da.starts_time;