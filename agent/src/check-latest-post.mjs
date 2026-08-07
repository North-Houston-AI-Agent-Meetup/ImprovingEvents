import fs from 'node:fs';
import { scoreRoundupPost } from './roundup-parser.mjs';

const PROFILE_URL = 'https://www.linkedin.com/in/danyalmahmud';
const ACTOR_ID = 'harvestapi~linkedin-profile-posts';
const LABEL = 'monthly-roundup';
const MARKER_PREFIX = 'linkedin-post-id:';

const apifyToken = process.env.APIFY_TOKEN;
const githubToken = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const baseline = JSON.parse(fs.readFileSync(new URL('../data/processed-posts.json', import.meta.url), 'utf8'));

if (!apifyToken) throw new Error('APIFY_TOKEN is not configured as a GitHub Actions repository secret.');
if (!githubToken || !repository) throw new Error('GitHub Actions repository context is unavailable.');

async function readJson(response, label) {
  const text = await response.text();
  let value;
  try {
    value = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`${label} returned non-JSON data (${response.status}).`);
  }
  if (!response.ok) {
    const message = value?.error?.message ?? value?.message ?? response.statusText;
    throw new Error(`${label} failed (${response.status}): ${message}`);
  }
  return value;
}

async function fetchRecentPosts() {
  const endpoint = new URL(`https://api.apify.com/v2/actors/${ACTOR_ID}/run-sync-get-dataset-items`);
  endpoint.searchParams.set('format', 'json');
  endpoint.searchParams.set('clean', 'true');
  endpoint.searchParams.set('timeout', '180');
  endpoint.searchParams.set('maxItems', '10');
  endpoint.searchParams.set('maxTotalChargeUsd', '0.10');

  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apifyToken}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      targetUrls: [PROFILE_URL],
      maxPosts: 10,
      postedLimitDate: ninetyDaysAgo,
      scrapeReactions: false,
      scrapeComments: false,
      includeQuotePosts: false,
      includeReposts: false
    }),
    signal: AbortSignal.timeout(240_000)
  });

  const result = await readJson(response, 'Apify profile-post scraper');
  if (!Array.isArray(result)) throw new Error('Apify returned an unexpected dataset shape.');
  return result.filter(item => item?.type === 'post' || item?.content || item?.commentary);
}

async function github(path, options = {}) {
  const response = await fetch(`https://api.github.com/repos/${repository}${path}`, {
    ...options,
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${githubToken}`,
      'x-github-api-version': '2022-11-28',
      ...(options.headers ?? {})
    }
  });
  return readJson(response, `GitHub ${path}`);
}

function postDate(post) {
  return post?.postedAt?.date ?? post?.postedAt ?? post?.publishedAt ?? post?.createdAt ?? new Date().toISOString();
}

function postText(post) {
  return post?.content ?? post?.commentary ?? post?.text ?? '';
}

function postId(post) {
  return String(post?.id ?? post?.activityId ?? post?.urn ?? post?.linkedinUrl ?? '');
}

function postUrl(post) {
  return post?.linkedinUrl ?? post?.url ?? post?.shareUrl ?? null;
}

async function ensureLabel() {
  const encoded = encodeURIComponent(LABEL);
  const existing = await fetch(`https://api.github.com/repos/${repository}/labels/${encoded}`, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${githubToken}`,
      'x-github-api-version': '2022-11-28'
    }
  });
  if (existing.ok) return;
  if (existing.status !== 404) await readJson(existing, 'GitHub label lookup');
  await github('/labels', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: LABEL, color: '0e8a16', description: 'A newly detected monthly LinkedIn meetup roundup' })
  });
}

async function processedMarkers() {
  const issues = await github(`/issues?state=all&labels=${encodeURIComponent(LABEL)}&per_page=100`);
  const issueMarkers = issues.flatMap(issue => {
    const matches = String(issue.body ?? '').matchAll(/<!--\s*linkedin-post-id:([^\s]+)\s*-->/g);
    return [...matches].map(match => match[1]);
  });
  return new Set([...(baseline.processed_post_ids ?? []).map(String), ...issueMarkers]);
}

function monthLabel(events) {
  const first = events[0];
  if (!first) return 'New monthly meetup roundup';
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${first.date}T12:00:00Z`));
}

function issueBody(post, events, id) {
  const rows = events.map(event => {
    const warning = event.warning ? ` ⚠️ ${event.warning}` : '';
    const link = event.registration_url ? `[registration](${event.registration_url})` : 'no link';
    return `| ${event.date} | ${event.start_time ?? 'unknown'} | ${event.title.replaceAll('|', '\\|')} | ${link}${warning} |`;
  }).join('\n');

  return `A new Danyal Mahmud meetup roundup was detected automatically.\n\n` +
    `- **LinkedIn post:** ${postUrl(post) ?? 'URL unavailable'}\n` +
    `- **Posted:** ${postDate(post)}\n` +
    `- **Event lines detected:** ${events.length}\n\n` +
    `| Date | Start | Event or group | Source link |\n` +
    `| --- | --- | --- | --- |\n${rows}\n\n` +
    `### Review checklist\n\n` +
    `- [ ] Confirm each date and time against its registration page.\n` +
    `- [ ] Resolve shortened LinkedIn links.\n` +
    `- [ ] Flag missing, conflicting, or organizer-only links.\n` +
    `- [ ] Update the public calendar after review.\n\n` +
    `<!-- ${MARKER_PREFIX}${id} -->`;
}

const posts = await fetchRecentPosts();
const candidates = posts
  .map(post => ({ post, ...scoreRoundupPost(postText(post), postDate(post)) }))
  .filter(candidate => candidate.isRoundup)
  .sort((a, b) => new Date(postDate(b.post)) - new Date(postDate(a.post)));

if (candidates.length === 0) {
  console.log(`No roundup found among ${posts.length} recent public posts.`);
  process.exit(0);
}

await ensureLabel();
const seen = await processedMarkers();
let created = 0;

for (const candidate of candidates) {
  const id = postId(candidate.post);
  if (!id || seen.has(id)) continue;
  const month = monthLabel(candidate.events);
  const issue = await github('/issues', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      title: `New meetup roundup detected — ${month}`,
      body: issueBody(candidate.post, candidate.events, id),
      labels: [LABEL]
    })
  });
  created += 1;
  console.log(`Created issue #${issue.number}: ${issue.html_url}`);
}

if (created === 0) console.log('The latest roundup has already been processed.');
