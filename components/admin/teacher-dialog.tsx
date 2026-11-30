"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { AccountForm } from "@/components/students/account-form";
import {
  InviteDialog,
  toInvitee,
  type Invitee,
} from "@/components/invite-dialog";
import { useDictionary } from "@/components/i18n-provider";
import {
  createTeacher,
  moveUserToOrganization,
  updateTeacher,
} from "@/lib/actions";
import type { OrganizationOption, TeacherSummary } from "@/lib/organizations";

/**
 * Creates a teacher (then offers to send the invite), or edits `teacher` when given.
 * Picking another org on edit moves them there; their content stays with the old org.
 */
export function TeacherDialog({
  teacher,
  organizations,
}: {
  teacher?: TeacherSummary;
  organizations: OrganizationOption[];
}) {
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<Invitee | null>(null);
  const { common, students, admin: t } = useDictionary();

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button size="sm" variant={teacher ? "outline" : "default"} />
          }
        >
          {teacher ? (
            <>
              <Pencil className="size-3.5" />
              {common.edit}
            </>
          ) : (
            t.createTeacher
          )}
        </DialogTrigger>
        <DialogContent>
          <AccountForm
            idPrefix={`teacher-${teacher?.guid ?? "new"}`}
            title={teacher ? t.editTeacher : t.createTeacher}
            submitLabel={teacher ? common.saveChanges : t.createTeacher}
            submittingLabel={teacher ? common.saving : students.creating}
            organizations={organizations}
            defaultValues={
              teacher
                ? {
                    firstName: teacher.firstName,
                    lastName: teacher.lastName,
                    email: teacher.email,
                    status: teacher.status,
                    organizationGuid: teacher.organizationGuid,
                  }
                : { organizationGuid: organizations[0]?.guid }
            }
            onSubmit={async ({ organizationGuid, ...account }) => {
              if (!teacher) {
                const result = await createTeacher({
                  ...account,
                  organizationGuid,
                });
                if ("error" in result) return result.error;
                setCreated(toInvitee(result.guid, account));
              } else {
                const result = await updateTeacher(teacher.guid, account);
                if ("error" in result) return result.error;
                if (organizationGuid !== teacher.organizationGuid) {
                  await moveUserToOrganization(teacher.guid, organizationGuid);
                }
              }
              setOpen(false);
              return null;
            }}
          />
        </DialogContent>
      </Dialog>
      {created && (
        <InviteDialog key={created.guid} invitee={created} autoOpen />
      )}
    </>
  );
}
