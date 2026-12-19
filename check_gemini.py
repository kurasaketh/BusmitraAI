"""Run a single Gemini tool call without printing the key."""
from app import agent
from app.database import initialize_database

if not agent.KEY:
    raise SystemExit("Add GEMINI_API_KEY to .env and save it before running this check.")
initialize_database()
result = agent.ask("Which bus goes to Warangal?")
if result["issue"]:
    help_text = {
        "request":"Check your key, model name and API access in Google AI Studio.",
        "key":"Check the key and its permissions in Google AI Studio.",
        "model":"Set GEMINI_MODEL in .env to a model with generateContent, audio and function calling.",
        "quota":"Your project is rate limited or out of quota. Check usage in AI Studio.",
        "network":"Check your connection and Gemini service availability, then retry."
    }
    raise SystemExit("Gemini check failed. " + help_text[result["issue"]])
if result["engine"]!="gemini" or not result["buses"]:
    raise SystemExit("No matching Gemini tool response. Check the model and retry.")
print("Gemini responded. SQLite result:",result["answer"])

