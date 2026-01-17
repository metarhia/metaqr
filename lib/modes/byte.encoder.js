'use strict';

const { BitBuffer } = require('../primitives/bitbuffer.js');

class ByteEncoder {
  static encode(text, version) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    const byteLength = bytes.length;

    const buffer = new BitBuffer();

    buffer.push(0b0100, 4);

    const lengthBits = version < 10 ? 8 : 16;
    buffer.push(byteLength, lengthBits);

    for (let i = 0; i < bytes.length; i++) {
      buffer.push(bytes[i], 8);
    }

    return buffer;
  }
}

module.exports = {
  ByteEncoder,
};
