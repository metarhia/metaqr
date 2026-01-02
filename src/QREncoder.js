/**
 * QREncoder - Main QR code encoding pipeline.
 * Based on Go implementation: encoder.go, qrcode.go
 */

import { BitBuffer } from "./BitBuffer.js";
import { findBestMask } from "./QRMatrix.js";
import { encodeBytes } from "./ReedSolomon.js";
import {
  CHAR_COUNT_BITS,
  ECC_LEVEL,
  MODE,
  PAD_BYTE_1,
  PAD_BYTE_2,
} from "./constants/modes.js";
import {
  chooseVersion,
  getDataCapacity,
  getVersion,
} from "./constants/versions.js";

/**
 * Encoding result containing the QR matrix and metadata.
 */
export class QREncodeResult {
  constructor(matrix, version, eccLevel, mask, content) {
    this.matrix = matrix;
    this.version = version;
    this.eccLevel = eccLevel;
    this.mask = mask;
    this.content = content;
  }

  /**
   * Get the QR code as a 2D boolean array.
   */
  getBitmap() {
    return this.matrix.getBitmap();
  }

  /**
   * Get the size of the QR code (including quiet zone).
   */
  get size() {
    return this.matrix.size;
  }

  /**
   * Convert to string representation (text art).
   */
  toString(inverted = false) {
    const bitmap = this.getBitmap();
    let result = "";

    for (const row of bitmap) {
      for (const cell of row) {
        result += cell !== inverted ? "██" : "  ";
      }
      result += "\n";
    }

    return result;
  }

  /**
   * Convert to compact string (half-height blocks).
   */
  toCompactString(inverted = false) {
    const bitmap = this.getBitmap();
    let result = "";

    for (let y = 0; y < bitmap.length - 1; y += 2) {
      for (let x = 0; x < bitmap[y].length; x++) {
        const top = bitmap[y][x] !== inverted;
        const bottom = bitmap[y + 1][x] !== inverted;

        if (top && bottom) result += "█";
        else if (top) result += "▀";
        else if (bottom) result += "▄";
        else result += " ";
      }
      result += "\n";
    }

    // Handle odd height
    if (bitmap.length % 2 === 1) {
      const y = bitmap.length - 1;
      for (let x = 0; x < bitmap[y].length; x++) {
        result += bitmap[y][x] !== inverted ? "▀" : " ";
      }
      result += "\n";
    }

    return result;
  }
}

/**
 * Encode text to a QR code.
 *
 * @param {string} content - Text to encode
 * @param {Object} options - Encoding options
 * @param {string} options.errorCorrection - 'L', 'M', 'Q', or 'H' (default: 'M')
 * @param {number} options.version - Force specific version 1-40 (default: auto)
 * @param {boolean} options.includeQuietZone - Include quiet zone border (default: true)
 * @returns {QREncodeResult}
 */
export function encode(content, options = {}) {
  const {
    errorCorrection = "M",
    version = null,
    includeQuietZone = true,
  } = options;

  // Parse ECC level
  const eccLevel = parseEccLevel(errorCorrection);

  // Convert content to bytes
  const contentBytes = new TextEncoder().encode(content);

  if (contentBytes.length === 0) {
    throw new Error("Content cannot be empty");
  }

  // Determine the best encoding mode and encode data
  const { encoded, mode } = encodeData(contentBytes);

  // Choose version
  let versionConfig;
  if (version !== null) {
    // Use forced version
    if (version < 1 || version > 40) {
      throw new Error(`Invalid version ${version} (must be 1-40)`);
    }
    versionConfig = getVersion(version, eccLevel);
    if (!versionConfig) {
      throw new Error(
        `Cannot find version ${version} with ECC level ${errorCorrection}`
      );
    }

    const capacity = getDataCapacity(versionConfig);
    if (encoded.length > capacity) {
      throw new Error(
        `Content too large for version ${version}: ` +
          `needs ${encoded.length} bits, capacity is ${capacity} bits`
      );
    }
  } else {
    // Auto-select version
    const encoderType = getEncoderTypeForMode(mode, contentBytes.length);
    versionConfig = chooseVersion(
      eccLevel,
      encoded.length,
      encoderType.min,
      encoderType.max
    );

    if (!versionConfig) {
      throw new Error("Content too large to encode in any QR code version");
    }
  }

  // Add terminator bits
  const numDataBits = getDataCapacity(versionConfig);
  const numTerminatorBits = Math.min(4, numDataBits - encoded.length);
  encoded.appendNumBits(numTerminatorBits, false);

  // Pad to byte boundary
  const padToByte = (8 - (encoded.length % 8)) % 8;
  encoded.appendNumBits(padToByte, false);

  // Pad with alternating bytes
  let padByte = PAD_BYTE_1;
  while (encoded.length < numDataBits) {
    encoded.appendByte(padByte, 8);
    padByte = padByte === PAD_BYTE_1 ? PAD_BYTE_2 : PAD_BYTE_1;
  }

  // Split into blocks and apply error correction
  const finalData = encodeBlocks(encoded, versionConfig);

  // Find best mask and build final matrix
  const { mask, matrix } = findBestMask(
    versionConfig.version,
    eccLevel,
    finalData,
    includeQuietZone
  );

  // Verify all modules are filled
  const empty = matrix.countEmpty();
  if (empty !== 0) {
    throw new Error(`Bug: ${empty} empty modules remain (expected 0)`);
  }

  return new QREncodeResult(
    matrix,
    versionConfig.version,
    eccLevel,
    mask,
    content
  );
}

/**
 * Parse error correction level string to constant.
 */
function parseEccLevel(level) {
  switch (level.toUpperCase()) {
    case "L":
      return ECC_LEVEL.L;
    case "M":
      return ECC_LEVEL.M;
    case "Q":
      return ECC_LEVEL.Q;
    case "H":
      return ECC_LEVEL.H;
    default:
      throw new Error(`Invalid error correction level: ${level}`);
  }
}

/**
 * Get the encoding mode for a single byte.
 */
function getModeForByte(byte) {
  // Numeric: 0-9 (0x30-0x39)
  if (byte >= 0x30 && byte <= 0x39) {
    return MODE.NUMERIC;
  }
  // Alphanumeric: 0-9, A-Z, space, $%*+-./:
  if (
    (byte >= 0x41 && byte <= 0x5a) || // A-Z
    byte === 0x20 || // space
    byte === 0x24 || // $
    byte === 0x25 || // %
    byte === 0x2a || // *
    byte === 0x2b || // +
    byte === 0x2d || // -
    byte === 0x2e || // .
    byte === 0x2f || // /
    byte === 0x3a // :
  ) {
    return MODE.ALPHANUMERIC;
  }
  return MODE.BYTE;
}

/**
 * Get the highest (most general) mode needed for all bytes.
 */
function getHighestMode(bytes) {
  let highest = MODE.NUMERIC;
  for (const byte of bytes) {
    const mode = getModeForByte(byte);
    if (mode > highest) highest = mode;
  }
  return highest;
}

/**
 * Classify bytes into segments by mode.
 */
function classifySegments(bytes) {
  if (bytes.length === 0) return [];

  const segments = [];
  let start = 0;
  let currentMode = getModeForByte(bytes[0]);

  for (let i = 1; i < bytes.length; i++) {
    const mode = getModeForByte(bytes[i]);
    if (mode !== currentMode) {
      segments.push({ mode: currentMode, data: bytes.slice(start, i) });
      start = i;
      currentMode = mode;
    }
  }
  segments.push({ mode: currentMode, data: bytes.slice(start) });

  return segments;
}

/**
 * Calculate encoded length for n characters in given mode.
 */
function getEncodedLength(mode, n, versionType) {
  const charCountBits = CHAR_COUNT_BITS[versionType];
  let modeIndicatorBits = 4;
  let charCount;
  let dataBits;

  switch (mode) {
    case MODE.NUMERIC:
      charCount = charCountBits.numeric;
      // 10 bits per 3 digits, plus remainder
      dataBits = Math.floor(n / 3) * 10;
      if (n % 3 === 1) dataBits += 4;
      else if (n % 3 === 2) dataBits += 7;
      break;
    case MODE.ALPHANUMERIC:
      charCount = charCountBits.alphanumeric;
      // 11 bits per 2 chars, 6 bits for odd char
      dataBits = Math.floor(n / 2) * 11 + (n % 2) * 6;
      break;
    case MODE.BYTE:
    default:
      charCount = charCountBits.byte;
      dataBits = n * 8;
      break;
  }

  return modeIndicatorBits + charCount + dataBits;
}

/**
 * Optimize segments by coalescing adjacent segments when beneficial.
 */
function optimizeSegments(segments, versionType) {
  if (segments.length === 0) return [];

  const optimized = [];
  let i = 0;

  while (i < segments.length) {
    let currentMode = segments[i].mode;
    let currentData = [...segments[i].data];
    let j = i + 1;

    // Try to coalesce with following segments
    while (j < segments.length) {
      const nextMode = segments[j].mode;
      const nextData = segments[j].data;

      // Can only coalesce if next mode is <= current mode
      // (numeric can absorb numeric, alphanumeric can absorb numeric/alphanumeric, etc.)
      if (nextMode > currentMode) break;

      // Calculate lengths
      const coalescedLen = getEncodedLength(
        currentMode,
        currentData.length + nextData.length,
        versionType
      );
      const separateLen =
        getEncodedLength(currentMode, currentData.length, versionType) +
        getEncodedLength(nextMode, nextData.length, versionType);

      if (coalescedLen < separateLen) {
        // Coalesce
        currentData.push(...nextData);
        j++;
      } else {
        break;
      }
    }

    optimized.push({ mode: currentMode, data: new Uint8Array(currentData) });
    i = j;
  }

  return optimized;
}

/**
 * Encode alphanumeric character to its value (0-44).
 */
function encodeAlphanumericChar(byte) {
  if (byte >= 0x30 && byte <= 0x39) return byte - 0x30; // 0-9 -> 0-9
  if (byte >= 0x41 && byte <= 0x5a) return byte - 0x41 + 10; // A-Z -> 10-35
  if (byte === 0x20) return 36; // space
  if (byte === 0x24) return 37; // $
  if (byte === 0x25) return 38; // %
  if (byte === 0x2a) return 39; // *
  if (byte === 0x2b) return 40; // +
  if (byte === 0x2d) return 41; // -
  if (byte === 0x2e) return 42; // .
  if (byte === 0x2f) return 43; // /
  if (byte === 0x3a) return 44; // :
  throw new Error(`Invalid alphanumeric character: ${byte}`);
}

/**
 * Version type ranges.
 */
const VERSION_RANGES = [
  { min: 1, max: 9, type: "1-9" },
  { min: 10, max: 26, type: "10-26" },
  { min: 27, max: 40, type: "27-40" },
];

/**
 * Get encoder type range based on mode and data length.
 */
function getEncoderTypeForMode(mode, length) {
  for (const range of VERSION_RANGES) {
    const charCountBits = CHAR_COUNT_BITS[range.type];
    let maxLength;
    switch (mode) {
      case MODE.NUMERIC:
        maxLength = (1 << charCountBits.numeric) - 1;
        break;
      case MODE.ALPHANUMERIC:
        maxLength = (1 << charCountBits.alphanumeric) - 1;
        break;
      default:
        maxLength = (1 << charCountBits.byte) - 1;
    }
    if (length <= maxLength) {
      return range;
    }
  }
  return VERSION_RANGES[2];
}

/**
 * Encode a single segment to the bit buffer.
 */
function encodeSegment(segment, versionType, encoded) {
  const { mode, data } = segment;
  const charCountBits = CHAR_COUNT_BITS[versionType];

  // Add mode indicator (4 bits)
  encoded.appendNumber(mode, 4);

  // Add character count
  let charCount;
  switch (mode) {
    case MODE.NUMERIC:
      charCount = charCountBits.numeric;
      break;
    case MODE.ALPHANUMERIC:
      charCount = charCountBits.alphanumeric;
      break;
    default:
      charCount = charCountBits.byte;
  }
  encoded.appendNumber(data.length, charCount);

  // Encode data based on mode
  switch (mode) {
    case MODE.NUMERIC:
      // Encode 3 digits at a time as 10 bits
      for (let i = 0; i < data.length; i += 3) {
        const remaining = data.length - i;
        let value = 0;
        let bits = 0;

        for (let j = 0; j < Math.min(3, remaining); j++) {
          value = value * 10 + (data[i + j] - 0x30);
          bits += j === 0 ? 4 : 3; // 4 bits for 1 digit, 7 for 2, 10 for 3
        }

        // Actually: 1 digit = 4 bits, 2 digits = 7 bits, 3 digits = 10 bits
        if (remaining >= 3) bits = 10;
        else if (remaining === 2) bits = 7;
        else bits = 4;

        encoded.appendNumber(value, bits);
      }
      break;

    case MODE.ALPHANUMERIC:
      // Encode 2 chars at a time as 11 bits
      for (let i = 0; i < data.length; i += 2) {
        const remaining = data.length - i;
        let value = encodeAlphanumericChar(data[i]);
        let bits = 6;

        if (remaining > 1) {
          value = value * 45 + encodeAlphanumericChar(data[i + 1]);
          bits = 11;
        }

        encoded.appendNumber(value, bits);
      }
      break;

    case MODE.BYTE:
    default:
      for (const byte of data) {
        encoded.appendByte(byte, 8);
      }
      break;
  }
}

/**
 * Encode data bytes to bit buffer with optimal mode selection.
 */
function encodeData(bytes) {
  // Classify into segments by mode
  const segments = classifySegments(bytes);

  // Get highest mode needed (for fallback comparison)
  const highestMode = getHighestMode(bytes);

  // Determine version type (start with smallest)
  const range = getEncoderTypeForMode(highestMode, bytes.length);
  const versionType = range.type;

  // Optimize segments
  const optimized = optimizeSegments(segments, versionType);

  // Calculate optimized length
  let optimizedLength = 0;
  for (const seg of optimized) {
    optimizedLength += getEncodedLength(seg.mode, seg.data.length, versionType);
  }

  // Calculate single-segment length (using highest mode)
  const singleLength = getEncodedLength(highestMode, bytes.length, versionType);

  // Choose the shorter encoding
  const encoded = new BitBuffer();
  let effectiveMode = highestMode;

  if (singleLength <= optimizedLength) {
    // Use single segment with highest mode
    encodeSegment({ mode: highestMode, data: bytes }, versionType, encoded);
  } else {
    // Use optimized segments
    for (const seg of optimized) {
      encodeSegment(seg, versionType, encoded);
    }
    effectiveMode = optimized[0]?.mode || MODE.BYTE;
  }

  return { encoded, mode: effectiveMode };
}

/**
 * Split data into blocks, apply EC, and interleave.
 */
function encodeBlocks(data, versionConfig) {
  const blocks = [];
  let dataOffset = 0;

  // Process each block group
  for (const blockGroup of versionConfig.blocks) {
    for (let i = 0; i < blockGroup.count; i++) {
      const numDataBytes = blockGroup.data;
      const numECBytes = blockGroup.total - blockGroup.data;

      // Extract data bytes for this block
      const dataBytes = new Uint8Array(numDataBytes);
      for (let j = 0; j < numDataBytes; j++) {
        dataBytes[j] = data.byteAt(dataOffset);
        dataOffset += 8;
      }

      // Apply Reed-Solomon error correction
      const blockWithEC = encodeBytes(dataBytes, numECBytes);

      blocks.push({
        data: blockWithEC,
        numDataBytes,
        numECBytes,
      });
    }
  }

  // Interleave data codewords
  const result = new BitBuffer();

  // Interleave data bytes
  let hasMore = true;
  for (let i = 0; hasMore; i++) {
    hasMore = false;
    for (const block of blocks) {
      if (i < block.numDataBytes) {
        result.appendByte(block.data[i], 8);
        hasMore = true;
      }
    }
  }

  // Interleave EC bytes
  hasMore = true;
  for (let i = 0; hasMore; i++) {
    hasMore = false;
    for (const block of blocks) {
      const ecOffset = block.numDataBytes + i;
      if (ecOffset < block.data.length) {
        result.appendByte(block.data[ecOffset], 8);
        hasMore = true;
      }
    }
  }

  // Add remainder bits
  result.appendNumBits(versionConfig.remainder, false);

  return result;
}

/**
 * Simple encode function - convenience wrapper.
 */
export function encodeText(text, eccLevel = "M") {
  return encode(text, { errorCorrection: eccLevel });
}

// Export ECC levels for external use
export { ECC_LEVEL };
