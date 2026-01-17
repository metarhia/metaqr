'use strict';

const { normalizeOptions } = require('./render-options.js');

function renderToCanvas(matrix, canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new Error('canvas must be an HTMLCanvasElement');
  }
  if (!matrix || typeof matrix.get !== 'function' || typeof matrix.size !== 'number') {
    throw new Error('matrix must be a Matrix instance');
  }

  const opts = normalizeOptions(options);

  const matrixSize = matrix.size;
  const totalSize = matrixSize + 2 * opts.margin;
  const canvasSize = totalSize * opts.moduleSize;

  canvas.width = canvasSize;
  canvas.height = canvasSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2d context from canvas');
  }

  ctx.fillStyle = opts.backgroundColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = opts.foregroundColor;

  for (let y = 0; y < matrixSize; y++) {
    for (let x = 0; x < matrixSize; x++) {
      if (matrix.get(x, y) === 1) {
        const pixelX = (opts.margin + x) * opts.moduleSize;
        const pixelY = (opts.margin + y) * opts.moduleSize;
        ctx.fillRect(pixelX, pixelY, opts.moduleSize, opts.moduleSize);
      }
    }
  }
}

module.exports = {
  renderToCanvas,
};

