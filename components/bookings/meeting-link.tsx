"use client";

import { useId, useState, useTransition, type SubmitEvent } from "react";
import { Check, Copy, Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setMeetingUrl } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { MEETING_URL_MAX_LENGTH } from "@/lib/types";

interface MeetingLinkProps {
  url: string | null;
}

/** The permanent call link sent in booking confirmations, with copy and edit controls. */
export function MeetingLink({ url }: MeetingLinkProps) {
  const dictionary = useDictionary();
  const t = dictionary.bookings.meetingLink;
  const id = useId();
  // null while not editing
  const [value, setValue] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function edit() {
    setError(null);
    setValue(url ?? "");
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t.copyFailed);
    }
  }

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value === null) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await setMeetingUrl(value);
        if (result.success) {
          setValue(null);
        } else {
          setError(result.error);
        }
      } catch {
        setError(t.saveFailed);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      {value === null ? (
        <>
          <span className="text-sm font-medium">{t.title}</span>
          {url ? (
            <div className="flex items-center gap-1.5">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 text-sm break-all text-primary underline underline-offset-4"
              >
                {url}
              </a>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copied ? t.copied : t.copy}
                onClick={() => copy(url)}
              >
                {copied ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t.edit}
                onClick={edit}
              >
                <Pencil className="size-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-1.5">
              <p className="text-sm text-muted-foreground">{t.empty}</p>
              <Button size="sm" variant="outline" onClick={edit}>
                <Plus className="size-3.5" />
                {t.add}
              </Button>
            </div>
          )}
        </>
      ) : (
        <form onSubmit={save} className="flex flex-col gap-1.5">
          <Label htmlFor={id}>{t.title}</Label>
          <Input
            id={id}
            autoFocus
            inputMode="url"
            placeholder="https://meet.google.com/abc-defg-hij"
            maxLength={MEETING_URL_MAX_LENGTH}
            value={value}
            disabled={isPending}
            aria-describedby={`${id}-hint`}
            onChange={(event) => setValue(event.target.value)}
          />
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {t.hint}
          </p>
          <div className="flex justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => {
                setError(null);
                setValue(null);
              }}
            >
              {dictionary.common.cancel}
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? dictionary.common.saving : dictionary.common.save}
            </Button>
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
