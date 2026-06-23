'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const strictify = require('../lib/strictify');

test('promotes numeric warn (1) to error (2)', () => {
  assert.equal(strictify({ rules: { a: 1 } }).rules.a, 2);
});

test("promotes string 'warn' to 'error'", () => {
  assert.equal(strictify({ rules: { a: 'warn' } }).rules.a, 'error');
});

test('preserves rule options when promoting array severities', () => {
  const out = strictify({
    rules: { a: [1, { allow: ['x'] }], b: ['warn', 'always'] },
  });
  assert.deepEqual(out.rules.a, [2, { allow: ['x'] }]);
  assert.deepEqual(out.rules.b, ['error', 'always']);
});

test('leaves off and error severities untouched', () => {
  const out = strictify({
    rules: { a: 0, b: 'off', c: 2, d: 'error', e: [2, { x: 1 }] },
  });
  assert.equal(out.rules.a, 0);
  assert.equal(out.rules.b, 'off');
  assert.equal(out.rules.c, 2);
  assert.equal(out.rules.d, 'error');
  assert.deepEqual(out.rules.e, [2, { x: 1 }]);
});

test('recurses into eslintrc overrides', () => {
  const out = strictify({
    rules: { a: 1 },
    overrides: [
      { files: ['*.ts'], rules: { b: 'warn' } },
      { files: ['*.jsx'], parser: 'babel' }, // no rules -> untouched
    ],
  });
  assert.equal(out.rules.a, 2);
  assert.equal(out.overrides[0].rules.b, 'error');
  assert.deepEqual(out.overrides[1], { files: ['*.jsx'], parser: 'babel' });
});

test('handles flat config arrays', () => {
  const out = strictify([
    { rules: { a: 1 } },
    { files: ['*.ts'], rules: { b: ['warn', 'x'] } },
    { name: 'languageOptions-only' }, // no rules -> untouched
  ]);
  assert.equal(out[0].rules.a, 2);
  assert.deepEqual(out[1].rules.b, ['error', 'x']);
  assert.deepEqual(out[2], { name: 'languageOptions-only' });
});

test('preserves non-rule keys (env, parserOptions, extends, plugins, settings)', () => {
  const input = {
    env: { es6: true },
    parserOptions: { ecmaVersion: 2022 },
    extends: ['prettier'],
    plugins: ['react'],
    settings: { react: { version: 'detect' } },
    rules: { a: 1 },
  };
  const out = strictify(input);
  assert.deepEqual(out.env, { es6: true });
  assert.deepEqual(out.parserOptions, { ecmaVersion: 2022 });
  assert.deepEqual(out.extends, ['prettier']);
  assert.deepEqual(out.plugins, ['react']);
  assert.deepEqual(out.settings, { react: { version: 'detect' } });
});

test('does not mutate the input config (eslintrc)', () => {
  const input = { rules: { a: 1 }, overrides: [{ rules: { b: 'warn' } }] };
  const snapshot = JSON.parse(JSON.stringify(input));
  strictify(input);
  assert.deepEqual(input, snapshot);
});

test('does not mutate the input config (flat)', () => {
  const input = [{ rules: { a: 1 } }];
  const snapshot = JSON.parse(JSON.stringify(input));
  strictify(input);
  assert.deepEqual(input, snapshot);
});
