import "server-only";

import { dictionaryFor, type Dictionary } from "@/lib/dictionary";
import { defaultLocale, hasLocale, type Locale } from "@/lib/i18n";
import type { NotificationEvent } from "./events";
import { getRecipients } from "./recipients";
import { getVapidKeys, sendPush, type PushMessage } from "./send";

/** A push message holds about 4 KB, and a phone shows only a few lines anyway. */
const MAX_BODY_LENGTH = 180;

const clip = (text: string) =>
  text.length > MAX_BODY_LENGTH
    ? `${text.slice(0, MAX_BODY_LENGTH - 1)}…`
    : text;

/**
 * Sends an event to everyone who should get it (see getRecipients), each in their own
 * language, except `skipUsers`. Returns the users it went to. Never throws: a failed
 * notification mustn't break what caused it. Call it from `after()`.
 */
export async function deliver(
  event: NotificationEvent,
  targetGuid: string | null,
  write: (
    t: Dictionary["notifications"]["push"],
    locale: Locale,
  ) => PushMessage,
  skipUsers: string[] = [],
): Promise<string[]> {
  try {
    const keys = getVapidKeys();
    if (!keys) return [];

    const recipients = (await getRecipients(event, targetGuid)).filter(
      (recipient) => !skipUsers.includes(recipient.userGuid),
    );
    await Promise.all(
      recipients.map((recipient) => {
        const locale = hasLocale(recipient.locale)
          ? recipient.locale
          : defaultLocale;
        const message = write(dictionaryFor(locale).notifications.push, locale);
        return sendPush(
          recipient,
          { ...message, body: clip(message.body) },
          keys,
        );
      }),
    );
    return recipients.map((recipient) => recipient.userGuid);
  } catch (error) {
    console.error(`[notifications] ${event} failed`, error);
    return [];
  }
}
