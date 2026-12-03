import { boolean, pgTable, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";

/** A device that gets a user's push notifications. */
export const pushSubscriptions = pgTable("push_subscriptions", {
  endpoint: text().primaryKey(),
  userGuid: uuid("user_guid").notNull(),
  p256dh: text().notNull(),
  auth: text().notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
});

/** One row per switched event; no row means on. `event` is a NotificationEvent. */
export const notificationPreferences = pgTable(
  "notification_preferences",
  {
    userGuid: uuid("user_guid").notNull(),
    event: text().notNull(),
    enabled: boolean().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userGuid, table.event] })],
);
