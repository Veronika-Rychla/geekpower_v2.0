/**
 * Which diagram each table is drawn in. A table missing here lands in "Other tables",
 * and the script prints a warning so it gets a place.
 */
export const GROUPS = [
  {
    title: "Organizations and accounts",
    docs: ["organizations", "auth", "dashboard"],
    tables: [
      "organizations",
      "users",
      "password_reset_tokens",
      "announcements",
    ],
  },
  {
    title: "Courses, lessons and progress",
    docs: ["courses-and-lessons", "students"],
    tables: [
      "content.courses",
      "content.lessons",
      "content.sublessons",
      "content.sublesson_versions",
      "progress.courses",
      "progress.lessons",
      "progress.sublessons",
      "progress.interactions",
    ],
  },
  {
    title: "Extras",
    docs: ["extras"],
    tables: [
      "content.extras",
      "content.extra_sections",
      "content.extra_section_versions",
    ],
  },
  {
    title: "Dictionary",
    docs: ["dictionary"],
    tables: ["content.words"],
  },
  {
    title: "Practice",
    docs: ["practice"],
    tables: ["progress.word_cards", "progress.word_reviews"],
  },
  {
    title: "Website: blog, contact messages and bookings",
    docs: ["blog", "dashboard", "bookings"],
    tables: [
      "blog_posts",
      "contact_messages",
      "booking_availability",
      "bookings",
    ],
  },
  {
    title: "Push notifications",
    docs: ["notifications"],
    tables: ["push_subscriptions", "notification_preferences"],
  },
  {
    title: "Bug reports",
    docs: ["bug-reports"],
    tables: ["bug_reports"],
  },
];

/** Links to this table are drawn only in its own diagram: almost every table has one. */
export const EVERYWHERE = "organizations";
