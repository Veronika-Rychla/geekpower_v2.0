"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft } from "lucide-react";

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
import { ConfirmMoveDialog } from "@/components/admin/confirm-move-dialog";
import { OrganizationPicker } from "@/components/admin/organization-picker";
import { useDictionary } from "@/components/i18n-provider";
import { moveUserToOrganization } from "@/lib/actions";
import type { OrganizationOption } from "@/lib/organizations";

/**
 * Admin only: picks the org to move a student to, then asks to confirm, since their
 * progress in this org is deleted. Afterwards this page goes back to the list.
 */
export function MoveStudentDialog({
  studentGuid,
  studentName,
  currentOrganizationGuid,
  organizations,
}: {
  studentGuid: string;
  studentName: string;
  currentOrganizationGuid: string;
  organizations: OrganizationOption[];
}) {
  const router = useRouter();
  const { common, admin: t } = useDictionary();
  const current = organizations.find((o) => o.guid === currentOrganizationGuid);
  const targets = organizations.filter((o) => o !== current);
  const [target, setTarget] = useState(targets[0]?.guid ?? "");
  const [confirming, setConfirming] = useState(false);

  if (targets.length === 0) {
    return null;
  }

  async function move() {
    const result = await moveUserToOrganization(studentGuid, target);
    if ("error" in result) return result.error;
    router.push("/students");
    return null;
  }

  return (
    <>
      <Dialog>
        <DialogTrigger render={<Button variant="admin" size="sm" />}>
          <ArrowRightLeft className="size-3.5" />
          {t.moveStudent}
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.moveStudent}</DialogTitle>
          </DialogHeader>
          <OrganizationPicker
            id="move-student-organization"
            organizations={targets}
            value={target}
            onChange={setTarget}
          />
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              {common.cancel}
            </DialogClose>
            <Button disabled={!target} onClick={() => setConfirming(true)}>
              {t.move}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmMoveDialog
        open={confirming}
        onOpenChange={setConfirming}
        name={studentName}
        from={current?.name ?? ""}
        to={targets.find((o) => o.guid === target)?.name ?? ""}
        consequences={<p>{t.moveStudentDescription}</p>}
        onConfirm={move}
      />
    </>
  );
}
