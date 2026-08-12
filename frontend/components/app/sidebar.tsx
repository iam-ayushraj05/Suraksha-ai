'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Shield,
  Plus,
  Menu,
  X,
  Trash2,
  Search,
  Pin,
  PinOff,
  MoreHorizontal,
  Image,
  Library,
  BookOpen,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Archive,
  Share2,
  Edit3,
  Settings,
  History,
  Gauge,
  SunMoon,
  HelpCircle,
  Database,
  MessageSquare,
  Bell,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { ConversationHistoryItem } from '@/lib/db';
import { cn } from '@/lib/shadcn/utils';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { toast } from 'sonner';

interface SidebarProps {
  conversations: ConversationHistoryItem[];
  activeConversationId?: string;
  activeView?: string;

  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;

  onViewImages?: () => void;
  onViewLibrary?: () => void;
  onViewNotebooks?: () => void;
  onViewSafetyGuidelines?: () => void;

  onViewDisasterAlerts?: () => void;
  onViewCallAnalytics?: () => void;

  onViewSetting?: (setting: string) => void;

  isOpen: boolean;
  onToggle: () => void;

  pinnedIds?: string[];
  onTogglePin?: (id: string) => void;
}

export function Sidebar({
  conversations,
  activeConversationId,
  activeView,

  onSelectConversation,
  onNewConversation,
  onDeleteConversation,

  onViewImages,
  onViewLibrary,
  onViewNotebooks,
  onViewSafetyGuidelines,

  onViewDisasterAlerts,
  onViewCallAnalytics,

  onViewSetting,

  isOpen,
  onToggle,

  pinnedIds = [],
  onTogglePin,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [contextMenuId, setContextMenuId] = useState<string | null>(null);
  const [contextMenuPos, setContextMenuPos] = useState({
    x: 0,
    y: 0,
  });

  const contextMenuRef = useRef<HTMLDivElement | null>(null);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLogoHovered, setIsLogoHovered] = useState(false);

  const settingsMenuRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);

  /* ============================================================
     SEARCH
  ============================================================ */

  const filteredConversations = conversations.filter((item) => {
    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase();

    return (
      item.title.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.messages.some((m) =>
        m.message.toLowerCase().includes(q)
      )
    );
  });

  const pinnedConversations = filteredConversations.filter((c) =>
    pinnedIds.includes(c.id)
  );

  const recentConversations = filteredConversations.filter(
    (c) => !pinnedIds.includes(c.id)
  );

  /* ============================================================
     TOPIC EMOJI
  ============================================================ */

  const getTopicEmoji = (topic: string) => {
    switch (topic) {
      case 'Flood':
        return '🌊';

      case 'Earthquake':
        return '🌍';

      case 'Cyclone':
        return '🌪️';

      case 'Landslide':
        return '⛰️';

      case 'Heatwave':
        return '☀️';

      case 'Lightning':
        return '⚡';

      case 'Storms':
        return '🌧️';

      case 'Emergency Kit':
        return '🎒';

      default:
        return '🛡️';
    }
  };

  /* ============================================================
     CLOSE MENUS
  ============================================================ */

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        contextMenuRef.current &&
        !contextMenuRef.current.contains(target)
      ) {
        setContextMenuId(null);
      }

      if (
        settingsMenuRef.current &&
        !settingsMenuRef.current.contains(target) &&
        !profileBtnRef.current?.contains(target)
      ) {
        setIsSettingsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, []);

  /* ============================================================
     EXPAND SIDEBAR EVENT
  ============================================================ */

  useEffect(() => {
    const handleExpand = () => {
      setIsCollapsed(false);

      if (!isOpen) {
        onToggle();
      }
    };

    window.addEventListener(
      'expand-sidebar',
      handleExpand
    );

    return () => {
      window.removeEventListener(
        'expand-sidebar',
        handleExpand
      );
    };
  }, [isOpen, onToggle]);

  /* ============================================================
     CONTEXT MENU
  ============================================================ */

  const handleContextMenu = (
    e: React.MouseEvent,
    id: string
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setContextMenuId(id);

    setContextMenuPos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleThreeDotMenu = (
    e: React.MouseEvent,
    id: string
  ) => {
    e.stopPropagation();

    const rect = (
      e.currentTarget as HTMLElement
    ).getBoundingClientRect();

    setContextMenuId(
      contextMenuId === id ? null : id
    );

    setContextMenuPos({
      x: rect.left,
      y: rect.bottom + 4,
    });
  };

  const handleDelete = (
    e: React.MouseEvent,
    id: string
  ) => {
    e.stopPropagation();

    setContextMenuId(null);

    onDeleteConversation(id);
  };

  const handlePin = (
    e: React.MouseEvent,
    id: string
  ) => {
    e.stopPropagation();

    setContextMenuId(null);

    onTogglePin?.(id);
  };

  const handleShare = (
    e: React.MouseEvent,
    id: string
  ) => {
    e.stopPropagation();

    setContextMenuId(null);

    const shareUrl =
      `${window.location.origin}/share/${id}`;

    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        toast.success(
          'Shareable link copied to clipboard!'
        );
      })
      .catch(() => {
        toast.error(
          'Failed to copy shareable link.'
        );
      });
  };

  const handleRename = async (
    e: React.MouseEvent,
    id: string
  ) => {
    e.stopPropagation();

    setContextMenuId(null);

    const item = conversations.find(
      (c) => c.id === id
    );

    if (!item) return;

    const newTitle = prompt(
      'Rename conversation:',
      item.title
    );

    if (
      newTitle !== null &&
      newTitle.trim() !== ''
    ) {
      try {
        const res = await fetch(
          `/api/history/${id}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type':
                'application/json',
            },
            body: JSON.stringify({
              title: newTitle.trim(),
            }),
          }
        );

        if (res.ok) {
          toast.success(
            'Conversation renamed!'
          );

          window.location.reload();
        } else {
          toast.error(
            'Failed to rename conversation'
          );
        }
      } catch {
        toast.error(
          'Error renaming conversation'
        );
      }
    }
  };

  /* ============================================================
     CONVERSATION ITEM
  ============================================================ */

  const renderConversationItem = (
    item: ConversationHistoryItem
  ) => {
    const isActive =
      item.id === activeConversationId;

    const isPinned =
      pinnedIds.includes(item.id);

    const firstUserMsg =
      item.messages.find(
        (m) => m.from?.isLocal
      )?.message || 'Voice session';

    return (
      <div
        key={item.id}
        onClick={() => {
          onSelectConversation(item.id);

          if (window.innerWidth < 768) {
            onToggle();
          }
        }}
        onContextMenu={(e) =>
          handleContextMenu(e, item.id)
        }
        className={cn(
          'group relative flex items-center cursor-pointer transition-all duration-150',

          isCollapsed
            ? 'p-2 w-10 h-10 mx-auto justify-center rounded-xl'
            : 'px-3 py-1.5 justify-between rounded-lg',

          isActive
            ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)]'
            : 'hover:bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        )}
      >
        {isCollapsed ? (
          <div className="relative group/tooltip flex items-center justify-center">
            <span className="text-base leading-none select-none">
              {getTopicEmoji(item.topic)}
            </span>

            {isActive && (
              <span className="absolute -top-1 -right-1 size-2 rounded-full bg-[var(--accent-blue)] animate-pulse shadow-[0_0_6px_var(--accent-blue)]" />
            )}

            <div className="absolute left-12 top-1/2 -translate-y-1/2 hidden group-hover/tooltip:flex flex-col gap-1 w-48 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl z-50 pointer-events-none">
              <div className="text-[10px] font-bold text-[var(--text-primary)] truncate">
                {item.title}
              </div>

              <div className="text-[9px] text-[var(--text-muted)] truncate">
                {firstUserMsg}
              </div>

              <div className="text-[8px] text-[var(--accent-blue)]">
                Click to open • Right-click for options
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex gap-2 items-center min-w-0 pr-6 flex-1">
              <div className="relative shrink-0">
                <span className="text-sm leading-none select-none">
                  {getTopicEmoji(item.topic)}
                </span>

                {isActive && (
                  <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-[var(--accent-blue)] animate-pulse shadow-[0_0_6px_var(--accent-blue)]" />
                )}
              </div>

              <div className="min-w-0 flex flex-col gap-0">
                <div className="text-[11px] font-semibold truncate flex items-center gap-1.5">
                  {isPinned && (
                    <Pin className="size-2.5 text-[var(--accent-blue)] shrink-0" />
                  )}

                  {item.title}
                </div>

                <div className="text-[9px] opacity-50 truncate">
                  {firstUserMsg}
                </div>
              </div>
            </div>

            <button
              onClick={(e) =>
                handleThreeDotMenu(e, item.id)
              }
              className="absolute right-2 opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
              title="More options"
            >
              <MoreHorizontal className="size-3.5" />
            </button>
          </>
        )}
      </div>
    );
  };

  /* ============================================================
     NAVIGATION ITEM
  ============================================================ */

  const renderNavItem = ({
    id,
    label,
    icon: Icon,
    onClick,
  }: {
    id: string;
    label: string;
    icon: React.ElementType;
    onClick?: () => void;
  }) => {
    const active = activeView === id;

    if (isCollapsed) {
      return (
        <button
          onClick={onClick}
          className={cn(
            'mx-auto flex size-9 items-center justify-center rounded-xl transition-colors',
            active
              ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
          )}
          title={label}
        >
          <Icon className="size-4" />
        </button>
      );
    }

    return (
      <button
        onClick={onClick}
        className={cn(
          'w-full flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-all',

          active
            ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] font-bold'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
        )}
      >
        <Icon className="size-3.5 shrink-0" />

        <span>{label}</span>

        {id === 'disaster-alerts' && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-red-500/10 border border-red-400/10 px-1.5 py-0.5 text-[7px] font-medium text-red-300">
            LIVE
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* ========================================================
          MOBILE HAMBURGER
      ======================================================== */}

      <button
        onClick={onToggle}
        className="fixed left-3 top-3 z-50 flex size-10 items-center justify-center rounded-xl bg-[var(--surface-card)] border border-[var(--border)] text-[var(--text-secondary)] backdrop-blur-md focus:outline-none hover:text-[var(--text-primary)] transition-colors md:hidden"
        aria-label={
          isOpen
            ? 'Close Sidebar'
            : 'Open Sidebar'
        }
      >
        {isOpen ? (
          <X className="size-5" />
        ) : (
          <Menu className="size-5" />
        )}
      </button>

      {/* ========================================================
          MOBILE BACKDROP
      ======================================================== */}

      {isOpen && (
        <div
          onClick={onToggle}
          className="md:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        />
      )}

      {/* ========================================================
          SIDEBAR
      ======================================================== */}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col h-screen max-h-screen border-r border-[var(--border)] bg-[var(--surface-sidebar)] transition-all duration-300 ease-in-out md:static md:translate-x-0',

          isOpen
            ? 'translate-x-0'
            : '-translate-x-full',

          isCollapsed
            ? 'w-16'
            : 'w-[280px]'
        )}
      >
        {/* ======================================================
            TOP
        ====================================================== */}

        <div className="p-3 flex flex-col gap-2 shrink-0">
          {/* Logo */}

          <div className="flex items-center justify-between">
            {!isCollapsed ? (
              <div
                onClick={() => {
                  window.location.href = '/';
                }}
                className="flex items-center gap-2 select-none cursor-pointer hover:opacity-95 active:scale-98 transition-all"
                title="Go to Home"
              >
                <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent-blue)]/20 to-[var(--accent-purple)]/20 border border-[var(--accent-blue)]/20">
                  <Shield className="size-4 text-[var(--accent-blue)]" />
                </div>

                <div className="flex flex-col">
                  <span className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
                    Suraksha AI
                  </span>

                  <span className="text-[9px] text-[var(--text-muted)] font-medium">
                    Voice Disaster Response
                  </span>
                </div>
              </div>
            ) : (
              <div
                onClick={() =>
                  setIsCollapsed(false)
                }
                onMouseEnter={() =>
                  setIsLogoHovered(true)
                }
                onMouseLeave={() =>
                  setIsLogoHovered(false)
                }
                className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent-blue)]/20 to-[var(--accent-purple)]/20 border border-[var(--accent-blue)]/20 mx-auto cursor-pointer hover:opacity-90 transition-opacity"
                title="Expand sidebar"
              >
                {isLogoHovered ? (
                  <ChevronRight className="size-4 text-[var(--accent-blue)]" />
                ) : (
                  <Shield className="size-4 text-[var(--accent-blue)]" />
                )}
              </div>
            )}

            {!isCollapsed && (
              <button
                onClick={() =>
                  setIsCollapsed(true)
                }
                className="hidden md:flex p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)] transition-colors"
                title="Collapse sidebar"
              >
                <ChevronLeft className="size-4" />
              </button>
            )}

            {!isCollapsed && (
              <button
                onClick={onToggle}
                className="md:hidden p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="size-5" />
              </button>
            )}
          </div>

          {/* New Chat */}

          {!isCollapsed ? (
            <Button
              onClick={onNewConversation}
              className="w-full justify-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-card)] hover:bg-[var(--surface-elevated)] text-[var(--text-primary)] font-semibold text-xs py-4 transition-all shadow-xs"
            >
              <Plus className="size-4 text-[var(--text-secondary)]" />
              New Chat
            </Button>
          ) : (
            <button
              onClick={onNewConversation}
              className="mx-auto flex size-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
              title="New Chat"
            >
              <Plus className="size-4" />
            </button>
          )}
        </div>

        {/* ======================================================
            NAVIGATION
        ====================================================== */}

        <div className="px-2 py-1 flex flex-col gap-0.5 shrink-0 border-b border-[var(--border)]">
          {/* Search */}

          {!isCollapsed ? (
            <div className="relative px-1 mb-1.5">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                placeholder="Search chats..."
                className="w-full rounded-xl bg-[var(--surface-card)] border border-[var(--border)] px-3 pl-9 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-blue)]/40 transition-all"
              />

              {searchQuery && (
                <button
                  onClick={() =>
                    setSearchQuery('')
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() =>
                setIsCollapsed(false)
              }
              className="mx-auto flex size-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)] transition-colors mb-1"
              title="Search"
            >
              <Search className="size-4" />
            </button>
          )}

          {/* Images */}

          {renderNavItem({
            id: 'images',
            label: 'Images',
            icon: Image,
            onClick: onViewImages,
          })}

          {/* Library */}

          {renderNavItem({
            id: 'library',
            label: 'Library',
            icon: Library,
            onClick: onViewLibrary,
          })}

          {/* Notebooks */}

          {renderNavItem({
            id: 'notebooks',
            label: 'Notebooks',
            icon: BookOpen,
            onClick: onViewNotebooks,
          })}

          {/* Safety */}

          {renderNavItem({
            id: 'safety-guidelines',
            label: 'Safety Guidelines',
            icon: ShieldCheck,
            onClick: onViewSafetyGuidelines,
          })}

          {/* Disaster Alerts */}

          {renderNavItem({
            id: 'disaster-alerts',
            label: 'Disaster Alerts',
            icon: Bell,
            onClick: onViewDisasterAlerts,
          })}

          {/* ====================================================
              CALL ANALYTICS — KEPT
          ==================================================== */}

          {renderNavItem({
            id: 'call-analytics',
            label: 'Call Analytics',
            icon: Gauge,
            onClick: onViewCallAnalytics,
          })}

          {/* ====================================================
              COLLAPSED PINNED
          ==================================================== */}

          {isCollapsed && (
            <div className="relative group/pinned mx-auto">
              <button
                className="flex size-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)] transition-colors"
                title="Pinned Items"
              >
                <Pin className="size-4" />
              </button>

              <div className="absolute left-8 top-0 hidden group-hover/pinned:flex flex-col w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl p-3 z-50">
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2 border-b border-[var(--border)] pb-1">
                  Pinned Items
                </div>

                <div className="flex flex-col gap-1 max-h-60 overflow-y-auto">
                  {pinnedConversations.length > 0 ? (
                    pinnedConversations.map(
                      (item) => (
                        <div
                          key={item.id}
                          onClick={() =>
                            onSelectConversation(
                              item.id
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors truncate cursor-pointer text-left"
                        >
                          📌 {item.title}
                        </div>
                      )
                    )
                  ) : (
                    <div className="text-[10px] text-[var(--text-muted)] italic p-1 text-left">
                      No pinned items
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ====================================================
              COLLAPSED RECENTS
          ==================================================== */}

          {isCollapsed && (
            <div className="relative group/recents mx-auto">
              <button
                className="flex size-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)] transition-colors"
                title="Recents"
              >
                <MessageSquare className="size-4" />
              </button>

              <div className="absolute left-8 top-0 hidden group-hover/recents:flex flex-col w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl p-3 z-50">
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2 border-b border-[var(--border)] pb-1">
                  Recents
                </div>

                <div className="flex flex-col gap-1 max-h-60 overflow-y-auto">
                  {recentConversations.length > 0 ? (
                    recentConversations.map(
                      (item) => (
                        <div
                          key={item.id}
                          onClick={() =>
                            onSelectConversation(
                              item.id
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors truncate cursor-pointer text-left"
                        >
                          💬 {item.title}
                        </div>
                      )
                    )
                  ) : (
                    <div className="text-[10px] text-[var(--text-muted)] italic p-1 text-left">
                      No conversations yet
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================================
            CONVERSATIONS
        ====================================================== */}

        {!isCollapsed && (
          <div className="flex-1 min-h-0 overflow-y-auto px-2 py-2 space-y-2">
            {/* Pinned */}

            <div>
              <div className="px-2 mb-1 text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-widest flex items-center gap-1.5">
                <Pin className="size-2.5" />
                <span>Pinned items</span>
              </div>

              <div className="space-y-0.5">
                {pinnedConversations.length > 0 ? (
                  pinnedConversations.map(
                    renderConversationItem
                  )
                ) : (
                  <div className="px-2 py-0.5 text-[9px] text-[var(--text-muted)] italic select-none">
                    No pinned items
                  </div>
                )}
              </div>
            </div>

            {/* Recent */}

            <div>
              <div className="px-2 mb-1 text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-widest flex items-center gap-1.5">
                <MessageSquare className="size-2.5" />
                <span>Recents</span>
              </div>

              {recentConversations.length === 0 &&
                pinnedConversations.length === 0 ? (
                <div className="px-2 py-4 text-center text-[10px] text-[var(--text-muted)] leading-relaxed">
                  No conversations yet.
                  <br />

                  <span className="text-[9px]">
                    Start a voice session to see
                    history here.
                  </span>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {recentConversations.map(
                    renderConversationItem
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================
            BOTTOM PROFILE / SETTINGS
        ====================================================== */}

        <div className="shrink-0 border-t border-[var(--border)] bg-[var(--surface-sidebar)]">
          {!isCollapsed ? (
            <div className="p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 p-1 rounded-xl bg-transparent">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-[10px] font-bold shrink-0">
                    AR
                  </div>

                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-semibold text-[var(--text-primary)] truncate">
                      Ayush Raj
                    </span>
                  </div>
                </div>

                <button
                  ref={profileBtnRef}
                  onClick={() =>
                    setIsSettingsOpen(
                      !isSettingsOpen
                    )
                  }
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)] transition-colors focus:outline-none shrink-0"
                  title="Settings"
                >
                  <Settings className="size-3.5" />
                </button>
              </div>

              <div className="rounded-lg border border-[var(--destructive)]/15 bg-[var(--destructive)]/5 p-1.5 text-[8px] text-[var(--text-muted)] leading-normal">
                🛡️{' '}
                <strong className="text-[var(--text-secondary)]">
                  Safety:
                </strong>{' '}
                Never share OTP, PIN, passwords or card
                details.
              </div>
            </div>
          ) : (
            <div className="p-2 flex flex-col items-center gap-2">
              <ThemeToggle className="scale-75" />

              <button
                ref={profileBtnRef}
                onClick={() =>
                  setIsSettingsOpen(
                    !isSettingsOpen
                  )
                }
                className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-[10px] font-bold hover:opacity-85 transition-opacity focus:outline-none"
                title="Settings"
              >
                AR
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ========================================================
          CONTEXT MENU
      ======================================================== */}

      {contextMenuId && (
        <div
          ref={contextMenuRef}
          className="fixed z-50"
          style={{
            left: `${contextMenuPos.x}px`,
            top: `${contextMenuPos.y}px`,
          }}
        >
          <div className="w-44 rounded-xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl backdrop-blur-xl overflow-hidden py-1">
            <button
              onClick={(e) =>
                handleShare(
                  e,
                  contextMenuId
                )
              }
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <Share2 className="size-3.5" />
              <span>Share</span>
            </button>

            <button
              onClick={(e) =>
                handleRename(
                  e,
                  contextMenuId
                )
              }
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <Edit3 className="size-3.5" />
              <span>Rename</span>
            </button>

            <button
              onClick={(e) =>
                handlePin(
                  e,
                  contextMenuId
                )
              }
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              {pinnedIds.includes(
                contextMenuId
              ) ? (
                <>
                  <PinOff className="size-3.5" />
                  <span>Unpin chat</span>
                </>
              ) : (
                <>
                  <Pin className="size-3.5" />
                  <span>Pin chat</span>
                </>
              )}
            </button>

            <button
              onClick={() =>
                setContextMenuId(null)
              }
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <Archive className="size-3.5" />
              <span>Archive</span>
            </button>

            <div className="my-1 border-t border-[var(--border)]" />

            <button
              onClick={(e) =>
                handleDelete(
                  e,
                  contextMenuId
                )
              }
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--destructive)] hover:bg-[var(--destructive)]/10 transition-colors"
            >
              <Trash2 className="size-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          SETTINGS MENU
      ======================================================== */}

      {isSettingsOpen && (
        <div
          ref={settingsMenuRef}
          className={cn(
            'fixed z-50 bottom-20 w-72 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl p-3 flex flex-col gap-1.5 text-xs',

            isCollapsed
              ? 'left-20'
              : 'left-4 md:left-[296px]'
          )}
        >
          {/* Header */}

          <div className="font-bold text-[var(--text-primary)] border-b border-[var(--border)] pb-2 mb-1 flex items-center justify-between">
            <span>Settings</span>

            <span className="text-[10px] font-normal text-[var(--text-muted)]">
              Suraksha AI v1.2
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            {/* Activity */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'activity'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <History className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Activity
              </span>
            </button>

            {/* Personal Intelligence */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'personal-intelligence'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <Sparkles className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Personal Intelligence
              </span>
            </button>

            {/* Memory */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'memory'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <Database className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Memory to AI
              </span>
            </button>

            {/* Public Links */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'public-links'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <Share2 className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Public Links
              </span>
            </button>

            {/* Usage Limits */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'usage-limits'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <Gauge className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Usage limits
              </span>
            </button>

            {/* Theme */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'theme'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <SunMoon className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Theme
              </span>
            </button>

            {/* Help */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'help'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <HelpCircle className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Help
              </span>
            </button>

            {/* Feedback */}

            <button
              onClick={() => {
                setIsSettingsOpen(false);
                onViewSetting?.(
                  'feedback'
                );
              }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors text-left"
            >
              <MessageSquare className="size-4 text-[var(--text-muted)] shrink-0" />

              <span className="font-semibold text-xs text-[var(--text-primary)]">
                Feedback
              </span>
            </button>
          </div>

          {/* Location */}

          <div className="border-t border-[var(--border)] pt-2.5 mt-1 px-2.5 text-[9px] text-[var(--text-muted)] leading-relaxed text-left flex items-start gap-1.5">
            <span className="inline-block size-1.5 rounded-full bg-emerald-500 mt-1 shrink-0" />

            <div>
              <span className="font-bold text-[var(--text-secondary)]">
                Patna, Bihar, India
              </span>

              <div>
                From your IP address •{' '}

                <span
                  className="text-[var(--accent-blue)] cursor-pointer hover:underline"
                  onClick={() =>
                    toast.info(
                      'Updating location...'
                    )
                  }
                >
                  Update location
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}