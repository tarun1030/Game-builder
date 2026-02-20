'use client';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { ReactNode, ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'green' | 'cyan' | 'pink' | 'ghost' | 'white';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  loading?: boolean;
}

export default function NeonButton({
  variant = 'green',
  size = 'md',
  children,
  loading,
  className,
  disabled,
  ...props
}: Props) {
  const base =
    'relative inline-flex items-center justify-center font-mono font-bold uppercase tracking-widest border transition-all duration-200 select-none overflow-hidden';

  const sizes = {
    sm: 'text-[10px] px-3 py-1.5 rounded-md gap-1',
    md: 'text-[11px] px-5 py-2.5 rounded-lg gap-2',
    lg: 'text-[12px] px-7 py-3.5 rounded-lg gap-2',
  };

  const variants = {
    green:
      'bg-neon-green/10 text-neon-green border-neon-green/50 hover:bg-neon-green/20 hover:border-neon-green hover:shadow-[0_0_20px_rgba(57,255,20,0.4)]',
    cyan: 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/50 hover:bg-neon-cyan/20 hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,245,255,0.4)]',
    pink: 'bg-neon-pink/10 text-neon-pink border-neon-pink/50 hover:bg-neon-pink/20 hover:border-neon-pink hover:shadow-[0_0_20px_rgba(255,0,110,0.4)]',
    ghost:
      'bg-transparent text-gray-mid border-border hover:text-off-white hover:border-border-lit hover:bg-surface3',
    white:
      'bg-off-white text-bg border-off-white hover:bg-white hover:shadow-[0_0_20px_rgba(240,240,240,0.3)]',
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled ? {} : { scale: 0.97 }}
      className={clsx(
        base,
        sizes[size],
        variants[variant],
        isDisabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={isDisabled}
      {...(props as object)}
    >
      {loading && (
        <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </motion.button>
  );
}
