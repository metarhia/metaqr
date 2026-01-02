/**
 * QRMatrix - 2D matrix representation and construction for QR codes.
 * Based on Go implementation: symbol.go, regular_symbol.go
 */

import { BitBuffer } from "./BitBuffer.js";
import { ECC_LEVEL } from "./constants/modes.js";
import {
  ALIGNMENT_PATTERN,
  ALIGNMENT_PATTERN_CENTERS,
  FINDER_PATTERN,
  FINDER_PATTERN_H_BORDER,
  FINDER_PATTERN_SIZE,
  FINDER_PATTERN_V_BORDER,
  PENALTY_WEIGHT_1,
  PENALTY_WEIGHT_2,
  PENALTY_WEIGHT_3,
  PENALTY_WEIGHT_4,
} from "./constants/patterns.js";
import {
  FORMAT_INFO,
  getQuietZoneSize,
  getSymbolSize,
  VERSION_INFO,
} from "./constants/versions.js";

/**
 * QRMatrix represents a QR code as a 2D boolean matrix.
 */
export class QRMatrix {
  /**
   * Create a new QR matrix.
   * @param {number} symbolSize - Size of the QR symbol (without quiet zone)
   * @param {number} quietZoneSize - Size of the quiet zone border
   */
  constructor(symbolSize, quietZoneSize = 0) {
    this.symbolSize = symbolSize;
    this.quietZoneSize = quietZoneSize;
    this.size = symbolSize + 2 * quietZoneSize;

    // Initialize module and isUsed arrays
    this.modules = [];
    this.isUsed = [];

    for (let y = 0; y < this.size; y++) {
      this.modules.push(new Array(this.size).fill(false));
      this.isUsed.push(new Array(this.size).fill(false));
    }
  }

  /**
   * Get module value at (x, y) in symbol coordinates.
   */
  get(x, y) {
    return this.modules[y + this.quietZoneSize][x + this.quietZoneSize];
  }

  /**
   * Set module value at (x, y) in symbol coordinates.
   */
  set(x, y, value) {
    this.modules[y + this.quietZoneSize][x + this.quietZoneSize] = value;
    this.isUsed[y + this.quietZoneSize][x + this.quietZoneSize] = true;
  }

  /**
   * Check if module at (x, y) has been set.
   */
  isEmpty(x, y) {
    return !this.isUsed[y + this.quietZoneSize][x + this.quietZoneSize];
  }

  /**
   * Set a 2D pattern starting at (x, y).
   */
  setPattern(x, y, pattern) {
    for (let j = 0; j < pattern.length; j++) {
      for (let i = 0; i < pattern[j].length; i++) {
        this.set(x + i, y + j, pattern[j][i]);
      }
    }
  }

  /**
   * Get the bitmap including quiet zone.
   */
  getBitmap() {
    return this.modules.map((row) => row.slice());
  }

  /**
   * Count number of unset modules.
   */
  countEmpty() {
    let count = 0;
    for (let y = 0; y < this.symbolSize; y++) {
      for (let x = 0; x < this.symbolSize; x++) {
        if (this.isEmpty(x, y)) count++;
      }
    }
    return count;
  }

  /**
   * Calculate penalty score for mask evaluation.
   */
  penaltyScore() {
    return (
      this._penalty1() + this._penalty2() + this._penalty3() + this._penalty4()
    );
  }

  /**
   * Penalty 1: Adjacent modules in same color (row/column).
   */
  _penalty1() {
    let penalty = 0;

    // Check columns
    for (let x = 0; x < this.symbolSize; x++) {
      let lastValue = this.get(x, 0);
      let count = 1;

      for (let y = 1; y < this.symbolSize; y++) {
        const v = this.get(x, y);
        if (v !== lastValue) {
          count = 1;
          lastValue = v;
        } else {
          count++;
          if (count === 6) {
            penalty += PENALTY_WEIGHT_1 + 1;
          } else if (count > 6) {
            penalty++;
          }
        }
      }
    }

    // Check rows
    for (let y = 0; y < this.symbolSize; y++) {
      let lastValue = this.get(0, y);
      let count = 1;

      for (let x = 1; x < this.symbolSize; x++) {
        const v = this.get(x, y);
        if (v !== lastValue) {
          count = 1;
          lastValue = v;
        } else {
          count++;
          if (count === 6) {
            penalty += PENALTY_WEIGHT_1 + 1;
          } else if (count > 6) {
            penalty++;
          }
        }
      }
    }

    return penalty;
  }

  /**
   * Penalty 2: Block of modules in same color (2x2).
   */
  _penalty2() {
    let penalty = 0;

    for (let y = 1; y < this.symbolSize; y++) {
      for (let x = 1; x < this.symbolSize; x++) {
        const topLeft = this.get(x - 1, y - 1);
        const above = this.get(x, y - 1);
        const left = this.get(x - 1, y);
        const current = this.get(x, y);

        if (current === left && current === above && current === topLeft) {
          penalty++;
        }
      }
    }

    return penalty * PENALTY_WEIGHT_2;
  }

  /**
   * Penalty 3: Finder-like pattern (1:1:3:1:1).
   */
  _penalty3() {
    let penalty = 0;

    // Check rows
    for (let y = 0; y < this.symbolSize; y++) {
      let bitBuffer = 0;

      for (let x = 0; x < this.symbolSize; x++) {
        bitBuffer = (bitBuffer << 1) & 0x7ff;
        if (this.get(x, y)) {
          bitBuffer |= 1;
        }

        // Check for patterns 0b00001011101 (0x5d) or 0b10111010000 (0x5d0)
        const pattern = bitBuffer & 0x7ff;
        if (pattern === 0x05d || pattern === 0x5d0) {
          penalty += PENALTY_WEIGHT_3;
          bitBuffer = 0xff;
        } else if (x === this.symbolSize - 1 && (bitBuffer & 0x7f) === 0x5d) {
          penalty += PENALTY_WEIGHT_3;
        }
      }
    }

    // Check columns
    for (let x = 0; x < this.symbolSize; x++) {
      let bitBuffer = 0;

      for (let y = 0; y < this.symbolSize; y++) {
        bitBuffer = (bitBuffer << 1) & 0x7ff;
        if (this.get(x, y)) {
          bitBuffer |= 1;
        }

        const pattern = bitBuffer & 0x7ff;
        if (pattern === 0x05d || pattern === 0x5d0) {
          penalty += PENALTY_WEIGHT_3;
          bitBuffer = 0xff;
        } else if (y === this.symbolSize - 1 && (bitBuffer & 0x7f) === 0x5d) {
          penalty += PENALTY_WEIGHT_3;
        }
      }
    }

    return penalty;
  }

  /**
   * Penalty 4: Dark/light module ratio deviation from 50%.
   */
  _penalty4() {
    const numModules = this.symbolSize * this.symbolSize;
    let numDark = 0;

    for (let y = 0; y < this.symbolSize; y++) {
      for (let x = 0; x < this.symbolSize; x++) {
        if (this.get(x, y)) {
          numDark++;
        }
      }
    }

    let deviation = Math.floor(numModules / 2) - numDark;
    if (deviation < 0) deviation = -deviation;

    return (
      PENALTY_WEIGHT_4 * Math.floor(deviation / Math.floor(numModules / 20))
    );
  }
}

/**
 * Build a complete QR code matrix.
 *
 * @param {number} version - QR code version (1-40)
 * @param {number} eccLevel - Error correction level (0-3)
 * @param {number} mask - Mask pattern (0-7)
 * @param {BitBuffer} data - Encoded data with EC
 * @param {boolean} includeQuietZone - Whether to include quiet zone
 * @returns {QRMatrix}
 */
export function buildMatrix(
  version,
  eccLevel,
  mask,
  data,
  includeQuietZone = true
) {
  const symbolSize = getSymbolSize(version);
  const quietZoneSize = includeQuietZone ? getQuietZoneSize() : 0;

  const matrix = new QRMatrix(symbolSize, quietZoneSize);

  // Add fixed patterns
  addFinderPatterns(matrix);
  addAlignmentPatterns(matrix, version);
  addTimingPatterns(matrix);
  addFormatInfo(matrix, eccLevel, mask);
  addVersionInfo(matrix, version);

  // Add data with mask
  addData(matrix, data, mask);

  return matrix;
}

/**
 * Add finder patterns to the matrix.
 */
function addFinderPatterns(matrix) {
  const size = matrix.symbolSize;
  const fpSize = FINDER_PATTERN_SIZE;

  // Top-left
  matrix.setPattern(0, 0, FINDER_PATTERN);
  matrix.setPattern(0, fpSize, FINDER_PATTERN_H_BORDER);
  matrix.setPattern(fpSize, 0, FINDER_PATTERN_V_BORDER);

  // Top-right
  matrix.setPattern(size - fpSize, 0, FINDER_PATTERN);
  matrix.setPattern(size - fpSize - 1, fpSize, FINDER_PATTERN_H_BORDER);
  matrix.setPattern(size - fpSize - 1, 0, FINDER_PATTERN_V_BORDER);

  // Bottom-left
  matrix.setPattern(0, size - fpSize, FINDER_PATTERN);
  matrix.setPattern(0, size - fpSize - 1, FINDER_PATTERN_H_BORDER);
  matrix.setPattern(fpSize, size - fpSize - 1, FINDER_PATTERN_V_BORDER);
}

/**
 * Add alignment patterns to the matrix.
 */
function addAlignmentPatterns(matrix, version) {
  const centers = ALIGNMENT_PATTERN_CENTERS[version];

  for (const x of centers) {
    for (const y of centers) {
      // Skip if overlapping with finder pattern
      if (!matrix.isEmpty(x, y)) {
        continue;
      }
      matrix.setPattern(x - 2, y - 2, ALIGNMENT_PATTERN);
    }
  }
}

/**
 * Add timing patterns to the matrix.
 */
function addTimingPatterns(matrix) {
  const fpSize = FINDER_PATTERN_SIZE;
  let value = true;

  for (let i = fpSize + 1; i < matrix.symbolSize - fpSize; i++) {
    matrix.set(i, fpSize - 1, value);
    matrix.set(fpSize - 1, i, value);
    value = !value;
  }
}

/**
 * Add format information to the matrix.
 */
function addFormatInfo(matrix, eccLevel, mask) {
  const fpSize = FINDER_PATTERN_SIZE;
  const size = matrix.symbolSize;

  // Calculate format info bits
  // Format ID = (ECC level bits << 3) | mask
  let formatID;
  switch (eccLevel) {
    case ECC_LEVEL.L:
      formatID = 0x08;
      break;
    case ECC_LEVEL.M:
      formatID = 0x00;
      break;
    case ECC_LEVEL.Q:
      formatID = 0x18;
      break;
    case ECC_LEVEL.H:
      formatID = 0x10;
      break;
    default:
      throw new Error(`Invalid ECC level: ${eccLevel}`);
  }
  formatID |= mask & 0x7;

  const formatBits = FORMAT_INFO[formatID];

  // Helper to get bit at position i (matching Go's f.At(l-i) where l=14)
  // Go's bitset stores MSB at position 0, so f.At(14-i) = bit i from LSB
  const getBit = (i) => ((formatBits >> i) & 1) === 1;

  // Bits 0-7: under top-right finder
  for (let i = 0; i <= 7; i++) {
    matrix.set(size - i - 1, fpSize + 1, getBit(i));
  }

  // Bits 0-5: right of top-left finder
  for (let i = 0; i <= 5; i++) {
    matrix.set(fpSize + 1, i, getBit(i));
  }

  // Bits 6-8: corner of top-left finder
  matrix.set(fpSize + 1, fpSize, getBit(6));
  matrix.set(fpSize + 1, fpSize + 1, getBit(7));
  matrix.set(fpSize, fpSize + 1, getBit(8));

  // Bits 9-14: underside of top-left finder
  for (let i = 9; i <= 14; i++) {
    matrix.set(14 - i, fpSize + 1, getBit(i));
  }

  // Bits 8-14: right side of bottom-left finder
  for (let i = 8; i <= 14; i++) {
    matrix.set(fpSize + 1, size - fpSize + i - 8, getBit(i));
  }

  // Always-dark module
  matrix.set(fpSize + 1, size - fpSize - 1, true);
}

/**
 * Add version information (for versions 7+).
 */
function addVersionInfo(matrix, version) {
  if (version < 7) return;

  const fpSize = FINDER_PATTERN_SIZE;
  const size = matrix.symbolSize;
  const versionBits = VERSION_INFO[version];

  // Helper to get bit at position i (matching Go's v.At(l-i) where l=17)
  const getBit = (i) => ((versionBits >> i) & 1) === 1;

  for (let i = 0; i < 18; i++) {
    const bit = getBit(i);
    // Above bottom-left finder
    matrix.set(Math.floor(i / 3), size - fpSize - 4 + (i % 3), bit);
    // Left of top-right finder
    matrix.set(size - fpSize - 4 + (i % 3), Math.floor(i / 3), bit);
  }
}

/**
 * Add data bits to the matrix with masking.
 */
function addData(matrix, data, mask) {
  const size = matrix.symbolSize;
  let xOffset = 1;
  let dir = -1; // -1 = up, 1 = down
  let x = size - 2;
  let y = size - 1;

  for (let i = 0; i < data.length; i++) {
    // Apply mask
    const masked = applyMask(x + xOffset, y, mask) !== data.at(i);
    matrix.set(x + xOffset, y, masked);

    if (i === data.length - 1) break;

    // Find next free position
    while (true) {
      if (xOffset === 1) {
        xOffset = 0;
      } else {
        xOffset = 1;

        if (dir === -1) {
          if (y > 0) {
            y--;
          } else {
            dir = 1;
            x -= 2;
          }
        } else {
          if (y < size - 1) {
            y++;
          } else {
            dir = -1;
            x -= 2;
          }
        }
      }

      // Skip vertical timing pattern
      if (x === 5) {
        x--;
      }

      if (matrix.isEmpty(x + xOffset, y)) {
        break;
      }
    }
  }
}

/**
 * Apply mask pattern and return whether the module should be inverted.
 */
function applyMask(x, y, mask) {
  switch (mask) {
    case 0:
      return (y + x) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (y + x) % 3 === 0;
    case 4:
      return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5:
      return ((y * x) % 2) + ((y * x) % 3) === 0;
    case 6:
      return (((y * x) % 2) + ((y * x) % 3)) % 2 === 0;
    case 7:
      return (((y + x) % 2) + ((y * x) % 3)) % 2 === 0;
    default:
      throw new Error(`Invalid mask pattern: ${mask}`);
  }
}

/**
 * Find the best mask pattern (lowest penalty score).
 */
export function findBestMask(version, eccLevel, data, includeQuietZone = true) {
  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestMatrix = null;

  for (let mask = 0; mask < 8; mask++) {
    const matrix = buildMatrix(version, eccLevel, mask, data, includeQuietZone);
    const penalty = matrix.penaltyScore();

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestMatrix = matrix;
    }
  }

  return { mask: bestMask, penalty: bestPenalty, matrix: bestMatrix };
}
