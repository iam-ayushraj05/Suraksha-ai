'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAgent, useChat, useSessionContext } from '@livekit/components-react';
import type { ReceivedMessage } from '@livekit/components-react';
import { AgentControlBar, type AgentControlBarControls } from '@/components/agents-ui/agent-control-bar';
import { cn } from '@/lib/shadcn/utils';
import { Shield, Mic, MessageSquare, Loader, Sparkles, AlertTriangle } from 'lucide-react';

// ─── Waveform data (pre-computed, high-performance) ─────────────────────────

const WAVEFORM_HEIGHTS = [
  12, 22, 36, 52, 66, 78, 86, 92, 88, 95, 80, 93, 96, 98, 96, 92, 80, 95, 88, 92, 86, 78, 66, 52, 36, 24, 16, 10,
];

const LISTEN_DURATIONS = [
  1.9, 2.2, 1.7, 2.4, 1.8, 2.1, 1.6, 2.3, 2.0, 1.8, 2.2, 1.7, 2.4, 1.9, 2.1, 1.8, 2.3, 1.7, 2.0, 2.2, 1.8, 2.1, 1.6, 2.3, 1.9, 2.0, 1.7, 2.2,
];

const SPEAK_DURATIONS = [
  0.75, 0.60, 0.85, 0.65, 0.80, 0.55, 0.90, 0.70, 0.65, 0.85, 0.75, 0.60, 0.90, 0.70, 0.80, 0.65, 0.55, 0.85, 0.75, 0.60, 0.80, 0.70, 0.65, 0.90, 0.75, 0.60, 0.85, 0.70,
];

const BAR_DELAYS = WAVEFORM_HEIGHTS.map((_, i) => `${(i * 0.07).toFixed(2)}s`);

type WaveState = 'listening' | 'speaking' | 'thinking' | 'connecting';

function SurakshaVoiceWaveform({ state }: { state: WaveState }) {
  const isSpeaking = state === 'speaking';
  const isThinking = state === 'thinking';
  const isConnecting = state === 'connecting';

  const barColor = isSpeaking
    ? '#10B981' // emerald-500 — active speaking indicator
    : isThinking
    ? '#F59E0B' // amber-400 — processing status
    : '#3B82F6'; // blue-500 — calm listening status

  const getBarStyle = (i: number): React.CSSProperties => ({
    width: '3.5px',
    height: `${isThinking || isConnecting ? 18 : WAVEFORM_HEIGHTS[i]}%`,
    borderRadius: '999px',
    flexShrink: 0,
    transformOrigin: 'center',
    backgroundColor: barColor,
    opacity: isThinking || isConnecting ? 0.4 : isSpeaking ? 0.95 : 0.75,
    animationName: isSpeaking ? 'waveform-speak' : isThinking || isConnecting ? 'waveform-think' : 'waveform-listen',
    animationDuration: isSpeaking ? `${SPEAK_DURATIONS[i]}s` : isThinking || isConnecting ? '2.5s' : `${LISTEN_DURATIONS[i]}s`,
    animationDelay: BAR_DELAYS[i],
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  });

  return (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '64px' }}
      aria-hidden="true"
    >
      {WAVEFORM_HEIGHTS.map((_, i) => (
        <div key={i} style={getBarStyle(i)} />
      ))}
    </div>
  );
}

// ─── Status indicator pills ──────────────────────────────────────────────────

function ListeningIndicator() {
  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite">
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-blue-500" />
      </span>
      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">Listening to you</span>
    </div>
  );
}

function SpeakingIndicator() {
  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite">
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
      </span>
      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Suraksha AI is speaking</span>
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite">
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
      </span>
      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Suraksha AI is thinking</span>
    </div>
  );
}

function ConnectingIndicator() {
  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite">
      <Loader className="size-3.5 animate-spin text-slate-400" />
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Connecting...</span>
    </div>
  );
}

export interface AgentSessionView_01Props {
  messages?: ReceivedMessage[];
  preConnectMessage?: string;
  supportsChatInput?: boolean;
  supportsVideoInput?: boolean;
  supportsScreenShare?: boolean;
  isPreConnectBufferEnabled?: boolean;
  audioVisualizerType?: 'bar' | 'wave' | 'grid' | 'radial' | 'aura';
  audioVisualizerColor?: `#${string}`;
  audioVisualizerColorShift?: number;
  audioVisualizerBarCount?: number;
  audioVisualizerGridRowCount?: number;
  audioVisualizerGridColumnCount?: number;
  audioVisualizerRadialBarCount?: number;
  audioVisualizerRadialRadius?: number;
  audioVisualizerWaveLineWidth?: number;
  className?: string;
}

export function AgentSessionView_01({
  messages = [],
  preConnectMessage = 'Connecting to Suraksha AI...',
  supportsChatInput = true,
  supportsVideoInput = false,
  supportsScreenShare = false,
  isPreConnectBufferEnabled = true,
  audioVisualizerType,
  audioVisualizerColor,
  audioVisualizerColorShift,
  audioVisualizerBarCount,
  audioVisualizerGridRowCount,
  audioVisualizerGridColumnCount,
  audioVisualizerRadialBarCount,
  audioVisualizerRadialRadius,
  audioVisualizerWaveLineWidth,
  ref,
  className,
  ...props
}: React.ComponentProps<'section'> & AgentSessionView_01Props) {
  const session = useSessionContext();
  const { send } = useChat();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { state: agentState } = useAgent();

  const controls: AgentControlBarControls = {
    leave: true,
    microphone: true,
    chat: false,
    camera: false,
    screenShare: false,
  };

  // Auto scroll transcript helper
  useEffect(() => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
      if (isNearBottom || messages.length <= 1) {
        scrollContainerRef.current.scrollTo({
          top: scrollContainerRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [messages]);

  // Derived state mapping
  const getWaveState = (): WaveState => {
    if (!session.isConnected) return 'connecting';
    switch (agentState) {
      case 'speaking': return 'speaking';
      case 'thinking': return 'thinking';
      case 'connecting':
      case 'initializing': return 'connecting';
      default: return 'listening';
    }
  };

  const waveState = getWaveState();

  // Suggested prompts are queued before a LiveKit session starts, then sent through
  // the same live chat channel as typed messages once connected.
  useEffect(() => {
    const pendingQuestion = sessionStorage.getItem('suraksha_pending_question');
    if (!session.isConnected || !pendingQuestion) return;
    sessionStorage.removeItem('suraksha_pending_question');
    send(pendingQuestion).catch((error) => console.error('Failed to send suggested prompt:', error));
  }, [session.isConnected, send]);

  const renderStatusIndicator = () => {
    if (!session.isConnected) return <ConnectingIndicator />;
    switch (agentState) {
      case 'connecting':
      case 'initializing': return <ConnectingIndicator />;
      case 'listening': return <ListeningIndicator />;
      case 'thinking': return <ThinkingIndicator />;
      case 'speaking': return <SpeakingIndicator />;
      default: return <ListeningIndicator />;
    }
  };

  const getOrbGlowClass = () => {
    if (!session.isConnected) return 'shadow-[0_0_40px_rgba(148,163,184,0.15)] border-slate-800';
    switch (agentState) {
      case 'speaking': return 'shadow-[0_0_50px_rgba(16,185,129,0.3)] border-emerald-500/20';
      case 'thinking': return 'shadow-[0_0_40px_rgba(245,158,11,0.25)] border-amber-500/20';
      default: return 'shadow-[0_0_50px_rgba(59,130,246,0.3)] border-blue-500/20';
    }
  };

  return (
    <section
      ref={ref}
      className={cn('relative z-10 min-h-screen w-full bg-[#050A14] text-white flex flex-col justify-between', className)}
      {...props}
    >
      {/* Background radial overlays */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] left-[20%] size-[600px] rounded-full bg-blue-900/10 blur-[130px]" />
        <div className="absolute bottom-[10%] right-[10%] size-[500px] rounded-full bg-indigo-900/5 blur-[120px]" />
      </div>

      {/* ─── HEADER ────────────────────────────────────────────────────────── */}
      <header className="relative z-20 w-full border-b border-slate-900/60 bg-[#050A14]/70 backdrop-blur-md py-4 px-6 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="size-4.5 text-blue-400" />
          <span className="text-sm font-black tracking-wider">SURAKSHA AI</span>
        </div>
        <div className="rounded-full border border-slate-900 bg-slate-950/80 px-4 py-1.5 backdrop-blur-md flex items-center gap-2">
          {renderStatusIndicator()}
        </div>
      </header>

      {/* ─── MAIN TWO-COLUMN LAYOUT ────────────────────────────────────────── */}
      <div className="flex-grow w-full max-w-6xl mx-auto px-6 py-6 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-8 overflow-hidden min-h-0">
        
        {/* Left Column: Visualizer & Orb */}
        <div className="md:col-span-5 flex flex-col items-center justify-center gap-6 text-center select-none shrink-0 md:border-r md:border-slate-900/40 md:pr-8">
          {/* Breathing Orb */}
          <div className="relative flex items-center justify-center">
            {/* Pulsing ring overlays */}
            <div className={cn('absolute size-36 rounded-full border bg-slate-950/50 backdrop-blur-2xl transition-all duration-700 ease-in-out', getOrbGlowClass())} />
            
            {/* Visual state change icons */}
            <div className="relative z-10 flex size-20 items-center justify-center rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 shadow-2xl">
              {waveState === 'thinking' ? (
                <Sparkles className="size-8 text-amber-400 animate-pulse" />
              ) : waveState === 'speaking' ? (
                <Shield className="size-8 text-emerald-400" />
              ) : waveState === 'connecting' ? (
                <Loader className="size-8 text-slate-500 animate-spin" />
              ) : (
                <Mic className="size-8 text-blue-400" />
              )}
            </div>
          </div>

          {/* Text labels under orb */}
          <div className="flex flex-col gap-1.5">
            <h2 className="text-lg font-bold text-white tracking-tight">
              {waveState === 'speaking'
                ? 'Suraksha AI is speaking'
                : waveState === 'thinking'
                ? 'Analyzing request'
                : waveState === 'connecting'
                ? 'Connecting session...'
                : 'Listening to you'}
            </h2>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              {waveState === 'speaking'
                ? 'Please listen to instructions carefully.'
                : waveState === 'thinking'
                ? 'Formulating response guidance...'
                : waveState === 'connecting'
                ? 'Readying voice channels.'
                : 'Speak clearly in English, Hindi, or Hinglish.'}
            </p>
          </div>

          {/* Voice wave visualizer bars */}
          <div className="w-full max-w-xs flex justify-center mt-2 h-16 overflow-hidden">
            <SurakshaVoiceWaveform state={waveState} />
          </div>
        </div>

        {/* Right Column: Live Transcript Panel */}
        <div className="md:col-span-7 flex flex-col min-h-0 h-[380px] md:h-full">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <MessageSquare className="size-3.5" />
              Live Conversation
            </h3>
          </div>

          {/* Transcript card */}
          <div className="flex-grow min-h-0 w-full rounded-2xl border border-slate-900/60 bg-[#07111F]/20 backdrop-blur-xl flex flex-col p-4">
            
            {/* Scrollable messages container */}
            <div
              ref={scrollContainerRef}
              className="flex-grow overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-800"
            >
              {messages.length === 0 ? (
                /* Empty state */
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 p-6 select-none opacity-50">
                  <MessageSquare className="size-8 text-slate-600" />
                  <div className="text-xs font-bold text-slate-400">Live Transcript Available</div>
                  <p className="text-[10px] text-slate-500 max-w-xs">
                    Start speaking. Your words and the AI responses will be transcribed here in real-time.
                  </p>
                </div>
              ) : (
                /* Messages list */
                messages.map((msg) => {
                  const isUser = msg.from?.isLocal === true;
                  const time = new Date(msg.timestamp);
                  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                  return (
                    <div
                      key={msg.id}
                      className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}
                    >
                      {/* Name label & time */}
                      <div className="mb-1 flex items-center gap-2 text-[10px] font-bold text-slate-500">
                        {isUser ? (
                          <>
                            <span>{formattedTime}</span>
                            <span className="text-blue-400 uppercase tracking-wider">YOU</span>
                          </>
                        ) : (
                          <>
                            <span className="text-red-400 uppercase tracking-wider">SURAKSHA AI</span>
                            <span>{formattedTime}</span>
                          </>
                        )}
                      </div>

                      {/* Bubble */}
                      <div
                        className={cn(
                          'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-md transition-all duration-300',
                          isUser
                            ? 'rounded-tr-xs border border-blue-500/20 bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                            : 'rounded-tl-xs border border-white/[0.05] bg-slate-900/80 text-slate-200'
                        )}
                      >
                        {msg.message}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ─── BOTTOM CONTROL BAR ────────────────────────────────────────────── */}
      <footer className="relative z-20 w-full border-t border-slate-900/60 bg-[#050A14]/70 backdrop-blur-md py-4 px-6 shrink-0 flex flex-col items-center">
        <div className="w-full max-w-md">
          <AgentControlBar
            variant="livekit"
            controls={controls}
            isChatOpen={false}
            isConnected={session.isConnected}
            onDisconnect={session.end}
          />
        </div>
        
        {/* Disclaimers & credits */}
        <div className="mt-4 flex flex-col gap-1 text-center select-none">
          <div className="text-[10px] font-semibold text-slate-500">
            Suraksha AI • VoiceForBharat Challenge 2026
          </div>
          <div className="text-[9px] text-slate-600 flex items-center justify-center gap-1.5">
            <AlertTriangle className="size-3 text-slate-700" />
            <span>Does not replace official emergency services. In case of active crisis, call 112 immediately.</span>
          </div>
        </div>
      </footer>
    </section>
  );
}
