'use strict';

const { Spec } = require('../spec.js');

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

module.exports = {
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
