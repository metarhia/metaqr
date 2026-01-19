'use strict';

const { Spec } = require('./spec.js');
const { getMode } = require('./modes/mode.js');
const { ByteEncoder } = require('./modes/byte.encoder.js');
const { ReedSolomon } = require('./primitives/gf256.js');
const { MatrixBuilder } = require('./matrix/builder.js');

class Encoder {
  static encode(text, eccLevel, version) {
    const mode = getMode(text);
    let selectedVersion = version;

    if (!selectedVersion) {
      const encoder = new TextEncoder();
      const bytes = encoder.encode(text);
      selectedVersion = this.selectVersion(bytes.length, eccLevel, mode);
    }

    if (selectedVersion < 1 || selectedVersion > 40) {
      throw new Error(`Version ${selectedVersion} not supported`);
    }

    let buffer;
    if (mode === 'Byte') {
      buffer = ByteEncoder.encode(text, selectedVersion);
    } else {
      throw new Error(`Mode ${mode} not yet implemented`);
    }

    const versionInfo = Spec.getVersion(selectedVersion);
    if (!versionInfo || !versionInfo.ecc) {
      throw new Error(`Version ${selectedVersion} not supported`);
    }

    const blockInfo = versionInfo.ecc[eccLevel];
    if (!blockInfo) {
      throw new Error(`Invalid ECC level: ${eccLevel}`);
    }

    const totalDataCodewords = blockInfo.dataCodewords * blockInfo.blocks;
    const totalDataBits = totalDataCodewords * 8;
    const currentBits = buffer.bitLength;
    const remainingBits = totalDataBits - currentBits;

    // Добавляем терминатор (до 4 бит, но только если есть место)
    if (remainingBits >= 4) {
      buffer.push(0, 4);
    } else if (remainingBits > 0) {
      buffer.push(0, remainingBits);
    }

    const currentBytes = Math.ceil(buffer.bitLength / 8);
    const paddingBytes = totalDataCodewords - currentBytes;

    if (paddingBytes < 0) {
      throw new Error(
        `Data too large for version ${selectedVersion} ` +
          `with ECC level ${eccLevel}`,
      );
    }

    const pad1 = 0xec;
    const pad2 = 0x11;

    for (let i = 0; i < paddingBytes; i++) {
      const padByte = i % 2 === 0 ? pad1 : pad2;
      buffer.push(padByte, 8);
    }

    const dataCodewords = buffer.toUint8Array();
    const { interleavedData, interleavedEcc } = this.generateEccAndInterleave(
      dataCodewords,
      selectedVersion,
      eccLevel,
    );

    const { matrix, maskPattern } = MatrixBuilder.build(
      selectedVersion,
      eccLevel,
      interleavedData,
      interleavedEcc,
    );

    return {
      matrix,
      version: selectedVersion,
      eccLevel,
      maskPattern,
      size: matrix.size,
    };
  }

  static selectVersion(dataLength, eccLevel, mode) {
    for (let version = 1; version <= 40; version++) {
      const versionInfo = Spec.getVersion(version);
      if (!versionInfo || !versionInfo.capacity || !versionInfo.ecc) {
        continue;
      }

      const capacity = versionInfo.capacity[mode];
      if (!capacity) {
        continue;
      }

      const maxCapacity = capacity[eccLevel];
      if (maxCapacity >= dataLength) {
        return version;
      }
    }

    throw new Error(
      `Data too large for any version with ECC level ${eccLevel} ` +
        `and mode ${mode}`,
    );
  }

  static generateEccAndInterleave(dataCodewords, version, eccLevel) {
    const versionInfo = Spec.getVersion(version);
    if (!versionInfo || !versionInfo.ecc) {
      throw new Error(`Version ${version} not supported`);
    }

    const blockInfo = versionInfo.ecc[eccLevel];
    if (!blockInfo) {
      throw new Error(`Invalid ECC level: ${eccLevel}`);
    }

    const {
      dataCodewords: dataPerBlock,
      eccCodewords: eccPerBlock,
      blocks,
    } = blockInfo;

    const expectedLength = dataPerBlock * blocks;
    if (dataCodewords.length !== expectedLength) {
      const msg =
        `Data codewords length ${dataCodewords.length} does not match ` +
        `expected length ${expectedLength} for ${blocks} blocks of ` +
        `${dataPerBlock} codewords each`;
      throw new Error(msg);
    }

    const dataBlocks = [];
    let dataIndex = 0;

    for (let blockIndex = 0; blockIndex < blocks; blockIndex++) {
      const blockData = dataCodewords.slice(
        dataIndex,
        dataIndex + dataPerBlock,
      );
      dataBlocks.push(blockData);
      dataIndex += dataPerBlock;
    }

    const eccBlocks = dataBlocks.map((blockData) =>
      ReedSolomon.encode(blockData, eccPerBlock),
    );

    const interleavedData = [];
    for (let dataIndex = 0; dataIndex < dataPerBlock; dataIndex++) {
      for (let blockIndex = 0; blockIndex < blocks; blockIndex++) {
        interleavedData.push(dataBlocks[blockIndex][dataIndex]);
      }
    }

    const interleavedEcc = [];
    for (let eccIndex = 0; eccIndex < eccPerBlock; eccIndex++) {
      for (let blockIndex = 0; blockIndex < blocks; blockIndex++) {
        interleavedEcc.push(eccBlocks[blockIndex][eccIndex]);
      }
    }

    return {
      interleavedData: new Uint8Array(interleavedData),
      interleavedEcc: new Uint8Array(interleavedEcc),
    };
  }
}

module.exports = {
  Encoder,
};

