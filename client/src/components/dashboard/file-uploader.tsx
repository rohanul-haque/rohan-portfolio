"use client";

import type { MediaRef } from "@/shared";
import { FileUp, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AdminApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import { type UploadFolder, uploadMedia, validateUpload } from "@/lib/upload-media";

type FileUploaderProps = {
  /** Public URL of the file (uploaded or pasted). */
  value: string;
  onChange: (url: string) => void;
  /** Called after a PDF upload with the stored media and the original file name (onChange is called too). */
  onUpload?: (media: MediaRef, fileName: string) => void;
  folder?: UploadFolder;
  placeholder?: string;
  className?: string;
};

/** PDF upload (e.g. a resume) or paste-a-URL. Emits the file URL and shows the PDF below as a preview. */
export function FileUploader({ value, onChange, onUpload, folder = "cv", placeholder = "https://… or upload a PDF", className }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const uploading = progress !== null;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = validateUpload(file, "pdf");
    if (problem) return setError(problem);
    setError(null);
    setProgress(0);
    try {
      const media = await uploadMedia(file, folder, { onProgress: setProgress });
      onChange(media.url);
      onUpload?.(media, file.name);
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
        accept="application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <div className="flex flex-wrap gap-2">
        <Input
          className="h-11 min-w-40 flex-1 bg-background font-mono text-sm"
          type="url"
          value={value}
          placeholder={placeholder}
          aria-label="File URL"
          onChange={(e) => onChange(e.target.value)}
        />
        <Button type="button" variant="neutral" className="h-11" disabled={uploading} onClick={() => inputRef.current?.click()}>
          <FileUp aria-hidden="true" />
          Upload PDF
        </Button>
      </div>
      {uploading ? <Progress value={progress} aria-label="Upload progress" /> : null}
      {value && !uploading ? (
        <div className="flex flex-col gap-2">
          {/^https?:\/\//i.test(value) ? (
            <iframe
              title="PDF preview"
              src={`${value}#toolbar=0&navpanes=0&view=FitH`}
              loading="lazy"
              className="h-[480px] w-full rounded-base border-2 border-border bg-background"
            />
          ) : (
            <p className="rounded-base border-2 border-dashed border-border bg-background p-4 text-sm text-muted-foreground">Enter a full link starting with https:// to see the preview.</p>
          )}
          <p className="text-xs text-muted-foreground">If the preview stays blank, that site does not allow embedding; the Download button on your site still works.</p>
          <Button type="button" variant="neutral" size="sm" className="w-fit" onClick={() => onChange("")}>
            <Trash2 aria-hidden="true" />
            Remove file
          </Button>
        </div>
      ) : null}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
