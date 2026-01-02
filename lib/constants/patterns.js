'use strict';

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

module.exports = {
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
