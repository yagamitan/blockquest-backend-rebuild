CREATE TABLE IF NOT EXISTS world_rewards (
 adventure_id uuid NOT NULL REFERENCES world_adventures(id) ON DELETE CASCADE,
 user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 xp integer NOT NULL CHECK (xp > 0),
 coins integer NOT NULL CHECK (coins > 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (adventure_id,user_id)
);
CREATE INDEX IF NOT EXISTS world_rewards_user ON world_rewards(user_id);
