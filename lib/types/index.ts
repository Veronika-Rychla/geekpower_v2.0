// The app's data types, one file per topic, as they cross from server to client (dates as
// ISO strings). The tables themselves are in lib/db/schema/.

export type { Role } from "./users";
export type { SectionMeta } from "./sections";
export {
  ANNOUNCEMENT_TYPES,
  type AnnouncementType,
  type AnnouncementView,
} from "./announcements";
export type { ContactMessage } from "./contact";
export {
  BOOKING_COURSES,
  BOOKING_LEVELS,
  BOOKING_GOALS,
  BOOKING_STATUSES,
  type BookingCourse,
  type BookingLevel,
  type BookingGoal,
  type BookingStatus,
  LESSON_MINUTES,
  AVAILABILITY_CELL_MINUTES,
  AVAILABILITY_FIRST_HOUR,
  AVAILABILITY_END_HOUR,
  MEETING_URL_MAX_LENGTH,
} from "./booking-constants";
export {
  EMAIL_SUBJECT_MAX_LENGTH,
  EMAIL_MESSAGE_MAX_LENGTH,
  EMAIL_SIGNATURE_MAX_LENGTH,
  type EmailText,
  type InviteEmailDraft,
} from "./email";
export type {
  BookingEmailStatus,
  BookingEmailDraft,
  Booking,
} from "./bookings";
export { BLOG_POST_TYPES, type BlogPostType, type BlogMessage } from "./blog";
export {
  WORD_CATEGORIES,
  PARTS_OF_SPEECH,
  NO_LESSON,
  WORD_TEXT_MAX_LENGTH,
  WORD_ALTERNATIVES_MAX_COUNT,
  WORD_DEFINITION_MAX_LENGTH,
  WORD_EXAMPLES_MAX_COUNT,
  WORD_EXAMPLE_MAX_LENGTH,
  type WordCategory,
  type PartOfSpeech,
  type WordView,
  type WordInput,
} from "./words";
export {
  PRACTICE_DIRECTIONS,
  PRACTICE_RATINGS,
  NEW_CARDS_PER_DAY,
  type PracticeDirection,
  type PracticeRating,
  type CardState,
  type PracticeCard,
  type PracticeStats,
} from "./practice";
export {
  BUG_REPORT_STATUSES,
  OPEN_BUG_REPORT_STATUSES,
  RESOLVED_BUG_REPORT_STATUSES,
  BUG_TITLE_MAX_LENGTH,
  BUG_DESCRIPTION_MAX_LENGTH,
  BUG_SCREENSHOTS_MAX_COUNT,
  BUG_NOTE_MAX_LENGTH,
  type BugReportStatus,
  type BugReport,
} from "./bug-reports";
