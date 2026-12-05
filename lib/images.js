// Renders the favicon PNGs and the 1200×630 link-preview cards at build time.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { Resvg } from "@resvg/resvg-js";

const require = createRequire(import.meta.url);
const fontFiles = ["500Medium/NunitoSans_500Medium", "800ExtraBold/NunitoSans_800ExtraBold"].map((f) =>
  require.resolve(`@expo-google-fonts/nunito-sans/${f}.ttf`),
);
const font = { fontFiles, loadSystemFonts: false, defaultFontFamily: "Nunito Sans" };
const COLORS = ["#fcecbb", "#d5efdf", "#f9dde9", "#d8eafa"];
const WIDTH = 976;

const render = (svg, options) => new Resvg(svg, { font, ...options }).render().asPng();
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (content, x, y, size, weight, fill = "#221c19") =>
  `<text x="${x}" y="${y}" font-family="Nunito Sans" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(content)}</text>`;

function measure(content, size, weight) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="200">${text(content, 0, 150, size, weight)}</svg>`;
  return new Resvg(svg, { font }).getBBox()?.width ?? 0;
}

function wrap(content, size, weight) {
  const lines = [];
  for (const word of String(content).split(/\s+/)) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && measure(joined, size, weight) <= WIDTH) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

function clamp(lines, max) {
  if (lines.length <= max) return lines;
  return [...lines.slice(0, max - 1), `${lines[max - 1].replace(/[.,;:]$/, "")}…`];
}

// Largest title size that fits in two lines without any line overflowing.
function fitTitle(title) {
  for (let size = 96; size > 56; size -= 8) {
    const lines = wrap(title, size, 800);
    if (lines.length <= (size > 80 ? 1 : 2) && lines.every((l) => measure(l, size, 800) <= WIDTH)) return { size, lines };
  }
  return { size: 56, lines: clamp(wrap(title, 56, 800), 2) };
}

export function card({ title, description = "", label = "", footer = "", color = 0 }, icon) {
  const { size, lines } = fitTitle(title);
  const top = 150 + size;
  const body = clamp(wrap(description, 34, 500), 2);
  const bodyTop = top + (lines.length - 1) * size * 1.08 + 76;
  return render(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="${COLORS[color % COLORS.length]}"/>
    <rect x="40" y="40" width="1120" height="550" rx="32" fill="#fffdf8"/>
    <image x="112" y="88" width="64" height="64" href="data:image/svg+xml;base64,${icon.toString("base64")}"/>
    ${text(label.toUpperCase(), 196, 131, 28, 800, "#b23a1e")}
    ${lines.map((l, i) => text(l, 112, top + 40 + i * size * 1.08, size, 800)).join("")}
    ${body.map((l, i) => text(l, 112, bodyTop + 40 + i * 46, 34, 500, "#665b53")).join("")}
    ${text(footer, 112, 546, 28, 800)}
  </svg>`);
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

  await writeFile(
    `${outDir}/og/default.png`,
    card({ title: "What are we cooking?", description: site.description, label: site.name, footer }, icon),
  );
  for (const [i, { slug, title, description, tags = [] }] of recipes.entries()) {
    await writeFile(
      `${outDir}/og/recipes/${slug}.png`,
      card({ title, description, label: tags.join("  ·  ") || site.name, footer, color: i }, icon),
    );
  }
}
