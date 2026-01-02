/**
 * Debug script to analyze QR encoding with mode optimization
 */

import { MODE } from "../src/constants/modes.js";
import { encode } from "../src/index.js";

const modeNames = {
  [MODE.NUMERIC]: "NUMERIC",
  [MODE.ALPHANUMERIC]: "ALPHANUMERIC",
  [MODE.BYTE]: "BYTE",
};

console.log("=== Mode Optimization Demo ===\n");

// Test cases showing different optimizations
const testCases = [
  {
    text: "12345678901234",
    desc: "Pure numeric - uses NUMERIC mode (3.33 bits/char)",
  },
  {
    text: "HELLO WORLD",
    desc: "Pure alphanumeric - uses ALPHANUMERIC mode (5.5 bits/char)",
  },
  {
    text: "Hello World",
    desc: "Mixed case - must use BYTE mode (lowercase not in alphanumeric)",
  },
  { text: "HTTPS://GITHUB.COM", desc: "URL uppercase - can use ALPHANUMERIC" },
  { text: "https://github.com", desc: "URL lowercase - must use BYTE mode" },
  { text: "ABC123", desc: "Mixed alphanumeric+numeric - optimizer decides" },
  {
    text: "123-456-7890",
    desc: "Phone number with dashes - alphanumeric (dash is valid)",
  },
];

for (const { text, desc } of testCases) {
  console.log(`Text: "${text}"`);
  console.log(`  ${desc}`);

  const result = encode(text, { errorCorrection: "M" });
  console.log(
    `  Version: ${result.version}, Size: ${result.size}x${result.size}`
  );
  console.log();
}

// Show size comparison
console.log("=== Size Comparison ===\n");

const numericText = "1234567890123456";
const alphaText = "ABCDEFGHIJKLMNOP";
const byteText = "abcdefghijklmnop";

for (const text of [numericText, alphaText, byteText]) {
  const result = encode(text, { errorCorrection: "M" });
  console.log(
    `"${text}" (${text.length} chars) => Version ${result.version}, ${result.size}x${result.size}`
  );
}

console.log("\n=== QR Code Sample ===");
const qr = encode("HTTPS://GITHUB.COM", { errorCorrection: "M" });
console.log(`Encoding "HTTPS://GITHUB.COM" (alphanumeric-compatible):`);
console.log(qr.toCompactString(true));
