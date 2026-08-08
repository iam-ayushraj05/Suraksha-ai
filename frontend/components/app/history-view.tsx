'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, Calendar, Trash2, Shield, MessageSquare, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ConversationHistoryItem } from '@/lib/db';

interface HistoryViewProps {
  onBackToHome: () => void;
  onSelectConversation: (id: string) => void;
  className?: string;
}

export const HistoryView = ({
  onBackToHome,
  onSelectConversation,
  className,
  ref,
  ...props
}: React.ComponentProps<'div'> & HistoryViewProps) => {
  const [conversations, setConversations] = useState<ConversationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch history list from Next.js API
  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent opening the detail card
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setConversations((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const getTopicColor = (topic: string) => {
    switch (topic) {
      case 'Flood': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Earthquake': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Cyclone': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'Landslide': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Heatwave': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'Lightning': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Storms': return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div
      ref={ref}
      className={`relative min-h-screen w-full overflow-y-auto bg-[#050A14] text-white py-12 px-6 ${className || ''}`}
      {...props}
    >
      {/* Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] left-[20%] size-[600px] rounded-full bg-blue-900/10 blur-[130px]" />
        <div className="absolute bottom-[10%] right-[10%] size-[500px] rounded-full bg-indigo-900/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl w-full">
        {/* Header navigation bar */}
        <div className="mb-8 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={onBackToHome}
            className="rounded-full hover:bg-slate-900 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to Home
          </Button>

          {/* Logo brand */}
          <div className="flex items-center gap-2">
            <Shield className="size-4.5 text-blue-400" />
            <span className="text-xs font-black tracking-wider text-slate-300">SURAKSHA AI</span>
          </div>
        </div>

        {/* Headline */}
        <div className="mb-10">
          <h1 className="text-3xl font-black tracking-tight text-white">Conversation History</h1>
          <p className="mt-2 text-sm text-slate-400">
            Review your previous disaster response voice sessions and safety transcripts.
          </p>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="size-8 rounded-full border-2 border-slate-800 border-t-blue-500 animate-spin" />
            <p className="text-xs text-slate-500">Loading history records...</p>
          </div>
        ) : conversations.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-slate-900 bg-slate-950/20 p-12 text-center backdrop-blur-md">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-slate-900 text-slate-500">
              <MessageSquare className="size-6" />
            </div>
            <h3 className="text-base font-bold text-white">No conversations recorded yet</h3>
            <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Start a voice session with Suraksha AI to see your call transcripts saved here automatically.
            </p>
            <Button
              onClick={onBackToHome}
              className="mt-6 rounded-full bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white px-6"
            >
              Start First Conversation
            </Button>
          </div>
        ) : (
          /* Conversation Card List */
          <div className="space-y-4">
            {conversations.map((item, idx) => {
              const firstUserMsg = item.messages.find((m) => m.from.isLocal)?.message || 'Voice interaction session';
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  onClick={() => onSelectConversation(item.id)}
                  className="group cursor-pointer relative rounded-3xl border border-slate-900 hover:border-slate-800 bg-[#07111F]/30 p-6 transition-all duration-300 hover:shadow-lg hover:shadow-blue-950/10 backdrop-blur-md flex items-center justify-between gap-6"
                >
                  <div className="flex-grow min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold tracking-wide uppercase ${getTopicColor(item.topic)}`}>
                        {item.topic}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Calendar className="size-3" />
                        <span>{item.date}</span>
                      </div>
                      {item.duration && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                          <Clock className="size-3" />
                          <span>{item.duration}</span>
                        </div>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors truncate">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400 truncate leading-relaxed">
                      &ldquo;{firstUserMsg}&rdquo;
                    </p>
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, item.id)}
                    className="p-2.5 rounded-xl bg-slate-950/50 hover:bg-red-950/40 text-slate-500 hover:text-red-400 border border-slate-900 transition-colors"
                    title="Delete Conversation"
                    aria-label="Delete Conversation"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
