DROP TABLE IF EXISTS academy_reactions;
DROP TABLE IF EXISTS academy_posts;
DROP TABLE IF EXISTS academy_friendships;
DROP TABLE IF EXISTS world_duels;
DROP TABLE IF EXISTS arcade_sessions;
DROP TABLE IF EXISTS training_sessions;
DROP TABLE IF EXISTS oauth_login_codes;
DROP TABLE IF EXISTS oauth_identities;
DROP TABLE IF EXISTS news_articles;
DROP TABLE IF EXISTS daily_challenge_claims;
DROP TABLE IF EXISTS user_cosmetics;
DROP TABLE IF EXISTS user_progress;
DROP TABLE IF EXISTS quiz_questions;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username text NOT NULL UNIQUE,
  password text NOT NULL
);

CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  lesson_order INTEGER UNIQUE NOT NULL
);

CREATE TABLE quiz_questions (
  id SERIAL PRIMARY KEY,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C')),
  explanation TEXT NOT NULL,
  question_order INTEGER NOT NULL,
  UNIQUE (lesson_id, question_order)
);

CREATE TABLE user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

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

CREATE TABLE IF NOT EXISTS oauth_identities (
  provider TEXT NOT NULL CHECK (provider IN ('google', 'facebook', 'apple', 'github', 'discord')),
  subject TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (provider, subject)
);

CREATE TABLE IF NOT EXISTS oauth_login_codes (
  code_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'coins_spent'
  ) THEN
    ALTER TABLE users ADD COLUMN coins_spent INTEGER NOT NULL DEFAULT 0 CHECK (coins_spent >= 0);
    UPDATE users SET coins_spent = xp_spent;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS daily_challenge_claims (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_day DATE NOT NULL,
  coins INTEGER NOT NULL CHECK (coins > 0),
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, challenge_day)
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_key TEXT NOT NULL DEFAULT 'mr-b'
  CHECK (avatar_key IN ('mr-b', 'sean', 'wendy', 'nori', 'custom'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_data TEXT;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS path_key TEXT NOT NULL DEFAULT 'main';

CREATE TABLE IF NOT EXISTS news_articles (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  source_url TEXT,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

ALTER TABLE users ADD COLUMN IF NOT EXISTS rpg_profile JSONB NOT NULL DEFAULT '{}'::jsonb;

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
