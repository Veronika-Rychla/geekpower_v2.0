"use client";

import { useState } from "react";
import { Lock, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { AccountForm } from "@/components/students/account-form";
import { ConfirmMoveDialog } from "@/components/admin/confirm-move-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { updateTeacher } from "@/lib/actions";
import type { AccountInput } from "@/lib/actions/accounts/account-schema";
import type { OrganizationSummary, TeacherSummary } from "@/lib/organizations";
import { MoveTeacherConsequences } from "./move-teacher-consequences";

type TeacherChange = AccountInput & { organizationGuid: string };

/**
 * Admin only: edits a teacher. Picking another org asks to confirm the move first;
 * the edits and the move are then saved together. A protected teacher's status and
 * org are locked.
 */
export function EditTeacherDialog({
  teacher,
  organizations,
}: {
  teacher: TeacherSummary;
  organizations: OrganizationSummary[];
}) {
  const [open, setOpen] = useState(false);
  const [pendingMove, setPendingMove] = useState<TeacherChange | null>(null);
  const { common, admin: t } = useDictionary();
  const orgOf = (guid: string) => organizations.find((o) => o.guid === guid);

  async function save(change: TeacherChange) {
    const result = await updateTeacher(teacher.guid, change);
    if ("error" in result) return result.error;
    setPendingMove(null);
    setOpen(false);
    return null;
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button size="sm" variant="admin" />}>
          {teacher.isProtected ? (
            <Lock className="size-3.5" />
          ) : (
            <Pencil className="size-3.5" />
          )}
          {common.edit}
        </DialogTrigger>
        <DialogContent>
          <AccountForm
            idPrefix={`teacher-${teacher.guid}`}
            title={t.editTeacher}
            submitLabel={common.saveChanges}
            submittingLabel={common.saving}
            organizations={organizations}
            lockedHint={
              teacher.isProtected ? t.protectedTeacherHint : undefined
            }
            defaultValues={teacher}
            onSubmit={async (data) => {
              // Locked fields submit nothing: keep what the teacher has
              const change: TeacherChange = {
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                status: data.status ?? teacher.status,
                organizationGuid:
                  data.organizationGuid ?? teacher.organizationGuid,
              };
              if (change.organizationGuid === teacher.organizationGuid) {
                return save(change);
              }
              setPendingMove(change);
              return null;
            }}
          />
        </DialogContent>
      </Dialog>
      {pendingMove && (
        <ConfirmMoveDialog
          open
          onOpenChange={(next) => !next && setPendingMove(null)}
          name={`${teacher.firstName} ${teacher.lastName}`}
          from={teacher.organizationName}
          to={orgOf(pendingMove.organizationGuid)?.name ?? ""}
          consequences={
            <MoveTeacherConsequences
              from={orgOf(teacher.organizationGuid)}
              to={orgOf(pendingMove.organizationGuid)?.name ?? ""}
            />
          }
          onConfirm={() => save(pendingMove)}
        />
      )}
    </>
  );
}
