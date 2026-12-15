import { SectionComingSoon, SectionEmpty } from "@/components/site/section-notice";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Card } from "@/components/ui/card";
import { Code } from "lucide-react";
import { resolveReactIcon } from "@/lib/react-icon";
import type { SkillsByCategory } from "@/types/api";

const CATEGORY_TITLES: Record<keyof SkillsByCategory, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  tools: "Tools",
};
const CATEGORY_ORDER = Object.keys(CATEGORY_TITLES) as Array<keyof SkillsByCategory>;

/**
 * Skills grouped by category. Each skill shows the react-icons component named in the dashboard, in the colour set
 * there (theme text colour when empty); an unknown name falls back to a generic code icon.
 * Empty categories are hidden; `null` (switched off) renders nothing, no skills at all shows "No skills found".
 */
export async function Skills({ skills }: { skills: SkillsByCategory | null }) {
  if (!skills) return <SectionComingSoon id="skills" title="My Skills" />;
  const groups = CATEGORY_ORDER.filter((c) => skills[c]?.length > 0);

  const names = [...new Set(groups.flatMap((c) => skills[c].map((s) => s.icon ?? "")))].filter(Boolean);
  const icons = new Map(await Promise.all(names.map(async (n) => [n, await resolveReactIcon(n)] as const)));

  return (
    <section id="skills" aria-labelledby="skills-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="green" rotate={1}>
            Tech Stack
          </StickerBadge>
          <h2 id="skills-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            My Skills
          </h2>
        </div>

        {groups.length === 0 ? <SectionEmpty what="skills" /> : null}
        <div className="flex flex-col gap-8">
          {groups.map((category) => (
            <div key={category}>
              <h3 className="mb-4 border-b-2 border-border pb-1 font-heading text-[22px]/7">{CATEGORY_TITLES[category]}</h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                {skills[category].map((skill) => {
                  const Icon = (skill.icon && icons.get(skill.icon)) || Code;
                  return (
                    <li key={skill.name} className="min-w-0">
                      <Card className="flex-col items-center gap-2 bg-background px-2 py-4 text-center [--card-spacing:--spacing(2)] transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                        <Icon aria-hidden="true" className="size-8 shrink-0 text-foreground md:size-9" style={skill.color ? { color: skill.color } : undefined} />
                        <span className="w-full min-w-0 truncate font-heading text-sm font-bold">{skill.name}</span>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
