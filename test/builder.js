'use strict';

const { test } = require('metatests');
const { MatrixBuilder } = require('../lib/matrix/builder.js');
const { Spec } = require('../lib/spec.js');

test('MatrixBuilder.build: throws error for invalid version < 1', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(0, 'L', dataCodewords, eccCodewords),
    new Error('Invalid version: 0'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for invalid version > 40', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(41, 'L', dataCodewords, eccCodewords),
    new Error('Invalid version: 41'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for invalid ECC level', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(1, 'X', dataCodewords, eccCodewords),
    new Error('Invalid ECC level: X'),
  );
  test.throws(
    () => MatrixBuilder.build(1, 'l', dataCodewords, eccCodewords),
    new Error('Invalid ECC level: l'),
  );
  test.throws(
    () => MatrixBuilder.build(1, '', dataCodewords, eccCodewords),
    new Error('Invalid ECC level: '),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for null dataCodewords', (test) => {
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', null, eccCodewords),
    new Error('dataCodewords must be an array or Uint8Array'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for undefined dataCodewords', (test) => {
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', undefined, eccCodewords),
    new Error('dataCodewords must be an array or Uint8Array'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for empty dataCodewords', (test) => {
  const dataCodewords = new Uint8Array([]);
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, eccCodewords),
    new Error('dataCodewords must not be empty'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for null eccCodewords', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, null),
    new Error('eccCodewords must be an array or Uint8Array'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for undefined eccCodewords', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, undefined),
    new Error('eccCodewords must be an array or Uint8Array'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for empty eccCodewords', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  const eccCodewords = new Uint8Array([]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, eccCodewords),
    new Error('eccCodewords must not be empty'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for invalid dataCodewords type', (test) => {
  const eccCodewords = new Uint8Array([4, 5, 6]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', 'invalid', eccCodewords),
    new Error('dataCodewords must be an array or Uint8Array'),
  );
  test.throws(
    () => MatrixBuilder.build(1, 'L', 123, eccCodewords),
    new Error('dataCodewords must be an array or Uint8Array'),
  );
  test.throws(
    () => MatrixBuilder.build(1, 'L', {}, eccCodewords),
    new Error('dataCodewords must be an array or Uint8Array'),
  );
  test.end();
});

test('MatrixBuilder.build: throws error for invalid eccCodewords type', (test) => {
  const dataCodewords = new Uint8Array([1, 2, 3]);
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, 'invalid'),
    new Error('eccCodewords must be an array or Uint8Array'),
  );
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, 123),
    new Error('eccCodewords must be an array or Uint8Array'),
  );
  test.throws(
    () => MatrixBuilder.build(1, 'L', dataCodewords, {}),
    new Error('eccCodewords must be an array or Uint8Array'),
  );
  test.end();
});

test('MatrixBuilder.build: accepts valid ECC levels', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  for (const level of ['L', 'M', 'Q', 'H']) {
    const levelInfo = versionInfo.ecc[level];
    const data = new Uint8Array(levelInfo.dataCodewords).fill(0x12);
    const ecc = new Uint8Array(levelInfo.eccCodewords).fill(0x34);
    const result = MatrixBuilder.build(version, level, data, ecc);
    test.ok(result.matrix !== null, `ECC level ${level} should work`);
    test.ok(typeof result.maskPattern === 'number', 'maskPattern should be number');
    test.ok(
      result.maskPattern >= 0 && result.maskPattern <= 7,
      'maskPattern should be 0-7',
    );
  }
  test.end();
});

test('MatrixBuilder.build: accepts Uint8Array for codewords', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.ok(result.matrix !== null, 'Should create matrix with Uint8Array');
  test.ok(result.matrix.size === 21, 'Matrix size should be 21 for version 1');
  test.end();
});

test('MatrixBuilder.build: accepts regular arrays for codewords', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.ok(result.matrix !== null, 'Should create matrix with arrays');
  test.ok(result.matrix.size === 21, 'Matrix size should be 21 for version 1');
  test.end();
});

test('MatrixBuilder.build: creates matrix with correct size for version 1', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.strictSame(result.matrix.size, 21, 'Version 1 should have size 21');
  test.end();
});

test('MatrixBuilder.build: creates matrix with correct size for version 2', (test) => {
  const version = 2;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.strictSame(result.matrix.size, 25, 'Version 2 should have size 25');
  test.end();
});

test('MatrixBuilder.build: creates matrix with correct size for version 10', (test) => {
  const version = 10;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.strictSame(result.matrix.size, 57, 'Version 10 should have size 57');
  test.end();
});

test('MatrixBuilder.build: returns maskPattern in valid range', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.ok(
    result.maskPattern >= 0 && result.maskPattern <= 7,
    'maskPattern should be 0-7',
  );
  test.ok(
    Number.isInteger(result.maskPattern),
    'maskPattern should be integer',
  );
  test.end();
});

test('MatrixBuilder.build: returns matrix and maskPattern', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  test.ok('matrix' in result, 'Result should have matrix property');
  test.ok('maskPattern' in result, 'Result should have maskPattern property');
  test.ok(result.matrix !== null, 'Matrix should not be null');
  test.ok(result.matrix !== undefined, 'Matrix should not be undefined');
  test.end();
});

test('MatrixBuilder.build: works with different versions 1-10', (test) => {
  for (let version = 1; version <= 10; version++) {
    const versionInfo = Spec.getVersion(version);
    if (!versionInfo || !versionInfo.ecc) {
      continue;
    }
    const blockInfo = versionInfo.ecc.L;
    const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
    const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

    const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
    const expectedSize = 21 + (version - 1) * 4;
    test.strictSame(
      result.matrix.size,
      expectedSize,
      `Version ${version} should have size ${expectedSize}`,
    );
    test.ok(
      result.maskPattern >= 0 && result.maskPattern <= 7,
      `Version ${version} should have valid maskPattern`,
    );
  }
  test.end();
});

test('MatrixBuilder.build: works with all ECC levels for version 1', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);

  for (const level of ['L', 'M', 'Q', 'H']) {
    const blockInfo = versionInfo.ecc[level];
    const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
    const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

    const result = MatrixBuilder.build(version, level, dataCodewords, eccCodewords);
    test.strictSame(
      result.matrix.size,
      21,
      `ECC level ${level} should create size 21 matrix`,
    );
    test.ok(
      result.maskPattern >= 0 && result.maskPattern <= 7,
      `ECC level ${level} should have valid maskPattern`,
    );
  }
  test.end();
});

test('MatrixBuilder.build: matrix has correct structure', (test) => {
  const version = 1;
  const versionInfo = Spec.getVersion(version);
  const blockInfo = versionInfo.ecc.L;
  const dataCodewords = new Uint8Array(blockInfo.dataCodewords).fill(0x12);
  const eccCodewords = new Uint8Array(blockInfo.eccCodewords).fill(0x34);

  const result = MatrixBuilder.build(version, 'L', dataCodewords, eccCodewords);
  const matrix = result.matrix;

  // Проверка, что матрица имеет правильный размер
  test.strictSame(matrix.size, 21, 'Matrix size should be 21');

  // Проверка, что можно получить значения из матрицы
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      const value = matrix.get(x, y);
      test.ok(
        value === 0 || value === 1,
        `Matrix value at (${x}, ${y}) should be 0 or 1`,
      );
    }
  }

  // Проверка, что finder patterns размещены (углы должны быть заполнены)
  // Левый верхний угол
  test.strictSame(matrix.get(0, 0), 1, 'Top-left finder pattern should start with 1');
  test.strictSame(matrix.get(6, 6), 1, 'Top-left finder pattern center should be 1');

  // Правый верхний угол
  test.strictSame(
    matrix.get(20, 0),
    1,
    'Top-right finder pattern should start with 1',
  );

  // Левый нижний угол
  test.strictSame(
    matrix.get(0, 20),
    1,
    'Bottom-left finder pattern should start with 1',
  );

  test.end();
});

