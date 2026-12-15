"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  /** Shown while `value` matches no option (e.g. an empty value). */
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  className?: string;
  contentClassName?: string;
};

/**
 * The one dropdown used across the site and the dashboard: the library's Select with a plain `options` list, so no
 * screen needs the browser's native `<select>`. Works controlled, which is what react-hook-form fields need.
 */
export function SelectField({ value, onValueChange, options, placeholder, name, id, disabled, className, contentClassName, ...aria }: SelectFieldProps) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next);
      }}
      items={options}
      name={name}
      disabled={disabled}
    >
      <SelectTrigger id={id} className={className} aria-label={aria["aria-label"]} aria-invalid={aria["aria-invalid"]}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={contentClassName}>
        {options.map((o) => (
          <SelectItem key={o.value || "__empty"} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
