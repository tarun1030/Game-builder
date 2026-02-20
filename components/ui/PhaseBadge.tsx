'use client';
import { motion, AnimatePresence } from 'framer-motion';

const phaseColors: Record<string, string> = {
  IDLE: 'text-gray-mid border-border',
  CONNECTING: 'text-neon-amber border-neon-amber/40 bg-neon-amber/5',
  CLARIFY: 'text-neon-cyan border-neon-cyan/40 bg-neon-cyan/5',
  PLAN: 'text-neon-amber border-neon-amber/40 bg-neon-amber/5',
  BUILD: 'text-neon-green border-neon-green/40 bg-neon-green/5',
  VALIDATE: 'text-neon-pink border-neon-pink/40 bg-neon-pink/5',
  DONE: 'text-neon-green border-neon-green/60 bg-neon-green/10 shadow-[0_0_10px_rgba(57,255,20,0.2)]',
  ERROR: 'text-neon-pink border-neon-pink/60 bg-neon-pink/10',
};

const pulsing = new Set(['CONNECTING', 'CLARIFY', 'PLAN', 'BUILD', 'VALIDATE']);

export default function PhaseBadge({ phase }: { phase: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={phase}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={`inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest font-mono font-bold px-2.5 py-1 rounded-full border ${phaseColors[phase] || 'text-gray-mid border-border'}`}
      >
        {pulsing.has(phase) && (
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
        )}
        {phase}
      </motion.span>
    </AnimatePresence>
  );
}
