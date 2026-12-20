CREATE TABLE IF NOT EXISTS daily_challenge_claims (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_day DATE NOT NULL,
  coins INTEGER NOT NULL CHECK (coins > 0),
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, challenge_day)
);
