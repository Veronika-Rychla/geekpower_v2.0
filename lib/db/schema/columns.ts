import { timestamp } from "drizzle-orm/pg-core";

/** A `timestamptz` column, read as a `Date` (convert with `toIso` at the data layer). */
export const timestamptz = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "date" });
