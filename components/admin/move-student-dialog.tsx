"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  optionClassName,
  selectClassName,
} from "@/components/students/account-form";
import { useDictionary } from "@/components/i18n-provider";
import { moveUserToOrganization } from "@/lib/actions";
import type { OrganizationOption } from "@/lib/organizations";

/**
 * Admin only: moves a student to another org, deleting their progress in this one.
 * Afterwards the student belongs to another org, so this page goes back to the list.
 */
export function MoveStudentDialog({
  studentGuid,
  currentOrganizationGuid,
  organizations,
}: {
  studentGuid: string;
  currentOrganizationGuid: string;
  organizations: OrganizationOption[];
}) {
  const router = useRouter();
  const { common, admin: t } = useDictionary();
  const targets = organizations.filter(
    (org) => org.guid !== currentOrganizationGuid,
  );
  const [target, setTarget] = useState(targets[0]?.guid ?? "");
  const [isPending, startTransition] = useTransition();

  if (targets.length === 0) {
    return null;
  }

  function move() {
    startTransition(async () => {
      await moveUserToOrganization(studentGuid, target);
      router.push("/students");
    });
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <ArrowRightLeft className="size-3.5" />
        {t.moveStudent}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.moveStudent}</DialogTitle>
          <DialogDescription>{t.moveStudentDescription}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="move-student-organization">{t.organization}</Label>
          <select
            id="move-student-organization"
            className={selectClassName}
            value={target}
            onChange={(event) => setTarget(event.target.value)}
          >
            {targets.map((org) => (
              <option
                key={org.guid}
                value={org.guid}
                className={optionClassName}
              >
                {org.name}
              </option>
            ))}
          </select>
        </div>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button
            variant="destructive"
            disabled={isPending || !target}
            onClick={move}
          >
            {isPending ? t.moving : t.move}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
