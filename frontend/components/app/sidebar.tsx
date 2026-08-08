'use client';

import React from 'react';
import { Shield, Plus, MessageSquare, Menu, X, Trash2, Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ConversationHistoryItem } from '@/lib/db';
import { cn } from '@/lib/shadcn/utils';
import { ThemeToggle } from '@/components/app/theme-toggle';

interface SidebarProps {
  conversations: ConversationHistoryItem[];
  activeConversationId?: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isOpen,
  onToggle,
}: SidebarProps) {
  const getTopicEmoji = (topic: string) => {
    switch (topic) {
      case 'Flood': return '🌊';
      case 'Earthquake': return '🌍';
      case 'Cyclone': return '🌪️';
      case 'Landslide': return '⛰️';
      case 'Heatwave': return '☀️';
      case 'Lightning': return '⚡';
      case 'Storms': return '🌧️';
      case 'Emergency Kit': return '🎒';
      default: return '🛡️';
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onDeleteConversation(id);
  };

  return (
    <>
      {/* Mobile Hamburger Header (Visible when sidebar is closed on mobile) */}
      <div className="md:hidden fixed top-4 left-4 z-40">
        <button
          onClick={onToggle}
          className="flex size-10 items-center justify-center rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 backdrop-blur-md focus:outline-none"
          aria-label={isOpen ? "Close Sidebar" : "Open Sidebar"}
        >
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Backdrop overlay for mobile drawer */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="md:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-slate-900/60 bg-[#050A14] transition-transform duration-300 ease-in-out md:static md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* TOP: Logo & New Chat */}
        <div className="p-4 flex flex-col gap-4 border-b border-slate-900/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 select-none">
              <Shield className="size-5 text-blue-400" />
              <div className="flex flex-col">
                <span className="text-sm font-black tracking-wider text-white">SURAKSHA AI</span>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Voice Disaster Response</span>
              </div>
            </div>
            {/* Collapse button inside mobile sidebar */}
            <button
              onClick={onToggle}
              className="md:hidden p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="size-5" />
            </button>
          </div>

          <Button
            onClick={onNewConversation}
            className="w-full justify-start gap-2.5 rounded-full border border-blue-500/20 bg-blue-600/10 hover:bg-blue-600 hover:text-white text-blue-400 font-bold text-xs py-5 transition-all shadow-[0_0_20px_rgba(59,130,246,0.05)]"
          >
            <Plus className="size-4" />
            New Conversation
          </Button>
        </div>

        {/* MIDDLE: Scrollable recent list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
            Recent
          </div>

          {conversations.length === 0 ? (
            <div className="px-2 py-4 text-center text-xs text-slate-500 leading-relaxed">
              No conversations yet.
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((item) => {
                const isActive = item.id === activeConversationId;
                const firstUserMsg = item.messages.find((m) => m.from?.isLocal)?.message || 'Voice session';
                
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectConversation(item.id);
                      if (window.innerWidth < 768) {
                        onToggle();
                      }
                    }}
                    className={cn(
                      'group relative flex items-center justify-between rounded-2xl p-3 cursor-pointer transition-all border border-transparent',
                      isActive
                        ? 'bg-slate-900/60 border-slate-800 text-white'
                        : 'hover:bg-slate-900/30 text-slate-400 hover:text-white'
                    )}
                  >
                    <div className="flex gap-2.5 items-start min-w-0 pr-6">
                      <span className="text-base leading-none select-none mt-0.5 shrink-0">
                        {getTopicEmoji(item.topic)}
                      </span>
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <div className="text-xs font-bold truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] opacity-60 truncate">
                          {firstUserMsg}
                        </div>
                      </div>
                    </div>

                    {/* Quick Delete button */}
                    <button
                      onClick={(e) => handleDelete(e, item.id)}
                      className="absolute right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-950/30 text-slate-500 hover:text-red-400 transition-all"
                      title="Delete Conversation"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BOTTOM: App badge & Info */}
        <div className="p-4 border-t border-slate-900/40 bg-slate-950/20 text-center select-none flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5 text-left">
              <div className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">
                VoiceForBharat 2026
              </div>
              <div className="text-[10px] text-slate-400 font-semibold">
                Emergency Assistant
              </div>
            </div>
            <ThemeToggle />
          </div>
          <div className="rounded-xl border border-red-950/40 bg-red-950/10 p-2.5 text-[9px] text-slate-500 leading-normal text-left">
            🛡️ <strong>Safety:</strong> Never share OTP, PIN, passwords or card details.
          </div>
        </div>
      </aside>
    </>
  );
}
