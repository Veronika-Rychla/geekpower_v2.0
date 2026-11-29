// public.push_subscriptions: a device that gets a user's notifications (db/2026-12-notifications.sql)
export interface PushSubscriptionRow {
  endpoint: string; // PK, the push service's address for the device
  user_guid: string; // FK users ON DELETE CASCADE
  p256dh: string;
  auth: string;
  created_at: Date; // timestamptz
}

// public.notification_preferences: one per switched event. PK (user_guid, event); no row means on.
export interface NotificationPreferenceRow {
  user_guid: string; // FK users ON DELETE CASCADE
  event: string; // a NotificationEvent (lib/notifications/events.ts)
  enabled: boolean;
}
