"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteMediaForeverAction, restoreMediaFormAction } from "@/lib/actions/media-form";

/** "Bring back" and a two-step "Delete for good" for a photo in the Removed list. */
export function RemovedPhotoActions({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <form action={deleteMediaForeverAction} className="space-y-2 rounded-xl border border-destructive/60 p-3">
        <input type="hidden" name="id" value={id} />
        <p className="text-xs font-medium">Delete this photo for good? This cannot be undone.</p>
        <div className="flex flex-wrap gap-2">
          <ConfirmDeleteButton />
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-foreground/5"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <form action={restoreMediaFormAction}>
        <input type="hidden" name="id" value={id} />
        <RestoreButton />
      </form>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-full border border-destructive/70 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
      >
        Delete for good
      </button>
    </div>
  );
}

function RestoreButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full border border-foreground/40 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-foreground/5 disabled:opacity-60"
    >
      {pending ? "Bringing back…" : "Bring back"}
    </button>
  );
}

function ConfirmDeleteButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Yes, delete for good"}
    </button>
  );
}
