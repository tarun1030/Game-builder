'use client';
import { useState, useRef, useCallback } from 'react';
import { ChatMessage, LogLine, WsServerMessage } from '@/lib/types';
import { uid, classifyLogLine, detectPhase } from '@/lib/utils';
import { WS_BASE } from '@/lib/api';

type BuildState = 'idle' | 'connecting' | 'running' | 'waiting_answers' | 'done' | 'error';

export function useBuildSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, setBuildState] = useState<BuildState>('idle');
  const [phase, setPhase] = useState<string>('IDLE');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: uid(),
      role: 'ai',
      content: "Welcome! Enter a game name and describe what you want to build. I'll ask a few questions, then generate your game. 🎮",
    },
  ]);
  const [logLines, setLogLines] = useState<LogLine[]>([
    { id: uid(), text: '# Build log appears here...', kind: 'dim' },
  ]);
  const [completedGameName, setCompletedGameName] = useState<string | null>(null);
  const [pendingQuestions, setPendingQuestions] = useState<string[]>([]);

  const addLog = useCallback((text: string) => {
    setLogLines(prev => [...prev, { id: uid(), text, kind: classifyLogLine(text) }]);
  }, []);

  const addChat = useCallback((msg: Omit<ChatMessage, 'id'>) => {
    setChatMessages(prev => [...prev, { ...msg, id: uid() }]);
  }, []);

  const clearLog = useCallback(() => {
    setLogLines([{ id: uid(), text: '# Build started...', kind: 'dim' }]);
  }, []);

  const connect = useCallback(
    (gameName: string, prompt: string) => {
      if (wsRef.current) wsRef.current.close();
      clearLog();
      setBuildState('connecting');
      setPhase('CONNECTING');
      setCompletedGameName(null);

      addChat({ role: 'user', content: `**${gameName}**\n\n${prompt}` });

      const ws = new WebSocket(`${WS_BASE}/ws/build`);
      wsRef.current = ws;

      ws.onopen = () => {
        addLog('# WebSocket connected');
        setBuildState('running');
        ws.send(JSON.stringify({ type: 'start', game_name: gameName, prompt }));
      };

      ws.onmessage = (e: MessageEvent) => {
        const msg: WsServerMessage = JSON.parse(e.data);

        if (msg.type === 'status' && msg.message) {
          addLog(msg.message);
          const detected = detectPhase(msg.message);
          if (detected) setPhase(detected);
        } else if (msg.type === 'questions' && msg.questions) {
          setPendingQuestions(msg.questions);
          setBuildState('waiting_answers');
          addChat({
            role: 'ai',
            content: `I have ${msg.questions.length} question${msg.questions.length > 1 ? 's' : ''} to build exactly what you want:`,
            isQuestion: true,
            questions: msg.questions,
          });
        } else if (msg.type === 'done') {
          setPhase('DONE');
          setBuildState('done');
          setCompletedGameName(msg.game_name || gameName);
          addChat({ role: 'ai', content: '✅ **Game built successfully!** Click **Start Game** to play.' });
        } else if (msg.type === 'error') {
          setPhase('ERROR');
          setBuildState('error');
          addLog(`ERROR: ${msg.message}`);
          addChat({ role: 'ai', content: `⚠️ Error: ${msg.message}` });
        }
      };

      ws.onerror = () => {
        addLog('# WebSocket error — is the server running?');
        addChat({ role: 'ai', content: `⚠️ Cannot connect to server. Make sure it's running at ${WS_BASE}` });
        setBuildState('error');
        setPhase('ERROR');
      };

      ws.onclose = () => {
        addLog('# Connection closed');
        if (wsRef.current === ws) wsRef.current = null;
      };
    },
    [addLog, addChat, clearLog]
  );

  const sendAnswers = useCallback(
    (answers: string[]) => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
      const combined = pendingQuestions.map((q, i) => `Q: ${q}\nA: ${answers[i]}`).join('\n\n');
      addChat({ role: 'user', content: combined });
      wsRef.current.send(JSON.stringify({ type: 'answer', answers }));
      setBuildState('running');
      setPendingQuestions([]);
    },
    [pendingQuestions, addChat]
  );

  const reset = useCallback(() => {
    if (wsRef.current) wsRef.current.close();
    setBuildState('idle');
    setPhase('IDLE');
    setCompletedGameName(null);
    setPendingQuestions([]);
    setChatMessages([
      {
        id: uid(),
        role: 'ai',
        content: "Welcome! Enter a game name and describe what you want to build. I'll ask a few questions, then generate your game. 🎮",
      },
    ]);
    clearLog();
  }, [clearLog]);

  return {
    state,
    phase,
    chatMessages,
    logLines,
    completedGameName,
    pendingQuestions,
    connect,
    sendAnswers,
    reset,
  };
}
