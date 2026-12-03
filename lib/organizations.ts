import "server-only";

import { asc, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { organizations, users } from "@/lib/db/schema";
import { isProtectedTeacher } from "@/lib/protected-teachers";

/*
 * Organizations group teachers who share students and content. Reads here are for
 * the Admin (administration page, org switcher); callers check `hasAdminAccess`.
 */

export interface OrganizationOption {
  guid: string;
  name: string;
}

export interface OrganizationSummary extends OrganizationOption {
  isMain: boolean;
  teacherCount: number;
  studentCount: number;
}

export interface TeacherSummary {
  guid: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "Active" | "Inactive";
  /** False until they set one through their invite (or "Forgot password?"). */
  hasPassword: boolean;
  organizationGuid: string;
  organizationName: string;
  /** Can't leave the main org or be deactivated (`lib/protected-teachers.ts`). */
  isProtected: boolean;
}

/** Every org by name (the main one first), for pickers. */
export async function getOrganizationOptions(): Promise<OrganizationOption[]> {
  return db
    .select({ guid: organizations.guid, name: organizations.name })
    .from(organizations)
    .orderBy(desc(organizations.isMain), asc(organizations.name));
}

/** How many of the org's users have `role` (with the LEFT JOIN of users below). */
const countRole = (role: "Teacher" | "User") =>
  sql<number>`count(${users.guid}) FILTER (WHERE ${users.role} = ${role})`.mapWith(
    Number,
  );

/** Every org with its teacher and student counts. */
export async function getOrganizations(): Promise<OrganizationSummary[]> {
  return db
    .select({
      guid: organizations.guid,
      name: organizations.name,
      isMain: organizations.isMain,
      teacherCount: countRole("Teacher"),
      studentCount: countRole("User"),
    })
    .from(organizations)
    .leftJoin(users, eq(users.organizationGuid, organizations.guid))
    .groupBy(organizations.guid)
    .orderBy(desc(organizations.isMain), asc(organizations.name));
}

/** Orgs with no teacher (only students, or nobody), by name. */
export async function getOrganizationsWithoutTeacher(): Promise<
  OrganizationOption[]
> {
  const organizations = await getOrganizations();
  return organizations
    .filter((org) => org.teacherCount === 0)
    .map(({ guid, name }) => ({ guid, name }));
}

/** Every teacher, in every org. */
export async function getTeachers(): Promise<TeacherSummary[]> {
  const rows = await db
    .select({
      guid: users.guid,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      status: users.status,
      hasPassword: isNotNull(users.passwordHash).mapWith(Boolean),
      organizationGuid: organizations.guid,
      organizationName: organizations.name,
    })
    .from(users)
    .innerJoin(organizations, eq(organizations.guid, users.organizationGuid))
    .where(eq(users.role, "Teacher"))
    .orderBy(
      desc(organizations.isMain),
      asc(organizations.name),
      asc(users.firstName),
      asc(users.lastName),
    );
  return rows.map((row) => ({
    ...row,
    status: row.status as TeacherSummary["status"],
    isProtected: isProtectedTeacher(row.guid),
  }));
}
