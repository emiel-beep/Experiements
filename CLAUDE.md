# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm test                                      # run all tests (node:test, no extra deps)
node bin/bill-parser.js <bill.pdf> --pretty   # parse a bill, pretty-print JSON
node bin/bill-parser.js <bill.pdf> --parser agl  # force a specific parser
```

## Architecture

This is a CommonJS Node.js CLI. The flow is:

```
bin/bill-parser.js  →  src/extractText.js  →  src/parsers/index.js
                                                     ↓
                                         findParser(text, forceName?)
                                                     ↓
                              src/parsers/{agl,origin,energyaustralia,generic}.js
```

**PDF text extraction** (`src/extractText.js`): wraps `pdf-parse`. Imports from `pdf-parse/lib/pdf-parse` (not the package root) to avoid pdf-parse's test-file auto-loading bug.

**Parser interface** — every parser module exports exactly:
```js
{ name: string, detect: (text) => boolean, parse: (text) => BillData }
```

**Parser registry** (`src/parsers/index.js`): `findParser(text, forceName?)` tries specific parsers in order; first whose `detect()` returns true wins. `generic` always matches and is the fallback.

**Extending generic** (`src/parsers/generic.js`): retailer parsers call `generic.parse(text)` to get a base result, then spread and override specific fields with tighter patterns. `generic` also exports `match(text, regex)` and `parseDate(str)` as utilities.

**Output schema** (all fields nullable):
```json
{
  "retailer": "AGL",
  "accountNumber": "123456789",
  "nmi": "6123456789",
  "mirn": null,
  "billingPeriod": { "start": "2024-01-01", "end": "2024-01-31" },
  "totalAmountDue": 198.45,
  "usage": { "amount": 350.5, "unit": "kWh" },
  "tariffType": "Single Rate",
  "utilityType": "electricity",
  "parserUsed": "agl"
}
```
`utilityType` is `"electricity"`, `"gas"`, or `"both"`. Dates are ISO `YYYY-MM-DD`.

## Adding a new retailer parser

1. Create `src/parsers/<retailer>.js` implementing the parser interface.
2. Call `generic.parse(text)` for the base result, then override fields as needed.
3. Register it in `src/parsers/index.js` by adding it to `SPECIFIC_PARSERS`.
4. Add detection and field-extraction tests in `test/parsers.test.js`.
