import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "@/app";
import { Admin } from "@/models/Admin";
import { seedAdmin } from "@/scripts/seed";

const EMAIL = "admin@example.com";
const PASSWORD = "correct-horse-battery";
const ORIGIN = "http://localhost:3000";
let mongod: MongoMemoryServer;
let ipCounter = 0;
// Each test uses its own client IP (trust proxy is on) so rate limits don't bleed across tests.
const post = (path: string, ip: string) => request(app).post(path).set("Origin", ORIGIN).set("X-Forwarded-For", ip);
const freshIp = () => `10.0.0.${++ipCounter}`;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedAdmin(EMAIL, PASSWORD);
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

async function loginCookie(): Promise<string> {
  const res = await post("/api/v1/auth/login", freshIp()).send({ email: EMAIL, password: PASSWORD });
  return (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;
}

describe("auth", () => {
  it("login ok sets an httpOnly token cookie and hides the hash", async () => {
    const res = await post("/api/v1/auth/login", freshIp()).send({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.data.admin.email).toBe(EMAIL);
    expect(res.body.data.admin.passwordHash).toBeUndefined();
    const cookie = (res.headers["set-cookie"] as unknown as string[])[0]!;
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it("wrong password and unknown email give the same generic 401", async () => {
    const wrong = await post("/api/v1/auth/login", freshIp()).send({ email: EMAIL, password: "wrong-password-1" });
    const unknown = await post("/api/v1/auth/login", freshIp()).send({ email: "nobody@example.com", password: "wrong-password-1" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe("Invalid email or password");
    expect(unknown.body).toEqual(wrong.body);
  });

  it("/admin/* without a cookie is 401", async () => {
    const res = await request(app).get("/api/v1/admin/anything");
    expect(res.status).toBe(401);
  });

  it("/auth/me works with the cookie", async () => {
    const cookie = await loginCookie();
    const res = await request(app).get("/api/v1/auth/me").set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.admin.email).toBe(EMAIL);
  });

  it("logout clears the cookie", async () => {
    const res = await post("/api/v1/auth/logout", freshIp());
    expect(res.status).toBe(204);
    expect((res.headers["set-cookie"] as unknown as string[])[0]).toMatch(/^token=;/);
  });

  it("rejects a foreign Origin on non-GET requests", async () => {
    const res = await request(app).post("/api/v1/auth/logout").set("Origin", "https://evil.example");
    expect(res.status).toBe(403);
  });

  it("change password: verifies current, invalidates old tokens, keeps session", async () => {
    const oldCookie = await loginCookie();
    const bad = await request(app).patch("/api/v1/auth/password").set("Origin", ORIGIN).set("Cookie", oldCookie)
      .send({ currentPassword: "nope-nope-nope", newPassword: "a-brand-new-password", confirmPassword: "a-brand-new-password" });
    expect(bad.status).toBe(400);

    await new Promise((r) => setTimeout(r, 1100)); // token iat is in whole seconds
    const res = await request(app).patch("/api/v1/auth/password").set("Origin", ORIGIN).set("Cookie", oldCookie)
      .send({ currentPassword: PASSWORD, newPassword: "a-brand-new-password", confirmPassword: "a-brand-new-password" });
    expect(res.status).toBe(200);
    const newCookie = (res.headers["set-cookie"] as unknown as string[])[0]!.split(";")[0]!;

    expect((await request(app).get("/api/v1/auth/me").set("Cookie", oldCookie)).status).toBe(401);
    expect((await request(app).get("/api/v1/auth/me").set("Cookie", newCookie)).status).toBe(200);
    await seedAdmin(EMAIL, PASSWORD); // restore for other tests
  });

  it("locks the account after 5 failures (423), and the 6th request from one IP is 429", async () => {
    const ip = freshIp();
    for (let i = 0; i < 5; i++) {
      const res = await post("/api/v1/auth/login", ip).send({ email: EMAIL, password: "wrong-password-1" });
      expect(res.status).toBe(401);
    }
    expect((await post("/api/v1/auth/login", ip).send({ email: EMAIL, password: "wrong-password-1" })).status).toBe(429);

    // From another IP the account itself is locked, even with the right password.
    const locked = await post("/api/v1/auth/login", freshIp()).send({ email: EMAIL, password: PASSWORD });
    expect(locked.status).toBe(423);
    expect(locked.body.error.code).toBe("ACCOUNT_LOCKED");
    await Admin.updateOne({ email: EMAIL }, { $unset: { lockUntil: "" }, failedLoginCount: 0 });
  });
});
