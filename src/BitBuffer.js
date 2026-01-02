/**
 * BitBuffer - Append-only bit array for QR code data encoding.
 * Based on Go implementation: bitset/bitset.go
 */
export class BitBuffer {
  constructor() {
    this._bits = [];
    this._length = 0;
  }

  /**
   * Get the number of bits stored.
   */
  get length() {
    return this._length;
  }

  /**
   * Get bit value at index.
   */
  at(index) {
    if (index < 0 || index >= this._length) {
      throw new RangeError(`Index ${index} out of range [0, ${this._length})`);
    }
    const byteIndex = Math.floor(index / 8);
    const bitIndex = 7 - (index % 8);
    return (this._bits[byteIndex] & (1 << bitIndex)) !== 0;
  }

  /**
   * Append a single bit.
   */
  appendBit(value) {
    const byteIndex = Math.floor(this._length / 8);
    const bitIndex = 7 - (this._length % 8);

    if (byteIndex >= this._bits.length) {
      this._bits.push(0);
    }

    if (value) {
      this._bits[byteIndex] |= 1 << bitIndex;
    }

    this._length++;
  }

  /**
   * Append multiple bits from a boolean array.
   */
  appendBits(bits) {
    for (const bit of bits) {
      this.appendBit(bit);
    }
  }

  /**
   * Append n bits of the same value.
   */
  appendNumBits(count, value) {
    for (let i = 0; i < count; i++) {
      this.appendBit(value);
    }
  }

  /**
   * Append the numBits least significant bits from a byte value.
   */
  appendByte(value, numBits = 8) {
    if (numBits < 0 || numBits > 8) {
      throw new RangeError(`numBits ${numBits} out of range [0, 8]`);
    }
    for (let i = numBits - 1; i >= 0; i--) {
      this.appendBit((value & (1 << i)) !== 0);
    }
  }

  /**
   * Append the numBits least significant bits from a number.
   */
  appendNumber(value, numBits) {
    if (numBits < 0 || numBits > 32) {
      throw new RangeError(`numBits ${numBits} out of range [0, 32]`);
    }
    for (let i = numBits - 1; i >= 0; i--) {
      this.appendBit((value & (1 << i)) !== 0);
    }
  }

  /**
   * Append all bytes from a Uint8Array.
   */
  appendBytes(bytes) {
    for (const byte of bytes) {
      this.appendByte(byte, 8);
    }
  }

  /**
   * Append bits from another BitBuffer.
   */
  append(other) {
    for (let i = 0; i < other.length; i++) {
      this.appendBit(other.at(i));
    }
  }

  /**
   * Get a substring of bits as a new BitBuffer.
   */
  substr(start, end) {
    if (start < 0 || end > this._length || start > end) {
      throw new RangeError(
        `Invalid range [${start}, ${end}) for length ${this._length}`
      );
    }

    const result = new BitBuffer();
    for (let i = start; i < end; i++) {
      result.appendBit(this.at(i));
    }
    return result;
  }

  /**
   * Get byte value starting at index (up to 8 bits).
   */
  byteAt(index) {
    if (index < 0 || index >= this._length) {
      throw new RangeError(`Index ${index} out of range`);
    }

    let result = 0;
    for (let i = index; i < index + 8 && i < this._length; i++) {
      result <<= 1;
      if (this.at(i)) {
        result |= 1;
      }
    }
    return result;
  }

  /**
   * Get all bits as a boolean array.
   */
  toBoolArray() {
    const result = [];
    for (let i = 0; i < this._length; i++) {
      result.push(this.at(i));
    }
    return result;
  }

  /**
   * Get data as Uint8Array (complete bytes only).
   */
  toBytes() {
    const numBytes = Math.floor(this._length / 8);
    const result = new Uint8Array(numBytes);
    for (let i = 0; i < numBytes; i++) {
      result[i] = this._bits[i];
    }
    return result;
  }

  /**
   * Get data as Uint8Array including partial last byte.
   */
  toAllBytes() {
    return new Uint8Array(this._bits);
  }

  /**
   * Create a clone of this BitBuffer.
   */
  clone() {
    const result = new BitBuffer();
    result._bits = this._bits.slice();
    result._length = this._length;
    return result;
  }

  /**
   * Create a BitBuffer from a binary string (e.g., "1010 0101").
   * Spaces are ignored.
   */
  static fromBinaryString(str) {
    const result = new BitBuffer();
    for (const char of str) {
      if (char === "1") {
        result.appendBit(true);
      } else if (char === "0") {
        result.appendBit(false);
      } else if (char !== " ") {
        throw new Error(`Invalid character '${char}' in binary string`);
      }
    }
    return result;
  }

  /**
   * Create a BitBuffer from a byte array.
   */
  static fromBytes(bytes) {
    const result = new BitBuffer();
    result.appendBytes(bytes);
    return result;
  }

  /**
   * String representation for debugging.
   */
  toString() {
    let str = "";
    for (let i = 0; i < this._length; i++) {
      if (i > 0 && i % 8 === 0) str += " ";
      str += this.at(i) ? "1" : "0";
    }
    return `BitBuffer(${this._length}): ${str}`;
  }
}
