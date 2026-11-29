"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireUser } from "@/lib/guards";
import { getAccessibleSublesson, getInteractions } from "@/lib/lessons";
import { getLessonQuizzes } from "@/lib/mdx/lesson-mdx";
import { notifySectionCompleted } from "@/lib/notifications";
import { gradeQuiz, isResponseCorrect } from "@/lib/quizzes";
import { guidSchema, errorMessages, parseOrThrow } from "@/lib/actions/input";
import { getNextSublessonHref } from "@/lib/actions/lessons/next-sublesson";

export async function completeSublesson(sublessonGuidInput: string) {
  const user = await requireUser();
  const sublessonGuid = parseOrThrow(guidSchema, sublessonGuidInput);

  const sublesson = await getAccessibleSublesson(user, sublessonGuid);
  if (!sublesson) {
    throw new Error("Not found");
  }

  const quizzes = await getLessonQuizzes(sublesson.body);
  if (quizzes.length > 0) {
    const interactions = await getInteractions(user.guid, sublesson.guid);
    if (
      !quizzes.every((quiz) =>
        isResponseCorrect(interactions[quiz.id]?.response),
      )
    ) {
      throw new Error((await errorMessages()).quizzesFirst);
    }
  }

  // `previous` sees the table as it was before this statement.
  const [saved] = await sql`
    WITH previous AS (
      SELECT 1 FROM progress.sublessons
      WHERE user_guid = ${user.guid} AND sublesson_guid = ${sublesson.guid}
    )
    INSERT INTO progress.sublessons (user_guid, sublesson_guid, completed_at)
    VALUES (${user.guid}, ${sublesson.guid}, now())
    ON CONFLICT (user_guid, sublesson_guid)
    DO UPDATE SET completed_at = now()
    RETURNING NOT EXISTS (SELECT 1 FROM previous) AS first_time
  `;
  // Finishing a section again isn't news. Runs even though redirect() throws below.
  if (saved.first_time) {
    after(() => notifySectionCompleted(user.guid, sublesson.guid));
  }

  revalidatePath(`/lessons/${sublesson.lessonSlug}`, "layout");
  revalidatePath("/courses", "layout");

  // Move on to the next section or lesson, or back to the course after its last one.
  const nextHref = await getNextSublessonHref(user, sublesson.guid);
  if (nextHref) {
    redirect(nextHref);
  }
}

/** Grades a quiz answer on the server (the correct answer never reaches the browser) and saves it. */
export async function answerQuiz(
  sublessonGuidInput: string,
  quizIdInput: string,
  answer: unknown,
): Promise<{ correct: boolean }> {
  const user = await requireUser();
  const sublessonGuid = parseOrThrow(guidSchema, sublessonGuidInput);
  const quizId = parseOrThrow(z.string().max(64), quizIdInput);

  const sublesson = await getAccessibleSublesson(user, sublessonGuid);
  const quiz =
    sublesson &&
    (await getLessonQuizzes(sublesson.body)).find((q) => q.id === quizId);
  if (!sublesson || !quiz) {
    throw new Error("Not found");
  }

  const graded = gradeQuiz(quiz, answer);
  if (!graded) {
    throw new Error("Invalid input");
  }

  await sql`
    INSERT INTO progress.interactions (user_guid, sublesson_guid, interaction_id, type, response, completed_at)
    VALUES (${user.guid}, ${sublesson.guid}, ${quiz.id}, ${quiz.kind}, ${JSON.stringify(graded.response)}::jsonb, now())
    ON CONFLICT (user_guid, sublesson_guid, interaction_id)
    DO UPDATE SET response = EXCLUDED.response, type = EXCLUDED.type, completed_at = now()
  `;

  revalidatePath(`/lessons/${sublesson.lessonSlug}/${sublesson.slug}`);
  return { correct: graded.correct };
}
