-- Lesson booking from the public website (main org only). Run once in Neon.
-- (Already ran the first version, whose EXCLUDE Postgres rejected? Run 2026-12-bookings-fix.sql.)
--   booking_availability: the half hours the teacher opened in /bookings/availability.
--   bookings: a visitor's request for one 60-min lesson (two consecutive open half hours).
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Teacher availability as 30-min cells. A 60-min lesson needs two consecutive open cells.
CREATE TABLE public.booking_availability (
  organization_guid uuid NOT NULL REFERENCES organizations(guid) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL CHECK (extract(minute FROM starts_at) IN (0,30) AND extract(second FROM starts_at) = 0),
  created_by uuid REFERENCES users(guid) ON DELETE SET NULL,
  PRIMARY KEY (organization_guid, starts_at)
);

CREATE TABLE public.bookings (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_guid uuid NOT NULL REFERENCES organizations(guid) ON DELETE RESTRICT,
  starts_at timestamptz NOT NULL,           -- lesson = starts_at .. ends_at
  ends_at timestamptz NOT NULL,             -- stored, because an index can't compute starts_at + interval
  name text NOT NULL, email text NOT NULL,
  course text NOT NULL,                     -- 'it' (website course id)
  level text,                               -- 'A2'..'C1' | 'unsure' | null
  goals text[] NOT NULL DEFAULT '{}',       -- stored in English, translated for display
  message text,
  locale text NOT NULL DEFAULT 'cs',        -- for the confirm/decline emails
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','declined','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_one_hour CHECK (ends_at = starts_at + interval '1 hour'),
  -- the DB itself rejects overlapping active bookings, even when two submit at the same moment
  CONSTRAINT bookings_no_overlap EXCLUDE USING gist (organization_guid WITH =, tstzrange(starts_at, ends_at) WITH &&)
    WHERE (status IN ('pending','confirmed'))
);
CREATE INDEX bookings_org_starts_idx ON public.bookings (organization_guid, starts_at);
