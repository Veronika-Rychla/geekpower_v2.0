import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSections, extras } from "@/lib/db/schema";
import type { AccessUser } from "@/lib/lessons/types";
import { hasTeacherAccess } from "@/lib/utils";

/**
 * A section's MDX source, or null if this user can't read it: it must be in
 * their org and, for students, published along with its Extra.
 */
export async function getExtraSectionBody(
  user: AccessUser,
  sectionGuid: string,
): Promise<string | null> {
  const [row] = await db
    .select({ body: extraSections.body })
    .from(extraSections)
    .innerJoin(extras, eq(extras.guid, extraSections.extraGuid))
    .where(
      and(
        eq(extraSections.guid, sectionGuid),
        eq(extras.organizationGuid, user.organizationGuid),
        hasTeacherAccess(user.role)
          ? undefined
          : and(eq(extraSections.isDraft, false), eq(extras.isDraft, false)),
      ),
    );
  return row?.body ?? null;
}
