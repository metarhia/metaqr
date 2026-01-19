'use strict';

const { Matrix } = require('../primitives/matrix.js');
const { Spec } = require('../spec.js');
const { placePatternsWithoutFormatInfo, placeFormatInfo } = require('./pattern.placer.js');
const { zigzagPlacement } = require('./data.placer.js');
const { selectBestMask } = require('./mask.applier.js');

class MatrixBuilder {
  static build(version, eccLevel, dataCodewords, eccCodewords) {
    if (version < 1 || version > 40) {
      throw new Error(`Invalid version: ${version}`);
    }
    if (!['L', 'M', 'Q', 'H'].includes(eccLevel)) {
      throw new Error(`Invalid ECC level: ${eccLevel}`);
    }
    if (
      !dataCodewords ||
      (!Array.isArray(dataCodewords) && !(dataCodewords instanceof Uint8Array))
    ) {
      throw new Error('dataCodewords must be an array or Uint8Array');
    }
    if (dataCodewords.length === 0) {
      throw new Error('dataCodewords must not be empty');
    }
    if (
      !eccCodewords ||
      (!Array.isArray(eccCodewords) && !(eccCodewords instanceof Uint8Array))
    ) {
      throw new Error('eccCodewords must be an array or Uint8Array');
    }
    if (eccCodewords.length === 0) {
      throw new Error('eccCodewords must not be empty');
    }

    const size = Spec.getMatrixSize(version);
    let matrix = new Matrix(size);

    const allCodewords = [...dataCodewords, ...eccCodewords];

    matrix = placePatternsWithoutFormatInfo(matrix, version);

    matrix = zigzagPlacement(matrix, allCodewords, version);

    const { matrix: maskedMatrix, maskPattern } = selectBestMask(
      matrix,
      version,
    );

    const finalMatrix = placeFormatInfo(maskedMatrix, eccLevel, maskPattern);

    return {
      matrix: finalMatrix,
      maskPattern,
    };
  }
}

module.exports = {
  MatrixBuilder,
};

