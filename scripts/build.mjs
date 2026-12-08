// Builds the static SVGs of the profile README (in the Bytecode Studio visual language).
//   node scripts/build.mjs        (the stats card is scripts/stats.mjs, run daily by the workflow)
import { C, F, fonts, dataUri, esc, svg, pixelRect, pixelArrow, mark, brackets, TEXTURE, wrap, write } from './brand.mjs';

const CW = 0.6364; // Departure Mono advance, in em

// ---------------------------------------------------------------------------------------------- boot screen
function boot() {
  const W = 840, H = 420, size = 15, cw = size * CW, x0 = 44, y0 = 50, lh = 24;
  const o = C.osso, n = C.nevoa, f = C.faisca, r = C.rosa;
  const lines = [
    [['PLAYER BIOS', o], ['   (c) Wesley Ribeiro Barbosa', n]],
    [['LOADING PLAYER ONE...', o]],
    [['  NAME ............ ', n], ['WESLEY RIBEIRO BARBOSA', o]],
    [['  CLASS ........... ', n], ['SENIOR SOFTWARE ENGINEER', o]],
    [['  ROLE ............ ', n], ['TECH LEAD', f]],
    [['  XP .............. ', n], ['10+ YEARS', o]],
    [['  SIDE QUEST ...... ', n], ['FOUNDER @ BYTECODE STUDIO', o]],
    [['CHECKING SKILLS...', o]],
    [['  [01] FULL-STACK WEB ....... ', n], ['OK', f]],
    [['  [02] CLOUD · AWS .......... ', n], ['OK', f]],
    [['  [03] IOT · ARCHITECTURE ... ', n], ['OK', f]],
    [['  [04] GAME DEVELOPMENT ..... ', n], ['OK', f]],
    [['SPARK ............. ', n], ['ON', f]],
    [],
    [['PRESS START', o]],
  ];
  let t = 0.4;
  let body = '';
  let defs = '';
  lines.forEach((segs, i) => {
    const y = y0 + i * lh;
    const chars = segs.reduce((a, [s]) => a + s.length, 0);
    if (!chars) {
      t += 0.15;
      return;
    }
    const dur = Math.max(0.1, chars * 0.009);
    const steps = Math.min(chars, 24);
    const full = (chars * cw + 2).toFixed(1);
    const T = t + dur;
    const vals = ['0', '0'], keys = ['0', (t / T).toFixed(4)];
    for (let k = 1; k <= steps; k++) {
      vals.push(((k / steps) * chars * cw).toFixed(1));
      keys.push(Math.min(1, (t + (k / steps) * dur) / T).toFixed(4));
    }
    vals[vals.length - 1] = full;
    keys[keys.length - 1] = '1';
    defs += `<clipPath id="l${i}"><rect x="${x0}" y="${y - size}" width="${full}" height="${lh}"><animate attributeName="width" values="${vals.join(';')}" keyTimes="${keys.join(';')}" dur="${T.toFixed(2)}s" calcMode="discrete" fill="freeze"/></rect></clipPath>`;
    body += `<text x="${x0}" y="${y}" clip-path="url(#l${i})" class="m">${segs.map(([s, c]) => `<tspan fill="${c}">${esc(s).replace(/ /g, '&#160;')}</tspan>`).join('')}</text>`;
    if (i === lines.length - 1) {
      // blinking block cursor after PRESS START, shown once the line is typed
      body += `<rect x="${x0 + chars * cw + 8}" y="${y - size + 3}" width="${cw}" height="${size}" fill="${C.faisca}" class="cursor" style="animation-delay:${(t + dur).toFixed(2)}s"/>`;
    }
    t += dur + 0.07;
  });
  // monogram instead of a logo: the profile is about the player
  const cx = W - 44 - 120, cy = 210;
  const logo = `<g class="logo" style="animation-delay:${(t * 0.35).toFixed(2)}s">
<text x="${cx}" y="${cy}" text-anchor="middle" font-family="${F.arcade}" font-size="68" fill="${C.osso}">WRB</text>
<rect x="${cx + 92}" y="${cy - 12}" width="12" height="12" fill="${C.faisca}" class="spark"/>
<text x="${cx}" y="${cy + 44}" text-anchor="middle" class="m" font-size="12" letter-spacing="3.6" fill="${C.nevoa}">PLAYER 1</text></g>`;
  const style = `${fonts('mono', 'arcade')}
.m{font-family:${F.mono};font-size:${size}px}
.cursor{animation:blink 1s steps(1) infinite backwards}
.spark{animation:blink 1.2s steps(1) infinite}
.logo{animation:on .5s steps(4) backwards}
@keyframes blink{0%{opacity:0}50%{opacity:1}}
@keyframes on{0%{opacity:0}25%{opacity:.6}50%{opacity:.1}75%{opacity:.9}100%{opacity:1}}`;
  return svg(
    W,
    H,
    `${TEXTURE}<defs><radialGradient id="glow" cx="0.82" cy="0.4" r="0.5"><stop offset="0" stop-color="${C.faisca}" stop-opacity="0.10"/><stop offset="1" stop-color="${C.faisca}" stop-opacity="0"/></radialGradient>${defs}</defs>
<rect width="${W}" height="${H}" fill="${C.void}"/><rect width="${W}" height="${H}" fill="url(#dots)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
${brackets(14, 14, W - 28, H - 28, 22, 3, C.faisca)}
${body}
${logo}
<rect width="${W}" height="${H}" fill="url(#scan)"/>`,
    { title: 'Player BIOS: Wesley Ribeiro Barbosa, Senior Software Engineer, Tech Lead, 10+ years, founder of Bytecode Studio. Full-stack web, cloud on AWS, IoT and architecture, game development. Press start.', style },
  );
}

// ---------------------------------------------------------------------------------------------- section header
function header(n, label, title) {
  const W = 840, H = 92;
  const eyebrow = `STAGE ${String(n).padStart(2, '0')}`;
  const ew = (eyebrow.length + label.length + 3) * 13 * CW + (eyebrow.length + label.length + 3) * 2.6;
  // title: [text] marks the highlighted word, like the <em> of the blog
  const parts = title.split(/(\[[^\]]+\])/).filter(Boolean);
  const tspans = parts.map((p) => (p.startsWith('[') ? `<tspan fill="${C.faisca}">${esc(p.slice(1, -1))}</tspan>` : esc(p))).join('');
  const style = `${fonts('mono', 'display')}
text{font-variant-ligatures:none;font-feature-settings:'liga' 0,'clig' 0}`;
  return svg(
    W,
    H,
    `<defs><pattern id="dash" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${C.chumbo}"/></pattern></defs>
<text x="0" y="20" font-family="${F.mono}" font-size="13" letter-spacing="2.6"><tspan fill="${C.faisca}">${eyebrow}</tspan><tspan fill="${C.nevoa}"> / ${esc(label)}</tspan></text>
<rect x="${Math.ceil(ew + 14)}" y="10" width="${W - Math.ceil(ew + 14) - 18}" height="6" fill="url(#dash)"/>
<rect x="${W - 8}" y="10" width="8" height="6" fill="${C.faisca}"/>
<text x="0" y="74" font-family="${F.display}" font-size="42" fill="${C.osso}">${tspans}</text>`,
    { title: `Stage ${n} / ${label}: ${title.replace(/[[\]]/g, '')}`, style },
  );
}

// ---------------------------------------------------------------------------------------------- player card
function player() {
  const W = 840, H = 300;
  const rows = [
    ['CLASS', [['Computer Engineer']]],
    ['ROLE', [['Senior Software Engineer & Tech Lead']]],
    ['XP', [['10+ years', C.faisca], [' of web and full-stack development']]],
    ['PARTY LEAD', [['5+ years', C.faisca], [' leading software teams']]],
    ['STACK', [['From IoT devices to cloud infrastructure']]],
    ['SIDE QUEST', [['Video games every day since age 6']]],
    ['SAVE POINT', [['Santa Rita do Sapucaí, Brazil']]],
  ];
  const x0 = 40, y0 = 62, lh = 32, lab = 14, dots = 16;
  let body = '';
  rows.forEach(([k, v], i) => {
    const y = y0 + i * lh;
    const pad = '.'.repeat(Math.max(2, dots - k.length));
    body += `<text x="${x0}" y="${y}" font-family="${F.mono}" font-size="${lab}"><tspan fill="${C.nevoa}">${k} </tspan><tspan fill="${C.chumbo}">${pad}</tspan></text>`;
    body += `<text x="${x0 + (dots + 1) * lab * CW + 10}" y="${y}" font-family="${F.text}" font-size="17" fill="${C.osso}">${v.map(([s, c]) => (c ? `<tspan fill="${c}">${esc(s)}</tspan>` : esc(s))).join('')}</text>`;
  });
  // right: PLAYER 1 READY and a level bar that fills up
  const rx = 610, segs = 12;
  let bar = '';
  for (let i = 0; i < segs; i++) bar += `<rect x="${rx + i * 16}" y="150" width="12" height="18" fill="${C.faisca}" class="seg" style="animation-delay:${(0.4 + i * 0.09).toFixed(2)}s"/>`;
  const style = `${fonts('mono', 'text', 'arcade')}
.ready{animation:blink 1s steps(1) infinite}
.seg{animation:fill .2s steps(1) backwards}
@keyframes blink{0%{opacity:1}50%{opacity:0}}
@keyframes fill{from{opacity:.12}}`;
  return svg(
    W,
    H,
    `${TEXTURE}<rect width="${W}" height="${H}" fill="${C.carvao}"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
<rect width="3" height="${H}" fill="${C.faisca}"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${C.chumbo}"/>
${body}
<rect x="${rx - 26}" y="34" width="1" height="${H - 68}" fill="${C.chumbo}"/>
<text x="${rx}" y="78" font-family="${F.arcade}" font-size="30" fill="${C.osso}">PLAYER 1</text>
<text x="${rx}" y="112" font-family="${F.mono}" font-size="14" letter-spacing="2.8" fill="${C.faisca}" class="ready">READY</text>
<text x="${rx}" y="140" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.nevoa}">LV. 10+ · EXP</text>
${bar}
<text x="${rx}" y="200" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.nevoa}">CO-OP · LEADS 5+ YRS</text>
<text x="${rx}" y="222" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.nevoa}">CONTINUE? <tspan fill="${C.osso}">ALWAYS</tspan></text>`,
    { title: 'Player card: Computer Engineer, Senior Software Engineer and Tech Lead, 10+ years of web and full-stack development, 5+ years leading software teams, from IoT devices to cloud infrastructure, video games every day since age 6, from Santa Rita do Sapucaí, Brazil.', style },
  );
}

// ---------------------------------------------------------------------------------------------- skill tree
const ICONS = {
  web: ['########', '#.#.#..#', '########', '#......#', '#..#...#', '#.#..#.#', '#..#...#', '########'],
  arch: ['##....##', '##....##', '..#..#..', '...##...', '...##...', '..#..#..', '##....##', '##....##'],
  iot: ['.#....#.', '#..##..#', '#.#..#.#', '..#..#..', '...##...', '...##...', '..####..', '.######.'],
  ops: ['...##...', '.######.', '.##..##.', '##....##', '##....##', '.##..##.', '.######.', '...##...'],
  lead: ['.#......', '.######.', '.######.', '.####...', '.#......', '.#......', '.#......', '###.....'],
  game: ['........', '.######.', '##.##.##', '#...#.##', '##.##.##', '########', '##....##', '#......#'],
  ai: ['...#....', '...#....', '..###...', '#######.', '..###...', '...#....', '...#....', '........'],
  cloud: ['........', '...###..', '..#####.', '.######.', '########', '########', '.######.', '........'],
  lock: ['..####..', '.#....#.', '.#....#.', '########', '###..###', '###..###', '########', '########'],
};
function icon(name, x, y, px, fill) {
  let o = '';
  ICONS[name].forEach((row, r) => [...row].forEach((ch, c) => ch === '#' && (o += `<rect x="${x + c * px}" y="${y + r * px}" width="${px}" height="${px}" fill="${fill}"/>`)));
  return o;
}

const SKILLS = [
  ['web', 'FULL-STACK WEB', '10+ YRS', ['Products end to end, from database to screen:', 'TypeScript, Node.js, React, React Native.']],
  ['cloud', 'CLOUD & AWS', '', ['Scalable infrastructure on AWS: EC2, ECS,', 'RDS, S3, VPC, CloudWatch, CodeDeploy.']],
  ['arch', 'SOFTWARE ARCHITECTURE', '', ['Microservices, hexagonal architecture and', 'event-driven systems with Kafka and Redis.']],
  ['iot', 'IOT & EMBEDDED', '', ['MQTT brokers, IoT platforms, ESP32 and', 'Bluetooth LE, mesh network planning.']],
  ['ops', 'DEVOPS & OBSERVABILITY', '', ['Docker, CI/CD pipelines, centralized logs', 'with Elastic, identity with Keycloak.']],
  ['lead', 'TECH LEADERSHIP', '5+ YRS', ['Leading software teams: standards,', 'code review, planning and delivery.']],
  ['game', 'GAME DEVELOPMENT', '', ['Browser games with no ready-made engine:', '3D, pixel art, synthesized audio, online.']],
  ['ai', 'AI & AGENTS', '', ['MCP servers, LLM integrations and', 'agent skills for coding tools.']],
];
function skills() {
  const W = 840, tw = 412, th = 104, g = 16;
  const rows = Math.ceil(SKILLS.length / 2);
  const H = rows * (th + g) - g;
  let body = '';
  SKILLS.forEach(([ic, title, tag, lines], i) => {
    const x = (i % 2) * (tw + g), y = Math.floor(i / 2) * (th + g);
    const locked = ic === 'lock';
    const ink = locked ? C.chumbo : C.faisca;
    body += `<g class="tile" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s">`;
    body += locked
      ? `<rect x="${x + 1}" y="${y + 1}" width="${tw - 2}" height="${th - 2}" fill="none" stroke="${C.chumbo}" stroke-width="2" stroke-dasharray="6 4"/>`
      : `${pixelRect(x, y, tw, th, 4, `fill="${C.grafite}"`)}`;
    body += `${pixelRect(x + 18, y + 22, 60, 60, 4, `fill="${locked ? C.carvao : C.void}"`)}${icon(ic, x + 24, y + 28, 6, ink)}`;
    body += `<text x="${x + 98}" y="${y + 36}" font-family="${F.mono}" font-size="13" letter-spacing="1.8" fill="${locked ? C.nevoa : C.osso}">${esc(title)}</text>`;
    if (tag) body += `<text x="${x + tw - 18}" y="${y + 36}" text-anchor="end" font-family="${F.mono}" font-size="11.5" letter-spacing="1.8" fill="${locked ? C.nevoa : C.faisca}">${esc(tag)}</text>`;
    lines.forEach((l, k) => l && (body += `<text x="${x + 98}" y="${y + 62 + k * 20}" font-family="${F.text}" font-size="14.5" fill="${C.nevoa}"${locked ? ' class="blink"' : ''}>${esc(l)}</text>`));
    body += '</g>';
  });
  const style = `${fonts('mono', 'text')}
.tile{animation:in .3s steps(3) backwards}
@keyframes in{from{opacity:0}}
.blink{animation:blink 1.2s steps(1) infinite}
@keyframes blink{50%{opacity:0}}`;
  return svg(W, H, body, {
    title: 'Skill tree: ' + SKILLS.filter((s) => s[0] !== 'lock').map(([, t, tag, l]) => `${t}${tag ? ' (' + tag + ')' : ''}: ${l.join(' ')}`).join(' '),
    style,
  });
}

// ---------------------------------------------------------------------------------------------- cloud: AWS services with the official icons
const AWS = [
  ['Amazon-EC2', 'EC2', 'COMPUTE'],
  ['Amazon-Elastic-Container-Service', 'ECS', 'CONTAINERS'],
  ['AWS-Systems-Manager', 'SSM', 'SYSTEMS MANAGER'],
  ['Amazon-RDS', 'RDS', 'DATABASE'],
  ['Amazon-Simple-Storage-Service', 'S3', 'STORAGE'],
  ['Amazon-CloudWatch', 'CloudWatch', 'MONITORING'],
  ['Amazon-Virtual-Private-Cloud', 'VPC', 'NETWORKING'],
  ['AWS-CodeDeploy', 'CodeDeploy', 'CI/CD'],
  ['Amazon-Elastic-Container-Registry', 'ECR', 'CONTAINERS'],
  ['Elastic-Load-Balancing', 'Load Balancing', 'NETWORKING'],
  ['Amazon-Route-53', 'Route 53', 'DNS'],
  ['AWS-Identity-and-Access-Management', 'IAM', 'SECURITY'],
  ['AWS-Lambda', 'Lambda', 'SERVERLESS'],
  ['Amazon-CloudFront', 'CloudFront', 'CDN'],
  ['AWS-IoT-Core', 'IoT Core', 'IOT'],
  ['AWS-CodePipeline', 'CodePipeline', 'CI/CD'],
];
function cloud() {
  const W = 840, cols = 4, tw = 198, gx = 16, th = 72, gy = 12;
  const H = Math.ceil(AWS.length / cols) * (th + gy) - gy;
  let body = '';
  AWS.forEach(([file, name, cat], i) => {
    const x = (i % cols) * (tw + gx), y = Math.floor(i / cols) * (th + gy);
    body += `<g class="tile" style="animation-delay:${(0.1 + i * 0.05).toFixed(2)}s">${pixelRect(x, y, tw, th, 4, `fill="${C.grafite}"`)}
<image href="${dataUri('art/aws/' + file + '.svg').replace('image/svg', 'image/svg+xml')}" x="${x + 14}" y="${y + 14}" width="44" height="44"/>
<text x="${x + 72}" y="${y + 34}" font-family="${F.text}" font-size="16" fill="${C.osso}">${esc(name)}</text>
<text x="${x + 72}" y="${y + 54}" font-family="${F.mono}" font-size="10.5" letter-spacing="1.8" fill="${C.nevoa}">${esc(cat)}</text></g>`;
  });
  const style = `${fonts('mono', 'text')}
.tile{animation:in .3s steps(3) backwards}
@keyframes in{from{opacity:0}}`;
  return svg(W, H, body, { title: 'AWS services: ' + AWS.map((a) => a[1]).join(', '), style });
}

// ---------------------------------------------------------------------------------------------- side quest: Bytecode Studio
function bytecode() {
  const W = 840, H = 214, px = 4, mw = 26 * px, mh = 36 * px;
  const style = `${fonts('mono', 'display', 'text')}
.spark{animation:blink 1.2s steps(1) infinite}
@keyframes blink{0%{opacity:1}50%{opacity:0}}`;
  return svg(
    W,
    H,
    `${TEXTURE}<rect width="${W}" height="${H}" fill="${C.void}"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${C.chumbo}"/>
${brackets(10, 10, W - 20, H - 20, 16, 2, C.faisca)}
${mark(40, (H - mh) / 2, px)}
<text x="180" y="54" font-family="${F.mono}" font-size="12" letter-spacing="2.4" fill="${C.faisca}">BYTECODE STUDIO <tspan fill="${C.nevoa}">· FOUNDER</tspan></text>
<text x="180" y="98" font-family="${F.display}" font-size="30" fill="${C.osso}">Games that open from a <tspan fill="${C.faisca}">link</tspan>.</text>
<text x="180" y="132" font-family="${F.text}" font-size="16" fill="${C.osso}" fill-opacity="0.82">An indie studio making pixel art games for the browser, on desktop and mobile.</text>
<text x="180" y="156" font-family="${F.text}" font-size="16" fill="${C.osso}" fill-opacity="0.82">No ready-made engine: loops, renderers, sound and music written by hand.</text>
<text x="180" y="188" font-family="${F.mono}" font-size="11.5" letter-spacing="2.2" fill="${C.nevoa}">CARTRIDGES ........ <tspan fill="${C.faisca}">ALWAYS ONE MORE IN THE FORGE</tspan></text>`,
    { title: 'Side quest: founder of Bytecode Studio, an indie studio making pixel art games that open from a link and run in the browser, on desktop and mobile.', style },
  );
}

// ---------------------------------------------------------------------------------------------- open source rows
const GLYPHS = {
  // 8 x 8 pixel icons, # = spark
  touch: ['..####..', '..#..#..', '###..###', '#......#', '#......#', '###..###', '..#..#..', '..####..'],
  loop: ['..####..', '.#....##', '#....###', '#.......', '.......#', '###....#', '##....#.', '..####..'],
  sound: ['....####', '....#..#', '....#..#', '....#..#', '..###.##', '.#######', '.###.##.', '........'],
};
const OSS = [
  { file: 'oss-touch.svg', name: 'bytecode-touch', glyph: 'touch', from: 'TOUCH CONTROLS', text: 'Virtual joystick and buttons that turn touches into keyboard and mouse.' },
  { file: 'oss-loop.svg', name: 'bytecode-loop', glyph: 'loop', from: 'GAME LOOP', text: 'Fixed timestep, a judder-free frame cap for phones, background work.' },
  { file: 'oss-soundtrack.svg', name: 'bytecode-soundtrack', glyph: 'sound', from: 'AGENT SKILL', text: 'Game music as code: music theory and a tiny synth, for your agent.' },
];
function oss(o) {
  const W = 840, H = 96;
  let icon = '';
  GLYPHS[o.glyph].forEach((row, r) => [...row].forEach((ch, c) => ch === '#' && (icon += `<rect x="${24 + c * 6}" y="${24 + r * 6}" width="6" height="6" fill="${C.faisca}"/>`)));
  const style = `${fonts('mono', 'display', 'text')}`;
  return svg(
    W,
    H,
    `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="${C.carvao}" stroke="${C.chumbo}"/>
${pixelRect(16, 16, 64, 64, 4, `fill="${C.grafite}"`)}${icon}
<text x="100" y="42" font-family="${F.display}" font-size="25" fill="${C.osso}">${esc(o.name)}</text>
<text x="100" y="70" font-family="${F.text}" font-size="15" fill="${C.nevoa}">${esc(o.text)}</text>
<text x="${W - 24}" y="34" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2" fill="${C.nevoa}">${esc(o.from)}</text>
<text x="${W - 24}" y="56" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2" fill="${C.nevoa}">JS · MIT · 0 DEPS</text>
<text x="${W - 40}" y="77" text-anchor="end" font-family="${F.mono}" font-size="12" letter-spacing="2.4" fill="${C.faisca}">OPEN</text>${pixelArrow(W - 34, 68, 8, C.faisca)}`,
    { title: `${o.name}: ${o.text}`, style },
  );
}

// ---------------------------------------------------------------------------------------------- inventory
function inventory() {
  const W = 840;
  const cols = [
    ['ENGINE', C.lima, ['Three.js', 'WebGL', 'Canvas 2D', 'Web Audio']],
    ['LANGUAGES', C.ambar, ['TypeScript', 'JavaScript', 'Node.js', 'Python']],
    ['BACKEND', C.rosa, ['Microservices', 'Kafka · Redis', 'gRPC · GraphQL', 'MQTT · IoT']],
    ['APPS & OPS', C.violeta, ['React · React Native', 'Docker', 'CI/CD', 'Elastic · Keycloak']],
  ];
  const cw = 194, gap = 14, sh = 46, sg = 10;
  const H = 40 + cols[0][2].length * (sh + sg) + 6;
  let body = '';
  cols.forEach(([title, accent, items], ci) => {
    const x = ci * (cw + gap) + 4;
    body += `<text x="${x}" y="18" font-family="${F.mono}" font-size="12" letter-spacing="2.4" fill="${accent}">${esc(title)}</text>`;
    body += `<text x="${x + cw}" y="18" text-anchor="end" font-family="${F.mono}" font-size="11" fill="${C.nevoa}">[${items.length}]</text>`;
    items.forEach((it, i) => {
      const y = 34 + i * (sh + sg);
      body += `<g class="slot" style="animation-delay:${(0.15 + (ci * 4 + i) * 0.05).toFixed(2)}s">${pixelRect(x, y, cw, sh, 4, `fill="${C.grafite}"`)}<rect x="${x + 4}" y="${y + 4}" width="4" height="${sh - 8}" fill="${accent}"/><text x="${x + 22}" y="${y + 29}" font-family="${F.text}" font-size="15.5" fill="${C.osso}">${esc(it)}</text></g>`;
    });
  });
  const style = `${fonts('mono', 'text')}
.slot{animation:in .3s steps(3) backwards}
@keyframes in{from{opacity:0}}`;
  return svg(W, H, body, { title: 'Inventory. Engine: ' + cols.map(([t, , i]) => `${t}: ${i.join(', ')}`).join('. '), style });
}

// ---------------------------------------------------------------------------------------------- press start and buttons
function pressStart() {
  const W = 840, H = 150;
  const style = `${fonts('arcade', 'mono')}
.start{animation:start 1.2s steps(1) infinite}
@keyframes start{0%{fill:${C.faisca}}50%{fill:transparent}}`;
  return svg(
    W,
    H,
    `<text x="${W / 2}" y="92" text-anchor="middle" font-family="${F.arcade}" font-size="80" letter-spacing="4"><tspan fill="${C.osso}">PRESS </tspan><tspan class="start" fill="transparent" stroke="${C.osso}" stroke-width="2">START</tspan></text>
<text x="${W / 2}" y="134" text-anchor="middle" font-family="${F.mono}" font-size="12" letter-spacing="2.4" fill="${C.nevoa}">MADE IN BRAZIL, ONE PIXEL AT A TIME</text>`,
    { title: 'Press start', style },
  );
}

function button(label, bg, fg, { arrow = false, ghost = false } = {}) {
  const size = 12.5, ls = 1.5, pad = 16;
  const tw = label.length * (size * CW + ls);
  const W = Math.round(tw + pad * 2 + (arrow ? 18 : 0)), H = 44;
  const shape = ghost
    ? `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="none" stroke="${C.chumbo}" stroke-width="2"/>`
    : pixelRect(0, 2, W, H - 4, 4, `fill="${bg}"`);
  return svg(
    W,
    H,
    `${shape}<text x="${pad}" y="${H / 2 + 5}" font-family="${F.mono}" font-size="${size}" letter-spacing="${ls}" fill="${fg}">${esc(label)}</text>${arrow ? pixelArrow(W - pad - 8, H / 2 - 5, 8, fg) : ''}`,
    { title: label, style: fonts('mono') },
  );
}

// ---------------------------------------------------------------------------------------------- write
write('assets/boot.svg', boot());
write('assets/h-01.svg', header(1, 'PLAYER ONE', 'Code by day, [worlds] by night.'));
write('assets/h-02.svg', header(2, 'SKILL TREE', 'Skills [unlocked].'));
write('assets/h-03.svg', header(3, 'CLOUD', 'From the field to the [cloud].'));
write('assets/h-04.svg', header(4, 'SIDE QUEST', 'Founder of [Bytecode Studio].'));
write('assets/h-05.svg', header(5, 'INVENTORY', "What's in the [bag]."));
write('assets/player.svg', player());
write('assets/skills.svg', skills());
write('assets/cloud.svg', cloud());
write('assets/bytecode.svg', bytecode());
for (const o of OSS) write('assets/' + o.file, oss(o));
write('assets/inventory.svg', inventory());
write('assets/press-start.svg', pressStart());
write('assets/btn-bytecode.svg', button('BYTECODE STUDIO', C.faisca, C.void, { arrow: true }));
write('assets/btn-github.svg', button('BYTECODE-STUDIO ON GITHUB', null, C.osso, { ghost: true }));
