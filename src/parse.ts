export type Package = {
  label: string;
  grams: number;
  price: number;
};

export type CliOptions = {
  packages: Package[];
  unit: string;
  json: boolean;
  help: boolean;
};

export const GRAMS_PER_UNIT: Record<string, number> = {
  g: 1,
  kg: 1000,
  lb: 453.59237,
  oz: 28.349523125,
};

const SIZE_PATTERN = /^(\d+(?:[.,]\d+)?)\s*(kg|g|lb|oz)$/i;

export function parseSize(raw: string): number {
  const match = SIZE_PATTERN.exec(raw.trim());
  if (!match) {
    throw new Error(`bad size: ${raw}`);
  }
  const amount = Number(match[1].replace(",", "."));
  const factor = GRAMS_PER_UNIT[match[2].toLowerCase()];
  if (!Number.isFinite(amount) || amount <= 0 || factor === undefined) {
    throw new Error(`bad size: ${raw}`);
  }
  return amount * factor;
}

export function parsePackage(raw: string): Package {
  const parts = raw.trim().split(":");
  if (parts.length !== 2) {
    throw new Error(`expected size:price, got ${raw}`);
  }
  const grams = parseSize(parts[0]);
  const price = Number(parts[1].replace(",", "."));
  if (!Number.isFinite(price) || price < 0) {
    throw new Error(`bad price: ${parts[1]}`);
  }
  return { label: raw.trim(), grams, price };
}

export function unitGrams(unit: string): number {
  const match = /^(\d+(?:\.\d+)?)\s*(kg|g|lb|oz)$/i.exec(unit.trim());
  if (!match) {
    throw new Error(`bad unit: ${unit}`);
  }
  const amount = Number(match[1]);
  const factor = GRAMS_PER_UNIT[match[2].toLowerCase()];
  if (!Number.isFinite(amount) || amount <= 0 || factor === undefined) {
    throw new Error(`bad unit: ${unit}`);
  }
  return amount * factor;
}

export function parseArgs(argv: string[]): CliOptions {
  const packages: Package[] = [];
  let unit = "100g";
  let json = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--unit") {
      const value = argv[i + 1];
      if (value === undefined) {
        throw new Error("--unit needs a value");
      }
      unit = value;
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    } else {
      packages.push(parsePackage(arg));
    }
  }

  if (help) {
    return { packages, unit, json, help };
  }
  if (packages.length < 2) {
    throw new Error("give at least two size:price pairs");
  }
  unitGrams(unit);
  return { packages, unit, json, help };
}
