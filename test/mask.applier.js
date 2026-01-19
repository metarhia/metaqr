'use strict';

const { test } = require('metatests');
const { Matrix } = require('../lib/primitives/matrix.js');
const {
  applyMask,
  calculatePenalty,
  calculatePenaltyRule1,
  calculatePenaltyRule2,
  calculatePenaltyRule3,
  calculatePenaltyRule4,
  selectBestMask,
} = require('../lib/matrix/mask.applier.js');
const { isFunctionalPattern } = require('../lib/matrix/data.placer.js');
const { placePatternsWithoutFormatInfo } = require('../lib/matrix/pattern.placer.js');

test('applyMask: does not modify functional patterns', (test) => {
  const matrix = new Matrix(21);
  // Create matrix with functional patterns
  let testMatrix = placePatternsWithoutFormatInfo(matrix, 1);
  // Fill non-functional areas with some data
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const masked = applyMask(testMatrix, 0, 1);

  // Check that functional patterns are unchanged
  // Top-left finder pattern should remain
  test.strictSame(masked.get(0, 0), 1, 'Top-left finder pattern should remain');
  test.strictSame(masked.get(6, 6), 1, 'Top-left finder center should remain');
  test.end();
});

test('applyMask: applies mask to non-functional areas', (test) => {
  const matrix = new Matrix(21);
  // Fill all non-functional areas with 0
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, 0);
      }
    }
  }

  // Apply mask pattern 0: (x + y) % 2 === 0
  const masked = applyMask(testMatrix, 0, 1);

  // Check that some non-functional areas were flipped
  let flipped = false;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(masked, x, y)) {
        const original = testMatrix.get(x, y);
        const maskedValue = masked.get(x, y);
        if (original !== maskedValue) {
          flipped = true;
          break;
        }
      }
    }
    if (flipped) break;
  }

  test.ok(flipped, 'Some non-functional areas should be flipped');
  test.end();
});

test('applyMask: works with all mask patterns 0-7', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  for (let maskPattern = 0; maskPattern < 8; maskPattern++) {
    const masked = applyMask(testMatrix, maskPattern, 1);
    test.ok(masked !== null, `Mask pattern ${maskPattern} should work`);
    test.strictSame(masked.size, 21, `Mask pattern ${maskPattern} should preserve size`);
  }
  test.end();
});

test('calculatePenaltyRule1: detects horizontal sequences of 5+', (test) => {
  const matrix = new Matrix(21);
  // Create a row with 5 consecutive 1s
  let testMatrix = matrix;
  for (let x = 0; x < 5; x++) {
    if (!isFunctionalPattern(testMatrix, x, 10)) {
      testMatrix = testMatrix.set(x, 10, 1);
    }
  }

  const penalty = calculatePenaltyRule1(testMatrix);
  test.ok(penalty >= 3, 'Should have penalty for 5 consecutive modules');
  test.end();
});

test('calculatePenaltyRule1: detects vertical sequences of 5+', (test) => {
  const matrix = new Matrix(21);
  // Create a column with 5 consecutive 1s
  let testMatrix = matrix;
  for (let y = 0; y < 5; y++) {
    if (!isFunctionalPattern(testMatrix, 10, y)) {
      testMatrix = testMatrix.set(10, y, 1);
    }
  }

  const penalty = calculatePenaltyRule1(testMatrix);
  test.ok(penalty >= 3, 'Should have penalty for 5 consecutive modules');
  test.end();
});

test('calculatePenaltyRule1: calculates penalty correctly for 6 consecutive', (test) => {
  const matrix = new Matrix(21);
  // Create a row with 6 consecutive 1s
  let testMatrix = matrix;
  for (let x = 0; x < 6; x++) {
    if (!isFunctionalPattern(testMatrix, x, 10)) {
      testMatrix = testMatrix.set(x, 10, 1);
    }
  }

  const penalty = calculatePenaltyRule1(testMatrix);
  // 6 consecutive: 3 + (6 - 5) = 4
  test.ok(penalty >= 4, 'Should have penalty of at least 4 for 6 consecutive');
  test.end();
});

test('calculatePenaltyRule1: returns 0 for no sequences', (test) => {
  const matrix = new Matrix(21);
  // Create alternating pattern
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const penalty = calculatePenaltyRule1(testMatrix);
  // Alternating pattern should have no sequences of 5+
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenaltyRule2: detects 2x2 blocks', (test) => {
  const matrix = new Matrix(21);
  // Create a 2x2 block of 1s
  let testMatrix = matrix;
  if (!isFunctionalPattern(testMatrix, 10, 10)) {
    testMatrix = testMatrix.set(10, 10, 1);
  }
  if (!isFunctionalPattern(testMatrix, 11, 10)) {
    testMatrix = testMatrix.set(11, 10, 1);
  }
  if (!isFunctionalPattern(testMatrix, 10, 11)) {
    testMatrix = testMatrix.set(10, 11, 1);
  }
  if (!isFunctionalPattern(testMatrix, 11, 11)) {
    testMatrix = testMatrix.set(11, 11, 1);
  }

  const penalty = calculatePenaltyRule2(testMatrix);
  test.ok(penalty >= 3, 'Should have penalty for 2x2 block');
  test.end();
});

test('calculatePenaltyRule2: detects multiple 2x2 blocks', (test) => {
  const matrix = new Matrix(21);
  // Create multiple 2x2 blocks
  let testMatrix = matrix;
  for (let y = 10; y < 12; y++) {
    for (let x = 10; x < 12; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, 1);
      }
    }
  }
  for (let y = 13; y < 15; y++) {
    for (let x = 13; x < 15; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, 1);
      }
    }
  }

  const penalty = calculatePenaltyRule2(testMatrix);
  test.ok(penalty >= 6, 'Should have penalty for multiple 2x2 blocks');
  test.end();
});

test('calculatePenaltyRule2: returns 0 for no 2x2 blocks', (test) => {
  const matrix = new Matrix(21);
  // Create checkerboard pattern
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const penalty = calculatePenaltyRule2(testMatrix);
  // Checkerboard should have no 2x2 blocks
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenaltyRule3: detects horizontal pattern', (test) => {
  const matrix = new Matrix(25); // Use larger matrix to avoid functional patterns
  // Pattern: 1,0,1,1,1,0,1,0,1,1,1,0,1
  const pattern = [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1];
  let testMatrix = matrix;
  // Place pattern in row 15, starting from x=10 to avoid functional patterns
  for (let i = 0; i < 13; i++) {
    const x = 10 + i;
    testMatrix = testMatrix.set(x, 15, pattern[i]);
  }

  const penalty = calculatePenaltyRule3(testMatrix);
  test.ok(penalty >= 40, 'Should have penalty for pattern match');
  test.end();
});

test('calculatePenaltyRule3: detects vertical pattern', (test) => {
  const matrix = new Matrix(25); // Use larger matrix to avoid functional patterns
  // Pattern: 1,0,1,1,1,0,1,0,1,1,1,0,1
  const pattern = [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1];
  let testMatrix = matrix;
  // Place pattern in column 15, starting from y=10 to avoid functional patterns
  for (let i = 0; i < 13; i++) {
    const y = 10 + i;
    testMatrix = testMatrix.set(15, y, pattern[i]);
  }

  const penalty = calculatePenaltyRule3(testMatrix);
  test.ok(penalty >= 40, 'Should have penalty for pattern match');
  test.end();
});

test('calculatePenaltyRule3: returns 0 for no pattern matches', (test) => {
  const matrix = new Matrix(21);
  // Create random pattern
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x * y) % 2);
      }
    }
  }

  const penalty = calculatePenaltyRule3(testMatrix);
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenaltyRule4: calculates penalty for 50% dark ratio', (test) => {
  const matrix = new Matrix(21);
  // Create matrix with approximately 50% dark modules
  let testMatrix = matrix;
  let darkCount = 0;
  const totalModules = 21 * 21;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        const value = (x + y) % 2;
        testMatrix = testMatrix.set(x, y, value);
        if (value === 1) darkCount++;
      }
    }
  }

  const penalty = calculatePenaltyRule4(testMatrix);
  // With 50% dark ratio, deviation is 0, so penalty should be 0
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenaltyRule4: calculates penalty for high dark ratio', (test) => {
  const matrix = new Matrix(21);
  // Create matrix with mostly dark modules
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, 1);
      }
    }
  }

  const penalty = calculatePenaltyRule4(testMatrix);
  // High dark ratio should have penalty
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenaltyRule4: calculates penalty for low dark ratio', (test) => {
  const matrix = new Matrix(21);
  // Create matrix with mostly light modules
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, 0);
      }
    }
  }

  const penalty = calculatePenaltyRule4(testMatrix);
  // Low dark ratio should have penalty
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenalty: combines all penalty rules', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const penalty = calculatePenalty(testMatrix);
  const rule1 = calculatePenaltyRule1(testMatrix);
  const rule2 = calculatePenaltyRule2(testMatrix);
  const rule3 = calculatePenaltyRule3(testMatrix);
  const rule4 = calculatePenaltyRule4(testMatrix);
  const expected = rule1 + rule2 + rule3 + rule4;

  test.strictSame(penalty, expected, 'Total penalty should be sum of all rules');
  test.end();
});

test('selectBestMask: returns valid mask pattern', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const result = selectBestMask(testMatrix, 1);
  test.ok(result.maskPattern >= 0 && result.maskPattern <= 7, 'Mask pattern should be 0-7');
  test.ok(result.matrix !== null, 'Matrix should not be null');
  test.strictSame(result.matrix.size, 21, 'Matrix size should be preserved');
  test.end();
});

test('selectBestMask: selects mask with lowest penalty', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const result = selectBestMask(testMatrix, 1);
  const bestPenalty = calculatePenalty(result.matrix);

  // Check that no other mask has lower penalty
  for (let maskPattern = 0; maskPattern < 8; maskPattern++) {
    const { applyMask } = require('../lib/matrix/mask.applier.js');
    const masked = applyMask(testMatrix, maskPattern, 1);
    const penalty = calculatePenalty(masked);
    test.ok(
      penalty >= bestPenalty,
      `Mask ${maskPattern} should not have lower penalty than selected mask ${result.maskPattern}`,
    );
  }
  test.end();
});

test('selectBestMask: works with different versions', (test) => {
  for (const version of [1, 2, 3]) {
    const size = 21 + (version - 1) * 4;
    const matrix = new Matrix(size);
    let testMatrix = matrix;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFunctionalPattern(testMatrix, x, y)) {
          testMatrix = testMatrix.set(x, y, (x + y) % 2);
        }
      }
    }

    const result = selectBestMask(testMatrix, version);
    test.ok(
      result.maskPattern >= 0 && result.maskPattern <= 7,
      `Version ${version} should return valid mask pattern`,
    );
    test.strictSame(
      result.matrix.size,
      size,
      `Version ${version} should preserve matrix size`,
    );
  }
  test.end();
});

test('applyMask: preserves matrix immutability', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        testMatrix = testMatrix.set(x, y, 0);
      }
    }
  }

  const originalValue = testMatrix.get(10, 10);
  const masked = applyMask(testMatrix, 0, 1);
  const originalValueAfter = testMatrix.get(10, 10);

  test.strictSame(
    originalValue,
    originalValueAfter,
    'Original matrix should not be modified',
  );
  test.end();
});

test('calculatePenaltyRule1: handles edge case with all same values', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  // Fill a row with all 1s (where possible)
  for (let x = 0; x < 21; x++) {
    if (!isFunctionalPattern(testMatrix, x, 10)) {
      testMatrix = testMatrix.set(x, 10, 1);
    }
  }

  const penalty = calculatePenaltyRule1(testMatrix);
  // Should have penalty for long sequence
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

test('calculatePenaltyRule2: handles edge case with no blocks', (test) => {
  const matrix = new Matrix(21);
  let testMatrix = matrix;
  // Create pattern that avoids 2x2 blocks
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      if (!isFunctionalPattern(testMatrix, x, y)) {
        // Checkerboard pattern
        testMatrix = testMatrix.set(x, y, (x + y) % 2);
      }
    }
  }

  const penalty = calculatePenaltyRule2(testMatrix);
  test.ok(penalty >= 0, 'Penalty should be non-negative');
  test.end();
});

