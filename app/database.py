"""SQLite setup and CSV bootstrap for the BusMitra sample schedule."""
from contextlib import closing
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "busmitra.db"
CSV_PATH = BASE_DIR / "busmitra_synthetic_bus_schedule.csv"

SCHEMA = """
CREATE TABLE IF NOT EXISTS buses (
    bus_number TEXT PRIMARY KEY,
    source_station TEXT NOT NULL,
    destination TEXT NOT NULL,
    platform_number INTEGER NOT NULL,
    station_arrival_time TEXT NOT NULL,
    departure_time TEXT NOT NULL,
    arrival_time TEXT NOT NULL,
    arrival_day_offset INTEGER NOT NULL DEFAULT 0,
    schedule_type TEXT NOT NULL,
    data_source TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_buses_destination ON buses(destination COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_buses_departure ON buses(departure_time);
"""

def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_database(force_reload=False):
    """Import the current CSV, including any changes made while stopped."""
    from . import sync
    with closing(connect()) as conn,conn:
        conn.executescript(SCHEMA)
        if "status" not in {r[1] for r in conn.execute("PRAGMA table_info(buses)")}:
            conn.execute("ALTER TABLE buses ADD COLUMN status TEXT NOT NULL DEFAULT 'available'")
    return sync.poll(initial=True)
