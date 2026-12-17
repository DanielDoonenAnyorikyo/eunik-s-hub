"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

/** Downscales large photos in the browser before upload (keeps uploads fast and under size limits). */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
    return blob ?? file;
  } catch {
    return file;
  }
}

export default function ImageUploader({ value, onChange, max = 8 }: { value: string[]; onChange: (urls: string[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const uploaded: string[] = [];
    try {
      for (const f of Array.from(files)) {
        if (value.length + uploaded.length >= max) break;
        const fd = new FormData();
        fd.append("file", await shrink(f), f.name);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        uploaded.push(...(data.urls as string[]));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      if (uploaded.length) onChange([...value, ...uploaded]);
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {value.map((url, i) => (
          <div key={url} className="relative h-24 w-20 overflow-hidden rounded-xl bg-mist">
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button type="button" aria-label="Remove image" onClick={() => onChange(value.filter((u) => u !== url))} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-red-600"><X size={14} /></button>
            {i > 0 ? (
              <button type="button" onClick={() => onChange([url, ...value.filter((u) => u !== url)])} className="absolute inset-x-0 bottom-0 bg-black/50 py-0.5 text-[10px] text-white">Make main</button>
            ) : (
              <span className="absolute inset-x-0 bottom-0 bg-petal-500/90 py-0.5 text-center text-[10px] text-white">Main</span>
            )}
          </div>
        ))}
        {value.length < max && (
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="flex h-24 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-petal-300 text-xs text-petal-700 hover:bg-petal-50 disabled:opacity-60">
            <ImagePlus size={20} />{busy ? "Uploading…" : "Add"}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => handle(e.target.files)} />
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
