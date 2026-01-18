'use strict';

/**
 * QR Code version configurations.
 * 40 versions × 4 ECC levels = 160 configurations.
 * Reference: ISO/IEC 18004:2006
 */

const { ECC_LEVEL } = require('./modes.js');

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

module.exports = {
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
