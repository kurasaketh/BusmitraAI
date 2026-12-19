"""Create a private .env once without overwriting an existing file."""
from pathlib import Path
import secrets

root = Path(__file__).resolve().parent
env = root / ".env"
if env.exists():
    print("Existing .env kept. Open it in VS Code to edit your key.")
else:
    template = (root / ".env.example").read_text(encoding="utf-8")
    with env.open("x", encoding="utf-8") as f:
        f.write(template.replace("ADMIN_TOKEN=", "ADMIN_TOKEN=" + secrets.token_urlsafe(24)))
    print("Created .env beside requirements.txt. Add your Gemini key after GEMINI_API_KEY= and save.")

