# Check-in 2 plan (submitted text)

Qurm Watch: report it, find it again, prove it is gone (Al Mirfa, Al Dhafra)

Problem: litter and lost fishing gear get caught in mangrove roots at Al Mirfa. A 2018 clean-up at Mirfa port removed about 4.7 t of waste, 3.4 t of it fishing nets. Apps such as Sahim and Clean Swell log litter, but a report like "near the water channel" is hard for a crew to find again, and nobody confirms the item was removed.

Built so far (first piece of work, deployed web app):
1. Report: close-up photo with the debris marked by hand, wide landmark photo, GPS with accuracy, compass heading, debris type and size.
2. Priority: fishing nets, traps and line ranked first, as they entangle turtles and dugongs.
3. Map of reports by status, and a caretaker dashboard to assign crews and export CSV.
4. Find mode: live distance and direction to the pin, plus the original photo shown faintly over the live camera to line up the exact spot.
5. Close-out: after photo from the same viewpoint, items and kg removed, before/after comparison.

Next steps:
11-13 Dec: shared online database so reporters and crews use the same reports; AI suggestion of debris boxes with a vision model; first field test at Al Mirfa.
15 Dec: tested with at least 2 real users (a reporter and a crew member) on real items.
16-19 Dec: fixes, measurements, demo video, deck, partner proof. Drones stay future work.

How we will prove it: a crew looks for real items using app reports and using plain text-plus-photo reports. We compare the share of items found, minutes to find each one, and items and kg removed with before/after photos.

Target partners: Al Dhafra Region Municipality (mangrove planting at Al Mirfa) and Al Mirfa Port.

Stack: React, Vite, Leaflet/OpenStreetMap, hosted on Vercel; data on the device for now, shared PostgreSQL database next.
