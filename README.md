# unitprice-cli

Compare unit prices across package sizes and pick the cheapest. The CLI takes
`size:price` pairs, converts every weight to grams, and ranks them against a
denominator you choose.

## Quick start

```sh
node --experimental-strip-types src/cli.ts 500g:2.49 1kg:4.20 750g:3.60
```

Output:

```
rank  package     price  per 100g
1     1kg:4.20    4.200  0.420
2     750g:3.60   3.600  0.480
3     500g:2.49   2.490  0.498

cheapest: 1kg:4.20 at 0.420 per 100g
savings vs worst: 15.7%
```

## Flags

| flag | default | meaning |
| --- | --- | --- |
| `--unit <size>` | `100g` | denominator used for the ranking; accepts `g`, `kg`, `lb`, `oz` |
| `--json` | off | print ranked rows as JSON instead of a table |
| `-h`, `--help` | off | print usage and exit 0 |

Sizes accept `g`, `kg`, `lb`, and `oz`. A space before the unit is fine
(`500 g:2.49`). Prices are plain decimals, so `2.49` and `2,49` both parse.

## Exit codes

| code | meaning |
| --- | --- |
| 0 | at least two packages were ranked |
| 2 | bad flag, bad size, bad price, or fewer than two pairs |

## Examples

JSON for scripting:

```sh
node --experimental-strip-types src/cli.ts --json --unit 1kg 500g:2.49 1kg:4.20
```

Pounds and ounces:

```sh
node --experimental-strip-types src/cli.ts --unit 1lb 12oz:3.10 1lb:4.05
```

## Tests

```sh
node --experimental-strip-types --test tests/
```

## Limits

Ties keep input order, so the first listed package wins when unit prices match.
Single currency, no tax, no coupons, weights only — volume units are not
supported.
