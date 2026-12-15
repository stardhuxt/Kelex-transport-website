import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { BusColourOptions, DepartureForm, type SlotStatus } from "@/components/admin/departure-form";
import {
  BUSES_PER_DIRECTION,
  DIRECTIONS,
  ROUTES,
  SHOW_FOR_HOURS,
  SHOW_FOR_MS,
  dayLabel,
  formatTime,
  isFresh,
  localDateKey,
  localTimeKey,
  type BusDeparture,
  type Direction,
} from "@/lib/departures";

function slotView(direction: Direction, departure: BusDeparture | undefined) {
  const now = Date.now();
  const route = ROUTES[direction];
  const today = localDateKey(now, route.timeZone);

  if (!departure) {
    return {
      defaults: { date: today, report: "", depart: "" },
      status: { tone: "empty", text: "Fill in the details and save to show this bus on the homepage." } as SlotStatus,
    };
  }

  const times = {
    report: localTimeKey(departure.report_at, route.timeZone),
    depart: localTimeKey(departure.depart_at, route.timeZone),
  };

  if (isFresh(departure, now)) {
    const until = new Date(new Date(departure.updated_at).getTime() + SHOW_FOR_MS).toISOString();
    return {
      defaults: { date: localDateKey(new Date(departure.report_at).getTime(), route.timeZone), ...times },
      status: {
        tone: "live",
        text: `Passengers report ${dayLabel(departure.report_at, direction, now).toLowerCase()} at ${formatTime(departure.report_at, direction)} and the bus departs at ${formatTime(departure.depart_at, direction)}. Shows on the website until ${dayLabel(until, direction, now).toLowerCase()} at ${formatTime(until, direction)} unless you save it again.`,
      } as SlotStatus,
    };
  }

  // Older than 24 hours: hidden from visitors. Keep the bus details and the
  // usual times, but move the date to today so posting it again is quick.
  return {
    defaults: { date: today, ...times },
    status: {
      tone: "hidden",
      text: `Not showing on the website because it was saved more than ${SHOW_FOR_HOURS} hours ago. Check the date and times, then save to show it again.`,
    } as SlotStatus,
  };
}

export default async function AdminDeparturesPage() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.from("bus_departures").select("*").order("slot");
  const departures = (data ?? []) as BusDeparture[];

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold">Departures</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Post up to {BUSES_PER_DIRECTION} buses in each direction. Each bus shows on the homepage with a live countdown to the
        reporting time, then &quot;Boarding now&quot; until it leaves, then &quot;Departed&quot;. A bus disappears from the website{" "}
        {SHOW_FOR_HOURS} hours after you last saved it, so the board never shows old times. Saving again restarts the{" "}
        {SHOW_FOR_HOURS} hours.
      </p>
      {error ? (
        <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          The departures could not be loaded right now. Please refresh the page in a minute.
        </p>
      ) : null}

      <BusColourOptions />
      <div className="mt-8 grid gap-10 xl:grid-cols-2">
        {DIRECTIONS.map((direction) => {
          const route = ROUTES[direction];
          return (
            <section key={direction} aria-labelledby={`${direction}-heading`}>
              <h2 id={`${direction}-heading`} className="font-serif text-2xl font-semibold">
                {route.label}
              </h2>
              <p className="mb-4 text-sm text-muted-foreground">
                From {route.from} to {route.to}. Times are {route.zoneName}.
              </p>
              <div className="space-y-5">
                {Array.from({ length: BUSES_PER_DIRECTION }, (_, i) => i + 1).map((slot) => {
                  const departure = departures.find((d) => d.direction === direction && d.slot === slot);
                  const view = slotView(direction, departure);
                  return (
                    <DepartureForm
                      key={`${direction}-${slot}`}
                      direction={direction}
                      slot={slot}
                      departure={departure}
                      defaults={view.defaults}
                      status={view.status}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
