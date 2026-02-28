'use strict';

const generic = require('./generic');

const name = 'energyaustralia';

function detect(text) {
  return /EnergyAustralia/i.test(text);
}

function parse(text) {
  const base = generic.parse(text);

  // EnergyAustralia sometimes uses "Account No." or "Customer reference".
  const accountNumber =
    generic.match(text, /customer\s+reference\s*[:\-]?\s*([A-Z0-9\-]{4,20})/i) ??
    generic.match(text, /account\s+no\.?\s*[:\-]?\s*([A-Z0-9\-]{4,20})/i) ??
    base.accountNumber;

  // EnergyAustralia labels the total as "Total amount payable" or "Amount payable".
  const totalRaw =
    generic.match(text, /total\s+amount\s+payable\s*\$?\s*([\d,]+\.\d{2})/i) ??
    generic.match(text, /amount\s+payable\s*\$?\s*([\d,]+\.\d{2})/i);
  const totalAmountDue = totalRaw
    ? parseFloat(totalRaw.replace(/,/g, ''))
    : base.totalAmountDue;

  return {
    ...base,
    retailer: 'EnergyAustralia',
    accountNumber,
    totalAmountDue,
    parserUsed: name,
  };
}

module.exports = { name, detect, parse };
