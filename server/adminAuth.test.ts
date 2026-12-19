import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getPasswordAdminUser,
  isPasswordAdminConfigured,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "./_core/adminAuth";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("password admin authentication", () => {
  it("is disabled until ADMIN_PASSWORD is configured", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect(isPasswordAdminConfigured()).toBe(false);
    expect(verifyAdminPassword("anything")).toBe(false);
    await expect(createAdminSessionToken()).rejects.toThrow("ADMIN_PASSWORD");
  });

  it("accepts only the configured password", () => {
    vi.stubEnv("ADMIN_PASSWORD", "correct horse battery staple");
    expect(isPasswordAdminConfigured()).toBe(true);
    expect(verifyAdminPassword("correct horse battery staple")).toBe(true);
    expect(verifyAdminPassword("wrong password")).toBe(false);
    expect(verifyAdminPassword(undefined)).toBe(false);
    expect(verifyAdminPassword(123)).toBe(false);
  });

  it("issues verifiable admin sessions tied to the configured password", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "first-password");
    const token = await createAdminSessionToken();
    expect(await verifyAdminSessionToken(token)).toBe(true);
    expect(await verifyAdminSessionToken(`${token}tampered`)).toBe(false);

    vi.stubEnv("ADMIN_PASSWORD", "rotated-password");
    expect(await verifyAdminSessionToken(token)).toBe(false);
  });

  it("resolves a signed-in admin user from the session cookie", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "session-password");
    const token = await createAdminSessionToken();
    const request = {
      headers: { cookie: `other=value; ${ADMIN_SESSION_COOKIE}=${token}` },
    } as never;

    const user = await getPasswordAdminUser(request);
    expect(user).toMatchObject({
      openId: "local-admin",
      role: "admin",
      loginMethod: "password",
    });

    vi.stubEnv("ADMIN_PASSWORD", "");
    expect(await getPasswordAdminUser(request)).toBeNull();
  });
});
