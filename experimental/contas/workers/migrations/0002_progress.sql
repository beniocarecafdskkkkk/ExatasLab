-- EXPERIMENTAL ONLY. Apply solely to the dedicated auth pilot D1 after review.
-- Never run this migration against a public or existing student database without approval.
CREATE TABLE IF NOT EXISTS auth_progress (
  user_id TEXT PRIMARY KEY REFERENCES auth_users(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL CHECK (revision > 0),
  snapshot_json TEXT NOT NULL CHECK (length(snapshot_json) <= 262144),
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_progress_updated_at ON auth_progress(updated_at);
