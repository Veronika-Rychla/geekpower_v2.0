import { revalidatePath } from "next/cache";
import { sql } from "@/app/database";

export function revalidateAdministration() {
  revalidatePath("/admin", "layout");
  revalidatePath("/students", "layout");
}

export async function requireOrganization(guid: string): Promise<void> {
  const [row] = await sql`SELECT 1 FROM organizations WHERE guid = ${guid}`;
  if (!row) {
    throw new Error("Not found");
  }
}
