import { model, Schema, type InferSchemaType } from "mongoose";

/** One row per (post, visitor IP). The IP is stored only as a keyed hash, never in clear. */
const postViewSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    ipHash: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// The unique pair is what makes "one view per IP per post" atomic, even for parallel requests.
postViewSchema.index({ post: 1, ipHash: 1 }, { unique: true });

export type PostViewDoc = InferSchemaType<typeof postViewSchema>;
export const PostView = model("PostView", postViewSchema);
