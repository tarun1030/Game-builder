'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useApiStatus } from '@/hooks/useApiStatus';
import clsx from 'clsx';

const links = [
  { href: '/builder', label: 'Builder' },
  { href: '/apps', label: 'My Games' },
  { href: '/settings', label: 'Settings' },
];

export default function Header() {
  const path = usePathname();
  const { status } = useApiStatus();

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-8 h-[60px] border-b border-border bg-surface/90 backdrop-blur-xl">
      {/* Logo */}
      <Link href="/builder" className="flex items-center gap-2 select-none">
        <span className="font-display font-black text-lg tracking-tighter text-off-white">
          GAME<span className="text-neon-green">BUILDER</span>
        </span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-neon-green/60 border border-neon-green/20 px-1.5 py-0.5 rounded-sm">
          AI
        </span>
      </Link>

      {/* Nav */}
      <nav className="flex items-center gap-1">
        {links.map(({ href, label }) => {
          const active = path === href || path.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'relative px-4 py-2 text-[11px] font-mono uppercase tracking-widest transition-colors duration-200',
                active ? 'text-neon-green' : 'text-gray-mid hover:text-gray-bright'
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-indicator"
                  className="absolute inset-0 bg-neon-green/8 border border-neon-green/20 rounded-md"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* API Status dot */}
      <div className="flex items-center gap-2.5">
        <motion.div
          animate={
            status.connected
              ? {
                  boxShadow: [
                    '0 0 4px #39ff14, 0 0 8px #39ff14',
                    '0 0 8px #39ff14, 0 0 20px #39ff14',
                    '0 0 4px #39ff14, 0 0 8px #39ff14',
                  ],
                }
              : {}
          }
          transition={{ duration: 2, repeat: Infinity }}
          className={clsx(
            'w-2 h-2 rounded-full',
            status.connected ? 'bg-neon-green' : 'bg-neon-pink'
          )}
        />
        <span className="text-[10px] font-mono text-gray-mid">
          {status.connected ? status.key_preview || 'Connected' : 'No API Key'}
        </span>
      </div>
    </header>
  );
}
