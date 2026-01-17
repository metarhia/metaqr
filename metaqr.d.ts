export class BitBuffer {
  private bytes: number[];
  private _bitLength: number;
  readonly bitLength: number;
  pushBit(bit: 0 | 1): void;
  push(value: number, bitCount: number): void;
  toUint8Array(): Uint8Array;
}

export class Matrix {
  private readonly _size: number;
  private readonly _data: Uint8Array;
  readonly size: number;
  constructor(size: number);
  get(x: number, y: number): 0 | 1;
  set(x: number, y: number, value: 0 | 1): Matrix;
  isValid(x: number, y: number): boolean;
}

export class GF256 {
  static add(a: number, b: number): number;
  static multiply(a: number, b: number): number;
  static divide(a: number, b: number): number;
  static exp(n: number): number;
  static log(n: number): number;
}

export class ReedSolomon {
  static encode(data: Uint8Array, eccCount: number): Uint8Array;
  static generatePolynomial(degree: number): number[];
}

export type EccLevel = 'L' | 'M' | 'Q' | 'H';
export type Mode = 'Numeric' | 'Alphanumeric' | 'Byte' | 'Kanji';

export interface BlockInfo {
  dataCodewords: number;
  eccCodewords: number;
  blocks: number;
}

export interface VersionInfo {
  version: number;
  size: number;
  totalCodewords: number;
  ecc: {
    L: BlockInfo;
    M: BlockInfo;
    Q: BlockInfo;
    H: BlockInfo;
  };
  capacity: {
    Numeric: { L: number; M: number; Q: number; H: number };
    Alphanumeric: { L: number; M: number; Q: number; H: number };
    Byte: { L: number; M: number; Q: number; H: number };
    Kanji: { L: number; M: number; Q: number; H: number };
  };
}

export class Spec {
  static getVersion(version: number): VersionInfo | null;
  static getMatrixSize(version: number): number;
  static getMaskFunction(
    maskPattern: number,
  ): (x: number, y: number) => boolean;
  static getAlignmentCenters(version: number): number[];
}

export function getMode(text: string): Mode;

export class ByteEncoder {
  static encode(text: string, version: number): BitBuffer;
}

export class Encoder {
  static encode(text: string, eccLevel: EccLevel, version?: number): BitBuffer;
  static selectVersion(
    dataLength: number,
    eccLevel: EccLevel,
    mode: Mode,
  ): number;
}
