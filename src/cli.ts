#!/usr/bin/env node
import { pathToFileURL } from "node:url";

import type { CliOptions } from "./parse.ts";
import { parseArgs } from "./parse.ts";
import { cheapest, formatTable, rank, savings } from "./compare.ts";

const USAGE = [
  "usage: unitprice [--unit <size>] [--json] <size:price> <size:price> ...",
  "",
  "  --unit <size>  comparison denominator, default 100g",
  "  --json         print ranked rows as JSON",
  "  -h, --help     show this message",
].join("\n");

export function main(argv: string[]): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`unitprice: ${message}`);
    console.error(USAGE);
    return 2;
  }

  if (options.help) {
    console.log(USAGE);
    return 0;
  }

  const rows = rank(options.packages, options.unit);
  const best = cheapest(rows);

  if (options.json) {
    const payload = {
      unit: options.unit,
      rows,
      cheapest: best,
      savings: savings(rows),
    };
    console.log(JSON.stringify(payload, null, 2));
    return 0;
  }

  console.log(formatTable(rows, options.unit));
  if (best) {
    console.log("");
    console.log(`cheapest: ${best.label} at ${best.perUnitValue.toFixed(3)} per ${options.unit}`);
    console.log(`savings vs worst: ${savings(rows).toFixed(1)}%`);
  }
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  process.exitCode = main(process.argv.slice(2));
}
