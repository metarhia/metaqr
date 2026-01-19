'use strict';

const VERSIONS = [
  {
    version: 1,
    size: 21,
    totalCodewords: 26,
    ecc: {
      L: { dataCodewords: 19, eccCodewords: 7, blocks: 1 },
      M: { dataCodewords: 16, eccCodewords: 10, blocks: 1 },
      Q: { dataCodewords: 13, eccCodewords: 13, blocks: 1 },
      H: { dataCodewords: 9, eccCodewords: 17, blocks: 1 },
    },
    capacity: {
      Numeric: { L: 41, M: 34, Q: 27, H: 17 },
      Alphanumeric: { L: 25, M: 20, Q: 16, H: 10 },
      Byte: { L: 17, M: 14, Q: 11, H: 7 },
      Kanji: { L: 10, M: 8, Q: 7, H: 4 },
    },
  },
  {
    version: 2,
    size: 25,
    totalCodewords: 44,
    ecc: {
      L: { dataCodewords: 34, eccCodewords: 10, blocks: 1 },
      M: { dataCodewords: 28, eccCodewords: 16, blocks: 1 },
      Q: { dataCodewords: 22, eccCodewords: 22, blocks: 1 },
      H: { dataCodewords: 16, eccCodewords: 28, blocks: 1 },
    },
    capacity: {
      Numeric: { L: 77, M: 63, Q: 48, H: 34 },
      Alphanumeric: { L: 47, M: 38, Q: 29, H: 20 },
      Byte: { L: 32, M: 26, Q: 20, H: 14 },
      Kanji: { L: 20, M: 16, Q: 12, H: 8 },
    },
  },
  {
    version: 3,
    size: 29,
    totalCodewords: 70,
    ecc: {
      L: { dataCodewords: 55, eccCodewords: 15, blocks: 1 },
      M: { dataCodewords: 44, eccCodewords: 26, blocks: 1 },
      Q: { dataCodewords: 34, eccCodewords: 18, blocks: 2 },
      H: { dataCodewords: 26, eccCodewords: 22, blocks: 2 },
    },
    capacity: {
      Numeric: { L: 127, M: 101, Q: 77, H: 58 },
      Alphanumeric: { L: 77, M: 61, Q: 47, H: 35 },
      Byte: { L: 53, M: 42, Q: 32, H: 24 },
      Kanji: { L: 32, M: 26, Q: 20, H: 15 },
    },
  },
  {
    version: 4,
    size: 33,
    totalCodewords: 100,
    ecc: {
      L: { dataCodewords: 80, eccCodewords: 20, blocks: 1 },
      M: { dataCodewords: 64, eccCodewords: 18, blocks: 2 },
      Q: { dataCodewords: 48, eccCodewords: 22, blocks: 2 },
      H: { dataCodewords: 36, eccCodewords: 16, blocks: 4 },
    },
    capacity: {
      Numeric: { L: 187, M: 149, Q: 111, H: 82 },
      Alphanumeric: { L: 114, M: 90, Q: 67, H: 50 },
      Byte: { L: 78, M: 62, Q: 46, H: 34 },
      Kanji: { L: 48, M: 38, Q: 28, H: 21 },
    },
  },
  {
    version: 5,
    size: 37,
    totalCodewords: 134,
    ecc: {
      L: { dataCodewords: 108, eccCodewords: 26, blocks: 1 },
      M: { dataCodewords: 86, eccCodewords: 24, blocks: 2 },
      Q: { dataCodewords: 62, eccCodewords: 18, blocks: 2 },
      H: { dataCodewords: 46, eccCodewords: 22, blocks: 2 },
    },
    capacity: {
      Numeric: { L: 255, M: 202, Q: 144, H: 106 },
      Alphanumeric: { L: 154, M: 122, Q: 87, H: 64 },
      Byte: { L: 106, M: 84, Q: 60, H: 44 },
      Kanji: { L: 65, M: 52, Q: 37, H: 27 },
    },
  },
  {
    version: 6,
    size: 41,
    totalCodewords: 308,
    ecc: {
      L: { dataCodewords: 136, eccCodewords: 18, blocks: 2 },
      M: { dataCodewords: 108, eccCodewords: 16, blocks: 4 },
      Q: { dataCodewords: 76, eccCodewords: 24, blocks: 4 },
      H: { dataCodewords: 60, eccCodewords: 28, blocks: 4 },
    },
    capacity: {
      Numeric: { L: 322, M: 255, Q: 178, H: 139 },
      Alphanumeric: { L: 195, M: 154, Q: 108, H: 84 },
      Byte: { L: 134, M: 106, Q: 74, H: 58 },
      Kanji: { L: 82, M: 65, Q: 45, H: 35 },
    },
  },
  {
    version: 7,
    size: 45,
    totalCodewords: 352,
    ecc: {
      L: { dataCodewords: 156, eccCodewords: 20, blocks: 2 },
      M: { dataCodewords: 124, eccCodewords: 18, blocks: 4 },
      Q: { dataCodewords: 88, eccCodewords: 18, blocks: 2 },
      H: { dataCodewords: 66, eccCodewords: 26, blocks: 4 },
    },
    capacity: {
      Numeric: { L: 370, M: 293, Q: 207, H: 154 },
      Alphanumeric: { L: 224, M: 178, Q: 125, H: 93 },
      Byte: { L: 154, M: 122, Q: 86, H: 64 },
      Kanji: { L: 95, M: 75, Q: 53, H: 39 },
    },
  },
  {
    version: 8,
    size: 49,
    totalCodewords: 436,
    ecc: {
      L: { dataCodewords: 194, eccCodewords: 24, blocks: 2 },
      M: { dataCodewords: 154, eccCodewords: 22, blocks: 4 },
      Q: { dataCodewords: 110, eccCodewords: 22, blocks: 4 },
      H: { dataCodewords: 86, eccCodewords: 26, blocks: 4 },
    },
    capacity: {
      Numeric: { L: 461, M: 365, Q: 259, H: 202 },
      Alphanumeric: { L: 279, M: 221, Q: 157, H: 122 },
      Byte: { L: 192, M: 152, Q: 108, H: 84 },
      Kanji: { L: 118, M: 93, Q: 66, H: 51 },
    },
  },
  {
    version: 9,
    size: 53,
    totalCodewords: 524,
    ecc: {
      L: { dataCodewords: 232, eccCodewords: 30, blocks: 2 },
      M: { dataCodewords: 182, eccCodewords: 22, blocks: 3 },
      Q: { dataCodewords: 132, eccCodewords: 20, blocks: 4 },
      H: { dataCodewords: 100, eccCodewords: 24, blocks: 4 },
    },
    capacity: {
      Numeric: { L: 552, M: 432, Q: 312, H: 235 },
      Alphanumeric: { L: 335, M: 262, Q: 189, H: 143 },
      Byte: { L: 230, M: 180, Q: 130, H: 98 },
      Kanji: { L: 141, M: 111, Q: 80, H: 60 },
    },
  },
  {
    version: 10,
    size: 57,
    totalCodewords: 584,
    ecc: {
      L: { dataCodewords: 274, eccCodewords: 18, blocks: 2 },
      M: { dataCodewords: 216, eccCodewords: 26, blocks: 4 },
      Q: { dataCodewords: 154, eccCodewords: 24, blocks: 4 },
      H: { dataCodewords: 122, eccCodewords: 28, blocks: 4 },
    },
    capacity: {
      Numeric: { L: 652, M: 513, Q: 364, H: 288 },
      Alphanumeric: { L: 395, M: 311, Q: 221, H: 174 },
      Byte: { L: 271, M: 213, Q: 151, H: 119 },
      Kanji: { L: 167, M: 131, Q: 93, H: 74 },
    },
  },
];

const ALIGNMENT_CENTERS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

class Spec {
  static getVersion(version) {
    if (version < 1 || version > 40) {
      return null;
    }
    if (version <= 10) {
      return VERSIONS[version - 1];
    }
    const size = 21 + (version - 1) * 4;
    return {
      version,
      size,
      totalCodewords: null,
      ecc: null,
      capacity: null,
    };
  }

  static getMatrixSize(version) {
    if (version < 1 || version > 40) {
      throw new Error(`Invalid version: ${version}`);
    }
    return 21 + (version - 1) * 4;
  }

  static getMaskFunction(maskPattern) {
    if (maskPattern < 0 || maskPattern > 7) {
      throw new Error(`Invalid mask pattern: ${maskPattern}`);
    }

    const functions = [
      (x, y) => (x + y) % 2 === 0,
      (x, y) => y % 2 === 0,
      (x) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
      (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
    ];

    return functions[maskPattern];
  }

  static getAlignmentCenters(version) {
    if (version < 1 || version > 40) {
      throw new Error(`Invalid version: ${version}`);
    }
    if (version === 1) {
      return [];
    }
    if (version <= 10) {
      return ALIGNMENT_CENTERS[version];
    }
    return [];
  }
}

module.exports = {
  Spec,
};
