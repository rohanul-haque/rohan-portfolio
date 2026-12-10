import { model, Schema, type InferSchemaType } from "mongoose";
import { UPLOAD_FOLDERS } from "@rohan/shared";

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true },
    width: Number,
    height: Number,
    format: String,
    bytes: Number,
    folder: { type: String, enum: UPLOAD_FOLDERS, required: true },
    originalName: { type: String, default: "" },
    alt: { type: String, default: "" },
  },
  { timestamps: true },
);

export type MediaDoc = InferSchemaType<typeof mediaSchema>;
export const Media = model("Media", mediaSchema);
