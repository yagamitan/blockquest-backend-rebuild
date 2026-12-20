CREATE TABLE IF NOT EXISTS training_sessions (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('challenge','practice')),
  day DATE NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  session_id UUID,
  questions JSONB,
  rewarded BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (user_id, mode, day)
);
