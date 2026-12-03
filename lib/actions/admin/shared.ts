import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { organizations } from "@/lib/db/schema";

export function revalidateAdministration() {
  revalidatePath("/admin", "layout");
  revalidatePath("/students", "layout");
}

export async function requireOrganization(guid: string): Promise<void> {
  const [row] = await db
    .select({ guid: organizations.guid })
    .from(organizations)
    .where(eq(organizations.guid, guid));
  if (!row) {
    throw new Error("Not found");
  }
}
