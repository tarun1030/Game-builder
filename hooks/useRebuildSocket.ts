'use client';
import { useState, useRef, useCallback } from 'react';
import { WsServerMessage } from '@/lib/types';
import { WS_BASE } from '@/lib/api';
import { triggerRebuild } from '@/lib/api';

type RebuildState = 'idle' | 'triggering' | 'running' | 'done' | 'error';

export function useRebuildSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, setState] = useState<RebuildState>('idle');
  const [lastLog, setLastLog] = useState<string>('');

  const rebuild = useCallback(async (gameName: string, onDone?: () => void) => {
    setState('triggering');
    setLastLog('Triggering rebuild...');

    try {
      const data = await triggerRebuild(gameName);
      setState('running');
      setLastLog('Connecting to build stream...');

      if (wsRef.current) wsRef.current.close();
      const ws = new WebSocket(`${WS_BASE}${data.ws_url}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setLastLog('Connected — starting...');
        ws.send(JSON.stringify({ type: 'start' }));
      };

      ws.onmessage = (e: MessageEvent) => {
        const msg: WsServerMessage = JSON.parse(e.data);
        if (msg.type === 'status' && msg.message) {
          setLastLog(msg.message);
        } else if (msg.type === 'done') {
          setState('done');
          setLastLog('✅ Rebuild complete!');
          setTimeout(() => {
            setState('idle');
            onDone?.();
          }, 1500);
        } else if (msg.type === 'error') {
          setState('error');
          setLastLog(`⚠ ${msg.message}`);
        }
      };

      ws.onerror = () => {
        setState('error');
        setLastLog('WebSocket error during rebuild');
      };
    } catch (err: unknown) {
      setState('error');
      setLastLog(err instanceof Error ? err.message : 'Trigger failed');
    }
  }, []);

  const cancel = useCallback(() => {
    wsRef.current?.close();
    setState('idle');
    setLastLog('');
  }, []);

  return { state, lastLog, rebuild, cancel };
}
