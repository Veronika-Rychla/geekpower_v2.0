-- Course unlocks: a teacher unlocks a course for a student before unlocking its lessons.
-- A student sees a lesson only when both the lesson and its course are unlocked for them.
-- Run once in Neon (try it on a branch first) before deploying the code that reads it; older
-- code ignores the table. Courses where a student already has an unlocked lesson are unlocked
-- for them, so nobody loses access.
BEGIN;

CREATE TABLE progress.courses (
  user_guid uuid NOT NULL REFERENCES public.users (guid) ON DELETE CASCADE,
  course_guid uuid NOT NULL REFERENCES content.courses (guid) ON DELETE CASCADE,
  unlocked_by uuid REFERENCES public.users (guid) ON DELETE SET NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_guid, course_guid)
);

INSERT INTO progress.courses (user_guid, course_guid, unlocked_by, unlocked_at)
SELECT DISTINCT ON (p.user_guid, l.course_guid)
  p.user_guid, l.course_guid, p.unlocked_by, p.unlocked_at
FROM progress.lessons p
JOIN content.lessons l ON l.guid = p.lesson_guid
ORDER BY p.user_guid, l.course_guid, p.unlocked_at;

COMMIT;
