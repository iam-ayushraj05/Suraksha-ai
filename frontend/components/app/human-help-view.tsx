'use client';

import { useCallback, useEffect, useState } from 'react';
import {
    ArrowClockwise,
    ArrowLeft,
    CheckCircle,
    Clock,
    Headset,
    Warning,
    XCircle,
} from '@phosphor-icons/react';

interface Escalation {
    reference_id: string;
    created_at: string;
    status: string;
    urgency: string;
    who_needs_help: string;
    what_happened: string;
    already_checked: string;
    language: string;
    follow_up_method: string;
}

interface HumanHelpViewProps {
    onBackToHome?: () => void;
}

export default function HumanHelpView({
    onBackToHome,
}: HumanHelpViewProps) {
    const [requests, setRequests] = useState<Escalation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch('/api/escalations', {
                cache: 'no-store',
            });

            if (!response.ok) {
                throw new Error('Failed to load escalation requests');
            }

            const data = await response.json();

            setRequests(
                Array.isArray(data)
                    ? data
                    : data.escalations || []
            );
        } catch (err) {
            console.error('Failed to load escalations:', err);
            setError(
                'Unable to load human-help requests.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRequests();

        const interval = setInterval(() => {
            loadRequests();
        }, 5000);

        return () => clearInterval(interval);
    }, [loadRequests]);

    const getUrgencyClass = (urgency: string) => {
        switch (urgency?.toLowerCase()) {
            case 'emergency':
                return 'bg-red-500/15 text-red-500 border-red-500/30';

            case 'high':
                return 'bg-orange-500/15 text-orange-500 border-orange-500/30';

            case 'medium':
                return 'bg-yellow-500/15 text-yellow-600 border-yellow-500/30';

            default:
                return 'bg-green-500/15 text-green-600 border-green-500/30';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'resolved':
                return (
                    <CheckCircle
                        size={20}
                        weight="fill"
                        className="text-green-500"
                    />
                );

            case 'in_progress':
            case 'in-progress':
                return (
                    <Clock
                        size={20}
                        weight="fill"
                        className="text-blue-500"
                    />
                );

            default:
                return (
                    <Warning
                        size={20}
                        weight="fill"
                        className="text-orange-500"
                    />
                );
        }
    };

    return (
        <div className="min-h-full w-full px-4 py-6 md:px-8">
            {/* Header */}
            <div className="mx-auto max-w-6xl">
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
                                    <Headset
                                        size={24}
                                        weight="fill"
                                        className="text-primary"
                                    />
                                </div>

                                <div>
                                    <h1 className="text-2xl font-semibold tracking-tight">
                                        Human Help
                                    </h1>

                                    <p className="text-sm text-muted-foreground">
                                        Escalation requests from Suraksha AI
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={loadRequests}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-4 py-2 text-sm transition hover:bg-muted disabled:opacity-50"
                    >
                        <ArrowClockwise
                            size={18}
                            className={loading ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>
                </div>

                {/* Summary */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                        <p className="text-sm text-muted-foreground">
                            Total Requests
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            {requests.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                        <p className="text-sm text-muted-foreground">
                            Open Requests
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            {
                                requests.filter(
                                    (item) =>
                                        item.status?.toLowerCase() ===
                                        'open'
                                ).length
                            }
                        </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-background/60 p-5 backdrop-blur-xl">
                        <p className="text-sm text-muted-foreground">
                            Emergency
                        </p>

                        <p className="mt-2 text-3xl font-semibold text-red-500">
                            {
                                requests.filter(
                                    (item) =>
                                        item.urgency?.toLowerCase() ===
                                        'emergency'
                                ).length
                            }
                        </p>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
                        <XCircle size={20} weight="fill" />
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading && requests.length === 0 && (
                    <div className="rounded-2xl border border-border bg-background/60 p-10 text-center">
                        <ArrowClockwise
                            size={28}
                            className="mx-auto animate-spin text-muted-foreground"
                        />

                        <p className="mt-3 text-sm text-muted-foreground">
                            Loading human-help requests...
                        </p>
                    </div>
                )}

                {/* Empty state */}
                {!loading &&
                    !error &&
                    requests.length === 0 && (
                        <div className="rounded-3xl border border-border bg-background/60 px-6 py-16 text-center backdrop-blur-xl">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500/10">
                                <CheckCircle
                                    size={34}
                                    weight="fill"
                                    className="text-green-500"
                                />
                            </div>

                            <h2 className="mt-5 text-xl font-semibold">
                                No human-help requests
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                                When Suraksha AI needs human assistance,
                                approved escalation requests will appear here.
                            </p>
                        </div>
                    )}

                {/* Requests */}
                <div className="space-y-4">
                    {requests.map((request) => (
                        <div
                            key={request.reference_id}
                            className="rounded-3xl border border-border bg-background/60 p-5 shadow-sm backdrop-blur-xl transition hover:bg-background/80 md:p-6"
                        >
                            {/* Top */}
                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {getStatusIcon(request.status)}

                                        <span className="font-semibold">
                                            {request.reference_id}
                                        </span>

                                        <span
                                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getUrgencyClass(
                                                request.urgency
                                            )}`}
                                        >
                                            {request.urgency || 'normal'}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Created{' '}
                                        {request.created_at
                                            ? new Date(
                                                request.created_at
                                            ).toLocaleString('en-IN')
                                            : 'Unknown time'}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-muted/50 px-3 py-2 text-xs">
                                    Status:{' '}
                                    <span className="font-medium">
                                        {request.status || 'open'}
                                    </span>
                                </div>
                            </div>

                            {/* Information */}
                            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                                <InfoBlock
                                    title="Who needs help?"
                                    value={request.who_needs_help}
                                />

                                <InfoBlock
                                    title="What happened?"
                                    value={request.what_happened}
                                />

                                <InfoBlock
                                    title="Already checked"
                                    value={request.already_checked}
                                />

                                <InfoBlock
                                    title="Language"
                                    value={request.language}
                                />

                                <InfoBlock
                                    title="Preferred follow-up"
                                    value={request.follow_up_method}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function InfoBlock({
    title,
    value,
}: {
    title: string;
    value?: string;
}) {
    return (
        <div className="rounded-2xl bg-muted/30 p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {title}
            </p>

            <p className="text-sm leading-6">
                {value || 'Not provided'}
            </p>
        </div>
    );
}