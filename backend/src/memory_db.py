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
        conn.commit()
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
