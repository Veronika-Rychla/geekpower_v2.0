"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { sublessonProgress } from "@/lib/db/schema";
import { requireUser } from "@/lib/guards";
import { getAccessibleSublesson, getInteractions } from "@/lib/lessons";
import { getLessonQuizzes } from "@/lib/mdx/lesson-mdx";
import { notifySectionCompleted } from "@/lib/notifications";
import { isResponseCorrect } from "@/lib/quizzes";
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

  // The check runs first in the transaction, so it sees whether it was finished before.
  const [previous] = await db.batch([
    db
      .select({ completedAt: sublessonProgress.completedAt })
      .from(sublessonProgress)
      .where(
        and(
          eq(sublessonProgress.userGuid, user.guid),
          eq(sublessonProgress.sublessonGuid, sublesson.guid),
        ),
      ),
    db
      .insert(sublessonProgress)
      .values({ userGuid: user.guid, sublessonGuid: sublesson.guid })
      .onConflictDoUpdate({
        target: [sublessonProgress.userGuid, sublessonProgress.sublessonGuid],
        set: { completedAt: sql`now()` },
      }),
  ]);
  // Finishing a section again isn't news. Runs even though redirect() throws below.
  if (previous.length === 0) {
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
