// Fails when the built site contains a phone number or a home address
// (DoD #9, docs/decisions.md D19). Scans text files and the text of every PDF
// (via `pdftotext` from poppler-utils). Run after `pnpm build`:
//   node scripts/check-pii.mjs [dir]   (default: dist)
// This is a safety net: check CV PDFs before they are committed.

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";

const root = process.argv[2] ?? "dist";

const TEXT_EXTENSIONS = new Set([
  ".html",
  ".xml",
  ".txt",
  ".json",
  ".yml",
  ".yaml",
  ".md",
  ".svg",
  ".webmanifest",
]);

/** Phone numbers need at least this many digits, so dates and years never match. */
const MIN_PHONE_DIGITS = 9;

const patterns = [
  // International: +49 162 1234567, +90 (532) 123 45 67
  { kind: "phone", regex: /\+\d{1,3}[\s./-]?(?:\(0?\d{1,5}\)|\d{1,5})(?:[\s./-]?\d{2,}){1,4}/g },
  // National: 0162 1234567, 0371/123456
  { kind: "phone", regex: /\b0\d{2,4}[\s/-]?\d{3,}(?:[\s-]\d{2,})*/g },
  // German street + house number: Musterstraße 12, Am Ring 3a
  {
    kind: "address",
    regex:
      /\b\p{Lu}[\p{L}-]*(?:straße|strasse|str\.|weg|gasse|platz|allee|ring|damm)\s?\d{1,4}[a-z]?\b/gu,
  },
  // German postal code + city: 09111 Chemnitz
  { kind: "address", regex: /\b\d{5}\s+\p{Lu}\p{Ll}{2,}/gu },
  // Turkish address parts: Mahallesi, Sokak, Caddesi, No: 12
  {
    kind: "address",
    regex: /\b(?:Mahallesi|Mah\.|Sokak|Sok\.|Caddesi|Cad\.|Bulvarı)(?=\s)|\bNo:\s?\d+/gu,
  },
];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

function pdfText(file) {
  try {
    return execFileSync("pdftotext", ["-enc", "UTF-8", file, "-"], { encoding: "utf8" });
  } catch (error) {
    if (error.code === "ENOENT") {
      console.error(
        "pdftotext not found: install poppler-utils (e.g. apt-get install poppler-utils).",
      );
      process.exit(2);
    }
    throw error;
  }
}

function findings(text) {
  const found = [];
  for (const { kind, regex } of patterns) {
    for (const match of text.matchAll(regex)) {
      const value = match[0].trim();
      if (kind === "phone" && value.replace(/\D/g, "").length < MIN_PHONE_DIGITS) continue;
      found.push({ kind, value });
    }
  }
  return found;
}

let scanned = 0;
const problems = [];

for (const file of walk(root)) {
  const ext = extname(file).toLowerCase();
  let text;
  if (ext === ".pdf") text = pdfText(file);
  else if (TEXT_EXTENSIONS.has(ext)) text = readFileSync(file, "utf8");
  else continue;

  scanned++;
  for (const { kind, value } of findings(text)) {
    problems.push(`${relative(root, file)}: possible ${kind}: "${value}"`);
  }
}

if (problems.length > 0) {
  console.error(`Personal data check failed (${problems.length} finding(s)):`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error("Remove it from the file (and from Git history if it was committed, see D19).");
  process.exit(1);
}

console.log(
  `Personal data check passed: ${scanned} file(s) in ${root}/, no phone or address found.`,
);
