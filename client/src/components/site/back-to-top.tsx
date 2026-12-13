"use client";

import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

/** 44×44 round button; scrolls smoothly, or instantly when the visitor prefers reduced motion. */
export function BackToTop({ className }: { className?: string }) {
  function scrollToTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
  }
  return (
    <Button
      variant="neutral"
      size="icon-lg"
      className={`bg-background ${className ?? ""}`}
      aria-label="Back to top"
      title="Back to top"
      onClick={scrollToTop}
    >
      <ArrowUp aria-hidden="true" />
    </Button>
  );
}
