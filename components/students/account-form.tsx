"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import type { OrganizationOption } from "@/lib/organizations";

export interface AccountFields {
  firstName: string;
  lastName: string;
  email: string;
  status: "Active" | "Inactive";
  organizationGuid: string;
}

export const selectClassName =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

export const optionClassName = "bg-popover text-popover-foreground";

interface AccountFormProps {
  /** Keeps input ids unique when several forms can be on one page. */
  idPrefix: string;
  title: string;
  submitLabel: string;
  submittingLabel: string;
  defaultValues: Partial<AccountFields>;
  /** Shows an organization picker (teachers, managed by the Admin). */
  organizations?: OrganizationOption[];
  /** Returns an error to show, or null on success. */
  onSubmit: (data: AccountFields) => Promise<string | null>;
}

/** Name, email and status of a student or teacher account, in a dialog. */
export function AccountForm({
  idPrefix,
  title,
  submitLabel,
  submittingLabel,
  defaultValues,
  organizations,
  onSubmit,
}: AccountFormProps) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.students;
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccountFields>({ defaultValues: { status: "Active", ...defaultValues } });

  async function submit(data: AccountFields) {
    setFormError(null);
    setFormError(await onSubmit(data));
  }

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(submit)}>
        <div className="flex flex-col gap-2">
          <Label htmlFor={id("first-name")}>{t.firstName}</Label>
          <Input
            id={id("first-name")}
            placeholder={t.firstNamePlaceholder}
            aria-invalid={!!errors.firstName}
            {...register("firstName", { required: t.firstNameRequired })}
          />
          {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={id("last-name")}>{t.lastName}</Label>
          <Input
            id={id("last-name")}
            placeholder={t.lastNamePlaceholder}
            aria-invalid={!!errors.lastName}
            {...register("lastName", { required: t.lastNameRequired })}
          />
          {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={id("email")}>{common.email}</Label>
          <Input
            id={id("email")}
            type="email"
            placeholder={t.emailPlaceholder}
            aria-invalid={!!errors.email}
            {...register("email", {
              required: t.emailRequired,
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t.emailInvalid },
            })}
          />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={id("status")}>{t.status}</Label>
          <select id={id("status")} className={selectClassName} {...register("status", { required: true })}>
            <option value="Active" className={optionClassName}>
              {t.statuses.Active}
            </option>
            <option value="Inactive" className={optionClassName}>
              {t.statuses.Inactive}
            </option>
          </select>
        </div>

        {organizations && (
          <div className="flex flex-col gap-2">
            <Label htmlFor={id("organization")}>{dictionary.admin.organization}</Label>
            <select
              id={id("organization")}
              className={selectClassName}
              {...register("organizationGuid", { required: true })}
            >
              {organizations.map((org) => (
                <option key={org.guid} value={org.guid} className={optionClassName}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {formError && <p className="text-sm text-destructive">{formError}</p>}

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>{common.cancel}</DialogClose>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? submittingLabel : submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
