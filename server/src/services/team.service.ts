import { initialsOf, TeamMember } from "@/models/TeamMember";
import { destroyMedia } from "@/services/media.service";
import { revalidate } from "@/services/revalidate.service";
import { ApiError } from "@/utils/apiError";
import { CACHE_TAGS, type TeamMemberInput } from "@rohan/shared";

const TAGS = [CACHE_TAGS.team, CACHE_TAGS.home];
const notFound = () => new ApiError(404, "NOT_FOUND", "Team member not found");

// `.lean()` skips virtuals, so initials are added explicitly.
const withInitials = <T extends { name: string }>(member: T) => ({ ...member, initials: initialsOf(member.name) });

export async function listAdmin() {
  const members = await TeamMember.find().sort({ order: 1, _id: 1 }).select("-__v").lean();
  return members.map(withInitials);
}

/** Visible members in display order, without internal fields. */
export async function listPublic() {
  const members = await TeamMember.find({ isVisible: true })
    .sort({ order: 1, _id: 1 })
    .select("name role bio photo socials order -_id")
    .lean();
  return members.map(withInitials);
}

export async function createMember(input: TeamMemberInput) {
  const last = await TeamMember.findOne().sort({ order: -1 }).select("order").lean();
  const doc = await TeamMember.create({ ...input, order: last ? last.order + 1 : 0 });
  void revalidate(TAGS);
  return doc.toJSON();
}

export async function updateMember(id: string, input: TeamMemberInput) {
  const before = await TeamMember.findById(id).select("photo").lean();
  if (!before) throw notFound();
  const { photo, ...rest } = input;
  const set: Record<string, unknown> = { ...rest };
  if (photo !== undefined) set.photo = photo; // undefined = keep, null = remove

  const after = await TeamMember.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).select("-__v").lean();
  if (!after) throw notFound();

  if (photo !== undefined && before.photo?.publicId && before.photo.publicId !== after.photo?.publicId) {
    void destroyMedia(before.photo.publicId);
  }
  void revalidate(TAGS);
  return withInitials(after);
}

export async function deleteMember(id: string) {
  const doc = await TeamMember.findByIdAndDelete(id).lean();
  if (!doc) throw notFound();
  if (doc.photo?.publicId) void destroyMedia(doc.photo.publicId);
  void revalidate(TAGS);
}

/** `ids` must be exactly the current set of members; `order` becomes the array index. */
export async function reorderMembers(ids: string[]) {
  const existing = await TeamMember.find().select("_id").lean();
  const known = new Set(existing.map((m) => String(m._id)));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || ids.some((id) => !known.has(id))) {
    throw new ApiError(400, "VALIDATION_ERROR", "ids must list every team member exactly once");
  }
  await TeamMember.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  void revalidate(TAGS);
  return listAdmin();
}
