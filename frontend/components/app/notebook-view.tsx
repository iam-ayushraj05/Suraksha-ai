'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Plus, BookOpen, Shield, Trash2, X, ChevronRight, Sparkles, FileText, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NotebookViewProps {
  onBackToHome: () => void;
  className?: string;
}

interface Notebook {
  id: string;
  title: string;
  emoji: string;
  description: string;
  sources: number;
  created: string;
  color: string;
}

const DEFAULT_NOTEBOOKS: Notebook[] = [
  { id: 'nb-1', title: 'Flood Emergency Plan', emoji: '🌊', description: 'Personal flood preparedness notes, evacuation routes, and emergency contacts.', sources: 4, created: '2026-08-08', color: 'from-blue-500/20 to-cyan-500/10' },
  { id: 'nb-2', title: 'Family Safety Kit', emoji: '🎒', description: 'Checklist and inventory for family emergency survival kit.', sources: 6, created: '2026-08-05', color: 'from-rose-500/20 to-pink-500/10' },
  { id: 'nb-3', title: 'Earthquake Drill Notes', emoji: '🌍', description: 'Notes from community earthquake drill and safety training sessions.', sources: 3, created: '2026-08-01', color: 'from-emerald-500/20 to-green-500/10' },
];

export const NotebookView = ({
  onBackToHome, className, ref, ...props
}: React.ComponentProps<'div'> & NotebookViewProps) => {
  const [notebooks, setNotebooks] = useState<Notebook[]>(DEFAULT_NOTEBOOKS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [selectedNotebook, setSelectedNotebook] = useState<Notebook | null>(null);

  const COLORS = ['from-blue-500/20 to-cyan-500/10', 'from-emerald-500/20 to-green-500/10', 'from-rose-500/20 to-pink-500/10', 'from-violet-500/20 to-purple-500/10', 'from-amber-500/20 to-yellow-500/10', 'from-indigo-500/20 to-blue-500/10'];
  const EMOJIS = ['📓', '📔', '📒', '📕', '📗', '📘', '📙', '🗂️'];

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    const nb: Notebook = {
      id: `nb-${Date.now()}`,
      title: newTitle.trim(),
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      description: newDescription.trim() || 'New notebook for disaster safety notes.',
      sources: 0,
      created: new Date().toISOString().split('T')[0],
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
    setNotebooks((prev) => [nb, ...prev]);
    setNewTitle('');
    setNewDescription('');
    setShowCreateModal(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this notebook?')) return;
    setNotebooks((prev) => prev.filter((n) => n.id !== id));
    if (selectedNotebook?.id === id) setSelectedNotebook(null);
  };

  return (
    <div ref={ref} className={`relative min-h-screen w-full overflow-y-auto bg-[var(--surface-main)] text-[var(--text-primary)] py-8 px-6 ${className || ''}`} {...props}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-5%] left-[40%] size-[500px] rounded-full bg-[var(--accent-purple)]/5 blur-[130px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl w-full">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <Button variant="ghost" onClick={onBackToHome} className="rounded-full hover:bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="mr-2 size-4" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-[var(--accent-purple)]" />
            <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)]">NOTEBOOKS</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notebooks</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Organize your disaster safety research into topic-grouped workspaces.</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)}
            className="rounded-full bg-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/80 text-xs font-bold text-[var(--primary-foreground)] px-5 gap-2">
            <Plus className="size-4" /> New notebook
          </Button>
        </div>

        {/* Notebook Grid */}
        {notebooks.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-12 text-center">
            <BookOpen className="mx-auto size-10 text-[var(--text-muted)] mb-4" />
            <h3 className="text-base font-bold">No notebooks yet</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 mb-6">Create your first notebook to organize safety research.</p>
            <Button onClick={() => setShowCreateModal(true)} className="rounded-full bg-[var(--accent-blue)] text-xs font-bold text-[var(--primary-foreground)] px-5 gap-2">
              <Plus className="size-4" /> New notebook
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notebooks.map((nb, idx) => (
              <motion.div key={nb.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedNotebook(nb)}
                className="group cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden hover:border-[var(--accent-purple)]/30 transition-all duration-300 hover:shadow-lg">
                {/* Color header */}
                <div className={`h-20 bg-gradient-to-br ${nb.color} flex items-center justify-center relative`}>
                  <span className="text-3xl">{nb.emoji}</span>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(nb.id); }}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/20 text-white/70 hover:text-white hover:bg-black/40 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1 truncate">{nb.title}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed line-clamp-2 mb-3">{nb.description}</p>
                  <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1"><FileText className="size-3" />{nb.sources} source{nb.sources !== 1 ? 's' : ''}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3" />{nb.created}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 shadow-2xl">
              <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 size-8 flex items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="size-4" /></button>
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="size-5 text-[var(--accent-purple)]" />
                <h2 className="text-lg font-bold">New Notebook</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1.5">Title</label>
                  <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Monsoon Preparedness"
                    className="w-full rounded-xl bg-[var(--surface-main)] border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]/30" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1.5">Description (optional)</label>
                  <textarea value={newDescription} onChange={(e) => setNewDescription(e.target.value)} placeholder="What is this notebook about?" rows={3}
                    className="w-full rounded-xl bg-[var(--surface-main)] border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]/30 resize-none" />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setShowCreateModal(false)} className="rounded-full text-xs">Cancel</Button>
                <Button onClick={handleCreate} disabled={!newTitle.trim()} className="rounded-full bg-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/80 text-xs font-bold text-[var(--primary-foreground)] px-5 disabled:opacity-40">Create</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notebook Detail Modal */}
      <AnimatePresence>
        {selectedNotebook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl">
              <div className={`h-28 bg-gradient-to-br ${selectedNotebook.color} flex items-center justify-center relative`}>
                <span className="text-4xl">{selectedNotebook.emoji}</span>
                <button onClick={() => setSelectedNotebook(null)} className="absolute top-4 right-4 size-8 flex items-center justify-center rounded-full bg-black/30 text-white hover:bg-black/50"><X className="size-4" /></button>
              </div>
              <div className="p-6">
                <h2 className="text-xl font-bold mb-2">{selectedNotebook.title}</h2>
                <p className="text-sm text-[var(--text-secondary)] mb-6">{selectedNotebook.description}</p>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-main)] p-6 text-center">
                  <FileText className="mx-auto size-8 text-[var(--text-muted)] mb-3" />
                  <p className="text-xs text-[var(--text-muted)]">Add sources like safety documents, guidelines, or research links to this notebook.</p>
                  <Button className="mt-4 rounded-full bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] text-xs font-semibold px-4 hover:bg-[var(--accent-blue)]/25 gap-2">
                    <Plus className="size-3.5" /> Add source
                  </Button>
                </div>
                <div className="mt-4 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                  <span>{selectedNotebook.sources} source{selectedNotebook.sources !== 1 ? 's' : ''}</span>
                  <span>Created {selectedNotebook.created}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
