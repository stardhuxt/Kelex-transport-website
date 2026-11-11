"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { quickUploadAction } from "@/lib/actions/media";
import { Button } from "@/components/ui/button";

const MAX_SIDE = 2000;
const SHRINK_ABOVE_BYTES = 2.5 * 1024 * 1024;

async function shrink(file: File): Promise<File> {
  if (file.size <= SHRINK_ABOVE_BYTES || !/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/** Standalone "add a new photo to the library" card for the Photos admin page. */
export function UploadPhoto() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [alt, setAlt] = useState("");
  const [rights, setRights] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function chooseFile(f: File | null) {
    setMessage(null);
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  function reset() {
    chooseFile(null);
    setAlt("");
    setRights(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function upload() {
    if (!file) return;
    if (!alt.trim()) return setMessage({ tone: "error", text: "Describe the photo in a few words first." });
    if (!rights) return setMessage({ tone: "error", text: "Tick the box to confirm you have permission to use this photo." });
    startTransition(async () => {
      const data = new FormData();
      data.set("file", await shrink(file));
      data.set("alt_text", alt.trim());
      data.set("rights_confirmed", "on");
      const result = await quickUploadAction(data);
      if (!result.ok) return setMessage({ tone: "error", text: result.message });
      reset();
      setMessage({ tone: "ok", text: "Photo uploaded." });
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-serif text-lg font-semibold">Add a photo</h2>
      <div className="mt-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          id="upload-photo-file"
          onChange={(e) => chooseFile(e.target.files?.[0] ?? null)}
        />
        <label
          htmlFor="upload-photo-file"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-foreground/40 px-4 py-2 text-sm font-medium text-foreground hover:bg-foreground/5"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 16V4M6 10l6-6 6 6M4 20h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Upload from computer
        </label>
      </div>

      {file ? (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
            <img src={preview} alt="" className="aspect-[3/2] w-full rounded-md object-cover sm:w-40" />
          ) : null}
          <div className="flex-1 space-y-3">
            <p className="text-sm font-medium">{file.name}</p>
            <div>
              <label htmlFor="upload-photo-alt" className="mb-1 block text-sm">
                Describe the photo <span className="text-destructive">*</span>
              </label>
              <input
                id="upload-photo-alt"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                maxLength={300}
                placeholder="For example: Kelex office signboard, Accra"
                className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-0.5 h-4 w-4" />
              We have permission to use this photo, including from anyone who can be recognised in it.
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={upload} disabled={pending}>
                {pending ? "Uploading…" : "Upload photo"}
              </Button>
              <button type="button" onClick={reset} disabled={pending} className="rounded-full border border-border px-4 py-2 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {message ? (
        <p role={message.tone === "error" ? "alert" : "status"} className={`mt-3 text-sm font-medium ${message.tone === "error" ? "text-destructive" : "text-foreground"}`}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
