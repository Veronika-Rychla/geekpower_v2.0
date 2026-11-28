"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireAdmin, requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

export async function setContactMessageResolved(
  guidInput: string,
  resolvedInput: boolean,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const resolved = parseOrThrow(z.boolean(), resolvedInput);

  await sql`
    UPDATE contact_messages SET resolved = ${resolved}
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteContactMessage(
  guidInput: string,
): Promise<{ success: true }> {
  const admin = await requireAdmin();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM contact_messages
    WHERE guid = ${guid} AND organization_guid = ${admin.organizationGuid}
  `;

  revalidatePath("/dashboard");
  return { success: true };
}
