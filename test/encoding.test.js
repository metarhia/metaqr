'use strict';

/**
 * Core encoding tests using Node.js test runner
 */

const assert = require('node:assert');
const { describe, it } = require('node:test');
const { ECC_LEVEL } = require('../lib/constants/modes.js');
const { encodeText, encode } = require('../lib/QREncoder.js');

describe('encode()', () => {
  it('should encode simple text', () => {
    const result = encode('Hello');
    assert.ok(result);
    assert.strictEqual(typeof result.version, 'number');
    assert.ok(result.version >= 1 && result.version <= 40);
    assert.ok(result.size > 0);
  });

  it('should include quiet zone by default', () => {
    const withQuiet = encode('Test', { includeQuietZone: true });
    const withoutQuiet = encode('Test', { includeQuietZone: false });

    // Quiet zone adds 4 modules on each side (8 total)
    assert.strictEqual(withQuiet.size - withoutQuiet.size, 8);
  });

  it('should respect error correction level', () => {
    const resultL = encode('Test', { errorCorrection: 'L' });
    const resultH = encode('Test', { errorCorrection: 'H' });

    assert.strictEqual(resultL.eccLevel, ECC_LEVEL.L);
    assert.strictEqual(resultH.eccLevel, ECC_LEVEL.H);
  });

  it('should use specified version', () => {
    const result = encode('Test', { version: 5 });
    assert.strictEqual(result.version, 5);
  });

  it('should throw for empty content', () => {
    assert.throws(() => encode(''), /cannot be empty/i);
  });

  it('should throw for invalid version', () => {
    assert.throws(() => encode('Test', { version: 0 }), /invalid version/i);
    assert.throws(() => encode('Test', { version: 41 }), /invalid version/i);
  });

  it('should throw for content too large', () => {
    const largeContent = 'x'.repeat(3000);
    assert.throws(
      () => encode(largeContent, { errorCorrection: 'H' }),
      /too large/i,
    );
  });
});

describe('QREncodeResult', () => {
  it('should have correct properties', () => {
    const result = encode('Test');

    assert.ok('matrix' in result);
    assert.ok('version' in result);
    assert.ok('eccLevel' in result);
    assert.ok('mask' in result);
    assert.ok('content' in result);
    assert.ok('size' in result);
  });

  it('should return valid bitmap', () => {
    const result = encode('Test');
    const bitmap = result.getBitmap();

    assert.ok(Array.isArray(bitmap));
    assert.strictEqual(bitmap.length, result.size);
    assert.strictEqual(bitmap[0].length, result.size);

    // All values should be boolean
    for (const row of bitmap) {
      for (const cell of row) {
        assert.strictEqual(typeof cell, 'boolean');
      }
    }
  });

  it('should generate string representation', () => {
    const result = encode('A');
    const str = result.toString();

    assert.ok(str.length > 0);
    assert.ok(str.includes('\n'));
  });

  it('should generate compact string representation', () => {
    const result = encode('A');
    const str = result.toCompactString();

    assert.ok(str.length > 0);
    assert.ok(str.includes('\n'));
    // Compact string should be roughly half the height
  });
});

describe('Mode optimization', () => {
  it('should use smaller version for numeric content', () => {
    // Same length, but numeric should be more efficient
    const numeric = encode('1234567890123456');
    const alpha = encode('ABCDEFGHIJKLMNOP');
    const byte = encode('abcdefghijklmnop');

    // Numeric should be smallest or equal
    assert.ok(numeric.version <= alpha.version);
    assert.ok(alpha.version <= byte.version);
  });

  it('should handle uppercase URLs efficiently', () => {
    const upper = encode('HTTPS://EXAMPLE.COM');
    const lower = encode('https://example.com');

    // Uppercase can use alphanumeric mode, so smaller version
    assert.ok(upper.version <= lower.version);
  });

  it('should encode phone numbers efficiently', () => {
    // Dashes are valid alphanumeric characters
    const phone = encode('123-456-7890');
    assert.ok(phone.version <= 2);
  });

  it('should handle mixed content', () => {
    const result = encode('ABC123xyz');
    assert.ok(result);
    assert.ok(result.version >= 1);
  });
});

describe('encodeText()', () => {
  it('should be a convenience wrapper', () => {
    const result = encodeText('Hello', 'M');
    assert.ok(result);
    assert.strictEqual(result.eccLevel, ECC_LEVEL.M);
  });

  it('should default to M error correction', () => {
    const result = encodeText('Hello');
    assert.strictEqual(result.eccLevel, ECC_LEVEL.M);
  });
});

describe('Version selection', () => {
  it('should auto-select minimum version', () => {
    const small = encode('A');
    const large = encode('A'.repeat(100));

    assert.ok(small.version < large.version);
  });

  it('should handle version 1 content', () => {
    const result = encode('QR');
    assert.strictEqual(result.version, 1);
  });

  it('should scale up for larger content', () => {
    // Version 1-M can hold 14 alphanumeric chars
    const v1 = encode('ABCDEFGHIJKLMN', { errorCorrection: 'M' });
    assert.strictEqual(v1.version, 1);

    // More content should require higher version
    const v2 = encode('ABCDEFGHIJKLMNOPQRSTUVWXYZ', { errorCorrection: 'M' });
    assert.ok(v2.version > 1);
  });
});

describe('Matrix integrity', () => {
  it('should have no empty modules', () => {
    const result = encode('Test');
    const empty = result.matrix.countEmpty();
    assert.strictEqual(empty, 0);
  });

  it('should have consistent size', () => {
    for (let v = 1; v <= 10; v++) {
      const result = encode('Test', { version: v });
      const expectedSymbolSize = 17 + v * 4;
      const expectedSize = expectedSymbolSize + 8; // +8 for quiet zone
      assert.strictEqual(result.size, expectedSize);
    }
  });
});
