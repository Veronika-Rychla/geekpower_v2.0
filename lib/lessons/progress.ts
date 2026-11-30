import "server-only";

import { sql } from "@/app/database";
import { toIsoOrNull } from "@/lib/dates";

/** Courses unlocked for this user, by course guid, with when. */
export async function getUnlockedCourses(
  userGuid: string,
): Promise<Map<string, string | null>> {
  const rows =
    await sql`SELECT course_guid, unlocked_at FROM progress.courses WHERE user_guid = ${userGuid}`;
  return new Map(
    rows.map((row) => [
      row.course_guid as string,
      toIsoOrNull(row.unlocked_at),
    ]),
  );
}

/** Lessons unlocked for this user, by lesson guid, with when. They count only in an unlocked course. */
export async function getUnlockedLessons(
  userGuid: string,
): Promise<Map<string, string | null>> {
  const rows =
    await sql`SELECT lesson_guid, unlocked_at FROM progress.lessons WHERE user_guid = ${userGuid}`;
  return new Map(
    rows.map((row) => [
      row.lesson_guid as string,
      toIsoOrNull(row.unlocked_at),
    ]),
  );
}

/** Completed sections of this user, by sublesson guid. */
export async function getSublessonCompletion(
  userGuid: string,
): Promise<Map<string, string | null>> {
  const rows =
    await sql`SELECT sublesson_guid, completed_at FROM progress.sublessons WHERE user_guid = ${userGuid}`;
  return new Map(
    rows.map((row) => [
      row.sublesson_guid as string,
      toIsoOrNull(row.completed_at),
    ]),
  );
}

/** This user's saved responses for every interactive block in a section, keyed by interaction id. */
export async function getInteractions(
  userGuid: string,
  sublessonGuid: string,
): Promise<Record<string, { type: string; response: unknown }>> {
  const rows = await sql`
    SELECT interaction_id, type, response
    FROM progress.interactions
    WHERE user_guid = ${userGuid} AND sublesson_guid = ${sublessonGuid}
  `;
  return Object.fromEntries(
    rows.map((row) => [
      row.interaction_id as string,
      { type: row.type as string, response: row.response },
    ]),
  );
}
