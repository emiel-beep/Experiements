#!/usr/bin/env node
'use strict';

const { program } = require('commander');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { extractText } = require('../src/extractText');
const { findParser } = require('../src/parsers');

const CSV_HEADERS = [
  'bill_name', 'retailer', 'accountNumber', 'nmi', 'mirn',
  'billingPeriodStart', 'billingPeriodEnd', 'totalAmountDue',
  'usage', 'tariffType', 'utilityType', 'bpayBillerCode', 'bpayReference',
];

function expandTilde(p) {
  if (p.startsWith('~/') || p === '~') return path.join(os.homedir(), p.slice(1));
  return p;
}

function escapeCSV(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function resultToRow(fileName, result) {
  const usage = result.usage ? `${result.usage.amount} ${result.usage.unit}` : '';
  const billName = result.nmi ?? result.mirn ?? fileName;
  return [
    billName,
    result.retailer,
    result.accountNumber,
    result.nmi,
    result.mirn,
    result.billingPeriod?.start,
    result.billingPeriod?.end,
    result.totalAmountDue,
    usage,
    result.tariffType,
    result.utilityType,
    result.bpay?.billerCode,
    result.bpay?.reference,
  ].map(escapeCSV).join(',');
}

program
  .name('bill-parser')
  .description('Extract structured data from Australian electricity and gas bill PDFs')
  .argument('[file]', 'Path to a single PDF bill')
  .option('--pretty', 'Pretty-print JSON output')
  .option('--parser <name>', 'Force a specific parser (generic, agl, origin, energyaustralia)')
  .option('--csv <folderPath>', 'Parse all PDFs in a folder and write ./outputs/bills-output.csv')
  .action(async (file, options) => {
    if (options.csv) {
      const folderPath = path.resolve(expandTilde(options.csv));

      if (!fs.existsSync(folderPath)) {
        process.stderr.write(`Error: folder not found: ${folderPath}\n`);
        process.exit(1);
      }

      const pdfFiles = fs.readdirSync(folderPath)
        .filter((f) => f.toLowerCase().endsWith('.pdf'))
        .sort();

      if (pdfFiles.length === 0) {
        process.stderr.write(`No PDF files found in: ${folderPath}\n`);
        process.exit(1);
      }

      const rows = [CSV_HEADERS.join(',')];
      let parsed = 0;
      let failed = 0;

      for (const fileName of pdfFiles) {
        const filePath = path.join(folderPath, fileName);
        try {
          const text = await extractText(filePath);
          const parser = findParser(text, options.parser);
          const result = parser.parse(text);
          rows.push(resultToRow(fileName, result));
          parsed++;
        } catch (err) {
          process.stderr.write(`  skipping ${fileName}: ${err.message}\n`);
          rows.push(escapeCSV(fileName) + ','.repeat(CSV_HEADERS.length - 1));
          failed++;
        }
      }

      const outputDir = path.join(process.cwd(), 'outputs');
      const outputFile = path.join(outputDir, 'bills-output.csv');
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(outputFile, rows.join('\n') + '\n');

      process.stderr.write(`Parsed ${parsed} files`);
      if (failed) process.stderr.write(`, ${failed} skipped`);
      process.stderr.write(` → ${outputFile}\n`);

    } else if (file) {
      const filePath = path.resolve(expandTilde(file));
      try {
        const text = await extractText(filePath);
        const parser = findParser(text, options.parser);
        const result = parser.parse(text);
        process.stdout.write(JSON.stringify(result, null, options.pretty ? 2 : undefined) + '\n');
      } catch (err) {
        process.stderr.write(`Error: ${err.message}\n`);
        process.exit(1);
      }

    } else {
      program.help();
    }
  });

program.parse();
