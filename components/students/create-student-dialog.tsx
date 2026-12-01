"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreateStudentForm } from "@/components/students/create-student-form";
import { InviteDialog, type Invitee } from "@/components/invite-dialog";
import { useDictionary } from "@/components/i18n-provider";

/**
 * Creates a student, then opens the student's page: after the invite dialog when
 * "Send an invite email" stayed ticked, else straight away and nothing is emailed.
 */
export function CreateStudentDialog() {
  const t = useDictionary().students;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<Invitee | null>(null);

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button size="sm" />}>{t.create}</DialogTrigger>
        <DialogContent>
          <CreateStudentForm
            onCreated={(invitee, sendInvite) => {
              setOpen(false);
              if (sendInvite) {
                setCreated(invitee);
              } else {
                router.push(`/students/${invitee.guid}`);
              }
            }}
          />
        </DialogContent>
      </Dialog>
      {created && (
        <InviteDialog
          key={created.guid}
          invitee={created}
          autoOpen
          onClose={() => router.push(`/students/${created.guid}`)}
        />
      )}
    </>
  );
}
