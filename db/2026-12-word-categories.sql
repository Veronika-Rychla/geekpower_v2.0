-- Dictionary: a word can belong to several fields of IT. category text -> categories text[],
-- each existing word keeping its one field. Run once in Neon, together with deploying the code
-- that reads categories (older code reads category).
BEGIN;

ALTER TABLE content.words ADD COLUMN categories text[];
UPDATE content.words SET categories = ARRAY[category];
ALTER TABLE content.words
  DROP COLUMN category,
  ALTER COLUMN categories SET NOT NULL,
  ADD CONSTRAINT words_categories_check CHECK (cardinality(categories) >= 1);

COMMIT;
