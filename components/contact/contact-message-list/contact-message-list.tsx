"use client";

import type { ContactMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useDictionary } from "@/components/i18n-provider";
import { ContactMessageRow } from "./contact-message-row";

interface ContactMessageListProps {
  messages: ContactMessage[];
  /** Shows a delete button on each message (admins only). */
  canDelete?: boolean;
  emptyText?: string;
  /** Clamps long names/messages with the full text in a tooltip; false shows them in full. */
  clamp?: boolean;
  /** Overrides the list's fixed height, e.g. inside a dialog. */
  className?: string;
}

export function ContactMessageList({
  messages,
  canDelete = false,
  emptyText,
  clamp = true,
  className,
}: ContactMessageListProps) {
  const t = useDictionary().contact;

  if (messages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{emptyText ?? t.empty}</p>
    );
  }

  return (
    <ul
      className={cn(
        "-mr-2 flex h-112 flex-col divide-y divide-foreground/10 overflow-y-auto pr-2",
        className,
      )}
    >
      {messages.map((contact) => (
        <ContactMessageRow
          key={contact.guid}
          contact={contact}
          canDelete={canDelete}
          clamp={clamp}
        />
      ))}
    </ul>
  );
}
