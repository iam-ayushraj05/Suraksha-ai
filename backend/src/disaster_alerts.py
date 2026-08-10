"""
Suraksha AI - Day 5 live disaster alert tool.

Data source:
    Global Disaster Alert and Coordination System (GDACS)

GDACS provides free API access to disaster-event data.
This module retrieves recent events, filters them for India,
and performs a simple location match against the user's query.

Important:
    GDACS is NOT an Indian government emergency-alert authority.
    Results must never be presented as evacuation orders or official
    local instructions.
"""

from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

import requests

logger = logging.getLogger("suraksha.disaster_alerts")

GDACS_SEARCH_URL = (
    "https://www.gdacs.org/gdacsapi/api/Events/"
    "geteventlist/SEARCH"
)

GDACS_SOURCE = "Global Disaster Alert and Coordination System (GDACS)"

REQUEST_TIMEOUT_SECONDS = 10

# GDACS event types useful for Suraksha AI.
EVENT_TYPES = "EQ;FL;TC;WF;VO;DR"

# Common Indian states / UTs for lightweight location matching.
INDIA_LOCATIONS = {
    "andhra pradesh",
    "arunachal pradesh",
    "assam",
    "bihar",
    "chhattisgarh",
    "goa",
    "gujarat",
    "haryana",
    "himachal pradesh",
    "jharkhand",
    "karnataka",
    "kerala",
    "madhya pradesh",
    "maharashtra",
    "manipur",
    "meghalaya",
    "mizoram",
    "nagaland",
    "odisha",
    "punjab",
    "rajasthan",
    "sikkim",
    "tamil nadu",
    "telangana",
    "tripura",
    "uttar pradesh",
    "uttarakhand",
    "west bengal",
    "delhi",
    "jammu and kashmir",
    "ladakh",
    "chandigarh",
    "puducherry",
    "india",
}

EVENT_NAMES = {
    "EQ": "earthquake",
    "FL": "flood",
    "TC": "tropical cyclone",
    "WF": "wildfire",
    "VO": "volcano",
    "DR": "drought",
}


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _format_time(value: Any) -> str | None:
    """Convert an API timestamp to a readable UTC ISO string."""
    if not value:
        return None

    if isinstance(value, datetime):
        dt = value
    else:
        text = str(value).strip()

        try:
            dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
        except ValueError:
            return text

    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)

    return dt.astimezone(timezone.utc).isoformat()


def _normalise(value: Any) -> str:
    if value is None:
        return ""

    return " ".join(str(value).lower().strip().split())


def _extract_text(event: dict[str, Any]) -> str:
    """
    Flatten likely location/name/country fields into searchable text.

    GDACS responses can evolve, so this deliberately checks several
    common field names instead of assuming one rigid response schema.
    """

    fields = [
        "name",
        "eventname",
        "eventName",
        "country",
        "countryname",
        "countryName",
        "countries",
        "affectedCountries",
        "location",
        "title",
        "description",
        "alertlevel",
        "alertLevel",
    ]

    values: list[str] = []

    for field in fields:
        value = event.get(field)

        if isinstance(value, list):
            values.extend(str(item) for item in value)

        elif isinstance(value, dict):
            values.extend(str(v) for v in value.values())

        elif value is not None:
            values.append(str(value))

    return _normalise(" ".join(values))


def _extract_event_type(event: dict[str, Any]) -> str:
    value = (
        event.get("eventtype")
        or event.get("eventType")
        or event.get("type")
        or event.get("hazard")
        or ""
    )

    value = str(value).upper().strip()

    return EVENT_NAMES.get(value, value.lower() or "disaster event")


def _extract_alert_level(event: dict[str, Any]) -> str:
    value = (
        event.get("alertlevel")
        or event.get("alertLevel")
        or event.get("severity")
        or event.get("gdacsclass")
        or event.get("gdacsClass")
        or "unknown"
    )

    return str(value).strip().lower()


def _extract_name(event: dict[str, Any]) -> str:
    for field in (
        "name",
        "eventname",
        "eventName",
        "title",
        "eventid",
        "eventId",
    ):
        value = event.get(field)

        if value:
            return str(value)

    return "Unnamed disaster event"


def _extract_date(event: dict[str, Any]) -> str | None:
    for field in (
        "todate",
        "toDate",
        "date",
        "datetime",
        "fromdate",
        "fromDate",
        "lastupdate",
        "lastUpdate",
    ):
        if event.get(field):
            return _format_time(event[field])

    return None


def _get_event_list(payload: Any) -> list[dict[str, Any]]:
    """Handle several common GeoJSON/API response shapes."""

    if isinstance(payload, list):
        return [x for x in payload if isinstance(x, dict)]

    if not isinstance(payload, dict):
        return []

    for key in (
        "features",
        "data",
        "events",
        "results",
        "items",
        "result",
    ):
        value = payload.get(key)

        if isinstance(value, list):
            return [x for x in value if isinstance(x, dict)]

    return []


def _location_matches(event: dict[str, Any], location: str) -> bool:
    """
    Match the user's requested location against event text.

    We intentionally avoid pretending this is precise geospatial
    containment. It is a conservative text match.
    """

    query = _normalise(location)

    if not query:
        return False

    searchable = _extract_text(event)

    if query in searchable:
        return True

    # Handle common "Patna, Bihar" style queries.
    query_parts = [
        part.strip()
        for part in query.replace(",", " ").split()
        if len(part.strip()) >= 3
    ]

    if not query_parts:
        return False

    return any(part in searchable for part in query_parts)


def _is_india_related(event: dict[str, Any]) -> bool:
    text = _extract_text(event)

    if "india" in text:
        return True

    return any(location in text for location in INDIA_LOCATIONS)


async def get_disaster_alert(
    location: str,
    hazard: str | None = None,
) -> str:
    """
    Fetch recent GDACS disaster events and find events relevant to a location.

    Args:
        location:
            City, district, state, or country supplied by the caller.

        hazard:
            Optional hazard such as earthquake, flood, cyclone,
            wildfire, volcano, or drought.

    Returns:
        A concise JSON string intended for the LLM/function-calling layer.
    """

    location = location.strip()

    if not location:
        return (
            "Unable to check alerts because no location was provided. "
            "Ask the user for their city, district, or state."
        )

    now = _utc_now()
    from_date = (now - timedelta(days=7)).date().isoformat()
    to_date = now.date().isoformat()

    params: dict[str, str] = {
        "eventlist": EVENT_TYPES,
        "fromdate": from_date,
        "todate": to_date,
        "pagesize": "100",
        "pagenumber": "1",
    }

    if hazard:
        hazard_normalised = _normalise(hazard)

        hazard_map = {
            "earthquake": "EQ",
            "earthquakes": "EQ",
            "flood": "FL",
            "floods": "FL",
            "cyclone": "TC",
            "cyclones": "TC",
            "wildfire": "WF",
            "wildfires": "WF",
            "forest fire": "WF",
            "volcano": "VO",
            "volcanoes": "VO",
            "drought": "DR",
            "droughts": "DR",
        }

        mapped = hazard_map.get(hazard_normalised)

        if mapped:
            params["eventlist"] = mapped

    try:
        response = requests.get(
            GDACS_SEARCH_URL,
            params=params,
            timeout=REQUEST_TIMEOUT_SECONDS,
            headers={
                "User-Agent": "SurakshaAI/1.0 DisasterResponseAssistant",
                "Accept": "application/json",
            },
        )

        response.raise_for_status()

        payload = response.json()

    except requests.Timeout:
        logger.warning("GDACS request timed out")
        return (
            "LIVE_DATA_UNAVAILABLE: The disaster alert data source timed out. "
            "Do not claim that there are no alerts. Tell the user that "
            "live alert verification is temporarily unavailable and advise "
            "checking official local authorities."
        )

    except requests.RequestException as exc:
        logger.exception("GDACS request failed: %s", exc)
        return (
            "LIVE_DATA_UNAVAILABLE: The disaster alert data source could "
            "not be reached. Do not invent or estimate an alert. "
            "Tell the user that live verification is temporarily unavailable "
            "and advise checking official local authorities."
        )

    except ValueError:
        logger.exception("GDACS returned invalid JSON")
        return (
            "LIVE_DATA_UNAVAILABLE: The disaster alert source returned "
            "an unreadable response. Do not invent an alert."
        )

    events = _get_event_list(payload)

    india_events = [
        event
        for event in events
        if _is_india_related(event)
    ]

    matching_events = [
        event
        for event in india_events
        if _location_matches(event, location)
    ]

    # If the query is simply India, return India-related events.
    if _normalise(location) == "india":
        matching_events = india_events

    checked_at = _format_time(now)

    results: list[dict[str, Any]] = []

    for event in matching_events[:8]:
        results.append(
            {
                "event": _extract_name(event),
                "hazard": _extract_event_type(event),
                "alert_level": _extract_alert_level(event),
                "updated_or_event_time": _extract_date(event),
                "source": GDACS_SOURCE,
            }
        )

    if not results:
        return (
            f"LIVE_DATA_CHECK: No matching GDACS events were found for "
            f"{location} in the queried seven-day window. "
            f"Checked at {checked_at} UTC. "
            f"This does NOT prove that the location is safe and does NOT "
            f"replace official local warnings. Source: {GDACS_SOURCE}."
        )

    return (
        f"LIVE_DATA_CHECK: Matching recent disaster events were found for "
        f"{location}. Checked at {checked_at} UTC. "
        f"Source: {GDACS_SOURCE}. "
        f"Data: {results}. "
        f"Treat these as informational disaster-data results, not as "
        f"evacuation orders or official local instructions."
    )