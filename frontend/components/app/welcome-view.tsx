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

export const WelcomeView = ({
  onStartCall,
  onViewSafetyGuidelines,
  isTemporaryChat = false,
  onTemporaryChat,
  ref,
  startButtonText: _startButtonText,
  onViewHistory: _onViewHistory,
  className,
  ...domProps
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const [tagline, setTagline] = useState(taglines[0]);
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
    window.localStorage.setItem(
      'suraksha_voice_alerts_enabled',
      String(nextValue)
    );
  };

  return (
    <div
      ref={ref}
      {...domProps}
      className={`min-h-full w-full overflow-x-hidden bg-[var(--surface-main)] text-[var(--text-primary)] ${className ?? ''
        }`}
    >
      {/* ============================================================
          HEADER
      ============================================================ */}

      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 pt-4 md:px-6 md:pt-5">
        {/* Logo / Branding */}

        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-[var(--accent-blue)]/20 bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]">
            <Shield className="size-5" />
          </div>

          <div>
            <div className="text-lg font-bold tracking-tight">
              Suraksha AI
            </div>

            <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              Voice Disaster Response
            </div>
          </div>
        </div>

        {/* Temporary Chat */}

        <Button
          type="button"
          onClick={onTemporaryChat}
          variant="outline"
          size="icon"
          className="rounded-full size-9"
          title={isTemporaryChat ? 'Exit Temporary Chat' : 'Start Temporary Chat'}
        >
          <Activity className="size-4" />
        </Button>
      </header>

      {/* ============================================================
          MAIN
      ============================================================ */}

      <main className="mx-auto w-full max-w-4xl px-4 py-2 md:px-6 md:py-3">
        {/* Temporary status */}

        {isTemporaryChat && (
          <div className="mb-6 flex justify-center">
            <div className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-500">
              Temporary chat · not saved to history
            </div>
          </div>
        )}

        {/* ==========================================================
            FULL HERO
        ========================================================== */}

        <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]">
          {/* Background effects */}

          <div className="pointer-events-none absolute left-1/2 top-1/2 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-blue)]/8 blur-3xl" />

          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[var(--accent-blue)]/5 blur-3xl" />

          <div className="relative px-5 py-5 md:px-8 md:py-6">
            <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
              {/* Network */}

              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-blue)]">
                <Radio className="size-3.5" />
                Suraksha voice network
              </div>

              {/* Voice visualizer */}

              <div className="mt-3 flex items-center justify-center">
                <div className="relative flex size-16 items-center justify-center rounded-full border border-[var(--accent-blue)]/25 bg-[var(--accent-blue)]/8">
                  <div className="absolute inset-1.5 rounded-full border border-[var(--accent-blue)]/20" />
                  <div className="relative flex size-10 items-center justify-center rounded-full bg-[var(--accent-blue)] text-white shadow-lg">
                    <Mic className="size-4" />
                  </div>
                </div>
              </div>

              {/* Status */}

              <div className="mt-2 flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[var(--text-secondary)]">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-2 animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative size-2 rounded-full bg-emerald-500" />
                </span>

                READY TO CONNECT
              </div>

              {/* Main heading */}

              <h1 className="mt-2 text-xl font-bold tracking-tight md:text-3xl">
                Your voice.
                <br />
                <span className="text-[var(--accent-blue)]">
                  Your safety assistant.
                </span>
              </h1>

              <p className="mt-1.5 max-w-xl text-xs leading-5 text-[var(--text-secondary)]">
                Speak naturally with Suraksha AI for disaster preparedness,
                emergency safety guidance, and recent disaster information.
              </p>

              {/* Languages */}

              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-main)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                  English
                </span>

                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-main)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                  हिंदी
                </span>

                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-main)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                  Hinglish
                </span>
              </div>

              {/* Start */}

              <Button
                onClick={onStartCall}
                className="mt-4 h-11 rounded-full px-7 text-sm font-semibold"
              >
                <Mic className="mr-2 size-4" />
                Start Suraksha AI
                <ArrowRight className="ml-2 size-4" />
              </Button>

              <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                Voice interaction only · No typing required
              </p>

              {/* ======================================================
                  TAGLINE — PART OF SAME FULL HERO
              ====================================================== */}

              <div className="mt-4 w-full border-t border-[var(--accent-blue)]/20 pt-4">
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
        <section className="mx-auto mt-4 max-w-4xl">
          <div className="rounded-2xl border border-[var(--accent-blue)]/20 bg-[var(--accent-blue)]/5 p-4 md:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-blue)]/10 text-xl">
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

                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                    Receive important verified disaster alerts through an
                    automated phone call.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                onClick={toggleVoiceAlerts}
                variant={voiceAlertsEnabled ? "outline" : "default"}
                className="shrink-0 rounded-xl"
              >
                {voiceAlertsEnabled
                  ? "✓ Voice Alerts Enabled"
                  : "Enable Voice Alerts"}
              </Button>
            </div>

            <p className="mt-3 text-[10px] leading-4 text-[var(--text-muted)]">
              Enabling this gives Suraksha AI permission to send relevant
              emergency voice alerts. It does not place a call immediately.
            </p>
          </div>
        </section>

        {/* ==========================================================
            SAFETY GUIDES
        ========================================================== */}

        <section className="mx-auto mt-5 max-w-4xl">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-blue)]">
                  <ShieldCheck className="size-4" />
                  Safety guidance
                </div>

                <h2 className="mt-2 text-xl font-semibold md:text-2xl">
                  Know what to do before an emergency.
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                  Explore practical disaster-preparedness guidance and learn
                  the right safety steps.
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
            QUICK SAFETY PROMPTS
        ========================================================== */}

        <section className="mx-auto mt-4 max-w-4xl">
          <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {prompts.map(([icon, label]) => (
              <button
                key={label}
                type="button"
                onClick={onStartCall}
                className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-card)] px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-blue)]/40 hover:text-[var(--text-primary)]"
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

        <section className="mx-auto mt-4 max-w-4xl rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4 text-red-500" />
            Emergency Numbers
          </div>

          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <strong>112</strong>
              <span className="ml-2 text-[var(--text-secondary)]">
                Emergency
              </span>
            </div>

            <div>
              <strong>108</strong>
              <span className="ml-2 text-[var(--text-secondary)]">
                Ambulance
              </span>
            </div>

            <div>
              <strong>101</strong>
              <span className="ml-2 text-[var(--text-secondary)]">
                Fire
              </span>
            </div>

            <div>
              <strong>100</strong>
              <span className="ml-2 text-[var(--text-secondary)]">
                Police
              </span>
            </div>
          </div>

          <p className="mt-4 text-xs text-[var(--text-secondary)]">
            For immediate danger, contact the appropriate emergency service.
          </p>
        </section>
      </main>
    </div>
  );
};