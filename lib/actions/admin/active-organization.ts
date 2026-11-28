"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { ACTIVE_ORG_COOKIE, requireAdmin } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { requireOrganization } from "@/lib/actions/admin/shared";

/** The Admin's org switcher: every page then shows (and edits) that org's data. */
export async function setActiveOrganization(
  organizationGuidInput: string,
): Promise<{ success: true }> {
  await requireAdmin();
  const organizationGuid = parseOrThrow(guidSchema, organizationGuidInput);
  await requireOrganization(organizationGuid);

  (await cookies()).set(ACTIVE_ORG_COOKIE, organizationGuid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  revalidatePath("/", "layout");
  return { success: true };
}
