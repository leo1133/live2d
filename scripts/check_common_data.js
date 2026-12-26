#!/usr/bin/env node
/**
 * Generic Common Data Reuse Checker (Rule of Two)
 * Detects duplicated message/label literals across >= 2 screen test-data files
 * or literals already defined in src/test-data/common/commonMessages.js.
 * Project-agnostic: contains zero screen-specific logic.
 */

import fs from "fs";
import path from "path";

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, process.argv[2] || "src/test-data");
const COMMON_DIR = path.join(DATA_DIR, "common");

function collectFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === COMMON_DIR) continue;
      out.push(...collectFiles(full));
    } else if (entry.isFile() && /Data\.js$/.test(entry.name) && !/^api/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

function extractMessageStrings(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  const found = new Set();
  // Match full single-quoted or double-quoted string values cleanly (no truncation on nested quotes)
  const regex = /^\s*[a-zA-Z0-9_]+\s*:\s*(?:"([^"\n]{8,})"|'([^'\n]{8,})')/gm;
  let m;
  while ((m = regex.exec(content)) !== null) {
    const val = (m[1] ?? m[2] ?? "").trim();
    // Skip CSS selectors, URLs, file paths
    if (
      /^[.#/\[a-zA-Z0-9_-]+$/.test(val) ||
      /^(input|select|button|nav|a|div|span|table|tbody|thead|tr|td|th|main|form|textarea|img|li|ul|p|h[1-6])\b/.test(val) ||
      val.startsWith(".") ||
      val.startsWith("[") ||
      val.startsWith("http") ||
      val.includes("src/")
    ) {
      continue;
    }
    found.add(val);
  }
  return found;
}

const commonMsgFile = path.join(COMMON_DIR, "commonMessages.js");
const commonValues = fs.existsSync(commonMsgFile) ? extractMessageStrings(commonMsgFile) : new Set();

const files = collectFiles(DATA_DIR);
const valueToFiles = new Map();

for (const file of files) {
  const rel = path.relative(ROOT_DIR, file);
  for (const val of extractMessageStrings(file)) {
    if (!valueToFiles.has(val)) valueToFiles.set(val, []);
    valueToFiles.get(val).push(rel);
  }
}

let warnings = 0;
for (const [val, fileList] of valueToFiles.entries()) {
  if (commonValues.has(val)) {
    warnings++;
    console.log(`[WARN] Already in commonMessages.js -> reuse COMMON_MESSAGES instead of redeclaring:`);
    console.log(`  "${val}" in: ${fileList.join(", ")}`);
  } else if (fileList.length >= 2) {
    warnings++;
    console.log(`[WARN] Duplicated across ${fileList.length} screens (Rule of Two) -> consider moving to src/test-data/common/:`);
    console.log(`  "${val}" in: ${fileList.join(", ")}`);
  }
}

console.log(`\n[lint:data] Scanned ${files.length} screen data file(s): ${warnings} duplication warning(s).`);

// Also scan API test-data files for common reuse violations (hardcoded endpoint / Bearer token)
function collectApiDataFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === COMMON_DIR) continue;
      out.push(...collectApiDataFiles(full));
    } else if (entry.isFile() && /^api.*Data\.js$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

const apiFiles = collectApiDataFiles(DATA_DIR);
let apiWarnings = 0;
for (const file of apiFiles) {
  const rel = path.relative(ROOT_DIR, file);
  const content = fs.readFileSync(file, "utf-8");
  if (/^\s*endpoint\s*:\s*["'`]\//m.test(content)) {
    apiWarnings++;
    console.log(`[WARN] Hardcoded endpoint in ${rel} -> import from src/config/endpoint.js (ENDPOINTS)`);
  }
  if (/Authorization\s*:\s*["'`]Bearer\s+[^"'`]+["'`]/m.test(content)) {
    apiWarnings++;
    console.log(`[WARN] Hardcoded Bearer token in ${rel} -> reuse testTokens / invalidAuthHeader from src/test-data/common/commonApiData.js`);
  }
  if (/^\s*testMatrix\s*:\s*\[/m.test(content)) {
    apiWarnings++;
    console.log(`[WARN] Inline testMatrix array in ${rel} -> move test cases to src/test-data/csv/*.csv and load via csvPath + csvHelper.js`);
  }
}
console.log(`[lint:data] Scanned ${apiFiles.length} API data file(s): ${apiWarnings} common-reuse warning(s).`);
