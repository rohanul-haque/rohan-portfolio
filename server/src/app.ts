import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { originCheck } from "@/middleware/auth";
import { errorHandler, notFound } from "@/middleware/error";
import { adminRouter } from "@/routes/admin";
import { authRouter } from "@/routes/auth.routes";
import { publicRouter } from "@/routes/public.routes";
import { refreshStats } from "@/services/video.service";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import hpp from "hpp";
import { pinoHttp } from "pino-http";

export const app = express();

app.set("trust proxy", env.TRUST_PROXY_HOPS);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(hpp());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(pinoHttp({ logger }));

app.get("/api/v1/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

// Scheduled job (Vercel Cron): re-reads video views / durations. Serverless has no timers, so this replaces setInterval.
app.get("/api/v1/cron/video-stats", async (req, res, next) => {
  try {
    if (
      !env.CRON_SECRET ||
      req.get("authorization") !== `Bearer ${env.CRON_SECRET}`
    ) {
      res
        .status(401)
        .json({
          success: false,
          error: { code: "UNAUTHORIZED", message: "Not allowed" },
        });
      return;
    }
    res.json({ success: true, data: await refreshStats() });
  } catch (err) {
    next(err);
  }
});

app.use("/api/v1/public", publicRouter);
app.use("/api/v1/auth", originCheck, authRouter);
app.use("/api/v1/admin", originCheck, adminRouter);

app.use(notFound);
app.use(errorHandler);
