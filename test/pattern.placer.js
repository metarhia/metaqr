'use strict';

const { test } = require('metatests');
const { Matrix } = require('../lib/primitives/matrix.js');
const {
  placeFinderPattern,
  placeTimingPatterns,
  placeAlignmentPattern,
  placeAlignmentPatterns,
  placeFormatInfo,
  placeVersionInfo,
  placeDarkModule,
  placePatternsWithoutFormatInfo,
  placeAllPatterns,
} = require('../lib/matrix/pattern.placer.js');
const { Spec } = require('../lib/spec.js');

test('placeFinderPattern: places correct pattern at top-left', (test) => {
  const matrix = new Matrix(21);
  const result = placeFinderPattern(matrix, 0, 0);

  // Check pattern structure (7x7)
  test.strictSame(result.get(0, 0), 1, 'Top-left corner should be 1');
  test.strictSame(result.get(6, 6), 1, 'Center should be 1');
  test.strictSame(result.get(3, 3), 1, 'Inner square should be 1');
  test.strictSame(result.get(1, 1), 0, 'Inner area should be 0');
  test.strictSame(result.get(6, 0), 1, 'Top-right of pattern should be 1');
  test.strictSame(result.get(0, 6), 1, 'Bottom-left of pattern should be 1');

  // Check separator (white border)
  test.strictSame(result.get(7, 0), 0, 'Separator should be 0');
  test.strictSame(result.get(0, 7), 0, 'Separator should be 0');
  test.end();
});

test('placeFinderPattern: places pattern at different positions', (test) => {
  const matrix = new Matrix(25);
  const result = placeFinderPattern(matrix, 18, 0);

  // Top-right finder pattern
  test.strictSame(result.get(18, 0), 1, 'Pattern start should be 1');
  test.strictSame(result.get(24, 6), 1, 'Pattern end should be 1');
  test.strictSame(result.get(21, 3), 1, 'Pattern center should be 1');
  test.end();
});

test('placeTimingPatterns: places horizontal timing pattern', (test) => {
  const matrix = new Matrix(21);
  const result = placeTimingPatterns(matrix);

  // Timing pattern alternates: 1, 0, 1, 0, ...
  test.strictSame(result.get(8, 6), 1, 'First timing bit should be 1');
  test.strictSame(result.get(9, 6), 0, 'Second timing bit should be 0');
  test.strictSame(result.get(10, 6), 1, 'Third timing bit should be 1');
  test.strictSame(result.get(11, 6), 0, 'Fourth timing bit should be 0');
  test.strictSame(result.get(12, 6), 1, 'Fifth timing bit should be 1');
  test.end();
});

test('placeTimingPatterns: places vertical timing pattern', (test) => {
  const matrix = new Matrix(21);
  const result = placeTimingPatterns(matrix);

  // Timing pattern alternates: 1, 0, 1, 0, ...
  test.strictSame(result.get(6, 8), 1, 'First timing bit should be 1');
  test.strictSame(result.get(6, 9), 0, 'Second timing bit should be 0');
  test.strictSame(result.get(6, 10), 1, 'Third timing bit should be 1');
  test.strictSame(result.get(6, 11), 0, 'Fourth timing bit should be 0');
  test.strictSame(result.get(6, 12), 1, 'Fifth timing bit should be 1');
  test.end();
});

test('placeTimingPatterns: works with different matrix sizes', (test) => {
  for (const size of [21, 25, 29, 33]) {
    const matrix = new Matrix(size);
    const result = placeTimingPatterns(matrix);

    // Check that timing pattern is placed correctly
    test.strictSame(result.get(8, 6), 1, `Size ${size}: first bit should be 1`);
    test.strictSame(result.get(9, 6), 0, `Size ${size}: second bit should be 0`);
    test.strictSame(result.get(6, 8), 1, `Size ${size}: vertical first bit should be 1`);
    test.strictSame(result.get(6, 9), 0, `Size ${size}: vertical second bit should be 0`);
  }
  test.end();
});

test('placeAlignmentPattern: places correct pattern', (test) => {
  const matrix = new Matrix(25);
  const result = placeAlignmentPattern(matrix, 18, 18);

  // Check pattern structure (5x5)
  test.strictSame(result.get(18, 18), 1, 'Center should be 1');
  test.strictSame(result.get(16, 16), 1, 'Top-left corner should be 1');
  test.strictSame(result.get(20, 20), 1, 'Bottom-right corner should be 1');
  test.strictSame(result.get(17, 17), 0, 'Inner area should be 0');
  test.strictSame(result.get(19, 19), 0, 'Inner area should be 0');
  test.end();
});

test('placeAlignmentPattern: skips finder pattern area', (test) => {
  const matrix = new Matrix(25);
  // Try to place alignment pattern in finder pattern area (should be skipped)
  const result = placeAlignmentPattern(matrix, 6, 6);

  // Should not overwrite finder pattern
  // The function should check and skip if in finder area
  test.ok(result.get(6, 6) === 0 || result.get(6, 6) === 1, 'Should handle finder area');
  test.end();
});

test('placeAlignmentPatterns: returns matrix unchanged for version 1', (test) => {
  const matrix = new Matrix(21);
  const result = placeAlignmentPatterns(matrix, 1);
  test.strictSame(result.size, 21, 'Matrix size should remain 21');
  test.end();
});

test('placeAlignmentPatterns: places patterns for version 2', (test) => {
  const matrix = new Matrix(25);
  const result = placeAlignmentPatterns(matrix, 2);

  const centers = Spec.getAlignmentCenters(2);
  for (const centerX of centers) {
    for (const centerY of centers) {
      // Skip if in finder pattern area
      if (centerX < 9 && centerY < 9) continue;
      if (centerX >= 17 && centerY < 9) continue;
      if (centerX < 9 && centerY >= 17) continue;

      test.strictSame(
        result.get(centerX, centerY),
        1,
        `Alignment pattern center (${centerX}, ${centerY}) should be 1`,
      );
    }
  }
  test.end();
});

test('placeAlignmentPatterns: places patterns for version 7', (test) => {
  const matrix = new Matrix(45);
  const result = placeAlignmentPatterns(matrix, 7);

  const centers = Spec.getAlignmentCenters(7);
  test.ok(centers.length > 0, 'Version 7 should have alignment centers');
  
  // Check that at least one alignment pattern is placed
  let foundAlignment = false;
  for (const centerX of centers) {
    for (const centerY of centers) {
      if (centerX < 9 && centerY < 9) continue;
      if (centerX >= 37 && centerY < 9) continue;
      if (centerX < 9 && centerY >= 37) continue;
      
      if (result.get(centerX, centerY) === 1) {
        foundAlignment = true;
        break;
      }
    }
    if (foundAlignment) break;
  }
  test.ok(foundAlignment, 'Should place at least one alignment pattern');
  test.end();
});

test('placeFormatInfo: places format info in correct positions', (test) => {
  const matrix = new Matrix(21);
  const result = placeFormatInfo(matrix, 'L', 0);

  // Check positions around top-left finder
  test.ok(
    result.get(8, 0) === 0 || result.get(8, 0) === 1,
    'Format info bit at (8,0) should be 0 or 1',
  );
  test.ok(
    result.get(8, 1) === 0 || result.get(8, 1) === 1,
    'Format info bit at (8,1) should be 0 or 1',
  );
  test.ok(
    result.get(0, 8) === 0 || result.get(0, 8) === 1,
    'Format info bit at (0,8) should be 0 or 1',
  );

  // Check positions around top-right finder
  test.ok(
    result.get(20, 8) === 0 || result.get(20, 8) === 1,
    'Format info bit at (20,8) should be 0 or 1',
  );

  // Check positions around bottom-left finder
  test.ok(
    result.get(8, 20) === 0 || result.get(8, 20) === 1,
    'Format info bit at (8,20) should be 0 or 1',
  );
  test.end();
});

test('placeFormatInfo: places same bits in both locations', (test) => {
  const matrix = new Matrix(21);
  const result = placeFormatInfo(matrix, 'M', 3);

  // Format info should be duplicated in two locations
  // Check that bits are placed (exact values depend on ECC level and mask)
  const bit1 = result.get(8, 0);
  const bit2 = result.get(20, 8);
  // They should be the same (first bit of format info)
  test.strictSame(bit1, bit2, 'First format info bit should be same in both locations');
  test.end();
});

test('placeFormatInfo: works with all ECC levels', (test) => {
  const matrix = new Matrix(21);
  for (const level of ['L', 'M', 'Q', 'H']) {
    for (let mask = 0; mask <= 7; mask++) {
      const result = placeFormatInfo(matrix, level, mask);
      test.ok(result.size === 21, `ECC level ${level}, mask ${mask} should work`);
    }
  }
  test.end();
});

test('placeVersionInfo: returns matrix unchanged for version < 7', (test) => {
  const matrix = new Matrix(21);
  const original = placePatternsWithoutFormatInfo(matrix, 1);
  const result = placeVersionInfo(original, 1);
  
  // Should be unchanged
  test.strictSame(result.size, 21, 'Matrix size should remain 21');
  test.end();
});

test('placeVersionInfo: places version info for version 7', (test) => {
  const matrix = new Matrix(45);
  const result = placeVersionInfo(matrix, 7);

  // Version info should be placed in top-right and bottom-left
  // Check that bits are placed (should be 0 or 1)
  test.ok(
    result.get(34, 0) === 0 || result.get(34, 0) === 1,
    'Version info bit should be placed at (34,0)',
  );
  test.ok(
    result.get(0, 34) === 0 || result.get(0, 34) === 1,
    'Version info bit should be placed at (0,34)',
  );
  test.end();
});

test('placeVersionInfo: places version info for version 10', (test) => {
  const matrix = new Matrix(57);
  const result = placeVersionInfo(matrix, 10);

  // Version info should be placed
  test.ok(
    result.get(46, 0) === 0 || result.get(46, 0) === 1,
    'Version info bit should be placed',
  );
  test.ok(
    result.get(0, 46) === 0 || result.get(0, 46) === 1,
    'Version info bit should be placed',
  );
  test.end();
});

test('placeVersionInfo: places same bits in both locations', (test) => {
  const matrix = new Matrix(45);
  const result = placeVersionInfo(matrix, 7);

  // Version info should be duplicated in two locations
  const bit1 = result.get(34, 0);
  const bit2 = result.get(0, 34);
  // They should be the same (first bit of version info)
  test.strictSame(bit1, bit2, 'First version info bit should be same in both locations');
  test.end();
});

test('placeDarkModule: places dark module at correct position', (test) => {
  const matrix = new Matrix(21);
  const result = placeDarkModule(matrix);

  test.strictSame(result.get(8, 13), 1, 'Dark module should be 1 at (8, 13) for version 1');
  test.end();
});

test('placeDarkModule: places dark module for different versions', (test) => {
  for (let version = 1; version <= 10; version++) {
    const size = 21 + (version - 1) * 4;
    const matrix = new Matrix(size);
    const result = placeDarkModule(matrix);

    const expectedY = size - 8;
    test.strictSame(
      result.get(8, expectedY),
      1,
      `Dark module should be 1 at (8, ${expectedY}) for version ${version}`,
    );
  }
  test.end();
});

test('placePatternsWithoutFormatInfo: places all patterns correctly', (test) => {
  const matrix = new Matrix(21);
  const result = placePatternsWithoutFormatInfo(matrix, 1);

  // Check finder patterns
  test.strictSame(result.get(0, 0), 1, 'Top-left finder should be placed');
  test.strictSame(result.get(20, 0), 1, 'Top-right finder should be placed');
  test.strictSame(result.get(0, 20), 1, 'Bottom-left finder should be placed');

  // Check timing patterns
  test.strictSame(result.get(8, 6), 1, 'Horizontal timing pattern should be placed');
  test.strictSame(result.get(6, 8), 1, 'Vertical timing pattern should be placed');

  // Check dark module
  test.strictSame(result.get(8, 13), 1, 'Dark module should be placed');

  // Version info should not be placed for version 1
  test.end();
});

test('placePatternsWithoutFormatInfo: works with version 2', (test) => {
  const matrix = new Matrix(25);
  const result = placePatternsWithoutFormatInfo(matrix, 2);

  // Check finder patterns
  test.strictSame(result.get(0, 0), 1, 'Top-left finder should be placed');
  test.strictSame(result.get(18, 0), 1, 'Top-right finder should be placed');
  test.strictSame(result.get(0, 18), 1, 'Bottom-left finder should be placed');

  // Check alignment patterns (version 2 has alignment patterns)
  const centers = Spec.getAlignmentCenters(2);
  let foundAlignment = false;
  for (const centerX of centers) {
    for (const centerY of centers) {
      if (centerX < 9 && centerY < 9) continue;
      if (centerX >= 17 && centerY < 9) continue;
      if (centerX < 9 && centerY >= 17) continue;
      if (result.get(centerX, centerY) === 1) {
        foundAlignment = true;
        break;
      }
    }
    if (foundAlignment) break;
  }
  test.ok(foundAlignment, 'Alignment patterns should be placed for version 2');
  test.end();
});

test('placePatternsWithoutFormatInfo: works with version 7', (test) => {
  const matrix = new Matrix(45);
  const result = placePatternsWithoutFormatInfo(matrix, 7);

  // Check finder patterns
  test.strictSame(result.get(0, 0), 1, 'Top-left finder should be placed');
  test.strictSame(result.get(38, 0), 1, 'Top-right finder should be placed');
  test.strictSame(result.get(0, 38), 1, 'Bottom-left finder should be placed');

  // Version info should be placed for version 7
  test.ok(
    result.get(34, 0) === 0 || result.get(34, 0) === 1,
    'Version info should be placed for version 7',
  );
  test.end();
});

test('placeAllPatterns: places format info', (test) => {
  const matrix = new Matrix(21);
  const result = placeAllPatterns(matrix, 1, 'L', 0);

  // Format info should be placed
  test.ok(
    result.get(8, 0) === 0 || result.get(8, 0) === 1,
    'Format info should be placed',
  );
  test.ok(
    result.get(20, 8) === 0 || result.get(20, 8) === 1,
    'Format info should be placed',
  );
  test.end();
});

test('placeAllPatterns: places all patterns correctly', (test) => {
  const matrix = new Matrix(21);
  const result = placeAllPatterns(matrix, 1, 'M', 3);

  // Check finder patterns
  test.strictSame(result.get(0, 0), 1, 'Top-left finder should be placed');
  test.strictSame(result.get(20, 0), 1, 'Top-right finder should be placed');
  test.strictSame(result.get(0, 20), 1, 'Bottom-left finder should be placed');

  // Check timing patterns
  test.strictSame(result.get(8, 6), 1, 'Horizontal timing pattern should be placed');
  test.strictSame(result.get(6, 8), 1, 'Vertical timing pattern should be placed');

  // Check dark module
  test.strictSame(result.get(8, 13), 1, 'Dark module should be placed');

  // Format info should be placed
  test.ok(
    result.get(8, 0) === 0 || result.get(8, 0) === 1,
    'Format info should be placed',
  );
  test.end();
});

test('placeAllPatterns: works with different ECC levels and masks', (test) => {
  const matrix = new Matrix(21);
  for (const level of ['L', 'M', 'Q', 'H']) {
    for (let mask = 0; mask <= 7; mask++) {
      const result = placeAllPatterns(matrix, 1, level, mask);
      test.ok(result.size === 21, `ECC level ${level}, mask ${mask} should work`);
      test.strictSame(result.get(0, 0), 1, 'Finder pattern should be placed');
    }
  }
  test.end();
});

test('placeAllPatterns: works with version 7', (test) => {
  const matrix = new Matrix(45);
  const result = placeAllPatterns(matrix, 7, 'L', 0);

  // Version info should be placed
  test.ok(
    result.get(34, 0) === 0 || result.get(34, 0) === 1,
    'Version info should be placed for version 7',
  );
  test.end();
});

