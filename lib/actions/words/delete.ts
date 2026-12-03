"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

export async function deleteWord(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM content.words
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dictionary");
  revalidatePath("/courses", "layout");
  return { success: true };
}
