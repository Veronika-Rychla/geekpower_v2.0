import "server-only";

import { eq, is, sql, SQL, type Column } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { db } from "@/app/database";
import { organizations } from "./schema";

/**
 * The main org's guid as a subquery (one row), for `inArray(column, mainOrganizationGuid())`
 * or as an INSERT value (`` sql`(${mainOrganizationGuid()})` ``).
 */
export const mainOrganizationGuid = () =>
  db
    .select({ guid: organizations.guid })
    .from(organizations)
    .where(eq(organizations.isMain, true));

/** "First Last", trimmed: how the app shows a person's name. */
export const fullName = (row: { firstName: string; lastName: string }) =>
  `${row.firstName} ${row.lastName}`.trim();

/**
 * `MAX(position) + 1` over the rows of `table` matching `where` (1 when there are none), as a
 * subquery: the position of a new last item.
 */
export const nextPosition = (table: PgTable, position: Column, where: SQL) =>
  sql<number>`(${db
    .select({ next: sql`COALESCE(MAX(${position}), 0) + 1` })
    .from(table)
    .where(where)})`;

/**
 * A value as a selected field of an `INSERT … SELECT`, which must name every column in the
 * schema's order (Drizzle needs a selected SQL value in a subquery to have an alias). A plain
 * value goes as one parameter: a bare array in sql`` would become a list of parameters.
 */
export const field = <T>(value: T | SQL, name: string) =>
  sql<T>`${is(value, SQL) ? value : sql.param(value)}`.as(name);
