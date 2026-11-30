"use server";

import { inviteDraft } from "@/lib/email";
import { getDictionary, getLocale } from "@/lib/dictionary";
import type { InviteEmailDraft } from "@/lib/types";
import { findInvitee } from "@/lib/actions/accounts/invitee";

/** The standard invite for a new teacher or student, to edit before sending it. */
export async function getInviteEmailDraft(
  guidInput: string,
): Promise<
  { success: true; draft: InviteEmailDraft } | { success: false; error: string }
> {
  const invitee = await findInvitee(guidInput);
  if (!invitee) {
    return {
      success: false,
      error: (await getDictionary()).invite.unavailable,
    };
  }
  return {
    success: true,
    // The new user hasn't picked a language yet, so write in the one the sender uses.
    draft: inviteDraft(
      invitee.role === "Teacher" ? "teacherInvite" : "studentInvite",
      {
        to: invitee.email,
        firstName: invitee.firstName,
        author: invitee.author,
        locale: await getLocale(),
      },
    ),
  };
}
