'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { saveApiKey } from '@/lib/api';
import { useApiStatus } from '@/hooks/useApiStatus';
import NeonButton from '@/components/ui/NeonButton';
import { NeonInput } from '@/components/ui/NeonInput';
import Toast from '@/components/ui/Toast';

export default function SettingsPage() {
  const { status, refresh } = useApiStatus();
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    msg: string;
    type: 'ok' | 'error' | 'info';
    show: boolean;
  }>({
    msg: '',
    type: 'ok',
    show: false,
  });
  const [showKey, setShowKey] = useState(false);

  const showToast = (msg: string, type: 'ok' | 'error' | 'info') => {
    setToast({ msg, type, show: true });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
  };

  const handleSave = async () => {
    if (!apiKey.trim()) {
      showToast('API key cannot be empty', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await saveApiKey(apiKey.trim());
      if (res.status === 'saved') {
        showToast('API key saved successfully', 'ok');
        setApiKey('');
        refresh();
      } else {
        showToast(res.detail || 'Save failed', 'error');
      }
    } catch {
      showToast('Server unreachable', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-black relative overflow-hidden">
      {/* Background grid + glow */}
      <div
        className="fixed inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,0,110,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,0,110,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        className="fixed bottom-0 left-0 w-[500px] h-[400px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at bottom left, rgba(255,0,110,0.06) 0%, transparent 65%)',
        }}
      />

      {/* Main content */}
      <div className="relative z-10 w-full max-w-[720px] mx-auto px-6 py-12 md:px-10">
        {/* Page Title */}
        <div className="mb-12 text-center">
          <h1 className="font-display font-black text-4xl sm:text-5xl text-off-white tracking-tighter mb-2">
            <span className="text-neon-pink" style={{ textShadow: '0 0 16px rgba(255,0,110,0.7)' }}>
              Settings
            </span>
          </h1>
          <p className="text-sm font-mono text-gray-dim">
            Configure your API connection
          </p>
        </div>

        <div className="flex flex-col gap-8 max-w-[580px] mx-auto">
          {/* Status card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="flex items-center justify-center gap-4 p-6 bg-surface/80 backdrop-blur-sm border border-border/60 rounded-2xl"
          >
            <motion.div
              animate={
                status.connected
                  ? {
                      boxShadow: ['0 0 6px #39ff14', '0 0 20px #39ff14', '0 0 6px #39ff14'],
                    }
                  : {}
              }
              transition={{ duration: 2.2, repeat: Infinity }}
              className={`w-4 h-4 rounded-full shrink-0 ${
                status.connected ? 'bg-neon-green' : 'bg-neon-pink'
              }`}
            />
            <div className="flex flex-col text-left">
              <span className="text-sm font-mono text-off-white font-bold">
                {status.connected ? 'API Connected' : 'API Not Configured'}
              </span>
              <span className="text-xs font-mono text-gray-dim mt-0.5">
                {status.connected
                  ? `Key: ${status.key_preview}`
                  : status.reason || 'No API key set'}
              </span>
            </div>
          </motion.div>

          {/* Main API Key card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="bg-surface/90 backdrop-blur-md border border-border rounded-3xl p-8 md:p-10 flex flex-col gap-7 shadow-2xl shadow-black/40"
          >
            <div className="text-center">
              <h2 className="font-display font-bold text-xl text-off-white tracking-tight mb-2">
                Gemini API Key
              </h2>
              <p className="text-xs font-mono text-gray-dim leading-relaxed max-w-md mx-auto">
                Your key is stored server-side and powers all AI phases — clarification, planning, and code generation. Never exposed in the client.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <div className="relative">
                <NeonInput
                  accent="green"
                  label="Gemini API Key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave();
                  }}
                />
                <button
                  onClick={() => setShowKey((p) => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-gray-dim hover:text-gray-light uppercase tracking-wider transition-colors"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>

              <div className="flex items-center justify-center gap-4">
                <NeonButton
                  variant="green"
                  size="lg"
                  onClick={handleSave}
                  loading={saving}
                  className="min-w-[140px]"
                >
                  Save Key
                </NeonButton>

                <Toast message={toast.msg} type={toast.type} show={toast.show} />
              </div>
            </div>

            <div className="pt-5 border-t border-border/50 text-center">
              <p className="text-xs font-mono text-gray-dim">
                Don't have a key?{' '}
                <a
                  href="https://makersuite.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neon-green hover:underline font-medium"
                >
                  Get one at Google AI Studio →
                </a>
              </p>
            </div>
          </motion.div>

          {/* Server Info */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="p-6 bg-surface/60 backdrop-blur-sm border border-border/50 rounded-2xl text-sm"
          >
            <h3 className="font-display font-semibold text-base text-off-white mb-4 tracking-tight text-center">
              Server Info
            </h3>
            <div className="flex flex-col gap-2 max-w-sm mx-auto">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-gray-dim">API Base URL</span>
                <span className="text-xs font-mono text-gray-mid font-medium">
                  {process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-gray-dim">WebSocket URL</span>
                <span className="text-xs font-mono text-gray-mid font-medium">
                  {process.env.NEXT_PUBLIC_WS_BASE || 'ws://localhost:8000'}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}