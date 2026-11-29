-- An org's permanent video-call link (e.g. a Google Meet room), sent in booking confirmations
-- and shown on the teachers' bookings page. Run once in Neon, before deploying the code that reads it.
ALTER TABLE public.organizations
  ADD COLUMN meeting_url text CHECK (char_length(meeting_url) BETWEEN 1 AND 500);
