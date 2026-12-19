"""Optional paid/quota-using live Telugu cloud speech check."""
from pathlib import Path
import httpx
from app.speech import synthesize

try:
    content=synthesize("వరంగల్ వెళ్లే బస్సు నాలుగో ప్లాట్‌ఫారం నుండి బయలుదేరుతుంది.", "te-IN")
except httpx.HTTPStatusError as e:
    raise SystemExit(f"Google returned HTTP {e.response.status_code}. Check TTS model access, key and quota.") from None
except (httpx.HTTPError, ValueError, TypeError, KeyError, StopIteration, AttributeError):
    raise SystemExit("Could not generate speech. Check .env, the model and your connection.") from None
path=Path("telugu-demo.wav" if content.startswith(b"RIFF") else "telugu-demo.mp3")
path.write_bytes(content)
print(f"Play {path} to check Telugu pronunciation. This uses an illustrative phrase.")

