// SAVE DATA card: contributions of the last year as a pixel heatmap, streaks and counters, from the GitHub API.
//   GITHUB_TOKEN=... node scripts/stats.mjs [login]
// Runs every day in .github/workflows/stats.yml. Private contributions are counted (without any detail) when the
// profile setting "Include private contributions on my profile" is on.
import { C, F, fonts, svg, pixelRect, write } from './brand.mjs';

const LOGIN = process.argv[2] || process.env.GITHUB_REPOSITORY_OWNER || 'wesleyribeirobarbosa';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) throw new Error('set GITHUB_TOKEN');

const query = `query($login:String!){user(login:$login){
  createdAt followers{totalCount}
  repositories(ownerAffiliations:OWNER,privacy:PUBLIC){totalCount}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
}}`;
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
  body: JSON.stringify({ query, variables: { login: LOGIN } }),
});
const json = await res.json();
if (json.errors) throw new Error(JSON.stringify(json.errors));
const u = json.data.user;
const cal = u.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.map((w) => w.contributionDays);
const days = weeks.flat();

// streaks (today may still be empty: the current streak then counts up to yesterday)
let best = 0, run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  best = Math.max(best, run);
}
let current = 0;
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) current++;
  else if (i === days.length - 1) continue;
  else break;
}
const busiest = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);
const years = new Date().getFullYear() - new Date(u.createdAt).getFullYear();

// colour levels by quartiles of the non-zero days, like GitHub does
const counts = days.map((d) => d.contributionCount).filter((n) => n > 0).sort((a, b) => a - b);
const q = (p) => counts[Math.min(counts.length - 1, Math.floor(p * counts.length))] || 1;
const cuts = [q(0.25), q(0.5), q(0.75)];
const LEVELS = [C.grafite, '#0a3a42', '#077f8a', '#05bcc6', C.faisca];
const level = (n) => (n === 0 ? 0 : n <= cuts[0] ? 1 : n <= cuts[1] ? 2 : n <= cuts[2] ? 3 : 4);

// ---------------------------------------------------------------------------------------------- draw
const W = 840, cell = 11, gap = 3, step = cell + gap;
const gx = Math.round((W - weeks.length * step + gap) / 2), gy = 176;
const H = gy + 7 * step + 62;
const fmt = (n) => n.toLocaleString('en-US');
const counters = [
  [fmt(cal.totalContributions), 'CONTRIBUTIONS', 'LAST 12 MONTHS'],
  [String(current), 'CURRENT STREAK', current === 1 ? 'DAY' : 'DAYS'],
  [String(best), 'BEST STREAK', 'DAYS IN A ROW'],
  [String(u.repositories.totalCount), 'PUBLIC REPOS', `${years} YEARS ON GITHUB`],
];
let body = '';
counters.forEach(([v, k, sub], i) => {
  const x = 4 + i * 210;
  body += `<text x="${x}" y="36" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.nevoa}">${k}</text>`;
  body += `<text x="${x}" y="84" font-family="${F.arcade}" font-size="40" fill="${i === 0 ? C.faisca : C.osso}">${v}</text>`;
  body += `<text x="${x}" y="106" font-family="${F.mono}" font-size="10" letter-spacing="2" fill="${C.nevoa}" fill-opacity="0.7">${sub}</text>`;
});
// month labels
let lastMonth = -1;
weeks.forEach((w, i) => {
  const m = new Date(w[0].date + 'T00:00:00Z').getUTCMonth();
  if (m !== lastMonth && i < weeks.length - 2) {
    if (lastMonth !== -1 || w[0].date.slice(8) <= '07')
      body += `<text x="${gx + i * step}" y="${gy - 10}" font-family="${F.mono}" font-size="10" letter-spacing="1" fill="${C.nevoa}">${new Date(w[0].date).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase()}</text>`;
    lastMonth = m;
  }
});
// cells, revealed column by column, then a scan line passes over them
weeks.forEach((w, i) =>
  w.forEach((d) => {
    const r = new Date(d.date + 'T00:00:00Z').getUTCDay();
    const lv = level(d.contributionCount);
    body += `<rect x="${gx + i * step}" y="${gy + r * step}" width="${cell}" height="${cell}" fill="${LEVELS[lv]}" class="c" style="animation-delay:${(i * 0.022).toFixed(3)}s"/>`;
  }),
);
body += `<rect x="${gx - 2}" y="${gy - 4}" width="3" height="${7 * step + 4}" fill="${C.faisca}" class="scan"/>`;
// legend and busiest day
const ly = gy + 7 * step + 28;
body += `<text x="${gx}" y="${ly}" font-family="${F.mono}" font-size="10" letter-spacing="2" fill="${C.nevoa}">BEST DAY · ${busiest.date} · ${busiest.contributionCount} CONTRIBUTIONS</text>`;
const lx = gx + weeks.length * step - gap - (5 * step - gap) - 44;
body += `<text x="${lx - 8}" y="${ly}" text-anchor="end" font-family="${F.mono}" font-size="10" letter-spacing="2" fill="${C.nevoa}">LESS</text>`;
LEVELS.forEach((c, i) => (body += `<rect x="${lx + i * step}" y="${ly - 10}" width="${cell}" height="${cell}" fill="${c}"/>`));
body += `<text x="${lx + 5 * step + 6}" y="${ly}" font-family="${F.mono}" font-size="10" letter-spacing="2" fill="${C.nevoa}">MORE</text>`;
body += `<text x="${W - 4}" y="${H - 6}" text-anchor="end" font-family="${F.mono}" font-size="9" letter-spacing="1.8" fill="${C.chumbo}">SAVED ${new Date().toISOString().slice(0, 10)}</text>`;

const style = `${fonts('mono', 'arcade')}
.c{animation:in .2s steps(2) backwards}
@keyframes in{from{opacity:0}}
.scan{opacity:0;animation:scan 2.4s steps(53) .2s 1}
@keyframes scan{0%{opacity:1;transform:translateX(0)}99%{opacity:1}100%{opacity:0;transform:translateX(${weeks.length * step}px)}}`;

write(
  'assets/stats.svg',
  svg(W, H, `${pixelRect(0, 136, W, 1, 0, `fill="${C.chumbo}"`)}${body}`, {
    title: `Save data: ${fmt(cal.totalContributions)} contributions in the last 12 months, current streak ${current} days, best streak ${best} days, ${u.repositories.totalCount} public repositories.`,
    style,
  }),
);
