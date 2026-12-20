CREATE TABLE IF NOT EXISTS arcade_sessions (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  game TEXT NOT NULL CHECK (game IN ('hash','memory','route')),
  attempts INTEGER NOT NULL DEFAULT 0,
  session_id UUID NOT NULL,
  answer JSONB NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  rewarded BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (user_id, day, game)
);
