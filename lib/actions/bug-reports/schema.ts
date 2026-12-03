import { z } from "zod";

import { isUploadedImageUrl } from "@/lib/cloudinary";
import { fill } from "@/lib/i18n";
import {
  BUG_DESCRIPTION_MAX_LENGTH,
  BUG_NOTE_MAX_LENGTH,
  BUG_REPORT_STATUSES,
  BUG_SCREENSHOTS_MAX_COUNT,
  BUG_TITLE_MAX_LENGTH,
} from "@/lib/types";
import type { ErrorMessages } from "@/lib/actions/input";

/** What the report form sends. The page URL and browser are cut to fit or dropped, never refused. */
export function bugReportSchema(t: ErrorMessages) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, t.titleRequired)
      .max(
        BUG_TITLE_MAX_LENGTH,
        fill(t.titleTooLong, { max: BUG_TITLE_MAX_LENGTH }),
      ),
    description: z
      .string()
      .trim()
      .min(1, t.descriptionRequired)
      .max(
        BUG_DESCRIPTION_MAX_LENGTH,
        fill(t.descriptionTooLong, { max: BUG_DESCRIPTION_MAX_LENGTH }),
      ),
    screenshots: z
      .array(
        z
          .string()
          .max(2000)
          .refine((url) => isUploadedImageUrl(url, "bug-reports")),
      )
      .max(
        BUG_SCREENSHOTS_MAX_COUNT,
        fill(t.screenshotsTooMany, { max: BUG_SCREENSHOTS_MAX_COUNT }),
      ),
    // Shown to the Admin as a link, so only http(s) is kept.
    pageUrl: z
      .string()
      .transform((url) =>
        /^https?:\/\//i.test(url) ? url.slice(0, 2000) : null,
      )
      .nullable(),
    userAgent: z
      .string()
      .transform((agent) => agent.slice(0, 500) || null)
      .nullable(),
  });
}

export type BugReportInput = z.input<ReturnType<typeof bugReportSchema>>;

export const bugStatusSchema = z.object({
  status: z.enum(BUG_REPORT_STATUSES),
  adminNote: z
    .string()
    .trim()
    .max(BUG_NOTE_MAX_LENGTH)
    .transform((note) => note || null),
});

export type BugStatusInput = z.input<typeof bugStatusSchema>;
