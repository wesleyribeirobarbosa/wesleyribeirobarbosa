// Builds the static SVGs of the profile README in the Bytecode Studio look.
//   node scripts/build.mjs        (the stats card is scripts/stats.mjs, run daily by the workflow)
import { C, F, fonts, dataUri, esc, svg, pixelRect, pixelArrow, mark, brackets, TEXTURE, wrap, write } from './brand.mjs';

const CW = 0.6364; // Departure Mono advance, in em

// ---------------------------------------------------------------------------------------------- boot screen
function boot() {
  const W = 840, H = 420, size = 15, cw = size * CW, x0 = 44, y0 = 50, lh = 24;
  const o = C.osso, n = C.nevoa, f = C.faisca, r = C.rosa;
  const lines = [
    [['BYTECODE BIOS v2.026', o], ['   (c) Bytecode Studio', n]],
    [['MEMORY ............ ', n], ['640K ', o], ['OK', f], ['  (should be enough)', n]],
    [['LOADING PLAYER ONE...', o]],
    [['  NAME ............ ', n], ['WESLEY RIBEIRO BARBOSA', o]],
    [['  CLASS ........... ', n], ['SENIOR SOFTWARE ENGINEER', o]],
    [['  ROLE ............ ', n], ['TECH LEAD · GAME DEVELOPER', o]],
    [['  GUILD ........... ', n], ['FOUNDER @ BYTECODE STUDIO', f]],
    [['SEARCHING CARTRIDGES...', o]],
    [['  [BC-01] PRISMA ......... ', n], ['OK', f]],
    [['  [BC-02] THE RAGE ....... ', n], ['OK', f]],
    [['  [BC-03] HERO RUSH ...... ', n], ['LOCKED', r]],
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
  const px = 6, mw = 26 * px, mh = 36 * px, mx = W - 44 - mw - 20, my = 70;
  const logo = `<g class="logo" style="animation-delay:${(t * 0.35).toFixed(2)}s">${mark(mx, my, px)}</g>
<text x="${mx + mw / 2}" y="${my + mh + 40}" text-anchor="middle" class="m" font-size="12" letter-spacing="3.6" fill="${C.nevoa}">BYTECODE STUDIO</text>`;
  const style = `${fonts('mono')}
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
    { title: 'Bytecode BIOS: Wesley Ribeiro Barbosa, Senior Software Engineer, Tech Lead, Game Developer, founder of Bytecode Studio. Press start.', style },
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
  const style = `${fonts('mono', 'display')}`;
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
    ['DAY JOB', [['Tech Lead @ Nouvenn']]],
    ['XP', [['10+ years', C.faisca], [' of web and full-stack development']]],
    ['PARTY LEAD', [['5 years', C.faisca], [' leading software teams']]],
    ['COMMITS', [['15,000+', C.faisca], [' on GitHub']]],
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
<text x="${rx}" y="200" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.nevoa}">CO-OP · LEADS 5 YRS</text>
<text x="${rx}" y="222" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.nevoa}">CONTINUE? <tspan fill="${C.osso}">ALWAYS</tspan></text>`,
    { title: 'Player card: Computer Engineer, Tech Lead at Nouvenn, 10+ years of web and full-stack development, 5 years leading software teams, 15,000+ commits, video games every day since age 6, from Santa Rita do Sapucaí, Brazil.', style },
  );
}

// ---------------------------------------------------------------------------------------------- cartridges
const CARTS = [
  {
    file: 'cart-prisma.svg', code: 'BC-01', name: 'Prisma', g: '#ffe08a', gt: C.void, shell: '#2a2350', hi: '#463a86',
    label: 'art/prisma-label.webp', logo: 'art/prisma-logo.png', logoW: 0.78, fx: 'prism', pixel: true,
    genre: 'Metroidvania · Puzzle · Isometric',
    text: 'The world was standardized. You are Lumen, the last spark of light, and wherever your light reaches, color comes back.',
    button: 'PLAY',
  },
  {
    file: 'cart-the-rage.svg', code: 'BC-02', name: 'The Rage', g: '#e0262c', gt: C.osso, shell: '#2a0d10', hi: '#561419',
    label: 'art/rage-label.webp', logo: 'art/rage-logo.png', logoW: 0.78, fx: 'rain',
    genre: 'Survival · Extraction · Zombies · 3D',
    text: 'The rage is back, faster and afraid of nothing. Get into the dead zone, grab what you can and call the extraction. Die and lose it all.',
    button: 'PLAY',
  },
  {
    file: 'cart-hero-rush.svg', code: 'BC-03', name: 'Hero Rush', g: '#d9a441', gt: C.void, shell: '#2b2112', hi: '#5a4320',
    label: 'art/hero-label.webp', logo: 'art/hero-logo.webp', logoW: 0.92, fx: 'tape', soon: true,
    genre: '2D Metroidvania · Dark fantasy',
    text: 'Time stopped at 3:33. The dead did not. A gravedigger wakes up in his own grave with seven days to save his daughter.',
    button: 'SOON',
  },
];

function cart(c) {
  const W = 300, BH = 349, H = 610;
  const outline = `M0 0H260L300 40V216H290V244H300V${BH}H0V244H10V216H0Z`;
  const L = { x: 22, y: 46, w: 256, h: 218 };
  const logoSize = { 'art/prisma-logo.png': [400, 125], 'art/rage-logo.png': [400, 184], 'art/hero-logo.webp': [470, 222] }[c.logo];
  const lw = L.w * c.logoW, lh = (lw * logoSize[1]) / logoSize[0];
  const lx = L.x + (L.w - lw) / 2;
  const ly = c.soon ? L.y + L.h * 0.18 : L.y + L.h - L.h * 0.14 - lh;
  let fx = '';
  if (c.fx === 'prism')
    fx = `<rect x="${L.x - 300}" y="${L.y}" width="300" height="${L.h}" fill="url(#spectrum)" style="mix-blend-mode:color" opacity="0.4" class="sweep"/>`;
  if (c.fx === 'rain')
    fx = `<g class="rain" opacity="0.7">${Array.from({ length: 22 }, (_, i) => `<rect x="${L.x - 60 + i * 16}" y="${L.y - 60}" width="1" height="${L.h + 120}" fill="#c8dcff" opacity="0.18" transform="rotate(15 ${L.x - 60 + i * 16} ${L.y})"/>`).join('')}</g>`;
  let tape = '';
  if (c.fx === 'tape')
    tape = `<g transform="rotate(-8 150 ${L.y + L.h * 0.68})"><rect x="-40" y="${L.y + L.h * 0.64 - 4}" width="380" height="34" fill="url(#tape)"/><text x="150" y="${L.y + L.h * 0.64 + 18}" text-anchor="middle" font-family="${F.mono}" font-size="14" letter-spacing="2.2" fill="${C.osso}" stroke="#000" stroke-width="3" paint-order="stroke">SOON · SOON · SOON · SOON</text></g>`;
  const lines = wrap(c.text, 36);
  const ty = BH + 130;
  const by = ty + lines.length * 22 + 16;
  const bw = c.soon ? 104 : 110;
  const btn = c.soon
    ? `${pixelRect(0, by, bw, 44, 4, `fill="${C.chumbo}"`)}<text x="${bw / 2}" y="${by + 27}" text-anchor="middle" font-family="${F.mono}" font-size="14" letter-spacing="1.8" fill="${C.nevoa}">${c.button}</text>`
    : `${pixelRect(0, by, bw, 44, 4, `fill="${c.g}"`)}<text x="22" y="${by + 27}" font-family="${F.mono}" font-size="14" letter-spacing="1.8" fill="${c.gt}">${c.button}</text>${pixelArrow(78, by + 17, 8, c.gt)}`;
  const style = `${fonts('mono', 'display', 'text')}
.sweep{animation:sweep 4.5s steps(30) infinite}
@keyframes sweep{0%{transform:translateX(0)}60%,100%{transform:translateX(${L.w + 300}px)}}
.rain{animation:rain .5s linear infinite}
@keyframes rain{to{transform:translate(-8px,40px)}}`;
  const H2 = by + 44;
  return svg(
    W,
    H2,
    `<defs>
<linearGradient id="shell" x1="0" y1="0" x2="0.45" y2="1"><stop offset="0" stop-color="${c.hi}"/><stop offset="0.55" stop-color="${c.shell}"/></linearGradient>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>
<linearGradient id="spectrum" x1="0" x2="1"><stop offset="0" stop-color="#ff4d5e"/><stop offset=".2" stop-color="#ff9f1c"/><stop offset=".4" stop-color="#ffe14d"/><stop offset=".6" stop-color="#4dff88"/><stop offset=".8" stop-color="#4dc3ff"/><stop offset="1" stop-color="#8b5cff"/></linearGradient>
<pattern id="tape" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="36" fill="${c.g}"/><rect x="18" width="18" height="36" fill="#1a1408"/></pattern>
<pattern id="dash" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff" opacity="0.18"/></pattern>
<pattern id="grip" width="16" height="34" patternUnits="userSpaceOnUse"><rect width="8" height="34" fill="#000" opacity="0.35"/><rect x="8" width="8" height="34" fill="#fff" opacity="0.05"/></pattern>
<clipPath id="body"><path d="${outline}"/></clipPath>
<clipPath id="lab"><rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}"/></clipPath>
</defs>
<g clip-path="url(#body)">
<rect width="${W}" height="${BH}" fill="url(#shell)"/>
<path d="${outline}" fill="none" stroke="#fff" stroke-opacity="0.06" stroke-width="8"/>
<rect width="${W}" height="${BH}" fill="url(#shade)"/>
<text x="22" y="26" font-family="${F.mono}" font-size="13" letter-spacing="1" fill="#fff" fill-opacity="0.45">${c.code}</text>
<rect x="74" y="16" width="166" height="6" fill="url(#dash)"/>
<rect x="${L.x - 6}" y="${L.y - 6}" width="${L.w + 12}" height="${L.h + 12}" fill="#fff" fill-opacity="0.06"/>
<rect x="${L.x - 4}" y="${L.y - 4}" width="${L.w + 8}" height="${L.h + 8}" fill="#000" fill-opacity="0.6"/>
<g clip-path="url(#lab)">
<rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" fill="#000"/>
<image href="${dataUri(c.label)}" x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" preserveAspectRatio="xMidYMid slice"/>
${fx}
<image href="${dataUri(c.logo)}" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}"${c.pixel ? ' style="image-rendering:pixelated"' : ''}${c.soon ? ' style="mix-blend-mode:screen"' : ''}/>
</g>
${tape}
<rect x="22" y="${BH - 52}" width="256" height="34" fill="url(#grip)"/>
</g>
<text x="0" y="${BH + 46}" font-family="${F.mono}" font-size="12.5" fill="${c.g}">${esc(c.genre)}</text>
<text x="0" y="${BH + 92}" font-family="${F.display}" font-size="36" fill="${C.osso}">${esc(c.name)}</text>
${lines.map((l, i) => `<text x="0" y="${ty + i * 22}" font-family="${F.text}" font-size="15" fill="${C.osso}" fill-opacity="0.82">${esc(l)}</text>`).join('')}
${btn}`,
    { title: `${c.code} ${c.name}: ${c.genre}. ${c.text}`, style },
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
  { file: 'oss-touch.svg', name: 'bytecode-touch', glyph: 'touch', from: 'FROM THE RAGE', text: 'Virtual joystick and buttons that turn touches into keyboard and mouse.' },
  { file: 'oss-loop.svg', name: 'bytecode-loop', glyph: 'loop', from: 'FROM PRISMA + THE RAGE', text: 'Fixed timestep, a judder-free frame cap for phones, background work.' },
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
write('assets/h-02.svg', header(2, 'THE GAMES', 'Pick your [cartridge].'));
write('assets/h-03.svg', header(3, 'OPEN SOURCE', 'Pulled out of our [games].'));
write('assets/h-04.svg', header(4, 'INVENTORY', "What's in the [bag]."));
write('assets/h-05.svg', header(5, 'SAVE DATA', 'Progress [so far].'));
write('assets/player.svg', player());
for (const c of CARTS) write('assets/' + c.file, cart(c));
for (const o of OSS) write('assets/' + o.file, oss(o));
write('assets/inventory.svg', inventory());
write('assets/press-start.svg', pressStart());
write('assets/btn-the-rage.svg', button('PLAY THE RAGE', '#e0262c', C.osso, { arrow: true }));
write('assets/btn-prisma.svg', button('PLAY PRISMA', '#ffe08a', C.void, { arrow: true }));
write('assets/btn-site.svg', button('BYTECODESTUDIO.COMPANY', C.faisca, C.void));
write('assets/btn-blog.svg', button('DEVLOG', null, C.osso, { ghost: true }));
write('assets/btn-instagram.svg', button('@BYTECODE.STD', null, C.osso, { ghost: true }));
