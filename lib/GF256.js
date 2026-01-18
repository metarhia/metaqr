'use strict';

/**
 * GF256 - Galois Field GF(2^8) arithmetic for Reed-Solomon encoding.
 *
 * Operations are performed modulo the irreducible polynomial:
 * x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

// Initialize Galois field tables (GF(2^8) with polynomial 0x11D)
let x = 1;
for (let i = 0; i < 255; i++) {
  GF_EXP[i] = x;
  GF_LOG[x] = i;

  x <<= 1;
  if (x & 0x100) {
    // If the 9th bit is set (overflow beyond 255)
    x ^= 0x11d;
  }
}

// Duplicate the EXP table to simplify multiplication (to avoid doing % 255)
for (let i = 255; i < 512; i++) {
  GF_EXP[i] = GF_EXP[i - 255];
}
/**
 * Add two elements in GF(2^8).
 * In GF(2), addition is XOR.
 */
function gfAdd(a, b) {
  return a ^ b;
}

/**
 * Subtract two elements in GF(2^8).
 * In GF(2), subtraction is the same as addition (XOR).
 */
function gfSub(a, b) {
  return a ^ b;
}

/**
 * Multiply two elements in GF(2^8).
 * Uses log/antilog tables for efficiency.
 */
function gfMultiply(a, b) {
  if (a === 0 || b === 0) {
    return 0;
  }
  return GF_EXP[(GF_LOG[a] + GF_LOG[b]) % 255];
}

/**
 * Get the multiplicative inverse of an element in GF(2^8).
 * a * a^-1 = 1
 */
function gfInverse(a) {
  if (a === 0) {
    throw new Error('No multiplicative inverse of 0');
  }
  return GF_EXP[255 - GF_LOG[a]];
}

/**
 * Divide two elements in GF(2^8).
 */
function gfDivide(a, b) {
  if (b === 0) {
    throw new Error('Division by zero');
  }
  if (a === 0) {
    return 0;
  }
  return gfMultiply(a, gfInverse(b));
}

/**
 * Get α^n (exponential) in GF(2^8).
 */
function gfExp(n) {
  return GF_EXP[n % 255];
}

/**
 * Get log_α(x) in GF(2^8).
 */
function gfLog(x) {
  if (x === 0) {
    throw new Error('Log of 0 is undefined');
  }
  return GF_LOG[x];
}

/**
 * GFPoly - Polynomial over GF(2^8).
 * Coefficients are stored with term[i] being the coefficient of x^i.
 */
class GFPoly {
  /**
   * Create a polynomial from coefficients.
   * @param {number[]} coefficients - Array where index i is coefficient of x^i
   */
  constructor(coefficients = []) {
    this.terms = coefficients.slice();
    this._normalize();
  }

  /**
   * Remove leading zero coefficients.
   */
  _normalize() {
    while (this.terms.length > 0 && this.terms[this.terms.length - 1] === 0) {
      this.terms.pop();
    }
  }

  /**
   * Get the degree of the polynomial.
   */
  get degree() {
    return Math.max(0, this.terms.length - 1);
  }

  /**
   * Get number of terms (length of coefficient array).
   */
  get numTerms() {
    return this.terms.length;
  }

  /**
   * Check if polynomial is zero.
   */
  isZero() {
    return this.terms.length === 0;
  }

  /**
   * Get coefficient at degree i.
   */
  coefficient(i) {
    if (i < 0 || i >= this.terms.length) {
      return 0;
    }
    return this.terms[i];
  }

  /**
   * Create a monomial: coefficient * x^degree
   */
  static monomial(coefficient, degree) {
    if (coefficient === 0) {
      return new GFPoly();
    }
    const terms = new Array(degree + 1).fill(0);
    terms[degree] = coefficient;
    return new GFPoly(terms);
  }

  /**
   * Create polynomial from data bytes.
   * Each byte becomes a coefficient, with last byte at x^0.
   */
  static fromBytes(bytes) {
    const terms = new Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      terms[bytes.length - 1 - i] = bytes[i];
    }
    return new GFPoly(terms);
  }

  /**
   * Add two polynomials.
   */
  add(other) {
    const maxLen = Math.max(this.terms.length, other.terms.length);
    const result = new Array(maxLen);

    for (let i = 0; i < maxLen; i++) {
      const a = i < this.terms.length ? this.terms[i] : 0;
      const b = i < other.terms.length ? other.terms[i] : 0;
      result[i] = gfAdd(a, b);
    }

    return new GFPoly(result);
  }

  /**
   * Multiply two polynomials.
   */
  multiply(other) {
    if (this.isZero() || other.isZero()) {
      return new GFPoly();
    }

    const result = new Array(this.terms.length + other.terms.length).fill(0);

    for (let i = 0; i < this.terms.length; i++) {
      for (let j = 0; j < other.terms.length; j++) {
        if (this.terms[i] !== 0 && other.terms[j] !== 0) {
          result[i + j] = gfAdd(
            result[i + j],
            gfMultiply(this.terms[i], other.terms[j]),
          );
        }
      }
    }

    return new GFPoly(result);
  }

  /**
   * Multiply by a monomial (coefficient * x^degree).
   */
  multiplyByMonomial(coefficient, degree) {
    if (coefficient === 0) {
      return new GFPoly();
    }

    const result = new Array(this.terms.length + degree).fill(0);
    for (let i = 0; i < this.terms.length; i++) {
      result[i + degree] = gfMultiply(this.terms[i], coefficient);
    }

    return new GFPoly(result);
  }

  /**
   * Get the remainder of this polynomial divided by divisor.
   */
  remainder(divisor) {
    if (divisor.isZero()) {
      throw new Error('Division by zero polynomial');
    }

    let remainder = new GFPoly(this.terms);

    while (remainder.numTerms >= divisor.numTerms && !remainder.isZero()) {
      const degree = remainder.numTerms - divisor.numTerms;
      const coefficient = gfDivide(
        remainder.terms[remainder.numTerms - 1],
        divisor.terms[divisor.numTerms - 1],
      );

      const term = divisor.multiplyByMonomial(coefficient, degree);
      remainder = remainder.add(term);
    }

    return remainder;
  }

  /**
   * Convert polynomial coefficients to bytes array.
   * Returns exactly numBytes, padding with zeros if needed.
   */
  toBytes(numBytes) {
    const result = new Uint8Array(numBytes);
    const start = numBytes - this.terms.length;

    for (let i = this.terms.length - 1; i >= 0; i--) {
      const idx = start + (this.terms.length - 1 - i);
      if (idx >= 0 && idx < numBytes) {
        result[idx] = this.terms[i];
      }
    }

    return result;
  }

  /**
   * String representation for debugging.
   */
  toString() {
    if (this.isZero()) return '0';

    const parts = [];
    for (let i = this.terms.length - 1; i >= 0; i--) {
      if (this.terms[i] !== 0) {
        parts.push(`${this.terms[i]}x^${i}`);
      }
    }
    return parts.join(' + ') || '0';
  }
}

module.exports = { GFPoly, gfExp, gfAdd, gfSub, gfMultiply, gfDivide, gfLog };
