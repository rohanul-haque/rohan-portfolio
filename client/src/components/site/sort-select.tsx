"use client";

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

type SortSelectProps = { name?: string; label: string; value: string; options: { value: string; label: string }[] };

/** Library native select that submits its parent form on change. Without JavaScript the form's search button submits it. */
export function SortSelect({ name = "sort", label, value, options }: SortSelectProps) {
  return (
    <NativeSelect
      name={name}
      aria-label={label}
      defaultValue={value}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
      className="w-full sm:w-auto [&_select]:h-11 [&_select]:bg-background [&_select]:font-bold"
    >
      {options.map((o) => (
        <NativeSelectOption key={o.value} value={o.value}>
          {o.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}
