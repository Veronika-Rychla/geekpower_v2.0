/** Postgres error codes the app reacts to. */
export const PG_UNIQUE_VIOLATION = "23505";
export const PG_EXCLUSION_VIOLATION = "23P01";

/**
 * The Postgres error code (SQLSTATE) of a failed query, or undefined. Drizzle wraps the
 * driver's error in a DrizzleQueryError with the original as `cause`; raw `sql` throws it directly.
 */
export function pgErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const { code, cause } = error as { code?: unknown; cause?: unknown };
  if (typeof code === "string") return code;
  return cause === undefined ? undefined : pgErrorCode(cause);
}
