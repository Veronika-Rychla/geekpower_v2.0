"use server";

import { z } from "zod";
import { requireUser } from "@/lib/guards";
import { getExtraSectionBody } from "@/lib/extras";
import { getLessonQuizzes } from "@/lib/mdx/lesson-mdx";
import { gradeQuiz } from "@/lib/quizzes";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

/**
 * Grades a quiz answer in an Extra section, on the server so the correct answer
 * never reaches the browser. Nothing is saved.
 */
export async function checkExtraQuiz(
  sectionGuidInput: string,
  quizIdInput: string,
  answer: unknown,
): Promise<{ correct: boolean }> {
  const user = await requireUser();
  const sectionGuid = parseOrThrow(guidSchema, sectionGuidInput);
  const quizId = parseOrThrow(z.string().max(64), quizIdInput);

  const body = await getExtraSectionBody(user, sectionGuid);
  const quiz =
    body === null
      ? undefined
      : (await getLessonQuizzes(body)).find((q) => q.id === quizId);
  if (!quiz) {
    throw new Error("Not found");
  }

  const graded = gradeQuiz(quiz, answer);
  if (!graded) {
    throw new Error("Invalid input");
  }

  return { correct: graded.correct };
}
