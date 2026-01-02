/**
 * Canvas Renderer for QR codes.
 * Renders a QR code matrix to an HTML canvas element.
 */

/**
 * Render a QR code matrix to a canvas element.
 *
 * @param {boolean[][]} bitmap - 2D boolean array from QREncodeResult.getBitmap()
 * @param {HTMLCanvasElement} canvas - Target canvas element
 * @param {Object} options - Rendering options
 * @param {number} options.moduleSize - Size of each module in pixels (default: 10)
 * @param {string} options.darkColor - Color of dark modules (default: '#000000')
 * @param {string} options.lightColor - Color of light modules (default: '#ffffff')
 */
export function renderToCanvas(bitmap, canvas, options = {}) {
  const {
    moduleSize = 10,
    darkColor = "#000000",
    lightColor = "#ffffff",
  } = options;

  const size = bitmap.length * moduleSize;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");

  // Fill background
  ctx.fillStyle = lightColor;
  ctx.fillRect(0, 0, size, size);

  // Draw dark modules
  ctx.fillStyle = darkColor;
  for (let y = 0; y < bitmap.length; y++) {
    for (let x = 0; x < bitmap[y].length; x++) {
      if (bitmap[y][x]) {
        ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize, moduleSize);
      }
    }
  }
}

/**
 * Create a new canvas with the QR code rendered.
 *
 * @param {boolean[][]} bitmap - 2D boolean array
 * @param {Object} options - Rendering options (same as renderToCanvas)
 * @returns {HTMLCanvasElement} Canvas with rendered QR code
 */
export function createCanvas(bitmap, options = {}) {
  const canvas = document.createElement("canvas");
  renderToCanvas(bitmap, canvas, options);
  return canvas;
}

/**
 * Render a QR code to a data URL (PNG).
 *
 * @param {boolean[][]} bitmap - 2D boolean array
 * @param {Object} options - Rendering options
 * @returns {string} Data URL of PNG image
 */
export function renderToDataURL(bitmap, options = {}) {
  const canvas = createCanvas(bitmap, options);
  return canvas.toDataURL("image/png");
}

/**
 * Render directly from a QREncodeResult.
 *
 * @param {QREncodeResult} result - Encoding result
 * @param {HTMLCanvasElement} canvas - Target canvas element
 * @param {Object} options - Rendering options
 */
export function renderResultToCanvas(result, canvas, options = {}) {
  renderToCanvas(result.getBitmap(), canvas, options);
}
