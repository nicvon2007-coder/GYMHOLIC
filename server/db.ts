import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { enquiries, feedback, InsertUser, membershipPlans, siteSettings, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createEnquiry(input: typeof enquiries.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(enquiries).values(input);
}

export async function createFeedback(input: typeof feedback.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(feedback).values(input);
}

export async function getApprovedFeedback() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(feedback).where(eq(feedback.approved, 1)).orderBy(desc(feedback.createdAt));
}

export async function getMembershipPlans() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(membershipPlans).where(eq(membershipPlans.active, 1)).orderBy(membershipPlans.id);
}

export async function getAdminSnapshot() {
  const db = await getDb();
  if (!db) return { enquiries: [], feedback: [], plans: [], settings: [] };
  const [enquiryRows, feedbackRows, planRows, settingRows] = await Promise.all([
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
    db.select().from(feedback).orderBy(desc(feedback.createdAt)),
    db.select().from(membershipPlans).orderBy(membershipPlans.id),
    db.select().from(siteSettings).limit(1),
  ]);
  return { enquiries: enquiryRows, feedback: feedbackRows, plans: planRows, settings: settingRows };
}

export async function updateFeedbackApproval(id: number, approved: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(feedback).set({ approved }).where(eq(feedback.id, id));
}
