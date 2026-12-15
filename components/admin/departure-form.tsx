"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { departureFormAction, type DepartureFormState } from "@/lib/actions/departures";
import { BUS_COLOURS, ROUTES, type BusDeparture, type Direction } from "@/lib/departures";

const field =
  "block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

export type SlotStatus = { tone: "live" | "hidden" | "empty"; text: string };

export function DepartureForm({
  direction,
  slot,
  departure,
  defaults,
  status,
}: {
  direction: Direction;
  slot: number;
  departure?: BusDeparture;
  /** Date and times to show in the boxes (already in the boarding point's local time). */
  defaults: { date: string; report: string; depart: string };
  status: SlotStatus;
}) {
  const route = ROUTES[direction];
  const [message, formAction, busy] = useActionState<DepartureFormState, FormData>(departureFormAction, null);
  const id = `${direction}-${slot}`;

  const toneClass =
    status.tone === "live"
      ? "bg-emerald-100 text-emerald-900 ring-emerald-300"
      : status.tone === "hidden"
        ? "bg-amber-100 text-amber-900 ring-amber-300"
        : "bg-muted text-muted-foreground ring-border";

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm" data-testid={`slot-${id}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-lg font-semibold">Bus {slot}</h3>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${toneClass}`} data-testid="slot-status">
          {status.tone === "live" ? "On the website" : status.tone === "hidden" ? "Hidden (over 24 hours)" : "Not posted"}
        </span>
      </div>
      <p className="mb-4 text-xs text-muted-foreground">{status.text}</p>

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="direction" value={direction} />
        <input type="hidden" name="slot" value={slot} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className="mb-1 block text-sm font-medium">Bus name</label>
            <input id={`${id}-name`} name="bus_name" defaultValue={departure?.bus_name ?? ""} placeholder="e.g. Toyota Hiace" maxLength={60} className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-colour`} className="mb-1 block text-sm font-medium">Bus colour</label>
            <input id={`${id}-colour`} name="bus_colour" list="bus-colours" defaultValue={departure?.bus_colour ?? ""} placeholder="e.g. White" maxLength={30} className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-plate`} className="mb-1 block text-sm font-medium">Number plate</label>
            <input id={`${id}-plate`} name="plate_number" defaultValue={departure?.plate_number ?? ""} placeholder={direction === "ng_gh" ? "e.g. LND 452 XA" : "e.g. GR 1234-24"} maxLength={20} className={`${field} uppercase placeholder:normal-case`} />
          </div>
          <div>
            <label htmlFor={`${id}-point`} className="mb-1 block text-sm font-medium">Boarding point</label>
            <input id={`${id}-point`} name="boarding_point" defaultValue={departure?.boarding_point || route.defaultBoardingPoint} maxLength={80} className={field} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor={`${id}-date`} className="mb-1 block text-sm font-medium">Date</label>
            <input id={`${id}-date`} type="date" name="date" defaultValue={defaults.date} className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-report`} className="mb-1 block text-sm font-medium">Passengers report at</label>
            <input id={`${id}-report`} type="time" name="report_time" defaultValue={defaults.report} className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-depart`} className="mb-1 block text-sm font-medium">Bus departs at</label>
            <input id={`${id}-depart`} type="time" name="depart_time" defaultValue={defaults.depart} className={field} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Times are in {route.zoneName}.</p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <FormButtons canRemove={Boolean(departure)} />
        </div>
        {message && !busy ? (
          <p role="status" className={`self-start rounded-lg px-3 py-2 text-sm font-medium ${message.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}>
            {message.message}
          </p>
        ) : null}
      </form>
    </div>
  );
}

function FormButtons({ canRemove }: { canRemove: boolean }) {
  const { pending, data } = useFormStatus();
  const intent = pending ? data?.get("intent") : null;
  return (
    <>
      <button
        type="submit"
        name="intent"
        value="save"
        disabled={pending}
        className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {intent === "save" ? "Saving…" : "Save and show on website"}
      </button>
      {canRemove ? (
        <button
          type="submit"
          name="intent"
          value="remove"
          disabled={pending}
          className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          {intent === "remove" ? "Removing…" : "Remove from website"}
        </button>
      ) : null}
    </>
  );
}

/** One shared list of colour suggestions for every colour box on the page. */
export function BusColourOptions() {
  return (
    <datalist id="bus-colours">
      {Object.keys(BUS_COLOURS).map((c) => (
        <option key={c} value={c} />
      ))}
    </datalist>
  );
}
