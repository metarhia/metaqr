// Copyright (c) 2025 Metarhia contributors
// Version 0.0.1 metaqr MIT License

// primitives/bitbuffer.js

class BitBuffer {
  constructor() {
    this.bytes = [];
    this._bitLength = 0;
  }

  get bitLength() {
    return this._bitLength;
  }

  pushBit(bit) {
    if (bit !== 0 && bit !== 1) {
      throw new Error('Bit must be 0 or 1');
    }

    const byteIndex = Math.floor(this._bitLength / 8);
    const bitIndex = this._bitLength % 8;

    if (byteIndex >= this.bytes.length) {
      this.bytes.push(0);
    }

    if (bit === 1) {
      this.bytes[byteIndex] |= 1 << (7 - bitIndex);
    }

    this._bitLength++;
  }

  push(value, bitCount) {
    if (bitCount < 0 || bitCount > 32) {
      throw new Error('Bit count must be between 0 and 32');
    }

    for (let i = bitCount - 1; i >= 0; i--) {
      const bit = (value >> i) & 1;
      this.pushBit(bit);
    }
  }

  toUint8Array() {
    return new Uint8Array(this.bytes);
  }
}

export { BitBuffer };

// primitives/matrix.js

class Matrix {
  constructor(size, data) {
    if (typeof size !== 'number' || size < 1 || !Number.isInteger(size)) {
      throw new Error('Size must be a positive integer');
    }

    this._size = size;

    if (data !== undefined) {
      if (!(data instanceof Uint8Array) || data.length !== size * size) {
        throw new Error('Invalid data array');
      }
      this._data = new Uint8Array(data);
    } else {
      this._data = new Uint8Array(size * size);
    }
  }

  get size() {
    return this._size;
  }

  get(x, y) {
    if (!this.isValid(x, y)) {
      throw new Error(`Coordinates out of bounds: (${x}, ${y})`);
    }
    const index = y * this._size + x;
    return this._data[index] === 1 ? 1 : 0;
  }

  set(x, y, value) {
    if (!this.isValid(x, y)) {
      throw new Error(`Coordinates out of bounds: (${x}, ${y})`);
    }
    if (value !== 0 && value !== 1) {
      throw new Error('Value must be 0 or 1');
    }

    const index = y * this._size + x;
    if (this._data[index] === value) {
      return this;
    }

    const newData = new Uint8Array(this._data);
    newData[index] = value;
    return new Matrix(this._size, newData);
  }

  isValid(x, y) {
    return (
      typeof x === 'number' &&
      typeof y === 'number' &&
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      Number.isInteger(x) &&
      Number.isInteger(y) &&
      x >= 0 &&
      y >= 0 &&
      x < this._size &&
      y < this._size
    );
  }
}

export { Matrix };

// primitives/gf256.js

const EXP_TABLE = new Uint8Array(256);
const LOG_TABLE = new Uint8Array(256);

for (let i = 0; i < 256; i++) {
  let value = i === 0 ? 1 : EXP_TABLE[i - 1] * 2;
  if (value >= 256) {
    value ^= 0x11d;
  }
  EXP_TABLE[i] = value;
  LOG_TABLE[value] = i;
}

class GF256 {
  static add(a, b) {
    return a ^ b;
  }

  static multiply(a, b) {
    if (a === 0 || b === 0) {
      return 0;
    }
    return EXP_TABLE[(LOG_TABLE[a] + LOG_TABLE[b]) % 255];
  }

  static divide(a, b) {
    if (b === 0) {
      throw new Error('Division by zero');
    }
    if (a === 0) {
      return 0;
    }
    let logResult = LOG_TABLE[a] - LOG_TABLE[b];
    if (logResult < 0) {
      logResult += 255;
    }
    return EXP_TABLE[logResult];
  }

  static exp(n) {
    return EXP_TABLE[n % 255];
  }

  static log(n) {
    if (n === 0) {
      throw new Error('Log of zero');
    }
    return LOG_TABLE[n];
  }
}

class ReedSolomon {
  static generatePolynomial(degree) {
    if (degree < 1) {
      throw new Error('Degree must be at least 1');
    }

    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const factor = [GF256.exp(i), 1];
      poly = this.multiplyPolynomials(poly, factor);
    }
    return poly;
  }

  static multiplyPolynomials(a, b) {
    const result = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        result[i + j] = GF256.add(result[i + j], GF256.multiply(a[i], b[j]));
      }
    }
    return result;
  }

  static encode(data, eccCount) {
    if (eccCount < 1) {
      throw new Error('ECC count must be at least 1');
    }

    const generator = this.generatePolynomial(eccCount);
    const message = Array.from(data);
    const remainder = new Array(eccCount).fill(0);

    for (let i = 0; i < message.length; i++) {
      const factor = GF256.add(message[i], remainder[0]);
      if (factor !== 0) {
        for (let j = 0; j < eccCount - 1; j++) {
          remainder[j] = GF256.add(remainder[j + 1], GF256.multiply(generator[j + 1], factor));
        }
        remainder[eccCount - 1] = GF256.multiply(generator[eccCount], factor);
      } else {
        for (let j = 0; j < eccCount - 1; j++) {
          remainder[j] = remainder[j + 1];
        }
        remainder[eccCount - 1] = 0;
      }
    }

    return new Uint8Array(remainder);
  }
}

export {
  GF256,
  ReedSolomon,
};

// spec.js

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

export { Spec };

// modes/mode.js

function getMode(text) {
  return 'Byte';
}

export { getMode };

// modes/byte.encoder.js

class ByteEncoder {
  static encode(text, version) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    const byteLength = bytes.length;

    const buffer = new BitBuffer();

    buffer.push(0b0100, 4);

    const lengthBits = version < 10 ? 8 : 16;
    buffer.push(byteLength, lengthBits);

    for (let i = 0; i < bytes.length; i++) {
      buffer.push(bytes[i], 8);
    }

    return buffer;
  }
}

export { ByteEncoder };

// matrix/pattern.placer.js

function placeFinderPattern(matrix, x, y) {
  const pattern = [
    [1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1],
  ];

  let result = matrix;
  for (let dy = 0; dy < 7; dy++) {
    for (let dx = 0; dx < 7; dx++) {
      result = result.set(x + dx, y + dy, pattern[dy][dx]);
    }
  }

  for (let dx = -1; dx <= 7; dx++) {
    if (result.isValid(x + dx, y - 1)) {
      result = result.set(x + dx, y - 1, 0);
    }
    if (result.isValid(x + dx, y + 7)) {
      result = result.set(x + dx, y + 7, 0);
    }
  }
  for (let dy = -1; dy <= 7; dy++) {
    if (result.isValid(x - 1, y + dy)) {
      result = result.set(x - 1, y + dy, 0);
    }
    if (result.isValid(x + 7, y + dy)) {
      result = result.set(x + 7, y + dy, 0);
    }
  }

  return result;
}

function placeTimingPatterns(matrix) {
  const size = matrix.size;
  let result = matrix;

  for (let x = 8; x < size - 8; x++) {
    const value = (x - 8) % 2 === 0 ? 1 : 0;
    result = result.set(x, 6, value);
  }

  for (let y = 8; y < size - 8; y++) {
    const value = (y - 8) % 2 === 0 ? 1 : 0;
    result = result.set(6, y, value);
  }

  return result;
}

function placeAlignmentPattern(matrix, centerX, centerY) {
  const pattern = [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
  ];

  let result = matrix;
  const startX = centerX - 2;
  const startY = centerY - 2;

  for (let dy = 0; dy < 5; dy++) {
    for (let dx = 0; dx < 5; dx++) {
      const x = startX + dx;
      const y = startY + dy;
      if (result.isValid(x, y)) {
        const isInFinder = isInFinderPatternArea(x, y, matrix.size);
        if (!isInFinder) {
          result = result.set(x, y, pattern[dy][dx]);
        }
      }
    }
  }

  return result;
}

function isInFinderPatternArea(x, y, size) {
  if (x < 9 && y < 9) {
    return true;
  }
  if (x >= size - 8 && y < 9) {
    return true;
  }
  if (x < 9 && y >= size - 8) {
    return true;
  }
  return false;
}

function placeAlignmentPatterns(matrix, version) {
  if (version === 1) {
    return matrix;
  }

  const centers = Spec.getAlignmentCenters(version);
  if (!centers || centers.length === 0) {
    return matrix;
  }

  let result = matrix;
  const size = matrix.size;

  for (const centerY of centers) {
    for (const centerX of centers) {
      if (isInFinderPatternArea(centerX, centerY, size)) {
        continue;
      }
      result = placeAlignmentPattern(result, centerX, centerY);
    }
  }

  return result;
}

function generateFormatInfo(eccLevel, maskPattern) {
  const eccBits = { L: 0b01, M: 0b00, Q: 0b11, H: 0b10 };
  const eccCode = eccBits[eccLevel] || 0b01;

  const dataBits = (eccCode << 3) | (maskPattern & 0b111);

  const generator = 0b10100110111;

  let message = dataBits << 10;

  for (let i = 14; i >= 10; i--) {
    if (message & (1 << i)) {
      message ^= generator << (i - 10);
    }
  }

  const formatInfo = (dataBits << 10) | (message & 0x3ff);

  const mask = 0b101010000010010;
  return formatInfo ^ mask;
}

function placeFormatInfo(matrix, eccLevel, maskPattern) {
  const formatInfo = generateFormatInfo(eccLevel, maskPattern);
  let result = matrix;
  const size = matrix.size;

  const positions1 = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];

  const positions2 = [];
  for (let i = 0; i < 7; i++) {
    positions2.push([size - 1 - i, 8]);
  }
  for (let i = 0; i < 8; i++) {
    positions2.push([8, size - 8 + i]);
  }

  for (let i = 0; i < 15; i++) {
    const bit = (formatInfo >> (14 - i)) & 1;
    const [x, y] = positions1[i];
    if (result.isValid(x, y)) {
      result = result.set(x, y, bit);
    }
  }

  for (let i = 0; i < 15; i++) {
    const bit = (formatInfo >> (14 - i)) & 1;
    const [x, y] = positions2[i];
    if (result.isValid(x, y)) {
      result = result.set(x, y, bit);
    }
  }

  return result;
}

function generateVersionInfo(version) {
  const generator = 0b1111100100101;

  const versionBits = version;

  let remainder = versionBits << 12;
  for (let i = 5; i >= 0; i--) {
    if (remainder & (1 << (i + 12))) {
      remainder ^= generator << i;
    }
  }

  return (versionBits << 12) | (remainder & 0xfff);
}

function placeVersionInfo(matrix, version) {
  if (version < 7) {
    return matrix;
  }

  const versionInfo = generateVersionInfo(version);
  let result = matrix;
  const size = matrix.size;

  let bitIndex = 0;
  for (let x = size - 11; x <= size - 9; x++) {
    for (let y = 0; y < 6; y++) {
      const bit = (versionInfo >> (17 - bitIndex)) & 1;
      if (result.isValid(x, y)) {
        result = result.set(x, y, bit);
      }
      bitIndex++;
    }
  }

  bitIndex = 0;
  for (let y = size - 11; y <= size - 9; y++) {
    for (let x = 0; x < 6; x++) {
      const bit = (versionInfo >> (17 - bitIndex)) & 1;
      if (result.isValid(x, y)) {
        result = result.set(x, y, bit);
      }
      bitIndex++;
    }
  }

  return result;
}

function placeDarkModule(matrix) {
  const size = matrix.size;
  return matrix.set(8, size - 8, 1);
}

function placePatternsWithoutFormatInfo(matrix, version) {
  let result = matrix;
  const size = matrix.size;

  result = placeFinderPattern(result, 0, 0);
  result = placeFinderPattern(result, size - 7, 0);
  result = placeFinderPattern(result, 0, size - 7);

  result = placeTimingPatterns(result);

  result = placeAlignmentPatterns(result, version);

  result = placeDarkModule(result);

  result = placeVersionInfo(result, version);

  return result;
}

function placeAllPatterns(matrix, version, eccLevel, maskPattern) {
  let result = matrix;
  const size = matrix.size;

  result = placeFinderPattern(result, 0, 0);
  result = placeFinderPattern(result, size - 7, 0);
  result = placeFinderPattern(result, 0, size - 7);

  result = placeTimingPatterns(result);

  result = placeAlignmentPatterns(result, version);

  result = placeDarkModule(result);

  result = placeFormatInfo(result, eccLevel, maskPattern);

  result = placeVersionInfo(result, version);

  return result;
}

export {
  placeFinderPattern,
  placeTimingPatterns,
  placeAlignmentPattern,
  placeAlignmentPatterns,
  placeFormatInfo,
  placeVersionInfo,
  placeDarkModule,
  placePatternsWithoutFormatInfo,
  placeAllPatterns,
};

// matrix/data.placer.js

function isFunctionalPattern(matrix, x, y) {
  const size = matrix.size;

  if (x < 9 && y < 9) {
    return true;
  }
  if (x >= size - 8 && y < 9) {
    return true;
  }
  if (x < 9 && y >= size - 8) {
    return true;
  }

  if (y === 6 && x >= 8 && x < size - 8) {
    return true;
  }
  if (x === 6 && y >= 8 && y < size - 8) {
    return true;
  }

  if (y === 8 && x < 9 && x !== 6) {
    return true;
  }
  if (x === 8 && y < 9 && y !== 6) {
    return true;
  }
  if (y === 8 && x >= size - 8) {
    return true;
  }
  if (x === 8 && y >= size - 8) {
    return true;
  }

  if (x >= size - 11 && x < size - 8 && y < 6) {
    return true;
  }
  if (x < 6 && y >= size - 11 && y < size - 8) {
    return true;
  }

  if (x === 8 && y === size - 8) {
    return true;
  }

  return false;
}

function isInAlignmentPatternArea(matrix, x, y, version) {
  if (version === 1) {
    return false;
  }

  const centers = Spec.getAlignmentCenters(version);
  if (!centers || centers.length === 0) {
    return false;
  }

  const size = matrix.size;

  for (const centerY of centers) {
    for (const centerX of centers) {
      if (centerX < 9 && centerY < 9) {
        continue;
      }
      if (centerX >= size - 8 && centerY < 9) {
        continue;
      }
      if (centerX < 9 && centerY >= size - 8) {
        continue;
      }

      if (
        x >= centerX - 2 &&
        x <= centerX + 2 &&
        y >= centerY - 2 &&
        y <= centerY + 2
      ) {
        return true;
      }
    }
  }

  return false;
}

function zigzagPlacement(matrix, codewords, version) {
  const size = matrix.size;
  let result = matrix;
  let codewordIndex = 0;
  let bitIndex = 0;

  let x = size - 1;
  let y = size - 1;
  let goingUp = true;

  while (codewordIndex < codewords.length) {
    if (result.isValid(x, y)) {
      const isFunctional =
        isFunctionalPattern(result, x, y) ||
        isInAlignmentPatternArea(result, x, y, version);

      if (!isFunctional) {
        const codeword = codewords[codewordIndex];
        const bit = (codeword >> (7 - bitIndex)) & 1;

        result = result.set(x, y, bit);

        bitIndex++;
        if (bitIndex >= 8) {
          bitIndex = 0;
          codewordIndex++;
        }
      }
    }

    let nextX = x;
    let nextY = y;
    let nextGoingUp = goingUp;

    if (goingUp) {
      nextY = y - 1;
      if (
        nextY < 0 ||
        (result.isValid(nextX, nextY) &&
          (isFunctionalPattern(result, nextX, nextY) ||
            isInAlignmentPatternArea(result, nextX, nextY, version)))
      ) {
        nextX = x - 2;
        nextGoingUp = false;
        if (nextX === 6) {
          nextX--;
        }
        if (nextX < 0) {
          break;
        }
        nextY = y;
      }
    } else {
      nextY = y + 1;
      if (
        nextY >= size ||
        (result.isValid(nextX, nextY) &&
          (isFunctionalPattern(result, nextX, nextY) ||
            isInAlignmentPatternArea(result, nextX, nextY, version)))
      ) {
        nextX = x - 2;
        if (nextX === 6) {
          nextX--;
        }
        if (nextX < 0) {
          break;
        }
        nextGoingUp = true;
        nextY = y;
      }
    }

    x = nextX;
    y = nextY;
    goingUp = nextGoingUp;
  }

  return result;
}

export {
  isFunctionalPattern,
  isInAlignmentPatternArea,
  zigzagPlacement,
};

// matrix/mask.applier.js

function applyMask(matrix, maskPattern, version) {
  const maskFunction = Spec.getMaskFunction(maskPattern);
  const size = matrix.size;
  let result = matrix;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const isFunctional =
        isFunctionalPattern(result, x, y) ||
        isInAlignmentPatternArea(result, x, y, version);

      if (!isFunctional) {
        if (maskFunction(x, y)) {
          const currentValue = result.get(x, y);
          result = result.set(x, y, currentValue === 1 ? 0 : 1);
        }
      }
    }
  }

  return result;
}

function calculatePenaltyRule1(matrix) {
  const size = matrix.size;
  let penalty = 0;

  for (let y = 0; y < size; y++) {
    let consecutive = 1;
    let lastValue = matrix.get(0, y);

    for (let x = 1; x < size; x++) {
      const currentValue = matrix.get(x, y);
      if (currentValue === lastValue) {
        consecutive++;
      } else {
        if (consecutive >= 5) {
          penalty += 3 + (consecutive - 5);
        }
        consecutive = 1;
        lastValue = currentValue;
      }
    }
    if (consecutive >= 5) {
      penalty += 3 + (consecutive - 5);
    }
  }

  for (let x = 0; x < size; x++) {
    let consecutive = 1;
    let lastValue = matrix.get(x, 0);

    for (let y = 1; y < size; y++) {
      const currentValue = matrix.get(x, y);
      if (currentValue === lastValue) {
        consecutive++;
      } else {
        if (consecutive >= 5) {
          penalty += 3 + (consecutive - 5);
        }
        consecutive = 1;
        lastValue = currentValue;
      }
    }
    if (consecutive >= 5) {
      penalty += 3 + (consecutive - 5);
    }
  }

  return penalty;
}

function calculatePenaltyRule2(matrix) {
  const size = matrix.size;
  let penalty = 0;

  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const value = matrix.get(x, y);
      if (
        matrix.get(x + 1, y) === value &&
        matrix.get(x, y + 1) === value &&
        matrix.get(x + 1, y + 1) === value
      ) {
        penalty += 3;
      }
    }
  }

  return penalty;
}

function calculatePenaltyRule3(matrix) {
  const size = matrix.size;
  let penalty = 0;

  // Pattern: 1:1:3:1:1:1:3:1:1 (dark:light:dark-dark-dark:light:dark:light:dark-dark-dark:light:dark)
  // Binary: 1,0,1,1,1,0,1,0,1,1,1,0,1
  const pattern1 = [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1];
  const pattern2 = [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1]; // Reversed is the same

  for (let y = 0; y < size; y++) {
    for (let x = 0; x <= size - 13; x++) {
      let matchesPattern1 = true;
      let matchesPattern2 = true;

      for (let i = 0; i < 13; i++) {
        const value = matrix.get(x + i, y);
        if (value !== pattern1[i]) {
          matchesPattern1 = false;
        }
        if (value !== pattern2[12 - i]) {
          matchesPattern2 = false;
        }
        if (!matchesPattern1 && !matchesPattern2) {
          break;
        }
      }

      if (matchesPattern1 || matchesPattern2) {
        penalty += 40;
      }
    }
  }

  for (let x = 0; x < size; x++) {
    for (let y = 0; y <= size - 13; y++) {
      let matchesPattern1 = true;
      let matchesPattern2 = true;

      for (let i = 0; i < 13; i++) {
        const value = matrix.get(x, y + i);
        if (value !== pattern1[i]) {
          matchesPattern1 = false;
        }
        if (value !== pattern2[12 - i]) {
          matchesPattern2 = false;
        }
        if (!matchesPattern1 && !matchesPattern2) {
          break;
        }
      }

      if (matchesPattern1 || matchesPattern2) {
        penalty += 40;
      }
    }
  }

  return penalty;
}

function calculatePenaltyRule4(matrix) {
  const size = matrix.size;
  let darkCount = 0;
  const totalModules = size * size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (matrix.get(x, y) === 1) {
        darkCount++;
      }
    }
  }

  const darkRatio = (darkCount / totalModules) * 100;
  const deviation = Math.abs(darkRatio - 50);
  const k = Math.floor(deviation / 5);

  return k * 10;
}

function calculatePenalty(matrix) {
  const penalty1 = calculatePenaltyRule1(matrix);
  const penalty2 = calculatePenaltyRule2(matrix);
  const penalty3 = calculatePenaltyRule3(matrix);
  const penalty4 = calculatePenaltyRule4(matrix);

  return penalty1 + penalty2 + penalty3 + penalty4;
}

function selectBestMask(matrix, version) {
  let bestMatrix = null;
  let bestMaskPattern = 0;
  let bestPenalty = Infinity;

  for (let maskPattern = 0; maskPattern < 8; maskPattern++) {
    const maskedMatrix = applyMask(matrix, maskPattern, version);

    const penalty = calculatePenalty(maskedMatrix);

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMaskPattern = maskPattern;
      bestMatrix = maskedMatrix;
    }
  }

  return {
    matrix: bestMatrix,
    maskPattern: bestMaskPattern,
  };
}

export {
  applyMask,
  calculatePenalty,
  calculatePenaltyRule1,
  calculatePenaltyRule2,
  calculatePenaltyRule3,
  calculatePenaltyRule4,
  selectBestMask,
};

// matrix/builder.js

class MatrixBuilder {
  static build(version, eccLevel, dataCodewords, eccCodewords) {
    if (version < 1 || version > 40) {
      throw new Error(`Invalid version: ${version}`);
    }
    if (!['L', 'M', 'Q', 'H'].includes(eccLevel)) {
      throw new Error(`Invalid ECC level: ${eccLevel}`);
    }
    if (
      !dataCodewords ||
      (!Array.isArray(dataCodewords) && !(dataCodewords instanceof Uint8Array))
    ) {
      throw new Error('dataCodewords must be an array or Uint8Array');
    }
    if (dataCodewords.length === 0) {
      throw new Error('dataCodewords must not be empty');
    }
    if (
      !eccCodewords ||
      (!Array.isArray(eccCodewords) && !(eccCodewords instanceof Uint8Array))
    ) {
      throw new Error('eccCodewords must be an array or Uint8Array');
    }
    if (eccCodewords.length === 0) {
      throw new Error('eccCodewords must not be empty');
    }

    const size = Spec.getMatrixSize(version);
    let matrix = new Matrix(size);

    const allCodewords = [...dataCodewords, ...eccCodewords];

    matrix = placePatternsWithoutFormatInfo(matrix, version);

    matrix = zigzagPlacement(matrix, allCodewords, version);

    const { matrix: maskedMatrix, maskPattern } = selectBestMask(
      matrix,
      version,
    );

    const finalMatrix = placeFormatInfo(maskedMatrix, eccLevel, maskPattern);

    return {
      matrix: finalMatrix,
      maskPattern,
    };
  }
}

export { MatrixBuilder };

// render/render-options.js

const DEFAULT_OPTIONS = {
  moduleSize: 10,
  margin: 4,
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
};

function normalizeOptions(options = {}) {
  return {
    moduleSize: options.moduleSize ?? DEFAULT_OPTIONS.moduleSize,
    margin: options.margin ?? DEFAULT_OPTIONS.margin,
    foregroundColor: options.foregroundColor ?? DEFAULT_OPTIONS.foregroundColor,
    backgroundColor:
      options.backgroundColor ?? DEFAULT_OPTIONS.backgroundColor,
  };
}

export {
  DEFAULT_OPTIONS,
  normalizeOptions,
};

// render/canvas.renderer.js

function renderToCanvas(matrix, canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new Error('canvas must be an HTMLCanvasElement');
  }
  if (!matrix || typeof matrix.get !== 'function' || typeof matrix.size !== 'number') {
    throw new Error('matrix must be a Matrix instance');
  }

  const opts = normalizeOptions(options);

  const matrixSize = matrix.size;
  const totalSize = matrixSize + 2 * opts.margin;
  const canvasSize = totalSize * opts.moduleSize;

  canvas.width = canvasSize;
  canvas.height = canvasSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2d context from canvas');
  }

  ctx.fillStyle = opts.backgroundColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = opts.foregroundColor;

  for (let y = 0; y < matrixSize; y++) {
    for (let x = 0; x < matrixSize; x++) {
      if (matrix.get(x, y) === 1) {
        const pixelX = (opts.margin + x) * opts.moduleSize;
        const pixelY = (opts.margin + y) * opts.moduleSize;
        ctx.fillRect(pixelX, pixelY, opts.moduleSize, opts.moduleSize);
      }
    }
  }
}

export { renderToCanvas };

// render/svg.renderer.js

function renderToSvg(matrix, options = {}) {
  if (!matrix || typeof matrix.size !== 'number') {
    throw new Error('Invalid matrix: expected Matrix instance');
  }

  const opts = normalizeOptions(options);
  const { moduleSize, margin, foregroundColor, backgroundColor } = opts;

  const matrixSize = matrix.size;
  const totalSize = matrixSize + 2 * margin;
  const svgWidth = totalSize * moduleSize;
  const svgHeight = totalSize * moduleSize;

  const parts = [];

  parts.push(
    `<svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">`,
  );

  parts.push(
    `  <rect width="${svgWidth}" height="${svgHeight}" fill="${backgroundColor}"/>`,
  );

  for (let y = 0; y < matrixSize; y++) {
    for (let x = 0; x < matrixSize; x++) {
      if (matrix.get(x, y) === 1) {
        const rectX = (margin + x) * moduleSize;
        const rectY = (margin + y) * moduleSize;
        parts.push(
          `  <rect x="${rectX}" y="${rectY}" width="${moduleSize}" height="${moduleSize}" fill="${foregroundColor}"/>`,
        );
      }
    }
  }

  parts.push('</svg>');

  return parts.join('\n');
}

export { renderToSvg };

// encoder.js

class Encoder {
  static encode(text, eccLevel, version) {
    const mode = getMode(text);
    let selectedVersion = version;

    if (!selectedVersion) {
      const encoder = new TextEncoder();
      const bytes = encoder.encode(text);
      selectedVersion = this.selectVersion(bytes.length, eccLevel, mode);
    }

    if (selectedVersion < 1 || selectedVersion > 40) {
      throw new Error(`Version ${selectedVersion} not supported`);
    }

    let buffer;
    if (mode === 'Byte') {
      buffer = ByteEncoder.encode(text, selectedVersion);
    } else {
      throw new Error(`Mode ${mode} not yet implemented`);
    }

    buffer.push(0, 4);

    const versionInfo = Spec.getVersion(selectedVersion);
    if (!versionInfo || !versionInfo.ecc) {
      throw new Error(`Version ${selectedVersion} not supported`);
    }

    const blockInfo = versionInfo.ecc[eccLevel];
    if (!blockInfo) {
      throw new Error(`Invalid ECC level: ${eccLevel}`);
    }

    const totalDataCodewords = blockInfo.dataCodewords * blockInfo.blocks;
    const currentBytes = Math.ceil(buffer.bitLength / 8);
    const paddingBytes = totalDataCodewords - currentBytes;

    if (paddingBytes < 0) {
      throw new Error(
        `Data too large for version ${selectedVersion} ` +
          `with ECC level ${eccLevel}`,
      );
    }

    const pad1 = 0xec;
    const pad2 = 0x11;

    for (let i = 0; i < paddingBytes; i++) {
      const padByte = i % 2 === 0 ? pad1 : pad2;
      buffer.push(padByte, 8);
    }

    const dataCodewords = buffer.toUint8Array();
    const { interleavedData, interleavedEcc } = this.generateEccAndInterleave(
      dataCodewords,
      selectedVersion,
      eccLevel,
    );

    const { matrix, maskPattern } = MatrixBuilder.build(
      selectedVersion,
      eccLevel,
      interleavedData,
      interleavedEcc,
    );

    return {
      matrix,
      version: selectedVersion,
      eccLevel,
      maskPattern,
      size: matrix.size,
    };
  }

  static selectVersion(dataLength, eccLevel, mode) {
    for (let version = 1; version <= 40; version++) {
      const versionInfo = Spec.getVersion(version);
      if (!versionInfo || !versionInfo.capacity || !versionInfo.ecc) {
        continue;
      }

      const capacity = versionInfo.capacity[mode];
      if (!capacity) {
        continue;
      }

      const maxCapacity = capacity[eccLevel];
      if (maxCapacity >= dataLength) {
        return version;
      }
    }

    throw new Error(
      `Data too large for any version with ECC level ${eccLevel} ` +
        `and mode ${mode}`,
    );
  }

  static generateEccAndInterleave(dataCodewords, version, eccLevel) {
    const versionInfo = Spec.getVersion(version);
    if (!versionInfo || !versionInfo.ecc) {
      throw new Error(`Version ${version} not supported`);
    }

    const blockInfo = versionInfo.ecc[eccLevel];
    if (!blockInfo) {
      throw new Error(`Invalid ECC level: ${eccLevel}`);
    }

    const {
      dataCodewords: dataPerBlock,
      eccCodewords: eccPerBlock,
      blocks,
    } = blockInfo;

    const expectedLength = dataPerBlock * blocks;
    if (dataCodewords.length !== expectedLength) {
      const msg =
        `Data codewords length ${dataCodewords.length} does not match ` +
        `expected length ${expectedLength} for ${blocks} blocks of ` +
        `${dataPerBlock} codewords each`;
      throw new Error(msg);
    }

    const dataBlocks = [];
    let dataIndex = 0;

    for (let blockIndex = 0; blockIndex < blocks; blockIndex++) {
      const blockData = dataCodewords.slice(
        dataIndex,
        dataIndex + dataPerBlock,
      );
      dataBlocks.push(blockData);
      dataIndex += dataPerBlock;
    }

    const eccBlocks = dataBlocks.map((blockData) =>
      ReedSolomon.encode(blockData, eccPerBlock),
    );

    const interleavedData = [];
    for (let dataIndex = 0; dataIndex < dataPerBlock; dataIndex++) {
      for (let blockIndex = 0; blockIndex < blocks; blockIndex++) {
        interleavedData.push(dataBlocks[blockIndex][dataIndex]);
      }
    }

    const interleavedEcc = [];
    for (let eccIndex = 0; eccIndex < eccPerBlock; eccIndex++) {
      for (let blockIndex = 0; blockIndex < blocks; blockIndex++) {
        interleavedEcc.push(eccBlocks[blockIndex][eccIndex]);
      }
    }

    return {
      interleavedData: new Uint8Array(interleavedData),
      interleavedEcc: new Uint8Array(interleavedEcc),
    };
  }
}

export { Encoder };
