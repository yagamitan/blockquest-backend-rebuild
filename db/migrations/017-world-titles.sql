CREATE TABLE IF NOT EXISTS world_titles (
 user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 title text NOT NULL
);
