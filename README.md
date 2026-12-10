# Qurm Watch

**Live prototype:** https://qurm-watch.vercel.app (tap "Load demo data" to try it with clearly labelled demo content) · **Check-in 2 plan:** [docs/check-in-2-plan.md](docs/check-in-2-plan.md)

**Report it, find it again, prove it is gone.** A mobile web app that helps clean-up crews find the exact piece of litter or abandoned fishing gear that someone reported in the Al Mirfa mangroves, and prove it was removed with a before/after photo pair taken from the same viewpoint.

Tatweer Hackathon Edition 2 · Environment track · Al Dhafra, Abu Dhabi · Team CyberSound

---

## The problem

Litter and abandoned fishing gear (nets, *gargoor* traps, line) get caught in the roots of the grey mangrove (*qurm*) at Al Mirfa lagoon.

- A 2018 clean-up at Mirfa port removed about **4.7 tonnes** of waste, **3.4 tonnes of it fishing nets** ([Gulf News, 2019](https://gulfnews.com/uae/environment/4700kg-of-marine-litter-removed-in-abu-dhabi-1.61198468)).
- Abu Dhabi has an important dugong population: **more than 3,500** were counted in the 2024 survey, and about **60% of recorded dugong deaths from 2015 to 2022 were drowning**, mostly linked to fishing nets ([CMS / EAD, 2023](https://www.cms.int/sites/default/files/document/ag-dugong-workshop_2023-UAE.pdf)).

Reporting debris is easy. Acting on a report is hard: among thousands of similar-looking mangrove roots, a photo and a GPS pin (phone GPS can be off by several metres or more) is frequently not enough for a crew to find the same item later, and there is rarely any proof that it was actually removed.

## Users

- **Reporters** — residents, fishermen, students, visitors who spot debris.
- **Caretakers** — the person or organisation that triages reports and assigns crews.
- **Clean-up crews** — the volunteers or staff who go out, find the item and remove it.

## Features

| Feature | Status |
|---|---|
| Report: close-up photo + wide landmark photo (camera or upload, downscaled to max 1280 px JPEG) | Built |
| "Mark the debris": draw one or more boxes on the close-up photo by hand | Built |
| GPS location with accuracy in metres; manual pin drop on the map as fallback | Built |
| Compass heading via DeviceOrientation (iOS permission + `webkitCompassHeading`; "not available" fallback) | Built |
| Debris type + size, optional note | Built |
| Automatic priority score (fishing gear high, plastic medium, other low; larger size raises it) | Built |
| Map of all reports (OpenStreetMap / Leaflet), coloured by status, sized by priority, popups with thumbnail | Built |
| Caretaker dashboard: sorted by priority then age, status filters, assign crew, change status, live counts | Built |
| **Find mode**: live distance and bearing (GPS `watchPosition`), arrow relative to phone heading when a compass is available | Built |
| **Line up the shot**: live rear camera with the original photo overlaid (adjustable opacity) to match the viewpoint | Built |
| Close-out: "after" photo (captured from the line-up camera or a file), items removed, estimated kg, mark cleared | Built |
| Before/after side-by-side and slider comparison with timestamps | Built |
| CSV export (no image data) | Built |
| Demo data (clearly labelled DEMO, generated placeholder images) and "Clear all data" | Built |
| Shared online database / multi-user sync | Planned |
| AI-assisted debris detection and marking | Planned (marking is manual today) |
| Offline mode (service worker, queued uploads) | Planned |
| Drone imagery | Later |

All data in this prototype is stored **on the device** (IndexedDB). Nothing is uploaded.

## What exists, and how we differ

- **Sahim (Environment Agency – Abu Dhabi)** — public reporting of environmental issues.
- **Clean Swell (Ocean Conservancy)** — logs litter items collected during clean-ups, feeding global data.
- **EAD Mangrove Observatory** — tracks mangrove extent and restoration, not litter.

These tools record *that* there is litter or *what* was collected. Qurm Watch focuses on the step in between: helping a crew **find the exact reported item again** (distance, bearing, reporter's compass heading, landmark photo, and a camera overlay to match the original viewpoint) and **prove removal** with a before/after pair from the same spot. Fishing gear is prioritised because of the entanglement risk to turtles and dugongs.

## Validation plan (planned — no results yet)

We plan a small field test at Al Mirfa with a clean-up crew:

1. Place or identify real debris items and report half of them with Qurm Watch and half as a plain photo + text/pin message.
2. A crew that did not make the reports tries to find each item.
3. Measure: **% of items found**, **minutes to locate** each item, and **items / kg removed**, with before/after photos as evidence.

We have not run this test yet, so we make no claims about results.

## Tech stack

- Vite + React (JavaScript), plain CSS, simple hash routing
- Leaflet with OpenStreetMap tiles
- idb-keyval (IndexedDB) for reports and photos
- Browser APIs: Geolocation (`getCurrentPosition`, `watchPosition`), DeviceOrientation, `getUserMedia`, Canvas
- No backend in this version

## Run locally

```bash
npm install
npm run dev        # development server
npm run build      # production build into dist/
npm run preview    # serve the build on http://localhost:4173
```

`base: './'` is set in `vite.config.js`, so `dist/` works from any static host or sub-path. Camera, GPS and compass need **HTTPS** (or `localhost`) on a real phone.

Tip: open the Dashboard and tap **Load demo data** to see the map, Find mode and before/after view with placeholder reports.

## Roadmap

1. Shared backend (e.g. Supabase or Azure: database + blob storage) so reports reach caretakers and crews on other devices.
2. AI debris detection with a vision model to suggest boxes on the close-up photo (reporter confirms).
3. Offline mode for field use in areas with weak signal.
4. Later: drone imagery to spot large items such as ghost nets.

## AI tools used

We used **Claude** (Anthropic) to help write and review code and documentation. The team reviewed and tested the output.

## Team

**Team CyberSound** — Tatweer Hackathon Edition 2.

## License

MIT — see [LICENSE](LICENSE).
