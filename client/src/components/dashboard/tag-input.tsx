"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type TagInputProps = {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  max?: number;
  id?: string;
  className?: string;
};

/** Enter or comma adds a chip, Backspace on an empty field removes the last one. */
export function TagInput({ value, onChange, placeholder = "Type and press Enter", max, id, className }: TagInputProps) {
  const [draft, setDraft] = useState("");
  const full = max !== undefined && value.length >= max;

  const add = (raw: string) => {
    const tag = raw.trim();
    setDraft("");
    if (!tag || full || value.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  };

  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Input
        id={id}
        value={draft}
        disabled={full}
        placeholder={full ? `Maximum ${max} reached` : placeholder}
        onChange={(e) => {
          const text = e.target.value;
          if (text.includes(",")) {
            text.split(",").forEach((part, i, all) => (i < all.length - 1 ? add(part) : setDraft(part)));
          } else {
            setDraft(text);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
            remove(value.length - 1);
          }
        }}
        onBlur={() => add(draft)}
      />
      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {value.map((tag, i) => (
            <li key={tag}>
              <Badge variant="neutral" className="gap-1 pr-1">
                {tag}
                <Button type="button" variant="noShadow" size="icon-xs" className="size-5" aria-label={`Remove ${tag}`} onClick={() => remove(i)}>
                  <X aria-hidden="true" />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
