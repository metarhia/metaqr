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
  // Таблица предвычисленных значений format info (после применения маски)
  // Индекс: (eccLevel * 8) + maskPattern
  // ECC levels: L=0, M=1, Q=2, H=3
  const formatInfoTable = [
    // L (0): masks 0-7
    0b111011111000100, 0b111001011110011, 0b111110110101010, 0b111100010011101,
    0b110011000101111, 0b110001100011000, 0b110110001000001, 0b110100101110110,
    // M (1): masks 0-7
    0b101001101111011, 0b101011001001100, 0b101100100010101, 0b101110000100010,
    0b100001010110000, 0b100011110000111, 0b100100011011110, 0b100110111101001,
    // Q (2): masks 0-7
    0b011010101011111, 0b011000001101000, 0b011111100110001, 0b011101000000110,
    0b010010010110100, 0b010000110000011, 0b010111011011010, 0b010101111101101,
    // H (3): masks 0-7
    0b001011010001001, 0b001001110111110, 0b001110011100111, 0b001100111010000,
    0b000011101000010, 0b000001001110101, 0b000110100101100, 0b000100000011011,
  ];

  const eccIndex = { L: 0, M: 1, Q: 2, H: 3 };
  const index = (eccIndex[eccLevel] || 0) * 8 + (maskPattern & 0b111);
  return formatInfoTable[index];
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
    // Не перезаписываем dark module (8, size - 8)
    if (result.isValid(x, y) && !(x === 8 && y === size - 8)) {
      result = result.set(x, y, bit);
    }
  }

  for (let i = 0; i < 15; i++) {
    const bit = (formatInfo >> (14 - i)) & 1;
    const [x, y] = positions2[i];
    // Не перезаписываем dark module (8, size - 8)
    if (result.isValid(x, y) && !(x === 8 && y === size - 8)) {
      result = result.set(x, y, bit);
    }
  }

  return result;
}

function generateVersionInfo(version) {
  // Генераторный полином для BCH(18,6): 0x1f25 = 1111100100101
  const generator = 0x1f25; // 13 бит, старший бит на позиции 12

  // Version info состоит из 6 бит версии + 12 бит BCH-кода = 18 бит
  const versionBits = version;
  let data = versionBits << 12; // Сдвигаем версию влево на 12 бит

  // Вычисляем BCH-код: делим data на generator и берем остаток
  // Алгоритм: для каждого бита data (начиная со старшего)
  for (let i = 17; i >= 12; i--) {
    if (data & (1 << i)) {
      // Если бит установлен, выполняем XOR с генератором, сдвинутым на нужную позицию
      data ^= generator << (i - 12);
    }
  }

  // Остаток от деления - это младшие 12 бит
  const remainder = data & 0xfff;

  // Результат: версия (6 бит) + остаток (12 бит) = 18 бит
  return (versionBits << 12) | remainder;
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
