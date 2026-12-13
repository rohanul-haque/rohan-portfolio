import { StickerBadge } from "@/components/site/sticker-badge";
import { Card } from "@/components/ui/card";
import { getSkillIcon } from "@/lib/icons";
import type { SkillsByCategory } from "@/types/api";

const CATEGORY_TITLES: Record<keyof SkillsByCategory, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  tools: "Tools",
};
const CATEGORY_ORDER = Object.keys(CATEGORY_TITLES) as Array<keyof SkillsByCategory>;

/** Skills grouped by category. Empty categories are hidden; `null` or no skills at all renders nothing. */
export function Skills({ skills }: { skills: SkillsByCategory | null }) {
  const groups = skills ? CATEGORY_ORDER.filter((c) => skills[c]?.length > 0) : [];
  if (!skills || groups.length === 0) return null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="border-y-2 border-border bg-secondary-background py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <StickerBadge color="green" rotate={1}>
            Tech Stack
          </StickerBadge>
          <h2 id="skills-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            My Skills
          </h2>
        </div>

        <div className="flex flex-col gap-8">
          {groups.map((category) => (
            <div key={category}>
              <h3 className="mb-3 font-heading text-base font-bold text-muted-foreground">{CATEGORY_TITLES[category]}</h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                {skills[category].map((skill) => {
                  const { Icon, color } = getSkillIcon(skill.name, skill.icon);
                  return (
                    <li key={skill.name} className="min-w-0">
                      <Card className="flex-col items-center gap-2 bg-background px-2 py-4 text-center [--card-spacing:--spacing(2)] transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                        <Icon aria-hidden="true" className="size-8 shrink-0 text-foreground md:size-9" style={color ? { color } : undefined} />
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
