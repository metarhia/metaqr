'use strict';

/**
 * Renderer tests using Node.js test runner
 */

const assert = require('node:assert');
const { describe, it } = require('node:test');
const { encode } = require('../lib/QREncoder.js');
const {
  renderResultToSVG,
  renderToSVG,
  renderToSVGDataURL,
} = require('../lib/renderers/SVGRenderer.js');

describe('SVG Renderer', () => {
  const qr = encode('Test');
  const bitmap = qr.getBitmap();

  describe('renderToSVG()', () => {
    it('should return valid SVG string', () => {
      const svg = renderToSVG(bitmap);

      assert.ok(svg.startsWith('<svg'));
      assert.ok(svg.endsWith('</svg>'));
      assert.ok(svg.includes('xmlns="http://www.w3.org/2000/svg"'));
    });

    it('should include viewBox', () => {
      const svg = renderToSVG(bitmap);
      assert.ok(svg.includes('viewBox='));
    });

    it('should respect moduleSize option', () => {
      const svg5 = renderToSVG(bitmap, { moduleSize: 5 });
      const svg10 = renderToSVG(bitmap, { moduleSize: 10 });

      // Larger module size = larger dimensions
      const size5 = parseInt(svg5.match(/width="(\d+)"/)[1]);
      const size10 = parseInt(svg10.match(/width="(\d+)"/)[1]);

      assert.strictEqual(size10, size5 * 2);
    });

    it('should use custom dark color', () => {
      const svg = renderToSVG(bitmap, { darkColor: '#FF0000' });
      assert.ok(svg.includes('#FF0000'));
    });

    it('should use custom light color', () => {
      const svg = renderToSVG(bitmap, { lightColor: '#CCCCCC' });
      assert.ok(svg.includes('#CCCCCC'));
    });

    it('should include background rect', () => {
      const svg = renderToSVG(bitmap);
      assert.ok(svg.includes('<rect'));
    });

    it('should use path for dark modules', () => {
      const svg = renderToSVG(bitmap);
      assert.ok(svg.includes('<path'));
    });

    it('should generate different SVG for different content', () => {
      const svg1 = renderToSVG(encode('A').getBitmap());
      const svg2 = renderToSVG(encode('B').getBitmap());

      assert.notStrictEqual(svg1, svg2);
    });
  });

  describe('renderToSVGDataURL()', () => {
    it('should return data URL', () => {
      const url = renderToSVGDataURL(bitmap);

      assert.ok(url.startsWith('data:image/svg+xml;base64,'));
    });

    it('should be valid base64', () => {
      const url = renderToSVGDataURL(bitmap);
      const base64 = url.replace('data:image/svg+xml;base64,', '');

      // Should not throw
      const decoded = Buffer.from(base64, 'base64').toString();
      assert.ok(decoded.includes('<svg'));
    });
  });

  describe('renderResultToSVG()', () => {
    it('should accept QREncodeResult directly', () => {
      const svg = renderResultToSVG(qr);

      assert.ok(svg.startsWith('<svg'));
      assert.ok(svg.endsWith('</svg>'));
    });

    it('should produce same output as renderToSVG', () => {
      const svg1 = renderToSVG(bitmap);
      const svg2 = renderResultToSVG(qr);

      assert.strictEqual(svg1, svg2);
    });
  });
});

describe('SVG structure', () => {
  it('should have correct dimensions', () => {
    const qr = encode('Test');
    const bitmap = qr.getBitmap();
    const moduleSize = 10;

    const svg = renderToSVG(bitmap, { moduleSize });
    const expectedSize = bitmap.length * moduleSize;

    assert.ok(svg.includes(`width="${expectedSize}"`));
    assert.ok(svg.includes(`height="${expectedSize}"`));
  });

  it('should be well-formed XML', () => {
    const qr = encode('Test');
    const svg = renderToSVG(qr.getBitmap());

    // Basic XML structure checks
    assert.ok(svg.includes('xmlns='));
    assert.ok(!svg.includes('<<')); // No malformed tags
    assert.ok(!svg.includes('>>'));

    // Count opening/closing tags roughly match
    const openTags = (svg.match(/<[a-z]/gi) || []).length;
    const closeTags = (svg.match(/<\//g) || []).length;

    // Opening tags should equal closing + self-closing
    // (This is a rough check, not perfect)
    assert.ok(openTags > 0);
    assert.ok(closeTags > 0);
  });
});

describe('Renderer edge cases', () => {
  it('should handle version 1 QR code', () => {
    const qr = encode('A');
    const svg = renderToSVG(qr.getBitmap());
    assert.ok(svg.length > 0);
  });

  it('should handle larger QR code', () => {
    const qr = encode('A'.repeat(100), { errorCorrection: 'L' });
    const svg = renderToSVG(qr.getBitmap());
    assert.ok(svg.length > 0);
  });

  it('should handle special characters in content', () => {
    const qr = encode('<script>alert("xss")</script>');
    const svg = renderToSVG(qr.getBitmap());

    // SVG should not contain unescaped script content
    // (the content is encoded, not displayed)
    assert.ok(!svg.includes('<script>'));
  });

  it('should handle transparent background', () => {
    const qr = encode('Test');
    const svg = renderToSVG(qr.getBitmap(), { backgroundColor: null });

    // Should still be valid SVG
    assert.ok(svg.startsWith('<svg'));
  });
});
