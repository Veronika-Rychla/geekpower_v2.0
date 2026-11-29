import { revalidatePath } from "next/cache";

export type ContentResult = { error: string } | { success: true; href: string };

/** The course pages, lesson pages and student pages all show lesson content. */
export function revalidateLessonContent() {
  revalidatePath("/courses", "layout");
  revalidatePath("/lessons", "layout");
  revalidatePath("/students", "layout");
}

/** Postgres unique_violation, raised here by a slug that's already taken. */
export function isUniqueViolation(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "23505";
}
