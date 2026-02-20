'use client';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  message: string;
  type: 'ok' | 'error' | 'info';
  show: boolean;
}

export default function Toast({ message, type, show }: Props) {
  const colors = {
    ok: 'border-neon-green/40 bg-neon-green/10 text-neon-green',
    error: 'border-neon-pink/40 bg-neon-pink/10 text-neon-pink',
    info: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan',
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-xs ${colors[type]}`}
        >
          {type === 'ok' && '✓ '}
          {type === 'error' && '⚠ '}
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
