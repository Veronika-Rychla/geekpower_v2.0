"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { words } from "@/lib/db/schema";
import { requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

export async function deleteWord(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db
    .delete(words)
    .where(
      and(
        eq(words.guid, guid),
        eq(words.organizationGuid, teacher.organizationGuid),
      ),
    );

  revalidatePath("/dictionary");
  revalidatePath("/courses", "layout");
  return { success: true };
}
