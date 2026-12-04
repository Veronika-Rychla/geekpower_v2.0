-- Adds the bug report status 'Acknowledged' (the Admin has seen it and is on it).
-- Run once in Neon, before deploying the code that can set it. Additive only.
BEGIN;

ALTER TABLE public.bug_reports DROP CONSTRAINT bug_reports_status_check;
ALTER TABLE public.bug_reports
  ADD CONSTRAINT bug_reports_status_check
  CHECK (status IN ('Reported', 'Acknowledged', 'Rejected', 'Fixed'));

COMMIT;
