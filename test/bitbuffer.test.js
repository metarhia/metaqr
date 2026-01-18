'use strict';

/**
 * BitBuffer tests using Node.js test runner
 */

const assert = require('node:assert');
const { describe, it } = require('node:test');
const { BitBuffer } = require('../lib/BitBuffer.js');

describe('BitBuffer', () => {
  describe('constructor', () => {
    it('should create empty buffer', () => {
      const buf = new BitBuffer();
      assert.strictEqual(buf.length, 0);
    });
  });

  describe('appendBit()', () => {
    it('should append single bits', () => {
      const buf = new BitBuffer();
      buf.appendBit(true);
      buf.appendBit(false);
      buf.appendBit(true);

      assert.strictEqual(buf.length, 3);
      assert.strictEqual(buf.at(0), true);
      assert.strictEqual(buf.at(1), false);
      assert.strictEqual(buf.at(2), true);
    });
  });

  describe('appendByte()', () => {
    it('should append full byte', () => {
      const buf = new BitBuffer();
      buf.appendByte(0b10110011, 8);

      assert.strictEqual(buf.length, 8);
      assert.strictEqual(buf.at(0), true); // MSB
      assert.strictEqual(buf.at(1), false);
      assert.strictEqual(buf.at(2), true);
      assert.strictEqual(buf.at(3), true);
      assert.strictEqual(buf.at(4), false);
      assert.strictEqual(buf.at(5), false);
      assert.strictEqual(buf.at(6), true);
      assert.strictEqual(buf.at(7), true); // LSB
    });

    it('should append partial byte', () => {
      const buf = new BitBuffer();
      buf.appendByte(0b101, 3);

      assert.strictEqual(buf.length, 3);
      assert.strictEqual(buf.at(0), true);
      assert.strictEqual(buf.at(1), false);
      assert.strictEqual(buf.at(2), true);
    });
  });

  describe('appendNumber()', () => {
    it('should append number with specified bits', () => {
      const buf = new BitBuffer();
      buf.appendNumber(5, 4); // 0101 in 4 bits

      assert.strictEqual(buf.length, 4);
      assert.strictEqual(buf.at(0), false);
      assert.strictEqual(buf.at(1), true);
      assert.strictEqual(buf.at(2), false);
      assert.strictEqual(buf.at(3), true);
    });

    it('should handle large numbers', () => {
      const buf = new BitBuffer();
      buf.appendNumber(1000, 10);

      assert.strictEqual(buf.length, 10);
    });
  });

  describe('appendNumBits()', () => {
    it('should append multiple same bits', () => {
      const buf = new BitBuffer();
      buf.appendNumBits(5, true);

      assert.strictEqual(buf.length, 5);
      for (let i = 0; i < 5; i++) {
        assert.strictEqual(buf.at(i), true);
      }
    });

    it('should append zeros', () => {
      const buf = new BitBuffer();
      buf.appendNumBits(3, false);

      assert.strictEqual(buf.length, 3);
      for (let i = 0; i < 3; i++) {
        assert.strictEqual(buf.at(i), false);
      }
    });
  });

  describe('appendBytes()', () => {
    it('should append Uint8Array', () => {
      const buf = new BitBuffer();
      buf.appendBytes(new Uint8Array([0xff, 0x00]));

      assert.strictEqual(buf.length, 16);
      // First byte all 1s
      for (let i = 0; i < 8; i++) {
        assert.strictEqual(buf.at(i), true);
      }
      // Second byte all 0s
      for (let i = 8; i < 16; i++) {
        assert.strictEqual(buf.at(i), false);
      }
    });
  });

  describe('byteAt()', () => {
    it('should read byte at bit offset', () => {
      const buf = new BitBuffer();
      buf.appendByte(0xab, 8);
      buf.appendByte(0xcd, 8);

      assert.strictEqual(buf.byteAt(0), 0xab);
      assert.strictEqual(buf.byteAt(8), 0xcd);
    });
  });

  describe('toBytes()', () => {
    it('should convert to Uint8Array', () => {
      const buf = new BitBuffer();
      buf.appendByte(0x12, 8);
      buf.appendByte(0x34, 8);

      const bytes = buf.toBytes();
      assert.ok(bytes instanceof Uint8Array);
      assert.strictEqual(bytes.length, 2);
      assert.strictEqual(bytes[0], 0x12);
      assert.strictEqual(bytes[1], 0x34);
    });

    it('should only return complete bytes', () => {
      const buf = new BitBuffer();
      buf.appendByte(0xff, 8);
      buf.appendByte(0b1010, 4); // Only 4 bits - incomplete byte

      const bytes = buf.toBytes();
      assert.strictEqual(bytes.length, 1); // Only complete bytes
      assert.strictEqual(bytes[0], 0xff);
    });

    it('should use toAllBytes for partial bytes', () => {
      const buf = new BitBuffer();
      buf.appendByte(0b1010, 4); // Only 4 bits

      const bytes = buf.toAllBytes();
      assert.strictEqual(bytes.length, 1);
      assert.strictEqual(bytes[0], 0b10100000); // Padded with zeros
    });
  });

  describe('clone()', () => {
    it('should create independent copy', () => {
      const buf = new BitBuffer();
      buf.appendByte(0xff, 8);

      const clone = buf.clone();
      assert.strictEqual(clone.length, buf.length);
      assert.strictEqual(clone.at(0), buf.at(0));

      // Modify original
      buf.appendBit(true);
      assert.notStrictEqual(clone.length, buf.length);
    });
  });

  describe('at() bounds', () => {
    it('should throw RangeError for out of bounds', () => {
      const buf = new BitBuffer();
      buf.appendBit(true);

      assert.throws(() => buf.at(-1), RangeError);
      assert.throws(() => buf.at(100), RangeError);
    });
  });
});
