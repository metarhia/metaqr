/**
 * QR Code Constants - TypeScript Declarations
 */

// ============ GF256 Tables ============

/** GF(2^8) exponentiation table */
export const GF_EXP: readonly number[];

/** GF(2^8) logarithm table */
export const GF_LOG: readonly number[];

// ============ Modes ============

export const enum MODE {
  NUMERIC = 1,
  ALPHANUMERIC = 2,
  BYTE = 4,
}

export const enum ECC_LEVEL {
  L = 0,
  M = 1,
  Q = 2,
  H = 3,
}

export interface CharCountBits {
  numeric: number;
  alphanumeric: number;
  byte: number;
}

export const CHAR_COUNT_BITS: {
  '1-9': CharCountBits;
  '10-26': CharCountBits;
  '27-40': CharCountBits;
};

export const ALPHANUMERIC_VALUES: Readonly<Record<string, number>>;

export const PAD_BYTE_1: number;
export const PAD_BYTE_2: number;

// ============ Patterns ============

export const ALIGNMENT_PATTERN_CENTERS: readonly (readonly number[])[];

export const FINDER_PATTERN: readonly (readonly boolean[])[];

export const FINDER_PATTERN_SIZE: number;

export const ALIGNMENT_PATTERN: readonly (readonly boolean[])[];

export const FINDER_PATTERN_H_BORDER: readonly (readonly boolean[])[];

export const FINDER_PATTERN_V_BORDER: readonly (readonly boolean[])[];

export const PENALTY_WEIGHT_1: number;
export const PENALTY_WEIGHT_2: number;
export const PENALTY_WEIGHT_3: number;
export const PENALTY_WEIGHT_4: number;

// ============ Versions ============

export interface BlockConfig {
  count: number;
  total: number;
  data: number;
}

export interface VersionConfig {
  version: number;
  ecLevel: ECC_LEVEL;
  blocks: BlockConfig[];
  remainder: number;
}

export const VERSIONS: readonly VersionConfig[];

export const FORMAT_INFO: readonly number[];

export const VERSION_INFO: readonly number[];

export function getVersion(
  version: number,
  ecLevel: ECC_LEVEL,
): VersionConfig | undefined;

export function chooseVersion(
  ecLevel: ECC_LEVEL,
  numDataBits: number,
  minVersion?: number,
  maxVersion?: number,
): VersionConfig | undefined;

export function getDataCapacity(config: VersionConfig): number;

export function getEncoderType(version: number): '1-9' | '10-26' | '27-40';

export function getSymbolSize(version: number): number;
