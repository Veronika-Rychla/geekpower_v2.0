import type { ComponentProps, ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import type { Locale } from "@/lib/i18n";
import type { EmailText } from "@/lib/types";
import { DialogActions } from "./dialog-actions";
import { EmailFields } from "./email-fields";
import { isSameText } from "./lib";
import type { useEmailDialog } from "./use-email-dialog";

type ActionProps = ComponentProps<typeof DialogActions>;

interface EmailDialogProps<Draft extends { text: EmailText }> {
  /** From `useEmailDialog`. */
  email: ReturnType<typeof useEmailDialog<Draft>>;
  /** A `DialogTrigger`; leave out for a dialog that opens by itself. */
  trigger?: ReactNode;
  title: string;
  description: ReactNode;
  /** The language the email goes out in. */
  locale: Locale;
  messageNote?: string;
  /** What the app adds between the message and the signature, once loaded. */
  automaticPart: ComponentProps<typeof EmailFields>["automaticPart"] | null;
  labels: ActionProps["labels"];
  sendVariant?: ActionProps["sendVariant"];
  /** False keeps a click outside from closing the dialog. */
  dismissOnOutsideClick?: boolean;
}

/** An email to read, and possibly rewrite, before sending it. */
export function EmailDialog<Draft extends { text: EmailText }>({
  email,
  trigger,
  title,
  description,
  labels,
  sendVariant,
  dismissOnOutsideClick = true,
  automaticPart,
  ...fields
}: EmailDialogProps<Draft>) {
  const t = useDictionary().emailDialog;
  const { draft, text, error, isLoading, isSending } = email;

  const edited =
    draft !== null && text !== null && !isSameText(text, draft.text);
  const complete = !!text?.subject.trim() && !!text.message.trim();

  return (
    <Dialog
      open={email.open}
      onOpenChange={email.handleOpenChange}
      disablePointerDismissal={!dismissOnOutsideClick}
    >
      {trigger}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="break-words">
            {description}
          </DialogDescription>
        </DialogHeader>

        {text ? (
          <EmailFields
            {...fields}
            automaticPart={automaticPart ?? undefined}
            text={text}
            onChange={email.patchText}
            disabled={isSending}
          />
        ) : (
          isLoading && (
            <p role="status" className="text-muted-foreground">
              {t.loading}
            </p>
          )
        )}

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        <DialogActions
          labels={labels}
          sendVariant={sendVariant}
          onReset={edited ? email.resetText : null}
          isSending={isSending}
          sendDisabled={isSending || isLoading || !complete}
          onSend={() => text && email.send(text)}
        />
      </DialogContent>
    </Dialog>
  );
}
