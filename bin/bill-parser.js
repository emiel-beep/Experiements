#!/usr/bin/env node
'use strict';

const { program } = require('commander');
const path = require('path');
const { extractText } = require('../src/extractText');
const { findParser } = require('../src/parsers');

program
  .name('bill-parser')
  .description('Extract structured data from Australian electricity and gas bill PDFs')
  .argument('<file>', 'Path to the PDF bill')
  .option('--pretty', 'Pretty-print JSON output')
  .option('--parser <name>', 'Force a specific parser (generic, agl, origin, energyaustralia)')
  .action(async (file, options) => {
    const filePath = path.resolve(file);

    try {
      const text = await extractText(filePath);
      const parser = findParser(text, options.parser);
      const result = parser.parse(text);
      process.stdout.write(JSON.stringify(result, null, options.pretty ? 2 : undefined) + '\n');
    } catch (err) {
      process.stderr.write(`Error: ${err.message}\n`);
      process.exit(1);
    }
  });

program.parse();
