"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "js/plate-system/registry.js"), "utf8"), context);

for (const code of ["gb", "ch", "tr"]) {
  const file = path.join(root, "js/plate-system/countries", code, "plate.js");
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context);
}

function countryNumber(code) {
  return JSON.parse(JSON.stringify(context.window.PlateSystem.get(code).number));
}

test("GB number typography is fully defined in its country config", () => {
  assert.deepEqual(countryNumber("GB"), {
    fontFamily: '"Arial Narrow", "DIN1451", Arial, sans-serif',
    fontSize: 19,
    mobileFontSize: 18,
    fontWeight: 700,
    letterSpacing: ".35px",
    transform: "scaleX(.90)"
  });
});

test("CH number typography is fully defined in its country config", () => {
  assert.deepEqual(countryNumber("CH"), {
    fontFamily: 'Arial, "Helvetica Neue", sans-serif',
    fontSize: 20,
    fontWeight: 700,
    letterSpacing: ".45px"
  });
});

test("TR number typography keeps FE-Schrift light and aligns the region prefix", () => {
  assert.deepEqual(countryNumber("TR"), {
    fontFamily: '"FE-Schrift", "DIN1451", Arial, sans-serif',
    fontSize: 20,
    mobileFontSize: 18,
    regionPrefixFontSize: 20,
    minFontSize: 8,
    fontWeight: 400,
    letterSpacing: "0.1px",
    wordSpacing: "0.35em",
    transform: "scaleX(0.88)",
    color: "#101010",
    paddingLeft: 4,
    paddingRight: 3
  });
});

test("renderer supports configured transforms and legacy CSS has no GB/CH/TR number overrides", () => {
  const renderer = fs.readFileSync(path.join(root, "js/plate-system/renderer.js"), "utf8");
  const legacyCss = ["plates/plates.css", "plates/plates-redesign-v2.css", "plates/plate-system.css"]
    .map(file => fs.readFileSync(path.join(root, "css", file), "utf8"))
    .join("\n");
  assert.match(renderer, /if \(numberStyle\.transform\) setImportant\(number, "transform", numberStyle\.transform\);/);
  assert.match(renderer, /setImportant\(number, "word-spacing", numberStyle\.wordSpacing \|\| "normal"\);/);
  assert.match(renderer, /match\[2\] \+ " ".repeat\(extraSeparatorSpaces\)/);
  for (const code of ["gb", "ch", "tr"]) {
    assert.ok(["approved", "updated"].includes(context.window.PlateSystem.get(code).status));
    assert.doesNotMatch(legacyCss, new RegExp("\\.plate\\.plate-" + code + " \\.plate-number"));
  }
});
