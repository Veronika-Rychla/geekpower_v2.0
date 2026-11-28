-- Follow-up to 2026-12-bookings.sql for a DB where its first version was run.
-- That version's EXCLUDE used `starts_at + interval '1 hour'`, which Postgres rejects in an index
-- (42P17: not IMMUTABLE), so the double-booking guard and the index were never created.
-- The end time is now stored, and the guard compares stored values. Run once in Neon.
BEGIN;

ALTER TABLE public.bookings ADD COLUMN ends_at timestamptz;
UPDATE public.bookings SET ends_at = starts_at + interval '1 hour';

ALTER TABLE public.bookings
  ALTER COLUMN ends_at SET NOT NULL,
  ADD CONSTRAINT bookings_one_hour CHECK (ends_at = starts_at + interval '1 hour'),
  -- the DB itself rejects overlapping active bookings, even when two submit at the same moment
  ADD CONSTRAINT bookings_no_overlap EXCLUDE USING gist (organization_guid WITH =, tstzrange(starts_at, ends_at) WITH &&)
    WHERE (status IN ('pending', 'confirmed'));

CREATE INDEX IF NOT EXISTS bookings_org_starts_idx ON public.bookings (organization_guid, starts_at);

COMMIT;
