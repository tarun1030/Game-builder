'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useBuildSocket } from '@/hooks/useBuildSocket';
import ChatPanel from '@/components/ChatPanel';
import LogPanel from '@/components/LogPanel';
import GameOverlay from '@/components/GameOverlay';

export default function BuilderPage() {
  const {
    state,
    phase,
    chatMessages,
    logLines,
    completedGameName,
    pendingQuestions,
    connect,
    sendAnswers,
    reset,
  } = useBuildSocket();

  const [overlay, setOverlay] = useState<{ name: string; title: string } | null>(null);

  const handleStartGame = () => {
    if (completedGameName) {
      setOverlay({ name: completedGameName, title: completedGameName });
    }
  };

  return (
    <>
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(57,255,20,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(57,255,20,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      {/* Radial glow center */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(ellipse at center, #39ff14 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 p-6 h-[calc(100vh-60px)]">
        <motion.div
          className="h-full grid gap-5"
          style={{ gridTemplateColumns: '1fr 360px' }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {/* Chat / Build form */}
          <ChatPanel
            messages={chatMessages}
            phase={phase}
            buildState={state}
            pendingQuestions={pendingQuestions}
            onBuild={connect}
            onAnswers={sendAnswers}
            onStartGame={handleStartGame}
            onReset={reset}
            completedGameName={completedGameName}
          />

          {/* Log panel */}
          <LogPanel
            lines={logLines}
            onClear={() => {
              /* handled inside hook via reset */
            }}
          />
        </motion.div>
      </div>

      <GameOverlay
        gameName={overlay?.name ?? null}
        gameTitle={overlay?.title ?? ''}
        onClose={() => setOverlay(null)}
      />
    </>
  );
}
