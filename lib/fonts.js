// resvg reads TrueType but not WOFF, and the handwriting font ships only as web fonts.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateSync } from "node:zlib";

// Unpacks a WOFF 1.0 file into the TrueType/OpenType font inside it.
export function unwrapWoff(woff) {
  if (woff.toString("latin1", 0, 4) !== "wOFF") throw new Error("Not a WOFF file");
  const count = woff.readUInt16BE(12);
  const header = Buffer.alloc(12 + count * 16);
  const power = Math.floor(Math.log2(count));
  woff.copy(header, 0, 4, 8);
  header.writeUInt16BE(count, 4);
  header.writeUInt16BE(2 ** power * 16, 6);
  header.writeUInt16BE(power, 8);
  header.writeUInt16BE((count - 2 ** power) * 16, 10);

  const tables = [];
  let position = header.length;
  for (let i = 0; i < count; i++) {
    const entry = 44 + i * 20;
    const [offset, packed, length] = [4, 8, 12].map((n) => woff.readUInt32BE(entry + n));
    const raw = woff.subarray(offset, offset + packed);
    const table = Buffer.alloc(Math.ceil(length / 4) * 4);
    (packed < length ? inflateSync(raw) : raw).copy(table);
    woff.copy(header, 12 + i * 16, entry, entry + 4);
    woff.copy(header, 16 + i * 16, entry + 16, entry + 20);
    header.writeUInt32BE(position, 20 + i * 16);
    header.writeUInt32BE(length, 24 + i * 16);
    tables.push(table);
    position += table.length;
  }
  return Buffer.concat([header, ...tables]);
}

export function ttfFromWoff(path) {
  const out = join(mkdtempSync(join(tmpdir(), "font-")), "font.ttf");
  writeFileSync(out, unwrapWoff(readFileSync(path)));
  return out;
}
