'use client';

import React from 'react';
import { motion } from 'motion/react';

interface ConnectingViewProps {
  className?: string;
}

export const ConnectingView = ({
  ref,
  className,
  ...props
}: React.ComponentProps<'div'> & ConnectingViewProps) => {
  return (
    <div
      ref={ref}
      className={`relative min-h-screen w-full overflow-hidden bg-[var(--surface-main)] text-[var(--text-primary)] flex items-center justify-center${className ? ` ${className}` : ''}`}
      {...props}
    >
      {/* Background glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={{ opacity: [0.2, 0.45, 0.2], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 left-1/2 size-[600px] -translate-x-1/2 rounded-full bg-[var(--accent-blue)]/10 blur-[130px]"
        />
        <motion.div
          animate={{ opacity: [0.15, 0.3, 0.15], scale: [1, 1.15, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          className="absolute bottom-0 right-0 size-[500px] rounded-full bg-indigo-600/10 blur-[120px]"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-10 px-6 text-center">
        {/* Animated shield logo with spinner ring */}
        <div className="relative flex items-center justify-center" aria-hidden="true">
          {/* Pulsing rings */}
          <span className="absolute size-40 rounded-full border border-blue-500/30 animate-radar-pulse" />
          <span className="absolute size-56 rounded-full border border-blue-500/15 animate-radar-pulse [animation-delay:1s]" />
          {/* Rotating spinner ring */}
          <div className="absolute size-32 rounded-full border-2 border-transparent border-t-blue-500 animate-connection-spin" />
          {/* Logo */}
          <div className="relative flex size-24 items-center justify-center rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900/90 to-slate-950/90 shadow-[0_0_40px_rgba(37,99,235,0.3)] backdrop-blur-2xl">
            <div className="flex size-full items-center justify-center rounded-[20px] bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-800 p-0.5">
              <div className="flex size-full items-center justify-center rounded-[18px] bg-[#030712]">
                <span className="text-5xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]">🛡️</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status text */}
        <div className="flex flex-col items-center gap-3">
          <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
            Connecting...
          </h1>
          <p className="text-base text-slate-300/80 max-w-sm leading-relaxed">
            Connecting to Suraksha AI. Please wait.
          </p>
        </div>

        {/* Animated waveform loading bars */}
        <div
          className="flex items-end justify-center gap-1.5"
          style={{ height: '2rem' }}
          aria-label="Loading"
          role="status"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-blue-400 animate-dot-bounce"
              style={{
                height: '100%',
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-950/30 px-4 py-1.5 text-xs font-semibold text-blue-300 backdrop-blur-xl">
          <span className="size-1.5 rounded-full bg-blue-500 animate-pulse" aria-hidden="true" />
          <span>Establishing secure voice session</span>
        </div>
      </div>
    </div>
  );
};
