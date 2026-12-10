# Check-in 2 plan (submitted text)

Qurm Watch: report it, find it again, prove it is gone (Al Mirfa, Al Dhafra)

Problem: litter and lost fishing gear get caught in mangrove roots at Al Mirfa. A 2018 clean-up at Mirfa port removed about 4.7 t of waste, 3.4 t of it fishing nets. Apps such as Sahim and Clean Swell log litter, but a report like "near the water channel" is hard for a crew to find again, and nobody confirms the item was removed.

What we will build (web app, works on any phone, no install):
1. Report: photo, GPS, compass heading, a wide landmark photo and a debris type (net/trap/line, plastic, other).
2. AI assist: a vision model marks visible debris in the photo; the reporter confirms or corrects it.
3. Caretaker queue: reports ranked by harm (fishing gear first, as it entangles turtles and dugongs) and assigned to a crew.
4. Find mode: distance and direction to the pin, plus the original photo shown faintly over the live camera so the crew can line up the exact spot.
5. Close-out: an after photo from the same viewpoint; the before/after pair is stored and the report is marked cleared.
6. CSV export for the municipality or EAD.
Later: drone photos for areas not visible from shore.

Steps:
10 Dec: repos, data model, report form and map deployed.
11-13 Dec: AI marking, find mode, close-out; first field test at Al Mirfa.
15 Dec: tested with at least 2 real users (a reporter and a crew member) on real items.
16-19 Dec: fixes, measurements, demo video, deck, partner proof.

How we will prove it: a crew looks for real items using app reports and using plain text-plus-photo reports. We compare the share of items found, minutes to find each one, and items and kg removed with before/after photos.

Target partners: Al Dhafra Region Municipality (mangrove planting at Al Mirfa) and Al Mirfa Port.

Stack: React web app, Leaflet with OpenStreetMap, FastAPI, PostgreSQL with PostGIS, Azure storage, a vision model API.
