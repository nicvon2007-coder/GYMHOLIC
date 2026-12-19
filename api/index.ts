import { createApiApp } from "../server/_core/app";

// Vercel routes /api/* requests here (see `rewrites` in vercel.json).
// The original request path is preserved, so Express / tRPC / OAuth routes
// receive the same URLs they receive from the long-running Node server.
const app = createApiApp();

export default app;
