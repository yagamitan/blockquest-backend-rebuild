CREATE TABLE IF NOT EXISTS academy_friendships (
  requester_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (requester_id, recipient_id),
  CHECK (requester_id <> recipient_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS academy_friend_pair ON academy_friendships
  (LEAST(requester_id,recipient_id),GREATEST(requester_id,recipient_id));
CREATE TABLE IF NOT EXISTS academy_posts (
  id SERIAL PRIMARY KEY,
  author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('lounge','learning','markets','guilds')),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 800),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS academy_reactions (
  post_id INTEGER NOT NULL REFERENCES academy_posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id,user_id)
);
CREATE INDEX IF NOT EXISTS academy_posts_recent ON academy_posts(created_at DESC);
