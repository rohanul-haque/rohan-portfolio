import { StickerBadge } from "@/components/site/sticker-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getIcon } from "@/lib/icons";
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
    <section id="skills" aria-labelledby="skills-title" className="border-y-2 border-border bg-secondary-background py-12 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <StickerBadge color="green" rotate={1}>
            Tech Stack
          </StickerBadge>
          <h2 id="skills-title" className="font-heading text-3xl md:text-4xl">
            My Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {groups.map((category) => (
            <Card key={category} className="gap-4 bg-background p-5 [--card-spacing:--spacing(5)]">
              <h3 className="border-b-2 border-border pb-2 font-heading text-xl">{CATEGORY_TITLES[category]}</h3>
              <ul className="flex flex-col gap-3">
                {skills[category].map((skill) => {
                  const Icon = getIcon(skill.icon);
                  return (
                    <li key={skill.name}>
                      <Badge variant="neutral" className="w-full justify-start gap-3 px-3 py-2.5 text-base [&>svg]:size-5!">
                        <Icon aria-hidden="true" className="shrink-0 text-main" />
                        <span className="font-heading">{skill.name}</span>
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
