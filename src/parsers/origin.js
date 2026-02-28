'use strict';

const generic = require('./generic');

const name = 'origin';

function detect(text) {
  return /Origin\s+Energy/i.test(text) || /\bOrigin\b/.test(text);
}

function parse(text) {
  const base = generic.parse(text);

  // Origin uses "Customer number" as well as "Account number".
  const accountNumber =
    generic.match(text, /customer\s+(?:number|no\.?)\s*[:\-]?\s*([A-Z0-9\-]{4,20})/i) ??
    generic.match(text, /account\s+(?:number|no\.?)\s*[:\-]?\s*([A-Z0-9\-]{4,20})/i) ??
    base.accountNumber;

  // Origin sometimes labels their total as "Total charges" or "Balance due".
  const totalRaw =
    generic.match(text, /balance\s+due\s*\$?\s*([\d,]+\.\d{2})/i) ??
    generic.match(text, /total\s+charges\s*\$?\s*([\d,]+\.\d{2})/i);
  const totalAmountDue = totalRaw
    ? parseFloat(totalRaw.replace(/,/g, ''))
    : base.totalAmountDue;

  return {
    ...base,
    retailer: 'Origin Energy',
    accountNumber,
    totalAmountDue,
    parserUsed: name,
  };
}

module.exports = { name, detect, parse };
