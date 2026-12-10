import test from "node:test";
import assert from "node:assert/strict";

import { main } from "../src/cli.ts";

test("main exits 2 on a bad size", () => {
  assert.equal(main(["1 stone:2.49", "1kg:4.20"]), 2);
});

test("main exits 2 on a single package", () => {
  assert.equal(main(["1kg:4.20"]), 2);
});

test("main exits 0 on --help", () => {
  assert.equal(main(["--help"]), 0);
});
