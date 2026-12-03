import "server-only";

import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/app/database";
import { contactMessages } from "@/lib/db/schema";
import { mainOrganizationGuid } from "@/lib/db/queries";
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
  const rows = await db
    .select({
      guid: contactMessages.guid,
      name: contactMessages.name,
      email: contactMessages.email,
      message: contactMessages.message,
      createdAt: contactMessages.createdAt,
      resolved: contactMessages.resolved,
    })
    .from(contactMessages)
    .where(eq(contactMessages.organizationGuid, organizationGuid))
    .orderBy(desc(contactMessages.createdAt));

  return rows.map((row) => ({ ...row, createdAt: toIso(row.createdAt) }));
}

/** Stores a contact form submission for the main org; the DB assigns guid and created_at. */
export async function createContactMessage({
  name,
  email,
  message,
}: ContactFormInput): Promise<ContactMessage> {
  const [row] = await db
    .insert(contactMessages)
    .values({
      name,
      email,
      message,
      organizationGuid: sql`(${mainOrganizationGuid()})`,
    })
    .returning({
      guid: contactMessages.guid,
      createdAt: contactMessages.createdAt,
    });

  return {
    guid: row.guid,
    name,
    email,
    message,
    createdAt: toIso(row.createdAt),
    resolved: false,
  };
}
