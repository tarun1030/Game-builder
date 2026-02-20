'use client';
import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogLine } from '@/lib/types';
import clsx from 'clsx';

const lineColors: Record<LogLine['kind'], string> = {
  phase: 'text-neon-cyan font-bold',
  success: 'text-neon-green',
  error: 'text-neon-pink',
  highlight: 'text-neon-amber',
  dim: 'text-gray-dim',
  default: 'text-gray-mid',
};

interface Props {
  lines: LogLine[];
  onClear: () => void;
}

export default function LogPanel({ lines, onClear }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);

  return (
    <div className="flex flex-col bg-surface border border-border rounded-2xl overflow-hidden h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
          <h3 className="font-display font-semibold text-sm text-off-white tracking-tight">Build Log</h3>
        </div>
        <button
          onClick={onClear}
          className="text-[9px] font-mono text-gray-dim hover:text-gray-mid uppercase tracking-widest transition-colors px-2 py-1 border border-border hover:border-border-lit rounded"
        >
          Clear
        </button>
      </div>

      {/* Log output */}
      <div
        ref={ref}
        className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed flex flex-col gap-0.5"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#282828 transparent' }}
      >
        <AnimatePresence initial={false}>
          {lines.map(line => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.1 }}
              className={clsx('whitespace-pre-wrap break-all', lineColors[line.kind])}
            >
              {line.text || '\u00A0'}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Scan line effect */}
      <div className="relative h-0 overflow-visible pointer-events-none">
        <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-neon-green/20 to-transparent animate-scan opacity-30" />
      </div>
    </div>
  );
}
