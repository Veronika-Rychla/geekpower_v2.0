import { z } from "zod";
import {
  EMAIL_MESSAGE_MAX_LENGTH,
  EMAIL_SIGNATURE_MAX_LENGTH,
  EMAIL_SUBJECT_MAX_LENGTH,
} from "@/lib/types";

/** An email as rewritten in the app, before it's sent. */
export const emailTextSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1)
    .max(EMAIL_SUBJECT_MAX_LENGTH)
    .regex(/^[^\r\n]*$/),
  message: z.string().trim().min(1).max(EMAIL_MESSAGE_MAX_LENGTH),
  signature: z.string().trim().max(EMAIL_SIGNATURE_MAX_LENGTH),
  includeAutomaticPart: z.boolean().optional(),
});
