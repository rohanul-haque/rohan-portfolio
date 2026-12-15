"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

/** Pause after the last keystroke before the URL (and so the server) is asked for results. */
export const SEARCH_DEBOUNCE_MS = 800;

type SearchInputProps = {
  placeholder?: string;
  /** Query-string key, `q` by default. */
  param?: string;
  className?: string;
  debounceMs?: number;
  /** Accessible name; falls back to the placeholder. */
  label?: string;
  maxLength?: number;
};

/**
 * Search box with no button: it waits `debounceMs` after the last keystroke, then writes the text to `?q=` (and drops
 * `?page`) so the server renders the results. Enter searches at once. Used on the public lists and in the dashboard.
 */
export function SearchInput({ placeholder = "Search…", param = "q", className, debounceMs = SEARCH_DEBOUNCE_MS, label, maxLength = 100 }: SearchInputProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlValue = searchParams.get(param) ?? "";
  const [value, setValue] = useState(urlValue);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const typing = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  // The URL changed from outside (Reset Filters, back button): follow it, unless the visitor is mid-typing.
  useEffect(() => {
    if (!typing.current) setValue(urlValue);
  }, [urlValue]);

  const commit = (next: string) => {
    clearTimeout(timer.current);
    typing.current = false;
    const q = next.trim();
    if (q === urlValue) return;
    const params = new URLSearchParams(searchParams.toString());
    if (q) params.set(param, q);
    else params.delete(param);
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const onChange = (next: string) => {
    setValue(next);
    typing.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(next), debounceMs);
  };

  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(value);
          }
        }}
        onBlur={() => typing.current && commit(value)}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        aria-busy={pending}
      />
      {pending ? (
        <InputGroupAddon align="inline-end">
          <Spinner aria-label="Searching" />
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
