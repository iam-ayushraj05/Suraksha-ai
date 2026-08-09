'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { AnimatePresence, motion } from 'motion/react';
import { useSessionContext, useSessionMessages } from '@livekit/components-react';
import type { ReceivedMessage } from '@livekit/components-react';
import type { AppConfig } from '@/app-config';
import { AgentSessionView_01 } from '@/components/agents-ui/blocks/agent-session-view-01';
import { WelcomeView } from '@/components/app/welcome-view';
import { ConnectingView } from '@/components/app/connecting-view';
import { CallEndedView } from '@/components/app/call-ended-view';
import { MicrophoneErrorView } from '@/components/app/microphone-error-view';
import { HistoryView } from '@/components/app/history-view';
import { HistoryDetailView } from '@/components/app/history-detail-view';
import { ImageSearchView } from '@/components/app/image-search-view';
import { LibraryView } from '@/components/app/library-view';
import { NotebookView } from '@/components/app/notebook-view';
import { Sidebar } from '@/components/app/sidebar';
import type { ConversationHistoryItem } from '@/lib/db';

const MotionWelcomeView = motion.create(WelcomeView);
const MotionSessionView = motion.create(AgentSessionView_01);
const MotionConnectingView = motion.create(ConnectingView);
const MotionCallEndedView = motion.create(CallEndedView);
const MotionMicErrorView = motion.create(MicrophoneErrorView);
const MotionHistoryView = motion.create(HistoryView);
const MotionHistoryDetailView = motion.create(HistoryDetailView);
const MotionImageSearchView = motion.create(ImageSearchView);
const MotionLibraryView = motion.create(LibraryView);
const MotionNotebookView = motion.create(NotebookView);

const VIEW_MOTION_PROPS = {
  variants: {
    visible: { opacity: 1 as const },
    hidden: { opacity: 0 as const },
  },
  initial: 'hidden' as const,
  animate: 'visible' as const,
  exit: 'hidden' as const,
  transition: { duration: 0.45, ease: 'easeInOut' as const },
} as const;

type AppView = 'ready' | 'connecting' | 'session' | 'ended' | 'mic-error' | 'history' | 'history-detail' | 'images' | 'library' | 'notebooks';

interface ViewControllerProps {
  appConfig: AppConfig;
}

// ── Topic detection for auto-titling saved conversations ──────────────────────

function detectTopicAndTitle(allMessages: ReceivedMessage[]): { topic: string; title: string } {
  // Combine all user messages for keyword matching
  const userText = allMessages
    .filter((m) => m.from?.isLocal === true)
    .map((m) => m.message)
    .join(' ')
    .toLowerCase();

  if (userText.match(/flood|baadh|pani|paani|baarish/)) {
    return { topic: 'Flood', title: '🌊 Flood Safety Guidance' };
  }
  if (userText.match(/earthquake|bhukamp|bhuchaal|tremor|quake/)) {
    return { topic: 'Earthquake', title: '🌍 Earthquake Safety' };
  }
  if (userText.match(/cyclone|toofan|tufan|hurricane|wind/)) {
    return { topic: 'Cyclone', title: '🌪️ Cyclone Preparedness' };
  }
  if (userText.match(/landslide|pahar|slide|mudslide/)) {
    return { topic: 'Landslide', title: '⛰️ Landslide Emergency' };
  }
  if (userText.match(/heat|garmi|loo|heatwave|sunstroke/)) {
    return { topic: 'Heatwave', title: '☀️ Heatwave Precautions' };
  }
  if (userText.match(/lightning|bijli|thunder/)) {
    return { topic: 'Lightning', title: '⚡ Lightning Safety' };
  }
  if (userText.match(/storm|aandhi|andhi|rain|barish/)) {
    return { topic: 'Storms', title: '🌧️ Severe Storm Safety' };
  }
  if (userText.match(/kit|bag|tyari|prepare|emergency kit/)) {
    return { topic: 'Emergency Kit', title: '🎒 Emergency Kit Guidance' };
  }
  return { topic: 'General', title: '🛡️ Suraksha AI Consultation' };
}

export function ViewController({ appConfig }: ViewControllerProps) {
  const session = useSessionContext();
  const { isConnected, start } = session;
  const { resolvedTheme } = useTheme();
  const { messages } = useSessionMessages(session);

  const [view, setView] = useState<AppView>('ready');
  const [micErrorMessage, setMicErrorMessage] = useState<string>('');
  const [isStarting, setIsStarting] = useState(false);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string>('');
  
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [historyList, setHistoryList] = useState<ConversationHistoryItem[]>([]);

  // Pinned conversations state (persisted in localStorage)
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('suraksha_pinned_ids');
        return stored ? JSON.parse(stored) : [];
      } catch { return []; }
    }
    return [];
  });

  // Sync pinned IDs to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('suraksha_pinned_ids', JSON.stringify(pinnedIds));
    }
  }, [pinnedIds]);

  const handleTogglePin = useCallback((id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }, []);

  // ── Track session data for history persistence ────────────────────────────
  const sessionIdRef = useRef<string>('');
  const sessionStartRef = useRef<number>(0);
  const savedMessagesRef = useRef<ReceivedMessage[]>([]);
  const hasSavedRef = useRef(false);

  // Fetch history list from Next.js API
  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistoryList(data);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  }, []);

  // Sync history list when view changes or on mount
  useEffect(() => {
    fetchHistory();
  }, [view, fetchHistory]);

  // Continuously mirror live messages into our ref
  useEffect(() => {
    if (messages.length > 0) {
      savedMessagesRef.current = [...messages];
    }
  }, [messages]);

  // ── Persist conversation to API when session ends ─────────────────────────
  const saveConversationToHistory = useCallback(async () => {
    const msgs = savedMessagesRef.current;
    if (msgs.length === 0 || hasSavedRef.current) return;
    hasSavedRef.current = true;

    const { topic, title } = detectTopicAndTitle(msgs);
    const durationMs = Date.now() - sessionStartRef.current;
    const durationSec = Math.round(durationMs / 1000);
    const mins = Math.floor(durationSec / 60);
    const secs = durationSec % 60;
    const duration = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

    const payload = {
      id: sessionIdRef.current,
      title,
      topic,
      date: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      duration,
      messages: msgs.map((m) => ({
        id: m.id,
        timestamp: m.timestamp,
        from: { isLocal: m.from?.isLocal === true },
        message: m.message,
      })),
    };

    try {
      await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      // Re-fetch right away to update list
      fetchHistory();
    } catch (error) {
      console.error('Failed to save conversation history:', error);
    }
  }, [fetchHistory]);

  // Sync view with LiveKit connection state
  useEffect(() => {
    if (isConnected && view === 'connecting') {
      setView('session');
    }
    // If disconnected after being in session → save history and go back to homepage (ready)
    if (!isConnected && view === 'session') {
      saveConversationToHistory();
      setView('ready');
    }
  }, [isConnected, view, saveConversationToHistory]);

  const handleStart = useCallback(async () => {
    if (isStarting) return;
    setIsStarting(true);

    // Reset session tracking refs for the new session
    sessionIdRef.current = `session_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    sessionStartRef.current = Date.now();
    savedMessagesRef.current = [];
    hasSavedRef.current = false;

    // Check microphone permission before connecting
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err: unknown) {
      const error = err as Error;
      let msg = 'Microphone access is required to use Suraksha AI.';
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        msg = 'You denied microphone access. Please allow it in your browser settings and try again.';
      } else if (error.name === 'NotFoundError') {
        msg = 'No microphone was found on your device. Please connect a microphone and try again.';
      } else if (error.name === 'NotReadableError') {
        msg = 'Your microphone is being used by another application. Please close it and try again.';
      }
      setMicErrorMessage(msg);
      setView('mic-error');
      setIsStarting(false);
      return;
    }

    setView('connecting');
    try {
      await start();
    } catch {
      setView((prev) => (prev === 'connecting' ? 'ready' : 'ended'));
    } finally {
      setIsStarting(false);
    }
  }, [start, isStarting]);

  const handleRestart = useCallback(() => {
    handleStart();
  }, [handleStart]);

  const handleBackToHome = useCallback(() => {
    setView('ready');
  }, []);

  const handleRetryMic = useCallback(() => {
    setView('ready');
  }, []);

  const handleViewHistory = useCallback(() => {
    setView('history');
  }, []);

  const handleViewImages = useCallback(() => {
    setView('images');
  }, []);

  const handleViewLibrary = useCallback(() => {
    setView('library');
  }, []);

  const handleViewNotebooks = useCallback(() => {
    setView('notebooks');
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    setSelectedHistoryId(id);
    setView('history-detail');
  }, []);

  const handleBackToHistory = useCallback(() => {
    setView('history');
  }, []);

  const handleHistoryDeleted = useCallback(() => {
    setView('history');
  }, []);

  // "+ New Conversation" sidebar action
  const handleNewConversation = useCallback(async () => {
    if (session.isConnected) {
      try {
        await session.end();
      } catch (err) {
        console.error('Error ending active session:', err);
      }
    }
    // Clear state
    savedMessagesRef.current = [];
    hasSavedRef.current = false;
    setView('ready');
  }, [session]);

  // Sidebar Delete action
  const handleDeleteConversation = useCallback(async (id: string) => {
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHistoryList((prev) => prev.filter((item) => item.id !== id));
        // If the currently viewed history detail is deleted, go back to ready/history
        if (selectedHistoryId === id) {
          setView('ready');
        }
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  }, [selectedHistoryId]);

  // Sidebar-based layout for ALL pages (including homepage ready state)
  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-[var(--surface-main)] text-[var(--text-primary)]">
      <Sidebar
        conversations={historyList}
        activeConversationId={view === 'history-detail' ? selectedHistoryId : undefined}
        activeView={view}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        onViewImages={handleViewImages}
        onViewLibrary={handleViewLibrary}
        onViewNotebooks={handleViewNotebooks}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        pinnedIds={pinnedIds}
        onTogglePin={handleTogglePin}
      />

      <div className="flex-grow h-screen relative overflow-y-auto flex flex-col">
        <AnimatePresence mode="wait">
          {/* READY / HOMEPAGE */}
          {view === 'ready' && (
            <MotionWelcomeView
              key="welcome"
              {...VIEW_MOTION_PROPS}
              startButtonText={appConfig.startButtonText}
              onStartCall={handleStart}
              onViewHistory={handleViewHistory}
            />
          )}

          {/* CONNECTING */}
          {view === 'connecting' && (
            <MotionConnectingView
              key="connecting"
              {...VIEW_MOTION_PROPS}
            />
          )}

          {/* SESSION — LISTENING / THINKING / SPEAKING */}
          {view === 'session' && isConnected && (
            <MotionSessionView
              key="session-view"
              {...VIEW_MOTION_PROPS}
              messages={messages}
              supportsChatInput={appConfig.supportsChatInput}
              supportsVideoInput={appConfig.supportsVideoInput}
              supportsScreenShare={appConfig.supportsScreenShare}
              isPreConnectBufferEnabled={appConfig.isPreConnectBufferEnabled}
              audioVisualizerType={appConfig.audioVisualizerType}
              audioVisualizerColor={
                resolvedTheme === 'dark'
                  ? appConfig.audioVisualizerColorDark
                  : appConfig.audioVisualizerColor
              }
              audioVisualizerColorShift={appConfig.audioVisualizerColorShift}
              audioVisualizerBarCount={appConfig.audioVisualizerBarCount}
              audioVisualizerGridRowCount={appConfig.audioVisualizerGridRowCount}
              audioVisualizerGridColumnCount={appConfig.audioVisualizerGridColumnCount}
              audioVisualizerRadialBarCount={appConfig.audioVisualizerRadialBarCount}
              audioVisualizerRadialRadius={appConfig.audioVisualizerRadialRadius}
              audioVisualizerWaveLineWidth={appConfig.audioVisualizerWaveLineWidth}
              className="absolute inset-0"
            />
          )}

          {/* CALL ENDED */}
          {view === 'ended' && (
            <MotionCallEndedView
              key="ended"
              {...VIEW_MOTION_PROPS}
              onStartAgain={handleRestart}
              onBackToHome={handleBackToHome}
            />
          )}

          {/* MICROPHONE PERMISSION ERROR */}
          {view === 'mic-error' && (
            <MotionMicErrorView
              key="mic-error"
              {...VIEW_MOTION_PROPS}
              errorMessage={micErrorMessage}
              onRetry={handleRetryMic}
            />
          )}

          {/* CONVERSATION HISTORY LIST */}
          {view === 'history' && (
            <MotionHistoryView
              key="history"
              {...VIEW_MOTION_PROPS}
              onBackToHome={handleBackToHome}
              onSelectConversation={handleSelectConversation}
            />
          )}

          {/* CONVERSATION HISTORY DETAIL */}
          {view === 'history-detail' && (
            <MotionHistoryDetailView
              key="history-detail"
              {...VIEW_MOTION_PROPS}
              conversationId={selectedHistoryId}
              onBackToHistory={handleBackToHistory}
              onDeleted={handleHistoryDeleted}
              onBackToHome={handleBackToHome}
            />
          )}

          {/* IMAGE SEARCH / GALLERY */}
          {view === 'images' && (
            <MotionImageSearchView
              key="images"
              {...VIEW_MOTION_PROPS}
              onBackToHome={handleBackToHome}
            />
          )}

          {/* LIBRARY */}
          {view === 'library' && (
            <MotionLibraryView
              key="library"
              {...VIEW_MOTION_PROPS}
              onBackToHome={handleBackToHome}
            />
          )}

          {/* NOTEBOOKS */}
          {view === 'notebooks' && (
            <MotionNotebookView
              key="notebooks"
              {...VIEW_MOTION_PROPS}
              onBackToHome={handleBackToHome}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
