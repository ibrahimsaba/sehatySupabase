import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function toWeekday(d: Date) {
  // JS: 0=Sunday .. 6=Saturday
  const names = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  return names[d.getDay()];
}

serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method Not Allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !supabaseAnonKey) return json(500, { error: "Missing env vars" });

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const body = await req.json().catch(() => null);
  if (!body) return json(400, { error: "Invalid JSON" });

  const { patient_id, doctor_id, starts_at, ends_at, reason } = body;

  if (!patient_id || !doctor_id || !starts_at || !ends_at) {
    return json(400, { error: "patient_id, doctor_id, starts_at, ends_at are required" });
  }

  const start = new Date(starts_at);
  const end = new Date(ends_at);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return json(400, { error: "starts_at / ends_at must be valid ISO datetime strings" });
  }
  if (end <= start) return json(400, { error: "ends_at must be after starts_at" });

  const weekday = toWeekday(start);

  // we compare time-of-day (local to the timestamp given)
// Extract "HH:MM:SS" from the input ISO string (keeps user's offset/local time)
const startTime = String(starts_at).slice(11, 19);
const endTime = String(ends_at).slice(11, 19);
  // IMPORTANT: your columns are starts_time / ends_time (as you mentioned in errors)
  const { data: slots, error: slotErr } = await supabase
    .from("doctor_availability")
    .select("id, doctor_id, day_of_week, starts_time, ends_time, is_active")
    .eq("doctor_id", doctor_id)
    .eq("day_of_week", weekday)
    .eq("is_active", true);

  if (slotErr) return json(400, { error: slotErr.message });

  const isWithin = (slot: any) => {
    // slot.starts_time and slot.ends_time returned like "10:00:00"
    return slot.starts_time <= startTime && slot.ends_time >= endTime;
  };

  const ok = (slots ?? []).some(isWithin);
  if (!ok) {
    return json(409, { error: "Doctor not available for this time range", weekday, startTime, endTime });
  }

  // Insert appointment
  const { data: appt, error: insErr } = await supabase
    .from("appointments")
    .insert({
      patient_id,
      doctor_id,
      starts_at,
      ends_at,
      reason: reason ?? null,
      status: "pending",
    })
    .select("*")
    .single();

  if (insErr) return json(400, { error: insErr.message });

  return json(201, { appointment: appt });
});