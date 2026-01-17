'use strict';

const EXP_TABLE = new Uint8Array(256);
const LOG_TABLE = new Uint8Array(256);

for (let i = 0; i < 256; i++) {
  let value = i === 0 ? 1 : EXP_TABLE[i - 1] * 2;
  if (value >= 256) {
    value ^= 0x11d;
  }
  EXP_TABLE[i] = value;
  LOG_TABLE[value] = i;
}

class GF256 {
  static add(a, b) {
    return a ^ b;
  }

  static multiply(a, b) {
    if (a === 0 || b === 0) {
      return 0;
    }
    return EXP_TABLE[(LOG_TABLE[a] + LOG_TABLE[b]) % 255];
  }

  static divide(a, b) {
    if (b === 0) {
      throw new Error('Division by zero');
    }
    if (a === 0) {
      return 0;
    }
    let logResult = LOG_TABLE[a] - LOG_TABLE[b];
    if (logResult < 0) {
      logResult += 255;
    }
    return EXP_TABLE[logResult];
  }

  static exp(n) {
    return EXP_TABLE[n % 255];
  }

  static log(n) {
    if (n === 0) {
      throw new Error('Log of zero');
    }
    return LOG_TABLE[n];
  }
}

class ReedSolomon {
  static generatePolynomial(degree) {
    if (degree < 1) {
      throw new Error('Degree must be at least 1');
    }

    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const factor = [GF256.exp(i), 1];
      poly = this.multiplyPolynomials(poly, factor);
    }
    return poly;
  }

  static multiplyPolynomials(a, b) {
    const result = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        result[i + j] = GF256.add(result[i + j], GF256.multiply(a[i], b[j]));
      }
    }
    return result;
  }

  static encode(data, eccCount) {
    if (eccCount < 1) {
      throw new Error('ECC count must be at least 1');
    }

    const generator = this.generatePolynomial(eccCount);
    const message = Array.from(data);
    const remainder = new Array(eccCount).fill(0);

    for (let i = 0; i < message.length; i++) {
      const factor = GF256.add(message[i], remainder[0]);
      if (factor !== 0) {
        for (let j = 0; j < eccCount - 1; j++) {
          remainder[j] = GF256.add(remainder[j + 1], GF256.multiply(generator[j + 1], factor));
        }
        remainder[eccCount - 1] = GF256.multiply(generator[eccCount], factor);
      } else {
        for (let j = 0; j < eccCount - 1; j++) {
          remainder[j] = remainder[j + 1];
        }
        remainder[eccCount - 1] = 0;
      }
    }

    return new Uint8Array(remainder);
  }
}

module.exports = {
  GF256,
  ReedSolomon,
};

