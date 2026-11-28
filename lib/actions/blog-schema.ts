import { z } from "zod";
import { fill } from "@/lib/i18n";
import { BLOG_POST_TYPES, type BlogPostType } from "@/lib/types";
import { ANNOUNCEMENT_TITLE_MAX_LENGTH } from "@/lib/actions/constants";
import type { ErrorMessages } from "@/lib/actions/input";

export function blogPostSchema(e: ErrorMessages) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, e.titleRequired)
      .max(
        ANNOUNCEMENT_TITLE_MAX_LENGTH,
        fill(e.titleTooLong, { max: ANNOUNCEMENT_TITLE_MAX_LENGTH }),
      ),
    summary: z
      .string()
      .trim()
      .min(1, e.summaryRequired)
      .max(1_000, fill(e.summaryTooLong, { max: 1_000 })),
    message: z.string().trim().min(1, e.messageRequired).max(100_000),
    type: z
      .array(z.enum(BLOG_POST_TYPES))
      .min(1, e.typeRequired)
      .transform((types) => [...new Set(types)]),
    isDraft: z.boolean(),
  });
}

export type BlogPostInput = {
  title: string;
  summary: string;
  message: string;
  type: BlogPostType[];
  isDraft: boolean;
};
