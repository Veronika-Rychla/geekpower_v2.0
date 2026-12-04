-- Bug reports from students and teachers, for the Admin. Run once in Neon, before
-- deploying the code that reads this table. Additive only.
BEGIN;

CREATE TABLE public.bug_reports (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Null once the reporter's account is deleted: the report stays.
  reporter_guid uuid REFERENCES public.users (guid) ON DELETE SET NULL,
  -- The reporter's org when they reported it, shown to the Admin.
  organization_guid uuid NOT NULL REFERENCES public.organizations (guid) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 150),
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 5000),
  -- Cloudinary URLs (folder bug-reports).
  screenshots text[] NOT NULL DEFAULT '{}' CHECK (cardinality(screenshots) <= 5),
  -- Where the form was opened and in which browser, filled in by the form.
  page_url text CHECK (char_length(page_url) <= 2000),
  user_agent text CHECK (char_length(user_agent) <= 500),
  status text NOT NULL DEFAULT 'Reported' CHECK (status IN ('Reported', 'Acknowledged', 'Rejected', 'Fixed')),
  admin_note text CHECK (char_length(admin_note) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bug_reports_status_idx ON public.bug_reports (status, created_at DESC);
CREATE INDEX bug_reports_reporter_idx ON public.bug_reports (reporter_guid);

COMMIT;
