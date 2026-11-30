-- Extras: topics outside any course ("Job interview"), with their own sections, readable by
-- everyone in their org. Kept apart from lessons, and no student progress is stored for them.
-- Run once in Neon (try it on a branch first), before deploying the code that reads it.
-- Only adds tables, so the running app isn't affected.
BEGIN;

CREATE TABLE content.extras (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_guid uuid NOT NULL REFERENCES public.organizations (guid) ON DELETE RESTRICT,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 100),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  position integer NOT NULL,
  is_draft boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  CONSTRAINT extras_org_slug_key UNIQUE (organization_guid, slug),
  CONSTRAINT extras_org_position_key UNIQUE (organization_guid, position)
);

CREATE TABLE content.extra_sections (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  extra_guid uuid NOT NULL REFERENCES content.extras (guid) ON DELETE CASCADE,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 100),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  body text NOT NULL,
  position integer NOT NULL,
  is_draft boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  updated_by uuid REFERENCES public.users (guid) ON DELETE SET NULL,
  CONSTRAINT extra_sections_extra_slug_key UNIQUE (extra_guid, slug),
  CONSTRAINT extra_sections_extra_position_key UNIQUE (extra_guid, position)
);

-- Earlier contents of a section, the newest 10 per section (like content.sublesson_versions).
CREATE TABLE content.extra_section_versions (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_guid uuid NOT NULL REFERENCES content.extra_sections (guid) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  saved_at timestamptz NOT NULL,
  saved_by uuid REFERENCES public.users (guid) ON DELETE SET NULL
);
CREATE INDEX extra_section_versions_by_section
  ON content.extra_section_versions (section_guid, saved_at DESC);

COMMIT;
