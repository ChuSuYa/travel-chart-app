# 途划 Atlas · TravelChart Atlas

Atlas is the redesigned, no-account H5 trial. It keeps the existing demo planner and sample destinations, while giving discovery, planning and the itinerary library a new bilingual interface. Neither the production UniApp entry nor the legacy H5 trial build is replaced in source.

## Build and try

```sh
npm run build:atlas
python -m http.server 4173 --directory dist/atlas
```

Open http://localhost:4173. The demo uses static sample data for Qingdao, Hangzhou and Chengdu. It does not use live prices, opening hours, traffic, bookings, or real accounts. It stores itineraries locally and does not send them to a service. Use the same browser and origin to retain access to saved data. The supported H5 trial is separate from native app and production API verification.

## What changed for a traveler

- Search by city or place in either language. Select a result to make it the first stop, then adjust the city, dates, group size and pace.
- Preview a day-by-day itinerary, save it locally, reopen, duplicate, edit or delete it. Regenerating a saved plan updates it; duplicate first if you want to keep the original.
- Manage the interface language separately from the itinerary. Download a JSON backup of saved demo trips or preview a restore; duplicates are skipped and conflicting versions are added as copies rather than overwriting the original. Backups contain dates and destinations and are not encrypted.
- Use the navigation from a narrow phone screen or a keyboard. Subtle route and state transitions respect the system's reduced-motion preference.

Run `node --test` for fixture, calendar, language, and backup regressions. Recheck the end-to-end guest flow in a browser at both a narrow and a wide viewport before publishing. Authenticated accounts, live API adapters, third-party travel data and native builds are outside this guest-trial release.
