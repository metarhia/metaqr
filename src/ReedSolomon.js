/**
 * ReedSolomon - Reed-Solomon error correction encoding for QR codes.
 * Based on Go implementation: reedsolomon/reed_solomon.go
 */

import { BitBuffer } from "./BitBuffer.js";
import { GFPoly, gfExp } from "./GF256.js";

/**
 * Generate Reed-Solomon generator polynomial of given degree.
 * g(x) = (x + α^0)(x + α^1)...(x + α^(degree-1))
 */
export function generateGeneratorPolynomial(degree) {
  if (degree < 2) {
    throw new Error("Generator polynomial degree must be >= 2");
  }

  // Start with g(x) = 1
  let generator = new GFPoly([1]);

  // Multiply by (x + α^i) for i = 0 to degree-1
  for (let i = 0; i < degree; i++) {
    // (x + α^i) = [α^i, 1] (coefficients for x^0 and x^1)
    const factor = new GFPoly([gfExp(i), 1]);
    generator = generator.multiply(factor);
  }

  return generator;
}

// Cache generator polynomials for performance
const generatorCache = new Map();

/**
 * Get or create generator polynomial of given degree (cached).
 */
function getGenerator(degree) {
  if (!generatorCache.has(degree)) {
    generatorCache.set(degree, generateGeneratorPolynomial(degree));
  }
  return generatorCache.get(degree);
}

/**
 * Encode data with Reed-Solomon error correction.
 *
 * @param {BitBuffer} data - Input data bits
 * @param {number} numECBytes - Number of error correction bytes to generate
 * @returns {BitBuffer} - Data with EC bytes appended
 */
export function encode(data, numECBytes) {
  // Convert data bits to polynomial
  // Each byte becomes a coefficient
  const numDataBytes = Math.ceil(data.length / 8);
  const dataBytes = new Uint8Array(numDataBytes);

  for (let i = 0; i < numDataBytes; i++) {
    dataBytes[i] = data.byteAt(i * 8);
  }

  // Create polynomial from data
  let dataPoly = GFPoly.fromBytes(dataBytes);

  // Multiply by x^numECBytes to make room for EC bytes
  dataPoly = dataPoly.multiplyByMonomial(1, numECBytes);

  // Get generator polynomial
  const generator = getGenerator(numECBytes);

  // Calculate remainder (EC bytes)
  const remainder = dataPoly.remainder(generator);

  // Get EC bytes from remainder
  const ecBytes = remainder.toBytes(numECBytes);

  // Combine original data with EC bytes
  const result = data.clone();
  result.appendBytes(ecBytes);

  return result;
}

/**
 * Encode a single block of data bytes with Reed-Solomon.
 *
 * @param {Uint8Array} dataBytes - Input data bytes
 * @param {number} numECBytes - Number of error correction bytes
 * @returns {Uint8Array} - Data bytes followed by EC bytes
 */
export function encodeBytes(dataBytes, numECBytes) {
  // Create polynomial from data
  let dataPoly = GFPoly.fromBytes(dataBytes);

  // Multiply by x^numECBytes
  dataPoly = dataPoly.multiplyByMonomial(1, numECBytes);

  // Get generator polynomial
  const generator = getGenerator(numECBytes);

  // Calculate remainder
  const remainder = dataPoly.remainder(generator);

  // Get EC bytes
  const ecBytes = remainder.toBytes(numECBytes);

  // Combine data + EC bytes
  const result = new Uint8Array(dataBytes.length + numECBytes);
  result.set(dataBytes, 0);
  result.set(ecBytes, dataBytes.length);

  return result;
}
