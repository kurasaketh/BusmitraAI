"""Google Gemini TTS fallback. The key never leaves the server."""
import base64
from functools import lru_cache
import io
import os
import wave
import httpx
from . import agent

@lru_cache(maxsize=12)
def synthesize(text,lang):
    names={"te-IN":"Telugu","hi-IN":"Hindi","en-IN":"Indian English"}
    key=os.getenv("GEMINI_TTS_KEY") or agent.KEY
    if not key:raise ValueError("Missing key")
    payload={
      "model":os.getenv("GEMINI_TTS_MODEL") or "gemini-3.8-flash-lite-tts",
      "input":[{"type":"user_input","content":[{"type":"text","text":text,
        "annotations":[{"type":"speech_metadata","style":
        f"Read the text verbatim in {names[lang]} ({lang}), clearly and calmly. Read numbers and times in that language."}]}]}],
      "response_format":{"type":"audio"},
      "generation_config":{"speech_config":[{"voice":"Kore"}]}}
    r=httpx.post("https://generativelanguage.googleapis.com/v1beta/interactions",
        headers={"x-goog-api-key":key,"Api-Revision":"2026-05-20"},json=payload,timeout=30)
    r.raise_for_status()
    steps=r.json().get("steps",[])
    part=next(p for step in reversed(steps) if step["type"]=="model_output"
              for p in step["content"] if p["type"]=="audio")
    audio=base64.b64decode(part["data"])
    if not audio:raise ValueError("Empty audio")
    if audio[:4]==b"RIFF":return audio
    if "mpeg" in part.get("mime_type",""):return audio
    out=io.BytesIO()
    with wave.open(out,"wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(24000)
        wav.writeframes(audio)
    return out.getvalue()

