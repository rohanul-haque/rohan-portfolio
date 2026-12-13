"use client";

import type { MediaRef, MediaRefInput } from "@rohan/shared";
import { ImagePlus, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import ImageCard from "@/components/ui/image-card";
import { Progress } from "@/components/ui/progress";
import { AdminApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import { IMAGE_TYPES, type UploadFolder, uploadMedia, validateUpload } from "@/lib/upload-media";

type ImageUploaderProps = {
  value: MediaRefInput | null | undefined;
  onChange: (value: MediaRef | null) => void;
  folder: UploadFolder;
  /** e.g. "Public Hero Card" — shown after the dimensions. */
  hint?: string;
  /** One-row layout (thumbnail, file name, size, Replace button) used by the Hero & About editor. */
  compact?: boolean;
  /** Compact layout only: heading shown instead of the file name, and a preview used while no image is set. */
  title?: string;
  fallbackUrl?: string | null;
  className?: string;
};

function describe(value: MediaRefInput, hint?: string): string {
  const size = value.width && value.height ? `${value.width} × ${value.height}` : value.format?.toUpperCase();
  return [size, hint].filter(Boolean).join(" • ");
}

export function ImageUploader({ value, onChange, folder, hint, compact, title, fallbackUrl, className }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const uploading = progress !== null;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = validateUpload(file, "image");
    if (problem) return setError(problem);
    setError(null);
    setProgress(0);
    try {
      onChange(await uploadMedia(file, folder, { onProgress: setProgress }));
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Upload failed. Please try again.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  if (compact) {
    const name = value ? decodeURIComponent(value.url.split("/").pop()?.split("?")[0] ?? "image") : "";
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-base border-2 border-border bg-background p-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-base border-2 border-border bg-main">
              {value || fallbackUrl ? <Image src={(value?.url ?? fallbackUrl) as string} alt="" fill unoptimized sizes="56px" className="object-cover object-top" /> : null}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold">{title ?? (value ? name : "No image yet")}</div>
              <div className={cn("text-xs text-muted-foreground", !title && "font-mono")}>{value && !title ? describe(value, hint) : hint}</div>
            </div>
          </div>
          <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files?.[0])} />
          <div className="flex gap-2">
            <Button type="button" variant="neutral" className="h-11" disabled={uploading} onClick={() => inputRef.current?.click()}>
              <Upload aria-hidden="true" />
              {value ? "Replace Image" : "Upload Image"}
            </Button>
            {value ? (
              <Button type="button" variant="neutral" className="h-11" disabled={uploading} onClick={() => onChange(null)}>
                Remove
              </Button>
            ) : null}
          </div>
        </div>
        {uploading ? <Progress value={progress} aria-label="Upload progress" /> : null}
        {error ? (
          <Alert variant="destructive">
            <AlertDescription className="text-white">{error}</AlertDescription>
          </Alert>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => pick(e.target.files?.[0])}
      />

      {value ? (
        <ImageCard className="w-full max-w-xs" imageUrl={value.url} caption={describe(value, hint)} />
      ) : (
        <p className="text-sm text-muted-foreground">No image yet{hint ? ` — ${hint}` : ""}.</p>
      )}

      {uploading ? <Progress value={progress} aria-label="Upload progress" /> : null}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="neutral" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
          <ImagePlus aria-hidden="true" />
          {value ? "Replace" : "Upload image"}
        </Button>
        {value ? (
          <Button type="button" variant="neutral" size="sm" disabled={uploading} onClick={() => onChange(null)}>
            Remove
          </Button>
        ) : null}
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
