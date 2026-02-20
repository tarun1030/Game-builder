import { LogLine, WsServerMessage } from './types';

let idCounter = 0;
export const uid = () => `id_${++idCounter}_${Date.now()}`;

export function classifyLogLine(text: string): LogLine['kind'] {
  if (text.startsWith('====') || text.includes('PHASE')) return 'phase';
  if (text.startsWith('✅') || text.startsWith('✓')) return 'success';
  if (text.toLowerCase().includes('error') || text.startsWith('⚠')) return 'error';
  if (text.startsWith('#') || text.startsWith('[')) return 'highlight';
  if (text.trim() === '' || text.startsWith('  ')) return 'dim';
  return 'default';
}

export function detectPhase(msg: string): string | null {
  if (msg.includes('PHASE 1') || msg.includes('CLARIFICATION')) return 'CLARIFY';
  if (msg.includes('PHASE 2') || msg.includes('PLANNING')) return 'PLAN';
  if (msg.includes('PHASE 3') || msg.includes('GENERATION')) return 'BUILD';
  if (msg.includes('PHASE 4') || msg.includes('VALIDATION')) return 'VALIDATE';
  if (msg.includes('SUCCESSFULLY GENERATED')) return 'DONE';
  return null;
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

export function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n) + '…' : s;
}

export const GAME_EMOJIS = ['🚀','🎯','🐍','🏰','⚔️','🎲','🌌','🔫','🧩','🏎️','🌊','🔮','🦖','💎','🛸'];
