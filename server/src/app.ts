import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { originCheck } from "@/middleware/auth";
import { errorHandler, notFound } from "@/middleware/error";
import { adminRouter } from "@/routes/admin";
import { authRouter } from "@/routes/auth.routes";
import { publicRouter } from "@/routes/public.routes";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import hpp from "hpp";
import { pinoHttp } from "pino-http";

export const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(hpp());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(pinoHttp({ logger }));

app.get("/api/v1/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.use("/api/v1/public", publicRouter);
app.use("/api/v1/auth", originCheck, authRouter);
app.use("/api/v1/admin", originCheck, adminRouter);

app.use(notFound);
app.use(errorHandler);
