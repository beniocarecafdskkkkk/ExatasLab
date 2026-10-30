-- New, isolated pilot database. Never apply to the Python database or production.
CREATE TABLE auth_users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE);
CREATE TABLE auth_challenges (
 email TEXT PRIMARY KEY, id TEXT NOT NULL, digest TEXT NOT NULL,
 expires INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
 sent INTEGER NOT NULL, ready INTEGER NOT NULL DEFAULT 0, claim TEXT
);
CREATE TABLE auth_sessions (
 digest TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
 expires INTEGER NOT NULL
);
CREATE INDEX auth_sessions_expiry ON auth_sessions(expires);
CREATE TABLE auth_limits (bucket TEXT PRIMARY KEY, start INTEGER NOT NULL, count INTEGER NOT NULL);
