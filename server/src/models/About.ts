import { mediaRefSchema } from "@/models/_shared";
import { model, Schema, type InferSchemaType } from "mongoose";

const cvSchema = new Schema(
  { url: { type: String, required: true }, publicId: String, fileName: String },
  { _id: false },
);

const aboutSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true, immutable: true },
    heading: { type: String, required: true },
    paragraphs: { type: [String], default: [] },
    image: { type: mediaRefSchema, default: null },
    cv: { type: cvSchema, default: null },
    seeWorkHref: { type: String, default: "#projects" },
  },
  { timestamps: true },
);

export type AboutDoc = InferSchemaType<typeof aboutSchema>;
export const About = model("About", aboutSchema);
