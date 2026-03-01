'use strict';

const name = 'generic';

function detect(/* text */) {
  return true; // always matches — used as the fallback
}

// Returns capture group 1 of the first regex match, or null.
function match(text, regex) {
  const m = regex.exec(text);
  return m ? m[1].trim() : null;
}

const KNOWN_RETAILERS = [
  'AGL',
  'Origin Energy',
  'EnergyAustralia',
  'Alinta Energy',
  'Simply Energy',
  'Red Energy',
  'Powershop',
  'OVO Energy',
  'Momentum Energy',
  'Dodo Power & Gas',
  'Click Energy',
  'Lumo Energy',
  'Commander',
  'Next Business Energy',
  'Contact Energy',
];

// Some retailers appear only via their domain name, not the brand phrase.
const DOMAIN_RETAILERS = [
  { pattern: /contactenergy\.co\.nz/i, name: 'Contact Energy' },
];

function detectRetailer(text) {
  const byName = KNOWN_RETAILERS.find((r) => text.includes(r));
  if (byName) return byName;
  return DOMAIN_RETAILERS.find((d) => d.pattern.test(text))?.name ?? null;
}

function detectUtilityType(text) {
  // kWh alone is insufficient — gas bills may report consumption converted to kWh.
  // Require explicit electricity keywords (NMI or "electricity") to confirm electricity.
  const hasElec = /\belectricity\b|\bNMI\b/i.test(text);
  // "Greenhouse Gas Emissions" appears on electricity bills — exclude it.
  // Match gas only when it appears in an energy-supply context.
  const hasGas = /\bMJ\b|\bMIRN\b|\bnatural\s+gas\b|\bgas\s+(?:usage|bill|charge|supply|meter|network|fit)\b/i.test(text);
  if (hasElec && hasGas) return 'both';
  if (hasGas) return 'gas';
  return 'electricity';
}

const MONTH_MAP = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

// Normalises common Australian date formats to YYYY-MM-DD.
function parseDate(str) {
  if (!str) return null;
  str = str.trim();

  // Already ISO: 2024-01-15
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/.exec(str);
  if (dmy) {
    const [, d, m, y] = dmy;
    const year = y.length === 2 ? `20${y}` : y;
    return `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // D MMM YYYY or D Month YYYY, including 2-digit years (e.g. "05 Jan 26")
  const dMonY = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{2,4})$/.exec(str);
  if (dMonY) {
    const [, d, mon, y] = dMonY;
    const m = MONTH_MAP[mon.toLowerCase().slice(0, 3)];
    const year = y.length === 2 ? `20${y}` : y;
    if (m) return `${year}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  return str; // return as-is if unrecognised
}

// Matches a billing period expressed as "DATE to DATE" or "DATE – DATE".
// Accepts both 4-digit and 2-digit years; "to" may be unspaced (e.g. "05 Jan 26to14 Jan 26").
const PERIOD_PATTERNS = [
  // "Billing period: 1 Jan 2024 to 31 Jan 2024"
  /(?:billing|service|bill)\s+period[:\s]+(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4})\s*(?:to|–|-)\s*(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4})/i,
  // "1 Jan 2024 to 31 Jan 2024" (and 2-digit year variants)
  /(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4})\s*(?:to|–|-)\s*(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4})/i,
  // "01/01/2024 to 31/01/2024"
  /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s*(?:to|–|-)\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
];

function parseBillingPeriod(text) {
  for (const pattern of PERIOD_PATTERNS) {
    const m = text.match(pattern);
    if (m) return { start: parseDate(m[1]), end: parseDate(m[2]) };
  }
  return null;
}

function parseTotalAmountDue(text) {
  // Allow arbitrary intervening text (newlines, "is:", "- please pay by …") between the
  // label and the dollar amount, capped at 80 chars to avoid runaway matching.
  const raw =
    match(text, /total\s+amount\s+(?:due|payable)[\s\S]{0,80}?\$\s*([\d,]+\.\d{2})/i) ??
    match(text, /amount\s+(?:due|payable|owing)[\s\S]{0,80}?\$\s*([\d,]+\.\d{2})/i) ??
    match(text, /total\s+(?:due|payable)[\s\S]{0,80}?\$\s*([\d,]+\.\d{2})/i);
  return raw ? parseFloat(raw.replace(/,/g, '')) : null;
}

// kWh patterns tried in priority order. The bare `/\d+\s*kWh/` is a last resort because
// PDF text extraction can concatenate date digits with usage digits (e.g. "2026" + "27.40 kWh"
// → "202627.40 kWh"). Labeled patterns are anchored to known headings and are reliable.
const KWH_PATTERNS = [
  /consumption(?:\s+this\s+period)?\s*:?\s*([\d,]+(?:\.\d+)?)\s*kWh/i,
  /total\s+(?:energy\s+)?usage\s*[:\-]?\s*([\d,]+(?:\.\d+)?)\s*kWh/i,
  /energy\s+usage\s*[:\-]\s*([\d,]+(?:\.\d+)?)\s*kWh/i,
  // Space-bounded fallback: requires whitespace or comma before the number to avoid
  // absorbing adjacent date digits.
  /(?:[\s,])([\d,]+(?:\.\d+)?)\s*kWh/i,
];

function parseUsage(text) {
  for (const pattern of KWH_PATTERNS) {
    const m = pattern.exec(text);
    if (m) return { amount: parseFloat(m[1].replace(/,/g, '')), unit: 'kWh' };
  }

  const mj = /(?:[\s,])([\d,]+(?:\.\d+)?)\s*MJ/.exec(text);
  if (mj) return { amount: parseFloat(mj[1].replace(/,/g, '')), unit: 'MJ' };

  return null;
}

// Biller Code and Ref always appear together: "Biller Code: XXXX" followed closely by "Ref: YYYY".
// Anchoring on Biller Code avoids false-positive matches on non-BPAY "Ref:" occurrences.
function parseBpay(text) {
  const m = /biller\s*code\s*:?\s*(\d{4,8})[\s\S]{0,80}?\bRef\s*:?\s*([\d][\d ]*)/i.exec(text);
  if (!m) return null;
  return {
    billerCode: m[1].trim(),
    // Normalise display spaces (e.g. "5000 2972 9554" → "500029729554")
    reference: m[2].replace(/\s+/g, ''),
  };
}

function parseTariffType(text) {
  // Require a colon so we only match structured labels like "Tariff type: …" or "Tariff: EA302",
  // not prose occurrences like "…discuss a Network Tariff Review."
  const explicit = match(text, /tariff\s*(?:type\s*)?:\s*([^\n\r]{3,50})/i);
  if (explicit) return explicit.trim();

  // Keyword inference from rate structure. Use separate tests since rate names
  // typically appear on separate lines and `.` doesn't cross newlines.
  if (/time\s+of\s+use/i.test(text)) return 'Time of Use';
  // Rate names often run directly into dates in extracted PDF text (e.g. "Shoulder22/02/2026"),
  // so only require a leading word boundary, not a trailing one.
  if (/\bpeak/i.test(text) && /\bshoulder/i.test(text)) return 'Time of Use';
  if (/single\s+rate|flat\s+rate/i.test(text)) return 'Single Rate';
  if (/controlled\s+load/i.test(text)) return 'Controlled Load';

  return null;
}

function parse(text) {
  const accountNumber =
    match(text, /account\s+(?:number|no\.?)\s*[:\-]?\s*([A-Z0-9\-]{4,20})/i) ??
    match(text, /acc(?:ount)?\s*#?\s*[:\-]?\s*([A-Z0-9\-]{4,20})/i);

  // NMI can be alphanumeric (e.g. "NCCCAA06273") and may appear as "(NMI):VALUE".
  const nmi =
    match(text, /\bNMI[:\s\)]+([A-Z0-9]{10,11})\b/i) ??
    match(text, /national\s+meter\s+(?:identifier|id)[\s\S]{0,20}?([A-Z0-9]{10,11})\b/i);

  const mirn =
    match(text, /MIRN\s*[:\-]?\s*(\d{10,11})/i) ??
    match(text, /meter\s+installation\s+registration\s+(?:number\s*)?[:\-]?\s*(\d{10,11})/i);

  return {
    retailer: detectRetailer(text),
    accountNumber: accountNumber ?? null,
    nmi: nmi ?? null,
    mirn: mirn ?? null,
    billingPeriod: parseBillingPeriod(text),
    totalAmountDue: parseTotalAmountDue(text),
    usage: parseUsage(text),
    tariffType: parseTariffType(text),
    utilityType: detectUtilityType(text),
    bpay: parseBpay(text),
    parserUsed: name,
  };
}

module.exports = { name, detect, parse, parseDate, match };
