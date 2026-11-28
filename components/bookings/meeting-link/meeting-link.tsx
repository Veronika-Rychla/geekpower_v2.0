"use client";

import { LinkForm } from "./link-form";
import { LinkView } from "./link-view";
import { useMeetingLink } from "./use-meeting-link";

interface MeetingLinkProps {
  url: string | null;
}

/** The permanent call link sent in booking confirmations, with copy and edit controls. */
export function MeetingLink({ url }: MeetingLinkProps) {
  const link = useMeetingLink(url);

  return (
    <div className="flex flex-col gap-1.5">
      {link.value === null ? (
        <LinkView
          url={url}
          copied={link.copied}
          onCopy={link.copy}
          onEdit={link.edit}
        />
      ) : (
        <LinkForm
          value={link.value}
          disabled={link.isPending}
          onChange={link.setValue}
          onCancel={link.cancel}
          onSubmit={link.save}
        />
      )}
      {link.error && (
        <p role="alert" className="text-xs text-destructive">
          {link.error}
        </p>
      )}
    </div>
  );
}
