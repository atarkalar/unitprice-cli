import type { Package } from "./parse.ts";
import { unitGrams } from "./parse.ts";

export type Ranked = Package & {
  perUnitValue: number;
  position: number;
};

export function perUnit(pkg: Package, grams: number): number {
  return (pkg.price / pkg.grams) * grams;
}

export function rank(packages: Package[], unit = "100g"): Ranked[] {
  const grams = unitGrams(unit);
  return packages
    .map((pkg, position) => ({ ...pkg, position, perUnitValue: perUnit(pkg, grams) }))
    .sort((a, b) => a.perUnitValue - b.perUnitValue || a.position - b.position);
}

export function cheapest(rows: Ranked[]): Ranked | null {
  return rows.length > 0 ? rows[0] : null;
}

export function savings(rows: Ranked[]): number {
  if (rows.length < 2) {
    return 0;
  }
  const best = rows[0].perUnitValue;
  const worst = rows[rows.length - 1].perUnitValue;
  if (worst <= 0) {
    return 0;
  }
  return ((worst - best) / worst) * 100;
}

export function formatMoney(value: number): string {
  return value.toFixed(3);
}

export function formatTable(rows: Ranked[], unit: string): string {
  const head = ["rank", "package", "price", `per ${unit}`];
  const body = rows.map((row, index) => [
    String(index + 1),
    row.label,
    formatMoney(row.price),
    formatMoney(row.perUnitValue),
  ]);
  const widths = head.map((cell, column) =>
    Math.max(cell.length, ...body.map((line) => line[column].length)),
  );
  const render = (cells: string[]): string =>
    cells
      .map((cell, column) => cell.padEnd(widths[column]))
      .join("  ")
      .trimEnd();
  return [render(head), ...body.map(render)].join("\n");
}
