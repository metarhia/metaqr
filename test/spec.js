'use strict';

const { test } = require('metatests');
const { Spec } = require('../lib/spec.js');

test('Spec.getVersion: returns null for invalid versions', (test) => {
  test.strictSame(Spec.getVersion(0), null);
  test.strictSame(Spec.getVersion(41), null);
  test.strictSame(Spec.getVersion(-1), null);
  test.strictSame(Spec.getVersion(100), null);
  test.end();
});

test('Spec.getVersion: returns correct data for versions 1-10', (test) => {
  for (let v = 1; v <= 10; v++) {
    const version = Spec.getVersion(v);
    test.ok(version !== null, `Version ${v} should not be null`);
    test.strictSame(version.version, v);
    test.ok(version.size > 0);
    test.ok(version.totalCodewords > 0);
    test.ok(version.ecc !== null);
    test.ok(version.capacity !== null);
    
    // Проверка структуры ECC
    test.ok(version.ecc.L !== undefined);
    test.ok(version.ecc.M !== undefined);
    test.ok(version.ecc.Q !== undefined);
    test.ok(version.ecc.H !== undefined);
    
    // Проверка математических соотношений
    for (const [level, info] of Object.entries(version.ecc)) {
      test.ok(info.dataCodewords > 0, `Version ${v}, level ${level}: dataCodewords > 0`);
      test.ok(info.eccCodewords > 0, `Version ${v}, level ${level}: eccCodewords > 0`);
      test.ok(info.blocks > 0, `Version ${v}, level ${level}: blocks > 0`);
    }
    
    // Проверка totalCodewords для уровня L
    const lInfo = version.ecc.L;
    const calculatedTotal = (lInfo.dataCodewords + lInfo.eccCodewords) * lInfo.blocks;
    test.strictSame(
      version.totalCodewords,
      calculatedTotal,
      `Version ${v}: totalCodewords should equal (dataCodewords_L + eccCodewords_L) * blocks_L`
    );
  }
  test.end();
});

test('Spec.getVersion: returns partial data for versions > 10', (test) => {
  const version = Spec.getVersion(11);
  test.ok(version !== null);
  test.strictSame(version.version, 11);
  test.strictSame(version.size, 21 + (11 - 1) * 4);
  test.strictSame(version.totalCodewords, null);
  test.strictSame(version.ecc, null);
  test.strictSame(version.capacity, null);
  
  const version40 = Spec.getVersion(40);
  test.ok(version40 !== null);
  test.strictSame(version40.version, 40);
  test.strictSame(version40.size, 21 + (40 - 1) * 4);
  test.end();
});

test('Spec.getMatrixSize: returns correct size for all versions', (test) => {
  for (let v = 1; v <= 40; v++) {
    const size = Spec.getMatrixSize(v);
    const expectedSize = 21 + (v - 1) * 4;
    test.strictSame(size, expectedSize, `Version ${v} size should be ${expectedSize}`);
  }
  test.end();
});

test('Spec.getMatrixSize: throws error for invalid versions', (test) => {
  test.throws(() => Spec.getMatrixSize(0), new Error('Invalid version: 0'));
  test.throws(() => Spec.getMatrixSize(41), new Error('Invalid version: 41'));
  test.throws(() => Spec.getMatrixSize(-1), new Error('Invalid version: -1'));
  test.end();
});

test('Spec.getMaskFunction: returns function for valid mask patterns', (test) => {
  for (let mask = 0; mask <= 7; mask++) {
    const fn = Spec.getMaskFunction(mask);
    test.ok(typeof fn === 'function', `Mask ${mask} should return a function`);
    
    // Проверка, что функция возвращает boolean
    const result = fn(0, 0);
    test.ok(typeof result === 'boolean', `Mask ${mask} should return boolean`);
  }
  test.end();
});

test('Spec.getMaskFunction: throws error for invalid mask patterns', (test) => {
  test.throws(() => Spec.getMaskFunction(-1), new Error('Invalid mask pattern: -1'));
  test.throws(() => Spec.getMaskFunction(8), new Error('Invalid mask pattern: 8'));
  test.throws(() => Spec.getMaskFunction(100), new Error('Invalid mask pattern: 100'));
  test.end();
});

test('Spec.getMaskFunction: mask 0 formula (x + y) % 2 === 0', (test) => {
  const fn = Spec.getMaskFunction(0);
  test.strictSame(fn(0, 0), true); // (0 + 0) % 2 === 0
  test.strictSame(fn(1, 0), false); // (1 + 0) % 2 === 1
  test.strictSame(fn(0, 1), false); // (0 + 1) % 2 === 1
  test.strictSame(fn(1, 1), true); // (1 + 1) % 2 === 0
  test.strictSame(fn(2, 2), true); // (2 + 2) % 2 === 0
  test.end();
});

test('Spec.getMaskFunction: mask 1 formula y % 2 === 0', (test) => {
  const fn = Spec.getMaskFunction(1);
  test.strictSame(fn(0, 0), true); // 0 % 2 === 0
  test.strictSame(fn(1, 0), true); // 0 % 2 === 0
  test.strictSame(fn(0, 1), false); // 1 % 2 === 1
  test.strictSame(fn(1, 1), false); // 1 % 2 === 1
  test.strictSame(fn(5, 2), true); // 2 % 2 === 0
  test.end();
});

test('Spec.getMaskFunction: mask 2 formula x % 3 === 0', (test) => {
  const fn = Spec.getMaskFunction(2);
  test.strictSame(fn(0, 0), true); // 0 % 3 === 0
  test.strictSame(fn(3, 0), true); // 3 % 3 === 0
  test.strictSame(fn(1, 0), false); // 1 % 3 === 1
  test.strictSame(fn(2, 0), false); // 2 % 3 === 2
  test.strictSame(fn(6, 5), true); // 6 % 3 === 0
  test.end();
});

test('Spec.getMaskFunction: mask 3 formula (x + y) % 3 === 0', (test) => {
  const fn = Spec.getMaskFunction(3);
  test.strictSame(fn(0, 0), true); // (0 + 0) % 3 === 0
  test.strictSame(fn(1, 2), true); // (1 + 2) % 3 === 0
  test.strictSame(fn(2, 1), true); // (2 + 1) % 3 === 0
  test.strictSame(fn(1, 1), false); // (1 + 1) % 3 === 2
  test.strictSame(fn(3, 3), true); // (3 + 3) % 3 === 0
  test.end();
});

test('Spec.getMaskFunction: mask 4 formula (Math.floor(x/3) + Math.floor(y/2)) % 2 === 0', (test) => {
  const fn = Spec.getMaskFunction(4);
  test.strictSame(fn(0, 0), true); // (0 + 0) % 2 === 0
  test.strictSame(fn(3, 0), false); // (1 + 0) % 2 === 1
  test.strictSame(fn(0, 2), false); // (0 + 1) % 2 === 1
  test.strictSame(fn(6, 2), false); // (2 + 1) % 2 === 1
  test.strictSame(fn(3, 2), true); // (1 + 1) % 2 === 0
  test.strictSame(fn(6, 4), true); // (2 + 2) % 2 === 0
  test.end();
});

test('Spec.getMaskFunction: mask 5 formula ((x*y) % 2) + ((x*y) % 3) === 0', (test) => {
  const fn = Spec.getMaskFunction(5);
  test.strictSame(fn(0, 0), true); // (0 + 0) === 0
  test.strictSame(fn(1, 0), true); // (0 + 0) === 0
  test.strictSame(fn(0, 1), true); // (0 + 0) === 0
  test.strictSame(fn(1, 1), false); // (1 + 1) === 2
  test.strictSame(fn(2, 1), false); // (0 + 2) === 2
  test.end();
});

test('Spec.getMaskFunction: mask 6 formula (((x*y) % 2) + ((x*y) % 3)) % 2 === 0', (test) => {
  const fn = Spec.getMaskFunction(6);
  test.strictSame(fn(0, 0), true); // (0 + 0) % 2 === 0
  test.strictSame(fn(1, 1), true); // (1 + 1) % 2 === 0
  test.strictSame(fn(2, 1), true); // (0 + 2) % 2 === 0
  test.strictSame(fn(1, 2), true); // (0 + 2) % 2 === 0
  test.strictSame(fn(2, 2), false); // (0 + 1) % 2 === 1
  test.end();
});

test('Spec.getMaskFunction: mask 7 formula (((x+y) % 2) + ((x*y) % 3)) % 2 === 0', (test) => {
  const fn = Spec.getMaskFunction(7);
  test.strictSame(fn(0, 0), true); // (0 + 0) % 2 === 0
  test.strictSame(fn(1, 0), false); // (1 + 0) % 2 === 1
  test.strictSame(fn(0, 1), false); // (1 + 0) % 2 === 1
  test.strictSame(fn(1, 1), false); // (0 + 1) % 2 === 1
  test.strictSame(fn(2, 2), false); // (0 + 1) % 2 === 1
  test.end();
});

test('Spec.getAlignmentCenters: returns empty array for version 1', (test) => {
  const centers = Spec.getAlignmentCenters(1);
  test.strictSame(centers, []);
  test.end();
});

test('Spec.getAlignmentCenters: returns correct centers for versions 2-10', (test) => {
  const expected = {
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34],
    7: [6, 22, 38],
    8: [6, 24, 42],
    9: [6, 26, 46],
    10: [6, 28, 50],
  };
  
  for (let v = 2; v <= 10; v++) {
    const centers = Spec.getAlignmentCenters(v);
    test.strictSame(centers, expected[v], `Version ${v} alignment centers`);
  }
  test.end();
});

test('Spec.getAlignmentCenters: returns empty array for versions > 10', (test) => {
  const centers11 = Spec.getAlignmentCenters(11);
  test.strictSame(centers11, []);
  
  const centers40 = Spec.getAlignmentCenters(40);
  test.strictSame(centers40, []);
  test.end();
});

test('Spec.getAlignmentCenters: throws error for invalid versions', (test) => {
  test.throws(() => Spec.getAlignmentCenters(0), new Error('Invalid version: 0'));
  test.throws(() => Spec.getAlignmentCenters(41), new Error('Invalid version: 41'));
  test.throws(() => Spec.getAlignmentCenters(-1), new Error('Invalid version: -1'));
  test.end();
});

test('Spec: VERSIONS data consistency check', (test) => {
  for (let v = 1; v <= 10; v++) {
    const version = Spec.getVersion(v);
    if (!version || !version.ecc) {
      test.fail(`Version ${v} should have ecc data`);
      continue;
    }
    
    // Проверка, что все уровни ECC имеют правильную структуру
    for (const [level, info] of Object.entries(version.ecc)) {
      test.ok('dataCodewords' in info, `Version ${v}, level ${level}: has dataCodewords`);
      test.ok('eccCodewords' in info, `Version ${v}, level ${level}: has eccCodewords`);
      test.ok('blocks' in info, `Version ${v}, level ${level}: has blocks`);
      
      // Проверка, что значения положительные
      test.ok(info.dataCodewords > 0, `Version ${v}, level ${level}: dataCodewords > 0`);
      test.ok(info.eccCodewords > 0, `Version ${v}, level ${level}: eccCodewords > 0`);
      test.ok(info.blocks > 0, `Version ${v}, level ${level}: blocks > 0`);
    }
    
    // Проверка capacity
    if (version.capacity) {
      const modes = ['Numeric', 'Alphanumeric', 'Byte', 'Kanji'];
      for (const mode of modes) {
        test.ok(mode in version.capacity, `Version ${v}: has capacity for ${mode}`);
        if (version.capacity[mode]) {
          const levels = ['L', 'M', 'Q', 'H'];
          for (const level of levels) {
            test.ok(level in version.capacity[mode], `Version ${v}, ${mode}: has capacity for level ${level}`);
            test.ok(version.capacity[mode][level] >= 0, `Version ${v}, ${mode}, ${level}: capacity >= 0`);
          }
        }
      }
    }
  }
  test.end();
});

test('Spec: totalCodewords matches L level calculation for all versions', (test) => {
  for (let v = 1; v <= 10; v++) {
    const version = Spec.getVersion(v);
    if (!version || !version.ecc || !version.ecc.L) {
      continue;
    }
    
    const lInfo = version.ecc.L;
    const calculated = (lInfo.dataCodewords + lInfo.eccCodewords) * lInfo.blocks;
    test.strictSame(
      version.totalCodewords,
      calculated,
      `Version ${v}: totalCodewords should equal (dataCodewords_L + eccCodewords_L) * blocks_L`
    );
  }
  test.end();
});

