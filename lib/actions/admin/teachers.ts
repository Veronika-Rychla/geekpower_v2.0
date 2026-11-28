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

/** Edits a teacher in any org; moving them to another org is `moveUserToOrganization`. */
export async function updateTeacher(
  guidInput: string,
  input: AccountInput,
): Promise<{ error: string } | { success: true }> {
  await requireAdmin();
  const guid = parseOrThrow(guidSchema, guidInput);

  const result = await updateAccount(guid, input, "Teacher", null);

  revalidateAdministration();
  return result;
}
