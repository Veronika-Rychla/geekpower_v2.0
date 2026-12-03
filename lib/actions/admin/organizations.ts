"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { organizations } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/guards";
import { fill } from "@/lib/i18n";
import { CONTENT_TITLE_MAX_LENGTH } from "@/lib/actions/constants";
import {
  guidSchema,
  type ErrorMessages,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import { revalidateAdministration } from "@/lib/actions/admin/shared";

function organizationSchema(e: ErrorMessages) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, e.nameRequired)
      .max(
        CONTENT_TITLE_MAX_LENGTH,
        fill(e.nameTooLong, { max: CONTENT_TITLE_MAX_LENGTH }),
      ),
  });
}

export async function createOrganization(input: {
  name: string;
}): Promise<{ error: string } | { success: true }> {
  await requireAdmin();
  const parsed = parseForForm(organizationSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;

  await db.insert(organizations).values({ name: parsed.data.name });

  revalidateAdministration();
  return { success: true };
}

export async function renameOrganization(
  guidInput: string,
  input: { name: string },
): Promise<{ error: string } | { success: true }> {
  await requireAdmin();
  const guid = parseOrThrow(guidSchema, guidInput);
  const parsed = parseForForm(organizationSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;

  const updated = await db
    .update(organizations)
    .set({ name: parsed.data.name })
    .where(eq(organizations.guid, guid))
    .returning({ guid: organizations.guid });
  if (updated.length === 0) {
    throw new Error("Not found");
  }

  // The org name is shown in the header.
  revalidatePath("/", "layout");
  return { success: true };
}
