'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  Broadcast,
  CheckCircle,
  Clock,
  Database,
  Globe,
  Hourglass,
  PhoneCall,
  TrendUp,
  Warning,
  XCircle,
} from '@phosphor-icons/react';

interface CallRecord {
  id: number;
  callId: string;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  channel: string;
  language: string;
  outcome: string;
  successReason: string | null;
  failureType: string | null;
  confidence?: number | null;
}

interface AnalyticsData {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  incompleteCalls: number;
  successRate: number;
  breakdowns: {
    outcome: { successful: number; failed: number; incomplete: number };
    channel: { browser: number; sip: number; unknown: number };
    language: Record<string, number>;
    failureType: Record<string, number>;
  };
}

interface TrendData {
  date: string;
  total: number;
  successful: number;
  failed: number;
}

interface CallAnalyticsViewProps {
  onBackToHome?: () => void;
}

export default function CallAnalyticsView({ onBackToHome }: CallAnalyticsViewProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [history, setHistory] = useState<CallRecord[]>([]);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    try {
      setError('');
      
      // Fetch concurrently
      const [statsRes, historyRes, trendsRes] = await Promise.all([
        fetch('/api/analytics', { cache: 'no-store' }),
        fetch('/api/analytics/history?limit=15', { cache: 'no-store' }),
        fetch('/api/analytics/trends', { cache: 'no-store' }),
      ]);

      if (!statsRes.ok || !historyRes.ok || !trendsRes.ok) {
        throw new Error('Failed to load call analytics data');
      }

      const statsJson = await statsRes.json();
      const historyJson = await historyRes.json();
      const trendsJson = await trendsRes.json();

      setData(statsJson);
      setHistory(historyJson);
      setTrends(trendsJson);
    } catch (err) {
      console.error('Failed to load call analytics:', err);
      setError('Unable to load real-time analytics data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();

    const interval = setInterval(() => {
      loadAnalytics();
    }, 10000); // Polling every 10s

    return () => clearInterval(interval);
  }, [loadAnalytics]);

  const getOutcomeBadgeClass = (outcome: string) => {
    switch (outcome?.toLowerCase()) {
      case 'successful':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'failed':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
  };

  const getChannelBadgeClass = (channel: string) => {
    switch (channel?.toLowerCase()) {
      case 'browser':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'sip':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (seconds === null || seconds === undefined) return '--';
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatTime = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return isoString;
    }
  };

  // Find max value in trends for SVG scaling
  const maxTrendVal = trends.length > 0 ? Math.max(...trends.map(t => Math.max(t.total, 1))) : 10;

  return (
    <div className="min-h-full w-full px-4 py-6 md:px-8 overflow-y-auto">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {onBackToHome && (
              <button
                onClick={onBackToHome}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/60 transition hover:bg-muted"
                aria-label="Back"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
                  <Database size={24} weight="fill" className="text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">Call Analytics</h1>
                  <p className="text-sm text-muted-foreground">Real-time LiveKit call statistics & session lifecycle tracking</p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-4 py-2 text-sm transition hover:bg-muted disabled:opacity-50"
          >
            <ArrowClockwise size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
            <XCircle size={20} weight="fill" />
            {error}
          </div>
        )}

        {/* Loading Spinner for first load */}
        {loading && !data && (
          <div className="rounded-3xl border border-border bg-background/60 p-20 text-center backdrop-blur-xl">
            <ArrowClockwise size={36} className="mx-auto animate-spin text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">Loading dashboard analytics...</p>
          </div>
        )}

        {data && (
          <>
            {/* Top Metrics Cards */}
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">Total Sessions</span>
                  <PhoneCall size={20} className="text-blue-400" />
                </div>
                <p className="mt-2 text-3xl font-semibold">{data.totalCalls}</p>
              </div>

              <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">Successful Calls</span>
                  <CheckCircle size={20} className="text-emerald-400" />
                </div>
                <p className="mt-2 text-3xl font-semibold text-emerald-400">{data.successfulCalls}</p>
              </div>

              <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">Failed Calls</span>
                  <XCircle size={20} className="text-red-400" />
                </div>
                <p className="mt-2 text-3xl font-semibold text-red-400">{data.failedCalls}</p>
              </div>

              <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">Success Rate</span>
                  <TrendUp size={20} className="text-purple-400" />
                </div>
                <p className="mt-2 text-3xl font-semibold text-purple-400">{data.successRate}%</p>
              </div>
            </div>

            {/* Layout Section: Trend Chart & Breakdown side-by-side */}
            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Daily Trends Chart */}
              <div className="rounded-3xl border border-border bg-background/60 p-5 backdrop-blur-xl md:col-span-2">
                <h2 className="text-lg font-medium mb-4">Daily Call Trends</h2>
                {trends.length === 0 ? (
                  <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                    No trend data available yet
                  </div>
                ) : (
                  <div className="relative h-48 w-full mt-2">
                    {/* SVG Chart */}
                    <svg className="h-full w-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                      {/* Grid Lines */}
                      <line x1="0" y1="20" x2="500" y2="20" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="0" y1="75" x2="500" y2="75" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="0" y1="130" x2="500" y2="130" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="3,3" />
                      
                      {/* Bars */}
                      {trends.map((t, idx) => {
                        const barWidth = 20;
                        const spacing = 500 / trends.length;
                        const x = idx * spacing + (spacing - barWidth) / 2;
                        
                        // Heights
                        const totalH = (t.total / maxTrendVal) * 110;
                        const successH = (t.successful / maxTrendVal) * 110;
                        const failedH = (t.failed / maxTrendVal) * 110;
                        
                        return (
                          <g key={t.date} className="group cursor-pointer">
                            {/* Total (background blue bar) */}
                            <rect
                              x={x}
                              y={130 - totalH}
                              width={barWidth}
                              height={totalH}
                              fill="rgba(59, 130, 246, 0.15)"
                              rx="3"
                            />
                            {/* Success (emerald bar) */}
                            <rect
                              x={x}
                              y={130 - successH}
                              width={barWidth / 2}
                              height={successH}
                              fill="rgba(16, 185, 129, 0.7)"
                              rx="2"
                            />
                            {/* Failed (red bar) */}
                            <rect
                              x={x + barWidth / 2}
                              y={130 - failedH}
                              width={barWidth / 2}
                              height={failedH}
                              fill="rgba(239, 68, 68, 0.7)"
                              rx="2"
                            />
                            {/* Tooltip Hover Text */}
                            <title>{`${t.date}\nTotal: ${t.total}\nSuccess: ${t.successful}\nFailed: ${t.failed}`}</title>
                          </g>
                        );
                      })}
                    </svg>
                    {/* X Axis labels */}
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-2 px-1">
                      {trends.map(t => {
                        const parts = t.date.split('-');
                        return (
                          <span key={t.date}>
                            {parts.length > 2 ? `${parts[2]}/${parts[1]}` : t.date}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Languages Breakdown */}
              <div className="rounded-3xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <h2 className="text-lg font-medium mb-4">Language Distribution</h2>
                <div className="space-y-4">
                  {Object.keys(data.breakdowns.language).length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">No language metrics recorded</p>
                  ) : (
                    Object.entries(data.breakdowns.language).map(([lang, count]) => {
                      const percentage = data.totalCalls > 0 ? ((count / data.totalCalls) * 100).toFixed(0) : '0';
                      return (
                        <div key={lang} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="capitalize font-medium">{lang}</span>
                            <span className="text-muted-foreground">{count} ({percentage}%)</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-zinc-800">
                            <div
                              className="h-1.5 rounded-full bg-purple-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Middle Breakdown Section: Channels & Failures */}
            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Channel Breakdown */}
              <div className="rounded-3xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <h2 className="text-lg font-medium mb-4">Channels Breakdown</h2>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-zinc-800/30 p-3">
                    <p className="text-xs text-muted-foreground">Web Browser</p>
                    <p className="mt-1 text-2xl font-semibold text-blue-400">{data.breakdowns.channel.browser}</p>
                  </div>
                  <div className="rounded-2xl bg-zinc-800/30 p-3">
                    <p className="text-xs text-muted-foreground">SIP Telephony</p>
                    <p className="mt-1 text-2xl font-semibold text-purple-400">{data.breakdowns.channel.sip}</p>
                  </div>
                  <div className="rounded-2xl bg-zinc-800/30 p-3">
                    <p className="text-xs text-muted-foreground">Unknown</p>
                    <p className="mt-1 text-2xl font-semibold text-zinc-400">{data.breakdowns.channel.unknown}</p>
                  </div>
                </div>
              </div>

              {/* Failure Types Breakdown */}
              <div className="rounded-3xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                <h2 className="text-lg font-medium mb-4">Failure Reasons</h2>
                <div className="space-y-3">
                  {Object.keys(data.breakdowns.failureType).length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">No call failures recorded</p>
                  ) : (
                    Object.entries(data.breakdowns.failureType).map(([reason, count]) => {
                      const pct = data.failedCalls > 0 ? ((count / data.failedCalls) * 100).toFixed(0) : '0';
                      return (
                        <div key={reason} className="flex items-center justify-between text-sm py-1.5 border-b border-zinc-800/50 last:border-0">
                          <span className="capitalize text-zinc-300 font-medium">
                            {reason.replace(/_/g, ' ')}
                          </span>
                          <span className="rounded-full bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-xs text-red-400">
                            {count} ({pct}%)
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Recent Call Logs */}
            <div className="rounded-3xl border border-border bg-background/60 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium">Recent Call Sessions</h2>
                <span className="text-xs text-muted-foreground">Showing last 15 calls</span>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-12 text-sm text-muted-foreground">
                  No call records found in database
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground font-medium">
                        <th className="pb-3 pr-2">Call ID</th>
                        <th className="pb-3 px-2">Channel</th>
                        <th className="pb-3 px-2">Started At</th>
                        <th className="pb-3 px-2">Duration</th>
                        <th className="pb-3 px-2">Language</th>
                        <th className="pb-3 px-2">Outcome</th>
                        <th className="pb-3 pl-2">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/40">
                      {history.map(call => (
                        <tr key={call.id} className="hover:bg-zinc-800/10">
                          <td className="py-3 pr-2 font-mono text-xs text-zinc-400 max-w-[120px] truncate" title={call.callId}>
                            {call.callId}
                          </td>
                          <td className="py-3 px-2">
                            <span className={`rounded-full border px-2 py-0.5 text-xs capitalize ${getChannelBadgeClass(call.channel)}`}>
                              {call.channel}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-zinc-300">
                            {formatTime(call.startedAt)}
                          </td>
                          <td className="py-3 px-2 text-zinc-300">
                            {formatDuration(call.durationSeconds)}
                          </td>
                          <td className="py-3 px-2 text-zinc-300 capitalize">
                            {call.language || 'Unknown'}
                          </td>
                          <td className="py-3 px-2">
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getOutcomeBadgeClass(call.outcome)}`}>
                              {call.outcome}
                            </span>
                          </td>
                           <td className="py-3 pl-2 text-xs text-zinc-400">
                            {call.outcome === 'successful' && call.successReason && (
                              <span className="text-emerald-400/90 font-medium">
                                {call.successReason.replace(/_/g, ' ')}
                                {call.confidence !== undefined && call.confidence !== null && (
                                  <span className="ml-1.5 text-emerald-500 font-bold">
                                    ({call.confidence}% confidence)
                                  </span>
                                )}
                              </span>
                            )}
                            {call.outcome === 'failed' && call.failureType && (
                              <span className="text-red-400/95">
                                {call.failureType.replace(/_/g, ' ')}
                                {call.confidence !== undefined && call.confidence !== null && (
                                  <span className="ml-1.5 text-red-500 font-bold">
                                    ({call.confidence}% confidence)
                                  </span>
                                )}
                              </span>
                            )}
                            {(!call.successReason && !call.failureType) && (
                              <>
                                {call.confidence !== undefined && call.confidence !== null ? (
                                  <span className="text-zinc-500 font-medium">
                                    Confidence: {call.confidence}%
                                  </span>
                                ) : (
                                  '--'
                                )}
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
