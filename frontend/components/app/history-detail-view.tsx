'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Trash2, Shield, Calendar, Clock, User, AlertTriangle, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ConversationHistoryItem } from '@/lib/db';

interface HistoryDetailViewProps {
  conversationId: string;
  onBackToHistory: () => void;
  onDeleted: () => void;
  onBackToHome?: () => void;
  className?: string;
}

export const HistoryDetailView = ({
  conversationId,
  onBackToHistory,
  onDeleted,
  onBackToHome,
  className,
  ref,
  ...props
}: React.ComponentProps<'div'> & HistoryDetailViewProps) => {
  const [conversation, setConversation] = useState<ConversationHistoryItem | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      const res = await fetch(`/api/history/${conversationId}`);
      if (res.ok) {
        const data = await res.json();
        setConversation(data);
      }
    } catch (error) {
      console.error('Failed to fetch conversation details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [conversationId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this conversation?')) return;
    try {
      const res = await fetch(`/api/history/${conversationId}`, { method: 'DELETE' });
      if (res.ok) {
        onDeleted();
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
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
        <div className="mb-8 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={onBackToHistory}
            className="rounded-full hover:bg-slate-900 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to History
          </Button>

          <div className="flex items-center gap-2">
            {onBackToHome && (
              <Button
                onClick={onBackToHome}
                className="rounded-full bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white px-4 py-2 flex items-center gap-1.5 shadow-md shadow-blue-500/10"
              >
                <Mic className="size-3.5" />
                Start New Voice Conversation
              </Button>
            )}

            <Button
              variant="ghost"
              onClick={handleDelete}
              className="rounded-full hover:bg-red-950/40 text-slate-500 hover:text-red-400 hover:border-red-500/20"
            >
              <Trash2 className="mr-2 size-4" />
              Delete
            </Button>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="size-8 rounded-full border-2 border-slate-800 border-t-blue-500 animate-spin" />
            <p className="text-xs text-slate-500">Loading transcript details...</p>
          </div>
        ) : !conversation ? (
          /* Error State */
          <div className="rounded-3xl border border-slate-900 bg-slate-950/20 p-12 text-center backdrop-blur-md">
            <h3 className="text-base font-bold text-white">Conversation not found</h3>
            <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              The conversation transcript record you are looking for does not exist or has been deleted.
            </p>
            <Button
              onClick={onBackToHistory}
              className="mt-6 rounded-full bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white px-6"
            >
              Back to History
            </Button>
          </div>
        ) : (
          /* Detail Page content */
          <div>
            {/* Header info card */}
            <div className="mb-8 pb-6 border-b border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[9px] font-bold tracking-wide uppercase text-blue-400">
                  {conversation.topic}
                </span>
                <h1 className="text-2xl font-black tracking-tight text-white mt-2">
                  {conversation.title}
                </h1>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 font-semibold">
                  <div className="flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    <span>{conversation.date}</span>
                  </div>
                  {conversation.duration && (
                    <div className="flex items-center gap-1">
                      <Clock className="size-3.5" />
                      <span>Duration: {conversation.duration}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Shield className="size-5 text-blue-400" />
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                  Suraksha Transcript
                </span>
              </div>
            </div>

            {/* Conversation Messages */}
            <div className="space-y-6">
              {conversation.messages.map((msg, idx) => {
                const isUser = msg.from.isLocal;
                const time = new Date(msg.timestamp);
                const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.3 }}
                    className="flex flex-col"
                  >
                    {/* Header line */}
                    <div className={`mb-1.5 flex items-center gap-2 text-xs font-semibold ${isUser ? 'justify-end text-blue-400' : 'justify-start text-blue-400'}`}>
                      {isUser ? (
                        <>
                          <span className="text-[10px] font-normal text-slate-500">{formattedTime}</span>
                          <span className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 font-bold text-blue-400">
                            <User className="size-3" />
                            User
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 font-bold text-red-400">
                            <span className="text-xs">🛡️</span> Suraksha AI
                          </span>
                          <span className="text-[10px] font-normal text-slate-500">{formattedTime}</span>
                        </>
                      )}
                    </div>

                    {/* Content Box */}
                    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-lg ${
                          isUser
                            ? 'rounded-tr-xs border border-blue-500/20 bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                            : 'rounded-tl-xs border border-white/[0.06] bg-slate-900/80 text-slate-200'
                        }`}
                      >
                        {msg.message}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Disclaimer bar */}
            <div className="mt-12 rounded-2xl border border-red-950/20 bg-red-950/5 p-4 text-[11px] text-slate-500 leading-relaxed flex items-start gap-3">
              <AlertTriangle className="size-4 shrink-0 text-red-900/60 mt-0.5" />
              <span>
                <strong>Informational Reference:</strong> This is a cached voice transcript. In actual danger, call <strong>112</strong> immediately and follow instructions from civil authorities.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
