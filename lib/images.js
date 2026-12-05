// Renders the favicon PNGs and the 1200×630 link-preview cards at build time.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { Resvg } from "@resvg/resvg-js";
import { ttfFromWoff } from "./fonts.js";
import { icon, mainTag } from "./icons.js";

const require = createRequire(import.meta.url);
const fontFiles = [
  ...[
    "frank-ruhl-libre/700Bold/FrankRuhlLibre_700Bold",
    "noto-sans/500Medium/NotoSans_500Medium",
    "noto-sans/700Bold/NotoSans_700Bold",
  ].map((f) => require.resolve(`@expo-google-fonts/${f}.ttf`)),
  ttfFromWoff(require.resolve("@fontsource/caveat/files/caveat-latin-700-normal.woff")),
];
const font = { fontFiles, loadSystemFonts: false, defaultFontFamily: "Noto Sans" };
const COLORS = ["#9dbcc2", "#ffc40a", "#e9a58c", "#b9c79a"];
const PAPER = "#fffdf0";
const INK = "#1d1a17";
const ACCENT = "#a63a20";
// The same double underline as the homepage header.
const SWOOSH = "M4 17C90 7 220 3 396 9M70 21c80-6 160-8 250-6";
const SERIF = "Frank Ruhl Libre";
const HAND = "Caveat";

const render = (svg, options) => new Resvg(svg, { font, ...options }).render().asPng();
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (content, x, y, size, { weight = 700, fill = INK, family = "Noto Sans" } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(content)}</text>`;

function measure(content, size) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="200">${text(content, 0, 150, size, { family: SERIF })}</svg>`;
  return new Resvg(svg, { font }).getBBox()?.width ?? 0;
}

function wrap(content, size, width) {
  const lines = [];
  for (const word of String(content).split(/\s+/)) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && measure(joined, size) <= width) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

// Largest title size that fits in four lines without any line overflowing.
function fitTitle(title, width) {
  for (let size = 104; size > 56; size -= 8) {
    const lines = wrap(title, size, width);
    if (lines.length <= (size > 64 ? 3 : 4) && lines.every((l) => measure(l, size) <= width)) return { size, lines };
  }
  const lines = wrap(title, 56, width);
  return { size: 56, lines: lines.length > 4 ? [...lines.slice(0, 3), `${lines[3]}…`] : lines };
}

// A ruled, hole-punched index card with a drawing on it, like the cards on the site.
function noteCard({ x, y, width, height, color, tag, tilt = 0 }) {
  const rules = [];
  for (let line = y + 74; line < y + height - 20; line += 62) {
    rules.push(`<rect x="${x}" y="${line}" width="${width}" height="2" fill="#000" fill-opacity=".16"/>`);
  }
  const art = width * 0.68;
  const drawing = icon(tag)
    .replace('class="doodle"', `x="${x + (width - art) / 2}" y="${y + (height - art * 0.85) / 2 + 10}" width="${art}" height="${art * 0.85}"`)
    .replace("currentColor", INK)
    .replace('stroke-width="3"', 'stroke-width="4"');
  return `<g transform="rotate(${tilt} ${x + width / 2} ${y + height / 2})">
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="26" fill="${COLORS[color % COLORS.length]}"/>
    ${rules.join("")}
    <circle cx="${x + 36}" cy="${y + 36}" r="15" fill="${PAPER}"/>
    ${drawing}
  </g>`;
}

const wordmark = (content, x, y, size) => text(content, x, y, size, { family: HAND });

const frame = (content) =>
  render(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="${PAPER}"/>${content}
  </svg>`);

// The preview for the site as a whole: the handwritten name beside a spread of cards.
export function homeCard({ name, footer }) {
  const words = name.split(" ");
  const cards = [
    { x: 628, y: 48, tag: "pasta", color: 0, tilt: -4 },
    { x: 906, y: 66, tag: "cookies", color: 1, tilt: 3 },
    { x: 618, y: 330, tag: "bread", color: 3, tilt: 3 },
    { x: 898, y: 346, tag: "soup", color: 2, tilt: -3 },
  ];
  return frame(`
    <g transform="translate(0 40) rotate(-5 300 280)">
      ${words.map((word, i) => wordmark(word, 72 + i * 36, 220 + i * 160, 200)).join("")}
      <svg x="90" y="404" width="480" height="40" viewBox="0 0 400 24" preserveAspectRatio="none">
        <path d="${SWOOSH}" fill="none" stroke="${ACCENT}" stroke-width="5" stroke-linecap="round"/>
      </svg>
    </g>
    ${text(footer, 78, 576, 26, { weight: 500, fill: "#52564e" })}
    ${cards.map((c) => noteCard({ ...c, width: 250, height: 236 })).join("")}`);
}

// The preview for one recipe: its drawing on a card, and a large title.
export function recipeCard({ title, tags = [], name, footer, color = 0 }) {
  const { size, lines } = fitTitle(title, 600);
  const leading = size * 1.04;
  const top = 340 - ((lines.length - 1) * leading) / 2 + size * 0.25;
  return frame(`
    ${noteCard({ x: 40, y: 40, width: 470, height: 550, color, tag: mainTag(tags) })}
    ${wordmark(name, 560, 112, 64)}
    ${lines.map((l, i) => text(l, 558, top + i * leading, size, { family: SERIF })).join("")}
    ${text(footer, 560, 570, 26, { weight: 500, fill: "#52564e" })}`);
}

export async function writeImages(outDir, site, recipes) {
  const icon = await readFile(new URL("../src/assets/favicon.svg", import.meta.url));
  const footer = new URL(site.url).host;
  await mkdir(`${outDir}/og/recipes`, { recursive: true });

  for (const [name, size] of [["favicon-32.png", 32], ["apple-touch-icon.png", 180]]) {
    // iOS applies its own rounding, so the touch icon needs square corners.
    const source = size === 180 ? Buffer.from(icon.toString().replace('rx="14" ', "")) : icon;
    await writeFile(`${outDir}/${name}`, render(source.toString(), { fitTo: { mode: "width", value: size } }));
  }

  await writeFile(`${outDir}/og/default.png`, homeCard({ name: site.name, footer }));
  for (const [i, { slug, title, tags }] of recipes.entries()) {
    await writeFile(`${outDir}/og/recipes/${slug}.png`, recipeCard({ title, tags, name: site.name, footer, color: i }));
  }
}
