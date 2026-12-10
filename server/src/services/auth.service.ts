import { env } from "@/config/env";
import { Admin } from "@/models/Admin";
import { ApiError } from "@/utils/apiError";
import type { ChangePasswordInput, LoginInput } from "@rohan/shared";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

const BCRYPT_COST = 12;
const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 15 * 60 * 1000;

let dummyHash: Promise<string> | undefined;
const getDummyHash = (): Promise<string> =>
  (dummyHash ??= bcrypt.hash("not-a-real-password", BCRYPT_COST));

export function signToken(adminId: string): string {
  return jwt.sign({ sub: adminId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as SignOptions);
}

export async function login({ email, password }: LoginInput) {
  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const invalid = new ApiError(
    401,
    "UNAUTHORIZED",
    "Invalid email or password",
  );

  if (!admin) {
    await bcrypt.compare(password, await getDummyHash());
    throw invalid;
  }

  const now = Date.now();
  if (admin.lockUntil && admin.lockUntil.getTime() > now) {
    throw new ApiError(
      423,
      "ACCOUNT_LOCKED",
      "Account temporarily locked. Try again later.",
    );
  }

  if (!(await bcrypt.compare(password, admin.passwordHash))) {
    const failed = (admin.lockUntil ? 0 : admin.failedLoginCount) + 1;
    if (failed >= MAX_FAILED_LOGINS) {
      admin.failedLoginCount = 0;
      admin.lockUntil = new Date(now + LOCK_MS);
    } else {
      admin.failedLoginCount = failed;
      admin.lockUntil = undefined;
    }
    await admin.save();
    throw invalid;
  }

  admin.failedLoginCount = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save();
  return { admin, token: signToken(admin.id) };
}

export async function changePassword(
  adminId: string,
  input: ChangePasswordInput,
) {
  const admin = await Admin.findById(adminId).select("+passwordHash");
  if (!admin) throw new ApiError(401, "UNAUTHORIZED", "Not authenticated");
  if (!(await bcrypt.compare(input.currentPassword, admin.passwordHash))) {
    throw new ApiError(400, "VALIDATION_ERROR", "Invalid input", {
      formErrors: [],
      fieldErrors: { currentPassword: ["Current password is incorrect"] },
    });
  }
  admin.passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_COST);
  admin.passwordChangedAt = new Date();
  await admin.save();
  return { admin, token: signToken(admin.id) };
}
