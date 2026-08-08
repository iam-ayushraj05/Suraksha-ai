'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Mic, Home } from 'lucide-react';

interface CallEndedViewProps {
  onStartAgain: () => void;
  onBackToHome: () => void;
  className?: string;
}

export const CallEndedView = ({
  ref,
  onStartAgain,
  onBackToHome,
  className,
  ...props
}: React.ComponentProps<'div'> & CallEndedViewProps) => {
  return (
    <div
      ref={ref}
      className={`relative min-h-screen w-full overflow-hidden bg-[#030712] text-white flex items-center justify-center${className ? ` ${className}` : ''}`}
      {...props}
    >
      {/* Background glows — muted to signal session ended */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 size-[600px] -translate-x-1/2 rounded-full bg-slate-700/10 blur-[140px]" />
        <div className="absolute bottom-0 right-0 size-[500px] rounded-full bg-indigo-900/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center animate-ended-fade-in max-w-md w-full">

        {/* Shield icon — dimmed to signal session over */}
        <div className="flex size-24 items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-b from-slate-800/80 to-slate-900/80 shadow-xl backdrop-blur-2xl">
          <div className="flex size-full items-center justify-center rounded-[20px] bg-gradient-to-tr from-slate-700 via-slate-600 to-slate-700 p-0.5">
            <div className="flex size-full items-center justify-center rounded-[18px] bg-[#0d111b]">
              <span className="text-5xl opacity-50">🛡️</span>
            </div>
          </div>
        </div>

        {/* Status and heading */}
        <div className="flex flex-col gap-3">
          <div
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-700/50 bg-slate-900/60 px-4 py-1.5 text-xs font-bold tracking-widest text-slate-400 uppercase"
            role="status"
          >
            <span className="size-1.5 rounded-full bg-slate-500" aria-hidden="true" />
            Conversation ended
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
            Conversation Ended
          </h1>
          <p className="text-base text-slate-400/90 leading-relaxed">
            Your conversation with Suraksha AI has ended safely.
          </p>
          <p className="text-sm text-slate-500">
            Stay safe. If this is a real emergency, call{' '}
            <span className="font-bold text-red-400">112</span>.
          </p>
        </div>

        {/* Disclaimer card */}
        <div className="w-full rounded-2xl border border-white/[0.07] bg-slate-950/60 px-6 py-4 text-center backdrop-blur-xl">
          <p className="text-xs text-slate-500 leading-relaxed">
            Suraksha AI provides general safety guidance and does not replace
            official emergency services. Always follow instructions from NDRF
            and local authorities during disasters.
          </p>
        </div>

        {/* Start New Conversation button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="w-full max-w-xs"
        >
          <Button
            id="start-again-button"
            size="lg"
            onClick={onStartAgain}
            aria-label="Start a new voice conversation with Suraksha AI"
            className="group relative w-full h-14 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-base font-bold text-white shadow-[0_0_30px_rgba(37,99,235,0.3)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_50px_rgba(37,99,235,0.5)] active:scale-95"
          >
            {/* Shimmer */}
            <span
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
              aria-hidden="true"
            />
            <span className="flex items-center justify-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-white/20">
                <Mic className="size-4 text-white" aria-hidden="true" />
              </span>
              Start New Conversation
            </span>
          </Button>
        </motion.div>

        {/* Back to Home button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4 }}
          className="w-full max-w-xs"
        >
          <Button
            id="back-to-home-button"
            size="lg"
            variant="outline"
            onClick={onBackToHome}
            aria-label="Return to Suraksha AI homepage"
            className="w-full h-12 rounded-full border border-slate-800 bg-slate-900/30 text-sm font-semibold text-slate-300 hover:bg-slate-900/60 hover:text-white transition-all"
          >
            <Home className="mr-2 size-4" aria-hidden="true" />
            Back to Home
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
