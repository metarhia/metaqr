'use strict';

function isFunctionalPattern(matrix, x, y) {
  const size = matrix.size;

  if (x < 9 && y < 9) {
    return true;
  }
  if (x >= size - 8 && y < 9) {
    return true;
  }
  if (x < 9 && y >= size - 8) {
    return true;
  }

  if (y === 6 && x >= 8 && x < size - 8) {
    return true;
  }
  if (x === 6 && y >= 8 && y < size - 8) {
    return true;
  }

  if (y === 8 && x < 9 && x !== 6) {
    return true;
  }
  if (x === 8 && y < 9 && y !== 6) {
    return true;
  }
  if (y === 8 && x >= size - 8) {
    return true;
  }
  if (x === 8 && y >= size - 8) {
    return true;
  }

  if (x >= size - 11 && x < size - 8 && y < 6) {
    return true;
  }
  if (x < 6 && y >= size - 11 && y < size - 8) {
    return true;
  }

  if (x === 8 && y === size - 8) {
    return true;
  }

  return false;
}

function isInAlignmentPatternArea(matrix, x, y, version) {
  if (version === 1) {
    return false;
  }

  const { Spec } = require('../spec.js');
  const centers = Spec.getAlignmentCenters(version);
  if (!centers || centers.length === 0) {
    return false;
  }

  const size = matrix.size;

  for (const centerY of centers) {
    for (const centerX of centers) {
      if (centerX < 9 && centerY < 9) {
        continue;
      }
      if (centerX >= size - 8 && centerY < 9) {
        continue;
      }
      if (centerX < 9 && centerY >= size - 8) {
        continue;
      }

      if (
        x >= centerX - 2 &&
        x <= centerX + 2 &&
        y >= centerY - 2 &&
        y <= centerY + 2
      ) {
        return true;
      }
    }
  }

  return false;
}

function zigzagPlacement(matrix, codewords, version) {
  const size = matrix.size;
  let result = matrix;
  let codewordIndex = 0;
  let bitIndex = 0;

  let x = size - 1;
  let y = size - 1;
  let goingUp = true;

  while (codewordIndex < codewords.length) {
    if (result.isValid(x, y)) {
      const isFunctional =
        isFunctionalPattern(result, x, y) ||
        isInAlignmentPatternArea(result, x, y, version);

      if (!isFunctional) {
        const codeword = codewords[codewordIndex];
        const bit = (codeword >> (7 - bitIndex)) & 1;

        result = result.set(x, y, bit);

        bitIndex++;
        if (bitIndex >= 8) {
          bitIndex = 0;
          codewordIndex++;
        }
      }
    }

    let nextX = x;
    let nextY = y;
    let nextGoingUp = goingUp;

    if (goingUp) {
      nextY = y - 1;
      if (
        nextY < 0 ||
        (result.isValid(nextX, nextY) &&
          (isFunctionalPattern(result, nextX, nextY) ||
            isInAlignmentPatternArea(result, nextX, nextY, version)))
      ) {
        nextX = x - 1;
        nextGoingUp = false;
        if (nextX === 6) {
          nextX--;
        }
        if (nextX < 0) {
          break;
        }
        nextY = y;
      }
    } else {
      nextY = y + 1;
      if (
        nextY >= size ||
        (result.isValid(nextX, nextY) &&
          (isFunctionalPattern(result, nextX, nextY) ||
            isInAlignmentPatternArea(result, nextX, nextY, version)))
      ) {
        nextX = x - 2;
        if (nextX === 6) {
          nextX--;
        }
        if (nextX < 0) {
          break;
        }
        nextGoingUp = true;
        nextY = y;
      }
    }

    x = nextX;
    y = nextY;
    goingUp = nextGoingUp;
  }

  return result;
}

module.exports = {
  isFunctionalPattern,
  isInAlignmentPatternArea,
  zigzagPlacement,
};

