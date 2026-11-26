import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 200;

function entryLine(): string {
  return 'Ping Floyd \u2014 hit "Another Brick in the Firewall" has been No. 1 for 300 years. Their drummer is a router: he only plays when the Wi-Fi goes down.';
}

function validateLine(line: string): void {
  // Count Unicode code points, matching the competition's character cap.
  const charCount = [...line].length;
  if (charCount === 0 || charCount > MAX_CHARS) {
    throw new Error(`entry line must be 1-${MAX_CHARS} characters, got ${charCount}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line without newlines");
  }
  if (line !== line.trim()) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
}

function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function main(): void {
  const line = entryLine();
  validateLine(line);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8");

  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== line) {
    throw new Error("read-back verification failed: file content differs from entry line");
  }

  console.log(`entry.txt written (${[...readBack].length} chars)`);
  console.log(`sha256: ${sha256Hex(readBack)}`);
}

main();
