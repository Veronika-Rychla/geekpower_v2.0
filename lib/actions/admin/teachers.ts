"use server";

import { requireAdmin } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import type { AccountInput } from "@/lib/actions/accounts/account-schema";
import { createAccount } from "@/lib/actions/accounts/create-account";
import { updateAccount } from "@/lib/actions/accounts/update-account";
import {
  revalidateAdministration,
  requireOrganization,
} from "@/lib/actions/admin/shared";
import { protectedTeacherError } from "@/lib/actions/admin/protection";

export async function createTeacher(
  input: AccountInput & { organizationGuid: string },
): Promise<{ error: string } | { guid: string }> {
  await requireAdmin();
  const organizationGuid = parseOrThrow(guidSchema, input.organizationGuid);
  await requireOrganization(organizationGuid);

  const result = await createAccount(input, "Teacher", organizationGuid);

  revalidateAdministration();
  return result;
}

/**
 * Edits a teacher in any org and moves them to `organizationGuid`, all in one UPDATE.
 * Their content stays with the old org. A protected teacher can't leave the main org
 * or be deactivated.
 */
export async function updateTeacher(
  guidInput: string,
  input: AccountInput & { organizationGuid: string },
): Promise<{ error: string } | { success: true }> {
  await requireAdmin();
  const guid = parseOrThrow(guidSchema, guidInput);
  const organizationGuid = parseOrThrow(guidSchema, input.organizationGuid);
  await requireOrganization(organizationGuid);

  const blocked = await protectedTeacherError(guid, {
    status: input.status,
    organizationGuid,
  });
  if (blocked) return { error: blocked };

  const result = await updateAccount(
    guid,
    input,
    "Teacher",
    null,
    organizationGuid,
  );

  revalidateAdministration();
  return result;
}
