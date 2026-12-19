"""Daily recurring demo schedule. All times use IST."""
import re
from contextlib import closing
from datetime import datetime, timezone, timedelta
from .database import connect
from .sync import ACTIVE
from .travel import route_cost

IST = timezone(timedelta(hours=5, minutes=30))

def now():
    return datetime.now(IST)

def schedule():
    with closing(connect()) as db:
        return [dict(r,cost=route_cost(r)) for r in db.execute("SELECT * FROM buses ORDER BY departure_time,bus_number")]

def list_destinations():
    return sorted({r["destination"] for r in schedule()})

def bus_id(value):
    m = re.fullmatch(r"(?:BM[- ]?)?(\d{1,3})", value.strip(), re.I)
    return f"BM-{int(m[1]):03d}" if m else ""

def upcoming(rows, clock=None):
    clock = clock or now().strftime("%H:%M")
    for row in rows:
        row["departure_day_offset"] = int(row["departure_time"] < clock)
    return sorted(rows, key=lambda r: (r["departure_day_offset"], r["departure_time"], r["bus_number"]))

def search_buses(destination):
    rows = [r for r in schedule() if r["status"] in ACTIVE and r["destination"].casefold()==destination.strip().casefold()]
    return upcoming(rows)

def get_bus_details(bus_number):
    rows = [r for r in schedule() if r["bus_number"]==bus_id(bus_number)]
    return upcoming(rows)[0] if rows else None

