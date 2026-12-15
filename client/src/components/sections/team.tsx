import { SectionComingSoon, SectionEmpty } from "@/components/site/section-notice";
import { TeamCard } from "@/components/sections/team-card";
import { StickerBadge } from "@/components/site/sticker-badge";
import type { TeamMember } from "@/types/api";

/** Core team grid (4 / 2 / 1 columns). `null` (switched off) renders nothing; no members shows "No team members found". */
export function Team({ team }: { team: TeamMember[] | null }) {
  if (!team) return <SectionComingSoon id="team" title="Core Team" />;

  return (
    <section id="team" aria-labelledby="team-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="yellow" rotate={1}>
            Collaborators ✱
          </StickerBadge>
          <h2 id="team-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            Core Team
          </h2>
        </div>
        {team.length === 0 ? (
          <SectionEmpty what="team members" />
        ) : (
          <ul className="grid grid-cols-2 items-stretch gap-4 md:gap-6 lg:grid-cols-4">
            {team.map((member) => (
              <li key={`${member.name}-${member.order}`} className="min-w-0">
                <TeamCard member={member} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
