import { CACHE_TAGS, MAX_COUNTERS, type CounterInput } from "@rohan/shared";
import { Counter } from "@/models/Counter";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";

const TAGS = [CACHE_TAGS.counters, CACHE_TAGS.home];
const notFound = () => new ApiError(404, "NOT_FOUND", "Counter not found");

export function listAdmin() {
  return Counter.find().sort({ order: 1, _id: 1 }).select("-__v").lean();
}

/** Visible counters in display order. `autoSource` values are resolved by BE-18. */
export function listPublic() {
  return Counter.find({ isVisible: true })
    .sort({ order: 1, _id: 1 })
    .select("label value suffix icon autoSource color order -_id")
    .lean();
}

export async function createCounter(input: CounterInput) {
  if ((await Counter.countDocuments()) >= MAX_COUNTERS) {
    throw new ApiError(400, "VALIDATION_ERROR", `A maximum of ${MAX_COUNTERS} counters is allowed`);
  }
  const last = await Counter.findOne().sort({ order: -1 }).select("order").lean();
  const doc = await Counter.create({ ...input, order: last ? last.order + 1 : 0 });
  void revalidate(TAGS);
  return doc.toJSON();
}

export async function updateCounter(id: string, input: CounterInput) {
  const doc = await Counter.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }).select("-__v").lean();
  if (!doc) throw notFound();
  void revalidate(TAGS);
  return doc;
}

export async function deleteCounter(id: string) {
  const doc = await Counter.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  void revalidate(TAGS);
}

/** `ids` must be exactly the current set of counters; `order` becomes the array index. */
export async function reorderCounters(ids: string[]) {
  const existing = await Counter.find().select("_id").lean();
  const known = new Set(existing.map((c) => String(c._id)));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || ids.some((id) => !known.has(id))) {
    throw new ApiError(400, "VALIDATION_ERROR", "ids must list every counter exactly once");
  }
  await Counter.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  void revalidate(TAGS);
  return listAdmin();
}
