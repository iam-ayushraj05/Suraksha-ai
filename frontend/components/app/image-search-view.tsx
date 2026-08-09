'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Search,
  X,
  Waves,
  Globe,
  Wind,
  Flame,
  Zap,
  PackageCheck,
  AlertTriangle,
  ExternalLink,
  Shield,
  Download,
  ZoomIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImageSearchViewProps {
  onBackToHome: () => void;
  className?: string;
}

interface SafetyImage {
  id: string;
  title: string;
  description: string;
  category: string;
  emoji: string;
  gradient: string;
  iconColor: string;
  icon: React.ComponentType<any>;
  tips: string[];
}

const SAFETY_IMAGES: SafetyImage[] = [
  {
    id: 'flood-1',
    title: 'Flood Evacuation Routes',
    description: 'Know your evacuation routes before floods. Identify elevated shelters and safe zones in your locality.',
    category: 'Flood',
    emoji: '🌊',
    gradient: 'from-blue-600/20 to-cyan-600/10',
    iconColor: 'text-blue-400',
    icon: Waves,
    tips: ['Move to higher ground immediately', 'Never walk through moving water', 'Keep emergency kit ready'],
  },
  {
    id: 'flood-2',
    title: 'Flood Water Safety',
    description: 'Never attempt to swim or walk through moving flood waters. Even 6 inches of water can knock you down.',
    category: 'Flood',
    emoji: '🌊',
    gradient: 'from-blue-500/20 to-indigo-600/10',
    iconColor: 'text-blue-400',
    icon: Waves,
    tips: ['Avoid floodwater — it may be electrically charged', 'Boil water before drinking', 'Watch for snakes in flooded areas'],
  },
  {
    id: 'earthquake-1',
    title: 'Drop, Cover, and Hold',
    description: 'During an earthquake: DROP to the ground, take COVER under sturdy furniture, and HOLD ON until shaking stops.',
    category: 'Earthquake',
    emoji: '🌍',
    gradient: 'from-emerald-600/20 to-green-600/10',
    iconColor: 'text-emerald-400',
    icon: Globe,
    tips: ['Stay away from windows', 'If outdoors, move to open area', 'Expect aftershocks'],
  },
  {
    id: 'earthquake-2',
    title: 'Earthquake-Proof Your Home',
    description: 'Secure heavy furniture to walls. Keep breakable items on lower shelves. Identify safe spots in every room.',
    category: 'Earthquake',
    emoji: '🌍',
    gradient: 'from-emerald-500/20 to-teal-600/10',
    iconColor: 'text-emerald-400',
    icon: Globe,
    tips: ['Bolt shelves to wall studs', 'Install latches on cupboards', 'Practice earthquake drills'],
  },
  {
    id: 'cyclone-1',
    title: 'Cyclone Preparedness',
    description: 'Secure all loose objects. Board up windows. Stock up on food, water, and medicine for at least 72 hours.',
    category: 'Cyclone',
    emoji: '🌪️',
    gradient: 'from-indigo-600/20 to-violet-600/10',
    iconColor: 'text-indigo-400',
    icon: Wind,
    tips: ['Identify nearest cyclone shelter', 'Charge all devices fully', 'Keep important documents in waterproof bags'],
  },
  {
    id: 'heatwave-1',
    title: 'Heatwave Prevention',
    description: 'Stay hydrated. Avoid outdoor work between 12–4 PM. Wear light, loose cotton clothing.',
    category: 'Heatwave',
    emoji: '☀️',
    gradient: 'from-orange-600/20 to-amber-600/10',
    iconColor: 'text-orange-400',
    icon: Flame,
    tips: ['Drink water every 20 minutes', 'Apply wet cloth on forehead', 'Recognize heatstroke signs'],
  },
  {
    id: 'lightning-1',
    title: 'Lightning Safety Position',
    description: 'If caught outdoors, squat low with feet together. Minimize ground contact. Never shelter under trees.',
    category: 'Lightning',
    emoji: '⚡',
    gradient: 'from-yellow-600/20 to-amber-500/10',
    iconColor: 'text-yellow-400',
    icon: Zap,
    tips: ['30-30 rule: seek shelter if thunder within 30 seconds', 'Wait 30 minutes after last thunder', 'Unplug electronics'],
  },
  {
    id: 'landslide-1',
    title: 'Landslide Warning Signs',
    description: 'Watch for tilting trees, new cracks in ground, unusual water flow, or rumbling sounds from hills.',
    category: 'Landslide',
    emoji: '⛰️',
    gradient: 'from-red-600/20 to-rose-600/10',
    iconColor: 'text-red-400',
    icon: AlertTriangle,
    tips: ['Evacuate immediately if ground shifts', 'Curl into a ball if trapped', 'Avoid river valleys during heavy rain'],
  },
  {
    id: 'kit-1',
    title: 'Emergency Kit Checklist',
    description: 'Your 72-hour survival kit: water (3L/person/day), non-perishable food, first aid, flashlight, batteries, and documents.',
    category: 'Emergency Kit',
    emoji: '🎒',
    gradient: 'from-rose-600/20 to-pink-600/10',
    iconColor: 'text-rose-400',
    icon: PackageCheck,
    tips: ['Replace water every 6 months', 'Include prescription medicines', 'Keep cash in small denominations'],
  },
  {
    id: 'storms-1',
    title: 'Severe Storm Safety',
    description: 'Stay indoors during thunderstorms. Keep away from windows and exterior walls. Avoid using landline phones.',
    category: 'Storms',
    emoji: '🌧️',
    gradient: 'from-violet-600/20 to-purple-600/10',
    iconColor: 'text-violet-400',
    icon: Wind,
    tips: ['Pull over safely if driving', 'Avoid flooded roadways', 'Have backup power ready'],
  },
];

const CATEGORIES = ['All', 'Flood', 'Earthquake', 'Cyclone', 'Heatwave', 'Lightning', 'Landslide', 'Emergency Kit', 'Storms'];

export const ImageSearchView = ({
  onBackToHome,
  className,
  ref,
  ...props
}: React.ComponentProps<'div'> & ImageSearchViewProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedImage, setSelectedImage] = useState<SafetyImage | null>(null);

  const filteredImages = useMemo(() => {
    return SAFETY_IMAGES.filter((img) => {
      const matchesCategory = selectedCategory === 'All' || img.category === selectedCategory;
      const matchesSearch = !searchQuery.trim() ||
        img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        img.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        img.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div
      ref={ref}
      className={`relative min-h-screen w-full overflow-y-auto bg-[var(--surface-main)] text-[var(--text-primary)] py-8 px-6 ${className || ''}`}
      {...props}
    >
      {/* Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] left-[30%] size-[500px] rounded-full bg-[var(--accent-blue)]/5 blur-[130px]" />
        <div className="absolute bottom-[10%] right-[10%] size-[400px] rounded-full bg-[var(--accent-purple)]/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl w-full">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={onBackToHome}
            className="rounded-full hover:bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>

          <div className="flex items-center gap-2">
            <Shield className="size-4.5 text-[var(--accent-blue)]" />
            <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)]">SAFETY IMAGES</span>
          </div>
        </div>

        {/* Title and Search */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Disaster Safety Visual Guide
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Browse visual safety references for different disaster scenarios. Search by category or keyword.
          </p>

          {/* Search Bar — Gemini capsule style */}
          <div className="mt-6 relative max-w-lg">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search safety images..."
              className="w-full rounded-full bg-[var(--surface-card)] border border-[var(--border)] px-4 pl-11 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]/30 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-[var(--accent-blue)]/15 border-[var(--accent-blue)]/30 text-[var(--accent-blue)]'
                  : 'border-[var(--border)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="mb-4 text-xs text-[var(--text-muted)]">
          Showing {filteredImages.length} result{filteredImages.length !== 1 ? 's' : ''}
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredImages.map((img, idx) => {
            const Icon = img.icon;
            return (
              <motion.div
                key={img.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                onClick={() => setSelectedImage(img)}
                className="group cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden hover:border-[var(--accent-blue)]/30 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--accent-blue)]/5"
              >
                {/* Visual card header — gradient with icon */}
                <div className={`relative h-40 bg-gradient-to-br ${img.gradient} flex items-center justify-center overflow-hidden`}>
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-4 right-4 text-6xl">{img.emoji}</div>
                  </div>
                  <div className="relative flex flex-col items-center gap-3">
                    <div className={`flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-card)] border border-[var(--border)] ${img.iconColor} shadow-lg`}>
                      <Icon className="size-7" />
                    </div>
                    <span className="text-4xl">{img.emoji}</span>
                  </div>
                  {/* Zoom overlay on hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <ZoomIn className="size-8 text-white" />
                  </div>
                </div>

                {/* Card body */}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-0.5 text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wide">
                      {img.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">{img.title}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    {img.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredImages.length === 0 && (
          <div className="py-16 text-center">
            <Search className="mx-auto size-10 text-[var(--text-muted)] mb-4" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">No results found</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* ── Detail Modal ── */}
      <AnimatePresence>
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-0 shadow-2xl"
            >
              {/* Modal header visual */}
              <div className={`relative h-48 bg-gradient-to-br ${selectedImage.gradient} flex items-center justify-center`}>
                <div className="flex flex-col items-center gap-4">
                  <div className={`flex size-16 items-center justify-center rounded-2xl bg-[var(--surface-card)] border border-[var(--border)] ${selectedImage.iconColor} shadow-xl`}>
                    {React.createElement(selectedImage.icon, { className: 'size-8' })}
                  </div>
                  <span className="text-5xl">{selectedImage.emoji}</span>
                </div>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 size-8 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-md text-white hover:bg-black/50 transition-colors"
                  aria-label="Close modal"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Modal body */}
              <div className="p-6">
                <span className="rounded-full border border-[var(--accent-blue)]/20 bg-[var(--accent-blue)]/10 px-2.5 py-0.5 text-[9px] font-bold text-[var(--accent-blue)] uppercase tracking-wide">
                  {selectedImage.category}
                </span>
                <h2 className="mt-3 text-xl font-bold text-[var(--text-primary)]">{selectedImage.title}</h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedImage.description}
                </p>

                {/* Safety Tips */}
                <div className="mt-6">
                  <h4 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-[var(--accent-blue)]" />
                    Key Safety Tips
                  </h4>
                  <ul className="space-y-2">
                    {selectedImage.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                        <span className="text-[var(--accent-blue)] select-none mt-0.5">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between">
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Reference visual for disaster preparedness.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setSelectedImage(null)}
                    className="rounded-full bg-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/80 text-xs font-bold text-[var(--primary-foreground)] px-4"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
