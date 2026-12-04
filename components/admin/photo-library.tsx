"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { mediaUrl } from "@/lib/storage/media";
import { saveMediaDetailsAction, saveMediaOrderAction, softDeleteMediaFormAction } from "@/lib/actions/media-form";
import type { MediaAsset } from "@/lib/db/types";

/**
 * The admin photo library. Photos are numbered in the order they appear in
 * the homepage gallery. Drag a photo by its handle (or use its arrows) to
 * move it, then press "Done, save this order": the homepage then shows the
 * photos in exactly this order.
 */
export function PhotoLibrary({ photos }: { photos: MediaAsset[] }) {
  const router = useRouter();
  const savedOrder = useMemo(() => photos.map((p) => p.id), [photos]);
  const byId = useMemo(() => new Map(photos.map((p) => [p.id, p])), [photos]);
  // The admin's own arrangement, or null when nothing has been moved.
  const [arranged, setArranged] = useState<string[] | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [saving, startSaving] = useTransition();

  // If the library changes on the server while photos are being arranged (a
  // photo added, removed or edited), keep the arrangement, drop photos that
  // are gone and add new ones at the end.
  const order = useMemo(() => {
    if (!arranged) return savedOrder;
    const kept = arranged.filter((id) => byId.has(id));
    return [...kept, ...savedOrder.filter((id) => !kept.includes(id))];
  }, [arranged, savedOrder, byId]);
  const setOrder = (update: (current: string[]) => string[]) => setArranged(update(order));

  // Once saved, the server's order matches this one and the bar disappears.
  const dirty = order.some((id, i) => id !== savedOrder[i]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // What screen readers say while a photo is being moved.
  const describe = (id: string | number) => {
    const at = order.indexOf(String(id));
    return `photo ${at + 1}, ${byId.get(String(id))?.alt_text ?? ""}`;
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${describe(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${describe(active.id)} is over place ${order.indexOf(String(over.id)) + 1}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `Dropped at place ${order.indexOf(String(over.id)) + 1}. Press Done, save this order to keep it.` : `Dropped ${describe(active.id)}.`,
    onDragCancel: ({ active }) => `Moving cancelled. ${describe(active.id)} stays where it was.`,
  };

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setMessage(null);
    setOrder((current) => arrayMove(current, current.indexOf(String(active.id)), current.indexOf(String(over.id))));
  }

  function move(id: string, delta: number) {
    setMessage(null);
    setOrder((current) => {
      const from = current.indexOf(id);
      const to = from + delta;
      if (from < 0 || to < 0 || to >= current.length) return current;
      return arrayMove(current, from, to);
    });
  }

  function save() {
    startSaving(async () => {
      try {
        const result = await saveMediaOrderAction(order);
        if (!result.ok) {
          setMessage({ tone: "error", text: result.message ?? "The new order could not be saved. Please try again." });
          return;
        }
        setMessage({ tone: "ok", text: "Order saved. The homepage gallery now shows the photos in this order." });
        router.refresh();
      } catch {
        setMessage({ tone: "error", text: "The new order could not be saved. Check your connection and try again." });
      }
    });
  }

  // Numbers match the homepage: only photos with the permission box ticked
  // are shown there, so only those are counted.
  const numbers = new Map<string, number>();
  let n = 0;
  for (const id of order) if (byId.get(id)?.rights_confirmed) numbers.set(id, ++n);

  const photosInOrder = order.map((id) => byId.get(id)).filter((p): p is MediaAsset => Boolean(p));

  return (
    <div>
      <h2 className="font-serif text-lg font-semibold">Library ({photos.length})</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        The number on each photo is its place in the homepage gallery. To move a photo, drag it by the{" "}
        <span className="font-medium text-foreground">Drag</span> handle (or use its arrows), then press{" "}
        <span className="font-medium text-foreground">Done, save this order</span>.
      </p>

      {dirty || message ? (
        <div
          className={`sticky top-2 z-20 mt-4 flex flex-wrap items-center gap-3 rounded-2xl border p-3 shadow-md ${
            message?.tone === "error" ? "border-destructive bg-card" : "border-border bg-card"
          }`}
        >
          <p role={message?.tone === "error" ? "alert" : "status"} className="flex-1 text-sm font-medium">
            {message?.text ?? "You have moved photos. Save to show this order on the homepage."}
          </p>
          {dirty ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setArranged(null);
                  setMessage(null);
                }}
                disabled={saving}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-foreground/5"
              >
                Undo changes
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Done, save this order"}
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable: "To move this photo, press space or enter, use the arrow keys to move it, then press space or enter again to drop it.",
          },
        }}
      >
        <SortableContext items={order} strategy={rectSortingStrategy}>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photosInOrder.map((photo, index) => (
              <SortablePhotoCard
                key={photo.id}
                photo={photo}
                number={numbers.get(photo.id) ?? null}
                isFirst={index === 0}
                isLast={index === photosInOrder.length - 1}
                onMove={(delta) => move(photo.id, delta)}
                disabled={saving}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      {photos.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No photos yet. Upload the first one above.</p> : null}
    </div>
  );
}

function SortablePhotoCard({
  photo,
  number,
  isFirst,
  isLast,
  onMove,
  disabled,
}: {
  photo: MediaAsset;
  number: number | null;
  isFirst: boolean;
  isLast: boolean;
  onMove: (delta: number) => void;
  disabled: boolean;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: photo.id,
    disabled,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`overflow-hidden rounded-2xl border bg-card shadow-sm ${
        isDragging ? "relative z-10 border-primary opacity-90 shadow-xl ring-2 ring-primary" : "border-border"
      }`}
    >
      <div className="relative aspect-[3/2] bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
        <img src={mediaUrl(photo)} alt="" draggable={false} className="h-full w-full object-cover" />

        <span
          className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-sm font-bold shadow ${
            number === null ? "bg-destructive text-white" : "bg-primary text-primary-foreground"
          }`}
        >
          {number === null ? "Hidden: needs permission tick" : `#${number}`}
        </span>

        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Drag to move photo: ${photo.alt_text}`}
          className="absolute right-2 top-2 inline-flex cursor-grab touch-none items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-black/85 active:cursor-grabbing"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="9" cy="6" r="1.6" />
            <circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" />
            <circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" />
            <circle cx="15" cy="18" r="1.6" />
          </svg>
          Drag
        </button>

        <div className="absolute bottom-2 right-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={isFirst || disabled}
            aria-label="Move one place earlier"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white shadow hover:bg-black/85 disabled:opacity-30"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={isLast || disabled}
            aria-label="Move one place later"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white shadow hover:bg-black/85 disabled:opacity-30"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <form action={saveMediaDetailsAction} className="space-y-2 p-4">
        <input type="hidden" name="id" value={photo.id} />
        <div>
          <label htmlFor={`alt-${photo.id}`} className="mb-1 block text-xs font-medium text-muted-foreground">
            Description
          </label>
          <input
            id={`alt-${photo.id}`}
            name="alt_text"
            defaultValue={photo.alt_text}
            className="block w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label htmlFor={`cap-${photo.id}`} className="mb-1 block text-xs font-medium text-muted-foreground">
            Caption shown on the site (optional)
          </label>
          <input
            id={`cap-${photo.id}`}
            name="caption"
            defaultValue={photo.caption ?? ""}
            className="block w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <label className="flex items-start gap-2 text-xs">
          <input type="checkbox" name="rights_confirmed" defaultChecked={photo.rights_confirmed} className="mt-0.5 h-3.5 w-3.5" />
          We have permission to use this photo
        </label>
        <div className="flex gap-2 pt-1">
          <CardButton kind="save" />
          <CardButton kind="remove" />
        </div>
      </form>
    </li>
  );
}

function CardButton({ kind }: { kind: "save" | "remove" }) {
  const { pending } = useFormStatus();
  if (kind === "save") {
    return (
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    );
  }
  return (
    <button
      type="submit"
      formAction={softDeleteMediaFormAction}
      disabled={pending}
      className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-60"
    >
      Remove
    </button>
  );
}
