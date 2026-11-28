"use client";

import { useRouter } from "next/navigation";

import { AccountForm } from "@/components/students/account-form";
import { useDictionary } from "@/components/i18n-provider";
import { createStudent } from "@/lib/actions";

export function CreateStudentForm() {
  const router = useRouter();
  const t = useDictionary().students;

  return (
    <AccountForm
      idPrefix="create-student"
      title={t.create}
      submitLabel={t.create}
      submittingLabel={t.creating}
      defaultValues={{}}
      onSubmit={async ({ firstName, lastName, email, status }) => {
        const result = await createStudent({
          firstName,
          lastName,
          email,
          status,
        });
        if ("error" in result) return result.error;
        router.push(`/students/${result.guid}`);
        return null;
      }}
    />
  );
}
