"""Validate a stable CSV snapshot before publishing a single SQLite transaction."""
import csv
import io
import json
import os
import re
import secrets
import tempfile
import logging
from datetime import datetime
from threading import RLock
from contextlib import closing
from . import database as db

FIELDS = ("bus_number source_station destination platform_number station_arrival_time "
          "departure_time arrival_time arrival_day_offset schedule_type data_source status").split()
ACTIVE = {"available", "delayed"}
NAMES = json.loads((db.BASE_DIR/"web"/"places.json").read_text(encoding="utf8"))
mutex = RLock()
revision = secrets.token_hex(8)
problem = ""
last_good = None
pending = None

def parse_time(text):
    for fmt in ("%H:%M", "%H:%M:%S", "%I:%M %p", "%I:%M:%S %p"):
        try:
            val = datetime.strptime(text, fmt)
        except ValueError:
            continue
        if val.second == 0:
            return val.strftime("%H:%M")
    raise ValueError(f"invalid time {text!r}. Use HH:MM.")

def minutes(text):
    return int(text[:2])*60 + int(text[3:])

def parse(raw):
    reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")), strict=True)
    if not reader.fieldnames or sorted(reader.fieldnames) not in [sorted(FIELDS),sorted(FIELDS[:-1])]:
        raise ValueError("Keep the original column names. The status column is optional for older files.")
    rows, ids, bays = [],set(),{}
    for line,record in enumerate(reader,2):
        if None in record or None in record.values():
            raise ValueError(f"Row {line} has the wrong number of fields.")
        r = {k:v.strip() for k,v in record.items()}
        bus = r["bus_number"]
        try:
            if not re.fullmatch(r"BM-[0-9]{3}",bus) or bus in ids:
                raise ValueError("Use a unique bus ID like BM-003.")
            ids.add(bus)
            if r["destination"] not in NAMES:
                raise ValueError("Use one of the 20 supported destinations.")
            if (r["source_station"],r["schedule_type"],r["data_source"]) != ("MGBS, Hyderabad","daily","simulated"):
                raise ValueError("Keep the original source, schedule type and data source.")
            status=r.get("status","available").lower()
            r["status"]={"canceled":"cancelled","active":"available","on time":"available"}.get(status,status)
            if r["status"] not in ACTIVE | {"cancelled","unavailable"}:
                raise ValueError("Use available, delayed, cancelled or unavailable.")
            p = r["platform_number"] = int(r["platform_number"])
            offset = r["arrival_day_offset"] = int(r["arrival_day_offset"])
            if not 1<=p<=16 or offset not in (0,1):
                raise ValueError("Use platform 1–16 and arrival_day_offset 0 or 1.")
            for field in ("station_arrival_time","departure_time","arrival_time"):
                r[field]=parse_time(r[field])
            a,d,e = (minutes(r[k]) for k in ("station_arrival_time","departure_time","arrival_time"))
            if not (a<d and 0<e+1440*offset-d<1440):
                raise ValueError("Check station arrival, departure, destination arrival and day offset.")
            if r["status"] in ACTIVE:
                bays.setdefault(p,[]).append((a,d,bus))
        except ValueError as exc:
            raise ValueError(f"Row {line} ({bus}): {exc}") from exc
        rows.append(r)
    if not rows:
        raise ValueError("The timetable cannot be empty.")
    for p,trips in bays.items():
        trips.sort()
        for (_,end,first),(start,_,second) in zip(trips,trips[1:]+[(trips[0][0]+1440,0,trips[0][2])]):
            if start < end+5:
                raise ValueError(f"Platform {p} conflict between {first} and {second}. Allow a five-minute gap.")
    return rows

def publish(raw, rows):
    global revision, last_good, problem
    with closing(db.connect()) as conn,conn:
        conn.execute("BEGIN IMMEDIATE")
        conn.execute("DELETE FROM buses")
        sql = "INSERT INTO buses ("+",".join(FIELDS)+") VALUES ("+",".join(":"+k for k in FIELDS)+")"
        conn.executemany(sql,rows)
    last_good=raw
    problem=""
    revision=secrets.token_hex(8)
    logging.getLogger("uvicorn.error").info("CSV loaded: %s services",len(rows))
    return len(rows)

def poll(initial=False):
    global revision,problem,pending
    with mutex:
        try:
            raw=db.CSV_PATH.read_bytes()
            if not initial and raw!=pending:
                pending=raw
                return
            pending=raw
            if raw==last_good and not initial:
                if problem:
                    problem=""
                    revision=secrets.token_hex(8)
                return
            return publish(raw,parse(raw))
        except (OSError,ValueError,csv.Error,db.sqlite3.Error) as exc:
            if problem!=str(exc):
                problem=str(exc)
                revision=secrets.token_hex(8)
                logging.getLogger("uvicorn.error").warning("CSV not applied: %s",problem)
            if initial:
                with closing(db.connect()) as conn:
                    n=conn.execute("SELECT COUNT(*) FROM buses").fetchone()[0]
                if not n:
                    raise RuntimeError(f"Correct the CSV before startup: {problem}") from exc
                return n

def edit(number, changes):
    # Use the same source as a manual CSV edit. Refuse to overwrite pending changes.
    global pending
    with mutex:
        raw=db.CSV_PATH.read_bytes()
        if raw!=last_good or problem:
            raise ValueError("Wait for the CSV to sync or correct the import error first.")
        rows=parse(raw)
        row=next((r for r in rows if r["bus_number"]==number),None)
        if not row:
            raise LookupError("Unknown bus")
        row.update(changes)
        buf=io.StringIO(newline="")
        writer=csv.DictWriter(buf,fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
        new=buf.getvalue().encode("utf8")
        clean=parse(new)
        with tempfile.NamedTemporaryFile(dir=db.CSV_PATH.parent,delete=False) as f:
            tmp=f.name
            f.write(new)
        try:
            if db.CSV_PATH.read_bytes()!=raw:
                raise ValueError("CSV changed. Reload and retry.")
            os.replace(tmp,db.CSV_PATH)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        pending=new
        publish(new,clean)

