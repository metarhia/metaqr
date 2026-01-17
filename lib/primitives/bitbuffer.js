'use strict';

class BitBuffer {
  constructor() {
    this.bytes = [];
    this._bitLength = 0;
  }

  get bitLength() {
    return this._bitLength;
  }

  pushBit(bit) {
    if (bit !== 0 && bit !== 1) {
      throw new Error('Bit must be 0 or 1');
    }

    const byteIndex = Math.floor(this._bitLength / 8);
    const bitIndex = this._bitLength % 8;

    if (byteIndex >= this.bytes.length) {
      this.bytes.push(0);
    }

    if (bit === 1) {
      this.bytes[byteIndex] |= 1 << (7 - bitIndex);
    }

    this._bitLength++;
  }

  push(value, bitCount) {
    if (bitCount < 0 || bitCount > 32) {
      throw new Error('Bit count must be between 0 and 32');
    }

    for (let i = bitCount - 1; i >= 0; i--) {
      const bit = (value >> i) & 1;
      this.pushBit(bit);
    }
  }

  toUint8Array() {
    return new Uint8Array(this.bytes);
  }
}

module.exports = {
  BitBuffer,
};
