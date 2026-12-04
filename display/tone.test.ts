import { describe, expect, it } from 'vitest';
import { toneForShare } from './tone';

describe('toneForShare', () => {
  it.each([
    [0.8, 'positive'],
    [1, 'positive'],
    [0.79, 'warn'],
    [0.5, 'warn'],
    [0.49, 'negative'],
    [0, 'negative'],
    [NaN, 'negative'],
  ] as const)('%s -> %s', (share, tone) => {
    expect(toneForShare(share)).toBe(tone);
  });
});
