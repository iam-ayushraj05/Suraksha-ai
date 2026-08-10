import { NextResponse } from "next/server";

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
    url?: string;
};

// IMPORTANT:
// This is only a temporary Delhi mapping for testing.
// We will replace this with the complete district mapping after
// confirming the actual IMD response.
const IMD_DISTRICT_ID = "573";

const IMD_API =
    "https://mausam.imd.gov.in/api/warnings_district_api.php";

const IMD_WARNING_PAGE =
    "https://mausam.imd.gov.in/responsive/districtWiseWarningGIS.php";

function getIcon(type: string): string {
    const value = type.toLowerCase();

    if (value.includes("flood")) return "🌊";
    if (value.includes("rain")) return "🌧️";
    if (value.includes("lightning")) return "⚡";
    if (value.includes("thunder")) return "⛈️";
    if (value.includes("cyclone")) return "🌪️";
    if (value.includes("storm")) return "⛈️";
    if (value.includes("heat")) return "☀️";
    if (value.includes("wind")) return "💨";
    if (value.includes("fog")) return "🌫️";

    return "⚠️";
}

function getSeverity(value: string): AlertSeverity {
    const text = String(value).toLowerCase();

    if (
        text.includes("red") ||
        text.includes("warning") ||
        text.includes("very heavy") ||
        text.includes("extremely")
    ) {
        return "High";
    }

    if (
        text.includes("orange") ||
        text.includes("alert") ||
        text.includes("heavy") ||
        text.includes("yellow")
    ) {
        return "Moderate";
    }

    return "Low";
}

function warningCodeToType(code: string): string | null {
    const value = String(code).trim().toLowerCase();

    // IMD warning codes documented for district warnings.
    const warnings: Record<string, string> = {
        "1": "Thunderstorm",
        "2": "Heavy Rain",
        "3": "Heavy Rain",
        "4": "Thunderstorm & Lightning",
        "5": "Strong Wind",
        "6": "Dust Storm",
        "7": "Fog",
        "8": "Cold Wave",
        "9": "Heat Wave",
        "10": "Dense Fog",
        "11": "Ground Frost",
        "12": "Hailstorm",
        "13": "Squall",
        "14": "Cyclonic Storm",
        "15": "Fog",
        "16": "Very Heavy Rain",
        "17": "Extremely Heavy Rain",
    };

    return warnings[value] ?? null;
}

function parseWarnings(data: unknown, location: string): DisasterAlert[] {
    /*
     * We intentionally keep this parser defensive.
     *
     * IMD responses can change structure, so we first inspect
     * common warning fields instead of assuming one exact shape.
     */

    if (!data || typeof data !== "object") {
        return [];
    }

    const root = data as Record<string, unknown>;

    const possibleArrays = [
        root.data,
        root.warning,
        root.warnings,
        root.district_warning,
        root.districtWarnings,
    ];

    const warningItems = possibleArrays.find(Array.isArray);

    if (!Array.isArray(warningItems)) {
        return [];
    }

    const alerts: DisasterAlert[] = [];

    for (let index = 0; index < warningItems.length; index++) {
        const item = warningItems[index];

        if (!item || typeof item !== "object") continue;

        const warning = item as Record<string, unknown>;

        const code =
            warning.code ??
            warning.warning_code ??
            warning.warningCode ??
            warning.type;

        if (code === undefined || code === null) continue;

        const type =
            warningCodeToType(String(code)) ??
            String(
                warning.description ??
                warning.warning ??
                warning.message ??
                "Weather Alert",
            );

        const severityValue =
            warning.color ??
            warning.colour ??
            warning.severity ??
            warning.warning_level ??
            "";

        const description =
            String(
                warning.description ??
                warning.message ??
                warning.warning ??
                `${type} warning reported for ${location}.`,
            );

        alerts.push({
            id: `imd-${location}-${index}-${Date.now()}`,
            type,
            icon: getIcon(type),
            severity: getSeverity(String(severityValue)),
            location,
            issuedAt: String(
                warning.issuedAt ??
                warning.issued_at ??
                warning.date ??
                new Date().toISOString(),
            ),
            updatedAt: new Date().toISOString(),
            source: "India Meteorological Department (IMD)",
            description,
            url: IMD_WARNING_PAGE,
        });
    }

    return alerts;
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    const location =
        searchParams.get("location")?.trim() || "Delhi";

    try {
        const url = `${IMD_API}?id=${IMD_DISTRICT_ID}`;

        console.log("Fetching IMD district warnings:", url);

        const response = await fetch(url, {
            headers: {
                Accept: "application/json",
                "User-Agent": "Suraksha-AI/1.0",
            },
            cache: "no-store",
        });

        if (!response.ok) {
            throw new Error(`IMD API returned HTTP ${response.status}`);
        }

        const data: unknown = await response.json();

        console.log(
            "IMD response:",
            JSON.stringify(data, null, 2),
        );

        const alerts = parseWarnings(data, location);

        return NextResponse.json({
            success: true,
            live: true,
            source: "India Meteorological Department (IMD)",
            location,
            alerts,
            checkedAt: new Date().toISOString(),
            officialSource: IMD_WARNING_PAGE,
        });
    } catch (error) {
        console.error(
            "Disaster alerts route error:",
            error,
        );

        return NextResponse.json(
            {
                success: false,
                live: false,
                source: "India Meteorological Department (IMD)",
                location,
                alerts: [],
                checkedAt: new Date().toISOString(),
                error:
                    "Unable to retrieve live disaster warning data from IMD.",
                officialSource: IMD_WARNING_PAGE,
            },
            { status: 502 },
        );
    }
}