import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import {
  deleteAllPlaySessions,
  getDatabaseDriver,
  getPlayStats,
  initDatabase,
  insertPlaySession,
  listPlaySessions,
} from './db.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.use(express.json({ limit: '256kb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: {
      driver: getDatabaseDriver(),
      ready: true,
    },
    timestamp: new Date().toISOString(),
  });
});

// List all player game sessions (newest first)
app.get('/api/plays', async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 200;
    const plays = await listPlaySessions(limit);
    res.json({
      ok: true,
      driver: getDatabaseDriver(),
      plays,
    });
  } catch (err) {
    console.error('[GET /api/plays] error:', err);
    res.status(500).json({ ok: false, error: 'Failed to load play sessions.' });
  }
});

// Save a new player game session into the database
app.post('/api/plays', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid request body.' });
      return;
    }
    const saved = await insertPlaySession(req.body);
    res.status(201).json({
      ok: true,
      driver: getDatabaseDriver(),
      play: saved,
    });
  } catch (err) {
    console.error('[POST /api/plays] error:', err);
    res.status(500).json({ ok: false, error: 'Failed to save play session.' });
  }
});

// Clear all saved sessions (Teacher Mode)
app.delete('/api/plays', async (_req, res) => {
  try {
    await deleteAllPlaySessions();
    res.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/plays] error:', err);
    res.status(500).json({ ok: false, error: 'Failed to clear play sessions.' });
  }
});

// Aggregate statistics
app.get('/api/stats', async (_req, res) => {
  try {
    const stats = await getPlayStats();
    res.json({ ok: true, driver: getDatabaseDriver(), stats });
  } catch (err) {
    console.error('[GET /api/stats] error:', err);
    res.status(500).json({ ok: false, error: 'Failed to fetch stats.' });
  }
});

// Serve built production frontend (dist/) when available
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

async function start() {
  const dbInfo = await initDatabase();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[Vector Matching Web Server] Running on http://0.0.0.0:${PORT} | DB: ${dbInfo.driver} (${dbInfo.location})`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
