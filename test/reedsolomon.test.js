'use strict';

/**
 * Reed-Solomon and GF256 tests using Node.js test runner
 */

const assert = require('node:assert');
const { describe, it } = require('node:test');
const {
  GFPoly,
  gfAdd,
  gfDivide,
  gfExp,
  gfMultiply,
} = require('../lib/GF256.js');
const { rsEncodeBytes } = require('../lib/ReedSolomon.js');

describe('GF256 arithmetic', () => {
  describe('gfAdd()', () => {
    it('should XOR values', () => {
      assert.strictEqual(gfAdd(0, 0), 0);
      assert.strictEqual(gfAdd(1, 1), 0);
      assert.strictEqual(gfAdd(0b1010, 0b0101), 0b1111);
      assert.strictEqual(gfAdd(0xff, 0xff), 0);
    });

    it('should be commutative', () => {
      assert.strictEqual(gfAdd(5, 10), gfAdd(10, 5));
    });
  });

  describe('gfMultiply()', () => {
    it('should handle zero', () => {
      assert.strictEqual(gfMultiply(0, 100), 0);
      assert.strictEqual(gfMultiply(100, 0), 0);
    });

    it('should handle one', () => {
      assert.strictEqual(gfMultiply(1, 100), 100);
      assert.strictEqual(gfMultiply(100, 1), 100);
    });

    it('should be commutative', () => {
      assert.strictEqual(gfMultiply(5, 10), gfMultiply(10, 5));
    });

    it('should stay in field', () => {
      const result = gfMultiply(200, 200);
      assert.ok(result >= 0 && result < 256);
    });
  });

  describe('gfDivide()', () => {
    it('should be inverse of multiply', () => {
      const a = 100;
      const b = 50;
      const product = gfMultiply(a, b);
      assert.strictEqual(gfDivide(product, b), a);
    });

    it('should handle divide by one', () => {
      assert.strictEqual(gfDivide(100, 1), 100);
    });

    it('should throw on divide by zero', () => {
      assert.throws(() => gfDivide(100, 0));
    });
  });

  describe('gfExp()', () => {
    it('should return powers of alpha', () => {
      assert.strictEqual(gfExp(0), 1); // alpha^0 = 1
      assert.strictEqual(gfExp(1), 2); // alpha^1 = 2
    });

    it('should wrap around', () => {
      // GF(2^8) has 255 non-zero elements
      assert.strictEqual(gfExp(255), gfExp(0));
    });
  });
});

describe('GFPoly', () => {
  // Note: GFPoly stores coefficients where index i = coefficient of x^i
  // So [1, 2, 3] represents: 1 + 2x + 3x^2

  describe('constructor', () => {
    it('should create polynomial', () => {
      // [1, 2, 3] = 1 + 2x + 3x^2, degree = 2
      const poly = new GFPoly([1, 2, 3]);
      assert.strictEqual(poly.degree, 2);
    });

    it('should normalize trailing zeros (high degree)', () => {
      // [1, 2, 0, 0] should normalize to [1, 2] = 1 + 2x
      const poly = new GFPoly([1, 2, 0, 0]);
      assert.strictEqual(poly.degree, 1);
      assert.strictEqual(poly.coefficient(0), 1);
      assert.strictEqual(poly.coefficient(1), 2);
    });
  });

  describe('coefficient()', () => {
    it('should return coefficient at degree', () => {
      // [5, 4, 3, 2, 1] = 5 + 4x + 3x^2 + 2x^3 + 1x^4
      const poly = new GFPoly([5, 4, 3, 2, 1]);
      assert.strictEqual(poly.coefficient(0), 5); // constant term
      assert.strictEqual(poly.coefficient(4), 1); // x^4 coefficient
    });

    it('should return 0 for invalid degree', () => {
      const poly = new GFPoly([1, 2, 3]);
      assert.strictEqual(poly.coefficient(10), 0);
      assert.strictEqual(poly.coefficient(-1), 0);
    });
  });

  describe('add()', () => {
    it('should add polynomials', () => {
      // [1, 2] = 1 + 2x, [3, 4] = 3 + 4x
      const a = new GFPoly([1, 2]);
      const b = new GFPoly([3, 4]);
      const result = a.add(b);

      // result = (1^3) + (2^4)x
      assert.strictEqual(result.coefficient(0), gfAdd(1, 3));
      assert.strictEqual(result.coefficient(1), gfAdd(2, 4));
    });

    it('should handle different degrees', () => {
      const a = new GFPoly([1, 2, 3]); // degree 2
      const b = new GFPoly([4, 5]); // degree 1
      const result = a.add(b);

      assert.strictEqual(result.degree, 2);
    });
  });

  describe('multiply()', () => {
    it('should multiply polynomials', () => {
      // [0, 1] = x (0 + 1*x)
      const a = new GFPoly([0, 1]);
      const b = new GFPoly([0, 1]);
      const result = a.multiply(b); // x * x = x^2 = [0, 0, 1]

      assert.strictEqual(result.degree, 2);
      assert.strictEqual(result.coefficient(2), 1); // x^2 term
      assert.strictEqual(result.coefficient(1), 0);
      assert.strictEqual(result.coefficient(0), 0);
    });

    it('should handle constant multiplication', () => {
      const a = new GFPoly([2]); // constant 2
      const b = new GFPoly([1, 3]); // 1 + 3x
      const result = a.multiply(b); // 2 + 6x, but in GF(2^8)

      assert.strictEqual(result.degree, 1);
      assert.strictEqual(result.coefficient(0), gfMultiply(2, 1));
      assert.strictEqual(result.coefficient(1), gfMultiply(2, 3));
    });
  });

  describe('isZero()', () => {
    it('should detect zero polynomial', () => {
      const zero = new GFPoly([]);
      const nonZero = new GFPoly([1]);

      assert.strictEqual(zero.isZero(), true);
      assert.strictEqual(nonZero.isZero(), false);
    });
  });
});

describe('Reed-Solomon encoding', () => {
  describe('rsEncodeBytes()', () => {
    it('should add error correction bytes', () => {
      const data = new Uint8Array([1, 2, 3, 4, 5]);
      const numEC = 10;
      const result = rsEncodeBytes(data, numEC);

      assert.strictEqual(result.length, data.length + numEC);
      // Original data should be preserved
      for (let i = 0; i < data.length; i++) {
        assert.strictEqual(result[i], data[i]);
      }
    });

    it('should produce deterministic output', () => {
      const data = new Uint8Array([1, 2, 3, 4, 5]);
      const result1 = rsEncodeBytes(data, 10);
      const result2 = rsEncodeBytes(data, 10);

      assert.deepStrictEqual(result1, result2);
    });

    it('should handle different EC byte counts', () => {
      const data = new Uint8Array([0x40, 0x11, 0x22, 0x33]);

      const ec7 = rsEncodeBytes(data, 7);
      const ec10 = rsEncodeBytes(data, 10);

      assert.strictEqual(ec7.length, 4 + 7);
      assert.strictEqual(ec10.length, 4 + 10);
    });

    it('should produce non-zero EC bytes', () => {
      const data = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
      const result = rsEncodeBytes(data, 10);

      // At least some EC bytes should be non-zero
      const ecBytes = result.slice(data.length);
      const hasNonZero = ecBytes.some((b) => b !== 0);
      assert.ok(hasNonZero);
    });
  });
});
