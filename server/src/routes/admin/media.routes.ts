import { Router } from "express";
import { z } from "zod";
import { type CheckedUpload, uploadBodySchema, uploadQuerySchema, uploadSingle } from "@/middleware/upload";
import { validate } from "@/middleware/validate";
import { Media } from "@/models/Media";
import { destroyMedia, uploadMedia } from "@/services/media.service";
import { ApiError } from "@/utils/apiError";
import { created, noContent } from "@/utils/response";

export const mediaRouter = Router();

mediaRouter.post("/", validate({ query: uploadQuerySchema }), ...uploadSingle, async (req, res) => {
  const { folder } = res.locals.query as z.infer<typeof uploadQuerySchema>;
  const { alt } = uploadBodySchema.parse(req.body ?? {});
  created(res, await uploadMedia(res.locals.upload as CheckedUpload, folder, alt));
});

mediaRouter.delete("/:publicId", validate({ params: z.object({ publicId: z.string().min(1).max(300) }) }), async (_req, res) => {
  const { publicId } = res.locals.params as { publicId: string };
  if (!(await Media.exists({ publicId }))) throw new ApiError(404, "NOT_FOUND", "Media not found");
  await destroyMedia(publicId);
  noContent(res);
});
