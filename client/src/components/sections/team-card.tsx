import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { isBangla } from "@/lib/text";
import type { TeamMember } from "@/types/api";

type SocialKey = keyof NonNullable<TeamMember["socials"]>;

const SOCIALS: ReadonlyArray<{ key: SocialKey; label: string; path: string }> = [
  { key: "facebook", label: "Facebook", path: "M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" },
  { key: "linkedin", label: "LinkedIn", path: "M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" },
  { key: "github", label: "GitHub", path: "M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.338 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10z" },
];

const TILE_COLORS = ["bg-main", "bg-accent-yellow", "bg-accent-pink", "bg-accent-green"] as const;

/** Stable colour per name, so a member's tile never changes between renders. */
function tileColor(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.codePointAt(0)!) % 1_000_003;
  return TILE_COLORS[hash % TILE_COLORS.length];
}

/** Team member: square photo or initials tile, name, role, social icons; the bio shows in a hover card. */
export function TeamCard({ member }: { member: TeamMember }) {
  const { name, role, bio, photo, initials } = member;
  const socials: NonNullable<TeamMember["socials"]> = member.socials ?? {};
  const links = SOCIALS.filter(({ key }) => !!socials[key]?.trim());

  const identity = (
    <>
      <div className={`relative size-20 overflow-hidden rounded-base border-2 border-border ${tileColor(name)}`}>
        {photo ? (
          <Image src={photo.url} alt={photo.alt || name} fill sizes="80px" className="object-cover" />
        ) : (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-2xl text-main-foreground">
            {initials}
          </span>
        )}
      </div>
      <h3 className="font-heading text-xl">{name}</h3>
      <p className="text-xs font-bold uppercase text-muted-foreground">{role}</p>
    </>
  );

  return (
    <Card className="h-full items-center gap-3 bg-secondary-background p-6 text-center [--card-spacing:--spacing(6)]">
      {bio ? (
        <HoverCard>
          <HoverCardTrigger
            delay={150}
            render={<div tabIndex={0} aria-label={`${name}, ${role}. Show bio`} className="flex flex-col items-center gap-3 rounded-base outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" />}
          >
            {identity}
          </HoverCardTrigger>
          <HoverCardContent>
            <p lang={isBangla(bio) ? "bn" : undefined} className={isBangla(bio) ? "font-bangla text-sm" : "text-sm"}>
              {bio}
            </p>
          </HoverCardContent>
        </HoverCard>
      ) : (
        <div className="flex flex-col items-center gap-3">{identity}</div>
      )}

      {links.length > 0 ? (
        <ul aria-label={`${name} on social media`} className="flex gap-2 pt-1">
          {links.map(({ key, label, path }) => (
            <li key={key}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="neutral"
                      size="icon-lg"
                      nativeButton={false}
                      aria-label={`${name} on ${label}`}
                      render={<a href={socials[key]} target="_blank" rel="noopener noreferrer" />}
                    />
                  }
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={path} />
                  </svg>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
