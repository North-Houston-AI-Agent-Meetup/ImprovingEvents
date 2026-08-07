# Improving Events

A public Houston community-events calendar built from Danyal Mahmud's monthly LinkedIn roundup of meetups hosted at Improving Houston.

**Live site:** https://houston-meetup-roundup.charles07v.chatgpt.site

## What's included

- A responsive public event calendar with search and verification filters.
- Structured event records with dates, times, venues, registration links, and confidence labels.
- A repeatable extraction and validation script for LinkedIn roundup text.
- Attribution to the source roundup and appreciation for Improving Houston as the community venue.

## Repository layout

```text
app/                 Website UI
public/              Website assets
agent/src/           Event extraction and validation code
agent/data/          Source, normalized events, link map, and validation report
scripts/             Build and deployment validation helpers
docs/SITES.md        Hosting-specific development notes
```

## Run the website

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

## Rebuild and validate the event data

```bash
cd agent
npm run build:data
npm test
```

Generated records are written to `agent/data/events.json`, with validation details in `agent/data/validation-report.json`.

## Verification policy

- `verified`: an event-specific registration page confirms the date and time.
- `partially_verified`: the organizer or destination exists, but an event-specific page was unavailable.
- `needs_review`: registration is missing, inaccessible, or conflicts with the roundup.

Canonical event pages take precedence over the LinkedIn roundup when they are available. Visitors should always confirm details with the event organizer before attending.

## Planned automation

The next milestone is a scheduled detector that checks for Danyal's newest monthly roundup, ignores posts already processed, extracts and verifies the events, and requests approval before publishing the next calendar.

No API tokens or LinkedIn credentials are stored in this repository.
