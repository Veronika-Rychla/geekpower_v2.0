import "server-only";

import { eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";

/** Case-insensitive, so "Jan@Example.com" finds the account stored as "jan@example.com". */
export async function getUserByEmail(email: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(sql`lower(${users.email})`, sql`lower(${email.trim()})`));

  return user ?? null;
}
