#!/usr/bin/env node
/**
 * Lightweight, dependency-free regression checks for the static GitHub Pages app.
 * Run with: node scripts/audit-project.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const ignoredDirectories = new Set([".git", "node_modules"]);
const files = [];
const errors = [];
const warnings = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) walk(path.join(directory, entry.name));
    } else if (entry.isFile()) {
      files.push(path.join(directory, entry.name));
    }
  }
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function checkLocalReference(raw, baseDirectory, source) {
  const value = String(raw || "").trim();
  if (!value || value.startsWith("#") || value.startsWith("//")) return;
  if (/^(?:[a-z][a-z0-9+.-]*:)/i.test(value)) return;

  let target = value.split(/[?#]/, 1)[0];
  if (!target) return;

  if (target.startsWith("/")) {
    if (target.startsWith("/album-tablic/")) target = target.slice("/album-tablic/".length);
    else return;
  }

  let resolved = path.resolve(baseDirectory, decodeURIComponent(target));
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    errors.push(`Poza repozytorium: ${source} -> ${value}`);
    return;
  }
  if (!fs.existsSync(resolved)) errors.push(`Brak lokalnego zasobu: ${source} -> ${value}`);
}

function checkCssBraces(file) {
  const source = fs.readFileSync(file, "utf8");
  let depth = 0;
  let quote = null;
  let inComment = false;
  let escaped = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];

    if (inComment) {
      if (char === "*" && next === "/") { inComment = false; i += 1; }
      continue;
    }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (char === "\\") { escaped = true; continue; }
      if (char === quote) quote = null;
      continue;
    }
    if (char === "/" && next === "*") { inComment = true; i += 1; continue; }
    if (char === "'" || char === '"') { quote = char; continue; }
    if (char === "{") depth += 1;
    if (char === "}") {
      depth -= 1;
      if (depth < 0) {
        errors.push(`Nadmiarowy nawias zamykający CSS: ${relative(file)}`);
        return;
      }
    }
  }
  if (inComment || quote || depth !== 0) {
    errors.push(`Niezamknięty komentarz, tekst lub blok CSS: ${relative(file)} (bilans: ${depth})`);
  }
}

walk(root);
const htmlFiles = files.filter(file => file.endsWith(".html"));
const jsFiles = files.filter(file => file.endsWith(".js"));
const cssFiles = files.filter(file => file.endsWith(".css"));

let inlineScriptCount = 0;
let inlineStyleCount = 0;
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  const base = path.dirname(file);
  const markup = source.replace(/<script\\b[\\s\\S]*?<\\/script\\s*>/gi, "");
  const styleAttributeCount = [...markup.matchAll(/\\sstyle\\s*=\\s*(["']).*?\\1/gi)].length;
  const styleBlockCount = [...markup.matchAll(/<style\\b[\\s\\S]*?<\\/style\\s*>/gi)].length;
  inlineStyleCount += styleAttributeCount + styleBlockCount;
  if (styleAttributeCount || styleBlockCount) {
    errors.push("Style inline w " + relative(file) + ": atrybuty=" + styleAttributeCount + ", bloki=" + styleBlockCount);
  }
  for (const match of source.matchAll(/\\b(?:src|href)\\s*=\\s*(["'])(.*?)\\1/gi)) {
    checkLocalReference(match[2], base, relative(file));
  }

  let inlineIndex = 0;
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attributes = match[1] || "";
    if (/\bsrc\s*=/i.test(attributes)) continue;

    const typeMatch = attributes.match(/\btype\s*=\s*(["'])(.*?)\1/i);
    const type = (typeMatch?.[2] || "text/javascript").toLowerCase();
    if (!["text/javascript", "application/javascript", "text/ecmascript", "application/ecmascript", "module"].includes(type)) continue;

    const code = match[2];
    if (!code.trim()) continue;
    inlineIndex += 1;
    inlineScriptCount += 1;

    const args = type === "module"
      ? ["--check", "--input-type=module", "-"]
      : ["--check", "-"];
    const result = spawnSync(process.execPath, args, { input: code, encoding: "utf8" });
    if (result.status !== 0) {
      errors.push("Błąd składni JS inline: " + relative(file) + " (blok " + inlineIndex + ")\n" + (result.stderr || result.stdout || "").trim());
    }
  }
}

for (const file of cssFiles) {
  const source = fs.readFileSync(file, "utf8");
  checkCssBraces(file);
  for (const match of source.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)) {
    checkLocalReference(match[1] ?? match[2] ?? match[3], path.dirname(file), relative(file));
  }
}

for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    errors.push(`Błąd składni JS: ${relative(file)}\n${(result.stderr || result.stdout || "").trim()}`);
  }
}

const serviceWorker = path.join(root, "sw.js");
if (fs.existsSync(serviceWorker)) {
  const source = fs.readFileSync(serviceWorker, "utf8");
  const match = source.match(/const\s+APP_SHELL_FILES\s*=\s*\[([\s\S]*?)\]/);
  if (!match) {
    errors.push("Nie znaleziono tablicy APP_SHELL_FILES w sw.js");
  } else {
    for (const entry of match[1].matchAll(/["']([^"']+)["']/g)) {
      checkLocalReference(entry[1], root, "sw.js / APP_SHELL_FILES");
    }
  }
}

const themeFile = path.join(root, "css/theme-global.css");
if (fs.existsSync(themeFile)) {
  const theme = fs.readFileSync(themeFile, "utf8");
  const definitions = new Set([...theme.matchAll(/(--community-[\w-]+)\s*:/g)].map(match => match[1]));
  const used = new Set();
  for (const file of cssFiles) {
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(/var\((--community-[\w-]+)/g)) used.add(match[1]);
  }
  for (const token of used) {
    if (!definitions.has(token)) errors.push(`Brak definicji tokenu CSS: ${token}`);
  }
  for (const token of definitions) {
    if (!used.has(token)) warnings.push(`Nie używany token CSS: ${token}`);
  }
}

const manifestFile = path.join(root, "manifest.json");
if (fs.existsSync(manifestFile)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
    for (const icon of manifest.icons || []) checkLocalReference(icon.src, root, "manifest.json");
  } catch (error) {
    errors.push(`Niepoprawny manifest.json: ${error.message}`);
  }
}

console.log(`Kontrola statyczna: ${htmlFiles.length} HTML, ${cssFiles.length} CSS, ${jsFiles.length} JS oraz ${inlineScriptCount} skryptów inline; style inline: ${inlineStyleCount}.`);
for (const warning of warnings) console.warn(`OSTRZEŻENIE: ${warning}`);
for (const error of errors) console.error(`BŁĄD: ${error}`);
if (errors.length) {
  console.error(`Kontrola nieudana: ${errors.length} błędów.`);
  process.exitCode = 1;
} else {
  console.log("Kontrola zakończona: bez błędów.");
}
