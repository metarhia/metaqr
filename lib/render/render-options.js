'use strict';

const DEFAULT_OPTIONS = {
  moduleSize: 10,
  margin: 4,
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
};

function normalizeOptions(options = {}) {
  return {
    moduleSize: options.moduleSize ?? DEFAULT_OPTIONS.moduleSize,
    margin: options.margin ?? DEFAULT_OPTIONS.margin,
    foregroundColor: options.foregroundColor ?? DEFAULT_OPTIONS.foregroundColor,
    backgroundColor:
      options.backgroundColor ?? DEFAULT_OPTIONS.backgroundColor,
  };
}

module.exports = {
  DEFAULT_OPTIONS,
  normalizeOptions,
};

