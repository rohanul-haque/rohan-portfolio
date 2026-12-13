"use client";

import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import { EditorToolbar } from "@/components/dashboard/blog/editor-toolbar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (html: string) => void;
  /** Reports the plain-text word count (for the reading-time preview). */
  onWords?: (words: number) => void;
  invalid?: boolean;
  placeholder?: string;
};

const EMPTY = "<p></p>";

/** Tiptap editor limited to the tags the server's sanitiser keeps. Controlled via `value` / `onChange(html)`. */
export default function RichTextEditor({ value, onChange, onWords, invalid, placeholder = "Start writing your article…" }: Props) {
  const [error, setError] = useState<string | null>(null);
  const wordsRef = useRef(onWords);
  useEffect(() => {
    wordsRef.current = onWords;
  }, [onWords]);

  const editor = useEditor({
    immediatelyRender: false,
    content: value,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: false, isAllowedUri: (url) => /^(https?:\/\/|mailto:)/i.test(url) },
      }),
      Image.configure({ inline: false }),
      Placeholder.configure({ placeholder }),
    ],
    editorProps: {
      attributes: { class: "prose-brutal min-h-80 max-w-none p-4 outline-none", "aria-label": "Article content" },
    },
    onUpdate: ({ editor: e }) => {
      const html = e.getHTML();
      onChange(html === EMPTY ? "" : html);
      wordsRef.current?.(e.getText().trim().split(/\s+/).filter(Boolean).length);
    },
  });

  // Keep the editor in step when the form swaps the value (open another post, restore a draft, reset).
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML() === EMPTY ? "" : editor.getHTML();
    if (value !== current) editor.commands.setContent(value, { emitUpdate: false });
    wordsRef.current?.(editor.getText().trim().split(/\s+/).filter(Boolean).length);
  }, [value, editor]);

  return (
    <div className={cn("overflow-hidden rounded-base border-2 border-border bg-secondary-background", invalid && "border-destructive")}>
      {editor ? <EditorToolbar editor={editor} onError={setError} /> : <div className="h-12 border-b-2 border-border bg-background" />}
      {error ? (
        <Alert variant="destructive" className="m-2 w-auto">
          <AlertDescription className="text-white">{error}</AlertDescription>
        </Alert>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}
