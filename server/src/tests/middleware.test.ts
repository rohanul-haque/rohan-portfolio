import { errorHandler, notFound } from "@/middleware/error";
import { validate } from "@/middleware/validate";
import { ApiError } from "@/utils/apiError";
import { created } from "@/utils/response";
import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";

const app = express();
app.use(express.json());
app.post(
  "/v",
  validate({ body: z.object({ n: z.coerce.number() }) }),
  (_req, res) => created(res, res.locals.body),
);
app.get("/boom", () => {
  throw new ApiError(403, "FORBIDDEN", "nope");
});
app.use(notFound, errorHandler);

describe("validate + errors", () => {
  it("rejects invalid body with VALIDATION_ERROR", async () => {
    const res = await request(app).post("/v").send({ n: "x" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details).toBeDefined();
  });
  it("puts parsed body on res.locals", async () => {
    const res = await request(app).post("/v").send({ n: "5" });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ n: 5 });
  });
  it("maps ApiError to its status", async () => {
    const res = await request(app).get("/boom");
    expect(res.status).toBe(403);
    expect(res.body.error).toMatchObject({
      code: "FORBIDDEN",
      message: "nope",
    });
  });
});
