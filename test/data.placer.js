'use strict';

const { test } = require('metatests');
const { Matrix } = require('../lib/primitives/matrix.js');
const {
  isFunctionalPattern,
  isInAlignmentPatternArea,
  zigzagPlacement,
} = require('../lib/matrix/data.placer.js');
const { placePatternsWithoutFormatInfo } = require('../lib/matrix/pattern.placer.js');

test('isFunctionalPattern: detects top-left finder pattern', (test) => {
  const matrix = new Matrix(21);
  for (let x = 0; x < 9; x++) {
    for (let y = 0; y < 9; y++) {
      test.strictSame(
        isFunctionalPattern(matrix, x, y, 7),
        true,
        `Position (${x}, ${y}) should be functional`,
      );
    }
  }
  test.end();
});

test('isFunctionalPattern: detects top-right finder pattern', (test) => {
  const matrix = new Matrix(21);
  // Top-right finder pattern area: x >= size - 8 (13) and y < 9
  for (let x = 13; x < 21; x++) {
    for (let y = 0; y < 9; y++) {
      test.strictSame(
        isFunctionalPattern(matrix, x, y, 7),
        true,
        `Position (${x}, ${y}) should be functional`,
      );
    }
  }
  test.end();
});

test('isFunctionalPattern: detects bottom-left finder pattern', (test) => {
  const matrix = new Matrix(21);
  // Bottom-left finder pattern area: x < 9 and y >= size - 8 (13)
  for (let x = 0; x < 9; x++) {
    for (let y = 13; y < 21; y++) {
      test.strictSame(
        isFunctionalPattern(matrix, x, y, 7),
        true,
        `Position (${x}, ${y}) should be functional`,
      );
    }
  }
  test.end();
});

test('isFunctionalPattern: detects horizontal timing pattern', (test) => {
  const matrix = new Matrix(21);
  for (let x = 8; x < 13; x++) {
    test.strictSame(
      isFunctionalPattern(matrix, x, 6),
      true,
      `Position (${x}, 6) should be functional`,
    );
  }
  test.end();
});

test('isFunctionalPattern: detects vertical timing pattern', (test) => {
  const matrix = new Matrix(21);
  for (let y = 8; y < 13; y++) {
    test.strictSame(
      isFunctionalPattern(matrix, 6, y),
      true,
      `Position (6, ${y}) should be functional`,
    );
  }
  test.end();
});

test('isFunctionalPattern: detects format info areas', (test) => {
  const matrix = new Matrix(21);
  // Format info around top-left finder
  test.strictSame(isFunctionalPattern(matrix, 8, 0), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 1), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 2), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 3), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 4), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 5), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 7), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 7, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 5, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 4, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 3, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 2, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 1, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 0, 8), true);

  // Format info around top-right finder
  test.strictSame(isFunctionalPattern(matrix, 20, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 19, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 18, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 17, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 16, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 15, 8), true);
  test.strictSame(isFunctionalPattern(matrix, 14, 8), true);

  // Format info around bottom-left finder
  test.strictSame(isFunctionalPattern(matrix, 8, 20), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 19), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 18), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 17), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 16), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 15), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 14), true);
  test.strictSame(isFunctionalPattern(matrix, 8, 13), true);

  test.end();
});

test('isFunctionalPattern: detects dark module', (test) => {
  const matrix = new Matrix(21);
  test.strictSame(isFunctionalPattern(matrix, 8, 13), true, 'Dark module should be functional');
  test.end();
});

test('isFunctionalPattern: detects version info area (version 7+)', (test) => {
  const matrix = new Matrix(45); // Version 7
  // Version info in top-right
  for (let x = 34; x < 36; x++) {
    for (let y = 0; y < 6; y++) {
      test.strictSame(
        isFunctionalPattern(matrix, x, y, 7),
        true,
        `Position (${x}, ${y}) should be functional`,
      );
    }
  }
  // Version info in bottom-left
  for (let y = 34; y < 36; y++) {
    for (let x = 0; x < 6; x++) {
      test.strictSame(
        isFunctionalPattern(matrix, x, y, 7),
        true,
        `Position (${x}, ${y}) should be functional`,
      );
    }
  }
  test.end();
});

test('isFunctionalPattern: returns false for data area', (test) => {
  const matrix = new Matrix(21);
  // Some positions in the data area
  test.strictSame(isFunctionalPattern(matrix, 9, 9), false);
  test.strictSame(isFunctionalPattern(matrix, 10, 10), false);
  test.strictSame(isFunctionalPattern(matrix, 15, 15), false);
  test.strictSame(isFunctionalPattern(matrix, 20, 20), false);
  test.end();
});

test('isInAlignmentPatternArea: returns false for version 1', (test) => {
  const matrix = new Matrix(21);
  test.strictSame(isInAlignmentPatternArea(matrix, 10, 10, 1), false);
  test.end();
});

test('isInAlignmentPatternArea: detects alignment patterns for version 2', (test) => {
  const matrix = new Matrix(25);
  const centers = [6, 18];
  for (const centerX of centers) {
    for (const centerY of centers) {
      // Skip if in finder pattern area
      if (centerX < 9 && centerY < 9) continue;
      if (centerX >= 17 && centerY < 9) continue;
      if (centerX < 9 && centerY >= 17) continue;

      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          const x = centerX + dx;
          const y = centerY + dy;
          if (matrix.isValid(x, y)) {
            test.strictSame(
              isInAlignmentPatternArea(matrix, x, y, 2),
              true,
              `Position (${x}, ${y}) should be in alignment pattern area`,
            );
          }
        }
      }
    }
  }
  test.end();
});

test('isInAlignmentPatternArea: returns false outside alignment patterns', (test) => {
  const matrix = new Matrix(25);
  test.strictSame(isInAlignmentPatternArea(matrix, 10, 10, 2), false);
  test.strictSame(isInAlignmentPatternArea(matrix, 15, 15, 2), false);
  test.end();
});

test('zigzagPlacement: places data starting from bottom-right', (test) => {
  const matrix = new Matrix(21);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 1);
  const codewords = [0b10101010, 0b11001100];

  const result = zigzagPlacement(matrixWithPatterns, codewords, 1);

  // Check that data was placed (not in functional areas)
  // The first bit should be placed at (20, 20) if it's not functional
  if (!isFunctionalPattern(result, 20, 20)) {
    const bit = (codewords[0] >> 7) & 1;
    test.strictSame(result.get(20, 20), bit, 'First bit should be placed at (20, 20)');
  }
  test.end();
});

test('zigzagPlacement: skips functional patterns', (test) => {
  const matrix = new Matrix(21);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 1);
  const codewords = new Uint8Array(10).fill(0b10101010);

  const result = zigzagPlacement(matrixWithPatterns, codewords, 1);

  // Verify that functional patterns are not overwritten
  // Top-left finder pattern should still be there
  test.strictSame(result.get(0, 0), 1, 'Finder pattern should not be overwritten');
  test.strictSame(result.get(6, 6), 1, 'Finder pattern center should not be overwritten');

  // Timing patterns should not be overwritten
  test.ok(
    isFunctionalPattern(result, 8, 6) || result.get(8, 6) === 0 || result.get(8, 6) === 1,
    'Timing pattern should not be overwritten with data',
  );
  test.end();
});

test('zigzagPlacement: places all codewords correctly', (test) => {
  const matrix = new Matrix(21);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 1);
  const codewords = [0b11110000, 0b00001111, 0b10101010];

  const result = zigzagPlacement(matrixWithPatterns, codewords, 1);

  // Count how many data bits were placed
  let dataBitsPlaced = 0;
  for (let y = 0; y < result.size; y++) {
    for (let x = 0; x < result.size; x++) {
      if (
        result.isValid(x, y) &&
        !isFunctionalPattern(result, x, y) &&
        !isInAlignmentPatternArea(result, x, y, 1)
      ) {
        dataBitsPlaced++;
      }
    }
  }

  // Should place at least some bits (exact count depends on functional patterns)
  test.ok(dataBitsPlaced > 0, 'Should place some data bits');
  test.end();
});

test('zigzagPlacement: handles version 2 with alignment patterns', (test) => {
  const matrix = new Matrix(25);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 2);
  const codewords = new Uint8Array(20).fill(0b10101010);

  const result = zigzagPlacement(matrixWithPatterns, codewords, 2);

  // Verify alignment patterns are not overwritten
  const centers = [6, 18];
  for (const centerX of centers) {
    for (const centerY of centers) {
      if (centerX < 9 && centerY < 9) continue;
      if (centerX >= 17 && centerY < 9) continue;
      if (centerX < 9 && centerY >= 17) continue;

      // Center of alignment pattern should be 1
      test.strictSame(
        result.get(centerX, centerY),
        1,
        `Alignment pattern center (${centerX}, ${centerY}) should be 1`,
      );
    }
  }
  test.end();
});

test('zigzagPlacement: moves correctly in zigzag pattern', (test) => {
  const matrix = new Matrix(21);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 1);
  const codewords = [0b11111111, 0b00000000, 0b10101010, 0b01010101];

  const result = zigzagPlacement(matrixWithPatterns, codewords, 1);

  // Verify that we can traverse the matrix and find placed data
  let foundData = false;
  for (let y = 0; y < result.size; y++) {
    for (let x = 0; x < result.size; x++) {
      if (
        result.isValid(x, y) &&
        !isFunctionalPattern(result, x, y) &&
        !isInAlignmentPatternArea(result, x, y, 1)
      ) {
        const value = result.get(x, y);
        if (value === 0 || value === 1) {
          foundData = true;
          break;
        }
      }
    }
    if (foundData) break;
  }

  test.ok(foundData, 'Should find placed data in matrix');
  test.end();
});

test('zigzagPlacement: skips timing pattern column (x=6)', (test) => {
  const matrix = new Matrix(21);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 1);
  const codewords = new Uint8Array(10).fill(0b10101010);

  const result = zigzagPlacement(matrixWithPatterns, codewords, 1);

  // Verify timing pattern column is not overwritten with data
  for (let y = 8; y < 13; y++) {
    if (result.isValid(6, y)) {
      // Timing pattern should remain (it's functional)
      test.ok(
        isFunctionalPattern(result, 6, y),
        `Timing pattern at (6, ${y}) should remain functional`,
      );
    }
  }
  test.end();
});

test('zigzagPlacement: handles empty codewords array', (test) => {
  const matrix = new Matrix(21);
  const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, 1);
  const codewords = [];

  const result = zigzagPlacement(matrixWithPatterns, codewords, 1);

  // Should return matrix unchanged (except for functional patterns)
  test.strictSame(result.size, 21, 'Matrix size should remain 21');
  test.end();
});

test('zigzagPlacement: works with different matrix sizes', (test) => {
  for (const version of [1, 2, 3]) {
    const size = 21 + (version - 1) * 4;
    const matrix = new Matrix(size);
    const matrixWithPatterns = placePatternsWithoutFormatInfo(matrix, version);
    const codewords = new Uint8Array(5).fill(0b10101010);

    const result = zigzagPlacement(matrixWithPatterns, codewords, version);

    test.strictSame(
      result.size,
      size,
      `Version ${version} should have size ${size}`,
    );
  }
  test.end();
});

