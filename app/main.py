"""One FastAPI worker serves the site, the Gemini agent and the timetable."""
import asyncio
import base64
from contextlib import asynccontextmanager
import os
import secrets
import time
from collections import defaultdict, deque
from threading import Lock
from fastapi import FastAPI, HTTPException, Header, Request, Response
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.gzip import GZipMiddleware
from pydantic import BaseModel, Field
from . import agent, sync, travel, speech
import httpx
from typing import Literal
from .bus_tools import schedule, list_destinations, search_buses, get_bus_details, bus_id, now
from .database import BASE_DIR, initialize_database

WEB = BASE_DIR/"web"
ADMIN = os.getenv("ADMIN_TOKEN","").strip()

limits = defaultdict(deque)
lock = Lock()

@asynccontextmanager
async def lifespan(app):
    initialize_database()
    async def monitor():
        while True:
            await asyncio.sleep(0.5)
            await asyncio.to_thread(sync.poll)
    task=asyncio.create_task(monitor())
    try:
        yield
    finally:
        task.cancel()
        await asyncio.gather(task,return_exceptions=True)

app = FastAPI(title="BusMitra AI", description="Simulated MGBS daily timetable", lifespan=lifespan)
app.add_middleware(GZipMiddleware, minimum_size=800)
app.mount("/assets",StaticFiles(directory=WEB),name="assets")

@app.get("/",include_in_schema=False)
def index():
    return FileResponse(WEB/"index.html")

@app.get("/admin",include_in_schema=False)
def admin():
    return FileResponse(WEB/"admin.html")

@app.get("/sw.js",include_in_schema=False)
def worker():
    return FileResponse(WEB/"sw.js",media_type="text/javascript",headers={"Cache-Control":"no-cache"})

@app.get("/health")
def health():
    return {"version":sync.revision,"status":"stale" if sync.problem else "ok","csv_error":sync.problem,"gemini_configured":bool(agent.KEY),"model":agent.MODEL,"admin_enabled":bool(ADMIN)}

@app.get("/api/schedule")
def timetable(response:Response):
    response.headers["Cache-Control"]="no-store"
    rev=sync.revision
    return dict(version=rev,csv_error=sync.problem,updated=now().isoformat(),configured=bool(agent.KEY),buses=schedule())

@app.get("/api/buses")
def buses(destination:str):
    rows=search_buses(destination)
    return {"count":len(rows),"buses":rows,"simulated":True}

@app.get("/api/destinations")
def destinations():
    return {"destinations":list_destinations()}

@app.get("/api/buses/{number}")
def details(number:str):
    row=get_bus_details(number)
    if not row:
        raise HTTPException(404,"No matching bus")
    return row

def throttle(request,group,maximum):
    stamp=time.monotonic()
    with lock:
        times=limits[(group,request.client.host if request.client else "unknown")]
        while times and times[0]<stamp-60:
            times.popleft()
        if len(times)>=maximum:
            raise HTTPException(429,"Please wait a minute before trying again.")
        times.append(stamp)

class Chat(BaseModel):
    message:str=Field(min_length=1,max_length=400)
    direct:bool=False
    preferred:Literal["en","te","hi"]="en"

@app.post("/api/chat")
def chat(body:Chat,request:Request):
    if not body.message.strip():
        raise HTTPException(422,"Enter a destination")
    if not body.direct:
        throttle(request,"gemini",20)
    return agent.ask(body.message,direct=body.direct,preferred=body.preferred)

@app.post("/api/voice")
async def voice(request:Request,preferred:Literal["en","te","hi"]="en"):
    from starlette.concurrency import run_in_threadpool
    throttle(request,"gemini",20)
    mime=request.headers.get("content-type","").split(";")[0].lower()
    if mime not in {"audio/wav","audio/mpeg","audio/mp3","audio/ogg","audio/flac","audio/aac","audio/aiff"}:
        raise HTTPException(415,"Use WAV, MP3, OGG, FLAC, AAC or AIFF")
    data=bytearray()
    async for chunk in request.stream():
        if len(chunk)+len(data)>3*1024*1024:
            raise HTTPException(413,"Audio limit is 3 MB")
        data.extend(chunk)
    if len(data)<45:
        raise HTTPException(422,"Empty audio")
    return await run_in_threadpool(agent.ask,audio=base64.b64encode(data).decode(),mime=mime,preferred=preferred)

class Change(BaseModel):
    platform:int|None=Field(default=None,ge=1,le=16)
    status:str|None=Field(default=None,pattern="^(available|delayed|cancelled|unavailable)$")
    station_arrival_time:str|None=None
    departure_time:str|None=None
    arrival_time:str|None=None
    arrival_day_offset:int|None=Field(default=None,ge=0,le=1)


@app.put("/api/admin/{number}")
def update(number:str,body:Change,request:Request,authorization:str=Header(default="")):
    throttle(request,"admin",30)
    if not ADMIN or not secrets.compare_digest(authorization.encode(),("Bearer "+ADMIN).encode()):
        raise HTTPException(403,"Set ADMIN_TOKEN in .env and enter that same token.")
    try:
        changes=body.model_dump(exclude_none=True)
        if not changes:
            raise ValueError("Choose a field to update.")
        if "platform" in changes:
            changes["platform_number"]=changes.pop("platform")
        sync.edit(bus_id(number),changes)
        result=get_bus_details(number)
    except OSError:
        raise HTTPException(409,"Close the CSV in Excel and retry. The server needs a writable folder.")
    except LookupError as e:
        raise HTTPException(404,str(e))
    except ValueError as e:
        raise HTTPException(409,str(e))
    return result

@app.get("/api/events")
async def events():
    async def stream():
        last=None
        ticks=0
        while True:
            if last!=sync.revision:
                last=sync.revision
                yield f"data: {last}\n\n"
            elif ticks%15==0:
                yield ": keepalive\n\n"
            ticks+=1
            await asyncio.sleep(1)
    return StreamingResponse(stream(),media_type="text/event-stream",
        headers={"Cache-Control":"no-cache","X-Accel-Buffering":"no"})


@app.get("/api/places")
def points():
    return {"stations":travel.STATIONS,"landmarks":travel.LANDMARKS,"aliases":travel.ALIASES}

class SpeechBody(BaseModel):
    text:str=Field(min_length=1,max_length=1200)
    locale:Literal["te-IN","hi-IN","en-IN"]

@app.post("/api/speech")
def speech_audio(body:SpeechBody,request:Request):
    throttle(request,"speech",12)
    try:
        output=speech.synthesize(body.text,body.locale)
    except httpx.HTTPStatusError as exc:
        raise HTTPException(503,f"Cloud speech provider returned {exc.response.status_code}. Check model access and quota.") from None
    except (httpx.HTTPError,KeyError,StopIteration,ValueError,TypeError,AttributeError):
        raise HTTPException(503,"Cloud voice unavailable. Check the configured key or install a matching voice.") from None
    return Response(output,media_type="audio/wav" if output[:4]==b"RIFF" else "audio/mpeg",
                    headers={"Cache-Control":"private, no-store"})
