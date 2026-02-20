'use client';
import clsx from 'clsx';
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  accent?: 'green' | 'cyan';
}

export const NeonInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, accent = 'green', className, ...props }, ref) => {
    const ring =
      accent === 'green'
        ? 'focus:border-neon-green focus:shadow-[0_0_12px_rgba(57,255,20,0.2)]'
        : 'focus:border-neon-cyan focus:shadow-[0_0_12px_rgba(0,245,255,0.2)]';
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-[10px] uppercase tracking-widest text-gray-mid font-mono">{label}</label>
        )}
        <input
          ref={ref}
          className={clsx(
            'w-full bg-surface2 border border-border rounded-lg px-4 py-2.5 text-off-white font-mono text-sm outline-none transition-all duration-200 placeholder:text-gray-dim',
            ring,
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
NeonInput.displayName = 'NeonInput';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  accent?: 'green' | 'cyan';
}

export const NeonTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, accent = 'green', className, ...props }, ref) => {
    const ring =
      accent === 'green'
        ? 'focus:border-neon-green focus:shadow-[0_0_12px_rgba(57,255,20,0.2)]'
        : 'focus:border-neon-cyan focus:shadow-[0_0_12px_rgba(0,245,255,0.2)]';
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-[10px] uppercase tracking-widest text-gray-mid font-mono">{label}</label>
        )}
        <textarea
          ref={ref}
          className={clsx(
            'w-full bg-surface2 border border-border rounded-lg px-4 py-3 text-off-white font-mono text-sm outline-none transition-all duration-200 placeholder:text-gray-dim resize-none',
            ring,
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
NeonTextarea.displayName = 'NeonTextarea';
