"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import {
  revalidateAdministration,
  requireOrganization,
} from "@/lib/actions/admin/shared";
import { protectedTeacherError } from "@/lib/actions/admin/protection";
import { deleteProgress } from "@/lib/actions/admin/delete-progress";

/**
 * Moves a teacher or student to another org. A teacher's content stays with the old
 * org (it belongs to the org). A student's progress in the old org's lessons
 * (course and lesson unlocks, finished sections, quiz answers, word practice) is deleted with the move,
 * in the same transaction. A protected teacher can't leave the main org.
 */
export async function moveUserToOrganization(
  userGuidInput: string,
  organizationGuidInput: string,
): Promise<{ error: string } | { success: true }> {
  await requireAdmin();
  const userGuid = parseOrThrow(guidSchema, userGuidInput);
  const organizationGuid = parseOrThrow(guidSchema, organizationGuidInput);
  await requireOrganization(organizationGuid);

  const [user] = await db
    .select({ role: users.role, organizationGuid: users.organizationGuid })
    .from(users)
    .where(
      and(eq(users.guid, userGuid), inArray(users.role, ["User", "Teacher"])),
    );
  if (!user) {
    throw new Error("Not found");
  }
  const blocked = await protectedTeacherError(userGuid, { organizationGuid });
  if (blocked) return { error: blocked };

  const oldOrg = user.organizationGuid;
  if (oldOrg === organizationGuid) {
    return { success: true };
  }

  const move = db
    .update(users)
    .set({ organizationGuid })
    .where(eq(users.guid, userGuid));
  if (user.role === "User") {
    await db.batch([...deleteProgress(userGuid, oldOrg), move]);
  } else {
    await move;
  }

  revalidateAdministration();
  return { success: true };
}
