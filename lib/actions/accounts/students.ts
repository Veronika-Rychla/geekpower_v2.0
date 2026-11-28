"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import type { AccountInput } from "@/lib/actions/accounts/account-schema";
import { createAccount } from "@/lib/actions/accounts/create-account";
import { updateAccount } from "@/lib/actions/accounts/update-account";

export async function createStudent(
  input: AccountInput,
): Promise<{ error: string } | { guid: string }> {
  const teacher = await requireTeacher();
  const result = await createAccount(input, "User", teacher.organizationGuid);

  revalidatePath("/students");
  return result;
}

/** Edits one of the org's students. */
export async function updateUser(
  guidInput: string,
  input: AccountInput,
): Promise<{ error: string } | { success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  // Only students: otherwise a teacher could point an admin's email at
  // themselves and take the account over via "forgot password".
  const result = await updateAccount(
    guid,
    input,
    "User",
    teacher.organizationGuid,
  );
  if ("error" in result) return result;

  revalidatePath("/students");
  revalidatePath(`/students/${guid}`);
  return result;
}
