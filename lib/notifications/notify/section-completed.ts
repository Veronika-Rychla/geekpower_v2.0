import "server-only";

import { and, eq, notExists } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/app/database";
import { lessons, sublessonProgress, sublessons, users } from "@/lib/db/schema";
import { fullName } from "@/lib/db/queries";
import { fill } from "@/lib/i18n";
import { deliver } from "../deliver";

/**
 * Tells the org's teachers that a student finished a section. If that finished the whole
 * lesson, teachers who want to hear about lessons get only that notification.
 * Does nothing for a teacher going through a lesson.
 */
export async function notifySectionCompleted(
  userGuid: string,
  sublessonGuid: string,
) {
  // Aliased: progress.sublessons and content.sublessons share a name.
  const other = alias(sublessons, "other");
  const done = alias(sublessonProgress, "done");
  const [row] = await db
    .select({
      organizationGuid: users.organizationGuid,
      firstName: users.firstName,
      lastName: users.lastName,
      section: sublessons.title,
      lesson: lessons.title,
      lessonDone: notExists(
        db
          .select()
          .from(other)
          .where(
            and(
              eq(other.lessonGuid, lessons.guid),
              eq(other.isDraft, false),
              notExists(
                db
                  .select()
                  .from(done)
                  .where(
                    and(
                      eq(done.userGuid, users.guid),
                      eq(done.sublessonGuid, other.guid),
                    ),
                  ),
              ),
            ),
          ),
      ).mapWith(Boolean),
    })
    .from(users)
    .innerJoin(sublessons, eq(sublessons.guid, sublessonGuid))
    .innerJoin(
      lessons,
      and(
        eq(lessons.guid, sublessons.lessonGuid),
        eq(lessons.organizationGuid, users.organizationGuid),
      ),
    )
    .where(and(eq(users.guid, userGuid), eq(users.role, "User")));
  if (!row) return;

  const org = row.organizationGuid;
  const values = {
    student: fullName(row),
    lesson: row.lesson,
    section: row.section,
  };
  const url = `/students/${userGuid}`;

  const toldAboutLesson = row.lessonDone
    ? await deliver("lesson_completed", org, (t) => ({
        title: t.lesson_completed.title,
        body: fill(t.lesson_completed.body, values),
        url,
      }))
    : [];
  await deliver(
    "sublesson_completed",
    org,
    (t) => ({
      title: t.sublesson_completed.title,
      body: fill(t.sublesson_completed.body, values),
      url,
    }),
    toldAboutLesson,
  );
}
