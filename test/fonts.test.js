import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { unwrapWoff } from "../lib/fonts.js";

const require = createRequire(import.meta.url);

test("unpacks the handwriting font into TrueType", () => {
  const font = unwrapWoff(readFileSync(require.resolve("@fontsource/caveat/files/caveat-latin-700-normal.woff")));
  assert.equal(font.readUInt32BE(0), 0x00010000);
  assert.ok(font.readUInt16BE(4) > 5);
});

test("rejects other files", () => {
  assert.throws(() => unwrapWoff(Buffer.from("not a font at all")), /Not a WOFF/);
});
