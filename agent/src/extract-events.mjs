import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(projectRoot, 'data');

const sourcePost = JSON.parse(fs.readFileSync(path.join(dataDir, 'source-post.json'), 'utf8'));
const linkMap = JSON.parse(fs.readFileSync(path.join(dataDir, 'link-map.json'), 'utf8'));
const verification = JSON.parse(fs.readFileSync(path.join(dataDir, 'verification.json'), 'utf8'));

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const eventLinePattern = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+(\d{1,2})\/(\d{1,2})\s+at\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm))\s+-\s+(.+)$/iu;

function parseTime(value) {
  const match = value.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/);
  if (!match) throw new Error(`Unsupported time: ${value}`);
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? '0');
  if (match[3] === 'am' && hour === 12) hour = 0;
  if (match[3] === 'pm' && hour !== 12) hour += 12;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function localTimestamp(date, time) {
  return `${date}T${time}:00-05:00`;
}

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function parseEvents() {
  const year = new Date(sourcePost.posted_at).getUTCFullYear();
  const lines = sourcePost.post_text.split(/\n+/).map(line => line.trim()).filter(Boolean);
  const events = [];

  for (const line of lines) {
    const match = line.match(eventLinePattern);
    if (!match) continue;

    const [, statedWeekday, monthText, dayText, rawTime, rawRemainder] = match;
    const urlMatch = rawRemainder.match(/\s+(https?:\/\/\S+)$/);
    const sourceRegistrationUrl = urlMatch?.[1] ?? null;
    const sourceTitle = (urlMatch ? rawRemainder.slice(0, urlMatch.index) : rawRemainder).replace(/:\s*$/, '').trim();
    const month = Number(monthText);
    const day = Number(dayText);
    const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const startTime = parseTime(rawTime);
    const verified = verification[sourceTitle] ?? {
      status: 'needs_review',
      warnings: ['No verification record exists for this event.']
    };
    const destination = sourceRegistrationUrl ? (linkMap[sourceRegistrationUrl] ?? sourceRegistrationUrl) : null;
    const venue = verified.venue_override ?? sourcePost.default_venue;

    events.push({
      id: `${date}-${slugify(sourceTitle)}`,
      source_title: sourceTitle,
      title: verified.verified_title ?? sourceTitle,
      date,
      stated_weekday: statedWeekday,
      start_time: startTime,
      end_time: verified.end_time ?? null,
      start_at: localTimestamp(date, startTime),
      end_at: verified.end_time ? localTimestamp(date, verified.end_time) : null,
      timezone: sourcePost.default_timezone,
      format: 'in_person',
      venue,
      source_registration_url: sourceRegistrationUrl,
      registration_url: destination,
      source_post_url: sourcePost.source_post_url,
      verification_status: verified.status,
      verification_source: verified.verification_source ?? null,
      price_note: verified.price_note ?? null,
      warnings: verified.warnings ?? []
    });
  }

  return events.sort((a, b) => a.start_at.localeCompare(b.start_at) || a.title.localeCompare(b.title));
}

function validate(events) {
  const errors = [];
  const warnings = [];
  const seenIds = new Set();

  for (const event of events) {
    const date = new Date(`${event.date}T12:00:00Z`);
    const actualWeekday = weekdays[date.getUTCDay()];
    if (actualWeekday !== event.stated_weekday) {
      errors.push(`${event.id}: stated ${event.stated_weekday}, calendar says ${actualWeekday}`);
    }
    if (seenIds.has(event.id)) errors.push(`${event.id}: duplicate event id`);
    seenIds.add(event.id);
    if (!event.registration_url) warnings.push(`${event.id}: missing registration URL`);
    for (const warning of event.warnings) warnings.push(`${event.id}: ${warning}`);
  }

  const statusCounts = events.reduce((counts, event) => {
    counts[event.verification_status] = (counts[event.verification_status] ?? 0) + 1;
    return counts;
  }, {});

  return {
    generated_at: new Date().toISOString(),
    source_post_url: sourcePost.source_post_url,
    event_count: events.length,
    status_counts: statusCounts,
    errors,
    warnings,
    valid: errors.length === 0
  };
}

const events = parseEvents();
const report = validate(events);

if (!process.argv.includes('--check')) {
  fs.writeFileSync(path.join(dataDir, 'events.json'), `${JSON.stringify(events, null, 2)}\n`);
  fs.writeFileSync(path.join(dataDir, 'validation-report.json'), `${JSON.stringify(report, null, 2)}\n`);
}

console.log(JSON.stringify(report, null, 2));
if (!report.valid || events.length !== 18) process.exitCode = 1;
