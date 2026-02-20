import { ApiKeyStatus, Game } from './types';

const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';
export const WS_BASE = process.env.NEXT_PUBLIC_WS_BASE || 'ws://localhost:8000';

// ── Settings ────────────────────────────────────────────────
export async function getApiKeyStatus(): Promise<ApiKeyStatus> {
  const res = await fetch(`${BASE}/api/settings/api-key/status`);
  return res.json();
}

export async function saveApiKey(api_key: string): Promise<{ status?: string; detail?: string }> {
  const res = await fetch(`${BASE}/api/settings/api-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key }),
  });
  return res.json();
}

// ── Games ───────────────────────────────────────────────────
export async function getGames(): Promise<{ games: Game[] }> {
  const res = await fetch(`${BASE}/api/games`);
  return res.json();
}

export async function getGame(game_name: string): Promise<Game> {
  const res = await fetch(`${BASE}/api/games/${game_name}`);
  return res.json();
}

export function getPlayUrl(game_name: string): string {
  return `${BASE}/api/games/${game_name}/play`;
}

export async function triggerRebuild(
  game_name: string
): Promise<{ game_name: string; ws_url: string; message: string }> {
  const res = await fetch(`${BASE}/api/games/${game_name}/trigger`, {
    method: 'POST',
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Trigger failed');
  }
  return res.json();
}

export async function healthCheck(): Promise<{ status: string }> {
  const res = await fetch(`${BASE}/health`);
  return res.json();
}
