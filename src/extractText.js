'use strict';

const fs = require('fs');
// Import from the lib path directly to avoid pdf-parse's test-file auto-loading bug.
const pdfParse = require('pdf-parse/lib/pdf-parse');

async function extractText(filePath) {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text;
}

module.exports = { extractText };
