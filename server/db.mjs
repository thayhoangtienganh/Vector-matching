import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_SQLITE_PATH = path.resolve(__dirname, 'data', 'vector_matching.sqlite');

const CREATE_TABLE_SQL = `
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
`;

let driver = 'sqlite';
let sqliteDb = null;
let sqlitePath = process.env.SQLITE_PATH || DEFAULT_SQLITE_PATH;
let pgPool = null;

function persistSqliteToDisk() {
  if (!sqliteDb) return;
  const dir = path.dirname(sqlitePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const binary = sqliteDb.export();
  const tmpPath = `${sqlitePath}.tmp`;
  fs.writeFileSync(tmpPath, Buffer.from(binary));
  fs.renameSync(tmpPath, sqlitePath);
}

function rowToRecord(row) {
  let levelsPlayed = [1];
  try {
    const parsed = JSON.parse(row.levels_played);
    if (Array.isArray(parsed)) levelsPlayed = parsed;
  } catch {
    // keep default
  }

  let teamSummary = undefined;
  if (row.team_summary) {
    try {
      const parsed = JSON.parse(row.team_summary);
      if (Array.isArray(parsed)) teamSummary = parsed;
    } catch {
      // ignore
    }
  }

  return {
    id: String(row.id),
    playerName: String(row.player_name || 'Guest'),
    playerClass: String(row.player_class || ''),
    dateIso: String(row.date_iso),
    mode: String(row.mode),
    levelsPlayed,
    totalScore: Number(row.total_score) || 0,
    correctPairs: Number(row.correct_pairs) || 0,
    mistakes: Number(row.mistakes) || 0,
    accuracyPercent: Number(row.accuracy_percent) || 0,
    timeSeconds: Number(row.time_seconds) || 0,
    stars: Number(row.stars) || 0,
    winnerTeamName: row.winner_team_name ? String(row.winner_team_name) : undefined,
    teamSummary,
  };
}

export async function initDatabase() {
  if (process.env.DATABASE_URL) {
    driver = 'postgres';
    const isLocalPg =
      process.env.DATABASE_URL.includes('localhost') ||
      process.env.DATABASE_URL.includes('127.0.0.1');

    pgPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isLocalPg ? false : { rejectUnauthorized: false },
    });

    await pgPool.query(CREATE_TABLE_SQL);
    await pgPool.query(
      `ALTER TABLE play_sessions ADD COLUMN IF NOT EXISTS player_class TEXT NOT NULL DEFAULT ''`
    );
    return { driver: 'postgres', location: 'DATABASE_URL' };
  }

  driver = 'sqlite';
  const SQL = await initSqlJs();
  if (fs.existsSync(sqlitePath)) {
    const fileBuffer = fs.readFileSync(sqlitePath);
    sqliteDb = new SQL.Database(fileBuffer);
  } else {
    sqliteDb = new SQL.Database();
  }
  sqliteDb.run(CREATE_TABLE_SQL);
  // Migrate older SQLite tables safely if player_class column is missing
  const infoRes = sqliteDb.exec('PRAGMA table_info(play_sessions)');
  const existingCols = new Set(
    (infoRes[0]?.values || []).map((row) => String(row[1]))
  );
  if (!existingCols.has('player_class')) {
    sqliteDb.run(`ALTER TABLE play_sessions ADD COLUMN player_class TEXT NOT NULL DEFAULT ''`);
  }
  persistSqliteToDisk();
  return { driver: 'sqlite', location: sqlitePath };
}

export function getDatabaseDriver() {
  return driver;
}

export async function insertPlaySession(input) {
  const id = String(input.id || `play-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`).slice(0, 80);
  const playerName = String(input.playerName || input.winnerTeamName || 'Guest').trim().slice(0, 60) || 'Guest';
  const playerClass = String(input.playerClass || '').trim().slice(0, 30);
  const dateIso = String(input.dateIso || new Date().toISOString()).slice(0, 40);
  const mode = ['practice', 'challenge', 'battle'].includes(input.mode) ? input.mode : 'practice';
  const levelsPlayed = Array.isArray(input.levelsPlayed)
    ? input.levelsPlayed.filter((n) => [1, 2, 3, 4].includes(Number(n))).map(Number)
    : [1];
  const totalScore = Math.max(0, Math.min(100000, Math.round(Number(input.totalScore) || 0)));
  const correctPairs = Math.max(0, Math.min(1000, Math.round(Number(input.correctPairs) || 0)));
  const mistakes = Math.max(0, Math.min(10000, Math.round(Number(input.mistakes) || 0)));
  const accuracyPercent = Math.max(0, Math.min(100, Math.round(Number(input.accuracyPercent) || 0)));
  const timeSeconds = Math.max(0, Math.min(86400, Math.round(Number(input.timeSeconds) || 0)));
  const stars = Math.max(0, Math.min(3, Math.round(Number(input.stars) || 0)));
  const winnerTeamName = input.winnerTeamName ? String(input.winnerTeamName).trim().slice(0, 60) : null;
  const teamSummary = Array.isArray(input.teamSummary) ? JSON.stringify(input.teamSummary) : null;
  const createdAt = new Date().toISOString();

  const levelsJson = JSON.stringify(levelsPlayed.length ? levelsPlayed : [1]);

  if (driver === 'postgres' && pgPool) {
    await pgPool.query(
      `INSERT INTO play_sessions (
        id, player_name, player_class, date_iso, mode, levels_played,
        total_score, correct_pairs, mistakes, accuracy_percent,
        time_seconds, stars, winner_team_name, team_summary, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      ON CONFLICT (id) DO UPDATE SET
        player_name = EXCLUDED.player_name,
        player_class = EXCLUDED.player_class,
        date_iso = EXCLUDED.date_iso,
        levels_played = EXCLUDED.levels_played,
        total_score = EXCLUDED.total_score,
        correct_pairs = EXCLUDED.correct_pairs,
        mistakes = EXCLUDED.mistakes,
        accuracy_percent = EXCLUDED.accuracy_percent,
        time_seconds = EXCLUDED.time_seconds,
        stars = EXCLUDED.stars`,
      [
        id,
        playerName,
        playerClass,
        dateIso,
        mode,
        levelsJson,
        totalScore,
        correctPairs,
        mistakes,
        accuracyPercent,
        timeSeconds,
        stars,
        winnerTeamName,
        teamSummary,
        createdAt,
      ]
    );
  } else if (sqliteDb) {
    sqliteDb.run(
      `INSERT OR REPLACE INTO play_sessions (
        id, player_name, player_class, date_iso, mode, levels_played,
        total_score, correct_pairs, mistakes, accuracy_percent,
        time_seconds, stars, winner_team_name, team_summary, created_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id,
        playerName,
        playerClass,
        dateIso,
        mode,
        levelsJson,
        totalScore,
        correctPairs,
        mistakes,
        accuracyPercent,
        timeSeconds,
        stars,
        winnerTeamName,
        teamSummary,
        createdAt,
      ]
    );
    persistSqliteToDisk();
  }

  return rowToRecord({
    id,
    player_name: playerName,
    player_class: playerClass,
    date_iso: dateIso,
    mode,
    levels_played: levelsJson,
    total_score: totalScore,
    correct_pairs: correctPairs,
    mistakes,
    accuracy_percent: accuracyPercent,
    time_seconds: timeSeconds,
    stars,
    winner_team_name: winnerTeamName,
    team_summary: teamSummary,
  });
}

export async function listPlaySessions(limit = 200) {
  const safeLimit = Math.max(1, Math.min(500, Math.round(Number(limit) || 200)));

  if (driver === 'postgres' && pgPool) {
    const res = await pgPool.query(
      `SELECT * FROM play_sessions ORDER BY date_iso DESC, created_at DESC LIMIT $1`,
      [safeLimit]
    );
    return res.rows.map(rowToRecord);
  }

  if (sqliteDb) {
    const stmt = sqliteDb.prepare(
      `SELECT * FROM play_sessions ORDER BY date_iso DESC, created_at DESC LIMIT ?`
    );
    stmt.bind([safeLimit]);
    const rows = [];
    while (stmt.step()) {
      rows.push(rowToRecord(stmt.getAsObject()));
    }
    stmt.free();
    return rows;
  }

  return [];
}

export async function deleteAllPlaySessions() {
  if (driver === 'postgres' && pgPool) {
    await pgPool.query('DELETE FROM play_sessions');
    return;
  }
  if (sqliteDb) {
    sqliteDb.run('DELETE FROM play_sessions');
    persistSqliteToDisk();
  }
}

export async function getPlayStats() {
  const plays = await listPlaySessions(500);
  const uniquePlayers = new Set(plays.map((p) => p.playerName.toLowerCase())).size;
  const totalPlays = plays.length;
  const avgAccuracy =
    totalPlays > 0
      ? Math.round(plays.reduce((sum, p) => sum + p.accuracyPercent, 0) / totalPlays)
      : 0;
  const topScore = plays.reduce((max, p) => Math.max(max, p.totalScore), 0);

  return {
    totalPlays,
    uniquePlayers,
    avgAccuracy,
    topScore,
  };
}
