import { z } from "zod";

import { MEETING_URL_MAX_LENGTH } from "@/lib/types";

/**
 * The org's permanent call link, checked by `setMeetingUrl` and by its form. Empty removes
 * the link. "meet.google.com/…" as typed or copied gets https:// added.
 */
export const meetingUrlSchema = z
  .string()
  .trim()
  .transform((url) => (url && !url.includes("://") ? `https://${url}` : url))
  .pipe(
    z.union([
      z.literal(""),
      z
        .url({ protocol: /^https$/, hostname: z.regexes.domain })
        .max(MEETING_URL_MAX_LENGTH)
        .regex(/^\S+$/),
    ]),
  );
