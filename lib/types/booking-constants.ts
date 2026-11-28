/** Course ids as the website names them; only open courses can be booked. */
export const BOOKING_COURSES = ["it"] as const;

export const BOOKING_LEVELS = ["A2", "B1", "B2", "C1", "unsure"] as const;

export const BOOKING_GOALS = [
  "interview",
  "meetings",
  "writing",
  "presentations",
  "smalltalk",
  "other",
] as const;

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "declined",
  "cancelled",
] as const;

export type BookingCourse = (typeof BOOKING_COURSES)[number];

export type BookingLevel = (typeof BOOKING_LEVELS)[number];

export type BookingGoal = (typeof BOOKING_GOALS)[number];

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** A lesson always lasts an hour: two consecutive half-hour availability cells. */
export const LESSON_MINUTES = 60;

export const AVAILABILITY_CELL_MINUTES = 30;

/** The availability grid's Prague hours: cells from 07:00 up to the one starting 20:30. */
export const AVAILABILITY_FIRST_HOUR = 7;

export const AVAILABILITY_END_HOUR = 21;

export const MEETING_URL_MAX_LENGTH = 500;

export const BOOKING_EMAIL_SUBJECT_MAX_LENGTH = 200;

export const BOOKING_EMAIL_MESSAGE_MAX_LENGTH = 5000;

export const BOOKING_EMAIL_SIGNATURE_MAX_LENGTH = 500;
