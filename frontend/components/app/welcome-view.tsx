'use client';

import React, { useRef } from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  ArrowDown,
  Waves,
  Globe,
  Wind,
  PackageCheck,
  Flame,
  PhoneCall,
  Github,
  Linkedin,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WelcomeViewProps {
  startButtonText?: string;
  onStartCall: () => void;
}

const FEATURE_CARDS = [
  {
    icon: Waves,
    title: 'Flood Assistance',
    description: 'Evacuation routes, water safety protocols, and live shelter locations across flood zones.',
    glowColor: 'rgba(37, 99, 235, 0.25)',
    borderColor: 'border-blue-500/20 group-hover:border-blue-500/50',
    iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  {
    icon: Globe,
    title: 'Earthquake Safety',
    description: 'Instant Drop-Cover-Hold guidance, aftershock safety, and structural hazard checks.',
    glowColor: 'rgba(16, 185, 129, 0.25)',
    borderColor: 'border-emerald-500/20 group-hover:border-emerald-500/50',
    iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  {
    icon: Wind,
    title: 'Cyclone Preparedness',
    description: 'High-wind protection measures, storm surge warnings, and pre-impact emergency prep.',
    glowColor: 'rgba(99, 102, 241, 0.25)',
    borderColor: 'border-indigo-500/20 group-hover:border-indigo-500/50',
    iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
  },
  {
    icon: PackageCheck,
    title: 'Emergency Kit Checklist',
    description: 'Crucial survival supply guide: clean water, non-perishables, first-aid, and power banks.',
    glowColor: 'rgba(245, 158, 11, 0.25)',
    borderColor: 'border-amber-500/20 group-hover:border-amber-500/50',
    iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
];

const SUGGESTED_QUESTIONS = [
  { label: 'Flooding near my house', query: 'What should I do if there is flooding near my house?' },
  { label: 'Earthquake safety tips', query: 'What are essential earthquake safety tips?' },
  { label: 'Cyclone preparation', query: 'How do I prepare my family for an incoming cyclone?' },
  { label: 'Emergency kit checklist', query: 'What items must be in an emergency survival kit?' },
  { label: 'Heatwave precautions', query: 'How to protect against severe heatwave and dehydration?' },
  { label: 'Find emergency contacts', query: 'What are the main emergency numbers for NDRF and helpline in India?' },
];

export const WelcomeView = ({
  startButtonText = 'Start Voice Conversation',
  onStartCall,
  ref,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const featureSectionRef = useRef<HTMLDivElement>(null);

  const handleSelectSuggestion = (query: string) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('suraksha_pending_question', query);
    }
    onStartCall();
  };

  const handleScrollToFeatures = () => {
    featureSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={ref} className="relative min-h-screen w-full overflow-x-hidden bg-[#030712] text-white selection:bg-blue-600/30">
      {/* Dynamic Background Glowing Light Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.12, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 left-1/2 size-[650px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[130px]"
        />
        <motion.div
          animate={{ opacity: [0.2, 0.5, 0.2], scale: [1, 1.2, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 2.5 }}
          className="absolute top-1/3 -left-40 size-[550px] rounded-full bg-red-600/10 blur-[140px]"
        />
        <motion.div
          animate={{ opacity: [0.2, 0.5, 0.2], scale: [1, 1.15, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
          className="absolute bottom-10 right-0 size-[600px] rounded-full bg-indigo-600/15 blur-[150px]"
        />
      </div>

      {/* Main Content Wrap */}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-6 pt-32 pb-24 md:pt-44">
        
        {/* HERO SECTION */}
        <section className="flex w-full flex-col items-center text-center">
          
          {/* Top Challenge Badge */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-blue-500/30 bg-blue-950/40 px-4 py-1.5 backdrop-blur-xl shadow-[0_0_20px_rgba(37,99,235,0.15)]"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-blue-500" />
            </span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-blue-300 uppercase">
              Voice For Bharat Challenge 2026
            </span>
          </motion.div>

          {/* Logo with Multi-Layered Emergency Radar Pulse */}
          <div className="relative mb-10 flex items-center justify-center">
            <span className="animate-radar-pulse absolute size-36 rounded-full border border-blue-500/40" />
            <span className="animate-radar-pulse absolute size-48 rounded-full border border-blue-500/20 [animation-delay:1s]" />
            <span className="animate-radar-pulse absolute size-60 rounded-full border border-red-500/15 [animation-delay:2s]" />

            <motion.div
              whileHover={{ scale: 1.08, rotate: 2 }}
              transition={{ type: 'spring', stiffness: 350, damping: 20 }}
              className="relative flex size-28 items-center justify-center rounded-3xl border border-white/20 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-1.5 shadow-[0_0_50px_rgba(37,99,235,0.25)] backdrop-blur-2xl"
            >
              <div className="flex size-full items-center justify-center rounded-[20px] bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 p-0.5">
                <div className="flex size-full items-center justify-center rounded-[18px] bg-[#030712]">
                  <span className="text-6xl drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">🛡️</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-5xl font-black tracking-tight text-transparent md:text-7xl"
          >
            Suraksha AI
          </motion.h1>

          {/* Subtitle */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 bg-gradient-to-r from-blue-400 via-indigo-300 to-red-400 bg-clip-text text-xl font-bold tracking-wide text-transparent md:text-3xl"
          >
            AI Disaster Response Voice Assistant
          </motion.h2>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300/90 md:text-lg"
          >
            Get instant voice guidance during floods, earthquakes, cyclones, heatwaves, landslides, and other emergencies. Simply speak naturally and receive calm, accurate, life-saving guidance powered by AI.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col items-center justify-center gap-5 sm:flex-row"
          >
            {/* Primary Button with Shimmer Light Beam Effect */}
            <Button
              size="lg"
              onClick={onStartCall}
              aria-label="Start Voice Conversation"
              className="group relative h-15 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-9 text-base font-bold text-white shadow-[0_0_30px_rgba(37,99,235,0.35)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_50px_rgba(37,99,235,0.55)] active:scale-95"
            >
              {/* Shimmer Light Beam */}
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
              <span className="flex items-center gap-3">
                <span className="flex size-7 items-center justify-center rounded-full bg-white/20">
                  <Mic className="size-4 animate-pulse text-white" />
                </span>
                <span>🎤 {startButtonText}</span>
              </span>
            </Button>

            {/* Secondary Glass Button */}
            <Button
              size="lg"
              variant="outline"
              onClick={handleScrollToFeatures}
              className="h-15 rounded-full border border-white/15 bg-slate-900/60 px-7 text-sm font-semibold text-slate-200 backdrop-blur-xl transition-all duration-300 hover:border-white/30 hover:bg-slate-800/80 hover:text-white hover:shadow-lg"
            >
              <span className="flex items-center gap-2">
                <span>Learn More</span>
                <ArrowDown className="size-4 transition-transform group-hover:translate-y-1" />
              </span>
            </Button>
          </motion.div>
        </section>

        {/* SUGGESTED QUESTIONS SECTION */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-20 w-full max-w-4xl rounded-3xl border border-white/10 bg-slate-900/40 p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] backdrop-blur-2xl md:p-10"
        >
          <div className="flex items-center justify-center gap-2 text-[11px] font-extrabold tracking-[0.2em] text-blue-400 uppercase">
            <Sparkles className="size-4" />
            <span>Suggested Voice Queries</span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {SUGGESTED_QUESTIONS.map((item) => (
              <motion.button
                key={item.label}
                whileHover={{ scale: 1.02, translateY: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectSuggestion(item.query)}
                className="group flex items-center justify-between rounded-2xl border border-white/[0.08] bg-slate-950/70 px-4.5 py-4 text-left text-xs font-semibold text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-blue-500/40 hover:bg-blue-950/40 hover:text-white hover:shadow-[0_0_20px_rgba(37,99,235,0.15)]"
              >
                <span>{item.label}</span>
                <span className="text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-blue-400">→</span>
              </motion.button>
            ))}
          </div>
        </motion.section>

        {/* FEATURE CARDS SECTION */}
        <section ref={featureSectionRef} className="mt-32 w-full pt-4">
          <div className="text-center">
            <h3 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Comprehensive Disaster Response Capabilities
            </h3>
            <p className="mt-3 text-sm text-slate-400 md:text-base">
              Built specifically for emergency preparedness, evacuation safety, and crisis management in India.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_CARDS.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`group relative flex flex-col rounded-3xl border ${card.borderColor} bg-gradient-to-b from-slate-900/80 via-slate-900/50 to-slate-950/90 p-7 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-2xl transition-all duration-300 hover:shadow-[0_20px_40px_-15px_rgba(37,99,235,0.2)]`}
                >
                  <div className={`mb-5 flex size-13 items-center justify-center rounded-2xl border ${card.iconBg} shadow-md`}>
                    <Icon className="size-6" />
                  </div>
                  <h4 className="text-lg font-bold tracking-tight text-white">{card.title}</h4>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300/80">
                    {card.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-36 flex w-full flex-col items-center justify-between border-t border-white/10 pt-10 text-xs text-slate-400 md:flex-row">
          <div className="flex flex-col items-center gap-1 md:items-start">
            <p className="font-bold text-white">Built by Ayush Raj</p>
            <p className="text-slate-400">VoiceForBharat Challenge 2026</p>
          </div>

          <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-400 md:mt-0">
            <span>Powered by</span>
            <span className="font-semibold text-blue-400">Murf Falcon</span> •
            <span className="font-semibold text-indigo-400">LiveKit</span> •
            <span className="font-semibold text-sky-400">Gemini</span> •
            <span className="font-semibold text-emerald-400">Deepgram</span>
          </div>

          <div className="mt-5 flex items-center gap-4 md:mt-0">
            <a
              href="https://github.com/iam-ayushraj05"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Repository"
              className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-slate-900/60 text-slate-300 transition-all hover:border-white/30 hover:bg-slate-800 hover:text-white"
            >
              <Github className="size-4.5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-slate-900/60 text-slate-300 transition-all hover:border-white/30 hover:bg-slate-800 hover:text-white"
            >
              <Linkedin className="size-4.5" />
            </a>
          </div>
        </footer>

      </div>
    </div>
  );
};



