"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { Eye, Image as ImageIcon, Link as LinkIcon, Redo2, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AdminApiError } from "@/lib/admin-api";
import { IMAGE_TYPES, uploadMedia, validateUpload } from "@/lib/upload-media";
import { cn } from "@/lib/utils";

const BTN = "h-8 min-w-8 rounded-base border border-border bg-secondary-background px-2 font-mono text-xs font-bold hover:bg-main/40 disabled:opacity-40 data-[on=true]:bg-main data-[on=true]:text-main-foreground";

type Props = { editor: Editor; label?: string; onError: (message: string | null) => void };

export function EditorToolbar({ editor, label = "Rich Text HTML", onError }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      code: e.isActive("code"),
      codeBlock: e.isActive("codeBlock"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  const applyLink = () => {
    const href = url.trim();
    if (!href) chain().unsetLink().run();
    else if (!/^(https?:\/\/|mailto:)/i.test(href)) return onError("Links must start with http://, https:// or mailto:");
    else chain().extendMarkRange("link").setLink({ href }).run();
    onError(null);
    setLinkOpen(false);
  };

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    const problem = validateUpload(file, "image");
    if (problem) return onError(problem);
    setUploading(true);
    onError(null);
    try {
      const media = await uploadMedia(file, "posts");
      chain().setImage({ src: media.url, alt: media.alt || file.name }).run();
    } catch (err) {
      onError(err instanceof AdminApiError ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const tb = (text: string, on: boolean, run: () => void, aria: string, extra?: string) => (
    <button type="button" data-on={on} aria-pressed={on} aria-label={aria} title={aria} className={cn(BTN, extra)} onClick={run}>
      {text}
    </button>
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-background px-2 py-1">
      <div className="flex flex-wrap items-center gap-1">
        {tb("H2", s.h2, () => chain().toggleHeading({ level: 2 }).run(), "Heading 2")}
        {tb("H3", s.h3, () => chain().toggleHeading({ level: 3 }).run(), "Heading 3")}
        {tb("B", s.bold, () => chain().toggleBold().run(), "Bold")}
        {tb("I", s.italic, () => chain().toggleItalic().run(), "Italic", "italic")}
        {tb("U", s.underline, () => chain().toggleUnderline().run(), "Underline", "underline")}
        {tb("List", s.bullet, () => chain().toggleBulletList().run(), "Bulleted list")}
        {tb("1.", s.ordered, () => chain().toggleOrderedList().run(), "Numbered list")}
        {tb("Code", s.code, () => chain().toggleCode().run(), "Inline code")}
        {tb("{ }", s.codeBlock, () => chain().toggleCodeBlock().run(), "Code block")}
        {tb("Quote", s.quote, () => chain().toggleBlockquote().run(), "Quote")}
        <Popover
          open={linkOpen}
          onOpenChange={(open) => {
            setLinkOpen(open);
            if (open) setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
          }}
        >
          <PopoverTrigger render={<button type="button" data-on={s.link} aria-label="Link" title="Link" className={BTN} />}>
            <span className="inline-flex items-center gap-1">
              <LinkIcon aria-hidden="true" className="size-3" />
              Link
            </span>
          </PopoverTrigger>
          <PopoverContent className="w-72">
            <div className="flex flex-col gap-2">
              <Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" aria-label="Link URL" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyLink())} />
              <div className="flex gap-2">
                <Button type="button" size="sm" onClick={applyLink}>
                  {url.trim() ? "Apply" : "Remove link"}
                </Button>
                {s.link ? (
                  <Button type="button" size="sm" variant="neutral" onClick={() => (chain().unsetLink().run(), setLinkOpen(false))}>
                    Unlink
                  </Button>
                ) : null}
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pickImage(e.target.files?.[0])} />
        <button type="button" aria-label="Insert image" title="Insert image" disabled={uploading} className={BTN} onClick={() => fileRef.current?.click()}>
          <ImageIcon aria-hidden="true" className="size-3.5" />
        </button>
        <button type="button" aria-label="Undo" title="Undo" disabled={!s.canUndo} className={BTN} onClick={() => chain().undo().run()}>
          <Undo2 aria-hidden="true" className="size-3.5" />
        </button>
        <button type="button" aria-label="Redo" title="Redo" disabled={!s.canRedo} className={BTN} onClick={() => chain().redo().run()}>
          <Redo2 aria-hidden="true" className="size-3.5" />
        </button>
      </div>
      <span className="hidden items-center gap-1 font-mono text-xs text-muted-foreground sm:inline-flex">
        <Eye aria-hidden="true" className="size-3" />
        {label}
      </span>
    </div>
  );
}
