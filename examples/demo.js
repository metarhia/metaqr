'use strict';

/**
 * QR Code Encoder Demo
 * Run with: node examples/demo.js
 */

const { encode, encodeText } = require('../lib/QREncoder.js');

console.log('=== QR Code Encoder Demo ===\n');

// Simple encoding
console.log('1. Simple encoding:');
const qr1 = encodeText('Hello, World!');
console.log(`   Version: ${qr1.version}`);
console.log(`   Size: ${qr1.size}x${qr1.size}`);
console.log(`   Mask: ${qr1.mask}`);
console.log();

// Encoding with options
console.log('2. Encoding with high error correction:');
const qr2 = encode('https://github.com', {
  errorCorrection: 'H',
  includeQuietZone: true,
});
console.log(`   Version: ${qr2.version}`);
console.log(`   Size: ${qr2.size}x${qr2.size}`);
console.log(`   ECC Level: ${['L', 'M', 'Q', 'H'][qr2.eccLevel]}`);
console.log();

// Visual output (compact)
console.log('3. Visual output (compact):');
const qr3 = encode('QR', { errorCorrection: 'L' });
console.log(qr3.toCompactString(true));

// Bitmap access
console.log('4. Bitmap access:');
const bitmap = qr3.getBitmap();
console.log(`   Bitmap dimensions: ${bitmap.length}x${bitmap[0].length}`);
console.log(
  `   Dark modules in first row: ${bitmap[0].filter((x) => x).length}`,
);
console.log();

// Error handling
console.log('5. Error handling:');
try {
  encode('x'.repeat(3000), { errorCorrection: 'H' });
} catch (e) {
  console.log(`   Expected error: ${e.message}`);
}

console.log('\n=== Demo Complete ===');

console.log('=== Mode Optimization Demo ===\n');

// Test cases showing different optimizations
const testCases = [
  {
    text: '12345678901234',
    desc: 'Pure numeric - uses NUMERIC mode (3.33 bits/char)',
  },
  {
    text: 'HELLO WORLD',
    desc: 'Pure alphanumeric - uses ALPHANUMERIC mode (5.5 bits/char)',
  },
  {
    text: 'Hello World',
    desc: 'Mixed case - must use BYTE mode (lowercase not in alphanumeric)',
  },
  { text: 'HTTPS://GITHUB.COM', desc: 'URL uppercase - can use ALPHANUMERIC' },
  { text: 'https://github.com', desc: 'URL lowercase - must use BYTE mode' },
  { text: 'ABC123', desc: 'Mixed alphanumeric+numeric - optimizer decides' },
  {
    text: '123-456-7890',
    desc: 'Phone number with dashes - alphanumeric (dash is valid)',
  },
];

for (const { text, desc } of testCases) {
  console.log(`Text: "${text}"`);
  console.log(`  ${desc}`);

  const result = encode(text, { errorCorrection: 'M' });
  console.log(
    `  Version: ${result.version}, Size: ${result.size}x${result.size}`,
  );
  console.log();
}

// Show size comparison
console.log('=== Size Comparison ===\n');

const numericText = '1234567890123456';
const alphaText = 'ABCDEFGHIJKLMNOP';
const byteText = 'abcdefghijklmnop';

for (const text of [numericText, alphaText, byteText]) {
  const result = encode(text, { errorCorrection: 'M' });
  console.log(
    // eslint-disable-next-line max-len
    `"${text}" (${text.length} chars) => Version ${result.version}, ${result.size}x${result.size}`,
  );
}

console.log('\n=== QR Code Sample ===');
const qr = encode('HTTPS://GITHUB.COM', { errorCorrection: 'M' });
console.log(`Encoding "HTTPS://GITHUB.COM" (alphanumeric-compatible):`);
console.log(qr.toCompactString(true));

console.log('\n=== Mode Optimization Demo Complete ===');
