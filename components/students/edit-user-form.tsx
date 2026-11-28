"use client";

import { AccountForm } from "@/components/students/account-form";
import { useDictionary } from "@/components/i18n-provider";
import { updateUser } from "@/lib/actions";

interface EditUserFormProps {
  guid: string;
  defaultValues: {
    firstName: string;
    lastName: string;
    email: string;
    status: "Active" | "Inactive";
  };
  onSuccess: () => void;
}

export function EditUserForm({
  guid,
  defaultValues,
  onSuccess,
}: EditUserFormProps) {
  const { common, students: t } = useDictionary();

  return (
    <AccountForm
      idPrefix="edit-student"
      title={t.editTitle}
      submitLabel={common.saveChanges}
      submittingLabel={common.saving}
      defaultValues={defaultValues}
      onSubmit={async ({ firstName, lastName, email, status }) => {
        const result = await updateUser(guid, {
          firstName,
          lastName,
          email,
          status,
        });
        if ("error" in result) return result.error;
        onSuccess();
        return null;
      }}
    />
  );
}
