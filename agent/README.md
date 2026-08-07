# LinkedIn Events Agent Prototype

This prototype turns Danyal Mahmud's August 2026 LinkedIn roundup into structured event records.

## What it does

- Parses event names, dates, start times, and registration links from the post text.
- Infers the year from the post publication date and validates each weekday.
- Replaces LinkedIn short links with their resolved destinations.
- Adds independently verified titles, end times, venues, and warnings when available.
- Marks every event as `verified`, `partially_verified`, or `needs_review`.
- Generates `data/events.json` and `data/validation-report.json`.

## Run it

```bash
npm run build:data
npm test
```

## Current verification policy

- `verified`: An event-specific registration page confirms the date and time.
- `partially_verified`: The organizer or destination exists, but an event-specific page was not available.
- `needs_review`: The registration page is missing, inaccessible, or conflicts with the roundup.

The parser treats the roundup as a discovery source, not the final authority. Canonical event pages take precedence when they are available.

## Current limitations

- Automatic discovery requires an `APIFY_TOKEN` GitHub Actions secret. The scheduled detector opens a review issue but does not publish unverified events automatically.
- Several links point to organizer pages rather than event-specific pages.
- LinkedIn media URLs can expire and should not be used as permanent website assets.
- End times are left blank unless a canonical page confirms them.
