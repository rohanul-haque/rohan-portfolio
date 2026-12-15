"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

type Network = "facebook" | "instagram" | "linkedin";

const NETWORKS: ReadonlyArray<{ key: Network; label: string; path: string }> = [
  { key: "facebook", label: "Facebook", path: "M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" },
  { key: "instagram", label: "Instagram", path: "M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" },
  { key: "linkedin", label: "LinkedIn", path: "M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" },
];

const SHARE_URLS: Partial<Record<Network, (u: string) => string>> = {
  facebook: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`,
  linkedin: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`,
};

type ShareButtonsProps = {
  /** Absolute canonical URL of the article. */
  url: string;
  title: string;
  enabled: Record<Network, boolean>;
};

async function shareOrCopy(url: string, title: string) {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.add({ type: "success", title: "Link copied", description: "Paste it into Instagram." });
  } catch (err) {
    // The visitor closing the native share sheet is not an error.
    if (err instanceof DOMException && err.name === "AbortError") return;
    toast.add({ type: "error", title: "Could not share", description: "Copy the link from the address bar instead." });
  }
}

/** Copies the article link; works on any browser (falls back to a hidden textarea where the Clipboard API is missing). */
async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = url;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="neutral"
      size="icon-lg"
      title="Copy link"
      aria-label={copied ? "Link copied" : "Copy link"}
      onClick={async () => {
        if (await copyLink(url)) {
          setCopied(true);
          toast.add({ type: "success", title: "Link copied", description: "The article link is on your clipboard." });
          setTimeout(() => setCopied(false), 2000);
        } else {
          toast.add({ type: "error", title: "Could not copy", description: "Copy the link from the address bar instead." });
        }
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
    </Button>
  );
}

/** Facebook / LinkedIn open their share dialogs; Instagram has no web share URL so it uses the native sheet or copies the link. Copy link is always there. */
export function ShareButtons({ url, title, enabled }: ShareButtonsProps) {
  const items = NETWORKS.filter((n) => enabled[n.key]);

  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="mr-1 text-xs font-bold uppercase text-muted-foreground">Share:</span>
      {items.map(({ key, label, path }) => {
        const icon = (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={path} />
          </svg>
        );
        const shareUrl = SHARE_URLS[key];
        return shareUrl ? (
          <Button
            key={key}
            variant="neutral"
            size="icon-lg"
            nativeButton={false}
            title={`Share on ${label}`}
            aria-label={`Share on ${label}`}
            render={<a href={shareUrl(url)} target="_blank" rel="noopener noreferrer" />}
          >
            {icon}
          </Button>
        ) : (
          <Button
            key={key}
            type="button"
            variant="neutral"
            size="icon-lg"
            title={`Share on ${label}`}
            aria-label={`Share on ${label}`}
            onClick={() => void shareOrCopy(url, title)}
          >
            {icon}
          </Button>
        );
      })}
      <CopyLinkButton url={url} />
    </div>
  );
}
