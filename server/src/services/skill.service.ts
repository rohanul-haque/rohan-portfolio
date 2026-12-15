import { CACHE_TAGS, SKILL_CATEGORIES, type SkillInput } from "@/shared";
import { Skill } from "@/models/Skill";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";

type Category = (typeof SKILL_CATEGORIES)[number];

const TAGS = [CACHE_TAGS.skills, CACHE_TAGS.home];
const notFound = () => new ApiError(404, "NOT_FOUND", "Skill not found");
const categoryRank = (c: string) => SKILL_CATEGORIES.indexOf(c as Category);

async function nextOrder(category: Category): Promise<number> {
  const last = await Skill.findOne({ category }).sort({ order: -1 }).select("order").lean();
  return last ? last.order + 1 : 0;
}

/** Flat list in display order: frontend → backend → database → tools, then `order`. */
export async function listAdmin() {
  const skills = await Skill.find().select("-__v").lean();
  return skills.sort((a, b) => categoryRank(a.category) - categoryRank(b.category) || a.order - b.order);
}

/** Visible skills grouped in category order (empty categories omitted). */
export async function listPublic() {
  const skills = await Skill.find({ isVisible: true }).sort({ order: 1, _id: 1 }).select("name category icon color order -_id").lean();
  return SKILL_CATEGORIES.map((category) => ({
    category,
    skills: skills.filter((s) => s.category === category),
  })).filter((group) => group.skills.length > 0);
}

export async function createSkill(input: SkillInput) {
  const doc = await Skill.create({ ...input, order: await nextOrder(input.category) });
  void revalidate(TAGS);
  return doc.toJSON();
}

export async function updateSkill(id: string, input: SkillInput) {
  const current = await Skill.findById(id).select("category").lean();
  if (!current) throw notFound();
  const set: Record<string, unknown> = { ...input };
  // Moving to another category puts the skill at the end of that group.
  if (current.category !== input.category) set.order = await nextOrder(input.category);
  const doc = await Skill.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!doc) throw notFound();
  void revalidate(TAGS);
  return doc;
}

export async function deleteSkill(id: string) {
  const doc = await Skill.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  void revalidate(TAGS);
}

/** `ids` = every skill of ONE category, in the new order. `order` becomes the array index. */
export async function reorderSkills(ids: string[]) {
  const invalid = () => new ApiError(400, "VALIDATION_ERROR", "ids must list every skill of one category exactly once");
  if (new Set(ids).size !== ids.length) throw invalid();

  const first = await Skill.findById(ids[0]).select("category").lean();
  if (!first) throw invalid();
  const group = await Skill.find({ category: first.category }).select("_id").lean();
  const known = new Set(group.map((s) => String(s._id)));
  if (ids.length !== known.size || ids.some((id) => !known.has(id))) throw invalid();

  await Skill.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  void revalidate(TAGS);
  return listAdmin();
}
