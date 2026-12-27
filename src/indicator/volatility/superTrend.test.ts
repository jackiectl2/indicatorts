// Copyright (c) 2022-2026 The Indicator Authors. All rights reserved.
// https://github.com/cinar/indicatorts

import { describe, it, expect } from 'vitest';
import { join } from 'path';
import { assertColumn, readCsv } from '../../testing/csv';
import { superTrend } from './superTrend';

describe('Super Trend', () => {
  // With period 1, the ATR is the true range itself.
  const config = { period: 1, multiplier: 1 };

  it('should switch bands when the close crosses them', () => {
    const highs = [11, 11, 11, 11, 30, 31];
    const lows = [9, 9, 9, 9, 28, 29];
    const closings = [10, 10, 5, 10, 29, 30];
    const actual = superTrend(highs, lows, closings, config);
    // Bar 1: bands 12 and 8. Bar 2 closes at 5, below the lower band, so the
    // result switches to the upper band. Bar 4 closes above it at 29 and
    // switches back to the lower band.
    expect(actual).toStrictEqual([NaN, 8, 12, 12, 9, 28]);
  });

  it('should restart on the lower band after a gap in the price series', () => {
    const highs = [11, 11, 5, NaN, 5, 5, 5];
    const lows = [9, 9, 3, NaN, 3, 3, 3];
    const closings = [10, 10, 4, NaN, 4, 4, 4];

    // The drop to 4 switches to the upper band. After the gap, the
    // first complete range is 5 - 3, so the lower band starts at 4 - 2.
    expect(superTrend(highs, lows, closings, config)).toStrictEqual([
      NaN,
      8,
      11,
      NaN,
      NaN,
      2,
      2,
    ]);
  });

  it('should leave a missing close and the next true range NaN', () => {
    const highs = [11, 11, 11, 11, 11];
    const lows = [9, 9, 9, 9, 9];
    const closings = [10, 10, NaN, 10, 10];

    expect(superTrend(highs, lows, closings, config)).toStrictEqual([
      NaN,
      8,
      NaN,
      NaN,
      8,
    ]);
  });

  it('should return NaN when there is no full window', () => {
    expect(superTrend([1], [1], [1])).toStrictEqual([NaN]);
  });

  it('should throw on mismatched lengths', () => {
    expect(() => superTrend([1], [1, 2], [1])).toThrow();
  });

  it('should match the reference data', () => {
    // Expected values from the Go version of this library,
    // github.com/cinar/indicator (commit 18a0b93), run on the same prices.
    const data = readCsv(join(__dirname, 'testdata/superTrend.csv'));
    assertColumn(superTrend(data.high, data.low, data.close), data.superTrend);
  });
});
