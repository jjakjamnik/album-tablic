#!/usr/bin/env node
/**
 * Lightweight, dependency-free regression checks for the static GitHub Pages app.
 * Run with: node scripts/audit-project.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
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

for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  const base = path.dirname(file);
  for (const match of source.matchAll(/\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi)) {
    checkLocalReference(match[2], base, relative(file));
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

const communityHelperFile = path.join(root, "js/community-data.js");
if (fs.existsSync(communityHelperFile)) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(communityHelperFile, "utf8"), sandbox, {
    filename: "js/community-data.js"
  });
  const community = sandbox.window.AlbumCommunityData;

  if (!community) {
    errors.push("Nie zainicjalizowano window.AlbumCommunityData");
  } else {
    const sampleRelations = [
      { requester_id: "user-1", recipient_id: "friend-1" },
      { requester_id: "friend-2", recipient_id: "user-1" },
      { requester_id: "user-1", recipient_id: "friend-1" }
    ];
    const ids = Array.from(community.otherUserIds(sampleRelations, "user-1"));
    if (JSON.stringify(ids) !== JSON.stringify(["friend-1", "friend-2"])) {
      errors.push("Niepoprawne mapowanie lub usuwanie duplikatów ID znajomych");
    }
    if (community.otherUserId(sampleRelations[0], "user-1") !== "friend-1") {
      errors.push("Niepoprawne mapowanie pojedynczego ID znajomego");
    }

    const queryCalls = [];
    const query = {
      select(value) { queryCalls.push(["select", value]); return this; },
      or(value) { queryCalls.push(["or", value]); return this; },
      eq(key, value) { queryCalls.push(["eq", key, value]); return this; },
      order(key, value) { queryCalls.push(["order", key, value]); return this; }
    };
    const queryClient = { from(table) { queryCalls.push(["from", table]); return query; } };
    const builtQuery = community.acceptedConnectionsQuery(queryClient, "user-1", {
      select: "id,requester_id,recipient_id,status,created_at",
      orderByCreatedAt: true
    });
    const expectedQueryCalls = [
      ["from", "friend_connections"],
      ["select", "id,requester_id,recipient_id,status,created_at"],
      ["or", "requester_id.eq.user-1,recipient_id.eq.user-1"],
      ["eq", "status", "accepted"],
      ["order", "created_at", { ascending: false }]
    ];
    if (builtQuery !== query || JSON.stringify(queryCalls) !== JSON.stringify(expectedQueryCalls)) {
      errors.push("Zapytanie o zaakceptowane relacje nie zachowuje oczekiwanych filtrów i sortowania");
    }

    const profileRows = [{ user_id: "friend-1", username: "test" }];
    const profileCalls = [];
    const profileQuery = {
      select(value) { profileCalls.push(["select", value]); return this; },
      in(key, values) {
        profileCalls.push(["in", key, values]);
        return Promise.resolve({ data: profileRows, error: null });
      }
    };
    const profileClient = {
      from(table) { profileCalls.push(["from", table]); return profileQuery; }
    };
    const profiles = await community.loadProfiles(
      profileClient,
      ["friend-1", "friend-1"],
      "user_id,username"
    );
    if (JSON.stringify(profiles) !== JSON.stringify(profileRows) ||
        JSON.stringify(profileCalls) !== JSON.stringify([
          ["from", "account_profiles"],
          ["select", "user_id,username"],
          ["in", "user_id", ["friend-1"]]
        ])) {
      errors.push("Zapytanie o profile nie zachowuje selekcji lub deduplikacji ID");
    }
    const callsBeforeEmpty = profileCalls.length;
    const emptyProfiles = await community.loadProfiles(profileClient, [], "user_id,username");
    if (emptyProfiles.length !== 0 || profileCalls.length !== callsBeforeEmpty) {
      errors.push("Pusta lista znajomych powinna pomijać zapytanie o profile");
    }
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

console.log(`Kontrola statyczna: ${htmlFiles.length} HTML, ${cssFiles.length} CSS, ${jsFiles.length} JS.`);
for (const warning of warnings) console.warn(`OSTRZEŻENIE: ${warning}`);
for (const error of errors) console.error(`BŁĄD: ${error}`);
if (errors.length) {
  console.error(`Kontrola nieudana: ${errors.length} błędów.`);
  process.exitCode = 1;
} else {
  console.log("Kontrola zakończona: bez błędów.");
}
