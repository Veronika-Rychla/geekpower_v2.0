import { revalidatePath } from "next/cache";
import { PG_UNIQUE_VIOLATION, pgErrorCode } from "@/lib/db";

export type ContentResult = { error: string } | { success: true; href: string };

/** The course pages, lesson pages and student pages all show lesson content. */
export function revalidateLessonContent() {
  revalidatePath("/courses", "layout");
  revalidatePath("/lessons", "layout");
  revalidatePath("/students", "layout");
}

/** Postgres unique_violation, raised here by a slug that's already taken. */
export function isUniqueViolation(error: unknown): boolean {
  return pgErrorCode(error) === PG_UNIQUE_VIOLATION;
}
