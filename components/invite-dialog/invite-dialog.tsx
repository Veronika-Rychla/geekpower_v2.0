"use client";

import { Check, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { EmailDialog, useEmailDialog } from "@/components/email-dialog";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { getInviteEmailDraft, sendInvite } from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type { InviteEmailDraft } from "@/lib/types";
import type { Invitee } from "./types";
import { SenderNote } from "./sender-note";

interface InviteDialogProps {
  invitee: Invitee;
  /** Right after creating the account: opens by itself, without a button. */
  autoOpen?: boolean;
  onClose?: () => void;
  /** "admin" where only the Admin can invite (a teacher). */
  triggerVariant?: "outline" | "admin";
}

/** Invites a teacher or student by email, with the text to rewrite first. */
export function InviteDialog({
  invitee,
  autoOpen = false,
  onClose,
  triggerVariant = "outline",
}: InviteDialogProps) {
  const t = useDictionary().invite;
  const locale = useLocale();
  const email = useEmailDialog<InviteEmailDraft>({
    load: () => getInviteEmailDraft(invitee.guid),
    send: (text) => sendInvite(invitee.guid, text),
    sendFailed: t.sendFailed,
    defaultOpen: autoOpen,
    onClose,
  });
  const { draft } = email;

  return (
    <EmailDialog
      email={email}
      trigger={
        !autoOpen && (
          <DialogTrigger render={<Button size="sm" variant={triggerVariant} />}>
            {email.sent ? (
              <Check className="size-3.5" />
            ) : (
              <Mail className="size-3.5" />
            )}
            {email.sent ? t.sent : t.trigger}
          </DialogTrigger>
        )
      }
      title={fill(t.title, { name: invitee.name })}
      description={
        <>
          {fill(t.intro, { email: invitee.email })}
          {draft && <SenderNote draft={draft} />}
        </>
      }
      locale={locale}
      automaticPart={
        draft && {
          label: t.automatic,
          content: (
            <>
              <p className="break-all text-primary underline underline-offset-4">
                {draft.linkPreview}
              </p>
              <p>{draft.expires}</p>
            </>
          ),
        }
      }
      labels={{ cancel: t.later, send: t.send, sending: t.sending }}
      // A stray click would lose the edits and skip the invite
      dismissOnOutsideClick={!autoOpen}
    />
  );
}
