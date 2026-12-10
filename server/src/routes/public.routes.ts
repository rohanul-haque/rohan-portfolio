import { Router } from "express";
import * as settingsController from "@/controllers/settings.controller";

/** No auth. Published / visible data only. Other features add their routes here. */
export const publicRouter = Router();

publicRouter.get("/settings", settingsController.getPublic);
