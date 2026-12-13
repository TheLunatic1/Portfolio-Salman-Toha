// Daily contribution counts, for the last 12 months or for one calendar year
// (?year=2025), read from the public calendar
// on the GitHub profile page. No token: this is the same data any visitor to
// github.com/TheLunatic1 can see.
const GITHUB_USER = 'TheLunatic1';
const SOURCE_URL = `https://github.com/users/${GITHUB_USER}/contributions`;
// The year the GitHub account was opened: there is nothing to show before it.
const FIRST_YEAR = 2022;
const MEMORY_TTL_MS = 60 * 60 * 1000;

// One entry per period ("last" or a year), each { savedAt, data }.
const memory = new Map();

function availableYears() {
  const years = [];
  for (let year = new Date().getUTCFullYear(); year >= FIRST_YEAR; year -= 1) years.push(year);
  return years;
}

function parseCalendar(html) {
  // Each day is a table cell carrying its date; the count lives in a tooltip
  // that points back at the cell's id.
  const dateById = new Map();
  for (const cell of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(cell[0]);
    const id = /\bid="([^"]+)"/.exec(cell[0]);
    if (date && id) dateById.set(id[1], date[1]);
  }

  const days = [];
  for (const tip of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+)\s+contribution/g)) {
    const date = dateById.get(tip[1]);
    if (!date) continue;
    days.push({ date, count: tip[2] === 'No' ? 0 : Number(tip[2].replace(/,/g, '')) });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  return days;
}

async function loadCalendar(period) {
  const cached = memory.get(period);
  if (cached && Date.now() - cached.savedAt < MEMORY_TTL_MS) return cached.data;

  const url = period === 'last' ? SOURCE_URL : `${SOURCE_URL}?from=${period}-01-01&to=${period}-12-31`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'portfolio-site', 'X-Requested-With': 'XMLHttpRequest', Accept: 'text/html' },
  });
  if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);

  const html = await response.text();
  const all = parseCalendar(html);
  // A year of days is expected. Far fewer means the page layout changed.
  if (all.length < 300) throw new Error('Could not read the contribution calendar');
  // For the current year GitHub lists the days still to come; leave those out.
  const today = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const days = all.filter((day) => day.date <= today);

  // GitHub's own headline figure, so the number matches the profile page.
  const headline = /js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?/.exec(html);
  const total = headline ? Number(headline[1].replace(/,/g, '')) : days.reduce((sum, day) => sum + day.count, 0);

  const data = { user: GITHUB_USER, period, years: availableYears(), total, days };
  memory.set(period, { savedAt: Date.now(), data });
  return data;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  // Only "the last 12 months" or a year the account existed in is accepted.
  const requested = new URL(req.url || '/', 'http://localhost').searchParams.get('year');
  const year = Number(requested);
  const period = requested && availableYears().includes(year) ? year : 'last';
  if (requested && period === 'last') {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Unknown year' }));
    return;
  }

  try {
    const data = await loadCalendar(period);
    // Vercel's edge keeps this for six hours, so GitHub is asked a few times a day at most.
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=21600, stale-while-revalidate=86400');
    res.statusCode = 200;
    res.end(JSON.stringify(data));
  } catch (error) {
    // Serve the last good copy if there is one, rather than an empty chart.
    if (memory.has(period)) {
      res.statusCode = 200;
      res.end(JSON.stringify(memory.get(period).data));
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 502;
    res.end(JSON.stringify({ error: error.message }));
  }
}
