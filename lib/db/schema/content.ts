import { pgSchema } from "drizzle-orm/pg-core";

/** Lessons, extras and words: written by teachers, owned by an org. */
export const content = pgSchema("content");

/** What each student has unlocked, finished and answered. */
export const progress = pgSchema("progress");
