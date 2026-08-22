import test from "node:test";
import assert from "node:assert/strict";

import { parseArgs, parsePackage, parseSize, unitGrams } from "../src/parse.ts";
import { cheapest, formatTable, rank, savings } from "../src/compare.ts";

test("parseSize handles metric and imperial units", () => {
  assert.equal(parseSize("500g"), 500);
  assert.equal(parseSize("1kg"), 1000);
  assert.equal(parseSize("500 g"), 500);
  assert.ok(Math.abs(parseSize("1lb") - 453.59237) < 1e-6);
});

test("parseSize rejects unknown units", () => {
  assert.throws(() => parseSize("1 stone"), /bad size/);
});

test("parsePackage splits size and price", () => {
  const pkg = parsePackage("500g:2.49");
  assert.equal(pkg.grams, 500);
  assert.equal(pkg.price, 2.49);
  assert.equal(pkg.label, "500g:2.49");
});

test("parsePackage rejects a missing price", () => {
  assert.throws(() => parsePackage("500g"), /expected size:price/);
});

test("unitGrams scales the denominator", () => {
  assert.equal(unitGrams("100g"), 100);
  assert.equal(unitGrams("1kg"), 1000);
  assert.throws(() => unitGrams("cup"), /bad unit/);
});

test("parseArgs collects pairs and flags", () => {
  const options = parseArgs(["--unit", "1kg", "--json", "500g:2.49", "1kg:4.20"]);
  assert.equal(options.unit, "1kg");
  assert.equal(options.json, true);
  assert.equal(options.packages.length, 2);
});

test("parseArgs needs two packages", () => {
  assert.throws(() => parseArgs(["500g:2.49"]), /at least two/);
});

test("parseArgs rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--fast", "1kg:4.20", "2kg:8.00"]), /unknown flag/);
});

test("rank orders by unit price", () => {
  const rows = rank([parsePackage("500g:2.49"), parsePackage("1kg:4.20")]);
  assert.equal(rows[0].label, "1kg:4.20");
  assert.ok(Math.abs(rows[0].perUnitValue - 0.42) < 1e-9);
});

test("rank keeps input order for equal prices", () => {
  const rows = rank([parsePackage("1kg:4.00"), parsePackage("2kg:8.00")]);
  assert.equal(rows[0].label, "1kg:4.00");
  assert.equal(rows[1].label, "2kg:8.00");
});

test("cheapest returns null when nothing to compare", () => {
  assert.equal(cheapest([]), null);
});

test("savings compares best and worst rows", () => {
  const rows = rank([parsePackage("500g:2.49"), parsePackage("1kg:4.20")]);
  assert.ok(Math.abs(savings(rows) - 15.66) < 0.1);
});

test("formatTable prints a header and one row per package", () => {
  const rows = rank([parsePackage("500g:2.49"), parsePackage("1kg:4.20")]);
  const lines = formatTable(rows, "100g").split("\n");
  assert.equal(lines.length, 3);
  assert.match(lines[0], /per 100g/);
});
