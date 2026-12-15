import { model, Schema, type InferSchemaType } from "mongoose";
import { mediaRefSchema } from "@/models/_shared";

/** First letters of the first two words, uppercase: "Farhan Sadik" → "FS". */
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase() ?? "")
    .join("");
}

const teamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    bio: String,
    photo: { type: mediaRefSchema, default: null },
    socials: {
      facebook: String,
      linkedin: String,
      github: String,
    },
    order: { type: Number, required: true, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, id: false },
);

teamMemberSchema.virtual("initials").get(function () {
  return initialsOf(this.name);
});

teamMemberSchema.index({ order: 1 });
teamMemberSchema.index({ isVisible: 1, order: 1 });

export type TeamMemberDoc = InferSchemaType<typeof teamMemberSchema>;
export const TeamMember = model("TeamMember", teamMemberSchema);
