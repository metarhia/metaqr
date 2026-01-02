/**
 * QR Code Encoder Library - TypeScript Declarations
 */

// ============ Constants ============

export const enum ECC_LEVEL {
  L = 0,
  M = 1,
  Q = 2,
  H = 3,
}

export const enum MODE {
  NUMERIC = 1,
  ALPHANUMERIC = 2,
  BYTE = 4,
}

export { ECC_LEVEL as ErrorCorrectionLevel };

// ============ Main API ============

export interface EncodeOptions {
  /** Error correction level: 'L', 'M', 'Q', or 'H' (default: 'M') */
  errorCorrection?: "L" | "M" | "Q" | "H";
  /** Force specific version 1-40 (default: auto) */
  version?: number | null;
  /** Include quiet zone border (default: true) */
  includeQuietZone?: boolean;
}

export class QREncodeResult {
  /** The QR code matrix */
  readonly matrix: QRMatrix;
  /** QR code version (1-40) */
  readonly version: number;
  /** Error correction level */
  readonly eccLevel: ECC_LEVEL;
  /** Mask pattern used (0-7) */
  readonly mask: number;
  /** Original content that was encoded */
  readonly content: string;
  /** Size of the QR code including quiet zone */
  readonly size: number;

  /** Get the QR code as a 2D boolean array */
  getBitmap(): boolean[][];
  /** Convert to string representation (text art) */
  toString(inverted?: boolean): string;
  /** Convert to compact string (half-height blocks) */
  toCompactString(inverted?: boolean): string;
}

/**
 * Encode text to a QR code.
 */
export function encode(
  content: string,
  options?: EncodeOptions
): QREncodeResult;

/**
 * Simple encode function - convenience wrapper.
 */
export function encodeText(
  text: string,
  eccLevel?: "L" | "M" | "Q" | "H"
): QREncodeResult;

/**
 * Quick encode function - generates QR code with default settings.
 */
export function qrcode(text: string): QREncodeResult;

// ============ Core Classes ============

export class BitBuffer {
  /** Number of bits in the buffer */
  readonly length: number;

  constructor();
  /** Get bit at index */
  at(index: number): boolean;
  /** Append a single bit */
  appendBit(value: boolean): void;
  /** Append a byte (or partial byte) */
  appendByte(value: number, numBits?: number): void;
  /** Append a number with specified bit width */
  appendNumber(value: number, numBits: number): void;
  /** Append multiple bits with same value */
  appendNumBits(count: number, value: boolean): void;
  /** Append all bytes from Uint8Array */
  appendBytes(bytes: Uint8Array): void;
  /** Get byte at bit offset */
  byteAt(bitOffset: number): number;
  /** Convert to Uint8Array */
  toBytes(): Uint8Array;
  /** Create a copy */
  clone(): BitBuffer;
}

export class QRMatrix {
  /** Size of the symbol (without quiet zone) */
  readonly symbolSize: number;
  /** Size of the quiet zone */
  readonly quietZoneSize: number;
  /** Total size including quiet zone */
  readonly size: number;

  constructor(symbolSize: number, quietZoneSize?: number);
  /** Get module value at coordinates */
  get(x: number, y: number): boolean;
  /** Set module value at coordinates */
  set(x: number, y: number, value: boolean): void;
  /** Check if module is empty (not set) */
  isEmpty(x: number, y: number): boolean;
  /** Count empty modules */
  countEmpty(): number;
  /** Calculate penalty score for mask evaluation */
  penaltyScore(): number;
  /** Get the QR code as a 2D boolean array */
  getBitmap(): boolean[][];
}

/**
 * Build a QR code matrix with the given parameters.
 */
export function buildMatrix(
  version: number,
  eccLevel: ECC_LEVEL,
  mask: number,
  data: BitBuffer,
  includeQuietZone?: boolean
): QRMatrix;

/**
 * Find the best mask pattern for the given data.
 */
export function findBestMask(
  version: number,
  eccLevel: ECC_LEVEL,
  data: BitBuffer,
  includeQuietZone?: boolean
): { mask: number; matrix: QRMatrix };

// ============ GF256 Arithmetic ============

export class GFPoly {
  readonly coefficients: number[];
  readonly degree: number;

  constructor(coefficients: number[]);
  coefficient(degree: number): number;
  evaluate(x: number): number;
  add(other: GFPoly): GFPoly;
  multiply(other: GFPoly): GFPoly;
  multiplyByMonomial(degree: number, coefficient: number): GFPoly;
  remainder(divisor: GFPoly): GFPoly;
}

export function gfAdd(a: number, b: number): number;
export function gfMultiply(a: number, b: number): number;
export function gfDivide(a: number, b: number): number;
export function gfExp(a: number): number;

// ============ Reed-Solomon ============

/**
 * Encode data with Reed-Solomon error correction.
 */
export function rsEncode(data: GFPoly, numECBytes: number): GFPoly;

/**
 * Encode bytes with Reed-Solomon error correction.
 */
export function rsEncodeBytes(
  dataBytes: Uint8Array,
  numECBytes: number
): Uint8Array;

// ============ Renderers ============

export interface SVGRenderOptions {
  /** Size of each module in pixels (default: 10) */
  moduleSize?: number;
  /** Color of dark modules (default: '#000000') */
  darkColor?: string;
  /** Color of light modules (default: '#ffffff') */
  lightColor?: string;
  /** Background color, null for transparent (default: lightColor) */
  backgroundColor?: string | null;
}

export interface CanvasRenderOptions {
  /** Size of each module in pixels (default: 10) */
  moduleSize?: number;
  /** Color of dark modules (default: '#000000') */
  darkColor?: string;
  /** Color of light modules (default: '#ffffff') */
  lightColor?: string;
}

/**
 * Render a QR code bitmap to an SVG string.
 */
export function renderToSVG(
  bitmap: boolean[][],
  options?: SVGRenderOptions
): string;

/**
 * Render a QR code bitmap to an SVG data URL.
 */
export function renderToSVGDataURL(
  bitmap: boolean[][],
  options?: SVGRenderOptions
): string;

/**
 * Render a QREncodeResult to an SVG string.
 */
export function renderResultToSVG(
  result: QREncodeResult,
  options?: SVGRenderOptions
): string;

/**
 * Render a QR code bitmap to a canvas element.
 */
export function renderToCanvas(
  bitmap: boolean[][],
  canvas: HTMLCanvasElement,
  options?: CanvasRenderOptions
): void;

/**
 * Create a new canvas with the QR code rendered.
 */
export function createCanvas(
  bitmap: boolean[][],
  options?: CanvasRenderOptions
): HTMLCanvasElement;

/**
 * Render a QR code to a data URL (PNG).
 */
export function renderToDataURL(
  bitmap: boolean[][],
  options?: CanvasRenderOptions
): string;

/**
 * Render a QREncodeResult to a canvas element.
 */
export function renderResultToCanvas(
  result: QREncodeResult,
  canvas: HTMLCanvasElement,
  options?: CanvasRenderOptions
): void;

// ============ Constants Exports ============

export interface VersionConfig {
  version: number;
  ecLevel: ECC_LEVEL;
  blocks: Array<{ count: number; total: number; data: number }>;
  remainder: number;
}

export const VERSIONS: VersionConfig[];

export function getVersion(
  version: number,
  ecLevel: ECC_LEVEL
): VersionConfig | undefined;

export function chooseVersion(
  ecLevel: ECC_LEVEL,
  numDataBits: number,
  minVersion?: number,
  maxVersion?: number
): VersionConfig | undefined;

export function getSymbolSize(version: number): number;

export const ALIGNMENT_PATTERN_CENTERS: number[][];

export const FINDER_PATTERN: boolean[][];
