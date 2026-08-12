import json
import os
import uuid
from datetime import datetime, timezone


DATA_FILE = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "data",
    "escalations.json",
)


def _load_requests():
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)

    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, "w", encoding="utf-8") as file:
            json.dump([], file, indent=2)

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def _save_requests(requests):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)

    with open(DATA_FILE, "w", encoding="utf-8") as file:
        json.dump(requests, file, indent=2)


def create_escalation(
    what_happened: str,
    already_checked: str,
    urgency: str,
    language: str,
    follow_up_method: str,
) -> dict:

    requests = _load_requests()

    reference_id = f"ESC-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    request = {
        "reference_id": reference_id,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "open",
        "urgency": urgency,
        "who_needs_help": "User",
        "what_happened": what_happened,
        "already_checked": already_checked,
        "language": language,
        "follow_up_method": follow_up_method,
    }

    requests.append(request)
    _save_requests(requests)

    return request


def get_escalations():
    return _load_requests()