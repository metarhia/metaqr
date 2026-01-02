// Copyright (c) 2017-2025 Metarhia contributors (full list in AUTHORS file)
// Version 1.0.0 metaqr MIT License

//#region constants/modes.js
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

export {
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
//#endregion

//#region constants/patterns.js
/**
 * QR Code pattern constants.
 * Reference: ISO/IEC 18004:2006
 */

// Alignment pattern center coordinates for each version (1-40)
// Version 1 has no alignment patterns, version 2+ have alignment patterns
const ALIGNMENT_PATTERN_CENTERS = [
  [], // Version 0 doesn't exist
  [], // Version 1 doesn't use alignment patterns
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
  [6, 26, 50, 74],
  [6, 30, 54, 78],
  [6, 30, 56, 82],
  [6, 30, 58, 86],
  [6, 34, 62, 90],
  [6, 28, 50, 72, 94],
  [6, 26, 50, 74, 98],
  [6, 30, 54, 78, 102],
  [6, 28, 54, 80, 106],
  [6, 32, 58, 84, 110],
  [6, 30, 58, 86, 114],
  [6, 34, 62, 90, 118],
  [6, 26, 50, 74, 98, 122],
  [6, 30, 54, 78, 102, 126],
  [6, 26, 52, 78, 104, 130],
  [6, 30, 56, 82, 108, 134],
  [6, 34, 60, 86, 112, 138],
  [6, 30, 58, 86, 114, 142],
  [6, 34, 62, 90, 118, 146],
  [6, 30, 54, 78, 102, 126, 150],
  [6, 24, 50, 76, 102, 128, 154],
  [6, 28, 54, 80, 106, 132, 158],
  [6, 32, 58, 84, 110, 136, 162],
  [6, 26, 54, 82, 110, 138, 166],
  [6, 30, 58, 86, 114, 142, 170],
];

// Finder pattern (7x7)
const FINDER_PATTERN = [
  [true, true, true, true, true, true, true],
  [true, false, false, false, false, false, true],
  [true, false, true, true, true, false, true],
  [true, false, true, true, true, false, true],
  [true, false, true, true, true, false, true],
  [true, false, false, false, false, false, true],
  [true, true, true, true, true, true, true],
];

const FINDER_PATTERN_SIZE = 7;

// Finder pattern horizontal border (1x8)
const FINDER_PATTERN_H_BORDER = [
  [false, false, false, false, false, false, false, false],
];

// Finder pattern vertical border (8x1)
const FINDER_PATTERN_V_BORDER = [
  [false],
  [false],
  [false],
  [false],
  [false],
  [false],
  [false],
  [false],
];

// Alignment pattern (5x5)
const ALIGNMENT_PATTERN = [
  [true, true, true, true, true],
  [true, false, false, false, true],
  [true, false, true, false, true],
  [true, false, false, false, true],
  [true, true, true, true, true],
];

// Penalty weights for mask evaluation (ISO/IEC 18004:2006)
const PENALTY_WEIGHT_1 = 3; // Adjacent modules in same color
const PENALTY_WEIGHT_2 = 3; // Block of modules in same color
const PENALTY_WEIGHT_3 = 40; // 1:1:3:1:1 pattern
const PENALTY_WEIGHT_4 = 10; // Dark/light ratio deviation

export {
  ALIGNMENT_PATTERN_CENTERS,
  FINDER_PATTERN,
  FINDER_PATTERN_SIZE,
  FINDER_PATTERN_H_BORDER,
  FINDER_PATTERN_V_BORDER,
  ALIGNMENT_PATTERN,
  PENALTY_WEIGHT_1,
  PENALTY_WEIGHT_2,
  PENALTY_WEIGHT_3,
  PENALTY_WEIGHT_4,
};
//#endregion

//#region constants/versions.js
/**
 * QR Code version configurations.
 * 40 versions × 4 ECC levels = 160 configurations.
 * Reference: ISO/IEC 18004:2006
 */

/*
 Version configuration structure:
{
 version,
 level,
 remainderBits,
 blocks: [{ count, totalCodewords, dataCodewords }],
}
*/
const VERSIONS = [
  // Version 1
  {
    version: 1,
    level: ECC_LEVEL.L,
    blocks: [{ count: 1, total: 26, data: 19 }],
    remainder: 0,
  },
  {
    version: 1,
    level: ECC_LEVEL.M,
    blocks: [{ count: 1, total: 26, data: 16 }],
    remainder: 0,
  },
  {
    version: 1,
    level: ECC_LEVEL.Q,
    blocks: [{ count: 1, total: 26, data: 13 }],
    remainder: 0,
  },
  {
    version: 1,
    level: ECC_LEVEL.H,
    blocks: [{ count: 1, total: 26, data: 9 }],
    remainder: 0,
  },
  // Version 2
  {
    version: 2,
    level: ECC_LEVEL.L,
    blocks: [{ count: 1, total: 44, data: 34 }],
    remainder: 7,
  },
  {
    version: 2,
    level: ECC_LEVEL.M,
    blocks: [{ count: 1, total: 44, data: 28 }],
    remainder: 7,
  },
  {
    version: 2,
    level: ECC_LEVEL.Q,
    blocks: [{ count: 1, total: 44, data: 22 }],
    remainder: 7,
  },
  {
    version: 2,
    level: ECC_LEVEL.H,
    blocks: [{ count: 1, total: 44, data: 16 }],
    remainder: 7,
  },
  // Version 3
  {
    version: 3,
    level: ECC_LEVEL.L,
    blocks: [{ count: 1, total: 70, data: 55 }],
    remainder: 7,
  },
  {
    version: 3,
    level: ECC_LEVEL.M,
    blocks: [{ count: 1, total: 70, data: 44 }],
    remainder: 7,
  },
  {
    version: 3,
    level: ECC_LEVEL.Q,
    blocks: [{ count: 2, total: 35, data: 17 }],
    remainder: 7,
  },
  {
    version: 3,
    level: ECC_LEVEL.H,
    blocks: [{ count: 2, total: 35, data: 13 }],
    remainder: 7,
  },
  // Version 4
  {
    version: 4,
    level: ECC_LEVEL.L,
    blocks: [{ count: 1, total: 100, data: 80 }],
    remainder: 7,
  },
  {
    version: 4,
    level: ECC_LEVEL.M,
    blocks: [{ count: 2, total: 50, data: 32 }],
    remainder: 7,
  },
  {
    version: 4,
    level: ECC_LEVEL.Q,
    blocks: [{ count: 2, total: 50, data: 24 }],
    remainder: 7,
  },
  {
    version: 4,
    level: ECC_LEVEL.H,
    blocks: [{ count: 4, total: 25, data: 9 }],
    remainder: 7,
  },
  // Version 5
  {
    version: 5,
    level: ECC_LEVEL.L,
    blocks: [{ count: 1, total: 134, data: 108 }],
    remainder: 7,
  },
  {
    version: 5,
    level: ECC_LEVEL.M,
    blocks: [{ count: 2, total: 67, data: 43 }],
    remainder: 7,
  },
  {
    version: 5,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 2, total: 33, data: 15 },
      { count: 2, total: 34, data: 16 },
    ],
    remainder: 7,
  },
  {
    version: 5,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 2, total: 33, data: 11 },
      { count: 2, total: 34, data: 12 },
    ],
    remainder: 7,
  },
  // Version 6
  {
    version: 6,
    level: ECC_LEVEL.L,
    blocks: [{ count: 2, total: 86, data: 68 }],
    remainder: 7,
  },
  {
    version: 6,
    level: ECC_LEVEL.M,
    blocks: [{ count: 4, total: 43, data: 27 }],
    remainder: 7,
  },
  {
    version: 6,
    level: ECC_LEVEL.Q,
    blocks: [{ count: 4, total: 43, data: 19 }],
    remainder: 7,
  },
  {
    version: 6,
    level: ECC_LEVEL.H,
    blocks: [{ count: 4, total: 43, data: 15 }],
    remainder: 7,
  },
  // Version 7
  {
    version: 7,
    level: ECC_LEVEL.L,
    blocks: [{ count: 2, total: 98, data: 78 }],
    remainder: 0,
  },
  {
    version: 7,
    level: ECC_LEVEL.M,
    blocks: [{ count: 4, total: 49, data: 31 }],
    remainder: 0,
  },
  {
    version: 7,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 2, total: 32, data: 14 },
      { count: 4, total: 33, data: 15 },
    ],
    remainder: 0,
  },
  {
    version: 7,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 4, total: 39, data: 13 },
      { count: 1, total: 40, data: 14 },
    ],
    remainder: 0,
  },
  // Version 8
  {
    version: 8,
    level: ECC_LEVEL.L,
    blocks: [{ count: 2, total: 121, data: 97 }],
    remainder: 0,
  },
  {
    version: 8,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 2, total: 60, data: 38 },
      { count: 2, total: 61, data: 39 },
    ],
    remainder: 0,
  },
  {
    version: 8,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 4, total: 40, data: 18 },
      { count: 2, total: 41, data: 19 },
    ],
    remainder: 0,
  },
  {
    version: 8,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 4, total: 40, data: 14 },
      { count: 2, total: 41, data: 15 },
    ],
    remainder: 0,
  },
  // Version 9
  {
    version: 9,
    level: ECC_LEVEL.L,
    blocks: [{ count: 2, total: 146, data: 116 }],
    remainder: 0,
  },
  {
    version: 9,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 3, total: 58, data: 36 },
      { count: 2, total: 59, data: 37 },
    ],
    remainder: 0,
  },
  {
    version: 9,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 4, total: 36, data: 16 },
      { count: 4, total: 37, data: 17 },
    ],
    remainder: 0,
  },
  {
    version: 9,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 4, total: 36, data: 12 },
      { count: 4, total: 37, data: 13 },
    ],
    remainder: 0,
  },
  // Version 10
  {
    version: 10,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 2, total: 86, data: 68 },
      { count: 2, total: 87, data: 69 },
    ],
    remainder: 0,
  },
  {
    version: 10,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 4, total: 69, data: 43 },
      { count: 1, total: 70, data: 44 },
    ],
    remainder: 0,
  },
  {
    version: 10,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 6, total: 43, data: 19 },
      { count: 2, total: 44, data: 20 },
    ],
    remainder: 0,
  },
  {
    version: 10,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 6, total: 43, data: 15 },
      { count: 2, total: 44, data: 16 },
    ],
    remainder: 0,
  },
  // Version 11
  {
    version: 11,
    level: ECC_LEVEL.L,
    blocks: [{ count: 4, total: 101, data: 81 }],
    remainder: 0,
  },
  {
    version: 11,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 1, total: 80, data: 50 },
      { count: 4, total: 81, data: 51 },
    ],
    remainder: 0,
  },
  {
    version: 11,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 4, total: 50, data: 22 },
      { count: 4, total: 51, data: 23 },
    ],
    remainder: 0,
  },
  {
    version: 11,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 3, total: 36, data: 12 },
      { count: 8, total: 37, data: 13 },
    ],
    remainder: 0,
  },
  // Version 12
  {
    version: 12,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 2, total: 116, data: 92 },
      { count: 2, total: 117, data: 93 },
    ],
    remainder: 0,
  },
  {
    version: 12,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 6, total: 58, data: 36 },
      { count: 2, total: 59, data: 37 },
    ],
    remainder: 0,
  },
  {
    version: 12,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 4, total: 46, data: 20 },
      { count: 6, total: 47, data: 21 },
    ],
    remainder: 0,
  },
  {
    version: 12,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 7, total: 42, data: 14 },
      { count: 4, total: 43, data: 15 },
    ],
    remainder: 0,
  },
  // Version 13
  {
    version: 13,
    level: ECC_LEVEL.L,
    blocks: [{ count: 4, total: 133, data: 107 }],
    remainder: 0,
  },
  {
    version: 13,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 8, total: 59, data: 37 },
      { count: 1, total: 60, data: 38 },
    ],
    remainder: 0,
  },
  {
    version: 13,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 8, total: 44, data: 20 },
      { count: 4, total: 45, data: 21 },
    ],
    remainder: 0,
  },
  {
    version: 13,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 12, total: 33, data: 11 },
      { count: 4, total: 34, data: 12 },
    ],
    remainder: 0,
  },
  // Version 14
  {
    version: 14,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 3, total: 145, data: 115 },
      { count: 1, total: 146, data: 116 },
    ],
    remainder: 3,
  },
  {
    version: 14,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 4, total: 64, data: 40 },
      { count: 5, total: 65, data: 41 },
    ],
    remainder: 3,
  },
  {
    version: 14,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 11, total: 36, data: 16 },
      { count: 5, total: 37, data: 17 },
    ],
    remainder: 3,
  },
  {
    version: 14,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 11, total: 36, data: 12 },
      { count: 5, total: 37, data: 13 },
    ],
    remainder: 3,
  },
  // Version 15
  {
    version: 15,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 5, total: 109, data: 87 },
      { count: 1, total: 110, data: 88 },
    ],
    remainder: 3,
  },
  {
    version: 15,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 5, total: 65, data: 41 },
      { count: 5, total: 66, data: 42 },
    ],
    remainder: 3,
  },
  {
    version: 15,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 5, total: 54, data: 24 },
      { count: 7, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 15,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 11, total: 36, data: 12 },
      { count: 7, total: 37, data: 13 },
    ],
    remainder: 3,
  },
  // Version 16
  {
    version: 16,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 5, total: 122, data: 98 },
      { count: 1, total: 123, data: 99 },
    ],
    remainder: 3,
  },
  {
    version: 16,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 7, total: 73, data: 45 },
      { count: 3, total: 74, data: 46 },
    ],
    remainder: 3,
  },
  {
    version: 16,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 15, total: 43, data: 19 },
      { count: 2, total: 44, data: 20 },
    ],
    remainder: 3,
  },
  {
    version: 16,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 3, total: 45, data: 15 },
      { count: 13, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 17
  {
    version: 17,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 1, total: 135, data: 107 },
      { count: 5, total: 136, data: 108 },
    ],
    remainder: 3,
  },
  {
    version: 17,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 10, total: 74, data: 46 },
      { count: 1, total: 75, data: 47 },
    ],
    remainder: 3,
  },
  {
    version: 17,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 1, total: 50, data: 22 },
      { count: 15, total: 51, data: 23 },
    ],
    remainder: 3,
  },
  {
    version: 17,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 2, total: 42, data: 14 },
      { count: 17, total: 43, data: 15 },
    ],
    remainder: 3,
  },
  // Version 18
  {
    version: 18,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 5, total: 150, data: 120 },
      { count: 1, total: 151, data: 121 },
    ],
    remainder: 3,
  },
  {
    version: 18,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 9, total: 69, data: 43 },
      { count: 4, total: 70, data: 44 },
    ],
    remainder: 3,
  },
  {
    version: 18,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 17, total: 50, data: 22 },
      { count: 1, total: 51, data: 23 },
    ],
    remainder: 3,
  },
  {
    version: 18,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 2, total: 42, data: 14 },
      { count: 19, total: 43, data: 15 },
    ],
    remainder: 3,
  },
  // Version 19
  {
    version: 19,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 3, total: 141, data: 113 },
      { count: 4, total: 142, data: 114 },
    ],
    remainder: 3,
  },
  {
    version: 19,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 3, total: 70, data: 44 },
      { count: 11, total: 71, data: 45 },
    ],
    remainder: 3,
  },
  {
    version: 19,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 17, total: 47, data: 21 },
      { count: 4, total: 48, data: 22 },
    ],
    remainder: 3,
  },
  {
    version: 19,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 9, total: 39, data: 13 },
      { count: 16, total: 40, data: 14 },
    ],
    remainder: 3,
  },
  // Version 20
  {
    version: 20,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 3, total: 135, data: 107 },
      { count: 5, total: 136, data: 108 },
    ],
    remainder: 3,
  },
  {
    version: 20,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 3, total: 67, data: 41 },
      { count: 13, total: 68, data: 42 },
    ],
    remainder: 3,
  },
  {
    version: 20,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 15, total: 54, data: 24 },
      { count: 5, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 20,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 15, total: 43, data: 15 },
      { count: 10, total: 44, data: 16 },
    ],
    remainder: 3,
  },
  // Version 21
  {
    version: 21,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 4, total: 144, data: 116 },
      { count: 4, total: 145, data: 117 },
    ],
    remainder: 4,
  },
  {
    version: 21,
    level: ECC_LEVEL.M,
    blocks: [{ count: 17, total: 68, data: 42 }],
    remainder: 4,
  },
  {
    version: 21,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 17, total: 50, data: 22 },
      { count: 6, total: 51, data: 23 },
    ],
    remainder: 4,
  },
  {
    version: 21,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 19, total: 46, data: 16 },
      { count: 6, total: 47, data: 17 },
    ],
    remainder: 4,
  },
  // Version 22
  {
    version: 22,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 2, total: 139, data: 111 },
      { count: 7, total: 140, data: 112 },
    ],
    remainder: 4,
  },
  {
    version: 22,
    level: ECC_LEVEL.M,
    blocks: [{ count: 17, total: 74, data: 46 }],
    remainder: 4,
  },
  {
    version: 22,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 7, total: 54, data: 24 },
      { count: 16, total: 55, data: 25 },
    ],
    remainder: 4,
  },
  {
    version: 22,
    level: ECC_LEVEL.H,
    blocks: [{ count: 34, total: 37, data: 13 }],
    remainder: 4,
  },
  // Version 23
  {
    version: 23,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 4, total: 151, data: 121 },
      { count: 5, total: 152, data: 122 },
    ],
    remainder: 4,
  },
  {
    version: 23,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 4, total: 75, data: 47 },
      { count: 14, total: 76, data: 48 },
    ],
    remainder: 4,
  },
  {
    version: 23,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 11, total: 54, data: 24 },
      { count: 14, total: 55, data: 25 },
    ],
    remainder: 4,
  },
  {
    version: 23,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 16, total: 45, data: 15 },
      { count: 14, total: 46, data: 16 },
    ],
    remainder: 4,
  },
  // Version 24
  {
    version: 24,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 6, total: 147, data: 117 },
      { count: 4, total: 148, data: 118 },
    ],
    remainder: 4,
  },
  {
    version: 24,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 6, total: 73, data: 45 },
      { count: 14, total: 74, data: 46 },
    ],
    remainder: 4,
  },
  {
    version: 24,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 11, total: 54, data: 24 },
      { count: 16, total: 55, data: 25 },
    ],
    remainder: 4,
  },
  {
    version: 24,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 30, total: 46, data: 16 },
      { count: 2, total: 47, data: 17 },
    ],
    remainder: 4,
  },
  // Version 25
  {
    version: 25,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 8, total: 132, data: 106 },
      { count: 4, total: 133, data: 107 },
    ],
    remainder: 4,
  },
  {
    version: 25,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 8, total: 75, data: 47 },
      { count: 13, total: 76, data: 48 },
    ],
    remainder: 4,
  },
  {
    version: 25,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 7, total: 54, data: 24 },
      { count: 22, total: 55, data: 25 },
    ],
    remainder: 4,
  },
  {
    version: 25,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 22, total: 45, data: 15 },
      { count: 13, total: 46, data: 16 },
    ],
    remainder: 4,
  },
  // Version 26
  {
    version: 26,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 10, total: 142, data: 114 },
      { count: 2, total: 143, data: 115 },
    ],
    remainder: 4,
  },
  {
    version: 26,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 19, total: 74, data: 46 },
      { count: 4, total: 75, data: 47 },
    ],
    remainder: 4,
  },
  {
    version: 26,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 28, total: 50, data: 22 },
      { count: 6, total: 51, data: 23 },
    ],
    remainder: 4,
  },
  {
    version: 26,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 33, total: 46, data: 16 },
      { count: 4, total: 47, data: 17 },
    ],
    remainder: 4,
  },
  // Version 27
  {
    version: 27,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 8, total: 152, data: 122 },
      { count: 4, total: 153, data: 123 },
    ],
    remainder: 4,
  },
  {
    version: 27,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 22, total: 73, data: 45 },
      { count: 3, total: 74, data: 46 },
    ],
    remainder: 4,
  },
  {
    version: 27,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 8, total: 53, data: 23 },
      { count: 26, total: 54, data: 24 },
    ],
    remainder: 4,
  },
  {
    version: 27,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 12, total: 45, data: 15 },
      { count: 28, total: 46, data: 16 },
    ],
    remainder: 4,
  },
  // Version 28
  {
    version: 28,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 3, total: 147, data: 117 },
      { count: 10, total: 148, data: 118 },
    ],
    remainder: 3,
  },
  {
    version: 28,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 3, total: 73, data: 45 },
      { count: 23, total: 74, data: 46 },
    ],
    remainder: 3,
  },
  {
    version: 28,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 4, total: 54, data: 24 },
      { count: 31, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 28,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 11, total: 45, data: 15 },
      { count: 31, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 29
  {
    version: 29,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 7, total: 146, data: 116 },
      { count: 7, total: 147, data: 117 },
    ],
    remainder: 3,
  },
  {
    version: 29,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 21, total: 73, data: 45 },
      { count: 7, total: 74, data: 46 },
    ],
    remainder: 3,
  },
  {
    version: 29,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 1, total: 53, data: 23 },
      { count: 37, total: 54, data: 24 },
    ],
    remainder: 3,
  },
  {
    version: 29,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 19, total: 45, data: 15 },
      { count: 26, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 30
  {
    version: 30,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 5, total: 145, data: 115 },
      { count: 10, total: 146, data: 116 },
    ],
    remainder: 3,
  },
  {
    version: 30,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 19, total: 75, data: 47 },
      { count: 10, total: 76, data: 48 },
    ],
    remainder: 3,
  },
  {
    version: 30,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 15, total: 54, data: 24 },
      { count: 25, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 30,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 23, total: 45, data: 15 },
      { count: 25, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 31
  {
    version: 31,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 13, total: 145, data: 115 },
      { count: 3, total: 146, data: 116 },
    ],
    remainder: 3,
  },
  {
    version: 31,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 2, total: 74, data: 46 },
      { count: 29, total: 75, data: 47 },
    ],
    remainder: 3,
  },
  {
    version: 31,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 42, total: 54, data: 24 },
      { count: 1, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 31,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 23, total: 45, data: 15 },
      { count: 28, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 32
  {
    version: 32,
    level: ECC_LEVEL.L,
    blocks: [{ count: 17, total: 145, data: 115 }],
    remainder: 3,
  },
  {
    version: 32,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 10, total: 74, data: 46 },
      { count: 23, total: 75, data: 47 },
    ],
    remainder: 3,
  },
  {
    version: 32,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 10, total: 54, data: 24 },
      { count: 35, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 32,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 19, total: 45, data: 15 },
      { count: 35, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 33
  {
    version: 33,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 17, total: 145, data: 115 },
      { count: 1, total: 146, data: 116 },
    ],
    remainder: 3,
  },
  {
    version: 33,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 14, total: 74, data: 46 },
      { count: 21, total: 75, data: 47 },
    ],
    remainder: 3,
  },
  {
    version: 33,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 29, total: 54, data: 24 },
      { count: 19, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 33,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 11, total: 45, data: 15 },
      { count: 46, total: 46, data: 16 },
    ],
    remainder: 3,
  },
  // Version 34
  {
    version: 34,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 13, total: 145, data: 115 },
      { count: 6, total: 146, data: 116 },
    ],
    remainder: 3,
  },
  {
    version: 34,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 14, total: 74, data: 46 },
      { count: 23, total: 75, data: 47 },
    ],
    remainder: 3,
  },
  {
    version: 34,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 44, total: 54, data: 24 },
      { count: 7, total: 55, data: 25 },
    ],
    remainder: 3,
  },
  {
    version: 34,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 59, total: 46, data: 16 },
      { count: 1, total: 47, data: 17 },
    ],
    remainder: 3,
  },
  // Version 35
  {
    version: 35,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 12, total: 151, data: 121 },
      { count: 7, total: 152, data: 122 },
    ],
    remainder: 0,
  },
  {
    version: 35,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 12, total: 75, data: 47 },
      { count: 26, total: 76, data: 48 },
    ],
    remainder: 0,
  },
  {
    version: 35,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 39, total: 54, data: 24 },
      { count: 14, total: 55, data: 25 },
    ],
    remainder: 0,
  },
  {
    version: 35,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 22, total: 45, data: 15 },
      { count: 41, total: 46, data: 16 },
    ],
    remainder: 0,
  },
  // Version 36
  {
    version: 36,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 6, total: 151, data: 121 },
      { count: 14, total: 152, data: 122 },
    ],
    remainder: 0,
  },
  {
    version: 36,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 6, total: 75, data: 47 },
      { count: 34, total: 76, data: 48 },
    ],
    remainder: 0,
  },
  {
    version: 36,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 46, total: 54, data: 24 },
      { count: 10, total: 55, data: 25 },
    ],
    remainder: 0,
  },
  {
    version: 36,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 2, total: 45, data: 15 },
      { count: 64, total: 46, data: 16 },
    ],
    remainder: 0,
  },
  // Version 37
  {
    version: 37,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 17, total: 152, data: 122 },
      { count: 4, total: 153, data: 123 },
    ],
    remainder: 0,
  },
  {
    version: 37,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 29, total: 74, data: 46 },
      { count: 14, total: 75, data: 47 },
    ],
    remainder: 0,
  },
  {
    version: 37,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 49, total: 54, data: 24 },
      { count: 10, total: 55, data: 25 },
    ],
    remainder: 0,
  },
  {
    version: 37,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 24, total: 45, data: 15 },
      { count: 46, total: 46, data: 16 },
    ],
    remainder: 0,
  },
  // Version 38
  {
    version: 38,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 4, total: 152, data: 122 },
      { count: 18, total: 153, data: 123 },
    ],
    remainder: 0,
  },
  {
    version: 38,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 13, total: 74, data: 46 },
      { count: 32, total: 75, data: 47 },
    ],
    remainder: 0,
  },
  {
    version: 38,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 48, total: 54, data: 24 },
      { count: 14, total: 55, data: 25 },
    ],
    remainder: 0,
  },
  {
    version: 38,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 42, total: 45, data: 15 },
      { count: 32, total: 46, data: 16 },
    ],
    remainder: 0,
  },
  // Version 39
  {
    version: 39,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 20, total: 147, data: 117 },
      { count: 4, total: 148, data: 118 },
    ],
    remainder: 0,
  },
  {
    version: 39,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 40, total: 75, data: 47 },
      { count: 7, total: 76, data: 48 },
    ],
    remainder: 0,
  },
  {
    version: 39,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 43, total: 54, data: 24 },
      { count: 22, total: 55, data: 25 },
    ],
    remainder: 0,
  },
  {
    version: 39,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 10, total: 45, data: 15 },
      { count: 67, total: 46, data: 16 },
    ],
    remainder: 0,
  },
  // Version 40
  {
    version: 40,
    level: ECC_LEVEL.L,
    blocks: [
      { count: 19, total: 148, data: 118 },
      { count: 6, total: 149, data: 119 },
    ],
    remainder: 0,
  },
  {
    version: 40,
    level: ECC_LEVEL.M,
    blocks: [
      { count: 18, total: 75, data: 47 },
      { count: 31, total: 76, data: 48 },
    ],
    remainder: 0,
  },
  {
    version: 40,
    level: ECC_LEVEL.Q,
    blocks: [
      { count: 34, total: 54, data: 24 },
      { count: 34, total: 55, data: 25 },
    ],
    remainder: 0,
  },
  {
    version: 40,
    level: ECC_LEVEL.H,
    blocks: [
      { count: 20, total: 45, data: 15 },
      { count: 61, total: 46, data: 16 },
    ],
    remainder: 0,
  },
];

// Format information bit sequences (15-bit)
// Index = (ECC level bits << 3) | mask pattern
const FORMAT_INFO = [
  0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0, 0x77c4,
  0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976, 0x1689, 0x13be,
  0x1ce7, 0x19d0, 0x0762, 0x0255, 0x0d0c, 0x083b, 0x355f, 0x3068, 0x3f31,
  0x3a06, 0x24b4, 0x2183, 0x2eda, 0x2bed,
];

// Version information bit sequences (18-bit) for versions 7-40
// Index = version number
const VERSION_INFO = [
  0x00000, 0x00000, 0x00000, 0x00000, 0x00000, 0x00000, 0x00000, 0x07c94,
  0x085bc, 0x09a99, 0x0a4d3, 0x0bbf6, 0x0c762, 0x0d847, 0x0e60d, 0x0f928,
  0x10b78, 0x1145d, 0x12a17, 0x13532, 0x149a6, 0x15683, 0x168c9, 0x177ec,
  0x18ec4, 0x191e1, 0x1afab, 0x1b08e, 0x1cc1a, 0x1d33f, 0x1ed75, 0x1f250,
  0x209d5, 0x216f0, 0x228ba, 0x2379f, 0x24b0b, 0x2542e, 0x26a64, 0x27541,
  0x28c69,
];

/**
 * Get version configuration by version number and ECC level.
 */
function getVersion(version, level) {
  return VERSIONS.find((v) => v.version === version && v.level === level);
}

/**
 * Choose the smallest version that can fit the data.
 */
function chooseVersion(level, numDataBits, minVersion = 1, maxVersion = 40) {
  for (const v of VERSIONS) {
    if (v.level !== level) continue;
    if (v.version < minVersion) continue;
    if (v.version > maxVersion) break;

    const capacity = getDataCapacity(v);
    if (capacity >= numDataBits) {
      return v;
    }
  }
  return null;
}

/**
 * Get data capacity in bits for a version configuration.
 */
function getDataCapacity(versionConfig) {
  let bits = 0;
  for (const block of versionConfig.blocks) {
    bits += 8 * block.count * block.data;
  }
  return bits;
}

/**
 * Get total number of blocks for a version configuration.
 */
function getTotalBlocks(versionConfig) {
  return versionConfig.blocks.reduce((sum, b) => sum + b.count, 0);
}

/**
 * Get symbol size (width/height in modules) for a version.
 */
function getSymbolSize(version) {
  return 21 + (version - 1) * 4;
}

/**
 * Get quiet zone size (border) in modules.
 */
function getQuietZoneSize() {
  return 4;
}

/**
 * Get the encoder type range for a version.
 */
function getEncoderType(version) {
  if (version <= 9) return '1-9';
  if (version <= 26) return '10-26';
  return '27-40';
}

export {
  VERSIONS,
  FORMAT_INFO,
  VERSION_INFO,
  getVersion,
  chooseVersion,
  getDataCapacity,
  getTotalBlocks,
  getSymbolSize,
  getQuietZoneSize,
  getEncoderType,
};
//#endregion

//#region constants/gf256-tables.js
/**
 * Galois Field GF(2^8) lookup tables for Reed-Solomon error correction.
 * Operations are performed modulo x^8 + x^4 + x^3 + x^2 + 1.
 *
 * Reference: ISO/IEC 18004:2006, Annex A
 */

// Exponential table: gfExp[i] = α^i in GF(2^8)
const GF_EXP = new Uint8Array([
  //   0 -   9
  1, 2, 4, 8, 16, 32, 64, 128, 29, 58,
  //  10 -  19
  116, 232, 205, 135, 19, 38, 76, 152, 45, 90,
  //  20 -  29
  180, 117, 234, 201, 143, 3, 6, 12, 24, 48,
  //  30 -  39
  96, 192, 157, 39, 78, 156, 37, 74, 148, 53,
  //  40 -  49
  106, 212, 181, 119, 238, 193, 159, 35, 70, 140,
  //  50 -  59
  5, 10, 20, 40, 80, 160, 93, 186, 105, 210,
  //  60 -  69
  185, 111, 222, 161, 95, 190, 97, 194, 153, 47,
  //  70 -  79
  94, 188, 101, 202, 137, 15, 30, 60, 120, 240,
  //  80 -  89
  253, 231, 211, 187, 107, 214, 177, 127, 254, 225,
  //  90 -  99
  223, 163, 91, 182, 113, 226, 217, 175, 67, 134,
  // 100 - 109
  17, 34, 68, 136, 13, 26, 52, 104, 208, 189,
  // 110 - 119
  103, 206, 129, 31, 62, 124, 248, 237, 199, 147,
  // 120 - 129
  59, 118, 236, 197, 151, 51, 102, 204, 133, 23,
  // 130 - 139
  46, 92, 184, 109, 218, 169, 79, 158, 33, 66,
  // 140 - 149
  132, 21, 42, 84, 168, 77, 154, 41, 82, 164,
  // 150 - 159
  85, 170, 73, 146, 57, 114, 228, 213, 183, 115,
  // 160 - 169
  230, 209, 191, 99, 198, 145, 63, 126, 252, 229,
  // 170 - 179
  215, 179, 123, 246, 241, 255, 227, 219, 171, 75,
  // 180 - 189
  150, 49, 98, 196, 149, 55, 110, 220, 165, 87,
  // 190 - 199
  174, 65, 130, 25, 50, 100, 200, 141, 7, 14,
  // 200 - 209
  28, 56, 112, 224, 221, 167, 83, 166, 81, 162,
  // 210 - 219
  89, 178, 121, 242, 249, 239, 195, 155, 43, 86,
  // 220 - 229
  172, 69, 138, 9, 18, 36, 72, 144, 61, 122,
  // 230 - 239
  244, 245, 247, 243, 251, 235, 203, 139, 11, 22,
  // 240 - 249
  44, 88, 176, 125, 250, 233, 207, 131, 27, 54,
  // 250 - 255
  108, 216, 173, 71, 142, 1,
]);

// Logarithm table: gfLog[x] = i where α^i = x in GF(2^8)
// gfLog[0] = -1 (undefined, log of 0)
const GF_LOG = new Int16Array([
  //   0 -   9
  -1, 0, 1, 25, 2, 50, 26, 198, 3, 223,
  //  10 -  19
  51, 238, 27, 104, 199, 75, 4, 100, 224, 14,
  //  20 -  29
  52, 141, 239, 129, 28, 193, 105, 248, 200, 8,
  //  30 -  39
  76, 113, 5, 138, 101, 47, 225, 36, 15, 33,
  //  40 -  49
  53, 147, 142, 218, 240, 18, 130, 69, 29, 181,
  //  50 -  59
  194, 125, 106, 39, 249, 185, 201, 154, 9, 120,
  //  60 -  69
  77, 228, 114, 166, 6, 191, 139, 98, 102, 221,
  //  70 -  79
  48, 253, 226, 152, 37, 179, 16, 145, 34, 136,
  //  80 -  89
  54, 208, 148, 206, 143, 150, 219, 189, 241, 210,
  //  90 -  99
  19, 92, 131, 56, 70, 64, 30, 66, 182, 163,
  // 100 - 109
  195, 72, 126, 110, 107, 58, 40, 84, 250, 133,
  // 110 - 119
  186, 61, 202, 94, 155, 159, 10, 21, 121, 43,
  // 120 - 129
  78, 212, 229, 172, 115, 243, 167, 87, 7, 112,
  // 130 - 139
  192, 247, 140, 128, 99, 13, 103, 74, 222, 237,
  // 140 - 149
  49, 197, 254, 24, 227, 165, 153, 119, 38, 184,
  // 150 - 159
  180, 124, 17, 68, 146, 217, 35, 32, 137, 46,
  // 160 - 169
  55, 63, 209, 91, 149, 188, 207, 205, 144, 135,
  // 170 - 179
  151, 178, 220, 252, 190, 97, 242, 86, 211, 171,
  // 180 - 189
  20, 42, 93, 158, 132, 60, 57, 83, 71, 109,
  // 190 - 199
  65, 162, 31, 45, 67, 216, 183, 123, 164, 118,
  // 200 - 209
  196, 23, 73, 236, 127, 12, 111, 246, 108, 161,
  // 210 - 219
  59, 82, 41, 157, 85, 170, 251, 96, 134, 177,
  // 220 - 229
  187, 204, 62, 90, 203, 89, 95, 176, 156, 169,
  // 230 - 239
  160, 81, 11, 245, 22, 235, 122, 117, 44, 215,
  // 240 - 249
  79, 174, 213, 233, 230, 231, 173, 232, 116, 214,
  // 250 - 255
  244, 234, 168, 80, 88, 175,
]);

export {
  GF_EXP,
  GF_LOG,
};
//#endregion

//#region GF256.js
/**
 * GF256 - Galois Field GF(2^8) arithmetic for Reed-Solomon encoding.
 *
 * Operations are performed modulo the irreducible polynomial:
 * x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
 */

/**
 * Add two elements in GF(2^8).
 * In GF(2), addition is XOR.
 */
function gfAdd(a, b) {
  return a ^ b;
}

/**
 * Subtract two elements in GF(2^8).
 * In GF(2), subtraction is the same as addition (XOR).
 */
function gfSub(a, b) {
  return a ^ b;
}

/**
 * Multiply two elements in GF(2^8).
 * Uses log/antilog tables for efficiency.
 */
function gfMultiply(a, b) {
  if (a === 0 || b === 0) {
    return 0;
  }
  return GF_EXP[(GF_LOG[a] + GF_LOG[b]) % 255];
}

/**
 * Get the multiplicative inverse of an element in GF(2^8).
 * a * a^-1 = 1
 */
function gfInverse(a) {
  if (a === 0) {
    throw new Error('No multiplicative inverse of 0');
  }
  return GF_EXP[255 - GF_LOG[a]];
}

/**
 * Divide two elements in GF(2^8).
 */
function gfDivide(a, b) {
  if (b === 0) {
    throw new Error('Division by zero');
  }
  if (a === 0) {
    return 0;
  }
  return gfMultiply(a, gfInverse(b));
}

/**
 * Get α^n (exponential) in GF(2^8).
 */
function gfExp(n) {
  return GF_EXP[n % 255];
}

/**
 * Get log_α(x) in GF(2^8).
 */
function gfLog(x) {
  if (x === 0) {
    throw new Error('Log of 0 is undefined');
  }
  return GF_LOG[x];
}

/**
 * GFPoly - Polynomial over GF(2^8).
 * Coefficients are stored with term[i] being the coefficient of x^i.
 */
class GFPoly {
  /**
   * Create a polynomial from coefficients.
   * @param {number[]} coefficients - Array where index i is coefficient of x^i
   */
  constructor(coefficients = []) {
    this.terms = coefficients.slice();
    this._normalize();
  }

  /**
   * Remove leading zero coefficients.
   */
  _normalize() {
    while (this.terms.length > 0 && this.terms[this.terms.length - 1] === 0) {
      this.terms.pop();
    }
  }

  /**
   * Get the degree of the polynomial.
   */
  get degree() {
    return Math.max(0, this.terms.length - 1);
  }

  /**
   * Get number of terms (length of coefficient array).
   */
  get numTerms() {
    return this.terms.length;
  }

  /**
   * Check if polynomial is zero.
   */
  isZero() {
    return this.terms.length === 0;
  }

  /**
   * Get coefficient at degree i.
   */
  coefficient(i) {
    if (i < 0 || i >= this.terms.length) {
      return 0;
    }
    return this.terms[i];
  }

  /**
   * Create a monomial: coefficient * x^degree
   */
  static monomial(coefficient, degree) {
    if (coefficient === 0) {
      return new GFPoly();
    }
    const terms = new Array(degree + 1).fill(0);
    terms[degree] = coefficient;
    return new GFPoly(terms);
  }

  /**
   * Create polynomial from data bytes.
   * Each byte becomes a coefficient, with last byte at x^0.
   */
  static fromBytes(bytes) {
    const terms = new Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      terms[bytes.length - 1 - i] = bytes[i];
    }
    return new GFPoly(terms);
  }

  /**
   * Add two polynomials.
   */
  add(other) {
    const maxLen = Math.max(this.terms.length, other.terms.length);
    const result = new Array(maxLen);

    for (let i = 0; i < maxLen; i++) {
      const a = i < this.terms.length ? this.terms[i] : 0;
      const b = i < other.terms.length ? other.terms[i] : 0;
      result[i] = gfAdd(a, b);
    }

    return new GFPoly(result);
  }

  /**
   * Multiply two polynomials.
   */
  multiply(other) {
    if (this.isZero() || other.isZero()) {
      return new GFPoly();
    }

    const result = new Array(this.terms.length + other.terms.length).fill(0);

    for (let i = 0; i < this.terms.length; i++) {
      for (let j = 0; j < other.terms.length; j++) {
        if (this.terms[i] !== 0 && other.terms[j] !== 0) {
          result[i + j] = gfAdd(
            result[i + j],
            gfMultiply(this.terms[i], other.terms[j]),
          );
        }
      }
    }

    return new GFPoly(result);
  }

  /**
   * Multiply by a monomial (coefficient * x^degree).
   */
  multiplyByMonomial(coefficient, degree) {
    if (coefficient === 0) {
      return new GFPoly();
    }

    const result = new Array(this.terms.length + degree).fill(0);
    for (let i = 0; i < this.terms.length; i++) {
      result[i + degree] = gfMultiply(this.terms[i], coefficient);
    }

    return new GFPoly(result);
  }

  /**
   * Get the remainder of this polynomial divided by divisor.
   */
  remainder(divisor) {
    if (divisor.isZero()) {
      throw new Error('Division by zero polynomial');
    }

    let remainder = new GFPoly(this.terms);

    while (remainder.numTerms >= divisor.numTerms && !remainder.isZero()) {
      const degree = remainder.numTerms - divisor.numTerms;
      const coefficient = gfDivide(
        remainder.terms[remainder.numTerms - 1],
        divisor.terms[divisor.numTerms - 1],
      );

      const term = divisor.multiplyByMonomial(coefficient, degree);
      remainder = remainder.add(term);
    }

    return remainder;
  }

  /**
   * Convert polynomial coefficients to bytes array.
   * Returns exactly numBytes, padding with zeros if needed.
   */
  toBytes(numBytes) {
    const result = new Uint8Array(numBytes);
    const start = numBytes - this.terms.length;

    for (let i = this.terms.length - 1; i >= 0; i--) {
      const idx = start + (this.terms.length - 1 - i);
      if (idx >= 0 && idx < numBytes) {
        result[idx] = this.terms[i];
      }
    }

    return result;
  }

  /**
   * String representation for debugging.
   */
  toString() {
    if (this.isZero()) return '0';

    const parts = [];
    for (let i = this.terms.length - 1; i >= 0; i--) {
      if (this.terms[i] !== 0) {
        parts.push(`${this.terms[i]}x^${i}`);
      }
    }
    return parts.join(' + ') || '0';
  }
}

export {
  GFPoly,
  gfExp,
  gfAdd,
  gfSub,
  gfMultiply,
  gfDivide,
  gfLog,
};
//#endregion

//#region ReedSolomon.js
/**
 * ReedSolomon - Reed-Solomon error correction encoding for QR codes.
 */

/**
 * Generate Reed-Solomon generator polynomial of given degree.
 * g(x) = (x + α^0)(x + α^1)...(x + α^(degree-1))
 */
function generateGeneratorPolynomial(degree) {
  if (degree < 2) {
    throw new Error('Generator polynomial degree must be >= 2');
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
function rsEncode(data, numECBytes) {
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
function rsEncodeBytes(dataBytes, numECBytes) {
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

export {
  rsEncode,
  rsEncodeBytes,
};
//#endregion

//#region QRMatrix.js
/**
 * QRMatrix - 2D matrix representation and construction for QR codes.
 */

/**
 * QRMatrix represents a QR code as a 2D boolean matrix.
 */
class QRMatrix {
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
function buildMatrix(version, eccLevel, mask, data, includeQuietZone = true) {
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
        } else if (y < size - 1) {
          y++;
        } else {
          dir = -1;
          x -= 2;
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
function findBestMask(version, eccLevel, data, includeQuietZone = true) {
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

export {
  QRMatrix,
  findBestMask,
};
//#endregion

//#region BitBuffer.js
/**
 * BitBuffer - Append-only bit array for QR code data encoding.
 */
class BitBuffer {
  constructor() {
    this._bits = [];
    this._length = 0;
  }

  /**
   * Get the number of bits stored.
   */
  get length() {
    return this._length;
  }

  /**
   * Get bit value at index.
   */
  at(index) {
    if (index < 0 || index >= this._length) {
      throw new RangeError(`Index ${index} out of range [0, ${this._length})`);
    }
    const byteIndex = Math.floor(index / 8);
    const bitIndex = 7 - (index % 8);
    return (this._bits[byteIndex] & (1 << bitIndex)) !== 0;
  }

  /**
   * Append a single bit.
   */
  appendBit(value) {
    const byteIndex = Math.floor(this._length / 8);
    const bitIndex = 7 - (this._length % 8);

    if (byteIndex >= this._bits.length) {
      this._bits.push(0);
    }

    if (value) {
      this._bits[byteIndex] |= 1 << bitIndex;
    }

    this._length++;
  }

  /**
   * Append multiple bits from a boolean array.
   */
  appendBits(bits) {
    for (const bit of bits) {
      this.appendBit(bit);
    }
  }

  /**
   * Append n bits of the same value.
   */
  appendNumBits(count, value) {
    for (let i = 0; i < count; i++) {
      this.appendBit(value);
    }
  }

  /**
   * Append the numBits least significant bits from a byte value.
   */
  appendByte(value, numBits = 8) {
    if (numBits < 0 || numBits > 8) {
      throw new RangeError(`numBits ${numBits} out of range [0, 8]`);
    }
    for (let i = numBits - 1; i >= 0; i--) {
      this.appendBit((value & (1 << i)) !== 0);
    }
  }

  /**
   * Append the numBits least significant bits from a number.
   */
  appendNumber(value, numBits) {
    if (numBits < 0 || numBits > 32) {
      throw new RangeError(`numBits ${numBits} out of range [0, 32]`);
    }
    for (let i = numBits - 1; i >= 0; i--) {
      this.appendBit((value & (1 << i)) !== 0);
    }
  }

  /**
   * Append all bytes from a Uint8Array.
   */
  appendBytes(bytes) {
    for (const byte of bytes) {
      this.appendByte(byte, 8);
    }
  }

  /**
   * Append bits from another BitBuffer.
   */
  append(other) {
    for (let i = 0; i < other.length; i++) {
      this.appendBit(other.at(i));
    }
  }

  /**
   * Get a substring of bits as a new BitBuffer.
   */
  substr(start, end) {
    if (start < 0 || end > this._length || start > end) {
      throw new RangeError(
        `Invalid range [${start}, ${end}) for length ${this._length}`,
      );
    }

    const result = new BitBuffer();
    for (let i = start; i < end; i++) {
      result.appendBit(this.at(i));
    }
    return result;
  }

  /**
   * Get byte value starting at index (up to 8 bits).
   */
  byteAt(index) {
    if (index < 0 || index >= this._length) {
      throw new RangeError(`Index ${index} out of range`);
    }

    let result = 0;
    for (let i = index; i < index + 8 && i < this._length; i++) {
      result <<= 1;
      if (this.at(i)) {
        result |= 1;
      }
    }
    return result;
  }

  /**
   * Get all bits as a boolean array.
   */
  toBoolArray() {
    const result = [];
    for (let i = 0; i < this._length; i++) {
      result.push(this.at(i));
    }
    return result;
  }

  /**
   * Get data as Uint8Array (complete bytes only).
   */
  toBytes() {
    const numBytes = Math.floor(this._length / 8);
    const result = new Uint8Array(numBytes);
    for (let i = 0; i < numBytes; i++) {
      result[i] = this._bits[i];
    }
    return result;
  }

  /**
   * Get data as Uint8Array including partial last byte.
   */
  toAllBytes() {
    return new Uint8Array(this._bits);
  }

  /**
   * Create a clone of this BitBuffer.
   */
  clone() {
    const result = new BitBuffer();
    result._bits = this._bits.slice();
    result._length = this._length;
    return result;
  }

  /**
   * Create a BitBuffer from a binary string (e.g., "1010 0101").
   * Spaces are ignored.
   */
  static fromBinaryString(str) {
    const result = new BitBuffer();
    for (const char of str) {
      if (char === '1') {
        result.appendBit(true);
      } else if (char === '0') {
        result.appendBit(false);
      } else if (char !== ' ') {
        throw new Error(`Invalid character '${char}' in binary string`);
      }
    }
    return result;
  }

  /**
   * Create a BitBuffer from a byte array.
   */
  static fromBytes(bytes) {
    const result = new BitBuffer();
    result.appendBytes(bytes);
    return result;
  }

  /**
   * String representation for debugging.
   */
  toString() {
    let str = '';
    for (let i = 0; i < this._length; i++) {
      if (i > 0 && i % 8 === 0) str += ' ';
      str += this.at(i) ? '1' : '0';
    }
    return `BitBuffer(${this._length}): ${str}`;
  }
}

export { BitBuffer };
//#endregion

//#region QREncoder.js
/**
 * QREncoder - Main QR code encoding pipeline.
 */

/**
 * Encoding result containing the QR matrix and metadata.
 */
class QREncodeResult {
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
    let result = '';

    for (const row of bitmap) {
      for (const cell of row) {
        result += cell !== inverted ? '██' : '  ';
      }
      result += '\n';
    }

    return result;
  }

  /**
   * Convert to compact string (half-height blocks).
   */
  toCompactString(inverted = false) {
    const bitmap = this.getBitmap();
    let result = '';

    for (let y = 0; y < bitmap.length - 1; y += 2) {
      for (let x = 0; x < bitmap[y].length; x++) {
        const top = bitmap[y][x] !== inverted;
        const bottom = bitmap[y + 1][x] !== inverted;

        if (top && bottom) result += '█';
        else if (top) result += '▀';
        else if (bottom) result += '▄';
        else result += ' ';
      }
      result += '\n';
    }

    // Handle odd height
    if (bitmap.length % 2 === 1) {
      const y = bitmap.length - 1;
      for (let x = 0; x < bitmap[y].length; x++) {
        result += bitmap[y][x] !== inverted ? '▀' : ' ';
      }
      result += '\n';
    }

    return result;
  }
}

/**
 * Encode text to a QR code.
 *
 * @param {string} content - Text to encode
 * @param {Object} options - Encoding options
 * @param {string} options.errorCorrection - 'L', 'M', 'Q', or 'H' (default:'M')
 * @param {number} options.version - Force specific version 1-40 (default: auto)
 * @param {boolean} options.includeQuietZone - default: true
 * @returns {QREncodeResult}
 */
function encode(content, options = {}) {
  const {
    errorCorrection = 'M',
    version = null,
    includeQuietZone = true,
  } = options;

  // Parse ECC level
  const eccLevel = parseEccLevel(errorCorrection);

  // Convert content to bytes
  const contentBytes = new TextEncoder().encode(content);

  if (contentBytes.length === 0) {
    throw new Error('Content cannot be empty');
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
        `Cannot find version ${version} with ECC level ${errorCorrection}`,
      );
    }

    const capacity = getDataCapacity(versionConfig);
    if (encoded.length > capacity) {
      throw new Error(
        `Content too large for version ${version}: ` +
          `needs ${encoded.length} bits, capacity is ${capacity} bits`,
      );
    }
  } else {
    // Auto-select version
    const encoderType = getEncoderTypeForMode(mode, contentBytes.length);
    versionConfig = chooseVersion(
      eccLevel,
      encoded.length,
      encoderType.min,
      encoderType.max,
    );

    if (!versionConfig) {
      throw new Error('Content too large to encode in any QR code version');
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
    includeQuietZone,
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
    content,
  );
}

/**
 * Parse error correction level string to constant.
 */
function parseEccLevel(level) {
  switch (level.toUpperCase()) {
    case 'L':
      return ECC_LEVEL.L;
    case 'M':
      return ECC_LEVEL.M;
    case 'Q':
      return ECC_LEVEL.Q;
    case 'H':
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
  const modeIndicatorBits = 4;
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
    const currentMode = segments[i].mode;
    const currentData = [...segments[i].data];
    let j = i + 1;

    // Try to coalesce with following segments
    while (j < segments.length) {
      const nextMode = segments[j].mode;
      const nextData = segments[j].data;

      // Can only coalesce if next mode is <= current mode
      // (numeric can absorb numeric,
      // alphanumeric can absorb numeric/alphanumeric, etc.)
      if (nextMode > currentMode) break;

      // Calculate lengths
      const coalescedLen = getEncodedLength(
        currentMode,
        currentData.length + nextData.length,
        versionType,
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
  { min: 1, max: 9, type: '1-9' },
  { min: 10, max: 26, type: '10-26' },
  { min: 27, max: 40, type: '27-40' },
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
      const blockWithEC = rsEncodeBytes(dataBytes, numECBytes);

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
function encodeText(text, eccLevel = 'M') {
  return encode(text, { errorCorrection: eccLevel });
}

export {
  encode,
  encodeText,
  QREncodeResult,
};
//#endregion

//#region renderers/SVGRenderer.js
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

export {
  renderToSVG,
  renderToSVGDataURL,
  renderResultToSVG,
};
//#endregion

//#region renderers/CanvasRenderer.js
/**
 * Canvas Renderer for QR codes.
 * Renders a QR code matrix to an HTML canvas element.
 */

/**
 * Render a QR code matrix to a canvas element.
 *
 * @param {boolean[][]} bitmap - 2D array from QREncodeResult.getBitmap()
 * @param {HTMLCanvasElement} canvas - Target canvas element
 * @param {Object} options - Rendering options
 * @param {number} options.moduleSize - Size of module in pixels (default: 10)
 * @param {string} options.darkColor - Dark modules color (default: '#000000')
 * @param {string} options.lightColor - Light modules color (default: '#ffffff')
 */
export function renderToCanvas(bitmap, canvas, options = {}) {
  const {
    moduleSize = 10,
    darkColor = '#000000',
    lightColor = '#ffffff',
  } = options;

  const size = bitmap.length * moduleSize;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');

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
  const canvas = document.createElement('canvas');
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
  return canvas.toDataURL('image/png');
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

//#endregion
