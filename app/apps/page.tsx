'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Game } from '@/lib/types';
import { getGames } from '@/lib/api';
import GameCard from '@/components/GameCard';
import GameOverlay from '@/components/GameOverlay';
import NeonButton from '@/components/ui/NeonButton';
import { useRebuildSocket } from '@/hooks/useRebuildSocket';

export default function AppsPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overlay, setOverlay] = useState<{ name: string; title: string } | null>(null);
  const { rebuild } = useRebuildSocket();

  const loadGames = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getGames();
      setGames(data.games || []);
    } catch {
      setError('Could not reach the server. Make sure it\'s running at http://localhost:8000');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  const handlePlay = (game: Game) => {
    setOverlay({ name: game.game_name, title: game.title || game.game_name });
  };

  const handleRebuild = (gameName: string) => {
    rebuild(gameName, () => loadGames());
  };

  return (
    <>
      {/* Background */}
      <div
        className="fixed inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute top-0 right-0 w-[600px] h-[500px] opacity-8"
          style={{ background: 'radial-gradient(ellipse at top right, #00f5ff 0%, transparent 65%)' }}
        />
      </div>

      <div className="relative z-10 p-8 max-w-[1400px] mx-auto">
        {/* Page header */}
        <motion.div
          className="flex flex-col items-center justify-center mb-10 gap-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center">
            <h1 className="font-display font-black text-4xl sm:text-5xl text-off-white tracking-tighter mb-1">
              My <span className="text-neon-cyan neon-text-cyan">Games</span>
            </h1>
            <p className="text-xs font-mono text-gray-dim">
              {games.length} game{games.length !== 1 ? 's' : ''} created
            </p>
          </div>
          <NeonButton variant="ghost" size="sm" onClick={loadGames} loading={loading}>
            ↻ Refresh
          </NeonButton>
        </motion.div>

        {/* States */}
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid grid-cols-3 gap-5"
            >
              {[0, 1, 2].map(i => (
                <div key={i} className="h-64 bg-surface border border-border rounded-2xl animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </motion.div>
          )}

          {error && !loading && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 gap-4"
            >
              <span className="text-4xl">⚠️</span>
              <h3 className="font-display font-bold text-xl text-off-white">Server Unreachable</h3>
              <p className="text-xs font-mono text-gray-dim text-center max-w-sm">{error}</p>
              <NeonButton variant="cyan" onClick={loadGames}>Try Again</NeonButton>
            </motion.div>
          )}

          {!loading && !error && games.length === 0 && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 gap-4"
            >
              <div className="text-6xl mb-2">🎮</div>
              <h3 className="font-display font-bold text-2xl text-off-white tracking-tight">No games yet</h3>
              <p className="text-sm font-mono text-gray-dim">Head to the Builder tab and create your first game!</p>
              <NeonButton variant="green" onClick={() => (window.location.href = '/builder')}>
                Go to Builder →
              </NeonButton>
            </motion.div>
          )}

          {!loading && !error && games.length > 0 && (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid gap-5"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}
            >
              {games.map((game, i) => (
                <GameCard key={game.game_name} game={game} index={i} onPlay={handlePlay} onRebuild={handleRebuild} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <GameOverlay
        gameName={overlay?.name ?? null}
        gameTitle={overlay?.title ?? ''}
        onClose={() => setOverlay(null)}
        onRebuilt={loadGames}
      />
    </>
  );
}
