import type { SKILL_CATEGORIES } from "@/shared";

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

/** A skill as returned by `GET /admin/skills` (flat list: category order, then `order`). */
export type AdminSkill = {
  _id: string;
  name: string;
  category: SkillCategory;
  icon?: string;
  color?: string;
  order: number;
  isVisible: boolean;
};

/** One editable row. `_id` is missing until a new row has been saved; `key` is stable for React and drag-and-drop. */
export type SkillDraft = {
  key: string;
  _id?: string;
  category: SkillCategory;
  name: string;
  icon: string;
  color: string;
  isVisible: boolean;
};

export const SKILLS_QUERY_KEY = ["admin", "skills"] as const;

export const CATEGORY_LABELS: Record<SkillCategory, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  tools: "Tools",
};

export const toDraft = (s: AdminSkill): SkillDraft => ({
  key: s._id,
  _id: s._id,
  category: s.category,
  name: s.name,
  icon: s.icon ?? "",
  color: s.color ?? "",
  isVisible: s.isVisible,
});
