"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { AccountForm } from "@/components/students/account-form";
import {
  InviteDialog,
  toInvitee,
  type Invitee,
} from "@/components/invite-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { createTeacher } from "@/lib/actions";
import type { OrganizationOption } from "@/lib/organizations";

/**
 * Admin only: creates a teacher in the picked org, then opens the invite dialog
 * unless "Send an invite email" was unticked.
 */
export function CreateTeacherDialog({
  organizations,
}: {
  organizations: OrganizationOption[];
}) {
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<Invitee | null>(null);
  const { students, admin: t } = useDictionary();

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button size="sm" variant="admin" />}>
          {t.createTeacher}
        </DialogTrigger>
        <DialogContent>
          <AccountForm
            idPrefix="teacher-new"
            title={t.createTeacher}
            submitLabel={t.createTeacher}
            submittingLabel={students.creating}
            organizations={organizations}
            inviteCheckbox
            defaultValues={{ organizationGuid: organizations[0]?.guid }}
            onSubmit={async ({ organizationGuid, sendInvite, ...account }) => {
              const result = await createTeacher({
                ...account,
                organizationGuid,
              });
              if ("error" in result) return result.error;
              if (sendInvite) setCreated(toInvitee(result.guid, account));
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
