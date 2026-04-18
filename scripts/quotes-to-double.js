/**
 * Convert single-quoted strings to double-quoted in .ts, .tsx, .js files.
 * Skips: content/ (customer-facing text), node_modules, dist, .md files.
 * Handles: '...', '...\'...', and escapes " inside when converting.
 */
const fs = require("fs");
const path = require("path");

function convertFile(filePath) {
  let src = fs.readFileSync(filePath, "utf8");
  let out = "";
  let i = 0;
  const n = src.length;

  while (i < n) {
    const ch = src[i];

    // Double-quoted string: keep as-is, skip to end
    if (ch === "\"") {
      out += ch;
      i++;
      while (i < n) {
        const c = src[i];
        out += c;
        if (c === "\\") {
          i++;
          if (i < n) {
            out += src[i];
            i++;
          }
        } else if (c === "\"") {
          i++;
          break;
        } else {
          i++;
        }
      }
      continue;
    }

    // Single-quoted string: convert to double-quoted
    if (ch === "'") {
      out += "\"";
      i++;
      while (i < n) {
        const c = src[i];
        if (c === "\\") {
          i++;
          if (i < n) {
            const next = src[i];
            if (next === "'") {
              out += "'"; // \' in single string -> ' in double string
            } else {
              out += "\\" + next;
            }
            i++;
          }
        } else if (c === "'") {
          out += "\"";
          i++;
          break;
        } else if (c === "\"") {
          out += "\\\"";
          i++;
        } else {
          out += c;
          i++;
        }
      }
      continue;
    }

    // Template literal: keep as-is (don't touch `...`)
    if (ch === "`") {
      out += ch;
      i++;
      while (i < n) {
        const c = src[i];
        out += c;
        if (c === "\\") {
          i++;
          if (i < n) {
            out += src[i];
            i++;
          }
        } else if (c === "`") {
          i++;
          break;
        } else {
          i++;
        }
      }
      continue;
    }

    // Line comment: keep until EOL (include the newline)
    if (ch === "/" && src[i + 1] === "/") {
      while (i < n) {
        out += src[i];
        i++;
        if (src[i - 1] === "\n") break;
      }
      continue;
    }

    // Block comment: keep until */
    if (ch === "/" && src[i + 1] === "*") {
      out += "/*";
      i += 2;
      while (i < n - 1) {
        if (src[i] === "*" && src[i + 1] === "/") {
          out += "*/";
          i += 2;
          break;
        }
        out += src[i];
        i++;
      }
      continue;
    }

    out += ch;
    i++;
  }

  if (out !== src) {
    fs.writeFileSync(filePath, out, "utf8");
    return true;
  }
  return false;
}

function walk(dir, extList, skipDirs) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let changed = 0;
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!skipDirs.includes(e.name)) {
        changed += walk(full, extList, skipDirs);
      }
    } else if (extList.some((ext) => e.name.endsWith(ext))) {
      if (convertFile(full)) changed++;
    }
  }
  return changed;
}

const root = path.join(__dirname, "..");
const skipDirs = ["node_modules", "dist", "release", ".git"];
const extList = [".ts", ".tsx", ".js"];

// Only src/ and root config files; exclude content/
let total = 0;

["src", "scripts"].forEach((dir) => {
  const d = path.join(root, dir);
  if (fs.existsSync(d)) total += walk(d, extList, skipDirs);
});

// Root config files
["tailwind.config.js", "electron.vite.config.ts", "postcss.config.js"].forEach((name) => {
  const f = path.join(root, name);
  if (fs.existsSync(f) && convertFile(f)) total++;
});

console.log("Converted", total, "files.");
