"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { MediaRefInput as MediaRef } from "@rohan/shared";
import { Star, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AdminApiError } from "@/lib/admin-api";
import { IMAGE_TYPES, uploadMedia, validateUpload } from "@/lib/upload-media";
import { cn } from "@/lib/utils";

export const MAX_GALLERY = 8;

type Props = {
  cover: MediaRef | null | undefined;
  gallery: MediaRef[];
  onChange: (next: { cover: MediaRef | null; gallery: MediaRef[] }) => void;
  projectName: string;
};

const fileName = (m: MediaRef) => decodeURIComponent(m.url.split("/").pop()?.split("?")[0] ?? m.publicId);

function Thumb({ media, isCover, onRemove, onMakeCover }: { media: MediaRef; isCover?: boolean; onRemove: () => void; onMakeCover?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: media.publicId, disabled: isCover });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("relative list-none", isDragging && "z-10 opacity-80")}>
      <div
        className={cn("relative h-16 w-24 overflow-hidden rounded-base border-2 border-border bg-secondary-background", !isCover && "cursor-grab touch-none")}
        {...(isCover ? {} : { ...attributes, ...listeners })}
        aria-label={isCover ? "Cover image" : "Drag to reorder screenshot"}
      >
        <Image src={media.url} alt="" fill unoptimized sizes="96px" className="object-cover" draggable={false} />
        {isCover ? <span className="absolute bottom-0 left-0 border-t-2 border-r-2 border-border bg-accent-yellow px-1 text-[10px] font-bold text-main-foreground">COVER</span> : null}
      </div>
      <Button type="button" variant="neutral" size="icon-xs" className="absolute -top-2 -right-2 size-6 bg-accent-pink text-main-foreground" aria-label="Remove image" onClick={onRemove}>
        <X aria-hidden="true" />
      </Button>
      {onMakeCover ? (
        <Button type="button" variant="neutral" size="icon-xs" className="absolute -bottom-2 -left-2 size-6 bg-background" aria-label="Make cover image" title="Make cover image" onClick={onMakeCover}>
          <Star aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}

/** Cover + up to 8 screenshots: multi-upload, drag to reorder, remove, promote to cover. */
export function GalleryUploader({ cover, gallery, onChange, projectName }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const uploading = progress !== null;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const pick = async (files: FileList | null) => {
    const list = Array.from(files ?? []);
    if (list.length === 0) return;
    setError(null);
    let nextCover = cover ?? null;
    const nextGallery = [...gallery];
    try {
      for (const [i, file] of list.entries()) {
        const problem = validateUpload(file, "image");
        if (problem) throw new Error(`${file.name}: ${problem}`);
        if (nextCover && nextGallery.length >= MAX_GALLERY) throw new Error(`Up to ${MAX_GALLERY} screenshots are allowed.`);
        setProgress(Math.round((i / list.length) * 100));
        const media = await uploadMedia(file, "projects", { alt: projectName });
        if (!nextCover) nextCover = media;
        else nextGallery.push(media);
        onChange({ cover: nextCover, gallery: [...nextGallery] });
      }
    } catch (err) {
      setError(err instanceof AdminApiError || err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = gallery.map((g) => g.publicId);
    onChange({ cover: cover ?? null, gallery: arrayMove(gallery, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))) });
  };

  const makeCover = (index: number) => {
    const picked = gallery[index];
    if (!picked) return;
    const rest = gallery.filter((_, i) => i !== index);
    onChange({ cover: picked, gallery: cover ? [cover, ...rest].slice(0, MAX_GALLERY) : rest });
  };

  const hasMedia = !!cover || gallery.length > 0;

  return (
    <div className="flex flex-col gap-2 rounded-base border-2 border-border bg-background p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-base border-2 border-border bg-secondary-background">{cover ? <Image src={cover.url} alt="" fill unoptimized sizes="64px" className="object-cover" /> : null}</div>
          <div className="min-w-0">
            <div className="text-xs font-bold">Cover Image &amp; Screenshots</div>
            <div className="truncate font-mono text-xs text-muted-foreground">
              {hasMedia ? `${cover ? fileName(cover) : "No cover yet"}${gallery.length ? ` + ${gallery.length} gallery shot${gallery.length > 1 ? "s" : ""}` : ""}` : "No media uploaded yet"}
            </div>
          </div>
        </div>
        <input ref={inputRef} type="file" multiple accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files)} />
        <Button type="button" variant="neutral" className="h-11 text-xs" disabled={uploading} onClick={() => inputRef.current?.click()}>
          <Upload aria-hidden="true" />
          Upload Media
        </Button>
      </div>
      {hasMedia ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={gallery.map((g) => g.publicId)} strategy={horizontalListSortingStrategy}>
            <ul className="flex flex-wrap gap-3 pt-1" aria-label="Project images">
              {cover ? <Thumb media={cover} isCover onRemove={() => onChange({ cover: null, gallery })} /> : null}
              {gallery.map((g, i) => (
                <Thumb key={g.publicId} media={g} onRemove={() => onChange({ cover: cover ?? null, gallery: gallery.filter((_, j) => j !== i) })} onMakeCover={() => makeCover(i)} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : null}
      {uploading ? <Progress value={progress} aria-label="Upload progress" /> : null}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
