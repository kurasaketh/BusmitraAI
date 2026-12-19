# BusMitra AI

A multilingual hackathon demo for MGBS Hyderabad. The 191 daily services to 20 destinations are fictional. All times are Indian Standard Time. This project has no official transit feed.

## Windows and VS Code

1. Extract the ZIP. Open the busmitra folder containing requirements.txt in VS Code. Install Python 3.11 or 3.12 if needed. Use Terminal → New Terminal (PowerShell).
2. Run the following in that folder. If your existing Python environment is active, skip the first line and use python instead of .\.venv\Scripts\python.exe throughout.

~~~powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_env.py
~~~

3. Open the new .env file beside requirements.txt. Get a key at https://aistudio.google.com/apikey using your own Google account. Paste the key after GEMINI_API_KEY= on one line, save with Ctrl+S and keep the other settings. Use the real value without angle brackets. The setup script creates a private ADMIN_TOKEN for staff. If you manually copied .env.example, fill in a long random staff token yourself. Never share .env or commit it to Git. Do not put keys in web/ or send them in chat.
4. Check the key, then start the app. The check makes one live request against your Gemini quota. You can skip it for the offline timetable demo.

~~~powershell
.\.venv\Scripts\python.exe check_gemini.py
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
~~~

5. In Chrome or Edge visit http://127.0.0.1:8000/ and keep the terminal running. Press Ctrl+C to stop. Restart after editing .env. To launch again, run the last command. Alternatively run run.bat to create the environment, install dependencies and start the server. If run.bat created a blank key, add the key and restart. If py is unavailable try python. These commands do not need a PowerShell execution policy change.

## Language and API configuration

An existing .env can be copied from the previous release. If you create a new one, run setup_env.py once. Keep the generated ADMIN_TOKEN. Save these settings next to requirements.txt, then restart Uvicorn.

~~~text
GEMINI_API_KEY=YOUR_PRIVATE_KEY
GEMINI_MODEL=gemini-3.1-flash-lite
GEMINI_TTS_MODEL=gemini-3.8-flash-lite-tts
GEMINI_TTS_KEY=
GOOGLE_MAPS_API_KEY=
~~~

Leave GEMINI_TTS_KEY blank to reuse GEMINI_API_KEY. You need speech-model access and quota for Google fallback. Run python check_voice.py to save a Telugu audio sample. The optional Google Maps key needs the Geocoding API enabled. Only extra places require an external geocoder. The bundled station lookup and simulated fares work without it. API use may be billed. Never post real credentials.

Language is inferred from Telugu or Devanagari script, common transliterated phrases and Gemini language output. Use a full sentence for a clearer signal. For a number alone or ambiguous words the language selector can correct the output. With no Gemini key the browser may offer speech recognition limited to its selected locale. The microphone, uploaded audio and submitted requests may be sent to Google. The cloud speech service receives the reply text when an exact local voice is missing or fails. External geocoding sends an extracted place or unmatched query to Google when configured.

## Nearby search, price and queue assumptions

The app serves one intercity terminal and 20 daily destinations. app/travel.py contains approximate demo points for 13 Hyderabad station areas and six landmarks. Gandhi Hospital uses the hospital area as a local lookup point, about 0.66 km from the Musheerabad point. That is the nearest station in this limited catalogue. Other public stops may be closer. The number uses Haversine with earth radius 6,371 km. Name suggestions use spelling similarity when the coordinates are unknown. For extra places Google Geocoding uses an India restriction, a Hyderabad address suffix and a Hyderabad bounding box. Unresolved, partial and out-of-area results fall back to suggestions.

Costs start at MGBS. Intercity distances are illustrative km by destination. City estimates use 1.25 times the straight-line distance from MGBS to the place. At zero distance the fare is zero. The bus estimate up to 5/10/20 km is ₹10/₹15/₹25, then ₹1.40 per km above 20. Auto is ₹30 for the first 1.5 km plus ₹16 per extra km. Both add 20% from 22:00 through 04:59 IST and round up to whole rupees. Long auto rides are hypothetical comparisons. Estimates recalculate on a schedule refresh. Departure time changes within one tariff band need not change the price.

The Queue-Free Time Advisor uses a transparent rule, with no historical training or live crowd feed. Per station it adds a base number of minutes, hourly demand (12 minutes at 08–10 and 17–19, 4 during other hours from 06–21, otherwise 0), and at MGBS up to five minutes based on active departures in that hour. Low is under 10 minutes, moderate is 10–17, high is 18 or more. It picks the shortest expected queue, then earliest departure, within three hours of the first eligible departure to the requested destination. It allows at least six minutes of lead time. For a city location, it compares 15-minute visit slots over three hours. When the recommendation differs from the next bus, check the bus ID before boarding.

One reminder per browser is saved locally and checked every five seconds. Keep an app tab open on localhost or HTTPS. Give notification permission for a system alert. The app also displays an in-page reminder. Tab suspension, a closed browser, device sleep and missing permissions can interrupt delivery. A live schedule change moves the reminder for the same service or withdraws it on cancellation. To repeat an upgrade demo with the latest frontend, close old tabs and reload once. If necessary, clear site data for the test origin, which resets saved preferences and reminders.

See TEST-CHECKLIST.md for all seven features. The automated checks use simulated provider calls. Real devices and a valid key are required to verify speech quality.

Reference documentation
- https://ai.google.dev/gemini-api/docs/speech-generation
- https://developers.google.com/maps/documentation/geocoding/requests-geocoding
- https://mapcarta.com/N2212520219 (Gandhi Hospital area reference, OpenStreetMap contributors). Demo station areas are approximate, not a complete transit feed.

## Live CSV updates

Keep the server running and open the traveller page. Search for BM-003. Select Read results aloud to hear updates on a supported device. Open busmitra_synthetic_bus_schedule.csv in the same folder as requirements.txt on the computer running the server. Save the file as UTF-8 comma-separated CSV. Do not edit the zipped copy or an older download. A hosted deployment needs the changes on its server.

For a reproducible demonstration, start with this original line.

~~~csv
BM-003,"MGBS, Hyderabad",Warangal,1,04:55,05:05,08:15,0,daily,simulated,available
~~~

Replace that line with the following one and save. The later scheduled departure and changed platform appear in the open traveller tab.

~~~csv
BM-003,"MGBS, Hyderabad",Warangal,2,04:55,05:10,08:20,0,daily,simulated,delayed
~~~

Then replace delayed with cancelled or unavailable in the same row and save. The selected ticket displays its status and available alternatives to the same destination. Restore the original line to undo the demo. These changes affect the repeating daily schedule until you edit it again. Every time field is independent. Adjust both departure_time and arrival_time when appropriate. The delayed status does not add any minutes by itself.

- Keep bus_number fixed. The status options are available, delayed, cancelled and unavailable. Use HH:MM in IST. station_arrival_time must precede departure_time. Use arrival_day_offset 1 for arrival after midnight, 0 otherwise.
- Keep platforms in 1–16 and leave five minutes between buses at a platform. Keep destinations within the 20 supported places. Use the status field to suspend a bus while keeping its service ID searchable.
- The server checks for stable file changes every half second. The traveller page receives a server-sent event after import. Allow a few seconds. The departure board refreshes for all changes. Changes for every bus are recorded in Schedule changes. The selected service appears first. Your browser keeps up to 250 observed changes. Alerts are in-app only while connected. Browser sound permissions and installed voices affect playback.
- Errors leave the last good SQLite timetable active. Look at /health, the server terminal or reload /admin for the error. Fix the CSV and save again. If the very first import fails, fix the file before starting again.
- The staff page also writes to this CSV. Avoid editing with two programs simultaneously. An open Excel workbook can prevent staff updates. On a remote server keep both the CSV and database in writable persistent storage.
- This release replaces the older SQLite-only staff changes. Back up existing CSV, database and .env before upgrading. Copy your private .env into the new folder. Reapply any old SQLite-only edits to the new CSV. If you see the old page, close other tabs and refresh after the service worker updates.

## Demo

- Type "Which bus goes to Warangal?" and press Find a bus. The Gemini label on a completed search indicates a successful model response. Gemini configured means only that a key was found. Destination shortcuts and bus cards use local searches to save quota.
- Choose English, తెలుగు or हिन्दी for the interface and spoken output. Try "నాకు యాదగిరిగుట్ట వెళ్లాలి" or "मुझे वारंगल जाना है". Try "the famous temple near Bhongir" and confirm the suggested destination. The project searches direct destinations and service IDs. It has no transfer planning or navigation inside the station.
- Select Speak and allow microphone access. Say a place clearly, then select Stop & search. Recording ends automatically after 15 seconds. Gemini detects spoken language. Playback uses a matching Indian locale or Google cloud speech. Use Listen if autoplay is blocked. A+ enlarges text and the half-circle button increases contrast.
- Upload audio accepts a short WAV, MP3, FLAC, OGG, AAC or AIFF file up to 3 MiB. Recordings are processed in memory. Gemini receives submitted free text and audio when configured. Without a key, supported browsers may use their own online speech recognition service. Manual search and the departure board work without a key. A valid key and network are required for file uploads.
- Search for BM-003. Open http://127.0.0.1:8000/admin in a second tab. Enter the ADMIN_TOKEN from .env, select BM-003, and choose a different available platform between 1 and 16. A conflict identifies both affected services. The traveller tab receives the change via server-sent events. Turn on Read results aloud to hear it. The staff page updates the CSV and SQLite together. Restore the original CSV to reset the demo.
- Open the app once online and allow it to finish loading. A service worker caches the page on localhost or HTTPS. Local storage saves the timetable. When offline, search by a known place or ID. Check the last saved timestamp. Platform changes and Gemini require a connection. Browser storage must be enabled.

## Project map

- app/database.py and app/sync.py import the CSV at startup and watch it while the server runs. SQLite is included in Python.
- app/agent.py reads .env using python-dotenv and passes the key to Google's generateContent REST endpoint via the x-goog-api-key header. It asks Gemini to choose a read-only Python function. It validates explicit IDs, asks for confirmation on inferred names and falls back to local aliases on errors. Platform and timing values come from SQLite.
- app/bus_tools.py orders departures, marks next-day service and attaches costs. app/sync.py checks the five-minute platform buffer.
- app/main.py serves the frontend, API, event stream and token-protected updates. Visit /docs for API examples or /health for configuration status. One server worker is required for the in-memory change notification channel and rate limits.
- web/app.js formats the timetable in three languages. web/voice.js captures mono WAV and handles schedule updates. web/sw.js stores static resources. Bump the cache version after editing static assets.

## Troubleshooting and hosting

If a key isn't picked up, confirm the file is exactly .env in the extracted project root. An existing process environment variable takes precedence. Restart the server. For a quota error check Google AI Studio usage. For model errors choose an available model supporting generateContent, audio and function calling. The default is gemini-3.1-flash-lite.

Use localhost on the laptop or HTTPS on a hosted domain for microphone access. A phone cannot open a laptop server using the phone's own localhost. If hosting, install requirements.txt, set GEMINI_API_KEY, GEMINI_MODEL and ADMIN_TOKEN in the host environment, and use python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT with one worker. Use persistent writable storage to retain platform changes and disable proxy buffering for /api/events. For a public rollout add proper staff accounts, managed rate limits and an authorised station data feed. This package is designed for a local demo.

