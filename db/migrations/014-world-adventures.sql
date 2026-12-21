CREATE TABLE IF NOT EXISTS world_adventures (
 id uuid PRIMARY KEY,
 leader_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 state jsonb NOT NULL,
 revision integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS world_adventures_members ON world_adventures USING gin ((state->'members'));
