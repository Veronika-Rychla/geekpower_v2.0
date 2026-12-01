"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { NameEmailFields } from "./name-email-fields";
import { StatusOrganizationFields } from "./status-organization-fields";
import type { AccountFields, AccountFormProps } from "./types";

/** Name, email and status of a student or teacher account, in a dialog. */
export function AccountForm({
  idPrefix,
  title,
  submitLabel,
  submittingLabel,
  defaultValues,
  organizations,
  inviteCheckbox,
  lockedHint,
  onSubmit,
}: AccountFormProps) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccountFields>({
    defaultValues: { status: "Active", sendInvite: true, ...defaultValues },
  });

  async function submit(data: AccountFields) {
    setFormError(null);
    try {
      setFormError(await onSubmit(data));
    } catch (cause) {
      console.error(cause);
      setFormError(dictionary.errors.unexpected);
    }
  }

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(submit)}>
        <NameEmailFields id={id} register={register} errors={errors} />

        <StatusOrganizationFields
          id={id}
          register={register}
          organizations={organizations}
          lockedHint={lockedHint}
        />

        {inviteCheckbox && (
          <label className="flex items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              {...register("sendInvite")}
            />
            {dictionary.students.sendInvite}
          </label>
        )}

        {formError && <p className="text-sm text-destructive">{formError}</p>}

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? submittingLabel : submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
