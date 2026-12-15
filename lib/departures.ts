/**
 * Departure board helpers, shared by the admin page and the homepage.
 * Nothing here talks to the database, so it runs the same in the browser and on the server.
 */

export type Direction = "ng_gh" | "gh_ng";

export type BusDeparture = {
  id: string;
  direction: Direction;
  slot: number;
  bus_name: string;
  bus_colour: string;
  plate_number: string;
  boarding_point: string;
  report_at: string;
  depart_at: string;
  updated_at: string;
};

/** How many buses the admin can post in each direction. */
export const BUSES_PER_DIRECTION = 3;

/** How long a saved bus stays on the website. */
export const SHOW_FOR_HOURS = 24;
export const SHOW_FOR_MS = SHOW_FOR_HOURS * 60 * 60 * 1000;

type RouteInfo = {
  label: string;
  from: string;
  to: string;
  fromCountry: "Nigeria" | "Ghana";
  toCountry: "Nigeria" | "Ghana";
  /** Times are entered and shown in the local time of the boarding point. */
  timeZone: string;
  /** Fixed offset of that time zone (neither country changes its clocks). */
  utcOffset: string;
  zoneName: string;
  defaultBoardingPoint: string;
  officePhone: { display: string; tel: string };
};

export const ROUTES: Record<Direction, RouteInfo> = {
  ng_gh: {
    label: "Nigeria to Ghana",
    from: "Lagos",
    to: "Accra",
    fromCountry: "Nigeria",
    toCountry: "Ghana",
    timeZone: "Africa/Lagos",
    utcOffset: "+01:00",
    zoneName: "Lagos time",
    defaultBoardingPoint: "Kelex Lagos office",
    officePhone: { display: "+234 805 890 0683", tel: "+2348058900683" },
  },
  gh_ng: {
    label: "Ghana to Nigeria",
    from: "Accra",
    to: "Lagos",
    fromCountry: "Ghana",
    toCountry: "Nigeria",
    timeZone: "Africa/Accra",
    utcOffset: "+00:00",
    zoneName: "Accra time",
    defaultBoardingPoint: "Kelex Accra office",
    officePhone: { display: "+233 24 690 7866", tel: "+233246907866" },
  },
};

export const DIRECTIONS: Direction[] = ["ng_gh", "gh_ng"];

/** Common bus colours offered in the admin form (any other colour can still be typed). */
export const BUS_COLOURS: Record<string, string> = {
  White: "#f8fafc",
  Black: "#111827",
  Silver: "#c0c6cf",
  Grey: "#6b7280",
  Blue: "#1d4ed8",
  "Navy blue": "#1e2a5a",
  Red: "#c81e1e",
  Maroon: "#7f1d1d",
  Green: "#15803d",
  Yellow: "#facc15",
  Gold: "#c8a032",
  Cream: "#f3e9cf",
  Brown: "#7c4a21",
  Orange: "#ea7a17",
};

/** The swatch colour for a colour name, or null if it is not one we know. */
export function colourSwatch(name: string): string | null {
  const key = Object.keys(BUS_COLOURS).find((k) => k.toLowerCase() === name.trim().toLowerCase());
  return key ? BUS_COLOURS[key] : null;
}

export function isFresh(d: Pick<BusDeparture, "updated_at">, now: number): boolean {
  return now - new Date(d.updated_at).getTime() < SHOW_FOR_MS;
}

/** "9:00 AM" in the route's own time zone. */
export function formatTime(iso: string, direction: Direction): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ROUTES[direction].timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

/** YYYY-MM-DD for a moment, as seen in the given time zone. */
export function localDateKey(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
}

/** HH:MM (24-hour) for a moment, as seen in the given time zone. */
export function localTimeKey(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
}

/** "Today", "Tomorrow", "Yesterday" or "Wed 17 Dec", in the route's time zone. */
export function dayLabel(iso: string, direction: Direction, now: number): string {
  const tz = ROUTES[direction].timeZone;
  const day = localDateKey(new Date(iso).getTime(), tz);
  const today = localDateKey(now, tz);
  const oneDay = 24 * 60 * 60 * 1000;
  if (day === today) return "Today";
  if (day === localDateKey(now + oneDay, tz)) return "Tomorrow";
  if (day === localDateKey(now - oneDay, tz)) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
}

/** "1 hr 30 min", "45 min", "2 days 3 hr". Always rounds up, so it never says 0 min early. */
export function formatDuration(ms: number): string {
  const totalMin = Math.max(1, Math.ceil(ms / 60000));
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const mins = totalMin % 60;
  if (days > 0) return `${days} ${days === 1 ? "day" : "days"}${hours ? ` ${hours} hr` : ""}`;
  if (hours > 0) return `${hours} hr${mins ? ` ${mins} min` : ""}`;
  return `${mins} min`;
}

/** "Updated just now", "Updated 2 hours ago". */
export function updatedAgo(iso: string, now: number): string {
  const mins = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Updated just now";
  if (mins < 60) return `Updated ${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  return `Updated ${hrs} ${hrs === 1 ? "hour" : "hours"} ago`;
}

export type DepartureStatus =
  | { stage: "upcoming"; msLeft: number; target: "report" }
  | { stage: "boarding"; msLeft: number; target: "depart" }
  | { stage: "departed" };

/**
 * Where a bus is right now:
 * - before the reporting time: counting down to it
 * - between reporting and departure: boarding, counting down to departure
 * - after departure: departed
 */
export function departureStatus(d: Pick<BusDeparture, "report_at" | "depart_at">, now: number): DepartureStatus {
  const report = new Date(d.report_at).getTime();
  const depart = new Date(d.depart_at).getTime();
  if (now < report) return { stage: "upcoming", msLeft: report - now, target: "report" };
  if (now < depart) return { stage: "boarding", msLeft: depart - now, target: "depart" };
  return { stage: "departed" };
}

/**
 * Turns the admin's date and clock times (local to the boarding point) into
 * exact moments. If the departure clock time is earlier than the reporting
 * time, the bus leaves after midnight, so it is moved to the next day.
 */
export function toMoments(direction: Direction, date: string, reportTime: string, departTime: string) {
  const off = ROUTES[direction].utcOffset;
  const report = new Date(`${date}T${reportTime}:00${off}`);
  let depart = new Date(`${date}T${departTime}:00${off}`);
  if (Number.isNaN(report.getTime()) || Number.isNaN(depart.getTime())) return null;
  if (depart.getTime() < report.getTime()) depart = new Date(depart.getTime() + 24 * 60 * 60 * 1000);
  return { report_at: report.toISOString(), depart_at: depart.toISOString() };
}
