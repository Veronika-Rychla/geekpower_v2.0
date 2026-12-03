import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { auth } from "@/auth";
import { eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/app/database";
import { organizations, users } from "@/lib/db/schema";
import type { Role } from "@/lib/types";
import { hasAdminAccess, hasTeacherAccess, isGuid } from "@/lib/utils";

/** The Admin's org switcher: which org's data the Admin is looking at. */
export const ACTIVE_ORG_COOKIE = "active-org";

export interface CurrentUser {
  guid: string;
  role: Role;
  /**
   * The org every query is scoped to. Teachers and students: their own org.
   * The Admin: the org picked in the switcher, else their own.
   */
  organizationGuid: string;
  organizationName: string;
  /** The org is the main one (GeekPower), which owns the website's blog, contact messages and bookings. */
  isMainOrganization: boolean;
}

/**
 * The signed-in user, or null. Cached per request, so the same object is
 * returned to every caller (which also lets `cache()`-wrapped helpers that
 * take it as an argument hit their cache).
 *
 * The org is read from the DB on every request rather than carried in the JWT,
 * so moving someone to another org takes effect immediately.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth();
  const guid = session?.user?.guid;
  const role = session?.user?.role;
  if (!guid || !role) {
    return null;
  }

  const activeOrg = hasAdminAccess(role)
    ? (await cookies()).get(ACTIVE_ORG_COOKIE)?.value
    : undefined;
  const pickedOrg = isGuid(activeOrg) ? activeOrg : null;

  // The picked org if it still exists, else the user's own one.
  const picked = alias(organizations, "picked");
  const orgGuid = pickedOrg
    ? sql`COALESCE((${db
        .select({ guid: picked.guid })
        .from(picked)
        .where(eq(picked.guid, pickedOrg))}), ${users.organizationGuid})`
    : users.organizationGuid;
  const [row] = await db
    .select({
      guid: organizations.guid,
      name: organizations.name,
      isMain: organizations.isMain,
    })
    .from(users)
    .innerJoin(organizations, eq(organizations.guid, orgGuid))
    .where(eq(users.guid, guid));
  if (!row) {
    return null;
  }

  return {
    guid,
    role,
    organizationGuid: row.guid,
    organizationName: row.name,
    isMainOrganization: row.isMain,
  };
});

/** For server actions: throws unless someone is signed in. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Not authenticated");
  }
  return user;
}

/** For server actions: throws unless the signed-in user is a Teacher or Admin. */
export async function requireTeacher(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!hasTeacherAccess(user.role)) {
    throw new Error("Not authorized");
  }
  return user;
}

/** For server actions: throws unless the signed-in user is an Admin. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!hasAdminAccess(user.role)) {
    throw new Error("Not authorized");
  }
  return user;
}

/** True if the user manages the website's lesson bookings: a Teacher/Admin looking at the main org. */
export function canManageBookings(
  user: CurrentUser | null,
): user is CurrentUser {
  return !!user && hasTeacherAccess(user.role) && user.isMainOrganization;
}

/** For server actions: throws unless the user can manage bookings (see canManageBookings). */
export async function requireBookingManager(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!canManageBookings(user)) {
    throw new Error("Not authorized");
  }
  return user;
}
