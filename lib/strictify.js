'use strict';

/**
 * Promote a single rule severity from `warn` to `error`, leaving `off` and
 * `error` untouched and preserving any rule options.
 *
 * Handles every shape ESLint accepts a severity in:
 *   - number:            1            -> 2
 *   - string:            'warn'       -> 'error'
 *   - array w/ options:  [1, opts]    -> [2, opts]   (string form too)
 *
 * @param {number|string|Array} severity
 * @returns {number|string|Array}
 */
const promoteSeverity = (severity) => {
  if (Array.isArray(severity)) {
    return [promoteSeverity(severity[0]), ...severity.slice(1)];
  }
  if (severity === 'warn') return 'error';
  if (severity === 1) return 2;
  return severity;
};

/**
 * Return a new rules map with every `warn` promoted to `error`.
 *
 * @param {Object} [rules]
 * @returns {Object}
 */
const promoteRules = (rules) =>
  Object.fromEntries(
    Object.entries(rules ?? {}).map(([id, severity]) => [
      id,
      promoteSeverity(severity),
    ]),
  );

/**
 * Promote the `rules` of one config block, leaving the block untouched if it
 * has no rules (e.g. an eslintrc override that only sets a parser, or a flat
 * block that only sets `languageOptions`).
 *
 * @param {Object} block
 * @returns {Object}
 */
const promoteBlock = (block) =>
  block && block.rules ? { ...block, rules: promoteRules(block.rules) } : block;

/**
 * Promote every `warn`-level rule to `error` in an ESLint config, so the
 * result is only ever `error` or `off`, never `warn`.
 *
 * Format-agnostic. Accepts either:
 *   - a legacy eslintrc config object (`{ rules, overrides: [{ rules }], ... }`),
 *     recursing into `overrides`; or
 *   - a flat config array (`[{ rules }, ...]`), promoting each block.
 *
 * Pure: the input is never mutated (relevant because configs come from
 * `require()`, whose module exports are cached and shared).
 *
 * @template {Object|Array} T
 * @param {T} config
 * @returns {T}
 */
const strictify = (config) => {
  if (Array.isArray(config)) {
    return config.map(promoteBlock);
  }
  return {
    ...promoteBlock(config),
    ...(Array.isArray(config.overrides)
      ? { overrides: config.overrides.map(promoteBlock) }
      : {}),
  };
};

module.exports = strictify;
module.exports.promoteSeverity = promoteSeverity;
module.exports.promoteRules = promoteRules;
