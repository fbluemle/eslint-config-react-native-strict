'use strict';

// The package's contract: applied to the real installed React Native config,
// the produced config must contain zero `warn` severities - across the base
// rules and every override.

const test = require('node:test');
const assert = require('node:assert/strict');

const severityOf = (s) => (Array.isArray(s) ? s[0] : s);
const isWarn = (s) => severityOf(s) === 1 || severityOf(s) === 'warn';

// Return every `warn`-level rule found in the config.
const findWarns = (config) => {
  const offenders = [];
  const scan = (rules, where) => {
    for (const [id, severity] of Object.entries(rules ?? {})) {
      if (isWarn(severity)) offenders.push(`${where}: ${id}`);
    }
  };
  scan(config.rules, 'rules');
  (config.overrides ?? []).forEach((o, i) =>
    scan(o.rules, `overrides[${i}] (${(o.files ?? []).join(', ')})`),
  );
  return offenders;
};

test('eslintrc entry has zero warn severities', () => {
  const offenders = findWarns(require('../index.js'));
  assert.deepEqual(
    offenders,
    [],
    `Expected no warns, found ${offenders.length}:\n  ${offenders.join(
      '\n  ',
    )}`,
  );
});

test('sanity: a known RN warn is actually promoted (not just absent)', () => {
  // react-native/no-inline-styles is `warn` (1) in RN's base config; once the
  // transform runs it is `error` (2). Guards against a no-op passing above.
  const config = require('../index.js');
  assert.equal(config.rules['react-native/no-inline-styles'], 2);
});
