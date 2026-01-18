'use strict';

const init = require('eslint-config-metarhia');

module.exports = [
  ...init,
  {
    files: ['./**/*.mjs', 'lib/renderers/CanvasRenderer.js'],
    languageOptions: {
      sourceType: 'module',
    },
  },
];
