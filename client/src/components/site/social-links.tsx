import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Settings } from "@/types/api";

type SocialKey = keyof Settings["socials"];

/** Brand glyphs (24×24, `currentColor`) — the installed lucide version no longer ships brand icons. */
const SOCIALS: ReadonlyArray<{ key: SocialKey; label: string; path: string }> = [
  { key: "facebook", label: "Facebook", path: "M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" },
  { key: "linkedin", label: "LinkedIn", path: "M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" },
  { key: "instagram", label: "Instagram", path: "M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" },
  { key: "github", label: "GitHub", path: "M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.338 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10z" },
  { key: "youtube", label: "YouTube", path: "M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" },
  { key: "x", label: "X", path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" },
];

type SocialLinksProps = {
  socials: Settings["socials"];
  /** Person's name, used in the accessible labels ("<name> on GitHub"). */
  name: string;
  /** When given, a mail icon link is added at the end. */
  email?: string;
  className?: string;
};

/** Icon buttons for the profiles that are filled in; an empty URL renders nothing. */
export function SocialLinks({ socials, name, email, className }: SocialLinksProps) {
  const items = SOCIALS.filter(({ key }) => !!socials[key]?.trim());
  if (items.length === 0 && !email) return null;

  return (
    <ul aria-label="Social profiles" className={cn("flex flex-wrap gap-2", className)}>
      {items.map(({ key, label, path }) => (
        <li key={key}>
          <Button
            variant="neutral"
            size="icon-lg"
            nativeButton={false}
            title={label}
            aria-label={`${name} on ${label}`}
            render={<a href={socials[key]} target="_blank" rel="me noopener noreferrer" />}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={path} />
            </svg>
          </Button>
        </li>
      ))}
      {email && (
        <li>
          <Button
            variant="neutral"
            size="icon-lg"
            nativeButton={false}
            title="Email"
            aria-label={`Email ${name}`}
            render={<a href={`mailto:${email}`} />}
          >
            <Mail aria-hidden="true" />
          </Button>
        </li>
      )}
    </ul>
  );
}
