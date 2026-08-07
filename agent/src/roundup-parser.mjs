const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const eventLinePattern = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+(\d{1,2})\/(\d{1,2})\s+at\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm))\s+-\s+(.+)$/iu;

function parseTime(value) {
  const match = value.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? '0');
  if (hour > 12 || minute > 59) return null;
  if (match[3] === 'am' && hour === 12) hour = 0;
  if (match[3] === 'pm' && hour !== 12) hour += 12;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function inferYear(postedAt, eventMonth) {
  const posted = new Date(postedAt);
  const postedYear = posted.getUTCFullYear();
  const postedMonth = posted.getUTCMonth() + 1;
  if (postedMonth >= 11 && eventMonth <= 2) return postedYear + 1;
  if (postedMonth <= 2 && eventMonth >= 11) return postedYear - 1;
  return postedYear;
}

export function parseRoundupEvents(content, postedAt = new Date().toISOString()) {
  const lines = String(content ?? '').split(/\n+/).map(line => line.trim()).filter(Boolean);
  const events = [];

  for (const line of lines) {
    const match = line.match(eventLinePattern);
    if (!match) continue;

    const [, statedWeekday, monthText, dayText, rawTime, rawRemainder] = match;
    const urlMatch = rawRemainder.match(/\s+(https?:\/\/\S+)$/);
    const registrationUrl = urlMatch?.[1] ?? null;
    const title = (urlMatch ? rawRemainder.slice(0, urlMatch.index) : rawRemainder).replace(/:\s*$/, '').trim();
    const month = Number(monthText);
    const day = Number(dayText);
    const year = inferYear(postedAt, month);
    const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const startTime = parseTime(rawTime);
    const calendarDate = new Date(`${date}T12:00:00Z`);
    const actualWeekday = Number.isNaN(calendarDate.valueOf()) ? null : weekdays[calendarDate.getUTCDay()];

    events.push({
      stated_weekday: statedWeekday,
      date,
      start_time: startTime,
      title,
      registration_url: registrationUrl,
      warning: actualWeekday && actualWeekday !== statedWeekday
        ? `Post says ${statedWeekday}; calendar says ${actualWeekday}.`
        : null
    });
  }

  return events;
}

export function scoreRoundupPost(content, postedAt) {
  const text = String(content ?? '');
  const events = parseRoundupEvents(text, postedAt);
  let score = 0;
  if (events.length >= 5) score += 4;
  if (/\bmeetups?\b/i.test(text)) score += 1;
  if (/\bImproving(?:\s+Houston)?\b/i.test(text)) score += 2;
  if (/\bHouston\b/i.test(text)) score += 1;
  if (/\bhappening\b|\bcheck out\b/i.test(text)) score += 1;
  return { events, score, isRoundup: events.length >= 5 && score >= 6 };
}

