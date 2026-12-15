import { MESSAGE_BUDGETS, MESSAGE_STATUS, MESSAGE_SUBJECTS } from "@/shared";
import { model, Schema, type InferSchemaType } from "mongoose";

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, enum: MESSAGE_SUBJECTS, required: true },
    budget: { type: String, enum: MESSAGE_BUDGETS },
    message: { type: String, required: true },
    status: { type: String, enum: MESSAGE_STATUS, default: "unread" },
    readAt: Date,
    replies: {
      type: [
        new Schema(
          {
            body: { type: String, required: true },
            sentAt: { type: Date, default: Date.now },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    meta: {
      ipHash: String,
      userAgent: String,
      pageUrl: String,
    },
  },
  { timestamps: true },
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ name: "text", email: "text", message: "text" });

export type ContactMessageDoc = InferSchemaType<typeof contactMessageSchema>;
export const ContactMessage = model("ContactMessage", contactMessageSchema);
