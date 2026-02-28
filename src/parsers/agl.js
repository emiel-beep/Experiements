'use strict';

const generic = require('./generic');

const name = 'agl';

function detect(text) {
  // AGL appears prominently in the header; avoid false-positives on competitor mentions.
  return /\bAGL\b/.test(text);
}

function parse(text) {
  const base = generic.parse(text);

  // AGL account numbers are 9 digits, sometimes prefixed with the label "Account number".
  const accountNumber =
    generic.match(text, /account\s+number\s*[:\-]?\s*(\d{9})/i) ??
    generic.match(text, /\b(\d{9})\b/) ??
    base.accountNumber;

  // AGL labels the NMI as "NMI" on electricity bills and the MIRN as "MIRN" on gas bills.
  // The generic patterns handle these well; we re-run with slightly looser whitespace.
  const nmi =
    generic.match(text, /NMI\s*:?\s*(\d{10,11})/i) ?? base.nmi;

  const mirn =
    generic.match(text, /MIRN\s*:?\s*(\d{10,11})/i) ?? base.mirn;

  // AGL labels the total as "Amount due" or "Total amount due".
  const totalRaw =
    generic.match(text, /amount\s+due\s*\$?\s*([\d,]+\.\d{2})/i) ??
    generic.match(text, /total\s+amount\s+due\s*\$?\s*([\d,]+\.\d{2})/i);
  const totalAmountDue = totalRaw
    ? parseFloat(totalRaw.replace(/,/g, ''))
    : base.totalAmountDue;

  return {
    ...base,
    retailer: 'AGL',
    accountNumber,
    nmi,
    mirn,
    totalAmountDue,
    parserUsed: name,
  };
}

module.exports = { name, detect, parse };
