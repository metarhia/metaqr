'use strict';

const { test } = require('metatests');
const { BitBuffer } = require('../lib/primitives/bitbuffer.js');

test('BitBuffer: constructor creates empty buffer', (test) => {
  const buffer = new BitBuffer();
  test.strictSame(buffer.bitLength, 0);
  test.strictSame(buffer.bytes.length, 0);
  test.end();
});

test('BitBuffer: pushBit adds bit 0', (test) => {
  const buffer = new BitBuffer();
  buffer.pushBit(0);
  test.strictSame(buffer.bitLength, 1);
  test.strictSame(buffer.bytes.length, 1);
  test.strictSame(buffer.bytes[0], 0);
  test.end();
});

test('BitBuffer: pushBit adds bit 1', (test) => {
  const buffer = new BitBuffer();
  buffer.pushBit(1);
  test.strictSame(buffer.bitLength, 1);
  test.strictSame(buffer.bytes.length, 1);
  test.strictSame(buffer.bytes[0], 0b10000000);
  test.end();
});

test('BitBuffer: pushBit adds multiple bits', (test) => {
  const buffer = new BitBuffer();
  buffer.pushBit(1);
  buffer.pushBit(0);
  buffer.pushBit(1);
  buffer.pushBit(1);
  test.strictSame(buffer.bitLength, 4);
  test.strictSame(buffer.bytes.length, 1);
  test.strictSame(buffer.bytes[0], 0b10110000);
  test.end();
});

test('BitBuffer: pushBit throws error for invalid bit value', (test) => {
  const buffer = new BitBuffer();
  test.throws(() => buffer.pushBit(2), new Error('Bit must be 0 or 1'));
  test.throws(() => buffer.pushBit(-1), new Error('Bit must be 0 or 1'));
  test.throws(() => buffer.pushBit('1'), new Error('Bit must be 0 or 1'));
  test.end();
});

test('BitBuffer: pushBit correctly places bits across bytes', (test) => {
  const buffer = new BitBuffer();
  for (let i = 0; i < 8; i++) {
    buffer.pushBit(1);
  }
  test.strictSame(buffer.bitLength, 8);
  test.strictSame(buffer.bytes.length, 1);
  test.strictSame(buffer.bytes[0], 0b11111111);
  
  buffer.pushBit(1);
  test.strictSame(buffer.bitLength, 9);
  test.strictSame(buffer.bytes.length, 2);
  test.strictSame(buffer.bytes[0], 0b11111111);
  test.strictSame(buffer.bytes[1], 0b10000000);
  test.end();
});

test('BitBuffer: push adds value with 1 bit', (test) => {
  const buffer = new BitBuffer();
  buffer.push(1, 1);
  test.strictSame(buffer.bitLength, 1);
  test.strictSame(buffer.bytes[0], 0b10000000);
  test.end();
});

test('BitBuffer: push adds value with 4 bits', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0b1010, 4);
  test.strictSame(buffer.bitLength, 4);
  test.strictSame(buffer.bytes[0], 0b10100000);
  test.end();
});

test('BitBuffer: push adds value with 8 bits', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0b10101010, 8);
  test.strictSame(buffer.bitLength, 8);
  test.strictSame(buffer.bytes[0], 0b10101010);
  test.end();
});

test('BitBuffer: push adds value with 16 bits', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0b1010101010101010, 16);
  test.strictSame(buffer.bitLength, 16);
  test.strictSame(buffer.bytes.length, 2);
  test.strictSame(buffer.bytes[0], 0b10101010);
  test.strictSame(buffer.bytes[1], 0b10101010);
  test.end();
});

test('BitBuffer: push adds value with 32 bits', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0x12345678, 32);
  test.strictSame(buffer.bitLength, 32);
  test.strictSame(buffer.bytes.length, 4);
  test.strictSame(buffer.bytes[0], 0x12);
  test.strictSame(buffer.bytes[1], 0x34);
  test.strictSame(buffer.bytes[2], 0x56);
  test.strictSame(buffer.bytes[3], 0x78);
  test.end();
});

test('BitBuffer: push throws error for negative bit count', (test) => {
  const buffer = new BitBuffer();
  test.throws(() => buffer.push(1, -1), new Error('Bit count must be between 0 and 32'));
  test.end();
});

test('BitBuffer: push throws error for bit count > 32', (test) => {
  const buffer = new BitBuffer();
  test.throws(() => buffer.push(1, 33), new Error('Bit count must be between 0 and 32'));
  test.end();
});

test('BitBuffer: push with 0 bits', (test) => {
  const buffer = new BitBuffer();
  buffer.push(5, 0);
  test.strictSame(buffer.bitLength, 0);
  test.strictSame(buffer.bytes.length, 0);
  test.end();
});

test('BitBuffer: push correctly orders bits (MSB first)', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0b1010, 4);
  const result = buffer.bytes[0];
  test.strictSame(result, 0b10100000);
  test.end();
});

test('BitBuffer: bitLength updates after pushBit', (test) => {
  const buffer = new BitBuffer();
  test.strictSame(buffer.bitLength, 0);
  buffer.pushBit(1);
  test.strictSame(buffer.bitLength, 1);
  buffer.pushBit(0);
  test.strictSame(buffer.bitLength, 2);
  buffer.pushBit(1);
  test.strictSame(buffer.bitLength, 3);
  test.end();
});

test('BitBuffer: bitLength updates after push', (test) => {
  const buffer = new BitBuffer();
  test.strictSame(buffer.bitLength, 0);
  buffer.push(5, 4);
  test.strictSame(buffer.bitLength, 4);
  buffer.push(10, 8);
  test.strictSame(buffer.bitLength, 12);
  test.end();
});

test('BitBuffer: bitLength is correct with combined operations', (test) => {
  const buffer = new BitBuffer();
  buffer.pushBit(1);
  buffer.push(5, 4);
  buffer.pushBit(0);
  buffer.push(255, 8);
  test.strictSame(buffer.bitLength, 14);
  test.end();
});

test('BitBuffer: toUint8Array returns empty array for empty buffer', (test) => {
  const buffer = new BitBuffer();
  const result = buffer.toUint8Array();
  test.strictSame(result.length, 0);
  test.ok(result instanceof Uint8Array);
  test.end();
});

test('BitBuffer: toUint8Array returns correct array for single byte', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0b10101010, 8);
  const result = buffer.toUint8Array();
  test.strictSame(result.length, 1);
  test.strictSame(result[0], 0b10101010);
  test.ok(result instanceof Uint8Array);
  test.end();
});

test('BitBuffer: toUint8Array returns correct array for multiple bytes', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0x12, 8);
  buffer.push(0x34, 8);
  buffer.push(0x56, 8);
  const result = buffer.toUint8Array();
  test.strictSame(result.length, 3);
  test.strictSame(result[0], 0x12);
  test.strictSame(result[1], 0x34);
  test.strictSame(result[2], 0x56);
  test.ok(result instanceof Uint8Array);
  test.end();
});

test('BitBuffer: toUint8Array returns correct data', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0xABCD, 16);
  const result = buffer.toUint8Array();
  test.strictSame(result[0], 0xAB);
  test.strictSame(result[1], 0xCD);
  test.end();
});

test('BitBuffer: integration - pushBit and push combination', (test) => {
  const buffer = new BitBuffer();
  buffer.pushBit(1);
  buffer.push(0b1010, 4);
  buffer.pushBit(0);
  buffer.pushBit(1);
  test.strictSame(buffer.bitLength, 7);
  test.strictSame(buffer.bytes.length, 1);
  test.strictSame(buffer.bytes[0], 0b11010010);
  test.end();
});

test('BitBuffer: integration - sequential operations', (test) => {
  const buffer = new BitBuffer();
  buffer.push(0b0100, 4);
  buffer.push(5, 8);
  buffer.pushBit(1);
  buffer.pushBit(0);
  buffer.push(0xFF, 8);
  
  test.strictSame(buffer.bitLength, 22);
  test.strictSame(buffer.bytes.length, 3);
  
  const result = buffer.toUint8Array();
  test.strictSame(result.length, 3);
  test.strictSame(result[0], 0b01000000);
  test.strictSame(result[1], 0b01011011);
  test.strictSame(result[2], 0b11111100);
  test.end();
});

test('BitBuffer: integration - full byte boundary crossing', (test) => {
  const buffer = new BitBuffer();
  for (let i = 0; i < 7; i++) {
    buffer.pushBit(1);
  }
  buffer.push(0b1010, 4);
  test.strictSame(buffer.bitLength, 11);
  test.strictSame(buffer.bytes.length, 2);
  test.strictSame(buffer.bytes[0], 0b11111111);
  test.strictSame(buffer.bytes[1], 0b01000000);
  test.end();
});

