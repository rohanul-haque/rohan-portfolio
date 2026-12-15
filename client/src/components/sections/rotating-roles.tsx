"use client";

import { useEffect, useState } from "react";

const INTERVAL_MS = 2500;

/** Cycles through `roles`. Server-renders the first role (no layout shift) and stays on it when motion is reduced. */
export function RotatingRoles({ roles, className }: { roles: string[]; className?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (roles.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % roles.length), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [roles.length]);

  if (roles.length === 0) return null;
  return (
    <p aria-live="polite" className={className}>
      {roles[index % roles.length]}
    </p>
  );
}
