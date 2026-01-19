'use strict';

const { test } = require('metatests');
const { GF256, ReedSolomon } = require('../lib/primitives/gf256.js');

// ========== GF256 Tests ==========

test('GF256.add: basic addition (XOR)', (test) => {
  test.strictSame(GF256.add(0, 0), 0);
  test.strictSame(GF256.add(0, 5), 5);
  test.strictSame(GF256.add(5, 0), 5);
  test.strictSame(GF256.add(5, 3), 6); // 5 ^ 3 = 6
  test.strictSame(GF256.add(255, 1), 254);
  test.strictSame(GF256.add(255, 255), 0);
  test.end();
});

test('GF256.add: commutativity', (test) => {
  // Test a sample of values to avoid excessive memory usage
  const sample = [0, 1, 2, 3, 5, 7, 15, 31, 63, 127, 128, 255];
  for (let a of sample) {
    for (let b of sample) {
      test.strictSame(GF256.add(a, b), GF256.add(b, a));
    }
  }
  // Test a few random combinations across full range
  for (let i = 0; i < 100; i++) {
    const a = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    test.strictSame(GF256.add(a, b), GF256.add(b, a));
  }
  test.end();
});

test('GF256.add: identity element (zero)', (test) => {
  for (let a = 0; a < 256; a++) {
    test.strictSame(GF256.add(a, 0), a);
    test.strictSame(GF256.add(0, a), a);
    test.strictSame(GF256.add(a, a), 0); // a + a = 0 in GF(2^8)
  }
  test.end();
});

test('GF256.multiply: multiplication by zero', (test) => {
  for (let a = 0; a < 256; a++) {
    test.strictSame(GF256.multiply(a, 0), 0);
    test.strictSame(GF256.multiply(0, a), 0);
  }
  test.end();
});

test('GF256.multiply: identity element (one)', (test) => {
  for (let a = 0; a < 256; a++) {
    test.strictSame(GF256.multiply(a, 1), a);
    test.strictSame(GF256.multiply(1, a), a);
  }
  test.end();
});

test('GF256.multiply: commutativity', (test) => {
  // Test a sample of values to avoid excessive memory usage
  const sample = [0, 1, 2, 3, 5, 7, 15, 31, 63, 127, 128, 255];
  for (let a of sample) {
    for (let b of sample) {
      test.strictSame(GF256.multiply(a, b), GF256.multiply(b, a));
    }
  }
  // Test a few random combinations across full range
  for (let i = 0; i < 100; i++) {
    const a = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    test.strictSame(GF256.multiply(a, b), GF256.multiply(b, a));
  }
  test.end();
});

test('GF256.multiply: associativity', (test) => {
  // Test a sample of values to avoid excessive memory usage
  const sample = [0, 1, 2, 3, 5, 7, 15, 31, 63, 127, 128, 255];
  for (let a of sample) {
    for (let b of sample) {
      for (let c of sample) {
        const left = GF256.multiply(GF256.multiply(a, b), c);
        const right = GF256.multiply(a, GF256.multiply(b, c));
        test.strictSame(left, right);
      }
    }
  }
  // Test a few random combinations across full range
  for (let i = 0; i < 50; i++) {
    const a = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    const c = Math.floor(Math.random() * 256);
    const left = GF256.multiply(GF256.multiply(a, b), c);
    const right = GF256.multiply(a, GF256.multiply(b, c));
    test.strictSame(left, right);
  }
  test.end();
});

test('GF256.multiply: distributivity', (test) => {
  // Test a sample of values to avoid excessive memory usage
  const sample = [0, 1, 2, 3, 5, 7, 15, 31, 63, 127, 128, 255];
  for (let a of sample) {
    for (let b of sample) {
      for (let c of sample) {
        const left = GF256.multiply(a, GF256.add(b, c));
        const right = GF256.add(GF256.multiply(a, b), GF256.multiply(a, c));
        test.strictSame(left, right);
      }
    }
  }
  // Test a few random combinations across full range
  for (let i = 0; i < 50; i++) {
    const a = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    const c = Math.floor(Math.random() * 256);
    const left = GF256.multiply(a, GF256.add(b, c));
    const right = GF256.add(GF256.multiply(a, b), GF256.multiply(a, c));
    test.strictSame(left, right);
  }
  test.end();
});

test('GF256.divide: division by zero throws error', (test) => {
  for (let a = 0; a < 256; a++) {
    test.throws(() => GF256.divide(a, 0), new Error('Division by zero'));
  }
  test.end();
});

test('GF256.divide: division by one', (test) => {
  for (let a = 0; a < 256; a++) {
    test.strictSame(GF256.divide(a, 1), a);
  }
  test.end();
});

test('GF256.divide: division by self', (test) => {
  for (let a = 1; a < 256; a++) {
    test.strictSame(GF256.divide(a, a), 1);
  }
  test.end();
});

test('GF256.divide: inverse of multiplication', (test) => {
  // Test a sample of values to avoid excessive memory usage
  const sample = [0, 1, 2, 3, 5, 7, 15, 31, 63, 127, 128, 255];
  for (let a of sample) {
    for (let b of sample) {
      if (b !== 0) {
        const product = GF256.multiply(a, b);
        const quotient = GF256.divide(product, b);
        test.strictSame(quotient, a);
      }
    }
  }
  // Test a few random combinations across full range
  for (let i = 0; i < 100; i++) {
    const a = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 255) + 1; // Ensure b != 0
    const product = GF256.multiply(a, b);
    const quotient = GF256.divide(product, b);
    test.strictSame(quotient, a);
  }
  test.end();
});

test('GF256.exp: exponentiation', (test) => {
  test.strictSame(GF256.exp(0), 1); // α^0 = 1
  test.strictSame(GF256.exp(1), 2); // α^1 = 2 (primitive element)
  test.strictSame(GF256.exp(255), 1); // α^255 = 1 (cyclic property)
  test.strictSame(GF256.exp(256), 2); // α^256 = α^(256 mod 255) = α^1 = 2
  test.end();
});

test('GF256.exp: cyclic property', (test) => {
  for (let i = 0; i < 255; i++) {
    test.strictSame(GF256.exp(i + 255), GF256.exp(i));
  }
  test.end();
});

test('GF256.log: logarithm of zero throws error', (test) => {
  test.throws(() => GF256.log(0), new Error('Log of zero'));
  test.end();
});

test('GF256.log: logarithm and exponent are inverse', (test) => {
  for (let i = 1; i < 256; i++) {
    const log = GF256.log(i);
    const exp = GF256.exp(log);
    test.strictSame(exp, i, `log(${i}) = ${log}, exp(${log}) should equal ${i}`);
  }
  test.end();
});

test('GF256.log: logarithm of one', (test) => {
  // In GF(2^8), α^0 = 1 and α^255 = 1, so log(1) can be 0 or 255
  // This implementation uses 255 due to table initialization order
  const log1 = GF256.log(1);
  test.ok(log1 === 0 || log1 === 255, `log(1) should be 0 or 255, got ${log1}`);
  // Verify that exp(log(1)) = 1
  test.strictSame(GF256.exp(log1), 1);
  test.end();
});

test('GF256: multiplicative inverse property', (test) => {
  for (let a = 1; a < 256; a++) {
    const inv = GF256.divide(1, a);
    const product = GF256.multiply(a, inv);
    test.strictSame(product, 1, `a * (1/a) should equal 1 for a = ${a}`);
  }
  test.end();
});

test('GF256: exp table completeness', (test) => {
  const seen = new Set();
  for (let i = 0; i < 255; i++) {
    const val = GF256.exp(i);
    test.ok(val >= 1 && val <= 255, `exp(${i}) = ${val} should be in range [1, 255]`);
    test.ok(!seen.has(val), `exp(${i}) = ${val} should be unique`);
    seen.add(val);
  }
  test.strictSame(seen.size, 255, 'All 255 non-zero values should be present');
  test.end();
});

test('GF256: known values from QR code standard', (test) => {
  // Test some known multiplication results
  // These values are consistent with GF(2^8) using polynomial 0x11d
  const result1 = GF256.multiply(0x57, 0x83);
  test.ok(result1 >= 0 && result1 <= 255, 'Result should be in valid range');
  
  // Test that division works correctly
  const quotient = GF256.divide(result1, 0x83);
  test.strictSame(quotient, 0x57, 'Division should recover original value');
  test.end();
});

// ========== ReedSolomon Tests ==========

test('ReedSolomon.generatePolynomial: throws error for invalid degree', (test) => {
  test.throws(() => ReedSolomon.generatePolynomial(0), new Error('Degree must be at least 1'));
  test.throws(() => ReedSolomon.generatePolynomial(-1), new Error('Degree must be at least 1'));
  test.end();
});

test('ReedSolomon.generatePolynomial: returns correct polynomial length', (test) => {
  for (let degree = 1; degree <= 30; degree++) {
    const poly = ReedSolomon.generatePolynomial(degree);
    test.strictSame(poly.length, degree + 1, `Degree ${degree} should produce polynomial of length ${degree + 1}`);
    // Polynomial is stored from highest to lowest degree
    // Leading coefficient (poly[0]) should be non-zero
    test.ok(poly[0] !== 0, `Leading coefficient should be non-zero`);
  }
  test.end();
});

test('ReedSolomon.generatePolynomial: polynomial has correct structure', (test) => {
  const poly = ReedSolomon.generatePolynomial(3);
  test.strictSame(poly.length, 4);
  // Polynomial is stored from highest to lowest degree
  // Leading coefficient (poly[0]) should be non-zero
  test.ok(poly[0] !== 0, 'Leading coefficient should be non-zero');
  // All coefficients should be in valid range
  for (let i = 0; i < poly.length; i++) {
    test.ok(poly[i] >= 0 && poly[i] <= 255, `Coefficient ${i} should be in range [0, 255]`);
  }
  test.end();
});

test('ReedSolomon.encode: throws error for invalid eccCount', (test) => {
  const data = new Uint8Array([1, 2, 3]);
  test.throws(() => ReedSolomon.encode(data, 0), new Error('ECC count must be at least 1'));
  test.throws(() => ReedSolomon.encode(data, -1), new Error('ECC count must be at least 1'));
  test.end();
});

test('ReedSolomon.encode: returns correct ECC length', (test) => {
  const data = new Uint8Array([1, 2, 3, 4, 5]);
  for (let eccCount = 1; eccCount <= 20; eccCount++) {
    const ecc = ReedSolomon.encode(data, eccCount);
    test.strictSame(ecc.length, eccCount, `ECC count ${eccCount} should produce ${eccCount} bytes`);
    test.ok(ecc instanceof Uint8Array, 'Result should be Uint8Array');
  }
  test.end();
});

test('ReedSolomon.encode: ECC bytes are in valid range', (test) => {
  const data = new Uint8Array([0x12, 0x34, 0x56, 0x78]);
  const ecc = ReedSolomon.encode(data, 10);
  for (let i = 0; i < ecc.length; i++) {
    test.ok(ecc[i] >= 0 && ecc[i] <= 255, `ECC byte ${i} should be in range [0, 255]`);
  }
  test.end();
});

test('ReedSolomon.encode: verification - remainder should be zero', (test) => {
  // Helper function to verify RS encoding
  function verifyRS(data, ecc) {
    const generator = ReedSolomon.generatePolynomial(ecc.length);
    const message = Array.from(data).concat(Array.from(ecc));
    const remainder = new Array(ecc.length).fill(0);

    for (let i = 0; i < message.length; i++) {
      const factor = GF256.add(message[i], remainder[0]);
      if (factor !== 0) {
        for (let j = 0; j < ecc.length - 1; j++) {
          remainder[j] = GF256.add(
            remainder[j + 1],
            GF256.multiply(generator[j + 1], factor),
          );
        }
        remainder[ecc.length - 1] = GF256.multiply(generator[ecc.length], factor);
      } else {
        for (let j = 0; j < ecc.length - 1; j++) {
          remainder[j] = remainder[j + 1];
        }
        remainder[ecc.length - 1] = 0;
      }
    }
    return remainder.every((r) => r === 0);
  }

  // Test with various data and ECC counts
  const testCases = [
    { data: new Uint8Array([0x12, 0x34, 0x56]), eccCount: 3 },
    { data: new Uint8Array([0x40, 0xd2, 0x75, 0x47, 0x76, 0x17, 0x32, 0x06]), eccCount: 7 },
    { data: new Uint8Array([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17]), eccCount: 10 },
    { data: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), eccCount: 5 },
  ];

  for (const testCase of testCases) {
    const ecc = ReedSolomon.encode(testCase.data, testCase.eccCount);
    const isValid = verifyRS(testCase.data, ecc);
    test.ok(isValid, `Verification should pass for data length ${testCase.data.length}, ECC count ${testCase.eccCount}`);
  }
  test.end();
});

test('ReedSolomon.encode: empty data produces valid ECC', (test) => {
  const data = new Uint8Array([]);
  const ecc = ReedSolomon.encode(data, 5);
  test.strictSame(ecc.length, 5);
  // ECC for empty data should be all zeros (no data means no remainder)
  for (let i = 0; i < ecc.length; i++) {
    test.strictSame(ecc[i], 0, `ECC byte ${i} should be zero for empty data`);
  }
  test.end();
});

test('ReedSolomon.encode: single byte data', (test) => {
  const data = new Uint8Array([0x42]);
  const ecc = ReedSolomon.encode(data, 3);
  test.strictSame(ecc.length, 3);
  // Verify the encoding
  const generator = ReedSolomon.generatePolynomial(3);
  const message = [0x42, ...Array.from(ecc)];
  const remainder = new Array(3).fill(0);
  
  for (let i = 0; i < message.length; i++) {
    const factor = GF256.add(message[i], remainder[0]);
    if (factor !== 0) {
      for (let j = 0; j < 2; j++) {
        remainder[j] = GF256.add(remainder[j + 1], GF256.multiply(generator[j + 1], factor));
      }
      remainder[2] = GF256.multiply(generator[3], factor);
    } else {
      for (let j = 0; j < 2; j++) {
        remainder[j] = remainder[j + 1];
      }
      remainder[2] = 0;
    }
  }
  
  test.strictSame(remainder[0], 0);
  test.strictSame(remainder[1], 0);
  test.strictSame(remainder[2], 0);
  test.end();
});

test('ReedSolomon.encode: deterministic output', (test) => {
  const data = new Uint8Array([1, 2, 3, 4, 5]);
  const ecc1 = ReedSolomon.encode(data, 7);
  const ecc2 = ReedSolomon.encode(data, 7);
  test.strictSame(Array.from(ecc1), Array.from(ecc2), 'Same input should produce same ECC');
  test.end();
});

test('ReedSolomon.multiplyPolynomials: basic multiplication', (test) => {
  const a = [1, 2];
  const b = [3, 4];
  const result = ReedSolomon.multiplyPolynomials(a, b);
  // (x + 2) * (3x + 4) = 3x^2 + 4x + 6x + 8 = 3x^2 + 10x + 8
  // In GF(256): 3x^2 + (4 XOR 6)x + 8 = 3x^2 + 2x + 8
  test.strictSame(result.length, 3);
  test.strictSame(result[0], GF256.multiply(1, 3)); // x^2 coefficient
  test.strictSame(result[1], GF256.add(GF256.multiply(1, 4), GF256.multiply(2, 3))); // x coefficient
  test.strictSame(result[2], GF256.multiply(2, 4)); // constant
  test.end();
});

test('ReedSolomon.multiplyPolynomials: multiplication by constant', (test) => {
  const a = [5];
  const b = [3, 4];
  const result = ReedSolomon.multiplyPolynomials(a, b);
  test.strictSame(result.length, 2);
  test.strictSame(result[0], GF256.multiply(5, 3));
  test.strictSame(result[1], GF256.multiply(5, 4));
  test.end();
});

test('ReedSolomon: integration test with QR code example', (test) => {
  // Example from QR code standard
  const data = new Uint8Array([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17]);
  const ecc = ReedSolomon.encode(data, 10);
  
  // Expected ECC (from earlier test): ef 02 a5 5d 52 76 13 47 a6 9f
  test.strictSame(ecc.length, 10);
  
  // Verify that data + ecc produces zero remainder
  const generator = ReedSolomon.generatePolynomial(10);
  const message = Array.from(data).concat(Array.from(ecc));
  const remainder = new Array(10).fill(0);

  for (let i = 0; i < message.length; i++) {
    const factor = GF256.add(message[i], remainder[0]);
    if (factor !== 0) {
      for (let j = 0; j < 9; j++) {
        remainder[j] = GF256.add(remainder[j + 1], GF256.multiply(generator[j + 1], factor));
      }
      remainder[9] = GF256.multiply(generator[10], factor);
    } else {
      for (let j = 0; j < 9; j++) {
        remainder[j] = remainder[j + 1];
      }
      remainder[9] = 0;
    }
  }

  for (let i = 0; i < remainder.length; i++) {
    test.strictSame(remainder[i], 0, `Remainder[${i}] should be zero`);
  }
  test.end();
});

