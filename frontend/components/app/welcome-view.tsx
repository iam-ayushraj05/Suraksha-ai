'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Mic,
  Radio,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WelcomeViewProps {
  startButtonText?: string;
  onStartCall: () => void;
  onViewHistory?: () => void;
  onViewSafetyGuidelines?: () => void;
  onHumanHelp?: () => void;
  isTemporaryChat?: boolean;
  onTemporaryChat?: () => void;
}

const taglines = [
  'Stay prepared. Stay informed. Stay safe.',
  'Speak naturally in English, Hindi, or Hinglish.',
  'Clear guidance when every second matters.',
  'Voice-first disaster response for India.',
];

const prompts = [
  ['🌊', 'Flood Safety'],
  ['🌍', 'Earthquake Safety'],
  ['🌪️', 'Cyclone Preparedness'],
  ['🎒', 'Emergency Kit'],
  ['🔥', 'Heatwave Safety'],
  ['⚡', 'Lightning Safety'],
] as const;

export const WelcomeView = (props: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const {
    startButtonText: _startButtonText,
    onStartCall,
    onViewHistory: _onViewHistory,
    onViewSafetyGuidelines,
    onHumanHelp,
    isTemporaryChat = false,
    onTemporaryChat,
    className,
    ref,
    ...domProps
  } = props;

  const [tagline, setTagline] = useState(taglines[0]);
  // Start deterministic (false) — read real value after mount to avoid hydration mismatch
  const [voiceAlertsEnabled, setVoiceAlertsEnabled] = useState(false);

  useEffect(() => {
    setTagline(taglines[Math.floor(Math.random() * taglines.length)]);
  }, []);

  useEffect(() => {
    const readVoiceAlertState = () => {
      setVoiceAlertsEnabled(
        window.localStorage.getItem('suraksha_voice_alerts_enabled') === 'true'
      );
    };

    readVoiceAlertState();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'suraksha_voice_alerts_enabled') {
        readVoiceAlertState();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleVoiceAlerts = () => {
    const nextValue = !voiceAlertsEnabled;
    setVoiceAlertsEnabled(nextValue);
    window.localStorage.setItem('suraksha_voice_alerts_enabled', String(nextValue));
  };

  return (
    <div
      ref={ref}
      {...domProps}
      className={`min-h-full w-full overflow-x-hidden bg-[var(--surface-main)] text-[var(--text-primary)] ${className ?? ''}`}
    >
      {/* ============================================================
          SINGLE HEADER
          ============================================================ */}

      <header className="border-b border-[var(--border)] bg-[var(--surface-main)]">
        <div className="mx-auto flex w-full max-w-none items-center justify-between px-6 py-4">

          {/* LOGO / BRANDING */}
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900/80 text-blue-400 shadow-sm">
              <Shield className="size-6" strokeWidth={1.8} />
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                Suraksha AI
              </div>
              <div className="mt-0.5 text-sm text-[var(--text-secondary)]">
                Disaster Response Assistant
              </div>
            </div>
          </div>

          {/* HEADER ACTIONS */}
          <div className="flex items-center gap-3">
            {/* Temporary Chat */}
            <Button
              type="button"
              onClick={onTemporaryChat}
              variant="outline"
              size="icon"
              className="size-11 rounded-full border-[var(--border)]"
              title={isTemporaryChat ? 'Exit Temporary Chat' : 'Start Temporary Chat'}
            >
              <Activity className="size-5" />
            </Button>

            {/* Human Help */}
            <Button
              type="button"
              onClick={onHumanHelp}
              variant="outline"
              className="h-11 rounded-xl px-5 text-sm font-semibold"
            >
              <span className="mr-2 size-2.5 rounded-full bg-orange-500" />
              Human Help
            </Button>
          </div>
        </div>
      </header>

      {/* ============================================================
          MAIN
          ============================================================ */}

      <main className="mx-auto w-full max-w-[1400px] px-5 py-3 md:px-8">

        {/* Temporary status */}
        {isTemporaryChat && (
          <div className="mb-3 flex justify-center">
            <div className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-500">
              Temporary chat · not saved to history
            </div>
          </div>
        )}

        {/* ==========================================================
            HERO
            ========================================================== */}

        <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]">

          <div className="pointer-events-none absolute left-1/2 top-1/2 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-blue)]/8 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[var(--accent-blue)]/5 blur-3xl" />

          <div className="relative px-5 py-6 md:px-10 md:py-7">
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">

              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-blue)]">
                <Radio className="size-3.5" />
                Suraksha Voice Network
              </div>

              <div className="mt-4 flex items-center justify-center">
                <div className="relative flex size-24 items-center justify-center rounded-full border border-[var(--accent-blue)]/25 bg-[var(--accent-blue)]/8">
                  <div className="absolute inset-3 rounded-full border border-[var(--accent-blue)]/20" />
                  <div className="relative flex size-14 items-center justify-center rounded-full bg-[var(--accent-blue)] text-white shadow-lg">
                    <Mic className="size-6" />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[var(--text-secondary)]">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-2 animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative size-2 rounded-full bg-emerald-500" />
                </span>
                READY TO CONNECT
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
                Your voice.
                <br />
                <span className="text-[var(--accent-blue)]">Your safety assistant.</span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)] md:text-base">
                Speak naturally with Suraksha AI for disaster preparedness,
                emergency safety guidance, and recent disaster information.
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {['English', 'हिंदी', 'Hinglish'].map((lang) => (
                  <span
                    key={lang}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-main)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
                  >
                    {lang}
                  </span>
                ))}
              </div>

              <Button
                onClick={onStartCall}
                className="mt-5 h-12 rounded-full px-8 text-sm font-semibold"
              >
                <Mic className="mr-2 size-4" />
                Start Voice Agent
                <ArrowRight className="ml-2 size-4" />
              </Button>

              <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                Voice interaction only · No typing required
              </p>

              <div className="mt-5 w-full border-t border-[var(--accent-blue)]/20 pt-4">
                <h2 className="text-lg font-extrabold tracking-tight text-[var(--accent-blue)] md:text-xl">
                  {tagline}
                </h2>
              </div>

            </div>
          </div>
        </section>

        {/* ==========================================================
            EMERGENCY VOICE ALERTS
            ========================================================== */}

        <section className="mx-auto mt-3">
          <div className="rounded-2xl border border-[var(--accent-blue)]/20 bg-[var(--accent-blue)]/5 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-blue)]/10 text-xl">
                  🔊
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold">Emergency Voice Alerts</h2>
                    {voiceAlertsEnabled && (
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                        Enabled
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-[var(--text-secondary)]">
                    Receive important verified disaster alerts through an automated phone call.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                onClick={toggleVoiceAlerts}
                variant={voiceAlertsEnabled ? 'outline' : 'default'}
                className="shrink-0 rounded-xl"
              >
                {voiceAlertsEnabled ? '✓ Voice Alerts Enabled' : 'Enable Voice Alerts'}
              </Button>

            </div>
            <p className="mt-2 text-[10px] leading-4 text-[var(--text-muted)]">
              Enabling this gives Suraksha AI permission to send relevant emergency voice alerts.
              It does not place a call immediately.
            </p>
          </div>
        </section>

        {/* ==========================================================
            SAFETY GUIDES
            ========================================================== */}

        <section className="mx-auto mt-3">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-5 md:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-blue)]">
                  <ShieldCheck className="size-4" />
                  Safety guidance
                </div>
                <h2 className="mt-1.5 text-xl font-semibold md:text-2xl">
                  Know what to do before an emergency.
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                  Explore practical disaster-preparedness guidance and learn the right safety steps.
                </p>
              </div>
              <Button
                onClick={onViewSafetyGuidelines}
                variant="outline"
                className="shrink-0 rounded-xl"
              >
                <ShieldCheck className="mr-2 size-4" />
                Explore Safety Guides
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </div>
        </section>

        {/* ==========================================================
            QUICK PROMPTS
            ========================================================== */}

        <section className="mx-auto mt-3">
          <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {prompts.map(([icon, label]) => (
              <button
                key={label}
                type="button"
                onClick={onStartCall}
                className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-blue)]/40 hover:text-[var(--text-primary)]"
              >
                <span className="mr-1.5">{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* ==========================================================
            EMERGENCY NUMBERS
            ========================================================== */}

        <section className="mx-auto mt-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4 text-red-500" />
            Emergency Numbers
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {[
              ['112', 'Emergency'],
              ['108', 'Ambulance'],
              ['101', 'Fire'],
              ['100', 'Police'],
            ].map(([num, label]) => (
              <div key={num}>
                <strong>{num}</strong>
                <span className="ml-2 text-[var(--text-secondary)]">{label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            For immediate danger, contact the appropriate emergency service.
          </p>
        </section>

      </main>
    </div>
  );
};