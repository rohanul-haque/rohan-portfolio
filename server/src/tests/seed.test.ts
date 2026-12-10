import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Admin } from "@/models/Admin";
import { seedAdmin } from "@/scripts/seed";

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe("seedAdmin", () => {
  it("keeps one admin when run twice and updates the hash", async () => {
    await seedAdmin("Admin@Example.com", "first-password-123");
    const first = await Admin.findOne({ email: "admin@example.com" }).select("+passwordHash");
    await seedAdmin("admin@example.com", "second-password-456");
    const second = await Admin.findOne({ email: "admin@example.com" }).select("+passwordHash");

    expect(await Admin.countDocuments()).toBe(1);
    expect(first?.passwordHash).not.toBe(second?.passwordHash);
    expect(second?.passwordHash).not.toContain("second-password-456");
    expect(await bcrypt.compare("second-password-456", second?.passwordHash ?? "")).toBe(true);
  });
  it("never serialises passwordHash", async () => {
    const admin = await Admin.findOne().select("+passwordHash");
    const json = admin?.toJSON() as Record<string, unknown>;
    expect(json.passwordHash).toBeUndefined();
    expect(json.__v).toBeUndefined();
  });
  it("rejects short passwords", async () => {
    await expect(seedAdmin("x@example.com", "short")).rejects.toThrow();
  });
});
