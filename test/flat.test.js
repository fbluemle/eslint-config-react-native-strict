'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const severityOf = (s) => (Array.isArray(s) ? s[0] : s);
const isWarn = (s) => severityOf(s) === 1 || severityOf(s) === 'warn';

// Return every `warn`-level rule found across the flat config blocks.
const findWarns = (config) => {
  const offenders = [];
  config.forEach((block, i) => {
    for (const [id, severity] of Object.entries(block.rules ?? {})) {
      if (isWarn(severity)) offenders.push(`flat[${i}]: ${id}`);
    }
  });
  return offenders;
};

test('flat entry has zero warn severities', () => {
  const offenders = findWarns(require('../flat.js'));
  assert.deepEqual(
    offenders,
    [],
    `Expected no warns, found ${offenders.length}:\n  ${offenders.join(
      '\n  ',
    )}`,
  );
});

test('sanity: flat config is a non-empty array that promotes a known warn', () => {
  const config = require('../flat.js');
  assert.ok(Array.isArray(config) && config.length > 0);
  // react-native/no-inline-styles is `warn` in RN's base flat block (and `off`
  // in the test override); after the transform the base occurrence is `error`.
  const severities = config
    .map((b) => b.rules?.['react-native/no-inline-styles'])
    .filter((s) => s !== undefined);
  assert.ok(severities.includes(2));
});
