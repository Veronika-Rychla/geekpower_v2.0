import "server-only";

import { eq } from "drizzle-orm";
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
