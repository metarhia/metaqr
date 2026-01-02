/**
 * QR Code Encoder Library
 *
 * A JavaScript implementation of QR Code encoding based on ISO/IEC 18004:2006.
 * Ported from the Go implementation: github.com/skip2/go-qrcode
 *
 * @example
 * import { encode } from './index.js';
 *
 * const qr = encode('https://example.com', { errorCorrection: 'M' });
 * console.log(qr.toString());
 */

// Main encoding API
export { ECC_LEVEL, QREncodeResult, encode, encodeText } from "./QREncoder.js";

// Core components (for advanced usage)
export { BitBuffer } from "./BitBuffer.js";
export { GFPoly, gfAdd, gfDivide, gfExp, gfMultiply } from "./GF256.js";
export { QRMatrix, buildMatrix, findBestMask } from "./QRMatrix.js";
export {
  encode as rsEncode,
  encodeBytes as rsEncodeBytes,
} from "./ReedSolomon.js";

// Constants (for advanced usage)
export { ECC_LEVEL as ErrorCorrectionLevel, MODE } from "./constants/modes.js";
export {
  ALIGNMENT_PATTERN_CENTERS,
  FINDER_PATTERN,
} from "./constants/patterns.js";
export {
  VERSIONS,
  chooseVersion,
  getSymbolSize,
  getVersion,
} from "./constants/versions.js";

// Renderers
export {
  createCanvas,
  renderResultToCanvas,
  renderToCanvas,
  renderToDataURL,
} from "./renderers/CanvasRenderer.js";
export {
  renderResultToSVG,
  renderToSVG,
  renderToSVGDataURL,
} from "./renderers/SVGRenderer.js";

/**
 * Quick encode function - generates QR code with default settings.
 * @param {string} text - Text to encode
 * @returns {QREncodeResult}
 */
export { encodeText as qrcode } from "./QREncoder.js";
