'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NeonButton from './ui/NeonButton';
import { getPlayUrl } from '@/lib/api';
import { useRebuildSocket } from '@/hooks/useRebuildSocket';

interface Props {
  gameName: string | null;
  gameTitle: string;
  onClose: () => void;
  onRebuilt?: () => void;
}

const ZOOM_STEP = 0.1;
const ZOOM_MIN = 0.4;
const ZOOM_MAX = 2.0;
const ZOOM_DEFAULT = 1.0;

export default function GameOverlay({ gameName, gameTitle, onClose, onRebuilt }: Props) {
  const { state: rebuildState, lastLog, rebuild, cancel } = useRebuildSocket();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isOpen = !!gameName;

  const [zoom, setZoom] = useState(ZOOM_DEFAULT);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isWindowedFullscreen, setIsWindowedFullscreen] = useState(false);

  // Reset when game changes
  useEffect(() => {
    if (isOpen) {
      setZoom(ZOOM_DEFAULT);
      setIsNativeFullscreen(false);
      setIsWindowedFullscreen(false);
    }
  }, [gameName]); // eslint-disable-line

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Native fullscreen listener
  useEffect(() => {
    const onChange = () => setIsNativeFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const zoomIn    = useCallback(() => setZoom(z => Math.min(+(z + ZOOM_STEP).toFixed(2), ZOOM_MAX)), []);
  const zoomOut   = useCallback(() => setZoom(z => Math.max(+(z - ZOOM_STEP).toFixed(2), ZOOM_MIN)), []);
  const zoomReset = useCallback(() => setZoom(ZOOM_DEFAULT), []);

  const exitNativeFs  = useCallback(async () => {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
  }, []);
  const enterNativeFs = useCallback(async () => {
    await containerRef.current?.requestFullscreen().catch(() => {});
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        if (isNativeFullscreen) exitNativeFs();
        else if (isWindowedFullscreen) setIsWindowedFullscreen(false);
        else onClose();
        return;
      }
      if (e.key === '=' || e.key === '+') { e.preventDefault(); zoomIn(); }
      if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomOut(); }
      if (e.key === '0') { e.preventDefault(); zoomReset(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isNativeFullscreen, isWindowedFullscreen, onClose, zoomIn, zoomOut, zoomReset, exitNativeFs]);

  const handleRebuild = () => {
    if (!gameName) return;
    rebuild(gameName, () => {
      onRebuilt?.();
      if (frameRef.current) frameRef.current.src = getPlayUrl(gameName) + `?t=${Date.now()}`;
    });
  };

  const isRebuilding = rebuildState === 'triggering' || rebuildState === 'running';
  const fullMode = isNativeFullscreen || isWindowedFullscreen;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-md"
          onClick={(e) => { if (e.target === e.currentTarget && !fullMode) onClose(); }}
        >
          <motion.div
            ref={containerRef}
            initial={{ scale: 0.93, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="flex flex-col bg-surface border border-border"
            style={{
              width:        fullMode ? '100vw' : '92vw',
              height:       fullMode ? '100vh' : '92vh',
              borderRadius: fullMode ? 0 : 16,
              border:       fullMode ? 'none' : undefined,
              overflow:     'hidden',
              willChange:   'width, height',
              transition:   'width 0.25s ease, height 0.25s ease, border-radius 0.25s ease',
            }}
          >
            {/* ── Top bar ──────────────────────────────────── */}
            <div
              className="flex items-center justify-between px-4 border-b border-border bg-surface shrink-0"
              style={{ height: 50, minHeight: 50 }}
            >
              {/* Left: pulse dot + title */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <motion.span
                  className="w-2 h-2 rounded-full bg-neon-green shrink-0"
                  animate={{ boxShadow: ['0 0 4px #39ff14','0 0 14px #39ff14','0 0 4px #39ff14'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <h4 className="font-display font-bold text-off-white text-sm tracking-tight truncate max-w-[200px]">
                  {gameTitle}
                </h4>
              </div>

              {/* Center: zoom controls */}
              <div className="flex items-center gap-1">
                <button
                  onClick={zoomOut}
                  disabled={zoom <= ZOOM_MIN}
                  title="Zoom out (−)"
                  className="w-7 h-7 flex items-center justify-center font-mono text-base leading-none text-gray-mid hover:text-neon-green border border-border hover:border-neon-green/50 rounded-md transition-all disabled:opacity-25 disabled:cursor-not-allowed select-none"
                >−</button>

                <button
                  onClick={zoomReset}
                  title="Reset zoom (0)"
                  className="h-7 px-2 flex items-center justify-center font-mono text-[10px] tracking-wider text-gray-mid hover:text-neon-green border border-border hover:border-neon-green/50 rounded-md transition-all min-w-[46px] select-none"
                >
                  {Math.round(zoom * 100)}%
                </button>

                <button
                  onClick={zoomIn}
                  disabled={zoom >= ZOOM_MAX}
                  title="Zoom in (+)"
                  className="w-7 h-7 flex items-center justify-center font-mono text-base leading-none text-gray-mid hover:text-neon-green border border-border hover:border-neon-green/50 rounded-md transition-all disabled:opacity-25 disabled:cursor-not-allowed select-none"
                >+</button>
              </div>

              {/* Right: rebuild + fullscreen modes + close */}
              <div className="flex items-center gap-1.5 flex-1 justify-end">
                <NeonButton
                  variant="ghost"
                  size="sm"
                  onClick={handleRebuild}
                  loading={isRebuilding}
                  disabled={isRebuilding}
                >
                  ↻ Rebuild
                </NeonButton>

                {/* Windowed fullscreen toggle */}
                <button
                  onClick={() => setIsWindowedFullscreen(f => !f)}
                  title={isWindowedFullscreen ? 'Exit windowed fullscreen' : 'Expand to window'}
                  className="w-8 h-8 flex items-center justify-center text-gray-mid hover:text-neon-cyan border border-border hover:border-neon-cyan/40 rounded-lg transition-all duration-200 text-xs font-mono"
                >
                  {isWindowedFullscreen ? '⊟' : '⊞'}
                </button>

                {/* Native OS fullscreen */}
                <button
                  onClick={isNativeFullscreen ? exitNativeFs : enterNativeFs}
                  title={isNativeFullscreen ? 'Exit fullscreen (Esc)' : 'Native fullscreen'}
                  className="w-8 h-8 flex items-center justify-center text-gray-mid hover:text-neon-green border border-border hover:border-neon-green/40 rounded-lg transition-all duration-200"
                >
                  {isNativeFullscreen ? (
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor">
                      <path d="M3.5 0v1.5h-2v2H0V0h3.5zm4 0H11v3.5H9.5v-2h-2V0zM0 7.5h1.5v2h2V11H0V7.5zm9.5 2h-2V11H11V7.5H9.5v2z"/>
                    </svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor">
                      <path d="M0 0h3.5v1.5h-2v2H0V0zm7.5 0H11v3.5H9.5v-2h-2V0zM0 7.5h1.5v2h2V11H0V7.5zm9.5 2h-2V11H11V7.5H9.5v2z"/>
                    </svg>
                  )}
                </button>

                <button
                  onClick={onClose}
                  title="Close (Esc)"
                  className="w-8 h-8 flex items-center justify-center text-gray-mid hover:text-neon-pink border border-border hover:border-neon-pink/40 rounded-lg transition-all duration-200 font-mono text-sm"
                >✕</button>
              </div>
            </div>

            {/* ── Rebuild status bar ───────────────────────── */}
            <AnimatePresence>
              {(isRebuilding || rebuildState === 'done') && (
                <motion.div
                  key="rebuild-bar"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 36, opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex items-center gap-3 px-5 border-b border-border shrink-0 overflow-hidden ${
                    rebuildState === 'done' ? 'bg-neon-green/5' : 'bg-neon-amber/5'
                  }`}
                >
                  {isRebuilding && (
                    <span className="w-3 h-3 border-2 border-neon-amber border-t-transparent rounded-full animate-spin shrink-0" />
                  )}
                  <span className={`text-[11px] font-mono truncate flex-1 ${rebuildState === 'done' ? 'text-neon-green' : 'text-neon-amber'}`}>
                    {lastLog}
                  </span>
                  {isRebuilding && (
                    <button onClick={cancel} className="shrink-0 text-[10px] font-mono text-gray-dim hover:text-neon-pink uppercase tracking-wider transition-colors">
                      Cancel
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Game iframe ──────────────────────────────────
                Layout fix explanation:
                • Outer div: flex-1 + min-h-0 → takes exactly the remaining height
                  (min-h-0 overrides the default min-height:auto so flex doesn't overflow)
                • overflow:hidden clips the scaled content within the panel boundaries
                • iframe: inflated to (100/zoom)% in both dimensions, then CSS scaled
                  back to zoom — result: game fills 100% of the visible area at any zoom
            ─────────────────────────────────────────────────── */}
            <div
              className="flex-1 overflow-hidden relative bg-black"
              style={{ minHeight: 0, minWidth: 0 }}
            >
              {gameName && (
                <iframe
                  ref={frameRef}
                  id="game-iframe"
                  src={getPlayUrl(gameName)}
                  sandbox="allow-scripts allow-same-origin"
                  title={gameTitle}
                  style={{
                    display:         'block',
                    border:          'none',
                    background:      '#000',
                    width:           `${100 / zoom}%`,
                    height:          `${100 / zoom}%`,
                    transform:       `scale(${zoom})`,
                    transformOrigin: 'top left',
                  }}
                />
              )}

              {/* Floating zoom badge */}
              <AnimatePresence>
                {zoom !== ZOOM_DEFAULT && (
                  <motion.div
                    key="zoom-badge"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-3 right-3 px-2.5 py-1 bg-black/75 border border-neon-green/30 rounded-md text-[10px] font-mono text-neon-green pointer-events-none select-none"
                  >
                    {Math.round(zoom * 100)}%
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}