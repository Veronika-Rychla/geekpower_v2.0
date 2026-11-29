import "server-only";

import { sql } from "@/app/database";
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
  const [row] = await sql`
    SELECT u.organization_guid, u.first_name, u.last_name, s.title AS section, l.title AS lesson,
      NOT EXISTS (
        SELECT 1 FROM content.sublessons other
        WHERE other.lesson_guid = l.guid AND NOT other.is_draft AND NOT EXISTS (
          SELECT 1 FROM progress.sublessons p
          WHERE p.user_guid = u.guid AND p.sublesson_guid = other.guid
        )
      ) AS lesson_done
    FROM users u, content.sublessons s
    JOIN content.lessons l ON l.guid = s.lesson_guid
    WHERE u.guid = ${userGuid} AND u.role = 'User'
      AND s.guid = ${sublessonGuid} AND l.organization_guid = u.organization_guid
  `;
  if (!row) return;

  const org = row.organization_guid as string;
  const values = {
    student: `${row.first_name} ${row.last_name}`.trim(),
    lesson: row.lesson as string,
    section: row.section as string,
  };
  const url = `/students/${userGuid}`;

  const toldAboutLesson = row.lesson_done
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
