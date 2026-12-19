# BusMitra acceptance checklist

Run from the extracted busmitra directory. Use the supplied synthetic CSV, keep a backup and run only one server. Start with an empty browser profile or close old app tabs after upgrading. Mark a box after observing the expected result.

## Automated local checks

- [ ] Run `python verify.py`. The runner uses a temporary copy and mock provider responses. An intentional invalid CSV warning should appear, followed by a successful recovery.
- [ ] If Node.js 20+ is installed, run `python verify_frontend.py` to exercise browser logic with simulated controls, voice availability, alerts and a clock. Neither offline check requires an API key.
- [ ] Run `python check_gemini.py` and `python check_voice.py` with your own key to make real requests. Open the generated Telugu audio. Confirm that the voice clearly says the Warangal bus leaves from platform four. These calls use provider quota.

## 1. Language and speech

- [ ] Start in English. Type నాకు వరంగల్ వెళ్లాలి. Confirm the result, voice and queue advice are Telugu. Click వినండి if needed. Test मुझे वारंगल जाना है for Hindi and Which bus goes to Warangal? for English.
- [ ] Allow microphone access. Speak each full sentence and stop recording. Confirm that the recognized words and result language match. Upload a short recording of the same Telugu sentence.
- [ ] On a device with no te-IN voice, open the Network panel, request Telugu and press Listen. Check that POST /api/speech requests te-IN and returns playable audio. If the cloud provider fails, text should remain visible with a retry message. No English default voice should start.
- [ ] Try a bus number alone, then manually change the language. Check that the same result is readable and spoken in that language.

## 2. Nearby station

- [ ] Type and say Gandhi Hospital. Expect Musheerabad, approximately 0.66 km straight-line distance in this demo. The MGBS fare estimate is a different distance. Check that the two nearby alternatives are sorted by distance.
- [ ] Try Musharraf, Gandhi Hospitl, గాంధీ ఆసుపత్రి and गांधी अस्पताल. Confirm Musheerabad. Type a made-up word and verify clickable similar place suggestions.
- [ ] If GOOGLE_MAPS_API_KEY is configured, try an extra Hyderabad landmark near a listed station. Verify the returned place before relying on a fuzzy match. External geocoding requires network and API access.

## 3. Logo

- [ ] Toggle the moon button, light theme and high contrast at desktop and mobile widths. The bus symbol and BusMitra wordmark stay visible. Reload and check that the choice persists.

## 4. Listen control

- [ ] Open an active, cancelled and landmark result. Keep the pointer away. Listen text and icon must remain visible in each theme. Tab to it, press Enter, then stop audio.

## 5. CSV and staff changes

- [ ] Select BM-001. In the server CSV, change BM-003 using the two sample rows in README.md. Save. Check the old and new platform, departure and arrival in the alert and Schedule changes history, even though another bus is selected.
- [ ] Select BM-003. Use /admin to change departure to 05:11. Reload both pages, restart the server and confirm 05:11 in the CSV and app. Check that a different browser tab also updates.
- [ ] Set status to cancelled. Verify an alternative is offered. Restore available. Enter 05:99 in the CSV and verify the last valid timetable remains, with an error. Restore the original row.
- [ ] Recheck with the app offline, then reconnect. Confirm that it labels stale data and retrieves the current timetable when online.

## 6. Cost

- [ ] Check bus and auto estimates on board rows, selected routes, alternatives and local place cards. For BM-003 the demo rate for 150 km is ₹207 by bus and ₹2,406 by auto before the night adjustment.
- [ ] Change only the destination of BM-003 to Bhongir, save, then restore. Verify distance and both fares change. The local check also compares 20:00 and 22:00 prices. Within a single rate period, changing the time can leave the same amount.

## 7. Queue-Free Time Advisor

- [ ] Search Warangal. Compare the suggested departure with the timetable. It must be active and show a crowd band, estimated queue minutes and IST time. Click Listen in each language. For Gandhi Hospital the recommendation is a station visit time, not an invented service.
- [ ] Set a reminder. Allow notifications. Keep the tab running and verify one alert five minutes before the suggestion. When permission is denied, expect the in-app alert. Reload before it fires and confirm it is still armed.
- [ ] Change the suggested service time while a reminder is active. Verify it moves. Cancel the service and verify the old reminder is withdrawn. Confirm that pressing Cancel reminder also clears it.

The demo has no background push server. Closing or suspending the tab can prevent timely delivery. Predictions use simulated demand patterns, not observed queues.

