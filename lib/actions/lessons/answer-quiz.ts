"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { db } from "@/app/database";
import { interactions } from "@/lib/db/schema";
import { requireUser } from "@/lib/guards";
import { getAccessibleSublesson } from "@/lib/lessons";
import { getLessonQuizzes } from "@/lib/mdx/lesson-mdx";
import { gradeQuiz } from "@/lib/quizzes";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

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

  await db
    .insert(interactions)
    .values({
      userGuid: user.guid,
      sublessonGuid: sublesson.guid,
      interactionId: quiz.id,
      type: quiz.kind,
      response: graded.response,
    })
    .onConflictDoUpdate({
      target: [
        interactions.userGuid,
        interactions.sublessonGuid,
        interactions.interactionId,
      ],
      set: {
        response: sql`excluded.response`,
        type: sql`excluded.type`,
        completedAt: sql`now()`,
      },
    });

  revalidatePath(`/lessons/${sublesson.lessonSlug}/${sublesson.slug}`);
  return { correct: graded.correct };
}
