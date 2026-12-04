-- Practice (/practice): spaced repetition of the dictionary's words, scheduled by FSRS (ts-fsrs).
-- One card per user, word and direction, created on its first review; every answer is logged.
-- Run once in Neon, before deploying the code that reads it. Only adds tables.
BEGIN;

CREATE TABLE progress.word_cards (
  user_guid uuid NOT NULL REFERENCES public.users (guid) ON DELETE CASCADE,
  word_guid uuid NOT NULL REFERENCES content.words (guid) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('en_cs', 'cs_en')),
  -- ts-fsrs State: 0 New, 1 Learning, 2 Review, 3 Relearning
  state smallint NOT NULL CHECK (state BETWEEN 0 AND 3),
  due timestamptz NOT NULL,
  stability double precision NOT NULL,
  difficulty double precision NOT NULL,
  scheduled_days integer NOT NULL,
  learning_steps integer NOT NULL,
  reps integer NOT NULL,
  lapses integer NOT NULL,
  last_review timestamptz,
  PRIMARY KEY (user_guid, word_guid, direction)
);
CREATE INDEX word_cards_by_due ON progress.word_cards (user_guid, due);
CREATE INDEX word_cards_by_word ON progress.word_cards (word_guid);

CREATE TABLE progress.word_reviews (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_guid uuid NOT NULL REFERENCES public.users (guid) ON DELETE CASCADE,
  word_guid uuid NOT NULL REFERENCES content.words (guid) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('en_cs', 'cs_en')),
  -- 1 Again, 2 Hard, 3 Good, 4 Easy
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 4),
  -- The card as it was before this answer (what the FSRS optimizer needs)
  state smallint NOT NULL CHECK (state BETWEEN 0 AND 3),
  due timestamptz NOT NULL,
  stability double precision NOT NULL,
  difficulty double precision NOT NULL,
  scheduled_days integer NOT NULL,
  learning_steps integer NOT NULL,
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  -- How long the answer took, capped at 10 minutes
  duration_ms integer NOT NULL CHECK (duration_ms BETWEEN 0 AND 600000)
);
CREATE INDEX word_reviews_by_user ON progress.word_reviews (user_guid, reviewed_at);
CREATE INDEX word_reviews_by_word ON progress.word_reviews (word_guid);

COMMIT;
