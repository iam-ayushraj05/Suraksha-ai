'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { MicOff } from 'lucide-react';

interface MicrophoneErrorViewProps {
  errorMessage?: string;
  onRetry: () => void;
  className?: string;
}

export const MicrophoneErrorView = ({
  ref,
  errorMessage = 'Suraksha AI needs microphone access to hear you.',
  onRetry,
  className,
  ...props
}: React.ComponentProps<'div'> & MicrophoneErrorViewProps) => {
  return (
    <div
      ref={ref}
      className={`relative min-h-screen w-full overflow-hidden bg-[#030712] text-white flex items-center justify-center${className ? ` ${className}` : ''}`}
      {...props}
    >
      {/* Background glows — red tint for blocked access */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 size-[600px] -translate-x-1/2 rounded-full bg-red-900/10 blur-[140px]" />
        <div className="absolute bottom-0 right-0 size-[500px] rounded-full bg-slate-800/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center animate-ended-fade-in max-w-md w-full">

        {/* Error icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="flex size-24 items-center justify-center rounded-3xl border border-red-500/20 bg-gradient-to-b from-red-950/60 to-slate-950/60 shadow-[0_0_30px_rgba(220,38,38,0.15)] backdrop-blur-2xl"
          role="img"
          aria-label="Microphone blocked"
        >
          <MicOff className="size-10 text-red-400" strokeWidth={1.5} aria-hidden="true" />
        </motion.div>

        {/* Error heading */}
        <div className="flex flex-col gap-3">
          <div
            className="inline-flex items-center justify-center gap-2 rounded-full border border-red-500/30 bg-red-950/30 px-4 py-1.5 text-xs font-bold tracking-widest text-red-400 uppercase"
            role="alert"
          >
            <span className="size-1.5 rounded-full bg-red-500 animate-pulse" aria-hidden="true" />
            Microphone access is blocked
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">
            Microphone Access Needed
          </h1>

          <p className="text-base text-slate-300/80 leading-relaxed">
            {errorMessage}
          </p>
        </div>

        {/* Step-by-step fix instructions */}
        <div className="w-full rounded-2xl border border-white/[0.07] bg-slate-950/60 p-5 text-left backdrop-blur-xl space-y-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            How to fix this
          </p>
          <ol className="space-y-2.5 text-sm text-slate-300/80" aria-label="Steps to allow microphone access">
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[10px] font-bold text-blue-400" aria-hidden="true">1</span>
              <span>
                Click the <strong className="text-white">lock icon 🔒</strong> in your browser&apos;s address bar
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[10px] font-bold text-blue-400" aria-hidden="true">2</span>
              <span>
                Find <strong className="text-white">Microphone</strong> and set it to <strong className="text-white">Allow</strong>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[10px] font-bold text-blue-400" aria-hidden="true">3</span>
              <span>
                Click <strong className="text-white">Try Again</strong> below to reconnect
              </span>
            </li>
          </ol>
        </div>

        {/* Try Again button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="w-full max-w-xs"
        >
          <Button
            id="try-again-mic-button"
            size="lg"
            onClick={onRetry}
            aria-label="Try again after allowing microphone access"
            className="group relative w-full h-14 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-base font-bold text-white shadow-[0_0_30px_rgba(37,99,235,0.3)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_50px_rgba(37,99,235,0.5)] active:scale-95"
          >
            <span
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
              aria-hidden="true"
            />
            <span className="flex items-center justify-center gap-3">
              <MicOff className="size-4" aria-hidden="true" />
              Try Again
            </span>
          </Button>
        </motion.div>

        <p className="text-xs text-slate-600">
          For real emergencies, call <span className="font-bold text-red-400">112</span>
        </p>
      </div>
    </div>
  );
};
