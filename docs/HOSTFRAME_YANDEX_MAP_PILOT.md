# Hostframe map provider pilot — 29 Dec 2026
Base HEAD: 37a433a26592aac28f16d90a2edcc5b1a6c08a66. Feature branch only. Do not deploy before real-browser acceptance and owner confirmation.

## Change
- Native Yandex JS API 2.1 using existing public coordinates. No new geocoder, panoramas, directions or paid services. The client key is domain restricted to hostframe.ru.
- OSM remains an immediately usable fallback when the new provider is unavailable. The adapter exposes the existing camera, fitBounds and layer operations on unchanged catalog/search controls.
- Same house marker design and click handler. Search/filter layers, carousel pan, recenter and marker highlight remain. Yandex map extent ends above the fixed cards to keep native attribution unobscured. Existing location control uses the browser consent mechanism, and the same marker/circle on either provider.
- The previous Nominatim fallback is unnecessary for the nine pre-existing rows and is removed to avoid online geocoding in this pilot. Existing fixed coordinates are preserved. No booking/chat/DB/DNS changes.
- No JavaScript API key request is made when the configuration key is empty. Source layout contains no server secrets.

## Tests
`node tests/hostframe-map-provider.test.cjs` — deterministic provider mock and fallback tests.
On isolated Chromium with Puppeteer installed: `node tests/hostframe-map-browser-pilot.cjs`. Intercepts only the candidate static files under their actual project origin; no production write, POST or new geocoding. Checks native tiles, pins, attribution, card click, search and filter marker counts, tab switch and blocked API fallback. Browser key restrictions must have propagated before this test.

- Desktop Yandex map: wheel zoom is armed by a mouse click or keyboard focus inside the map; leaving or blurring the map disarms it. Touch pan and pinch remain native. Existing OSM full-screen wheel interaction is preserved.
