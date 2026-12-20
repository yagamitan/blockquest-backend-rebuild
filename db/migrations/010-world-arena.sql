CREATE TABLE IF NOT EXISTS world_duels (
  id UUID PRIMARY KEY,
  challenger_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opponent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending','active','finished','declined')),
  state JSONB NOT NULL DEFAULT '{}'::jsonb,
  revision INTEGER NOT NULL DEFAULT 0,
  winner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (challenger_id <> opponent_id)
);
CREATE INDEX IF NOT EXISTS world_duels_players ON world_duels(challenger_id, opponent_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS world_duels_open_pair ON world_duels
  (LEAST(challenger_id,opponent_id),GREATEST(challenger_id,opponent_id))
  WHERE status IN ('pending','active');
