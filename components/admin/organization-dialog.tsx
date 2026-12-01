"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { createOrganization, renameOrganization } from "@/lib/actions";

/** Creates an org, or renames `organization` when given. */
export function OrganizationDialog({
  organization,
}: {
  organization?: { guid: string; name: string };
}) {
  const [open, setOpen] = useState(false);
  const { common, admin: t, errors: e } = useDictionary();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ name: string }>({
    defaultValues: { name: organization?.name ?? "" },
  });

  async function onSubmit(data: { name: string }) {
    setFormError(null);
    const result = await (
      organization
        ? renameOrganization(organization.guid, data)
        : createOrganization(data)
    ).catch((cause: unknown) => {
      console.error(cause);
      return { error: e.unexpected };
    });
    if ("error" in result) {
      setFormError(result.error);
      return;
    }
    setOpen(false);
    if (!organization) reset();
  }

  const id = `organization-name-${organization?.guid ?? "new"}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" variant="admin" />}>
        {organization ? (
          <>
            <Pencil className="size-3.5" />
            {t.rename}
          </>
        ) : (
          t.createOrganization
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {organization ? t.renameOrganization : t.createOrganization}
          </DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-2">
            <Label htmlFor={id}>{t.organizationName}</Label>
            <Input
              id={id}
              aria-invalid={!!errors.name}
              {...register("name", { required: t.organizationNameRequired })}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {formError && <p className="text-sm text-destructive">{formError}</p>}

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              {common.cancel}
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? common.saving : common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
