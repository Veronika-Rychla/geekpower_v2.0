"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/guards";
import { hasLocale, type Locale } from "@/lib/i18n";

/**
 * Saves the language picked in the user menu for the signed-in user, so it
 * follows them to other devices and into their emails. The browser has already
 * written the shared `lang` cookie; revalidating re-renders the page in it.
 */
export async function saveLocale(localeInput: Locale): Promise<void> {
  if (!hasLocale(localeInput)) {
    throw new Error("Invalid input");
  }
  const user = await getCurrentUser();
  if (user) {
    await db
      .update(users)
      .set({ locale: localeInput })
      .where(eq(users.guid, user.guid));
  }
  revalidatePath("/", "layout");
}
