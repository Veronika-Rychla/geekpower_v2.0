// Push notifications. events.ts lists them; client components import only its types.
export {
  teacherEvents,
  type NotificationSetting,
  type TeacherNotificationEvent,
} from "./events";
export { notifyBugReported } from "./notify/bug-report";
export { notifyLessonUnlocked } from "./notify/lesson-unlocked";
export { notifySectionCompleted } from "./notify/section-completed";
export { notifyBookingRequest, notifyContactMessage } from "./notify/website";
export { getNotificationSettings } from "./settings";
