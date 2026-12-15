import { CACHE_TAGS, TIMELINE_TYPES, type TimelineInput } from "@/shared";
import { Timeline } from "@/models/Timeline";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";
import { formatPeriod } from "@/utils/period";

type TimelineType = (typeof TIMELINE_TYPES)[number];

const TAGS = [CACHE_TAGS.timeline, CACHE_TAGS.home, CACHE_TAGS.about];
const notFound = () => new ApiError(404, "NOT_FOUND", "Timeline entry not found");

async function nextOrder(type: TimelineType): Promise<number> {
  const last = await Timeline.findOne({ type }).sort({ order: -1 }).select("order").lean();
  return last ? last.order + 1 : 0;
}

/** All entries (hidden included) as `{ experience: [], education: [] }`, each sorted by `order`. */
export async function listAdmin() {
  const entries = await Timeline.find().sort({ order: 1, _id: 1 }).select("-__v").lean();
  return {
    experience: entries.filter((e) => e.type === "experience"),
    education: entries.filter((e) => e.type === "education"),
  };
}

/** Visible entries only, same `{ experience, education }` shape, without internal fields. */
export async function listPublic() {
  const entries = await Timeline.find({ isVisible: true })
    .sort({ order: 1, _id: 1 })
    .select("type period locationLabel title organization summary highlights order -_id")
    .lean();
  return {
    experience: entries.filter((e) => e.type === "experience"),
    education: entries.filter((e) => e.type === "education"),
  };
}

export async function createEntry(input: TimelineInput) {
  const doc = await Timeline.create({ ...input, endDate: input.endDate ?? undefined, period: formatPeriod(input.startDate, input.endDate), order: await nextOrder(input.type) });
  void revalidate(TAGS);
  return doc.toJSON();
}

export async function updateEntry(id: string, input: TimelineInput) {
  const current = await Timeline.findById(id).select("type").lean();
  if (!current) throw notFound();
  const set: Record<string, unknown> = { ...input, endDate: input.endDate ?? "", period: formatPeriod(input.startDate, input.endDate) };
  // Switching between experience and education puts the entry at the end of the new list.
  if (current.type !== input.type) set.order = await nextOrder(input.type);
  const doc = await Timeline.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!doc) throw notFound();
  void revalidate(TAGS);
  return doc;
}

export async function deleteEntry(id: string) {
  const doc = await Timeline.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  void revalidate(TAGS);
}

/** `ids` = every entry of ONE type, in the new order. `order` becomes the array index. */
export async function reorderEntries(ids: string[]) {
  const invalid = () => new ApiError(400, "VALIDATION_ERROR", "ids must list every entry of one type exactly once");
  if (new Set(ids).size !== ids.length) throw invalid();

  const first = await Timeline.findById(ids[0]).select("type").lean();
  if (!first) throw invalid();
  const group = await Timeline.find({ type: first.type }).select("_id").lean();
  const known = new Set(group.map((e) => String(e._id)));
  if (ids.length !== known.size || ids.some((id) => !known.has(id))) throw invalid();

  await Timeline.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  void revalidate(TAGS);
  return listAdmin();
}
