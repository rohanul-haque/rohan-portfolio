"use client";

import { CalendarDays, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** "2023-01-10" → local Date (read as plain text, so the day never shifts with the time zone). */
export function parseYmd(value: string | null | undefined): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
}

export function formatYmd(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const SHOWN = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

type DatePickerProps = {
  /** "YYYY-MM-DD" or empty. */
  value: string | null | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  /** Earliest / latest year offered in the year dropdown. */
  fromYear?: number;
  toYear?: number;
  /** Show a small button that empties the date (for optional dates). */
  clearable?: boolean;
};

/** A button that opens the library calendar in a popover (month and year dropdowns for quick jumps). */
export function DatePicker({ value, onChange, placeholder = "Pick a date", disabled, invalid, id, fromYear = 1980, toYear = new Date().getFullYear() + 10, clearable }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseYmd(value);

  return (
    <div className="flex items-center gap-2">
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="neutral"
            disabled={disabled}
            aria-invalid={invalid || undefined}
            className={cn("h-11 w-full justify-start bg-background px-3 text-left text-base font-normal", !selected && "text-muted-foreground", invalid && "outline-2 outline-accent-pink")}
          />
        }
      >
        <CalendarDays aria-hidden="true" />
        {selected ? SHOWN.format(selected) : placeholder}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? new Date()}
          captionLayout="dropdown"
          startMonth={new Date(fromYear, 0)}
          endMonth={new Date(toYear, 11)}
          onSelect={(date) => {
            if (!date) return;
            onChange(formatYmd(date));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
    {clearable && selected ? (
      <Button type="button" variant="neutral" size="icon" className="size-11 shrink-0" aria-label="Clear date" onClick={() => onChange("")}>
        <X aria-hidden="true" />
      </Button>
    ) : null}
    </div>
  );
}
