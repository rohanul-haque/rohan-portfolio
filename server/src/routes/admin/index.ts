import { Router } from "express";
import { requireAuth } from "@/middleware/auth";

/** Every admin feature mounts its router on this one; auth is applied once here. */
export const adminRouter = Router();

adminRouter.use(requireAuth);
