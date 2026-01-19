'use strict';

const { test } = require('metatests');
const { Encoder } = require('../lib/encoder.js');
const { Spec } = require('../lib/spec.js');

test('Encoder.encode: basic encoding with version 1 and ECC level L', (test) => {
  const result = Encoder.encode('Hello', 'L', 1);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.ok(result.matrix !== undefined, 'Matrix should not be undefined');
  test.strictSame(result.version, 1, 'Version should be 1');
  test.strictSame(result.eccLevel, 'L', 'ECC level should be L');
  test.ok(typeof result.maskPattern === 'number', 'maskPattern should be number');
  test.ok(
    result.maskPattern >= 0 && result.maskPattern <= 7,
    'maskPattern should be 0-7',
  );
  test.strictSame(result.size, 21, 'Size should be 21 for version 1');
  test.end();
});

test('Encoder.encode: basic encoding with version 1 and ECC level M', (test) => {
  const result = Encoder.encode('Test', 'M', 1);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.strictSame(result.version, 1, 'Version should be 1');
  test.strictSame(result.eccLevel, 'M', 'ECC level should be M');
  test.strictSame(result.size, 21, 'Size should be 21 for version 1');
  test.end();
});

test('Encoder.encode: basic encoding with version 1 and ECC level Q', (test) => {
  const result = Encoder.encode('QR', 'Q', 1);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.strictSame(result.version, 1, 'Version should be 1');
  test.strictSame(result.eccLevel, 'Q', 'ECC level should be Q');
  test.strictSame(result.size, 21, 'Size should be 21 for version 1');
  test.end();
});

test('Encoder.encode: basic encoding with version 1 and ECC level H', (test) => {
  const result = Encoder.encode('A', 'H', 1);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.strictSame(result.version, 1, 'Version should be 1');
  test.strictSame(result.eccLevel, 'H', 'ECC level should be H');
  test.strictSame(result.size, 21, 'Size should be 21 for version 1');
  test.end();
});

test('Encoder.encode: auto version selection', (test) => {
  const result = Encoder.encode('Hello', 'L', null);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.ok(result.version >= 1 && result.version <= 40, 'Version should be valid');
  test.strictSame(result.eccLevel, 'L', 'ECC level should be L');
  test.end();
});

test('Encoder.encode: auto version selection with undefined', (test) => {
  const result = Encoder.encode('Test', 'M', undefined);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.ok(result.version >= 1 && result.version <= 40, 'Version should be valid');
  test.strictSame(result.eccLevel, 'M', 'ECC level should be M');
  test.end();
});

test('Encoder.encode: different versions produce different sizes', (test) => {
  const text = 'A';
  const result1 = Encoder.encode(text, 'L', 1);
  const result2 = Encoder.encode(text, 'L', 2);
  const result3 = Encoder.encode(text, 'L', 3);

  test.strictSame(result1.size, 21, 'Version 1 should have size 21');
  test.strictSame(result2.size, 25, 'Version 2 should have size 25');
  test.strictSame(result3.size, 29, 'Version 3 should have size 29');
  test.end();
});

test('Encoder.encode: empty string encoding', (test) => {
  const result = Encoder.encode('', 'L', 1);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.strictSame(result.version, 1, 'Version should be 1');
  test.strictSame(result.size, 21, 'Size should be 21 for version 1');
  test.end();
});

test('Encoder.encode: throws error for invalid ECC level', (test) => {
  try {
    Encoder.encode('Test', 'X', 1);
    test.fail('Should throw error for invalid ECC level X');
  } catch (error) {
    test.ok(error.message.includes('Invalid ECC level: X'), 'Error message should mention X');
  }
  try {
    Encoder.encode('Test', 'l', 1);
    test.fail('Should throw error for invalid ECC level l');
  } catch (error) {
    test.ok(error.message.includes('Invalid ECC level'), 'Error message should mention invalid ECC level');
  }
  test.end();
});

test('Encoder.encode: throws error for invalid version < 1', (test) => {
  try {
    Encoder.encode('Test', 'L', 0);
    test.fail('Should throw error for version 0');
  } catch (error) {
    test.ok(error.message.includes('Version 0 not supported'), 'Error message should mention version 0');
  }
  test.end();
});

test('Encoder.encode: throws error for invalid version > 40', (test) => {
  try {
    Encoder.encode('Test', 'L', 41);
    test.fail('Should throw error for version 41');
  } catch (error) {
    test.ok(error.message.includes('Version 41 not supported'), 'Error message should mention version 41');
  }
  test.end();
});

test('Encoder.encode: throws error for unsupported version > 10', (test) => {
  // Versions > 10 are not fully supported in spec.js
  try {
    Encoder.encode('Test', 'L', 11);
    test.fail('Should throw error for version 11');
  } catch (error) {
    test.ok(error.message.includes('Version 11 not supported'), 'Error message should mention version 11');
  }
  test.end();
});

test('Encoder.encode: throws error when data too large for version', (test) => {
  // Create a string that's too large for version 1
  const largeText = 'A'.repeat(1000);
  try {
    Encoder.encode(largeText, 'H', 1);
    test.fail('Should throw error for data too large');
  } catch (error) {
    test.ok(error.message.includes('Data too large'), 'Error message should mention data too large');
  }
  test.end();
});

test('Encoder.encode: auto selects appropriate version for large data', (test) => {
  const largeText = 'A'.repeat(100);
  const result = Encoder.encode(largeText, 'L', null);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.ok(result.version > 1, 'Should select version > 1 for large data');
  test.end();
});

test('Encoder.encode: result has correct structure', (test) => {
  const result = Encoder.encode('Test', 'L', 1);
  test.ok('matrix' in result, 'Result should have matrix property');
  test.ok('version' in result, 'Result should have version property');
  test.ok('eccLevel' in result, 'Result should have eccLevel property');
  test.ok('maskPattern' in result, 'Result should have maskPattern property');
  test.ok('size' in result, 'Result should have size property');
  test.end();
});

test('Encoder.encode: matrix has correct size', (test) => {
  const result = Encoder.encode('Test', 'L', 1);
  test.strictSame(result.size, result.matrix.size, 'size should match matrix.size');
  test.end();
});

test('Encoder.encode: works with special characters', (test) => {
  const text = 'Hello, 世界!';
  const result = Encoder.encode(text, 'L', null);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.ok(result.version >= 1, 'Should have valid version');
  test.end();
});

test('Encoder.encode: works with Unicode emoji', (test) => {
  const text = 'Hello 😀';
  const result = Encoder.encode(text, 'L', null);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.ok(result.version >= 1, 'Should have valid version');
  test.end();
});

test('Encoder.selectVersion: selects correct version for small data', (test) => {
  const version = Encoder.selectVersion(5, 'L', 'Byte');
  test.ok(version >= 1 && version <= 40, 'Version should be valid');
  test.strictSame(version, 1, 'Small data should use version 1');
  test.end();
});

test('Encoder.selectVersion: selects correct version for medium data', (test) => {
  const version = Encoder.selectVersion(50, 'L', 'Byte');
  test.ok(version >= 1 && version <= 40, 'Version should be valid');
  test.ok(version > 1, 'Medium data should use version > 1');
  test.end();
});

test('Encoder.selectVersion: throws error for data too large', (test) => {
  try {
    Encoder.selectVersion(100000, 'H', 'Byte');
    test.fail('Should throw error for data too large');
  } catch (error) {
    test.ok(error.message.includes('Data too large'), 'Error message should mention data too large');
  }
  test.end();
});

test('Encoder.selectVersion: works with all ECC levels', (test) => {
  for (const eccLevel of ['L', 'M', 'Q', 'H']) {
    const version = Encoder.selectVersion(10, eccLevel, 'Byte');
    test.ok(version >= 1 && version <= 40, `Version should be valid for ${eccLevel}`);
  }
  test.end();
});

test('Encoder.selectVersion: higher ECC level requires higher version', (test) => {
  const dataLength = 50;
  const versionL = Encoder.selectVersion(dataLength, 'L', 'Byte');
  const versionH = Encoder.selectVersion(dataLength, 'H', 'Byte');
  test.ok(versionH >= versionL, 'Higher ECC level should require same or higher version');
  test.end();
});

test('Encoder.generateEccAndInterleave: throws error for invalid version', (test) => {
  const dataCodewords = new Uint8Array(19).fill(0x12);
  try {
    Encoder.generateEccAndInterleave(dataCodewords, 0, 'L');
    test.fail('Should throw error for version 0');
  } catch (error) {
    test.ok(error.message.includes('Version 0 not supported'), 'Error message should mention version 0');
  }
  try {
    Encoder.generateEccAndInterleave(dataCodewords, 41, 'L');
    test.fail('Should throw error for version 41');
  } catch (error) {
    test.ok(error.message.includes('Version 41 not supported'), 'Error message should mention version 41');
  }
  test.end();
});

test('Encoder.generateEccAndInterleave: throws error for invalid ECC level', (test) => {
  const versionInfo = Spec.getVersion(1);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords * blockInfo.blocks).fill(0x12);
  
  try {
    Encoder.generateEccAndInterleave(dataCodewords, 1, 'X');
    test.fail('Should throw error for invalid ECC level X');
  } catch (error) {
    test.ok(error.message.includes('Invalid ECC level: X'), 'Error message should mention invalid ECC level');
  }
  test.end();
});

test('Encoder.generateEccAndInterleave: throws error for wrong data length', (test) => {
  const versionInfo = Spec.getVersion(1);
  const blockInfo = versionInfo.ecc.L;
  const wrongLength = blockInfo.dataCodewords * blockInfo.blocks + 1;
  const dataCodewords = new Uint8Array(wrongLength).fill(0x12);
  
  try {
    Encoder.generateEccAndInterleave(dataCodewords, 1, 'L');
    test.fail('Should throw error for wrong data length');
  } catch (error) {
    test.ok(error.message.includes('does not match expected length'), 'Error message should mention length mismatch');
  }
  test.end();
});

test('Encoder.generateEccAndInterleave: generates correct interleaved data', (test) => {
  const versionInfo = Spec.getVersion(1);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords * blockInfo.blocks).fill(0x12);
  
  const result = Encoder.generateEccAndInterleave(dataCodewords, 1, 'L');
  
  test.ok(result.interleavedData instanceof Uint8Array, 'interleavedData should be Uint8Array');
  test.ok(result.interleavedEcc instanceof Uint8Array, 'interleavedEcc should be Uint8Array');
  test.strictSame(
    result.interleavedData.length,
    blockInfo.dataCodewords * blockInfo.blocks,
    'interleavedData length should match',
  );
  test.strictSame(
    result.interleavedEcc.length,
    blockInfo.eccCodewords * blockInfo.blocks,
    'interleavedEcc length should match',
  );
  test.end();
});

test('Encoder.generateEccAndInterleave: works with multiple blocks', (test) => {
  const versionInfo = Spec.getVersion(3);
  const blockInfo = versionInfo.ecc.Q; // Version 3, Q has 2 blocks
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords * blockInfo.blocks).fill(0x12);
  
  const result = Encoder.generateEccAndInterleave(dataCodewords, 3, 'Q');
  
  test.ok(result.interleavedData instanceof Uint8Array, 'interleavedData should be Uint8Array');
  test.ok(result.interleavedEcc instanceof Uint8Array, 'interleavedEcc should be Uint8Array');
  test.strictSame(
    result.interleavedData.length,
    blockInfo.dataCodewords * blockInfo.blocks,
    'interleavedData length should match',
  );
  test.strictSame(
    result.interleavedEcc.length,
    blockInfo.eccCodewords * blockInfo.blocks,
    'interleavedEcc length should match',
  );
  test.end();
});

test('Encoder.generateEccAndInterleave: interleaves data correctly', (test) => {
  const versionInfo = Spec.getVersion(1);
  const blockInfo = versionInfo.ecc.L;
  // Create data with pattern: [0, 1, 2, ...] for first block, [10, 11, 12, ...] for second if exists
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords * blockInfo.blocks);
  for (let i = 0; i < dataCodewords.length; i++) {
    dataCodewords[i] = i;
  }
  
  const result = Encoder.generateEccAndInterleave(dataCodewords, 1, 'L');
  
  // For single block, interleaved should be the same
  if (blockInfo.blocks === 1) {
    for (let i = 0; i < result.interleavedData.length; i++) {
      test.strictSame(
        result.interleavedData[i],
        dataCodewords[i],
        `Interleaved data at ${i} should match`,
      );
    }
  }
  test.end();
});

test('Encoder.encode: end-to-end test with padding', (test) => {
  // Test that padding is applied correctly
  const result = Encoder.encode('A', 'L', 1);
  test.ok(result.matrix !== null, 'Should create matrix');
  test.strictSame(result.version, 1, 'Version should be 1');
  
  // Verify matrix structure
  test.strictSame(result.size, 21, 'Size should be 21');
  test.ok(
    result.maskPattern >= 0 && result.maskPattern <= 7,
    'maskPattern should be valid',
  );
  test.end();
});

test('Encoder.encode: works with all supported versions 1-10', (test) => {
  const text = 'A';
  for (let version = 1; version <= 10; version++) {
    const result = Encoder.encode(text, 'L', version);
    test.ok(result.matrix !== null, `Version ${version} should create matrix`);
    test.strictSame(result.version, version, `Version should be ${version}`);
    const expectedSize = 21 + (version - 1) * 4;
    test.strictSame(
      result.size,
      expectedSize,
      `Version ${version} should have size ${expectedSize}`,
    );
  }
  test.end();
});

test('Encoder.encode: works with all ECC levels for version 1', (test) => {
  const text = 'A';
  for (const eccLevel of ['L', 'M', 'Q', 'H']) {
    const result = Encoder.encode(text, eccLevel, 1);
    test.ok(result.matrix !== null, `ECC level ${eccLevel} should create matrix`);
    test.strictSame(result.eccLevel, eccLevel, `ECC level should be ${eccLevel}`);
    test.strictSame(result.size, 21, `ECC level ${eccLevel} should have size 21`);
  }
  test.end();
});

