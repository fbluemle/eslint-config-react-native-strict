'use strict';

// Flat config entry (ESLint 9+): React Native's flat config with every `warn`
// promoted to `error`. Spread this into your `eslint.config.js`, then append a
// block that turns the handful of rules you disagree with `off`.
//
// Requires @react-native/eslint-config >= 0.84 (when RN began shipping a flat
// config at the `/flat` subpath).
const strictify = require('./lib/strictify');

module.exports = strictify(require('@react-native/eslint-config/flat'));
