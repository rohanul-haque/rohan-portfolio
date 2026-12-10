"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";

type LinesTextareaProps = {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  rows?: number;
  id?: string;
  className?: string;
};

const toLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const sameLines = (a: string[], b: string[]) => a.length === b.length && a.every((line, i) => line === b[i]);

/** "One per line" textarea that reads and writes a string[]. */
export function LinesTextarea({ value, onChange, placeholder = "One per line", rows = 5, id, className }: LinesTextareaProps) {
  // Keep the raw text locally so blank lines and trailing newlines survive while typing…
  const [text, setText] = useState(value.join("\n"));
  // …but if the parent swaps the value (e.g. form reset), show that instead.
  const display = sameLines(toLines(text), value) ? text : value.join("\n");

  return (
    <Textarea
      id={id}
      className={className}
      rows={rows}
      placeholder={placeholder}
      value={display}
      onChange={(e) => {
        setText(e.target.value);
        onChange(toLines(e.target.value));
      }}
    />
  );
}
