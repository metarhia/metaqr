'use strict';

class Matrix {
  constructor(size, data) {
    if (typeof size !== 'number' || size < 1 || !Number.isInteger(size)) {
      throw new Error('Size must be a positive integer');
    }

    this._size = size;

    if (data !== undefined) {
      if (!(data instanceof Uint8Array) || data.length !== size * size) {
        throw new Error('Invalid data array');
      }
      this._data = new Uint8Array(data);
    } else {
      this._data = new Uint8Array(size * size);
    }
  }

  get size() {
    return this._size;
  }

  get(x, y) {
    if (!this.isValid(x, y)) {
      throw new Error(`Coordinates out of bounds: (${x}, ${y})`);
    }
    const index = y * this._size + x;
    return this._data[index] === 1 ? 1 : 0;
  }

  set(x, y, value) {
    if (!this.isValid(x, y)) {
      throw new Error(`Coordinates out of bounds: (${x}, ${y})`);
    }
    if (value !== 0 && value !== 1) {
      throw new Error('Value must be 0 or 1');
    }

    const index = y * this._size + x;
    if (this._data[index] === value) {
      return this;
    }

    const newData = new Uint8Array(this._data);
    newData[index] = value;
    return new Matrix(this._size, newData);
  }

  isValid(x, y) {
    return (
      typeof x === 'number' &&
      typeof y === 'number' &&
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      Number.isInteger(x) &&
      Number.isInteger(y) &&
      x >= 0 &&
      y >= 0 &&
      x < this._size &&
      y < this._size
    );
  }
}

module.exports = {
  Matrix,
};

