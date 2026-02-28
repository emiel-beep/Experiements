'use strict';

const generic = require('./generic');
const agl = require('./agl');
const origin = require('./origin');
const energyAustralia = require('./energyaustralia');

// Specific parsers are tried in order. First match wins.
// generic is the always-true fallback and is not included here.
const SPECIFIC_PARSERS = [agl, origin, energyAustralia];

const ALL_PARSERS = [...SPECIFIC_PARSERS, generic];

/**
 * Returns the best parser for the given bill text.
 * @param {string} text  Extracted PDF text.
 * @param {string} [forceName]  Parser name to force (skips detection).
 */
function findParser(text, forceName) {
  if (forceName) {
    const parser = ALL_PARSERS.find((p) => p.name === forceName);
    if (!parser) {
      const names = ALL_PARSERS.map((p) => p.name).join(', ');
      throw new Error(`Unknown parser "${forceName}". Available: ${names}`);
    }
    return parser;
  }

  return SPECIFIC_PARSERS.find((p) => p.detect(text)) ?? generic;
}

module.exports = { findParser, ALL_PARSERS };
