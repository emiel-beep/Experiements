'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const generic = require('../src/parsers/generic');
const agl = require('../src/parsers/agl');
const origin = require('../src/parsers/origin');
const energyAustralia = require('../src/parsers/energyaustralia');
const { findParser } = require('../src/parsers');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mockElecBill(overrides = '') {
  return `
    AGL Energy
    Account number: 123456789
    NMI: 6123456789
    Billing period: 1 January 2024 to 31 January 2024
    Total amount due $198.45
    Usage: 350.5 kWh
    Tariff type: Single Rate
    ${overrides}
  `;
}

function mockGasBill(overrides = '') {
  return `
    Origin Energy
    Customer number: ACC-9876
    MIRN: 5230000001
    Billing period: 1 Jan 2024 to 29 Feb 2024
    Balance due $87.30
    Usage: 1200 MJ
    ${overrides}
  `;
}

// ---------------------------------------------------------------------------
// generic.parseDate
// ---------------------------------------------------------------------------

describe('parseDate', () => {
  test('ISO date passthrough', () => {
    assert.equal(generic.parseDate('2024-03-15'), '2024-03-15');
  });

  test('DD/MM/YYYY', () => {
    assert.equal(generic.parseDate('15/03/2024'), '2024-03-15');
  });

  test('D MMM YYYY', () => {
    assert.equal(generic.parseDate('1 Jan 2024'), '2024-01-01');
  });

  test('D Month YYYY (full month name)', () => {
    assert.equal(generic.parseDate('5 February 2024'), '2024-02-05');
  });

  test('null input returns null', () => {
    assert.equal(generic.parseDate(null), null);
  });
});

// ---------------------------------------------------------------------------
// generic parser
// ---------------------------------------------------------------------------

describe('generic parser — electricity bill', () => {
  const result = generic.parse(mockElecBill());

  test('detects retailer', () => assert.equal(result.retailer, 'AGL'));
  test('extracts accountNumber', () => assert.equal(result.accountNumber, '123456789'));
  test('extracts nmi', () => assert.equal(result.nmi, '6123456789'));
  test('mirn is null for electricity', () => assert.equal(result.mirn, null));
  test('extracts billingPeriod.start', () => assert.equal(result.billingPeriod?.start, '2024-01-01'));
  test('extracts billingPeriod.end', () => assert.equal(result.billingPeriod?.end, '2024-01-31'));
  test('extracts totalAmountDue', () => assert.equal(result.totalAmountDue, 198.45));
  test('extracts usage kWh', () => {
    assert.deepEqual(result.usage, { amount: 350.5, unit: 'kWh' });
  });
  test('detects utilityType electricity', () => assert.equal(result.utilityType, 'electricity'));
  test('extracts tariffType', () => assert.equal(result.tariffType, 'Single Rate'));
  test('parserUsed is generic', () => assert.equal(result.parserUsed, 'generic'));
});

describe('generic parser — gas bill', () => {
  const result = generic.parse(mockGasBill());

  test('extracts mirn', () => assert.equal(result.mirn, '5230000001'));
  test('nmi is null for gas', () => assert.equal(result.nmi, null));
  test('detects utilityType gas', () => assert.equal(result.utilityType, 'gas'));
  test('extracts usage MJ', () => {
    assert.deepEqual(result.usage, { amount: 1200, unit: 'MJ' });
  });
});

describe('generic parser — missing fields', () => {
  const result = generic.parse('Some unrecognised bill text');

  test('retailer null', () => assert.equal(result.retailer, null));
  test('accountNumber null', () => assert.equal(result.accountNumber, null));
  test('nmi null', () => assert.equal(result.nmi, null));
  test('billingPeriod null', () => assert.equal(result.billingPeriod, null));
  test('totalAmountDue null', () => assert.equal(result.totalAmountDue, null));
  test('usage null', () => assert.equal(result.usage, null));
});

// ---------------------------------------------------------------------------
// Retailer detection
// ---------------------------------------------------------------------------

describe('parser detection', () => {
  test('AGL bill → agl parser', () => {
    const p = findParser(mockElecBill());
    assert.equal(p.name, 'agl');
  });

  test('Origin Energy bill → origin parser', () => {
    const p = findParser(mockGasBill());
    assert.equal(p.name, 'origin');
  });

  test('EnergyAustralia bill → energyaustralia parser', () => {
    const p = findParser('EnergyAustralia Account No. 987654 NMI 6987654321 Total amount payable $120.00 350 kWh');
    assert.equal(p.name, 'energyaustralia');
  });

  test('Unknown bill → generic parser', () => {
    const p = findParser('Some other utility company bill text');
    assert.equal(p.name, 'generic');
  });

  test('--parser flag forces parser', () => {
    const p = findParser('Origin Energy bill', 'agl');
    assert.equal(p.name, 'agl');
  });

  test('unknown --parser throws', () => {
    assert.throws(() => findParser('text', 'nonexistent'), /Unknown parser/);
  });
});

// ---------------------------------------------------------------------------
// Retailer-specific parsers
// ---------------------------------------------------------------------------

describe('agl parser', () => {
  test('detect() true for AGL text', () => assert.ok(agl.detect('AGL Energy bill')));
  test('detect() false for non-AGL text', () => assert.ok(!agl.detect('Origin Energy bill')));

  test('sets parserUsed = agl', () => {
    assert.equal(agl.parse(mockElecBill()).parserUsed, 'agl');
  });

  test('overrides retailer to "AGL"', () => {
    assert.equal(agl.parse(mockElecBill()).retailer, 'AGL');
  });
});

describe('origin parser', () => {
  test('detect() true for Origin Energy text', () => assert.ok(origin.detect('Origin Energy')));
  test('extracts customer number', () => {
    const result = origin.parse(mockGasBill());
    assert.equal(result.accountNumber, 'ACC-9876');
  });
  test('extracts balance due as totalAmountDue', () => {
    const result = origin.parse(mockGasBill());
    assert.equal(result.totalAmountDue, 87.30);
  });
});

describe('energyaustralia parser', () => {
  const text = 'EnergyAustralia Account No. 987654 NMI 6987654321 Total amount payable $120.00 350 kWh';

  test('detect() true for EnergyAustralia text', () => assert.ok(energyAustralia.detect(text)));
  test('extracts totalAmountDue from "Total amount payable"', () => {
    assert.equal(energyAustralia.parse(text).totalAmountDue, 120.00);
  });
});

// ---------------------------------------------------------------------------
// BPAY extraction
// ---------------------------------------------------------------------------

describe('BPAY extraction', () => {
  test('extracts biller code and reference (no space after colon)', () => {
    const text = 'BPAY\nBiller Code:747428\nRef:5000 2972 9554';
    const result = generic.parse(text);
    assert.deepEqual(result.bpay, { billerCode: '747428', reference: '500029729554' });
  });

  test('extracts biller code and reference (space after colon)', () => {
    const text = 'Biller Code: 238097\nRef: 2182146632991';
    const result = generic.parse(text);
    assert.deepEqual(result.bpay, { billerCode: '238097', reference: '2182146632991' });
  });

  test('normalises spaced reference ("1000 5066 1145 44" → "10005066114544")', () => {
    const text = 'Biller code: 97410\nRef: 1000 5066 1145 44';
    const result = generic.parse(text);
    assert.deepEqual(result.bpay, { billerCode: '97410', reference: '10005066114544' });
  });

  test('bpay is null when no biller code present', () => {
    const result = generic.parse('Some bill with no BPAY info');
    assert.equal(result.bpay, null);
  });

  test('bpay is null when biller code present but no ref', () => {
    const result = generic.parse('Biller Code: 123456');
    assert.equal(result.bpay, null);
  });
});
