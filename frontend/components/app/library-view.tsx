'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft, Search, X, Grid3X3, List, FileText, Image as ImageIcon,
  Shield, Calendar, HardDrive, Download, ExternalLink, Filter,
  Waves, Globe, Wind, Flame, Zap, AlertTriangle, PackageCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LibraryViewProps {
  onBackToHome: () => void;
  className?: string;
}

type LibraryTab = 'all' | 'images' | 'documents';
type LayoutMode = 'grid' | 'list';

interface LibraryItem {
  id: string;
  name: string;
  type: 'image' | 'document';
  category: string;
  emoji: string;
  modified: string;
  size: string;
  description: string;
}

const LIBRARY_ITEMS: LibraryItem[] = [
  { id: '1', name: 'Flood Safety Checklist', type: 'document', category: 'Flood', emoji: '🌊', modified: '2026-08-09', size: '24 KB', description: 'Complete flood preparedness and evacuation checklist.' },
  { id: '2', name: 'Earthquake Drop-Cover-Hold Guide', type: 'document', category: 'Earthquake', emoji: '🌍', modified: '2026-08-08', size: '18 KB', description: 'Step-by-step earthquake safety protocol.' },
  { id: '3', name: 'Cyclone Warning Infographic', type: 'image', category: 'Cyclone', emoji: '🌪️', modified: '2026-08-07', size: '340 KB', description: 'Visual guide for cyclone warning levels.' },
  { id: '4', name: 'Emergency Kit Inventory', type: 'document', category: 'Emergency Kit', emoji: '🎒', modified: '2026-08-06', size: '12 KB', description: '72-hour survival kit comprehensive list.' },
  { id: '5', name: 'Heatwave Prevention Poster', type: 'image', category: 'Heatwave', emoji: '☀️', modified: '2026-08-05', size: '280 KB', description: 'Heatstroke prevention visual reference.' },
  { id: '6', name: 'Lightning Safety Positions', type: 'image', category: 'Lightning', emoji: '⚡', modified: '2026-08-04', size: '195 KB', description: 'Correct body positions during lightning.' },
  { id: '7', name: 'Landslide Early Warning Signs', type: 'document', category: 'Landslide', emoji: '⛰️', modified: '2026-08-03', size: '15 KB', description: 'How to identify imminent landslide danger.' },
  { id: '8', name: 'NDRF Contact Directory', type: 'document', category: 'General', emoji: '🛡️', modified: '2026-08-02', size: '8 KB', description: 'National Disaster Response Force contact list.' },
  { id: '9', name: 'Storm Shelter Map Template', type: 'image', category: 'Storms', emoji: '🌧️', modified: '2026-08-01', size: '420 KB', description: 'Template for mapping local storm shelters.' },
  { id: '10', name: 'First Aid Quick Reference', type: 'document', category: 'Emergency Kit', emoji: '🎒', modified: '2026-07-30', size: '22 KB', description: 'Essential first aid procedures for emergencies.' },
];

export const LibraryView = ({
  onBackToHome, className, ref, ...props
}: React.ComponentProps<'div'> & LibraryViewProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<LibraryTab>('all');
  const [layout, setLayout] = useState<LayoutMode>('grid');

  const filtered = LIBRARY_ITEMS.filter((item) => {
    const matchesTab = activeTab === 'all' || (activeTab === 'images' ? item.type === 'image' : item.type === 'document');
    const matchesSearch = !searchQuery.trim() || item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div ref={ref} className={`relative min-h-screen w-full overflow-y-auto bg-[var(--surface-main)] text-[var(--text-primary)] py-8 px-6 ${className || ''}`} {...props}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] right-[20%] size-[500px] rounded-full bg-[var(--accent-purple)]/5 blur-[130px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl w-full">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <Button variant="ghost" onClick={onBackToHome} className="rounded-full hover:bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="mr-2 size-4" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-[var(--accent-blue)]" />
            <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)]">LIBRARY</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight mb-2">Resource Library</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">Browse and manage disaster safety documents, infographics, and reference materials.</p>

        {/* Search + Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[var(--text-muted)]" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search library..."
              className="w-full rounded-full bg-[var(--surface-card)] border border-[var(--border)] px-4 pl-11 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]/30" />
            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="size-4" /></button>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLayout('grid')} className={`p-2 rounded-lg transition-colors ${layout === 'grid' ? 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}><Grid3X3 className="size-4" /></button>
            <button onClick={() => setLayout('list')} className={`p-2 rounded-lg transition-colors ${layout === 'list' ? 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}><List className="size-4" /></button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 rounded-full bg-[var(--surface-card)] border border-[var(--border)] p-1 w-fit">
          {(['all', 'images', 'documents'] as LibraryTab[]).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all capitalize ${activeTab === tab ? 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
              {tab}
            </button>
          ))}
        </div>

        <div className="text-xs text-[var(--text-muted)] mb-4">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</div>

        {/* Grid or List */}
        {layout === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-5 hover:border-[var(--accent-blue)]/30 transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{item.emoji}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${item.type === 'image' ? 'bg-[var(--accent-purple)]/15 text-[var(--accent-purple)]' : 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]'}`}>
                    {item.type}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1 truncate">{item.name}</h3>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed line-clamp-2 mb-3">{item.description}</p>
                <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
                  <span className="flex items-center gap-1"><Calendar className="size-3" />{item.modified}</span>
                  <span className="flex items-center gap-1"><HardDrive className="size-3" />{item.size}</span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider border-b border-[var(--border)]">
              <div className="col-span-5">Name</div>
              <div className="col-span-2">Type</div>
              <div className="col-span-2">Modified</div>
              <div className="col-span-2">Size</div>
              <div className="col-span-1"></div>
            </div>
            {filtered.map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                className="grid grid-cols-12 gap-4 px-5 py-3 items-center text-xs border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer">
                <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                  <span className="text-base shrink-0">{item.emoji}</span>
                  <span className="font-semibold text-[var(--text-primary)] truncate">{item.name}</span>
                </div>
                <div className="col-span-2">
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${item.type === 'image' ? 'bg-[var(--accent-purple)]/15 text-[var(--accent-purple)]' : 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]'}`}>{item.type}</span>
                </div>
                <div className="col-span-2 text-[var(--text-muted)]">{item.modified}</div>
                <div className="col-span-2 text-[var(--text-muted)]">{item.size}</div>
                <div className="col-span-1 flex justify-end"><Download className="size-3.5 text-[var(--text-muted)] hover:text-[var(--accent-blue)] cursor-pointer" /></div>
              </motion.div>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <FileText className="mx-auto size-10 text-[var(--text-muted)] mb-4" />
            <h3 className="text-base font-bold">No items found</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">Try adjusting your search or filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};
