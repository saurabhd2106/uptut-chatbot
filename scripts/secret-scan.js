#!/usr/bin/env node
/**
 * Simple secret scan: fail if likely API keys or private keys appear in tracked source.
 * Run in CI or pre-push. Excludes node_modules, .next, dist.
 */
const fs = require("fs");
const path = require("path");

const PATTERNS = [
  { name: "OpenAI-style key", re: /sk-[a-zA-Z0-9]{20,}/ },
  { name: "Google API key", re: /AIza[a-zA-Z0-9_-]{35}/ },
  { name: "Private key PEM", re: /-----BEGIN (RSA )?PRIVATE KEY-----/ },
];

const IGNORE_DIRS = new Set(["node_modules", ".next", "dist", ".git", "scripts"]);
const CHECK_EXT = /\.(ts|tsx|js|jsx|json|env|env\.local)$/;
const IGNORE_FILES = /(env\.example|\.env|\.example\.|README|TESTING)/;

const found = [];

function walk(dir, root = dir) {
  try {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      const rel = path.relative(root, p);
      if (IGNORE_DIRS.has(f)) continue;
      const stat = fs.statSync(p);
      if (stat.isDirectory()) walk(p, root);
      else if (CHECK_EXT.test(f) && !IGNORE_FILES.test(rel)) {
        const content = fs.readFileSync(p, "utf8");
        for (const { name, re } of PATTERNS) {
          if (re.test(content)) found.push({ file: rel, pattern: name });
        }
      }
    }
  } catch (_) {}
}

walk(".");
if (found.length > 0) {
  console.error("Possible secrets found:");
  found.forEach(({ file, pattern }) => console.error("  ", file, "->", pattern));
  process.exit(1);
}
console.log("Secret scan OK");
