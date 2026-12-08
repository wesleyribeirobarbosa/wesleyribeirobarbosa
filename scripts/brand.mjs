// Bytecode Studio brand, for SVGs that GitHub shows as images: colours, fonts embedded as data URIs
// (an SVG inside <img> cannot load anything from outside), pixel shapes and text helpers.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const C = {
  void: '#07070b',
  carvao: '#0e0e15',
  grafite: '#16161f',
  chumbo: '#262633',
  nevoa: '#9a98a8',
  osso: '#f4f1ea',
  faisca: '#05f5ff',
  rosa: '#ff2e7e',
  ambar: '#ffb22e',
  lima: '#b6ff3b',
  violeta: '#8b5cff',
};

const FONTS = {
  mono: ['Departure Mono', 'departure-mono.woff2'], // labels, HUD, BIOS (UPPERCASE)
  display: ['Pixelify Sans', 'pixelify-sans-600.woff2'], // titles
  arcade: ['Silkscreen', 'silkscreen.woff2'], // big arcade words and numbers
  text: ['Space Grotesk', 'space-grotesk.woff2'], // running text
};
export const F = Object.fromEntries(Object.entries(FONTS).map(([k, [name]]) => [k, `'${name}', monospace`]));

/** @font-face rules for the fonts an SVG uses: fonts('mono', 'display'). */
export function fonts(...keys) {
  return keys
    .map((k) => {
      const [name, file] = FONTS[k];
      const b64 = fs.readFileSync(path.join(ROOT, 'fonts', file)).toString('base64');
      return `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${b64}) format('woff2');}`;
    })
    .join('');
}

export function dataUri(file) {
  const ext = path.extname(file).slice(1);
  return `data:image/${ext};base64,${fs.readFileSync(path.join(ROOT, file)).toString('base64')}`;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function svg(w, h, body, { title = '', style = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${style}</style>
${body}
</svg>
`;
}

/** A rectangle with its four corners cut by one pixel step (the site's pixel button). */
export function pixelRect(x, y, w, h, p, attrs) {
  const d = `M${x + p} ${y}H${x + w - p}V${y + p}H${x + w}V${y + h - p}H${x + w - p}V${y + h}H${x + p}V${y + h - p}H${x}V${y + p}H${x + p}Z`;
  return `<path d="${d}" ${attrs}/>`;
}

/** The pixel arrow of the site's buttons (pointing right), w wide. */
export function pixelArrow(x, y, w, fill) {
  const u = w / 4;
  const cols = [10, 8, 6, 2].map((rows, i) => [i, (10 - rows) / 2, rows]);
  return cols.map(([i, top, rows]) => `<rect x="${x + i * u}" y="${y + top * u * 0.5}" width="${u}" height="${rows * u * 0.5}" fill="${fill}"/>`).join('');
}

/** The Bytecode mark (the B drawn as a controller) from its pixel grid; the spark pixels get class "spark". */
export function mark(x, y, px, ink = C.osso) {
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, 'art', 'marca-grade.json'), 'utf8'));
  let out = '';
  g.rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const v = row[c];
      let e = c;
      while (e < row.length && row[e] === v) e++;
      if (v !== '0') out += `<rect x="${x + c * px}" y="${y + r * px}" width="${(e - c) * px}" height="${px}" fill="${v === '2' ? C.faisca : ink}"${v === '2' ? ' class="spark"' : ''}/>`;
      c = e;
    }
  });
  return out;
}

/** Corner brackets (the site's viewfinder). */
export function brackets(x, y, w, h, arm, t, colour) {
  const L = (x1, y1, dx, dy) => `<rect x="${dx < 0 ? x1 + dx : x1}" y="${dy < 0 ? y1 + dy : y1}" width="${Math.abs(dx) || t}" height="${Math.abs(dy) || t}" fill="${colour}"/>`;
  return [
    L(x, y, arm, 0), L(x, y, 0, arm),
    L(x + w - arm, y, arm, 0), L(x + w - t, y, 0, arm),
    L(x, y + h - t, arm, 0), L(x, y + h - arm, 0, arm),
    L(x + w - arm, y + h - t, arm, 0), L(x + w - t, y + h - arm, 0, arm),
  ].join('');
}

/** Scanlines and a faint dot grid, the texture behind the site's sections. */
export const TEXTURE = `<defs>
<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#ffffff" opacity="0.025"/></pattern>
<pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><rect x="11" y="11" width="2" height="2" fill="#ffffff" opacity="0.05"/></pattern>
</defs>`;

/** Simple word wrap by character count (fine for the fonts used here). */
export function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) {
      lines.push(line.trim());
      line = w;
    } else line += ' ' + w;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

export function write(file, content) {
  fs.writeFileSync(path.join(ROOT, file), content);
  console.log(file.padEnd(28), (content.length / 1024).toFixed(1) + ' KB');
}
