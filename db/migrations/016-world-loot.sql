CREATE TABLE IF NOT EXISTS world_loot (
 user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item_key text NOT NULL,
 adventure_id uuid NOT NULL REFERENCES world_adventures(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id,item_key)
);
