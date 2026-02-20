'use client';
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '@/lib/types';
import PhaseBadge from './ui/PhaseBadge';
import NeonButton from './ui/NeonButton';
import { NeonInput, NeonTextarea } from './ui/NeonInput';
import { slugify } from '@/lib/utils';

interface Props {
  messages: ChatMessage[];
  phase: string;
  buildState: string;
  pendingQuestions: string[];
  onBuild: (gameName: string, prompt: string) => void;
  onAnswers: (answers: string[]) => void;
  onStartGame: () => void;
  onReset: () => void;
  completedGameName: string | null;
}

export default function ChatPanel({
  messages,
  phase,
  buildState,
  pendingQuestions,
  onBuild,
  onAnswers,
  onStartGame,
  onReset,
  completedGameName,
}: Props) {
  const msgsRef = useRef<HTMLDivElement>(null);
  const [gameName, setGameName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (pendingQuestions.length > 0) {
      setAnswers(new Array(pendingQuestions.length).fill(''));
    }
  }, [pendingQuestions]);

  const handleBuild = () => {
    const name = slugify(gameName) || 'my_game';
    setGameName(name);
    onBuild(name, prompt);
  };

  const handleAnswers = () => {
    if (answers.some(a => !a.trim())) return;
    onAnswers(answers.map(a => a.trim()));
    setAnswers([]);
  };

  const isBusy = buildState === 'connecting' || buildState === 'running';
  const isWaiting = buildState === 'waiting_answers';
  const isDone = buildState === 'done';
  const isIdle = buildState === 'idle' || buildState === 'error';

  return (
    <div className="flex flex-col bg-surface border border-border rounded-2xl overflow-hidden h-full">
      {/* Panel header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
        <h3 className="font-display font-semibold text-sm text-off-white tracking-tight">
          Build Console
        </h3>
        <div className="flex items-center gap-3">
          <PhaseBadge phase={phase} />
          {!isIdle && (
            <button
              onClick={onReset}
              className="text-[10px] font-mono text-gray-dim hover:text-gray-mid uppercase tracking-widest transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={msgsRef}
        className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scroll-smooth"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#282828 transparent' }}
      >
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex flex-col gap-1.5 max-w-[88%] ${msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
            >
              <span className={`text-[9px] font-mono uppercase tracking-widest ${msg.role === 'ai' ? 'text-neon-green' : 'text-gray-mid'}`}>
                {msg.role === 'ai' ? 'AI' : 'You'}
              </span>
              <div
                className={`px-4 py-3 rounded-xl text-[13px] font-mono leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'ai'
                    ? 'bg-surface2 border border-border text-gray-bright rounded-tl-sm'
                    : 'bg-neon-green/8 border border-neon-green/25 text-neon-green/90 rounded-tr-sm text-right'
                }`}
                dangerouslySetInnerHTML={{
                  __html: msg.content
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-neon-green">$1</strong>')
                    .replace(/\n/g, '<br/>'),
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isBusy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="self-start flex items-center gap-1.5 px-4 py-3 bg-surface2 border border-border rounded-xl rounded-tl-sm"
          >
            {[0, 1, 2].map(i => (
              <motion.span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-neon-green"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
              />
            ))}
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border px-6 py-5 shrink-0 flex flex-col gap-3">
        <AnimatePresence mode="wait">
          {/* IDLE / ERROR → Show build form */}
          {isIdle && (
            <motion.div key="build-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-3">
              <div className="flex gap-2">
                <NeonInput
                  value={gameName}
                  onChange={e => setGameName(e.target.value)}
                  placeholder="game_name"
                  className="text-xs"
                />
              </div>
              <NeonTextarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Describe your game... (e.g. a space shooter where the player dodges asteroids)"
                rows={3}
                className="text-xs"
                onKeyDown={e => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleBuild();
                }}
              />
              <NeonButton
                variant="green"
                size="md"
                className="w-full"
                onClick={handleBuild}
                disabled={!gameName.trim() || !prompt.trim()}
              >
                ▶ Build Game
              </NeonButton>
            </motion.div>
          )}

          {/* WAITING ANSWERS → Show Q&A form */}
          {isWaiting && pendingQuestions.length > 0 && (
            <motion.div key="answer-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-3">
              {pendingQuestions.map((q, i) => (
                <div key={i} className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono text-gray-mid uppercase tracking-wider">
                    {i + 1}. {q}
                  </span>
                  <NeonTextarea
                    accent="cyan"
                    value={answers[i] || ''}
                    onChange={e => setAnswers(prev => { const a = [...prev]; a[i] = e.target.value; return a; })}
                    placeholder="Your answer..."
                    rows={2}
                    className="text-xs"
                  />
                </div>
              ))}
              <NeonButton
                variant="cyan"
                size="md"
                className="w-full"
                onClick={handleAnswers}
                disabled={answers.some(a => !a.trim())}
              >
                Send Answers ▶
              </NeonButton>
            </motion.div>
          )}

          {/* RUNNING → Show progress hint */}
          {isBusy && (
            <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-[11px] font-mono text-gray-dim text-center py-2 animate-pulse-slow"
            >
              Building your game... watch the log →
            </motion.div>
          )}

          {/* DONE → Show start game button */}
          {isDone && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-2">
              <NeonButton variant="green" size="lg" className="w-full animate-glow-green" onClick={onStartGame}>
                🎮 Start Game
              </NeonButton>
              <NeonButton variant="ghost" size="sm" className="w-full" onClick={onReset}>
                Build Another
              </NeonButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
