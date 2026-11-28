import { z } from "zod";
import { getDictionary, type Dictionary } from "@/lib/dictionary";

// Action arguments come straight from the client, so TypeScript types alone guarantee nothing.
export const guidSchema = z.string().min(1).max(64);

/*
 * The schemas take the request's error messages (messages/*.json `errors`),
 * so a form shows server-side validation errors in the user's language.
 */
export type ErrorMessages = Dictionary["errors"];

/** The current request's error messages. */
export async function errorMessages(): Promise<ErrorMessages> {
  return (await getDictionary()).errors;
}

/** Parses input that the form validated already; a failure here means a bypassed or buggy client. */
export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error("Invalid input");
  }
  return result.data;
}

/** Like `parseOrThrow`, but returns the first issue as a form-displayable `{ error }`. */
export function parseForForm<T>(
  schema: z.ZodType<T>,
  input: unknown,
): { error: string } | { data: T } {
  const result = schema.safeParse(input);
  return result.success
    ? { data: result.data }
    : { error: result.error.issues[0].message };
}
