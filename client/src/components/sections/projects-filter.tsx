"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectCard } from "@/components/project/project-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { publicEnv } from "@/lib/env";
import type { ApiEnvelope, ProjectCard as ProjectCardData } from "@/types/api";

export type FilterOption = { value: string; label: string };

type Status = "ready" | "loading" | "error";

/**
 * Category tabs for the Home projects. "All" is what the server already rendered; every other tab asks the API for that
 * category (`GET /public/projects?category=…&sort=featured&limit=…`), so the filtering and the limit are done by the
 * server, never by hiding cards in the browser. Results are remembered per tab.
 */
export function ProjectsFilter({ options, initial, limit }: { options: FilterOption[]; initial: ProjectCardData[]; limit: number }) {
  const [active, setActive] = useState("all");
  const [status, setStatus] = useState<Status>("ready");
  const cache = useRef(new Map<string, ProjectCardData[]>([["all", initial]]));
  const [items, setItems] = useState(initial);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const hit = cache.current.get(active);
    if (hit) {
      setItems(hit);
      setStatus("ready");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    const qs = new URLSearchParams({ category: active, sort: "featured", limit: String(limit) });
    fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/public/projects?${qs}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ApiEnvelope<ProjectCardData[]>>) : Promise.reject(new Error(String(res.status)))))
      .then(({ data }) => {
        cache.current.set(active, data);
        setItems(data);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
      });
    return () => controller.abort();
  }, [active, limit, attempt]);

  return (
    <>
      <div className="mb-8 flex justify-center">
        <ToggleGroup
          aria-label="Filter projects by category"
          value={[active]}
          onValueChange={(v) => setActive(v[0] ?? active)}
          spacing={1}
          className="flex-wrap justify-center rounded-base border-2 border-border bg-background p-1"
        >
          {options.map((o) => (
            <ToggleGroupItem
              key={o.value}
              value={o.value}
              className="h-11 border-transparent bg-transparent aria-pressed:border-border aria-pressed:bg-main px-2.5 text-xs font-bold md:px-4 md:text-sm"
            >
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {status === "error" ? (
        <div className="flex flex-col items-center gap-3 rounded-base border-2 border-dashed border-border bg-secondary-background p-8 text-center">
          <p className="font-bold">Could not load these projects.</p>
          <Button variant="neutral" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </Button>
        </div>
      ) : status === "loading" ? (
        <ul aria-busy="true" className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: limit }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-72 w-full" />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <p className="rounded-base border-2 border-dashed border-border bg-secondary-background p-8 text-center font-bold text-muted-foreground">No projects in this category yet.</p>
      ) : (
        <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <li key={p.slug} className="min-w-0">
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
