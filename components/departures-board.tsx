"use client";

import { useEffect, useState } from "react";
import { GhanaFlag, NigeriaFlag } from "@/components/flags";
import {
  DIRECTIONS,
  ROUTES,
  colourSwatch,
  dayLabel,
  departureStatus,
  formatDuration,
  formatTime,
  isFresh,
  updatedAgo,
  type BusDeparture,
  type Direction,
} from "@/lib/departures";

const FLAG = { Nigeria: NigeriaFlag, Ghana: GhanaFlag } as const;

/**
 * The live departure board on the homepage. It starts from the server's clock
 * (so the first paint matches the server exactly) and then ticks every second
 * on the visitor's device: counting down to the reporting time, then
 * "Boarding now" until departure, then "Departed". A bus drops off the board
 * by itself 24 hours after the admin last saved it.
 */
export function DeparturesBoard({ departures, serverNow }: { departures: BusDeparture[]; serverNow: number }) {
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const live = departures.filter((d) => isFresh(d, now));

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      {DIRECTIONS.map((direction) => (
        <RouteColumn
          key={direction}
          direction={direction}
          buses={live
            .filter((d) => d.direction === direction)
            .sort((a, b) => new Date(a.depart_at).getTime() - new Date(b.depart_at).getTime())}
          now={now}
        />
      ))}
    </div>
  );
}

function RouteColumn({ direction, buses, now }: { direction: Direction; buses: BusDeparture[]; now: number }) {
  const route = ROUTES[direction];
  const From = FLAG[route.fromCountry];
  const To = FLAG[route.toCountry];

  return (
    <div className="rounded-3xl bg-secondary/60 p-4 ring-1 ring-border sm:p-5" data-testid={`route-${direction}`}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <From className="h-5 w-7 rounded-sm shadow" />
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent-strong" fill="none">
            <path d="M5 12h14m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <To className="h-5 w-7 rounded-sm shadow" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-wide text-foreground">
            {route.from} to {route.to}
          </h3>
          <p className="text-xs text-muted-foreground">{route.label}</p>
        </div>
      </div>

      {buses.length ? (
        <ul className="space-y-3">
          {buses.map((bus) => (
            <BusCard key={bus.id} bus={bus} now={now} />
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-6 text-center" data-testid="route-empty">
          <p className="font-medium text-foreground">Departure times for this route will be posted shortly.</p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            For today&apos;s schedule, call our {route.from} office on{" "}
            <a href={`tel:${route.officePhone.tel}`} className="font-semibold text-accent-strong underline-offset-2 hover:underline">
              {route.officePhone.display}
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}

function BusCard({ bus, now }: { bus: BusDeparture; now: number }) {
  const status = departureStatus(bus, now);
  const swatch = colourSwatch(bus.bus_colour);
  const day = dayLabel(bus.report_at, bus.direction, now);
  const report = formatTime(bus.report_at, bus.direction);
  const depart = formatTime(bus.depart_at, bus.direction);

  const pill =
    status.stage === "upcoming"
      ? { text: "On schedule", cls: "bg-accent text-accent-foreground" }
      : status.stage === "boarding"
        ? { text: "Boarding now", cls: "bg-emerald-600 text-white" }
        : { text: "Departed", cls: "bg-muted text-muted-foreground ring-1 ring-border" };

  return (
    <li
      className={`rounded-2xl bg-card p-4 text-card-foreground shadow-md ring-1 ring-border transition-opacity ${status.stage === "departed" ? "opacity-75" : ""}`}
      data-testid="bus-card"
      data-stage={status.stage}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-words font-display text-lg font-semibold uppercase leading-tight">{bus.bus_name}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-black/25"
                style={{ background: swatch ?? "transparent" }}
              />
              {bus.bus_colour}
            </span>
            <span aria-hidden="true" className="text-muted-foreground">·</span>
            <span
              className="rounded-md border-2 border-[#111827]/70 bg-white px-1.5 py-px font-mono text-xs font-bold tracking-wider text-[#111827]"
              aria-label={`Number plate ${bus.plate_number}`}
            >
              {bus.plate_number}
            </span>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${pill.cls}`} data-testid="bus-pill">
          {pill.text}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl bg-muted/60 px-3 py-2">
          <dt className="text-xs text-muted-foreground">Report by</dt>
          <dd className="font-display text-xl font-semibold leading-tight">{report}</dd>
        </div>
        <div className="rounded-xl bg-muted/60 px-3 py-2">
          <dt className="text-xs text-muted-foreground">Departs</dt>
          <dd className="font-display text-xl font-semibold leading-tight">{depart}</dd>
        </div>
      </dl>

      {status.stage === "departed" ? (
        <div className="mt-3 rounded-xl bg-muted/60 px-3 py-2.5 text-sm" data-testid="bus-countdown">
          <p className="font-medium">
            This bus has departed ({day.toLowerCase()}, {depart}).
          </p>
        </div>
      ) : (
        <LiveCountdown
          stage={status.stage}
          msLeft={status.msLeft}
          totalMs={
            status.stage === "upcoming"
              ? new Date(bus.report_at).getTime() - new Date(bus.updated_at).getTime()
              : new Date(bus.depart_at).getTime() - new Date(bus.report_at).getTime()
          }
          spoken={
            status.stage === "upcoming"
              ? `${formatDuration(status.msLeft)} until reporting time (${day.toLowerCase()}, ${report})`
              : `Passengers boarding. Departs in ${formatDuration(status.msLeft)}`
          }
        />
      )}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          {bus.boarding_point}
        </span>
        <span>{updatedAgo(bus.updated_at, now)}</span>
      </div>
    </li>
  );
}

/**
 * The ticking clock: days (only when needed), hours, minutes and seconds in
 * separate tiles. Each digit rolls in as it changes, the colons blink once a
 * second, and the bar underneath shrinks as the time runs out.
 */
function LiveCountdown({
  stage,
  msLeft,
  totalMs,
  spoken,
}: {
  stage: "upcoming" | "boarding";
  msLeft: number;
  totalMs: number;
  spoken: string;
}) {
  const secs = Math.max(0, Math.ceil(msLeft / 1000));
  const days = Math.floor(secs / 86400);
  const hours = Math.floor((secs % 86400) / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const left = totalMs > 0 ? Math.min(1, Math.max(0, msLeft / totalMs)) : 0;
  const boarding = stage === "boarding";

  return (
    <div
      className={`mt-3 rounded-xl px-3 py-3 ${boarding ? "bg-emerald-500/15" : "bg-accent/15"}`}
      data-testid="bus-countdown"
      data-seconds={secs}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {boarding ? "Passengers boarding · Departs in" : "Reporting time in"}
      </p>
      <div className="mt-2 flex items-start gap-1 sm:gap-1.5" aria-hidden="true">
        {days > 0 ? (
          <>
            <ClockTile value={days} label={days === 1 ? "Day" : "Days"} boarding={boarding} />
            <Colon />
          </>
        ) : null}
        <ClockTile value={hours} label="Hrs" boarding={boarding} />
        <Colon />
        <ClockTile value={mins} label="Min" boarding={boarding} />
        <Colon />
        <ClockTile value={s} label="Sec" boarding={boarding} highlight />
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${boarding ? "bg-emerald-600" : "bg-accent"}`}
          style={{ width: `${(left * 100).toFixed(2)}%` }}
        />
      </div>
      {/* Screen readers get the same information in words, once a minute rather than every second. */}
      <p className="sr-only">{spoken}</p>
    </div>
  );
}

function ClockTile({ value, label, boarding, highlight }: { value: number; label: string; boarding: boolean; highlight?: boolean }) {
  const digits = String(value).padStart(2, "0").split("");
  const face = highlight ? (boarding ? "bg-emerald-600 text-white" : "bg-accent text-accent-foreground") : "bg-surface-1 text-white";
  return (
    <div className="flex flex-col items-center">
      <div
        className={`flex min-w-[2.9rem] justify-center overflow-hidden rounded-lg px-1.5 py-1 font-display text-2xl font-semibold leading-none tabular-nums shadow-inner sm:min-w-[3.3rem] sm:text-3xl ${face}`}
      >
        {digits.map((d, i) => (
          // A new key whenever the digit changes makes it roll in again.
          <span key={`${i}-${d}`} className="digit-roll py-1">
            {d}
          </span>
        ))}
      </div>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{label}</span>
    </div>
  );
}

function Colon() {
  return <span className="colon-blink pt-1.5 font-display text-2xl font-semibold text-foreground/60 sm:text-3xl">:</span>;
}
