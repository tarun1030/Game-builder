'use client';
import { motion } from 'framer-motion';
import { Game } from '@/lib/types';
import { GAME_EMOJIS, truncate } from '@/lib/utils';
import NeonButton from './ui/NeonButton';

interface Props {
  game: Game;
  index: number;
  onPlay: (game: Game) => void;
  onRebuild: (gameName: string) => void;
}

export default function GameCard({ game, index, onPlay, onRebuild }: Props) {
  const emoji = GAME_EMOJIS[index % GAME_EMOJIS.length];
  const isDone = game.phase === 'DONE' && game.has_files;

  const phaseStyle = isDone
    ? 'text-neon-green border-neon-green/30 bg-neon-green/5'
    : 'text-neon-amber border-neon-amber/30 bg-neon-amber/5';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => isDone && onPlay(game)}
      className={`group flex flex-col bg-surface border border-border rounded-2xl overflow-hidden transition-all duration-300 ${
        isDone
          ? 'cursor-pointer hover:border-neon-green/40 hover:shadow-[0_0_30px_rgba(57,255,20,0.08)]'
          : 'cursor-default'
      }`}
    >
      {/* Thumbnail */}
      <div className="relative h-36 flex items-center justify-center bg-surface2 overflow-hidden">
        {/* Grid pattern background */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'linear-gradient(rgba(57,255,20,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(57,255,20,0.05) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        {/* Radial glow */}
        <div className="absolute inset-0 bg-radial-glow opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <span className="text-5xl relative z-10 select-none">{emoji}</span>
        {/* Bottom gradient */}
        <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-surface2 to-transparent" />
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="font-display font-bold text-base text-off-white tracking-tight mb-1">
            {game.title || game.game_name}
          </h3>
          <p className="text-[11px] font-mono text-gray-dim leading-relaxed line-clamp-2">
            {truncate(game.prompt || '', 100)}
          </p>
        </div>

        <div className="flex items-center gap-2 mt-auto">
          <span
            className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 border rounded-sm flex-1 text-center ${phaseStyle}`}
          >
            {isDone ? '● Playable' : game.phase}
          </span>
          <NeonButton
            variant="ghost"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              onRebuild(game.game_name);
            }}
            className="shrink-0"
          >
            ↻
          </NeonButton>
        </div>
      </div>
    </motion.div>
  );
}
