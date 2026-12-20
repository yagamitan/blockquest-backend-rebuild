ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_spent INTEGER NOT NULL DEFAULT 0 CHECK (xp_spent >= 0);

CREATE TABLE IF NOT EXISTS user_cosmetics (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('frame', 'badge')),
  equipped BOOLEAN NOT NULL DEFAULT FALSE,
  purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, item_key)
);

CREATE UNIQUE INDEX IF NOT EXISTS user_cosmetics_one_per_slot
  ON user_cosmetics (user_id, slot) WHERE equipped;
