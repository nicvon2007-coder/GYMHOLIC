import express, { type Express } from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_MS,
  createAdminSessionToken,
  isPasswordAdminConfigured,
  verifyAdminPassword,
} from "./adminAuth";
import { getSessionCookieOptions } from "./cookies";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";

/**
 * Builds the API-only Express application.
 *
 * This is shared by:
 * - the long-running Node server (`server/_core/index.ts`), which adds Vite
 *   (development) or static file serving (production), and
 * - the Vercel serverless function (`api/index.ts`), where Vercel serves the
 *   built client from `dist/public` and routes `/api/*` requests here.
 */
export function createApiApp(): Express {
  const app = express();

  // Larger limit for file/upload payloads.
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/platform/config.js", (_req, res) => {
    res
      .set("Cache-Control", "no-store")
      .type("application/javascript")
      .send(publicPlatformScript());
  });

  registerOAuthRoutes(app);

  // Public availability info for the admin login screen (no secrets).
  app.get("/api/admin/config", (_req, res) => {
    res.set("Cache-Control", "no-store").json({
      manusOAuth: Boolean(
        process.env.MANUS_OAUTH_PORTAL_URL && process.env.MANUS_PROJECT_ID
      ),
      passwordLogin: isPasswordAdminConfigured(),
      database: Boolean(process.env.DATABASE_URL),
    });
  });

  // Password-based admin login for deployments outside Manus (e.g. Vercel).
  app.post("/api/admin/login", async (req, res) => {
    if (!isPasswordAdminConfigured()) {
      res.status(503).json({
        error:
          "Admin password login is not configured. Set ADMIN_PASSWORD in the server environment.",
      });
      return;
    }

    const password = (req.body as { password?: unknown } | undefined)?.password;
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: "Invalid admin password." });
      return;
    }

    const token = await createAdminSessionToken();
    res.cookie(ADMIN_SESSION_COOKIE, token, {
      ...getSessionCookieOptions(req),
      maxAge: ADMIN_SESSION_MAX_AGE_MS,
    });
    res.json({ success: true });
  });

  app.post("/api/admin/logout", (req, res) => {
    res.clearCookie(ADMIN_SESSION_COOKIE, {
      ...getSessionCookieOptions(req),
      maxAge: -1,
    });
    res.json({ success: true });
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Never let an API error fall through to an HTML response.
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  return app;
}
