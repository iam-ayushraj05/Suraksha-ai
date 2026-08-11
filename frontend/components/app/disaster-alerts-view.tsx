"use client";

import { useCallback, useEffect, useState } from "react";

type AlertSeverity = "High" | "Moderate" | "Low";

type DisasterAlert = {
    id: string;
    type: string;
    icon: string;
    severity: AlertSeverity;
    location: string;
    issuedAt: string;
    updatedAt: string;
    source: string;
    description: string;
};

type DisasterApiResponse = {
    success: boolean;
    live?: boolean;
    source?: string;
    location?: string;
    alerts?: DisasterAlert[];
    checkedAt?: string;
    message?: string;
    error?: string;
    officialSources?: {
        districtWarnings?: string;
        nowcastWarnings?: string;
    };
};

type HistoryItem = {
    icon: string;
    type: string;
    location: string;
    severity: AlertSeverity;
    date: string;
};

const LOCATION_OPTIONS = [
    "Delhi, India",
    "Mumbai, India",
    "Kolkata, India",
    "Chennai, India",
    "Bengaluru, India",
    "Guwahati, India",
];

export default function DisasterAlertsView() {
    const [location, setLocation] = useState("Delhi, India");

    const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);

    const [alertsEnabled, setAlertsEnabled] = useState(false);
    const [voiceAlertsEnabled, setVoiceAlertsEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showHistory, setShowHistory] = useState(false);

    const [isLive, setIsLive] = useState(false);
    const [source, setSource] = useState("India Meteorological Department (IMD)");
    const [lastChecked, setLastChecked] = useState<string | null>(null);
    const [apiMessage, setApiMessage] = useState("");
    const [apiError, setApiError] = useState("");

    useEffect(() => {
        const readVoiceAlertState = () => {
            setVoiceAlertsEnabled(
                window.localStorage.getItem("suraksha_voice_alerts_enabled") === "true"
            );
        };

        readVoiceAlertState();

        const handleStorage = (event: StorageEvent) => {
            if (event.key === "suraksha_voice_alerts_enabled") {
                readVoiceAlertState();
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    const toggleVoiceAlerts = () => {
        const nextValue = !voiceAlertsEnabled;
        setVoiceAlertsEnabled(nextValue);
        window.localStorage.setItem(
            "suraksha_voice_alerts_enabled",
            String(nextValue)
        );
    };

    const fetchAlerts = useCallback(async () => {
        setLoading(true);
        setApiError("");

        try {
            const city = location.split(",")[0].trim();

            const response = await fetch(
                `/api/disaster-alerts?location=${encodeURIComponent(city)}`,
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            let data: DisasterApiResponse;

            try {
                data = await response.json();
            } catch {
                throw new Error("The disaster alerts API returned an invalid response.");
            }

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    `Disaster alerts request failed (${response.status}).`
                );
            }

            if (!data.success) {
                throw new Error(
                    data.error ||
                    data.message ||
                    "Disaster alert information is temporarily unavailable."
                );
            }

            setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
            setIsLive(data.live === true);
            setSource(
                data.source || "India Meteorological Department (IMD)"
            );
            setLastChecked(data.checkedAt || new Date().toISOString());
            setApiMessage(data.message || "");
            setApiError("");

            /*
             * Build history only from real API alerts.
             *
             * This intentionally does NOT use demo history.
             */
            if (Array.isArray(data.alerts) && data.alerts.length > 0) {
                const newHistory: HistoryItem[] = data.alerts.map((alert) => ({
                    icon: alert.icon,
                    type: alert.type,
                    location: alert.location,
                    severity: alert.severity,
                    date: formatHistoryDate(alert.updatedAt || alert.issuedAt),
                }));

                setHistory(newHistory);
            } else {
                setHistory([]);
            }
        } catch (error) {
            console.error("Failed to fetch disaster alerts:", error);

            setAlerts([]);
            setHistory([]);
            setIsLive(false);
            setApiMessage("");

            setApiError(
                error instanceof Error
                    ? error.message
                    : "Unable to load disaster alerts right now."
            );

            setLastChecked(new Date().toISOString());
        } finally {
            setLoading(false);
        }
    }, [location]);

    /*
     * Initial load + reload whenever location changes.
     */
    useEffect(() => {
        fetchAlerts();
    }, [fetchAlerts]);

    /*
     * Refresh button.
     */
    const refreshAlerts = async () => {
        await fetchAlerts();
    };

    /*
     * Browser notification permission.
     */
    const enableNotifications = async () => {
        if (!("Notification" in window)) {
            alert("Browser notifications are not supported on this device.");
            return;
        }

        if (Notification.permission === "denied") {
            alert(
                "Notifications are blocked. Please enable them in your browser settings."
            );
            return;
        }

        const permission =
            Notification.permission === "default"
                ? await Notification.requestPermission()
                : Notification.permission;

        if (permission === "granted") {
            setAlertsEnabled(true);

            new Notification("Suraksha AI Alerts Enabled", {
                body: `You will receive disaster alert notifications for ${location}.`,
            });
        }
    };

    return (
        <main className="min-h-full w-full px-4 py-6 md:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl space-y-6">
                {/* Header */}
                <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <span className="text-2xl">🛡️</span>

                            <h1 className="text-2xl font-semibold tracking-tight text-white">
                                Disaster Alerts
                            </h1>
                        </div>

                        <p className="text-sm text-white/55">
                            Live disaster information for your selected location.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={refreshAlerts}
                            disabled={loading}
                            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white transition hover:bg-white/[0.08] disabled:opacity-50"
                        >
                            {loading ? "Checking..." : "↻ Refresh"}
                        </button>

                        <button
                            onClick={enableNotifications}
                            className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${alertsEnabled
                                ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                                : "bg-blue-500 text-white hover:bg-blue-400"
                                }`}
                        >
                            {alertsEnabled
                                ? "✓ Alerts Enabled"
                                : "🔔 Enable Notifications"}
                        </button>
                    </div>
                </section>

                {/* Location bar */}
                <section className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-lg">
                            📍
                        </div>

                        <div>
                            <p className="text-xs text-white/40">Selected location</p>
                            <p className="text-sm font-medium text-white">{location}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="rounded-xl border border-white/10 bg-[#080f1c] px-3 py-2 text-sm text-white outline-none"
                        >
                            {LOCATION_OPTIONS.map((option) => (
                                <option key={option}>{option}</option>
                            ))}
                        </select>

                        <span className="hidden text-xs text-white/35 md:block">
                            Last checked:{" "}
                            {lastChecked ? formatLastChecked(lastChecked) : "—"}
                        </span>
                    </div>
                </section>

                {/* API status */}
                {!loading && (
                    <section
                        className={`rounded-2xl border p-4 ${apiError
                            ? "border-red-400/15 bg-red-500/[0.045]"
                            : isLive
                                ? "border-emerald-400/15 bg-emerald-500/[0.045]"
                                : "border-amber-400/15 bg-amber-500/[0.045]"
                            }`}
                    >
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                                {apiError ? "⚠️" : isLive ? "🟢" : "🟡"}
                            </div>

                            <div>
                                <p className="text-sm font-medium text-white">
                                    {apiError
                                        ? "Disaster alert service unavailable"
                                        : isLive
                                            ? "Live disaster data"
                                            : "Official service reachable"}
                                </p>

                                <p className="mt-1 text-xs leading-5 text-white/45">
                                    {apiError ||
                                        apiMessage ||
                                        (isLive
                                            ? `Live alerts are being provided by ${source}.`
                                            : `The ${source} service is reachable, but live structured alert data is currently unavailable.`)}
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                {/* Map + Alerts */}
                <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
                    {/* Map */}
                    <div className="relative min-h-[440px] overflow-hidden rounded-3xl border border-white/10 bg-[#07101d]">
                        {/* Map background */}
                        <div className="absolute inset-0 opacity-70">
                            <div
                                className="h-full w-full"
                                style={{
                                    backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)
                  `,
                                    backgroundSize: "42px 42px",
                                }}
                            />
                        </div>

                        {/* Decorative map shape */}
                        <div className="absolute left-[30%] top-[18%] h-[260px] w-[220px] rotate-12 rounded-[48%_52%_45%_55%] border border-blue-400/20 bg-blue-500/[0.035] shadow-[0_0_100px_rgba(59,130,246,0.08)]" />

                        {/* Alert marker only when real alerts exist */}
                        {alerts.length > 0 && (
                            <>
                                <div className="absolute left-[52%] top-[43%]">
                                    <div className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-red-500/20" />

                                    <div className="relative h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.8)]" />
                                </div>

                                <div className="absolute left-[54%] top-[47%] rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 backdrop-blur-md">
                                    Alert location
                                </div>
                            </>
                        )}

                        <div className="absolute left-5 top-5">
                            <p className="text-xs uppercase tracking-[0.18em] text-white/35">
                                Area Map
                            </p>

                            <p className="mt-1 text-lg font-medium text-white">
                                {location}
                            </p>
                        </div>

                        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                            <p className="text-xs text-white/35">
                                Map visualization • Alert locations
                            </p>

                            <button className="rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white/60">
                                View larger
                            </button>
                        </div>
                    </div>

                    {/* Current Alerts */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs uppercase tracking-[0.18em] text-white/35">
                                    {isLive ? "Live data" : "Official data"}
                                </p>

                                <h2 className="mt-1 text-lg font-semibold text-white">
                                    Current Alerts
                                </h2>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-white/40">
                                <span
                                    className={`h-2 w-2 rounded-full ${loading
                                        ? "bg-amber-400 animate-pulse"
                                        : isLive
                                            ? "bg-emerald-400"
                                            : "bg-amber-400"
                                        }`}
                                />

                                {loading
                                    ? "Checking"
                                    : isLive
                                        ? "Live"
                                        : "Not live"}
                            </div>
                        </div>

                        {/* Loading */}
                        {loading ? (
                            <div className="space-y-3">
                                <AlertSkeleton />
                                <AlertSkeleton />
                            </div>
                        ) : apiError ? (
                            /* Error */
                            <div className="rounded-2xl border border-red-400/15 bg-red-500/[0.05] p-6 text-center">
                                <div className="mb-2 text-2xl">⚠️</div>

                                <p className="text-sm text-white">
                                    Unable to load disaster alerts.
                                </p>

                                <p className="mt-1 text-xs leading-5 text-white/40">
                                    {apiError}
                                </p>

                                <button
                                    onClick={refreshAlerts}
                                    className="mt-4 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs text-white/70 transition hover:bg-white/[0.09] hover:text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : alerts.length === 0 ? (
                            /* No alerts */
                            <div className="rounded-2xl border border-white/10 bg-black/10 p-6 text-center">
                                <div className="mb-2 text-2xl">✓</div>

                                <p className="text-sm text-white">
                                    No matching alerts found.
                                </p>

                                <p className="mt-1 text-xs leading-5 text-white/40">
                                    No active structured disaster alerts are currently available
                                    for {location}.
                                </p>

                                {!isLive && (
                                    <p className="mt-3 text-[11px] leading-5 text-amber-300/50">
                                        This is not a confirmation that the area is completely
                                        safe. Check official local warnings.
                                    </p>
                                )}
                            </div>
                        ) : (
                            /* Real alerts */
                            <div className="space-y-3">
                                {alerts.map((alert) => (
                                    <div
                                        key={alert.id}
                                        className="rounded-2xl border border-white/10 bg-black/10 p-4 transition hover:bg-white/[0.04]"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-xl">
                                                    {alert.icon}
                                                </div>

                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-medium text-white">
                                                            {alert.type}
                                                        </h3>

                                                        <SeverityBadge severity={alert.severity} />
                                                    </div>

                                                    <p className="mt-1 text-xs text-white/45">
                                                        📍 {alert.location}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="mt-4 text-sm leading-6 text-white/60">
                                            {alert.description}
                                        </p>

                                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                                            <div>
                                                <p className="text-white/30">Issued</p>

                                                <p className="mt-1 text-white/60">
                                                    {formatDisplayDate(alert.issuedAt)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-white/30">Updated</p>

                                                <p className="mt-1 text-white/60">
                                                    {formatDisplayDate(alert.updatedAt)}
                                                </p>
                                            </div>

                                            <div className="col-span-2">
                                                <p className="text-white/30">Data source</p>

                                                <p className="mt-1 text-white/60">
                                                    {alert.source || source}
                                                </p>
                                            </div>
                                        </div>

                                        <button className="mt-4 w-full rounded-xl border border-white/10 bg-white/[0.035] py-2 text-xs font-medium text-white/70 transition hover:bg-white/[0.08] hover:text-white">
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Emergency Voice Alerts */}
                <section className="rounded-3xl border border-emerald-400/10 bg-emerald-500/[0.035] p-5 md:p-6">
                    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                        <div className="flex gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-xl">
                                🔊
                            </div>

                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="font-semibold text-white">
                                        Emergency Voice Alerts
                                    </h2>

                                    {voiceAlertsEnabled && (
                                        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                                            Enabled
                                        </span>
                                    )}
                                </div>

                                <p className="mt-1 max-w-2xl text-sm leading-6 text-white/50">
                                    Receive important verified disaster alerts through
                                    an automated phone call for your selected location.
                                </p>

                                <p className="mt-2 text-[11px] leading-5 text-white/30">
                                    Enabling this gives permission for relevant emergency
                                    voice alerts. It does not place a call immediately.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={toggleVoiceAlerts}
                            className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-medium transition ${voiceAlertsEnabled
                                    ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15"
                                    : "bg-emerald-500 text-white hover:bg-emerald-400"
                                }`}
                        >
                            {voiceAlertsEnabled
                                ? "✓ Voice Alerts Enabled"
                                : "Enable Voice Alerts"}
                        </button>
                    </div>
                </section>

                {/* Notification Card */}
                <section className="rounded-3xl border border-blue-400/10 bg-blue-500/[0.045] p-5 md:p-6">
                    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                        <div className="flex gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-xl">
                                🔔
                            </div>

                            <div>
                                <h2 className="font-semibold text-white">
                                    Get notified about new alerts
                                </h2>

                                <p className="mt-1 max-w-2xl text-sm leading-6 text-white/50">
                                    Receive browser notifications when a new disaster alert is
                                    detected for your selected location.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={enableNotifications}
                            className="shrink-0 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-400"
                        >
                            {alertsEnabled
                                ? "Notifications Enabled"
                                : "Enable Notifications"}
                        </button>
                    </div>
                </section>

                {/* Voice */}
                <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 text-center backdrop-blur-xl">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-2xl">
                        🎙️
                    </div>

                    <h2 className="mt-4 text-lg font-semibold text-white">
                        Ask Suraksha AI
                    </h2>

                    <p className="mx-auto mt-2 max-w-lg text-sm text-white/45">
                        Ask the voice agent for the latest available disaster alerts in
                        your area.
                    </p>

                    <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-white/10 bg-black/10 px-5 py-4 text-sm italic text-white/60">
                        "Are there any alerts in my area?"
                    </div>

                    <button className="mt-4 rounded-xl bg-white/[0.08] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.13]">
                        🎙️ Ask by Voice
                    </button>
                </section>

                {/* History */}
                <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.18em] text-white/35">
                                Previous alerts
                            </p>

                            <h2 className="mt-1 text-lg font-semibold text-white">
                                🕘 Alert History
                            </h2>
                        </div>

                        <button
                            onClick={() => setShowHistory((value) => !value)}
                            className="rounded-xl border border-white/10 px-3 py-2 text-xs text-white/60 hover:bg-white/[0.05]"
                        >
                            {showHistory ? "Hide History" : "View All History"}
                        </button>
                    </div>

                    {history.length === 0 ? (
                        <div className="mt-4 rounded-2xl border border-white/5 bg-black/10 p-5 text-center">
                            <p className="text-sm text-white/50">
                                No previous alerts available.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-4 space-y-2">
                            {(showHistory ? history : history.slice(0, 3)).map(
                                (item, index) => (
                                    <div
                                        key={`${item.type}-${item.date}-${index}`}
                                        className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl border border-white/5 bg-black/10 p-3 md:grid-cols-[auto_1fr_1fr_auto]"
                                    >
                                        <span className="text-lg">{item.icon}</span>

                                        <div>
                                            <p className="text-sm font-medium text-white">
                                                {item.type}
                                            </p>

                                            <p className="text-xs text-white/35">
                                                {item.location}
                                            </p>
                                        </div>

                                        <p className="hidden text-xs text-white/40 md:block">
                                            {item.date}
                                        </p>

                                        <SeverityBadge severity={item.severity} />
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </section>

                {/* Disclaimer */}
                <p className="pb-6 text-center text-xs leading-5 text-white/25">
                    Disaster information is provided for awareness and preparedness.
                    Always follow instructions from official local authorities and
                    emergency services.
                </p>
            </div>
        </main>
    );
}

/* ─────────────────────────────────────────────────────────────
   Severity Badge
───────────────────────────────────────────────────────────── */

function SeverityBadge({ severity }: { severity: AlertSeverity }) {
    const classes = {
        High: "border-red-400/20 bg-red-400/10 text-red-300",
        Moderate: "border-amber-400/20 bg-amber-400/10 text-amber-300",
        Low: "border-blue-400/20 bg-blue-400/10 text-blue-300",
    };

    return (
        <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${classes[severity]}`}
        >
            {severity}
        </span>
    );
}

/* ─────────────────────────────────────────────────────────────
   Loading Skeleton
───────────────────────────────────────────────────────────── */

function AlertSkeleton() {
    return (
        <div className="animate-pulse rounded-2xl border border-white/10 bg-black/10 p-4">
            <div className="flex items-start gap-3">
                <div className="h-11 w-11 rounded-xl bg-white/[0.06]" />

                <div className="flex-1">
                    <div className="h-4 w-32 rounded bg-white/[0.06]" />

                    <div className="mt-2 h-3 w-24 rounded bg-white/[0.04]" />
                </div>
            </div>

            <div className="mt-4 h-3 w-full rounded bg-white/[0.04]" />

            <div className="mt-2 h-3 w-4/5 rounded bg-white/[0.04]" />

            <div className="mt-4 h-px bg-white/[0.06]" />
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   Date Helpers
───────────────────────────────────────────────────────────── */

function formatDisplayDate(value: string) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatLastChecked(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "just now";
    }

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatHistoryDate(value: string) {
    if (!value) {
        return new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}