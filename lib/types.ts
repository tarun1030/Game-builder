export interface Game {
  game_name: string;
  prompt: string;
  phase: 'CLARIFY' | 'PLAN' | 'EXECUTE' | 'VALIDATE' | 'DONE';
  title: string;
  has_files: boolean;
}

export interface ApiKeyStatus {
  connected: boolean;
  key_preview?: string;
  reason?: string;
}

export type WsMessageType = 'status' | 'questions' | 'done' | 'error';
export type WsClientType = 'start' | 'answer';

export interface WsServerMessage {
  type: WsMessageType;
  message?: string;
  questions?: string[];
  game_name?: string;
}

export interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  content: string;
  isQuestion?: boolean;
  questions?: string[];
}

export interface LogLine {
  id: string;
  text: string;
  kind: 'default' | 'phase' | 'success' | 'error' | 'highlight' | 'dim';
}
