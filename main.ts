// Entry for make.fun's "One-Line Tech Roast" bounty
// (u-hamsyh-one-line-tech-roast-9db19b54).
// Writes exactly one line — a roast of technology / AI —
// to /output/entry.txt, with no trailing newline, so the file's length
// is exactly the line's length (102 characters, within the 1-160 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const ROAST =
  "My AI assistant apologized for being slow, then spent twice as long writing the apology as the answer.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 160 characters, not only whitespace.
if (ROAST.length < 1 || ROAST.length > 160 || ROAST.trim() === "") {
  throw new Error(
    `Roast must be 1-160 non-whitespace characters, got ${ROAST.length}`,
  );
}
if (ROAST.includes("\n") || ROAST.includes("\r")) {
  throw new Error("Roast must be a single line");
}
// The entry is plain English: reject any non-ASCII character so the
// character count and the byte count can never disagree, and so the
// gate's length check reads the same value in characters and bytes.
if (/[^\x00-\x7F]/.test(ROAST)) {
  throw new Error("Roast must be ASCII-only");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, ROAST, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

// Verify what landed on disk by comparing raw bytes, not decoded
// text: the file must be exactly the entry's UTF-8 bytes, no trailing
// newline, no BOM, no encoding surprise.
const written = readFileSync(OUTPUT_PATH);
const expected = Buffer.from(ROAST, "utf8");
if (written.length !== expected.length || !written.equals(expected)) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}

console.log(`Wrote ${written.length}-byte entry to ${OUTPUT_PATH}`);
