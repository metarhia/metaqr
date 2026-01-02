/**
 * QR Code Renderers - TypeScript Declarations
 */

import type { QREncodeResult } from '../../metaqr.js';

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

// ============ SVG Renderer ============

/**
 * Render a QR code bitmap to an SVG string.
 */
export function renderToSVG(
  bitmap: boolean[][],
  options?: SVGRenderOptions,
): string;

/**
 * Render a QR code bitmap to an SVG data URL.
 */
export function renderToSVGDataURL(
  bitmap: boolean[][],
  options?: SVGRenderOptions,
): string;

/**
 * Render a QREncodeResult to an SVG string.
 */
export function renderResultToSVG(
  result: QREncodeResult,
  options?: SVGRenderOptions,
): string;

// ============ Canvas Renderer ============

/**
 * Render a QR code bitmap to a canvas element.
 */
export function renderToCanvas(
  bitmap: boolean[][],
  canvas: HTMLCanvasElement,
  options?: CanvasRenderOptions,
): void;

/**
 * Create a new canvas with the QR code rendered.
 */
export function createCanvas(
  bitmap: boolean[][],
  options?: CanvasRenderOptions,
): HTMLCanvasElement;

/**
 * Render a QR code to a data URL (PNG).
 */
export function renderToDataURL(
  bitmap: boolean[][],
  options?: CanvasRenderOptions,
): string;

/**
 * Render a QREncodeResult to a canvas element.
 */
export function renderResultToCanvas(
  result: QREncodeResult,
  canvas: HTMLCanvasElement,
  options?: CanvasRenderOptions,
): void;
