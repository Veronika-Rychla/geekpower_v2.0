-- Dictionary (/dictionary): the org's IT terms with their Czech translation, pronunciation,
-- definition and example sentences, optionally tied to a lesson.
-- Run once in Neon (try it on a branch first), before deploying the code that reads it.
-- Only adds a table, so the running app isn't affected.
-- category and part_of_speech have no CHECK: the server actions validate them, so the lists can grow in code.
BEGIN;

CREATE TABLE content.words (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_guid uuid NOT NULL REFERENCES public.organizations (guid) ON DELETE RESTRICT,
  english text NOT NULL CHECK (char_length(english) BETWEEN 1 AND 200),
  czech text NOT NULL CHECK (char_length(czech) BETWEEN 1 AND 200),
  pronunciation text NOT NULL DEFAULT '' CHECK (char_length(pronunciation) <= 200),
  definition text NOT NULL DEFAULT '' CHECK (char_length(definition) <= 2000),
  examples text[] NOT NULL DEFAULT '{}' CHECK (cardinality(examples) <= 20),
  lesson_guid uuid REFERENCES content.lessons (guid) ON DELETE SET NULL,
  category text NOT NULL,
  part_of_speech text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  updated_by uuid REFERENCES public.users (guid) ON DELETE SET NULL
);
CREATE INDEX words_by_org ON content.words (organization_guid, lower(english));
CREATE INDEX words_by_lesson ON content.words (lesson_guid);

COMMIT;
