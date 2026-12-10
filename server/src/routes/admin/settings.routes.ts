import { Router } from "express";
import { contactSettingsSchema, sectionVisibilitySchema, settingsUpdateSchema } from "@rohan/shared";
import * as controller from "@/controllers/settings.controller";
import { validate } from "@/middleware/validate";

export const settingsRouter = Router();

settingsRouter.get("/", controller.getAdmin);
settingsRouter.put("/", validate({ body: settingsUpdateSchema }), controller.update);
settingsRouter.patch("/sections", validate({ body: sectionVisibilitySchema }), controller.setSection);
settingsRouter.put("/contact", validate({ body: contactSettingsSchema }), controller.updateContact);
settingsRouter.post("/reset", controller.reset);
