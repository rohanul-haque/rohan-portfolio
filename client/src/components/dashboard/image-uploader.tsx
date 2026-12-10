"use client";

import type { MediaRef, MediaRefInput } from "@rohan/shared";
import { ImagePlus } from "lucide-react";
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
  className?: string;
};

function describe(value: MediaRefInput, hint?: string): string {
  const size = value.width && value.height ? `${value.width} × ${value.height}` : value.format?.toUpperCase();
  return [size, hint].filter(Boolean).join(" • ");
}

export function ImageUploader({ value, onChange, folder, hint, className }: ImageUploaderProps) {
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
