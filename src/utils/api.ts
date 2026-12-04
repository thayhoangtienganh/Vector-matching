import { GameHistoryRecord } from '../types/game';

export interface DatabaseStatus {
  connected: boolean;
  driver: 'sqlite' | 'postgres' | 'local';
}

const API_BASE =
  typeof window !== 'undefined' && window.location.protocol === 'file:'
    ? ''
    : '';

function isHttpContext(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  );
}

export async function fetchDatabasePlays(): Promise<{
  status: DatabaseStatus;
  plays: GameHistoryRecord[] | null;
}> {
  if (!isHttpContext()) {
    return { status: { connected: false, driver: 'local' }, plays: null };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${API_BASE}/api/plays?limit=200`, {
      method: 'GET',
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      return { status: { connected: false, driver: 'local' }, plays: null };
    }
    const data = await res.json();
    if (data?.ok && Array.isArray(data.plays)) {
      return {
        status: {
          connected: true,
          driver: data.driver === 'postgres' ? 'postgres' : 'sqlite',
        },
        plays: data.plays as GameHistoryRecord[],
      };
    }
    return { status: { connected: false, driver: 'local' }, plays: null };
  } catch {
    return { status: { connected: false, driver: 'local' }, plays: null };
  }
}

export async function savePlayToDatabase(
  record: GameHistoryRecord
): Promise<{ saved: boolean; driver: 'sqlite' | 'postgres' | 'local' }> {
  if (!isHttpContext()) {
    return { saved: false, driver: 'local' };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${API_BASE}/api/plays`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok) return { saved: false, driver: 'local' };
    const data = await res.json();
    return {
      saved: Boolean(data?.ok),
      driver: data?.driver === 'postgres' ? 'postgres' : 'sqlite',
    };
  } catch {
    return { saved: false, driver: 'local' };
  }
}

export async function clearDatabasePlays(): Promise<boolean> {
  if (!isHttpContext()) return false;
  try {
    const res = await fetch(`${API_BASE}/api/plays`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}
