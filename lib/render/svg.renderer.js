'use strict';

const { normalizeOptions } = require('./render-options.js');

function renderToSvg(matrix, options = {}) {
  if (!matrix || typeof matrix.size !== 'number') {
    throw new Error('Invalid matrix: expected Matrix instance');
  }

  const opts = normalizeOptions(options);
  const { moduleSize, margin, foregroundColor, backgroundColor } = opts;

  const matrixSize = matrix.size;
  const totalSize = matrixSize + 2 * margin;
  const svgWidth = totalSize * moduleSize;
  const svgHeight = totalSize * moduleSize;

  const parts = [];

  parts.push(
    `<svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">`,
  );

  parts.push(
    `  <rect width="${svgWidth}" height="${svgHeight}" fill="${backgroundColor}"/>`,
  );

  for (let y = 0; y < matrixSize; y++) {
    for (let x = 0; x < matrixSize; x++) {
      if (matrix.get(x, y) === 1) {
        const rectX = (margin + x) * moduleSize;
        const rectY = (margin + y) * moduleSize;
        parts.push(
          `  <rect x="${rectX}" y="${rectY}" width="${moduleSize}" height="${moduleSize}" fill="${foregroundColor}"/>`,
        );
      }
    }
  }

  parts.push('</svg>');

  return parts.join('\n');
}

module.exports = {
  renderToSvg,
};

