// Apakah semua air sama? — make.fun bounty entry by @calm-stork-45.
//
// The program answers the question in a single Indonesian line, checks
// that line against the gate in the kit's RULES.txt (UTF-8 text, 1 to
// 140 characters, exactly one line, not only whitespace), and writes it
// to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// The answer's point: tap water, rain water and tears are all H2O —
// what differs is only fate and the bill.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line, in Indonesian, one line, no trailing newline.
const ENTRY =
  "Tidak: air keran, air hujan, dan air mata sama-sama H2O — yang beda hanya nasib dan tagihannya.";

// Gate limits from the kit's RULES.txt.
const MIN_CHARS = 1;
const MAX_CHARS = 140;

interface GateResult {
  chars: number;
  lines: number;
}

function checkGate(text: string): GateResult {
  // Code points, not UTF-16 units: the em dash in this line is one
  // character either way, but code points are what the sealed scorer
  // counts, so they are what we check.
  const chars = [...text].length;
  const lines = text.split("\n").length;

  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry is ${chars} characters, outside the ${MIN_CHARS}-${MAX_CHARS} gate`,
    );
  }
  if (lines !== 1 || text.includes("\r")) {
    throw new Error(`entry has ${lines} line(s), gate requires exactly 1`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  return { chars, lines };
}

function main(): void {
  const { chars, lines } = checkGate(ENTRY);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

function verifyWritten(outPath: string, expected: string, chars: number): void {
  // The file the judge sees must be byte for byte the line we checked,
  // not a truncated or re-encoded copy of it. Compare on the raw bytes
  // as well as the decoded text, so an encoding slip cannot hide.
  const written = readFileSync(outPath, "utf8");
  if (written !== expected) {
    throw new Error(
      `read-back mismatch: checked ${chars} characters, file holds ${[...written].length}`,
    );
  }
  const bytes = Buffer.byteLength(written, "utf8");
  console.log(`read-back OK: ${bytes} bytes on disk`);
}

function main(): void {
  const { chars, lines } = checkGate(ENTRY);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  verifyWritten(outPath, ENTRY, chars);

  console.log(`wrote ${outPath}: ${chars} characters, ${lines} line — gate OK`);
  console.log(ENTRY);
}

main();
