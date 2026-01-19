'use strict';

function isFunctionalPattern(matrix, x, y, version = 1) {
  const size = matrix.size;

  // Finder patterns (3 угла)
  if (x < 9 && y < 9) {
    return true;
  }
  if (x >= size - 8 && y < 9) {
    return true;
  }
  if (x < 9 && y >= size - 8) {
    return true;
  }

  // Timing patterns
  if (y === 6 && x >= 8 && x < size - 8) {
    return true;
  }
  if (x === 6 && y >= 8 && y < size - 8) {
    return true;
  }

  // Format info areas (размещаются ПОСЛЕ данных,
  // но защищаем их от размещения данных)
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

  // Version info areas (только для версий >= 7)
  if (version >= 7) {
    if (x >= size - 11 && x < size - 8 && y < 6) {
      return true;
    }
    if (x < 6 && y >= size - 11 && y < size - 8) {
      return true;
    }
  }

  // Dark module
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

  // Начинаем с правого нижнего угла
  let x = size - 1;
  let y = size - 1;
  let goingUp = true;

  while (codewordIndex < codewords.length) {
    // Проверяем, является ли текущая позиция функциональной
    const isFunctional =
      isFunctionalPattern(result, x, y, version) ||
      isInAlignmentPatternArea(result, x, y, version);

    if (!isFunctional && result.isValid(x, y)) {
      // Размещаем бит данных
      const codeword = codewords[codewordIndex];
      const bit = (codeword >> (7 - bitIndex)) & 1;
      result = result.set(x, y, bit);

      bitIndex++;
      if (bitIndex >= 8) {
        bitIndex = 0;
        codewordIndex++;
      }
    }

    // Перемещаемся к следующей позиции
    let nextX = x;
    let nextY = y;
    let nextGoingUp = goingUp;

    if (goingUp) {
      // Движемся вверх
      nextY = y - 1;
      if (nextY < 0) {
        // Достигли верха - переходим на соседнюю колонку слева
        nextX = x - 1;
        nextGoingUp = false;
        // Пропускаем колонку timing pattern (x=6)
        if (nextX === 6) {
          nextX = 5;
        }
        if (nextX < 0) {
          // Достигли левого края пары - переходим на следующую пару
          nextX = x - 2;
          // Пропускаем колонку timing pattern (x=6)
          if (nextX === 6) {
            nextX = 5;
          }
          if (nextX < 0) {
            // Достигли левого края матрицы - завершаем
            break;
          }
          // Начинаем снизу новой пары
          nextY = size - 1;
        } else {
          // Остаемся в той же паре, начинаем снизу другой колонки
          nextY = size - 1;
        }
      }
    } else {
      // Движемся вниз
      nextY = y + 1;
      if (nextY >= size) {
        // Достигли низа - переходим на соседнюю колонку слева
        nextX = x - 1;
        nextGoingUp = true;
        // Пропускаем колонку timing pattern (x=6)
        if (nextX === 6) {
          nextX = 5;
        }
        if (nextX < 0) {
          // Достигли левого края пары - переходим на следующую пару
          nextX = x - 2;
          // Пропускаем колонку timing pattern (x=6)
          if (nextX === 6) {
            nextX = 5;
          }
          if (nextX < 0) {
            // Достигли левого края матрицы - завершаем
            break;
          }
          // Начинаем сверху новой пары
          nextY = 0;
        } else {
          // Остаемся в той же паре, начинаем сверху другой колонки
          nextY = 0;
        }
      }
    }

    // Обновляем позицию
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


