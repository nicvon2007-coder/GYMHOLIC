import { createHash, timingSafeEqual } from "node:crypto";
import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "../../drizzle/schema";

export const ADMIN_SESSION_COOKIE = "gym_admin_session";
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
export const ADMIN_SESSION_MAX_AGE_MS = ADMIN_SESSION_TTL_MS;

/**
 * Optional Vercel-compatible admin login.
 *
 * The original Manus OAuth flow remains the primary method when its environment
 * variables are configured. When the site runs outside Manus (for example on
 * Vercel) the owner can set ADMIN_PASSWORD to enable this password login
 * without exposing any secret to the browser.
 */
export function isPasswordAdminConfigured(): boolean {
  return (process.env.ADMIN_PASSWORD ?? "").length > 0;
}

function getSigningKey(): Uint8Array {
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!password) throw new Error("ADMIN_PASSWORD is not configured");
  return createHash("sha256").update(`igymholic-admin-session:${password}`).digest();
}

export function verifyAdminPassword(input: unknown): boolean {
  const configured = process.env.ADMIN_PASSWORD ?? "";
  if (!configured || typeof input !== "string" || input.length === 0) return false;
  const submittedHash = createHash("sha256").update(input).digest();
  const configuredHash = createHash("sha256").update(configured).digest();
  return timingSafeEqual(submittedHash, configuredHash);
}

export async function createAdminSessionToken(): Promise<string> {
  const issuedAt = Math.floor(Date.now() / 1000);
  return new SignJWT({ scope: "password-admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject("local-admin")
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + Math.floor(ADMIN_SESSION_TTL_MS / 1000))
    .sign(getSigningKey());
}

export async function verifyAdminSessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !isPasswordAdminConfigured()) return false;
  try {
    const { payload } = await jwtVerify(token, getSigningKey(), { algorithms: ["HS256"] });
    return payload.sub === "local-admin" && payload.scope === "password-admin";
  } catch {
    return false;
  }
}

export async function getPasswordAdminUser(req: Request): Promise<User | null> {
  const cookies = parseCookieHeader(req.headers.cookie ?? "");
  const valid = await verifyAdminSessionToken(cookies[ADMIN_SESSION_COOKIE]);
  if (!valid) return null;

  const now = new Date();
  return {
    id: -1,
    openId: "local-admin",
    name: "Admin",
    email: null,
    loginMethod: "password",
    role: "admin",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}
