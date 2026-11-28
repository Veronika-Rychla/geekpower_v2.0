-- Organizations: every user and every piece of content belongs to exactly one org.
-- Run once in Neon (try it on a branch first). Everything existing goes to the main org, GeekPower.
BEGIN;

CREATE TABLE public.organizations (
  guid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  is_main boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- At most one main org: it owns the public website's blog and contact messages.
CREATE UNIQUE INDEX organizations_one_main ON public.organizations (is_main) WHERE is_main;

INSERT INTO public.organizations (name, is_main) VALUES ('GeekPower', true);

-- Add organization_guid, backfill with the main org, then make it required.
DO $$
DECLARE
  main_guid uuid := (SELECT guid FROM public.organizations WHERE is_main);
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['public.users', 'content.lessons', 'public.blog_posts', 'public.announcements', 'public.contact_messages']
  LOOP
    EXECUTE format('ALTER TABLE %s ADD COLUMN organization_guid uuid REFERENCES public.organizations (guid) ON DELETE RESTRICT', t);
    EXECUTE format('UPDATE %s SET organization_guid = %L', t, main_guid);
    EXECUTE format('ALTER TABLE %s ALTER COLUMN organization_guid SET NOT NULL', t);
  END LOOP;
END $$;

-- Lesson slugs and positions become unique per org instead of globally.
DO $$
DECLARE
  c record;
BEGIN
  FOR c IN
    SELECT con.conname
    FROM pg_constraint con
    WHERE con.conrelid = 'content.lessons'::regclass
      AND con.contype = 'u'
      AND (
        con.conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid = 'content.lessons'::regclass AND attname = 'slug')]
        OR con.conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid = 'content.lessons'::regclass AND attname = 'position')]
      )
  LOOP
    EXECUTE format('ALTER TABLE content.lessons DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;
-- (If slug/position were unique *indexes* rather than constraints, drop those indexes by hand.)

ALTER TABLE content.lessons
  ADD CONSTRAINT lessons_org_slug_key UNIQUE (organization_guid, slug),
  ADD CONSTRAINT lessons_org_position_key UNIQUE (organization_guid, position);

CREATE INDEX users_org_role_idx ON public.users (organization_guid, role);
CREATE INDEX blog_posts_org_created_idx ON public.blog_posts (organization_guid, created_at DESC);
CREATE INDEX announcements_org_created_idx ON public.announcements (organization_guid, created_at DESC);
CREATE INDEX contact_messages_org_created_idx ON public.contact_messages (organization_guid, created_at DESC);

COMMIT;
