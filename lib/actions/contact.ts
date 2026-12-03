"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { contactMessages } from "@/lib/db/schema";
import { requireAdmin, requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

/** The message `guid`, if it's in the org. */
const inOrg = (guid: string, organizationGuid: string) =>
  and(
    eq(contactMessages.guid, guid),
    eq(contactMessages.organizationGuid, organizationGuid),
  );

export async function setContactMessageResolved(
  guidInput: string,
  resolvedInput: boolean,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const resolved = parseOrThrow(z.boolean(), resolvedInput);

  await db
    .update(contactMessages)
    .set({ resolved })
    .where(inOrg(guid, teacher.organizationGuid));

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteContactMessage(
  guidInput: string,
): Promise<{ success: true }> {
  const admin = await requireAdmin();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db.delete(contactMessages).where(inOrg(guid, admin.organizationGuid));

  revalidatePath("/dashboard");
  return { success: true };
}
