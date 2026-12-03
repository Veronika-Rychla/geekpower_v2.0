import "server-only";

import { and, inArray, max, sql, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable, PgUpdateSetSource } from "drizzle-orm/pg-core";
import { db } from "@/app/database";

type Ordered = PgTable & { guid: PgColumn; position: PgColumn };

/**
 * The two writes that set the order of the rows of `table` in `scope` to `guids`, for one
 * `db.batch`. Positions are UNIQUE and checked per row, so renumbering in place can collide
 * midway: the first moves the whole group above its current maximum, the second writes
 * the final 1..n (a row missing from `guids`, added meanwhile, stays above them).
 */
export function reorderStatements<T extends Ordered>(
  table: T,
  scope: SQL | undefined,
  guids: string[],
) {
  const position = table.position;
  const top = db
    .select({ top: max(position) })
    .from(table as PgTable)
    .where(scope);
  return [
    db
      .update(table)
      .set({ position: sql`${position} + (${top})` } as PgUpdateSetSource<T>)
      .where(scope),
    db
      .update(table)
      .set({
        // sql.param: a bare array in sql`` becomes a list of parameters, not one array.
        position: sql`array_position(${sql.param(guids)}::uuid[], ${table.guid})`,
      } as PgUpdateSetSource<T>)
      .where(and(scope, inArray(table.guid, guids))),
  ] as const;
}
