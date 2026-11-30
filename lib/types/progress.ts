// progress.courses: a course unlocked for a student; its lessons still need unlocking one by one. PK (user_guid, course_guid)
export interface ProgressCourse {
  user_guid: string; // FK users ON DELETE CASCADE
  course_guid: string; // FK content.courses ON DELETE CASCADE
  unlocked_by: string | null; // FK users ON DELETE SET NULL
  unlocked_at: Date; // timestamptz
}

// progress.lessons: a lesson unlocked for a student (visible only once its course is unlocked too). PK (user_guid, lesson_guid)
export interface ProgressLesson {
  user_guid: string; // FK users ON DELETE CASCADE
  lesson_guid: string; // FK content.lessons ON DELETE CASCADE
  unlocked_by: string | null; // FK users ON DELETE SET NULL
  unlocked_at: Date; // timestamptz
}

// progress.sublessons: a section a student finished. PK (user_guid, sublesson_guid)
export interface ProgressSublesson {
  user_guid: string; // FK users ON DELETE CASCADE
  sublesson_guid: string; // FK content.sublessons ON DELETE CASCADE
  completed_at: Date; // timestamptz
}

// progress.interactions: a student's answer to a quiz. PK (user_guid, sublesson_guid, interaction_id)
export interface ProgressInteraction {
  user_guid: string; // FK users ON DELETE CASCADE
  sublesson_guid: string; // FK content.sublessons ON DELETE CASCADE
  interaction_id: string; // the quiz id
  type: string; // quiz kind, e.g. "choice"
  response: unknown; // e.g. ChoiceQuizResponse from lib/quizzes/
  completed_at: Date; // timestamptz
}
