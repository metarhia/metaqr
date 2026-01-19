'use strict';

const { Spec } = require('../spec.js');
const { isFunctionalPattern, isInAlignmentPatternArea } = require('./data.placer.js');

function applyMask(matrix, maskPattern, version) {
  const maskFunction = Spec.getMaskFunction(maskPattern);
  const size = matrix.size;
  let result = matrix;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const isFunctional =
        isFunctionalPattern(result, x, y, version) ||
        isInAlignmentPatternArea(result, x, y, version);

      if (!isFunctional) {
        if (maskFunction(x, y)) {
          const currentValue = result.get(x, y);
          result = result.set(x, y, currentValue === 1 ? 0 : 1);
        }
      }
    }
  }

  return result;
}

function calculatePenaltyRule1(matrix) {
  const size = matrix.size;
  let penalty = 0;

  for (let y = 0; y < size; y++) {
    let consecutive = 1;
    let lastValue = matrix.get(0, y);

    for (let x = 1; x < size; x++) {
      const currentValue = matrix.get(x, y);
      if (currentValue === lastValue) {
        consecutive++;
      } else {
        if (consecutive >= 5) {
          penalty += 3 + (consecutive - 5);
        }
        consecutive = 1;
        lastValue = currentValue;
      }
    }
    if (consecutive >= 5) {
      penalty += 3 + (consecutive - 5);
    }
  }

  for (let x = 0; x < size; x++) {
    let consecutive = 1;
    let lastValue = matrix.get(x, 0);

    for (let y = 1; y < size; y++) {
      const currentValue = matrix.get(x, y);
      if (currentValue === lastValue) {
        consecutive++;
      } else {
        if (consecutive >= 5) {
          penalty += 3 + (consecutive - 5);
        }
        consecutive = 1;
        lastValue = currentValue;
      }
    }
    if (consecutive >= 5) {
      penalty += 3 + (consecutive - 5);
    }
  }

  return penalty;
}

function calculatePenaltyRule2(matrix) {
  const size = matrix.size;
  let penalty = 0;

  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const value = matrix.get(x, y);
      if (
        matrix.get(x + 1, y) === value &&
        matrix.get(x, y + 1) === value &&
        matrix.get(x + 1, y + 1) === value
      ) {
        penalty += 3;
      }
    }
  }

  return penalty;
}

function calculatePenaltyRule3(matrix) {
  const size = matrix.size;
  let penalty = 0;

  // Pattern: 1:1:3:1:1:1:3:1:1 (dark:light:dark-dark-dark:light:dark:light:dark-dark-dark:light:dark)
  // Binary: 1,0,1,1,1,0,1,0,1,1,1,0,1
  const pattern1 = [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1];
  const pattern2 = [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1]; // Reversed is the same

  for (let y = 0; y < size; y++) {
    for (let x = 0; x <= size - 13; x++) {
      let matchesPattern1 = true;
      let matchesPattern2 = true;

      for (let i = 0; i < 13; i++) {
        const value = matrix.get(x + i, y);
        if (value !== pattern1[i]) {
          matchesPattern1 = false;
        }
        if (value !== pattern2[12 - i]) {
          matchesPattern2 = false;
        }
        if (!matchesPattern1 && !matchesPattern2) {
          break;
        }
      }

      if (matchesPattern1 || matchesPattern2) {
        penalty += 40;
      }
    }
  }

  for (let x = 0; x < size; x++) {
    for (let y = 0; y <= size - 13; y++) {
      let matchesPattern1 = true;
      let matchesPattern2 = true;

      for (let i = 0; i < 13; i++) {
        const value = matrix.get(x, y + i);
        if (value !== pattern1[i]) {
          matchesPattern1 = false;
        }
        if (value !== pattern2[12 - i]) {
          matchesPattern2 = false;
        }
        if (!matchesPattern1 && !matchesPattern2) {
          break;
        }
      }

      if (matchesPattern1 || matchesPattern2) {
        penalty += 40;
      }
    }
  }

  return penalty;
}

function calculatePenaltyRule4(matrix) {
  const size = matrix.size;
  let darkCount = 0;
  const totalModules = size * size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (matrix.get(x, y) === 1) {
        darkCount++;
      }
    }
  }

  const darkRatio = (darkCount / totalModules) * 100;
  const deviation = Math.abs(darkRatio - 50);
  const k = Math.floor(deviation / 5);

  return k * 10;
}

function calculatePenalty(matrix) {
  const penalty1 = calculatePenaltyRule1(matrix);
  const penalty2 = calculatePenaltyRule2(matrix);
  const penalty3 = calculatePenaltyRule3(matrix);
  const penalty4 = calculatePenaltyRule4(matrix);

  return penalty1 + penalty2 + penalty3 + penalty4;
}

function selectBestMask(matrix, version) {
  let bestMatrix = null;
  let bestMaskPattern = 0;
  let bestPenalty = Infinity;

  for (let maskPattern = 0; maskPattern < 8; maskPattern++) {
    const maskedMatrix = applyMask(matrix, maskPattern, version);

    const penalty = calculatePenalty(maskedMatrix);

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMaskPattern = maskPattern;
      bestMatrix = maskedMatrix;
    }
  }

  return {
    matrix: bestMatrix,
    maskPattern: bestMaskPattern,
  };
}

module.exports = {
  applyMask,
  calculatePenalty,
  calculatePenaltyRule1,
  calculatePenaltyRule2,
  calculatePenaltyRule3,
  calculatePenaltyRule4,
  selectBestMask,
};

