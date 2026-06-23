'use strict';

// Legacy eslintrc entry: React Native's shared config with every `warn`
// promoted to `error`. Extend this from your `.eslintrc.js`, then turn the
// handful of rules you disagree with `off` (never back to `warn`).
const strictify = require('./lib/strictify');

module.exports = strictify(require('@react-native/eslint-config'));
