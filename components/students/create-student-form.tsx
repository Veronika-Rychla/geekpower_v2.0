"use client";

import { AccountForm } from "@/components/students/account-form";
import { toInvitee, type Invitee } from "@/components/invite-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { createStudent } from "@/lib/actions";

export function CreateStudentForm({
  onCreated,
}: {
  onCreated: (invitee: Invitee) => void;
}) {
  const t = useDictionary().students;

  return (
    <AccountForm
      idPrefix="create-student"
      title={t.create}
      submitLabel={t.create}
      submittingLabel={t.creating}
      defaultValues={{}}
      onSubmit={async ({ firstName, lastName, email, status }) => {
        const account = { firstName, lastName, email, status };
        const result = await createStudent(account);
        if ("error" in result) return result.error;
        onCreated(toInvitee(result.guid, account));
        return null;
      }}
    />
  );
}
