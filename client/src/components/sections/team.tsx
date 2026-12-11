import { TeamCard } from "@/components/sections/team-card";
import { StickerBadge } from "@/components/site/sticker-badge";
import type { TeamMember } from "@/types/api";

/** Core team grid (4 / 2 / 1 columns). `null` or no members renders nothing. */
export function Team({ team }: { team: TeamMember[] | null }) {
  if (!team || team.length === 0) return null;

  return (
    <section id="team" aria-labelledby="team-title" className="py-12 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <StickerBadge color="yellow" rotate={1}>
            Collaborators ✱
          </StickerBadge>
          <h2 id="team-title" className="font-heading text-3xl md:text-4xl">
            Core Team
          </h2>
        </div>
        <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <li key={`${member.name}-${member.order}`} className="min-w-0">
              <TeamCard member={member} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
