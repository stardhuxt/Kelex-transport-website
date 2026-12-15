"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import { BUSES_PER_DIRECTION, toMoments, type Direction } from "@/lib/departures";

export type DepartureFormState = { ok: boolean; message: string } | null;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function clean(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

/** One form, two buttons: "save" (also restarts its 24 hours on the website) or "remove". */
export async function departureFormAction(_prev: DepartureFormState, formData: FormData): Promise<DepartureFormState> {
  try {
    return formData.get("intent") === "remove" ? await removeDeparture(formData) : await saveDeparture(formData);
  } catch (err) {
    // A sign-in redirect must still happen; anything else becomes a calm message on the form.
    unstable_rethrow(err);
    return { ok: false, message: "The admin system can't be reached right now. Please wait a minute and try again." };
  }
}

/** Saves one bus. */
async function saveDeparture(formData: FormData): Promise<DepartureFormState> {
  await requireStaff();

  const direction = String(formData.get("direction")) as Direction;
  const slot = Number(formData.get("slot"));
  if (!["ng_gh", "gh_ng"].includes(direction) || !Number.isInteger(slot) || slot < 1 || slot > BUSES_PER_DIRECTION) {
    return { ok: false, message: "Something went wrong with this form. Please reload the page and try again." };
  }

  const bus_name = clean(formData.get("bus_name"), 60);
  const bus_colour = clean(formData.get("bus_colour"), 30);
  const plate_number = clean(formData.get("plate_number"), 20).toUpperCase();
  const boarding_point = clean(formData.get("boarding_point"), 80);
  const date = String(formData.get("date") ?? "");
  const reportTime = String(formData.get("report_time") ?? "");
  const departTime = String(formData.get("depart_time") ?? "");

  const missing: string[] = [];
  if (!bus_name) missing.push("bus name");
  if (!bus_colour) missing.push("bus colour");
  if (!plate_number) missing.push("number plate");
  if (!boarding_point) missing.push("boarding point");
  if (!DATE_RE.test(date)) missing.push("date");
  if (!TIME_RE.test(reportTime)) missing.push("reporting time");
  if (!TIME_RE.test(departTime)) missing.push("departure time");
  if (missing.length) return { ok: false, message: `Please fill in the ${missing.join(", ")}.` };
  if (reportTime === departTime) {
    return { ok: false, message: "The departure time must be later than the reporting time." };
  }

  const moments = toMoments(direction, date, reportTime, departTime);
  if (!moments) return { ok: false, message: "Please check the date and times." };

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("bus_departures").upsert(
      {
        direction,
        slot,
        bus_name,
        bus_colour,
        plate_number,
        boarding_point,
        ...moments,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "direction,slot" },
    );
    if (error) throw error;
  } catch {
    return { ok: false, message: "This bus could not be saved. Please wait a moment and try again." };
  }

  revalidatePath("/admin/departures");
  revalidatePath("/");
  return { ok: true, message: "Saved. It is now on the website for the next 24 hours." };
}

/** Takes one bus off the website straight away. */
async function removeDeparture(formData: FormData): Promise<DepartureFormState> {
  await requireStaff();
  const direction = String(formData.get("direction"));
  const slot = Number(formData.get("slot"));
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("bus_departures").delete().eq("direction", direction).eq("slot", slot);
    if (error) throw error;
  } catch {
    return { ok: false, message: "This bus could not be removed. Please try again." };
  }
  revalidatePath("/admin/departures");
  revalidatePath("/");
  return { ok: true, message: "Removed from the website." };
}
