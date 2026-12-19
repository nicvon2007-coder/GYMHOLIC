import { COOKIE_NAME } from "../shared/const";
import { z } from "zod";
import { ADMIN_SESSION_COOKIE } from "./_core/adminAuth";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { createEnquiry, createFeedback, getAdminSnapshot, getApprovedFeedback, getMembershipPlans, updateFeedbackApproval } from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      if (String(ctx.req.headers.cookie ?? "").includes(`${ADMIN_SESSION_COOKIE}=`)) {
        ctx.res.clearCookie(ADMIN_SESSION_COOKIE, { ...cookieOptions, maxAge: -1 });
      }
      return {
        success: true,
      } as const;
    }),
  }),

  gym: router({
    plans: publicProcedure.query(() => getMembershipPlans()),
    approvedFeedback: publicProcedure.query(() => getApprovedFeedback()),
    createEnquiry: publicProcedure.input(z.object({
      fullName: z.string().min(2).max(160),
      phone: z.string().min(7).max(40),
      email: z.string().email().max(320).optional().or(z.literal("")),
      plan: z.string().min(2).max(100),
      message: z.string().max(4000).optional(),
    })).mutation(({ input }) => createEnquiry({ ...input, email: input.email || null })),
    createFeedback: publicProcedure.input(z.object({
      name: z.string().min(2).max(160),
      rating: z.number().int().min(1).max(5),
      message: z.string().min(5).max(4000),
    })).mutation(({ input }) => createFeedback(input)),
    adminSnapshot: adminProcedure.query(() => getAdminSnapshot()),
    setFeedbackApproval: adminProcedure.input(z.object({ id: z.number().int(), approved: z.boolean() })).mutation(({ input }) => updateFeedbackApproval(input.id, input.approved ? 1 : 0)),
  }),

});

export type AppRouter = typeof appRouter;
