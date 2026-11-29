-- Courses: a layer above lessons. Every lesson belongs to exactly one course of its org.
-- Run once in Neon (try it on a branch first), right before deploying the code that reads it:
-- older code can't create lessons afterwards. Each org with lessons gets one published course
-- holding them all, which a teacher can rename in the app.
BEGIN;

CREATE TABLE content.courses (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_guid uuid NOT NULL REFERENCES public.organizations (guid) ON DELETE RESTRICT,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 100),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  position integer NOT NULL,
  is_draft boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  CONSTRAINT courses_org_slug_key UNIQUE (organization_guid, slug),
  CONSTRAINT courses_org_position_key UNIQUE (organization_guid, position),
  -- the target of lessons_course_org_fkey
  CONSTRAINT courses_guid_org_key UNIQUE (guid, organization_guid)
);

INSERT INTO content.courses (organization_guid, slug, title, position, is_draft)
SELECT DISTINCT organization_guid, 'anglictina-pro-it', 'Angličtina pro IT', 1, false
FROM content.lessons;

ALTER TABLE content.lessons ADD COLUMN course_guid uuid;

UPDATE content.lessons l
SET course_guid = c.guid
FROM content.courses c
WHERE c.organization_guid = l.organization_guid;

-- Lesson positions become unique per course. Slugs stay unique per org (they're in the URLs).
-- The foreign key also rejects a course of another org, and deleting a course that has lessons.
ALTER TABLE content.lessons
  ALTER COLUMN course_guid SET NOT NULL,
  ADD CONSTRAINT lessons_course_org_fkey FOREIGN KEY (course_guid, organization_guid)
    REFERENCES content.courses (guid, organization_guid) ON DELETE RESTRICT,
  DROP CONSTRAINT lessons_org_position_key,
  ADD CONSTRAINT lessons_course_position_key UNIQUE (course_guid, position);

COMMIT;
