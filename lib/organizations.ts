import "server-only";

import { sql } from "@/app/database";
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
  const rows =
    await sql`SELECT guid, name FROM organizations ORDER BY is_main DESC, name`;
  return rows.map((row) => ({
    guid: row.guid as string,
    name: row.name as string,
  }));
}

/** Every org with its teacher and student counts. */
export async function getOrganizations(): Promise<OrganizationSummary[]> {
  const rows = await sql`
    SELECT o.guid, o.name, o.is_main,
           COUNT(u.guid) FILTER (WHERE u.role = 'Teacher')::int AS teachers,
           COUNT(u.guid) FILTER (WHERE u.role = 'User')::int AS students
    FROM organizations o
    LEFT JOIN users u ON u.organization_guid = o.guid
    GROUP BY o.guid
    ORDER BY o.is_main DESC, o.name
  `;
  return rows.map((row) => ({
    guid: row.guid as string,
    name: row.name as string,
    isMain: row.is_main as boolean,
    teacherCount: row.teachers as number,
    studentCount: row.students as number,
  }));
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
  const rows = await sql`
    SELECT u.guid, u.first_name, u.last_name, u.email, u.status, o.guid AS org_guid, o.name AS org_name,
           u.password_hash IS NOT NULL AS has_password
    FROM users u
    JOIN organizations o ON o.guid = u.organization_guid
    WHERE u.role = 'Teacher'
    ORDER BY o.is_main DESC, o.name, u.first_name, u.last_name
  `;
  return rows.map((row) => ({
    guid: row.guid as string,
    firstName: row.first_name as string,
    lastName: row.last_name as string,
    email: row.email as string,
    status: row.status as "Active" | "Inactive",
    hasPassword: row.has_password as boolean,
    organizationGuid: row.org_guid as string,
    organizationName: row.org_name as string,
    isProtected: isProtectedTeacher(row.guid as string),
  }));
}
