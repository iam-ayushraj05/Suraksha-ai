'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  ArrowRight,
  Waves,
  Globe,
  Wind,
  Flame,
  Zap,
  PackageCheck,
  Shield,
  Clock,
  Volume2,
  ExternalLink,
  ChevronDown,
  Menu,
  X,
  FileText,
  AlertTriangle,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/app/theme-toggle';

interface WelcomeViewProps {
  startButtonText?: string;
  onStartCall: () => void;
  onViewHistory?: () => void;
}

interface SafetyGuide {
  title: string;
  icon: React.ComponentType<any>;
  emoji: string;
  bgGlow: string;
  borderColor: string;
  textColor: string;
  summary: string;
  before: string[];
  during: string[];
  after: string[];
}

const SAFETY_GUIDES: Record<string, SafetyGuide> = {
  floods: {
    title: 'Flood Safety',
    icon: Waves,
    emoji: '🌊',
    bgGlow: 'rgba(59, 130, 246, 0.15)',
    borderColor: 'border-blue-500/20 hover:border-blue-500/40',
    textColor: 'text-blue-400',
    summary: 'Essential preparation and evacuation procedures for rising water levels.',
    before: [
      'Identify nearby elevated areas and safe shelters.',
      'Prepare an emergency survival kit with clean drinking water.',
      'Keep electrical appliances unplugged and store valuables high up.'
    ],
    during: [
      'Evacuate immediately if advised by local authorities.',
      'Do not walk, swim, or drive through moving flood waters.',
      'Stay off bridges over fast-moving water.'
    ],
    after: [
      'Avoid floodwaters as they may be contaminated or electrically charged.',
      'Return home only when local authorities declare it safe.',
      'Check for structural damage before entering buildings.'
    ]
  },
  earthquakes: {
    title: 'Earthquake Safety',
    icon: Globe,
    emoji: '🌍',
    bgGlow: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'border-emerald-500/20 hover:border-emerald-500/40',
    textColor: 'text-emerald-400',
    summary: 'Immediate drop-cover-hold actions and safety steps during tremors.',
    before: [
      'Secure heavy objects, shelves, and appliances to walls.',
      'Identify safe spots in each room (under sturdy tables).',
      'Keep a family emergency plan and emergency contacts ready.'
    ],
    during: [
      'DROP to the ground, COVER under a sturdy table, and HOLD ON.',
      'If outdoors, move away from buildings, streetlights, and utility wires.',
      'If in a vehicle, stop as quickly as safety permits and stay inside.'
    ],
    after: [
      'Expect aftershocks and remain cautious.',
      'Check yourself and others for injuries; administer first aid.',
      'Check utility lines (gas, water, electricity) for damage.'
    ]
  },
  cyclones: {
    title: 'Cyclone Safety',
    icon: Wind,
    emoji: '🌪️',
    bgGlow: 'rgba(99, 102, 241, 0.15)',
    borderColor: 'border-indigo-500/20 hover:border-indigo-500/40',
    textColor: 'text-indigo-400',
    summary: 'Home securing methods and survival steps during high winds.',
    before: [
      'Secure loose tiles, doors, windows, and clear debris.',
      'Keep dry food, medicine, and torchlights fully stocked.',
      'Identify the nearest cyclone shelter in your municipality.'
    ],
    during: [
      'Stay indoors and keep windows closed tightly.',
      'Unplug all electrical equipment to prevent power surges.',
      'If the cyclone eye passes, do not go outside — winds will resume quickly.'
    ],
    after: [
      'Do not go near loose or damaged electrical wires.',
      'Watch out for fallen trees, debris, and waterlogged paths.',
      'Consume only safe, boiled, or bottled water.'
    ]
  },
  landslides: {
    title: 'Landslide Safety',
    icon: AlertTriangle,
    emoji: '⛰️',
    bgGlow: 'rgba(239, 68, 68, 0.15)',
    borderColor: 'border-red-500/20 hover:border-red-500/40',
    textColor: 'text-red-400',
    summary: 'Early warning indicators and escape guidelines in hilly terrain.',
    before: [
      'Monitor weather reports for heavy, continuous rainfall.',
      'Watch for unusual sounds: cracking trees, shifting boulders.',
      'Avoid building on steep slopes or near drainage channels.'
    ],
    during: [
      'Evacuate immediately if you suspect imminent landslide danger.',
      'If escape is impossible, curl into a tight ball and protect your head.',
      'Stay alert while driving — watch for collapsed pavement or fallen mud.'
    ],
    after: [
      'Stay away from the landslide area — further slide activity may occur.',
      'Check for injured or trapped persons near the path without entering it.',
      'Report broken utility lines to emergency services immediately.'
    ]
  },
  heatwaves: {
    title: 'Heatwave Safety',
    icon: Flame,
    emoji: '☀️',
    bgGlow: 'rgba(249, 115, 22, 0.15)',
    borderColor: 'border-orange-500/20 hover:border-orange-500/40',
    textColor: 'text-orange-400',
    summary: 'Heatstroke prevention, cooling techniques, and hydration protocols.',
    before: [
      'Store sufficient ORS, coconut water, and home fluids.',
      'Insulate your home using dark curtains or reflective materials.',
      'Keep outdoor physical work scheduled for cooler parts of the day.'
    ],
    during: [
      'Drink water frequently, even if you do not feel thirsty.',
      'Wear lightweight, loose-fitting, light-colored cotton clothes.',
      'Avoid going out between 12:00 PM and 4:00 PM.'
    ],
    after: [
      'If someone feels dizzy or hot, move them to a shade or air-conditioned room.',
      'Apply cool wet clothes to their body and offer cool water.',
      'Call emergency numbers immediately if symptoms of heatstroke persist.'
    ]
  },
  lightning: {
    title: 'Lightning Safety',
    icon: Zap,
    emoji: '⚡',
    bgGlow: 'rgba(234, 179, 8, 0.15)',
    borderColor: 'border-yellow-500/20 hover:border-yellow-500/40',
    textColor: 'text-yellow-400',
    summary: 'Indoor safety guidelines and lightning safety positions.',
    before: [
      'Unplug valuable electronic appliances before a storm.',
      'Avoid outdoor activities when thunderstorms are forecast.',
      'Make sure tall structures have functioning lightning rods.'
    ],
    during: [
      'Remember: "When thunder roars, go indoors" (seek a sturdy building).',
      'If caught outside, squat low with feet close together (minimize ground contact).',
      'Do not stand under tall trees, poles, or metal structures.'
    ],
    after: [
      'Wait at least 30 minutes after the last clap of thunder before going outside.',
      'People struck by lightning do not carry an electrical charge — administer CPR safely.',
      'Seek professional medical assistance immediately for victims.'
    ]
  },
  storms: {
    title: 'Severe Storms',
    icon: Wind,
    emoji: '🌧️',
    bgGlow: 'rgba(139, 92, 246, 0.15)',
    borderColor: 'border-violet-500/20 hover:border-violet-500/40',
    textColor: 'text-violet-400',
    summary: 'Precautions during severe thunderstorms, squalls, and cloudbursts.',
    before: [
      'Prune dead or weak tree branches that could fall on your house.',
      'Secure outdoor items like trash cans, garden tools, and furniture.',
      'Keep backup power sources charged and flashlights handy.'
    ],
    during: [
      'Stay indoors and stay away from windows and glass doors.',
      'Avoid using landline phones and running tap water.',
      'If driving, pull over safely away from trees and power lines.'
    ],
    after: [
      'Watch out for flash flooding along streams or low-lying areas.',
      'Avoid fallen power lines and report them to electricity boards.',
      'Assess home damage safely using flashlight rather than open candles.'
    ]
  },
  kit: {
    title: 'Emergency Kit',
    icon: PackageCheck,
    emoji: '🎒',
    bgGlow: 'rgba(244, 63, 94, 0.15)',
    borderColor: 'border-rose-500/20 hover:border-rose-500/40',
    textColor: 'text-rose-400',
    summary: 'A checklists of critical items for a 72-hour survival bag.',
    before: [
      'Water: 3-4 liters per person per day for drinking and hygiene.',
      'Food: Non-perishable, ready-to-eat dry food items.',
      'First Aid Kit: Antiseptics, bandages, pain relievers, and prescription medicines.'
    ],
    during: [
      'Keep the bag in an easily accessible, dry location.',
      'Ensure family members know where the emergency kit is stored.',
      'Include photocopies of identification cards, deeds, and cash.'
    ],
    after: [
      'Rotate stored food and water every 6 months.',
      'Ensure power bank is fully recharged regularly.',
      'Update prescription medicines before they expire.'
    ]
  }
};

export const WelcomeView = ({
  startButtonText = 'Talk to Suraksha AI',
  onStartCall,
  onViewHistory,
  ref,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedGuideKey, setSelectedGuideKey] = useState<string | null>(null);

  const howItWorksRef = useRef<HTMLDivElement>(null);
  const safetyGuidesRef = useRef<HTMLDivElement>(null);
  const emergencyInfoRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (elementRef: React.RefObject<HTMLDivElement | null>) => {
    setMobileMenuOpen(false);
    elementRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectSuggestedQuery = (query: string) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('suraksha_pending_question', query);
    }
    onStartCall();
  };

  return (
    <div
      ref={ref}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#050A14] text-slate-100 font-sans antialiased selection:bg-blue-600/30"
    >
      {/* Background Orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-20%] left-[20%] size-[800px] rounded-full bg-blue-900/10 blur-[150px]" />
        <div className="absolute bottom-[10%] right-[-10%] size-[600px] rounded-full bg-indigo-900/10 blur-[150px]" />
        <div className="absolute top-[40%] left-[-10%] size-[500px] rounded-full bg-red-950/5 blur-[120px]" />
      </div>

      {/* ─── NAVIGATION BAR ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-900 bg-[#050A14]/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600/10 border border-blue-500/30 text-blue-400">
              <Shield className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black tracking-tight text-white">Suraksha AI</span>
                <span className="rounded-full bg-blue-950 border border-blue-500/30 px-2 py-0.5 text-[9px] font-bold text-blue-400">
                  v1.2
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500">Voice Disaster Response</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors">
              Home
            </button>
            <button onClick={() => scrollToSection(howItWorksRef)} className="hover:text-white transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollToSection(safetyGuidesRef)} className="hover:text-white transition-colors">
              Safety Guides
            </button>
            <button onClick={() => scrollToSection(emergencyInfoRef)} className="hover:text-white transition-colors">
              Emergency Info
            </button>

            <button onClick={() => scrollToSection(aboutRef)} className="hover:text-white transition-colors">
              About
            </button>
          </div>

          {/* Right Header Actions */}
          <div className="hidden md:flex items-center gap-4">
            <span className="rounded-full bg-slate-900 border border-slate-800 px-3.5 py-1 text-[10px] font-bold text-slate-400 tracking-wider">
              VOICEFORBHARAT 2026
            </span>
            <ThemeToggle />
            <Button
              id="nav-start-call-button"
              size="sm"
              onClick={onStartCall}
              className="rounded-full bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-md shadow-blue-500/10 transition-transform active:scale-95"
            >
              <Mic className="mr-1.5 size-3.5" />
              Talk to Suraksha
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggle />
            <Button
              size="sm"
              onClick={onStartCall}
              className="rounded-full bg-blue-600 hover:bg-blue-700 text-[10px] font-bold text-white h-8 px-3"
            >
              <Mic className="mr-1 size-3" />
              Talk
            </Button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-400 hover:text-white focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="border-t border-slate-900 bg-[#050A14] md:hidden overflow-hidden"
            >
              <div className="flex flex-col gap-4 px-6 py-6 text-sm font-semibold text-slate-400">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left py-2 hover:text-white"
                >
                  Home
                </button>
                <button onClick={() => scrollToSection(howItWorksRef)} className="text-left py-2 hover:text-white">
                  How It Works
                </button>
                <button onClick={() => scrollToSection(safetyGuidesRef)} className="text-left py-2 hover:text-white">
                  Safety Guides
                </button>
                <button onClick={() => scrollToSection(emergencyInfoRef)} className="text-left py-2 hover:text-white">
                  Emergency Info
                </button>

                <button onClick={() => scrollToSection(aboutRef)} className="text-left py-2 hover:text-white">
                  About
                </button>
                <div className="pt-4 border-t border-slate-900 flex justify-between items-center">
                  <span className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">
                    VoiceForBharat Challenge 2026
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ─── HERO SECTION ───────────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-6 pt-16 pb-20 md:py-32 z-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          
          {/* Hero Left Content */}
          <div className="flex flex-col lg:col-span-7 items-start text-left">
            {/* Tagline Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-950/30 px-3.5 py-1"
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-blue-500" />
              </span>
              <span className="text-[10px] font-extrabold tracking-[0.15em] text-blue-300 uppercase">
                Voice-First Disaster Response for India
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl font-extrabold leading-tight text-white sm:text-6xl tracking-tight"
            >
              Stay calm.<br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
                Know what to do.
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
            >
              Get clear, practical disaster safety guidance through a natural voice conversation — when every second matters. Speak naturally in English, Hindi, or Hinglish.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 flex flex-col w-full sm:flex-row gap-4"
            >
              <Button
                id="hero-start-suraksha-btn"
                size="lg"
                onClick={onStartCall}
                className="group relative rounded-full bg-blue-600 hover:bg-blue-700 text-sm font-bold text-white px-8 h-12 shadow-[0_0_30px_rgba(37,99,235,0.2)] transition-transform active:scale-95"
              >
                <span className="flex items-center gap-2">
                  <Mic className="size-4 animate-pulse" />
                  <span>{startButtonText}</span>
                </span>
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => scrollToSection(safetyGuidesRef)}
                className="rounded-full border border-slate-800 bg-slate-900/30 text-sm font-semibold text-slate-300 hover:bg-slate-900/60 hover:text-white h-12 px-6"
              >
                Explore Safety Guides
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-xs text-slate-500 font-semibold border-t border-slate-900/60 pt-6 w-full max-w-xl"
            >
              <div className="flex items-center gap-2">
                <div className="size-1.5 rounded-full bg-blue-500/60" />
                <span>Voice-first interface</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-1.5 rounded-full bg-indigo-500/60" />
                <span>India-focused safety scenarios</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-1.5 rounded-full bg-emerald-500/60" />
                <span>Real-time response</span>
              </div>
            </motion.div>
          </div>

          {/* Hero Right: Interactive Visualizer Standin */}
          <div className="flex lg:col-span-5 items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative flex flex-col items-center justify-center w-full max-w-sm rounded-[32px] border border-slate-900 bg-slate-950/40 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-md"
            >
              {/* Radar pulse rings */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-[32px]">
                <div className="absolute size-44 rounded-full border border-blue-500/5 animate-radar-pulse" />
                <div className="absolute size-64 rounded-full border border-blue-500/5 animate-radar-pulse [animation-delay:1s]" />
              </div>

              {/* Logo shield container */}
              <div className="relative mb-8 flex size-24 items-center justify-center rounded-3xl border border-white/5 bg-[#0a101d] shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
                <div className="flex size-full items-center justify-center rounded-[22px] bg-gradient-to-tr from-blue-600/30 to-indigo-600/30 p-0.5">
                  <div className="flex size-full items-center justify-center rounded-[20px] bg-[#050A14]">
                    <Shield className="size-10 text-blue-400" />
                  </div>
                </div>
              </div>

              {/* Heading / State label */}
              <div className="flex flex-col items-center gap-1.5 text-center z-10">
                <span className="rounded-full bg-blue-950/60 border border-blue-500/20 px-3.5 py-1 text-[10px] font-bold text-blue-400 tracking-wider">
                  READY TO CONNECT
                </span>
                <h3 className="text-lg font-bold text-white">Suraksha Voice Engine</h3>
                <p className="text-xs text-slate-500 max-w-[240px]">
                  Click the button below or start voice query to begin.
                </p>
              </div>

              {/* Action Button inside Visualizer */}
              <Button
                onClick={onStartCall}
                className="mt-8 group w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-xs font-bold text-white py-6 shadow-lg shadow-blue-500/10 active:scale-95 transition-transform"
              >
                <Mic className="mr-2 size-4 group-hover:scale-110 transition-transform" />
                Start Voice Assistant
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SUGGESTED QUESTIONS (Quick Chip Shortcuts) ────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-4 z-10 relative">
        <div className="rounded-3xl border border-slate-900 bg-slate-950/30 p-6 backdrop-blur-sm">
          <p className="text-center text-[10px] font-extrabold text-slate-500 tracking-widest uppercase">
            Suggested questions to get started
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            <button
              onClick={() => handleSelectSuggestedQuery('What should I do if there is flooding near my house?')}
              className="rounded-full border border-slate-800 bg-slate-950/60 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-blue-500/30 hover:bg-blue-950/20 hover:text-white transition-all active:scale-95"
            >
              🌊 Flood safety steps
            </button>
            <button
              onClick={() => handleSelectSuggestedQuery('How do I drop cover hold during an earthquake?')}
              className="rounded-full border border-slate-800 bg-slate-950/60 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-emerald-500/30 hover:bg-emerald-950/20 hover:text-white transition-all active:scale-95"
            >
              🌍 Earthquake protocol
            </button>
            <button
              onClick={() => handleSelectSuggestedQuery('What items must be in an emergency survival kit?')}
              className="rounded-full border border-slate-800 bg-slate-950/60 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-rose-500/30 hover:bg-rose-950/20 hover:text-white transition-all active:scale-95"
            >
              🎒 Emergency kit items
            </button>
            <button
              onClick={() => handleSelectSuggestedQuery('How do we prepare our family for a cyclone?')}
              className="rounded-full border border-slate-800 bg-slate-950/60 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-indigo-500/30 hover:bg-indigo-950/20 hover:text-white transition-all active:scale-95"
            >
              🌪️ Cyclone precautions
            </button>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS SECTION ───────────────────────────────────────────── */}
      <section ref={howItWorksRef} className="mx-auto max-w-7xl px-6 py-20 z-10 relative">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl tracking-tight">
            Help when you need it.
          </h2>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            Suraksha AI is designed to deliver immediate, concise information through a simplified voice loop.
          </p>
        </div>

        {/* 3 Step Process */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          {/* Step 1 */}
          <div className="flex flex-col items-center text-center p-6 rounded-3xl border border-slate-900 bg-slate-950/20 backdrop-blur-md">
            <span className="text-xs font-bold text-blue-500 tracking-widest uppercase">
              STEP 01
            </span>
            <h3 className="mt-3 text-base font-bold text-white">Speak naturally</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Ask your question using your voice in English, Hindi, or Hinglish. No typing required.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center text-center p-6 rounded-3xl border border-slate-900 bg-slate-950/20 backdrop-blur-md">
            <span className="text-xs font-bold text-indigo-500 tracking-widest uppercase">
              STEP 02
            </span>
            <h3 className="mt-3 text-base font-bold text-white">Suraksha understands</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              LiveKit streams your speech, Deepgram transcribes it, and Gemini processes the query.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center p-6 rounded-3xl border border-slate-900 bg-slate-950/20 backdrop-blur-md">
            <span className="text-xs font-bold text-emerald-500 tracking-widest uppercase">
              STEP 03
            </span>
            <h3 className="mt-3 text-base font-bold text-white">Get clear guidance</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Receive a concise voice response generated by Murf Falcon, designed for calm emergency guidance.
            </p>
          </div>

        </div>

        {/* Mini waveform between steps */}
        <div className="mt-12 flex justify-center items-center gap-1.5 h-6 opacity-30" aria-hidden="true">
          {[12, 18, 24, 14, 8, 16, 22, 10, 14, 20, 24, 18, 12].map((h, i) => (
            <div
              key={i}
              className="w-1 rounded-full bg-indigo-500"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      </section>

      {/* ─── SAFETY GUIDES SECTION (DISASTER CATEGORY) ──────────────────────── */}
      <section ref={safetyGuidesRef} className="mx-auto max-w-7xl px-6 py-20 z-10 relative">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl tracking-tight">
            How can Suraksha AI help?
          </h2>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            Choose a situation to explore practical safety guidance. Click any card to view emergency actions.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(SAFETY_GUIDES).map(([key, guide]) => {
            const Icon = guide.icon;
            return (
              <motion.div
                key={key}
                whileHover={{ y: -6, scale: 1.01 }}
                onClick={() => setSelectedGuideKey(key)}
                className={`group cursor-pointer relative flex flex-col rounded-3xl border ${guide.borderColor} bg-[#07111F]/40 p-6 transition-all duration-300 hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)] backdrop-blur-md`}
              >
                {/* Visual Glow */}
                <div
                  className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 24px ${guide.bgGlow}`,
                  }}
                />

                <div className="mb-4 flex items-center justify-between">
                  <div className={`flex size-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 ${guide.textColor}`}>
                    <Icon className="size-5" />
                  </div>
                  <span className="text-lg">{guide.emoji}</span>
                </div>

                <h3 className="text-sm font-bold text-white tracking-tight">{guide.title}</h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed flex-grow">
                  {guide.summary}
                </p>

                <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-blue-400 opacity-80 group-hover:opacity-100 transition-opacity">
                  <span>View Details</span>
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Safety Guide Detail Modal ── */}
        <AnimatePresence>
          {selectedGuideKey && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[32px] border border-slate-850 bg-[#07111F] p-6 sm:p-8 text-left shadow-2xl"
              >
                {/* Modal close button */}
                <button
                  onClick={() => setSelectedGuideKey(null)}
                  className="absolute top-6 right-6 size-8 flex items-center justify-center rounded-full bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white transition-colors"
                  aria-label="Close modal"
                >
                  <X className="size-4" />
                </button>

                {/* Modal header */}
                <div className="flex items-center gap-3.5 pb-6 border-b border-slate-900">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
                    {React.createElement(SAFETY_GUIDES[selectedGuideKey].icon, { className: 'size-6' })}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{SAFETY_GUIDES[selectedGuideKey].title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{SAFETY_GUIDES[selectedGuideKey].summary}</p>
                  </div>
                </div>

                {/* Modal body content */}
                <div className="mt-6 space-y-6">
                  {/* Before */}
                  <div>
                    <h4 className="text-xs font-extrabold tracking-widest text-slate-500 uppercase flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-indigo-500" />
                      Before (Prepare)
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
                      {SAFETY_GUIDES[selectedGuideKey].before.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-indigo-400 select-none">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* During */}
                  <div>
                    <h4 className="text-xs font-extrabold tracking-widest text-slate-500 uppercase flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-orange-500" />
                      During (Take Action)
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
                      {SAFETY_GUIDES[selectedGuideKey].during.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-orange-400 select-none">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* After */}
                  <div>
                    <h4 className="text-xs font-extrabold tracking-widest text-slate-500 uppercase flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      After (Post-Disaster)
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
                      {SAFETY_GUIDES[selectedGuideKey].after.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-emerald-400 select-none">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Modal footer query shortcuts */}
                <div className="mt-8 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-[10px] text-slate-500">
                    Ask Suraksha AI for specific details.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => {
                      const query = `Provide detailed safety advice about ${SAFETY_GUIDES[selectedGuideKey].title}`;
                      setSelectedGuideKey(null);
                      handleSelectSuggestedQuery(query);
                    }}
                    className="rounded-full bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white px-5"
                  >
                    Ask Suraksha Voice Assistant
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </section>

      {/* ─── WHY SURAKSHA AI SECTION ────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-20 z-10 relative">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl tracking-tight">
            Built for moments when clarity matters.
          </h2>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            Providing accessible, calm, and localized safety information during emergency conditions.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Point 1 */}
          <div className="p-6 rounded-3xl border border-slate-900 bg-[#07111F]/30 backdrop-blur-md">
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-850 text-blue-400">
              <Mic className="size-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">Voice-First</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Hands-free interaction designed for quick, direct queries when reading or typing is not possible.
            </p>
          </div>

          {/* Point 2 */}
          <div className="p-6 rounded-3xl border border-slate-900 bg-[#07111F]/30 backdrop-blur-md">
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-850 text-indigo-400">
              <MapPin className="size-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">India-Focused</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Safety responses customized around localized disasters, weather patterns, and structures in India.
            </p>
          </div>

          {/* Point 3 */}
          <div className="p-6 rounded-3xl border border-slate-900 bg-[#07111F]/30 backdrop-blur-md">
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-850 text-emerald-400">
              <Volume2 className="size-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">Calm Responses</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Short, clear communication containing essential checklists designed to guide without creating panic.
            </p>
          </div>

          {/* Point 4 */}
          <div className="p-6 rounded-3xl border border-slate-900 bg-[#07111F]/30 backdrop-blur-md">
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-850 text-orange-400">
              <Shield className="size-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">Safety Guardrails</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Operates purely as an educational information tool. Does not issue official warnings or replace local authorities.
            </p>
          </div>

          {/* Point 5 */}
          <div className="p-6 rounded-3xl border border-slate-900 bg-[#07111F]/30 backdrop-blur-md">
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-850 text-amber-400">
              <Globe className="size-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">Multilingual</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Understands and replies in English, Hindi, or conversational code-mixed Hinglish.
            </p>
          </div>

          {/* Point 6 */}
          <div className="p-6 rounded-3xl border border-slate-900 bg-[#07111F]/30 backdrop-blur-md">
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-950 border border-slate-850 text-teal-400">
              <Clock className="size-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">24/7 Availability</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Immediate access to preparedness resources and emergency reference guidelines at any hour.
            </p>
          </div>
        </div>
      </section>

      {/* ─── EMERGENCY REFERENCE HELPLINES ──────────────────────────────────── */}
      <section ref={emergencyInfoRef} className="mx-auto max-w-7xl px-6 py-20 z-10 relative">
        <div className="rounded-[40px] border border-red-500/20 bg-gradient-to-br from-red-950/15 via-[#07111F]/40 to-slate-950/40 p-8 sm:p-12 shadow-xl backdrop-blur-md">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/30 px-3.5 py-1 text-[10px] font-bold text-red-400 tracking-wider">
              <AlertTriangle className="size-3.5" />
              <span>OFFICIAL EMERGENCY REFERENCES</span>
            </div>
            <h2 className="mt-6 text-2xl font-extrabold text-white sm:text-3xl tracking-tight">
              Need emergency help?
            </h2>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              If you are in immediate danger, please dial official government helpline numbers. Suraksha AI is an informational voice tool, not an emergency services dispatch console.
            </p>
          </div>

          {/* Helpline grid */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* 112 */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/60 backdrop-blur-sm">
              <span className="text-3xl font-black text-red-400">112</span>
              <h3 className="mt-2 text-sm font-bold text-white">National Helpline</h3>
              <p className="mt-1 text-xs text-slate-500">
                Single unified emergency support across India.
              </p>
            </div>

            {/* 108 */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/60 backdrop-blur-sm">
              <span className="text-3xl font-black text-orange-400">108</span>
              <h3 className="mt-2 text-sm font-bold text-white">Medical Helpline</h3>
              <p className="mt-1 text-xs text-slate-500">
                Ambulance and critical medical emergency support.
              </p>
            </div>

            {/* NDRF */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/60 backdrop-blur-sm">
              <span className="text-3xl font-black text-blue-400">NDRF</span>
              <h3 className="mt-2 text-sm font-bold text-white">Disaster Force</h3>
              <p className="mt-1 text-xs text-slate-500">
                National Disaster Response Force control room.
              </p>
            </div>
          </div>

          {/* Important disclaimer */}
          <div className="mt-10 pt-6 border-t border-slate-900/60 text-xs text-slate-500 leading-relaxed">
            <span className="font-bold text-slate-400">Disclaimer:</span> Suraksha AI provides informational safety guidance based on standard procedures. Always prioritize direct instructions from local authorities, police, fire, NDRF, and official warning bulletins over any AI response.
          </div>
        </div>
      </section>

      {/* ─── ABOUT / VOICE CHALLENGE ────────────────────────────────────────── */}
      <section ref={aboutRef} className="mx-auto max-w-7xl px-6 py-20 z-10 relative">
        <div className="rounded-3xl border border-slate-900 bg-[#07111F]/20 p-8 sm:p-10 backdrop-blur-sm flex flex-col md:flex-row items-start justify-between gap-10">
          <div className="max-w-xl">
            <span className="text-[10px] font-extrabold text-blue-400 tracking-wider uppercase">
              ABOUT THE PROJECT
            </span>
            <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
              VoiceForBharat Challenge 2026
            </h2>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Suraksha AI is built as part of the VoiceForBharat Challenge 2026 under the Disaster Response track. It aims to showcase the power of low-latency voice AI in critical crisis situations, leveraging state-of-the-art models configured to understand multilingual inputs from users in India.
            </p>
          </div>

          <div className="flex flex-col gap-3 min-w-[200px] text-xs text-slate-500 font-semibold">
            <div className="flex justify-between py-1.5 border-b border-slate-900">
              <span className="text-slate-400">Agent Engine</span>
              <span className="text-slate-300">LiveKit Python</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-900">
              <span className="text-slate-400">Speech-To-Text</span>
              <span className="text-slate-300">Deepgram Nova-3</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-900">
              <span className="text-slate-400">AI Reasoning</span>
              <span className="text-slate-300">Gemini Pro</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-900">
              <span className="text-slate-400">Text-To-Speech</span>
              <span className="text-slate-300">Murf Falcon</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-900 bg-[#050A14] py-12 z-10 relative">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 border border-blue-500/30 text-blue-400">
                <Shield className="size-3.5" />
              </div>
              <span className="text-sm font-black text-white">Suraksha AI</span>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 max-w-xs">
              AI-powered voice-first disaster response assistant for India. Designed for accessibility during critical events.
            </p>
          </div>

          {/* Footer links */}
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-[11px] font-semibold text-slate-500">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-slate-300 transition-colors">
              Home
            </button>
            <button onClick={() => scrollToSection(safetyGuidesRef)} className="hover:text-slate-300 transition-colors">
              Safety Guides
            </button>
            <button onClick={() => scrollToSection(howItWorksRef)} className="hover:text-slate-300 transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollToSection(emergencyInfoRef)} className="hover:text-slate-300 transition-colors">
              Emergency Info
            </button>

            <a
              href="https://github.com/iam-ayushraj05/Suraksha-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-slate-300 transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>

        {/* Developer details and disclaimer footer bar */}
        <div className="mx-auto max-w-7xl px-6 mt-8 pt-8 border-t border-slate-900/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-slate-500">
          <p>© 2026 Suraksha AI. Built by Ayush Raj.</p>
          <p>VoiceForBharat Challenge 2026 • Powered by LiveKit, Deepgram, Gemini, and Murf Falcon</p>
        </div>
      </footer>
    </div>
  );
};
