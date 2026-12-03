// Every notification the app sends, and who can get it. To add one: list it here, add
// its texts to `notifications.push` in messages/ (and `notifications.events` for a
// teacher one, which /settings then lists), and send it with `deliver` from notify/.

/**
 * "mainTeachers": teachers of the main org, which gets the website's forms.
 * "orgTeachers": teachers of the org it happened in.
 * "student": the one student it's about.
 * "admins": every Admin, whichever org it happened in.
 * Admins count as teachers of their own org.
 */
export type NotificationAudience =
  "mainTeachers" | "orgTeachers" | "student" | "admins";

/** In the settings page's order. The keys are stored in the DB, so don't rename them. */
export const NOTIFICATION_EVENTS = {
  contact_message: "mainTeachers",
  booking_request: "mainTeachers",
  lesson_completed: "orgTeachers",
  sublesson_completed: "orgTeachers",
  lesson_unlocked: "student",
  bug_reported: "admins",
} as const satisfies Record<string, NotificationAudience>;

export type NotificationEvent = keyof typeof NOTIFICATION_EVENTS;

/** The events teachers get, and can switch off. */
export type TeacherNotificationEvent = {
  [E in NotificationEvent]: (typeof NOTIFICATION_EVENTS)[E] extends "student"
    ? never
    : E;
}[NotificationEvent];

export interface NotificationSetting {
  event: TeacherNotificationEvent;
  enabled: boolean;
}

/** The events a teacher (or Admin) of the main org, or of another one, can get. */
export function teacherEvents(
  isMainOrganization: boolean,
  isAdmin: boolean,
): TeacherNotificationEvent[] {
  const events = Object.keys(NOTIFICATION_EVENTS) as NotificationEvent[];
  return events.filter((event): event is TeacherNotificationEvent => {
    const audience = NOTIFICATION_EVENTS[event];
    return (
      audience === "orgTeachers" ||
      (isMainOrganization && audience === "mainTeachers") ||
      (isAdmin && audience === "admins")
    );
  });
}
