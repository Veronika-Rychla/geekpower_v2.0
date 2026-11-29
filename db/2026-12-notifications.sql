-- Push notifications. Run once in Neon, before deploying the code that reads these tables.
--   push_subscriptions: a browser or installed app that a user turned notifications on in.
--   notification_preferences: what a user switched off (or back on). No row means on.
BEGIN;

CREATE TABLE public.push_subscriptions (
  -- The push service's address for this device. One device belongs to one user at a time.
  endpoint text PRIMARY KEY CHECK (char_length(endpoint) BETWEEN 1 AND 2000),
  user_guid uuid NOT NULL REFERENCES public.users (guid) ON DELETE CASCADE,
  -- The device's keys, which the notification is encrypted with.
  p256dh text NOT NULL CHECK (char_length(p256dh) BETWEEN 1 AND 200),
  auth text NOT NULL CHECK (char_length(auth) BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX push_subscriptions_user_idx ON public.push_subscriptions (user_guid);

-- Event names are listed in lib/notifications/events.ts; a new one needs no change here.
CREATE TABLE public.notification_preferences (
  user_guid uuid NOT NULL REFERENCES public.users (guid) ON DELETE CASCADE,
  event text NOT NULL CHECK (char_length(event) BETWEEN 1 AND 50),
  enabled boolean NOT NULL,
  PRIMARY KEY (user_guid, event)
);

COMMIT;
