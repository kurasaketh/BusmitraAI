"""Run JavaScript acceptance checks with mock browser APIs and actual server snapshots."""
from pathlib import Path
import shutil
import subprocess
import tempfile
from fastapi.testclient import TestClient
from app import database, main

if not shutil.which("node"):
    raise SystemExit("Optional frontend logic checks require Node.js 20+.")
with tempfile.TemporaryDirectory() as tmp:
    database.DB_PATH=Path(tmp)/"test.db"
    with TestClient(main.app) as client:
        for key,name in (("geo","places"),("snapshot","schedule")):
            (Path(tmp)/(key+".json")).write_text(client.get("/api/"+name).text,encoding="utf8")
    subprocess.run(["node","verify_frontend.cjs",tmp],check=True)

