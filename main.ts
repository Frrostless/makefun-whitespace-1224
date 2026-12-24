// Whitespace Squeezer: one in-place byte pass.
// A blank is 0x20 or 0x09 only; a line ends at 0x0A only. Every other
// byte passes through unchanged, so UTF-8 text, a BOM and Unicode
// spaces survive byte for byte. Runs between other bytes collapse to
// one space; runs at a line start or end vanish; newlines are kept
// exactly, including a missing final newline and an empty file.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const name = readdirSync(inputDir)
  .filter((f) => f.endsWith(".in"))
  .sort()[0];
if (!name) throw new Error("no .in file in input dir");
const buf = readFileSync(`${inputDir}/${name}`);

let write = 0;
let pendingSpace = false;
let atLineStart = true;
for (let read = 0; read < buf.length; read++) {
  const byte = buf[read];
  if (byte === 0x0a) {
    pendingSpace = false;
    atLineStart = true;
    buf[write++] = byte;
  } else if (byte === 0x20 || byte === 0x09) {
    if (!atLineStart) pendingSpace = true;
  } else {
    if (pendingSpace) {
      buf[write++] = 0x20;
      pendingSpace = false;
    }
    atLineStart = false;
    buf[write++] = byte;
  }
}

writeFileSync(
  `${outputDir}/${name.slice(0, -3)}.out`,
  buf.subarray(0, write),
);
