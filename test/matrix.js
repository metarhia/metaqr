'use strict';

const { test } = require('metatests');
const { Matrix } = require('../lib/primitives/matrix.js');

test('Matrix: constructor creates matrix with size', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.size, 5);
  test.end();
});

test('Matrix: constructor throws error for invalid size (negative)', (test) => {
  test.throws(() => new Matrix(-1), new Error('Size must be a positive integer'));
  test.end();
});

test('Matrix: constructor throws error for invalid size (zero)', (test) => {
  test.throws(() => new Matrix(0), new Error('Size must be a positive integer'));
  test.end();
});

test('Matrix: constructor throws error for invalid size (non-integer)', (test) => {
  test.throws(() => new Matrix(5.5), new Error('Size must be a positive integer'));
  test.end();
});

test('Matrix: constructor throws error for invalid size (NaN)', (test) => {
  test.throws(() => new Matrix(NaN), new Error('Size must be a positive integer'));
  test.end();
});

test('Matrix: constructor throws error for invalid size (Infinity)', (test) => {
  test.throws(() => new Matrix(Infinity), new Error('Size must be a positive integer'));
  test.end();
});

test('Matrix: constructor throws error for invalid size (string)', (test) => {
  test.throws(() => new Matrix('5'), new Error('Size must be a positive integer'));
  test.end();
});

test('Matrix: constructor accepts valid data array', (test) => {
  const data = new Uint8Array(25); // 5x5 matrix
  data[0] = 1;
  data[12] = 1;
  const matrix = new Matrix(5, data);
  test.strictSame(matrix.size, 5);
  test.strictSame(matrix.get(0, 0), 1);
  test.strictSame(matrix.get(2, 2), 1);
  test.end();
});

test('Matrix: constructor throws error for invalid data (wrong length)', (test) => {
  const data = new Uint8Array(20); // Wrong size for 5x5 matrix
  test.throws(() => new Matrix(5, data), new Error('Invalid data array'));
  test.end();
});

test('Matrix: constructor throws error for invalid data (not Uint8Array)', (test) => {
  const data = [1, 0, 1, 0, 1];
  test.throws(() => new Matrix(5, data), new Error('Invalid data array'));
  test.end();
});

test('Matrix: get returns 0 for uninitialized cell', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.get(0, 0), 0);
  test.strictSame(matrix.get(2, 3), 0);
  test.end();
});

test('Matrix: get returns correct value after set', (test) => {
  const matrix = new Matrix(5);
  const newMatrix = matrix.set(2, 3, 1);
  test.strictSame(newMatrix.get(2, 3), 1);
  test.strictSame(newMatrix.get(0, 0), 0);
  test.end();
});

test('Matrix: get throws error for out of bounds (negative x)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get(-1, 0), new Error('Coordinates out of bounds: (-1, 0)'));
  test.end();
});

test('Matrix: get throws error for out of bounds (negative y)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get(0, -1), new Error('Coordinates out of bounds: (0, -1)'));
  test.end();
});

test('Matrix: get throws error for out of bounds (x too large)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get(5, 0), new Error('Coordinates out of bounds: (5, 0)'));
  test.end();
});

test('Matrix: get throws error for out of bounds (y too large)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get(0, 5), new Error('Coordinates out of bounds: (0, 5)'));
  test.end();
});

test('Matrix: get throws error for invalid coordinates (NaN)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get(NaN, 0), new Error('Coordinates out of bounds: (NaN, 0)'));
  test.throws(() => matrix.get(0, NaN), new Error('Coordinates out of bounds: (0, NaN)'));
  test.end();
});

test('Matrix: get throws error for invalid coordinates (Infinity)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get(Infinity, 0), new Error('Coordinates out of bounds: (Infinity, 0)'));
  test.throws(() => matrix.get(0, Infinity), new Error('Coordinates out of bounds: (0, Infinity)'));
  test.end();
});

test('Matrix: get throws error for invalid coordinates (non-number)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.get('0', 0), new Error('Coordinates out of bounds: (0, 0)'));
  test.throws(() => matrix.get(0, '0'), new Error('Coordinates out of bounds: (0, 0)'));
  test.end();
});

test('Matrix: set returns new matrix instance', (test) => {
  const matrix = new Matrix(5);
  const newMatrix = matrix.set(2, 3, 1);
  test.notStrictSame(matrix, newMatrix);
  test.strictSame(matrix.get(2, 3), 0); // Original unchanged
  test.strictSame(newMatrix.get(2, 3), 1); // New has value
  test.end();
});

test('Matrix: set returns same instance if value unchanged', (test) => {
  const matrix = new Matrix(5);
  const matrix1 = matrix.set(2, 3, 0);
  test.strictSame(matrix, matrix1); // Should return same instance
  test.end();
});

test('Matrix: set throws error for invalid value', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.set(0, 0, 2), new Error('Value must be 0 or 1'));
  test.throws(() => matrix.set(0, 0, -1), new Error('Value must be 0 or 1'));
  test.throws(() => matrix.set(0, 0, '1'), new Error('Value must be 0 or 1'));
  test.end();
});

test('Matrix: set throws error for out of bounds', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.set(-1, 0, 1), new Error('Coordinates out of bounds: (-1, 0)'));
  test.throws(() => matrix.set(0, -1, 1), new Error('Coordinates out of bounds: (0, -1)'));
  test.throws(() => matrix.set(5, 0, 1), new Error('Coordinates out of bounds: (5, 0)'));
  test.throws(() => matrix.set(0, 5, 1), new Error('Coordinates out of bounds: (0, 5)'));
  test.end();
});

test('Matrix: set throws error for invalid coordinates (NaN)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.set(NaN, 0, 1), new Error('Coordinates out of bounds: (NaN, 0)'));
  test.throws(() => matrix.set(0, NaN, 1), new Error('Coordinates out of bounds: (0, NaN)'));
  test.end();
});

test('Matrix: set throws error for invalid coordinates (Infinity)', (test) => {
  const matrix = new Matrix(5);
  test.throws(() => matrix.set(Infinity, 0, 1), new Error('Coordinates out of bounds: (Infinity, 0)'));
  test.throws(() => matrix.set(0, Infinity, 1), new Error('Coordinates out of bounds: (0, Infinity)'));
  test.end();
});

test('Matrix: isValid returns true for valid coordinates', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.isValid(0, 0), true);
  test.strictSame(matrix.isValid(4, 4), true);
  test.strictSame(matrix.isValid(2, 3), true);
  test.end();
});

test('Matrix: isValid returns false for out of bounds', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.isValid(-1, 0), false);
  test.strictSame(matrix.isValid(0, -1), false);
  test.strictSame(matrix.isValid(5, 0), false);
  test.strictSame(matrix.isValid(0, 5), false);
  test.end();
});

test('Matrix: isValid returns false for NaN', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.isValid(NaN, 0), false);
  test.strictSame(matrix.isValid(0, NaN), false);
  test.strictSame(matrix.isValid(NaN, NaN), false);
  test.end();
});

test('Matrix: isValid returns false for Infinity', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.isValid(Infinity, 0), false);
  test.strictSame(matrix.isValid(0, Infinity), false);
  test.strictSame(matrix.isValid(Infinity, Infinity), false);
  test.end();
});

test('Matrix: isValid returns false for non-integer', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.isValid(2.5, 0), false);
  test.strictSame(matrix.isValid(0, 2.5), false);
  test.end();
});

test('Matrix: isValid returns false for non-number', (test) => {
  const matrix = new Matrix(5);
  test.strictSame(matrix.isValid('0', 0), false);
  test.strictSame(matrix.isValid(0, '0'), false);
  test.strictSame(matrix.isValid(null, 0), false);
  test.strictSame(matrix.isValid(0, null), false);
  test.end();
});

test('Matrix: multiple set operations create new instances', (test) => {
  const matrix = new Matrix(5);
  const matrix1 = matrix.set(0, 0, 1);
  const matrix2 = matrix1.set(1, 1, 1);
  const matrix3 = matrix2.set(2, 2, 1);
  
  test.strictSame(matrix.get(0, 0), 0);
  test.strictSame(matrix.get(1, 1), 0);
  test.strictSame(matrix.get(2, 2), 0);
  
  test.strictSame(matrix1.get(0, 0), 1);
  test.strictSame(matrix1.get(1, 1), 0);
  test.strictSame(matrix1.get(2, 2), 0);
  
  test.strictSame(matrix2.get(0, 0), 1);
  test.strictSame(matrix2.get(1, 1), 1);
  test.strictSame(matrix2.get(2, 2), 0);
  
  test.strictSame(matrix3.get(0, 0), 1);
  test.strictSame(matrix3.get(1, 1), 1);
  test.strictSame(matrix3.get(2, 2), 1);
  
  test.end();
});

test('Matrix: get returns 0 for any non-1 value in data', (test) => {
  const data = new Uint8Array(25);
  data[0] = 2; // Invalid value
  data[1] = 255; // Invalid value
  data[2] = 1; // Valid value
  const matrix = new Matrix(5, data);
  test.strictSame(matrix.get(0, 0), 0); // 2 is treated as 0
  test.strictSame(matrix.get(1, 0), 0); // 255 is treated as 0
  test.strictSame(matrix.get(2, 0), 1); // 1 is treated as 1
  test.end();
});

test('Matrix: set and get work correctly for all cells', (test) => {
  const matrix = new Matrix(3);
  let current = matrix;
  
  // Set all cells to 1
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      current = current.set(x, y, 1);
    }
  }
  
  // Verify all cells are 1
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      test.strictSame(current.get(x, y), 1);
    }
  }
  
  // Verify original is unchanged
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      test.strictSame(matrix.get(x, y), 0);
    }
  }
  
  test.end();
});

test('Matrix: set with same value returns same instance', (test) => {
  const matrix = new Matrix(5);
  const matrix1 = matrix.set(2, 3, 1);
  const matrix2 = matrix1.set(2, 3, 1); // Set same value again
  test.strictSame(matrix1, matrix2); // Should return same instance
  test.end();
});

test('Matrix: set with different value creates new instance', (test) => {
  const matrix = new Matrix(5);
  const matrix1 = matrix.set(2, 3, 1);
  const matrix2 = matrix1.set(2, 3, 0); // Set different value
  test.notStrictSame(matrix1, matrix2); // Should return new instance
  test.strictSame(matrix1.get(2, 3), 1);
  test.strictSame(matrix2.get(2, 3), 0);
  test.end();
});

test('Matrix: works with large matrix', (test) => {
  const size = 177; // Maximum QR code size
  const matrix = new Matrix(size);
  test.strictSame(matrix.size, size);
  test.strictSame(matrix.get(0, 0), 0);
  test.strictSame(matrix.get(size - 1, size - 1), 0);
  
  const newMatrix = matrix.set(size - 1, size - 1, 1);
  test.strictSame(newMatrix.get(size - 1, size - 1), 1);
  test.end();
});

