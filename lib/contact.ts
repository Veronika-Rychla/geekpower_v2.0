import "server-only";

import { z } from "zod";

import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";
import { locales } from "@/lib/i18n";
import type { ContactMessage } from "@/lib/types";

export const contactFormSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  message: z.string().trim().min(1).max(5000),
  /** The website's language, for the visitor's "thanks" email; not stored. */
  locale: z.enum(locales).default("cs"),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

/**
 * The org's contact form submissions (resolved and unresolved), newest first. They all go to
 * the main org, so other orgs get none. Callers must restrict this to teachers/admins.
 */
export async function getContactMessages(
  organizationGuid: string,
): Promise<ContactMessage[]> {
  const rows = await sql`
    SELECT guid, name, email, message, created_at, resolved
    FROM contact_messages
    WHERE organization_guid = ${organizationGuid}
    ORDER BY created_at DESC
  `;

  return rows.map((row) => ({
    guid: row.guid as string,
    name: row.name as string,
    email: row.email as string,
    message: row.message as string,
    createdAt: toIso(row.created_at),
    resolved: row.resolved as boolean,
  }));
}

/** Stores a contact form submission for the main org; the DB assigns guid and created_at. */
export async function createContactMessage({
  name,
  email,
  message,
}: ContactFormInput): Promise<ContactMessage> {
  const [row] = await sql`
    INSERT INTO contact_messages (name, email, message, organization_guid)
    VALUES (${name}, ${email}, ${message}, (SELECT guid FROM organizations WHERE is_main))
    RETURNING guid, created_at
  `;

  return {
    guid: row.guid as string,
    name,
    email,
    message,
    createdAt: toIso(row.created_at),
    resolved: false,
  };
}
