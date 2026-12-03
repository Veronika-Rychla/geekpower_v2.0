import "server-only";

import { eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import { dictionaryFor } from "@/lib/dictionary";
import { formatLongDate, formatTimeRange } from "@/lib/dates";
import { defaultLocale, fill, hasLocale, type Locale } from "@/lib/i18n";
import { LESSON_MINUTES } from "@/lib/types";

/** The email texts (`emails` in messages/*.json) in `locale`. */
export const textsFor = (locale: Locale) => dictionaryFor(locale).emails;

/** "Hi Eva,", a blank line, then the paragraphs. */
export function greeted(locale: Locale, name: string, ...body: string[]) {
  return [fill(textsFor(locale).common.greeting, { name }), ...body].join(
    "\n\n",
  );
}

/** `{date}` and `{time}` of a lesson starting at `startsAt`. */
export function lessonTime(startsAt: string, locale: Locale) {
  return {
    date: formatLongDate(startsAt, locale),
    time: formatTimeRange(startsAt, LESSON_MINUTES, locale),
  };
}

/** The language of the user with this address, else Czech (the inbox may not be a user). */
export async function localeOf(email: string): Promise<Locale> {
  const [row] = await db
    .select({ locale: users.locale })
    .from(users)
    .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
    .limit(1);
  return hasLocale(row?.locale) ? row.locale : defaultLocale;
}
