'use strict';

/**
 * SVG Renderer for QR codes.
 * Generates an SVG string from a QR code matrix.
 */

/**
 * Render a QR code matrix to an SVG string.
 *
 * @param {boolean[][]} bitmap - 2D array from QREncodeResult.getBitmap()
 * @param {Object} options - Rendering options
 * @param {number} options.moduleSize - Size of module in pixels (default: 10)
 * @param {string} options.darkColor - Dark modules color (default: '#000000')
 * @param {string} options.lightColor - Light modules color (default: '#ffffff')
 * @param {string} options.backgroundColor - Background, null for transparent
 * @returns {string} SVG markup string
 */
function renderToSVG(bitmap, options = {}) {
  const {
    moduleSize = 10,
    darkColor = '#000000',
    lightColor = '#ffffff',
    backgroundColor = null,
  } = options;

  const size = bitmap.length * moduleSize;
  const bgColor = backgroundColor ?? lightColor;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`;

  // Background
  if (bgColor) {
    svg += `<rect width="100%" height="100%" fill="${bgColor}"/>`;
  }

  // Generate path for dark modules (more efficient than individual rects)
  let path = '';
  for (let y = 0; y < bitmap.length; y++) {
    for (let x = 0; x < bitmap[y].length; x++) {
      if (bitmap[y][x]) {
        const px = x * moduleSize;
        const py = y * moduleSize;
        path += `M${px},${py}h${moduleSize}v${moduleSize}h-${moduleSize}Z`;
      }
    }
  }

  if (path) {
    svg += `<path d="${path}" fill="${darkColor}"/>`;
  }

  svg += '</svg>';
  return svg;
}

/**
 * Render a QR code matrix to an SVG data URL.
 *
 * @param {boolean[][]} bitmap - 2D boolean array
 * @param {Object} options - Rendering options (same as renderToSVG)
 * @returns {string} Data URL for embedding in img src
 */
function renderToSVGDataURL(bitmap, options = {}) {
  const svg = renderToSVG(bitmap, options);
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

/**
 * Render directly from a QREncodeResult.
 *
 * @param {QREncodeResult} result - Encoding result
 * @param {Object} options - Rendering options
 * @returns {string} SVG markup string
 */
function renderResultToSVG(result, options = {}) {
  return renderToSVG(result.getBitmap(), options);
}

module.exports = {
  renderToSVG,
  renderToSVGDataURL,
  renderResultToSVG,
};
