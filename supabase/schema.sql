-- PostgreSQL schema for Vector Matching – Math in English
-- Ready for Supabase, Neon, Render PostgreSQL, or any PostgreSQL database.
-- (Note: server/db.mjs also creates this table automatically on startup.)

CREATE TABLE IF NOT EXISTS play_sessions (
  id TEXT PRIMARY KEY,
  player_name TEXT NOT NULL DEFAULT 'Guest',
  player_class TEXT NOT NULL DEFAULT '',
  date_iso TEXT NOT NULL,
  mode TEXT NOT NULL,
  levels_played TEXT NOT NULL,
  total_score INTEGER NOT NULL DEFAULT 0,
  correct_pairs INTEGER NOT NULL DEFAULT 0,
  mistakes INTEGER NOT NULL DEFAULT 0,
  accuracy_percent INTEGER NOT NULL DEFAULT 0,
  time_seconds INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  winner_team_name TEXT,
  team_summary TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_play_sessions_date_iso ON play_sessions (date_iso DESC);
CREATE INDEX IF NOT EXISTS idx_play_sessions_player_name ON play_sessions (player_name);
CREATE INDEX IF NOT EXISTS idx_play_sessions_player_class ON play_sessions (player_class);
