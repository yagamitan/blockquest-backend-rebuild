ALTER TABLE users ADD COLUMN IF NOT EXISTS gems integer NOT NULL DEFAULT 0 CHECK (gems >= 0);
CREATE TABLE IF NOT EXISTS gem_payments (
  session_id text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id),
  gems integer NOT NULL CHECK (gems > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
