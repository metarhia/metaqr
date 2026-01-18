'use strict';

/**
 * QR Code encoding modes and related constants.
 * Reference: ISO/IEC 18004:2006
 */

// Data encoding modes
const MODE = {
  NUMERIC: 0b0001, // 0-9
  ALPHANUMERIC: 0b0010, // 0-9, A-Z, space, $%*+-./:
  BYTE: 0b0100, // 8-bit bytes
  KANJI: 0b1000, // Kanji characters (not implemented)
  ECI: 0b0111, // Extended Channel Interpretation (not implemented)
};

// Character count indicator bit lengths per version range
// [numeric, alphanumeric, byte]
const CHAR_COUNT_BITS = {
  '1-9': { numeric: 10, alphanumeric: 9, byte: 8 },
  '10-26': { numeric: 12, alphanumeric: 11, byte: 16 },
  '27-40': { numeric: 14, alphanumeric: 13, byte: 16 },
};

// Alphanumeric character set and encoding values
const ALPHANUMERIC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

// Alphanumeric character to value mapping
const ALPHANUMERIC_VALUES = {};
for (let i = 0; i < ALPHANUMERIC_CHARS.length; i++) {
  ALPHANUMERIC_VALUES[ALPHANUMERIC_CHARS[i]] = i;
}

// Error correction levels
const ECC_LEVEL = {
  L: 0, // ~7% recovery
  M: 1, // ~15% recovery
  Q: 2, // ~25% recovery
  H: 3, // ~30% recovery
};

// ECC level names for display
const ECC_LEVEL_NAME = ['L', 'M', 'Q', 'H'];

// Format info ECC level encoding (2 bits)
// Note: The order is different from the level constants
const FORMAT_INFO_ECC = {
  L: 0b01,
  M: 0b00,
  Q: 0b11,
  H: 0b10,
};

// Terminator pattern (4 bits of zeros, or less if data capacity is reached)
const TERMINATOR_LENGTH = 4;

// Padding bytes (alternating pattern after terminator)
const PAD_BYTE_1 = 0b11101100; // 0xEC
const PAD_BYTE_2 = 0b00010001; // 0x11

module.exports = {
  MODE,
  CHAR_COUNT_BITS,
  ALPHANUMERIC_CHARS,
  ALPHANUMERIC_VALUES,
  ECC_LEVEL,
  ECC_LEVEL_NAME,
  FORMAT_INFO_ECC,
  TERMINATOR_LENGTH,
  PAD_BYTE_1,
  PAD_BYTE_2,
};
