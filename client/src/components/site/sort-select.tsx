"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { SelectField, type SelectOption } from "@/components/common/select-field";

type SortSelectProps = {
  /** Query-string key. */
  name?: string;
  label: string;
  value: string;
  options: SelectOption[];
  /** The value that is left out of the URL. */
  defaultValue?: string;
};

/** Sort dropdown (library Select). Choosing an option writes `?sort=` and drops `?page`; the server renders the new order. */
export function SortSelect({ name = "sort", label, value, options, defaultValue }: SortSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const change = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!next || next === defaultValue) params.delete(name);
    else params.set(name, next);
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  return (
    <SelectField
      value={value}
      onValueChange={change}
      options={options}
      disabled={pending}
      aria-label={label}
      className="h-11 w-full bg-background px-4 font-bold text-foreground sm:w-48"
    />
  );
}
