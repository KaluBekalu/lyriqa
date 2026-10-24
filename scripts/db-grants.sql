-- Least-privilege role for the public API (applied by scripts/db-grants.ts,
-- which substitutes __API_PASSWORD__). Idempotent: safe to re-run after
-- every migration. New tables get NO grants by default — fail closed.

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'lyriqa_api_ro') THEN
    CREATE ROLE lyriqa_api_ro LOGIN PASSWORD '__API_PASSWORD__';
  ELSE
    ALTER ROLE lyriqa_api_ro WITH LOGIN PASSWORD '__API_PASSWORD__';
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO lyriqa_api_ro;

-- Start from zero so removed grants don't linger across re-runs.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM lyriqa_api_ro;

-- Public catalog: read only.
GRANT SELECT ON
  "Artist",
  "Album",
  "Song",
  "Language",
  "Category",
  "CategoryGroup",
  "SongCategory"
TO lyriqa_api_ro;

-- Submissions: insert only. Column-level SELECT on id is required because
-- Prisma's create() issues INSERT ... RETURNING. The API can never read
-- payloads, contributor emails, or admin notes back.
GRANT INSERT ON "Submission" TO lyriqa_api_ro;
GRANT SELECT ("id") ON "Submission" TO lyriqa_api_ro;

-- No grant of any kind on "AdminUser".

-- Runaway-query ceiling for everything this role does.
ALTER ROLE lyriqa_api_ro SET statement_timeout = '5s';
