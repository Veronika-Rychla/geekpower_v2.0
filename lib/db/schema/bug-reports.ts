import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { BUG_REPORT_STATUSES } from "@/lib/types/bug-reports";
import { timestamptz } from "./columns";

export const bugReports = pgTable("bug_reports", {
  guid: uuid().defaultRandom().primaryKey(),
  reporterGuid: uuid("reporter_guid"),
  organizationGuid: uuid("organization_guid").notNull(),
  title: text().notNull(),
  description: text().notNull(),
  screenshots: text().array().default([]).notNull(),
  pageUrl: text("page_url"),
  userAgent: text("user_agent"),
  status: text({ enum: BUG_REPORT_STATUSES }).default("Reported").notNull(),
  adminNote: text("admin_note"),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at").defaultNow().notNull(),
});
