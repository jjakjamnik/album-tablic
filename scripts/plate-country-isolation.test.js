"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const countriesRoot = path.join(root, "js/plate-system/countries");
const FROZEN_BLOB_SHA = Object.freeze({
  at: "d66254dc7c541c31a68ad946b25365447b4aadf3",
  kz: "3c2a5f6982a3deff9f2c3b7f1e2bb29ad964f98b",
  md: "b26939255a7f34bbafd60000eeb920cb7f81dadb",
  no: "824a00991d26d4604d4d3a397fc3212cbe525d50",
  pl: "11ac8ff4bbb68299b0a3154f203a69cbbc9e14d0",
  ua: "7fae177280eb300390cd6e254ce3ffb9be2293a5",
  uz: "7b4af5897d771d12e165b716d1caeeb4bbb13792"
});

function gitBlobSha(content) {
  const body = Buffer.from(content, "utf8");
  const header = Buffer.from("blob " + body.length + "\0", "utf8");
  return crypto.createHash("sha1").update(Buffer.concat([header, body])).digest("hex");
}

test("seven frozen country configurations remain byte-for-byte unchanged", () => {
  for (const [code, expectedSha] of Object.entries(FROZEN_BLOB_SHA)) {
    const file = path.join(countriesRoot, code, "plate.js");
    const content = fs.readFileSync(file, "utf8");
    assert.equal(gitBlobSha(content), expectedSha, code.toUpperCase() + " must remain frozen");
  }
});

test("every country file registers exactly its own ISO code once", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, "js/plate-system/registry.js"), "utf8"), context);
  const folders = fs.readdirSync(countriesRoot).filter(name =>
    fs.statSync(path.join(countriesRoot, name)).isDirectory()
  ).sort();

  for (const code of folders) {
    const file = path.join(countriesRoot, code, "plate.js");
    assert.ok(fs.existsSync(file), "Missing plate.js for " + code);
    const source = fs.readFileSync(file, "utf8");
    const registrations = [...source.matchAll(/PlateSystem\.register\(["']([A-Z]{2})["']/g)];
    assert.equal(registrations.length, 1, code + " must have one registration");
    assert.equal(registrations[0][1].toLowerCase(), code, code + " must register its own code");
    vm.runInNewContext(source, context, { filename: file });
  }

  assert.equal(context.window.PlateSystem.list().length, folders.length);
  assert.equal(new Set(context.window.PlateSystem.list()).size, folders.length);
});

test("country-only spacing features are opt-in and do not require country branches", () => {
  const renderer = fs.readFileSync(path.join(root, "js/plate-system/renderer.js"), "utf8");
  assert.match(renderer, /if \(numberStyle\.wordSpacing !== undefined\)/);
  assert.match(renderer, /layout\.separatorExtraSpaces/);
  assert.doesNotMatch(renderer, /countryCode\s*===\s*["'](?:BE|TR|RO|UZ)["']/);
});

test("BE, TR and RO drafts stay isolated in workshop and are not loaded by the album", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, "js/plate-system/registry.js"), "utf8"), context);
  const albumHtml = fs.readFileSync(path.join(root, "album.html"), "utf8");

  for (const code of ["be", "tr", "ro"]) {
    const file = path.join(root, "js/plate-system/workshop", code, "plate.js");
    const source = fs.readFileSync(file, "utf8");
    const registrations = [...source.matchAll(/PlateSystem\\.register\\(["']([A-Z]{2})["']/g)];
    assert.equal(registrations.length, 1, code + " draft must have one registration");
    assert.equal(registrations[0][1].toLowerCase(), code);
    vm.runInNewContext(source, context, { filename: file });
    assert.equal(context.window.PlateSystem.get(code.toUpperCase()).status, "draft");
    assert.ok(!albumHtml.includes("plate-system/workshop/" + code + "/plate.js"));
  }
});
