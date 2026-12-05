const GLYPHS = { "¼": 1 / 4, "½": 1 / 2, "¾": 3 / 4, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8 };
const G = Object.keys(GLYPHS).join("");
// Mixed number, fraction, decimal or whole number, optionally with a unicode fraction.
const NUM = `(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?(?:\\s*[${G}])?|[${G}])`;
const LEADING = new RegExp(`^(${NUM})(?:(\\s*(?:-|–|to)\\s*)(${NUM}))?`);

function parse(text) {
  let total = 0;
  const rest = text.replace(new RegExp(`[${G}]`), (g) => ((total += GLYPHS[g]), ""));
  for (const part of rest.trim().split(/\s+/).filter(Boolean)) {
    const [n, d] = part.split("/").map(Number);
    total += d ? n / d : n;
  }
  return total;
}

export function format(value) {
  const whole = Math.floor(value);
  const frac = value - whole;
  const options = [[0, ""], [1 / 8, "⅛"], [1 / 4, "¼"], [1 / 3, "⅓"], [3 / 8, "⅜"], [1 / 2, "½"], [5 / 8, "⅝"], [2 / 3, "⅔"], [3 / 4, "¾"], [7 / 8, "⅞"], [1, ""]];
  const [v, glyph] = options.find(([v]) => Math.abs(frac - v) < 0.02) ?? [];
  if (v === undefined || (value > 0 && whole + v === 0)) return String(Number(value.toPrecision(value >= 100 ? 4 : 2)));
  const n = v === 1 ? whole + 1 : whole;
  return glyph ? `${n || ""}${n ? " " : ""}${glyph}` : String(n);
}

// Scales only the quantity (or range) at the start of an ingredient line.
export function scaleIngredient(line, factor) {
  if (factor === 1) return line;
  return line.replace(LEADING, (_, a, sep, b) =>
    format(parse(a) * factor) + (b ? sep + format(parse(b) * factor) : ""),
  );
}
