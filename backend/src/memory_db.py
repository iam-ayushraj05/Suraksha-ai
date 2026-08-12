import os
import sqlite3
from datetime import datetime

# Define database path relative to project
DB_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
DB_PATH = os.path.join(DB_DIR, "suraksha_memory.db")

def init_db():
    """Initializes the database directory and tables if they don't exist."""
    os.makedirs(DB_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS caller_memory (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT UNIQUE NOT NULL,
                name TEXT,
                language_preference TEXT,
                location TEXT,
                household_size INTEGER,
                mobility_needs TEXT,
                last_check_in TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS call_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                call_id TEXT UNIQUE NOT NULL,
                user_id TEXT,
                started_at TEXT NOT NULL,
                ended_at TEXT,
                duration_seconds INTEGER,
                channel TEXT DEFAULT 'unknown',
                language TEXT DEFAULT 'Unknown',
                outcome TEXT DEFAULT 'incomplete',
                success_reason TEXT,
                failure_type TEXT DEFAULT 'incomplete_request',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
    finally:
        conn.close()

def create_call_record(call_id: str, user_id: str, started_at: str, channel: str, language: str, outcome: str = 'incomplete', failure_type: str = 'incomplete_request'):
    """Creates a new call record in the database."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO call_records 
            (call_id, user_id, started_at, channel, language, outcome, failure_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (call_id, user_id, started_at, channel, language, outcome, failure_type))
        conn.commit()
    finally:
        conn.close()

def update_call_language(call_id: str, language: str):
    """Updates the detected language of a call."""
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE call_records
            SET language = ?
            WHERE call_id = ?
        """, (language, call_id))
        conn.commit()
    finally:
        conn.close()

def update_call_outcome(call_id: str, outcome: str, success_reason: str = None, failure_type: str = None):
    """Updates the outcome and reason of a call in progress."""
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE call_records
            SET outcome = ?, success_reason = ?, failure_type = ?
            WHERE call_id = ?
        """, (outcome, success_reason, failure_type, call_id))
        conn.commit()
    finally:
        conn.close()

def complete_call_record(call_id: str, ended_at: str, duration_seconds: int, outcome: str, success_reason: str = None, failure_type: str = None):
    """Completes a call record, updating ended_at, duration, and final outcomes."""
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE call_records
            SET ended_at = ?, duration_seconds = ?, outcome = ?, success_reason = ?, failure_type = ?
            WHERE call_id = ?
        """, (ended_at, duration_seconds, outcome, success_reason, failure_type, call_id))
        conn.commit()
    finally:
        conn.close()

def get_call_metrics() -> dict:
    """Returns general metrics for call analytics."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) as total FROM call_records")
        total = cursor.fetchone()["total"]
        
        cursor.execute("SELECT COUNT(*) as successful FROM call_records WHERE outcome = 'successful'")
        successful = cursor.fetchone()["successful"]
        
        cursor.execute("SELECT COUNT(*) as failed FROM call_records WHERE outcome = 'failed'")
        failed = cursor.fetchone()["failed"]
        
        cursor.execute("SELECT COUNT(*) as incomplete FROM call_records WHERE outcome = 'incomplete'")
        incomplete = cursor.fetchone()["incomplete"]
        
        success_rate = (successful / total * 100) if total > 0 else 0.0
        
        return {
            "totalCalls": total,
            "successfulCalls": successful,
            "failedCalls": failed,
            "incompleteCalls": incomplete,
            "successRate": round(success_rate, 2)
        }
    finally:
        conn.close()

def get_call_history(limit: int = 50) -> list[dict]:
    """Returns recent call history records."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, call_id, started_at as startedAt, ended_at as endedAt, 
                   duration_seconds as durationSeconds, channel, language, 
                   outcome, success_reason as successReason, failure_type as failureType
            FROM call_records
            ORDER BY started_at DESC
            LIMIT ?
        """, (limit,))
        return [dict(row) for row in cursor.fetchall()]
    finally:
        conn.close()

def get_outcome_breakdown() -> dict:
    """Returns breakdown of call outcomes."""
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT outcome, COUNT(*) as count FROM call_records GROUP BY outcome")
        result = {"successful": 0, "failed": 0, "incomplete": 0}
        for row in cursor.fetchall():
            outcome, count = row
            if outcome in result:
                result[outcome] = count
        return result
    finally:
        conn.close()

def get_channel_breakdown() -> dict:
    """Returns breakdown of call channels."""
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT channel, COUNT(*) as count FROM call_records GROUP BY channel")
        result = {"browser": 0, "sip": 0, "unknown": 0}
        for row in cursor.fetchall():
            channel, count = row
            if channel in result:
                result[channel] = count
        return result
    finally:
        conn.close()

def get_language_breakdown() -> dict:
    """Returns breakdown of call languages."""
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT language, COUNT(*) as count FROM call_records GROUP BY language")
        result = {}
        for row in cursor.fetchall():
            language, count = row
            if language:
                result[language] = count
        return result
    finally:
        conn.close()


def lookup_caller(user_id: str) -> dict | None:
    """Look up caller by user_id. Returns dictionary of details if found, else None."""
    if not user_id:
        return None
        
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM caller_memory WHERE user_id = ?",
            (user_id,)
        )
        row = cursor.fetchone()
        if row:
            # Convert row to dictionary
            result = dict(row)
            # Remove id column as it's an internal DB detail
            result.pop("id", None)
            return result
        return None
    finally:
        conn.close()

def save_caller_memory(user_id: str, **kwargs) -> dict:
    """
    Saves or updates caller memory using an UPSERT logic with partial updates.
    Returns the updated dictionary of details.
    """
    if not user_id:
        raise ValueError("user_id is required to save caller memory")
        
    init_db()  # Ensure database is initialized
    
    # Filter out None values to support partial updates
    fields_to_update = {k: v for k, v in kwargs.items() if v is not None}
    
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        # Check if caller already exists
        cursor.execute("SELECT 1 FROM caller_memory WHERE user_id = ?", (user_id,))
        exists = cursor.fetchone() is not None
        
        now_str = datetime.utcnow().isoformat()
        
        if not exists:
            # Insert a brand new record
            columns = ["user_id", "created_at", "updated_at"]
            values = [user_id, now_str, now_str]
            
            for col, val in fields_to_update.items():
                columns.append(col)
                values.append(val)
                
            placeholders = ", ".join(["?"] * len(values))
            query = f"INSERT INTO caller_memory ({', '.join(columns)}) VALUES ({placeholders})"
            cursor.execute(query, values)
        else:
            # Perform a partial update
            update_clauses = ["updated_at = ?"]
            values = [now_str]
            
            for col, val in fields_to_update.items():
                update_clauses.append(f"{col} = ?")
                values.append(val)
                
            values.append(user_id)
            query = f"UPDATE caller_memory SET {', '.join(update_clauses)} WHERE user_id = ?"
            cursor.execute(query, values)
            
        conn.commit()
    finally:
        conn.close()
        
    # Return the latest state
    latest = lookup_caller(user_id)
    return latest or {}

# Automatically initialize database when memory_db module is loaded
init_db()
