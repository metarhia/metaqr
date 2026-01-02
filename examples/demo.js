/**
 * QR Code Encoder Demo
 * Run with: node examples/demo.js
 */

import { encode, encodeText } from "../src/index.js";

console.log("=== QR Code Encoder Demo ===\n");

// Simple encoding
console.log("1. Simple encoding:");
const qr1 = encodeText("Hello, World!");
console.log(`   Version: ${qr1.version}`);
console.log(`   Size: ${qr1.size}x${qr1.size}`);
console.log(`   Mask: ${qr1.mask}`);
console.log();

// Encoding with options
console.log("2. Encoding with high error correction:");
const qr2 = encode("https://github.com", {
  errorCorrection: "H",
  includeQuietZone: true,
});
console.log(`   Version: ${qr2.version}`);
console.log(`   Size: ${qr2.size}x${qr2.size}`);
console.log(`   ECC Level: ${["L", "M", "Q", "H"][qr2.eccLevel]}`);
console.log();

// Visual output (compact)
console.log("3. Visual output (compact):");
const qr3 = encode("QR", { errorCorrection: "L" });
console.log(qr3.toCompactString(true));

// Bitmap access
console.log("4. Bitmap access:");
const bitmap = qr3.getBitmap();
console.log(`   Bitmap dimensions: ${bitmap.length}x${bitmap[0].length}`);
console.log(
  `   Dark modules in first row: ${bitmap[0].filter((x) => x).length}`
);
console.log();

// Error handling
console.log("5. Error handling:");
try {
  encode("x".repeat(3000), { errorCorrection: "H" });
} catch (e) {
  console.log(`   Expected error: ${e.message}`);
}

console.log("\n=== Demo Complete ===");
