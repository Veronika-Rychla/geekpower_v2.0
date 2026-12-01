-- Dictionary: other Czech translations of a word besides the main one (czech).
-- Only adds a column with a default, so it can run before deploying the code that reads it.
BEGIN;

ALTER TABLE content.words
  ADD COLUMN czech_alternatives text[] NOT NULL DEFAULT '{}'
    CHECK (cardinality(czech_alternatives) <= 10);

COMMIT;
