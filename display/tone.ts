export type Tone = 'positive' | 'negative' | 'neutral' | 'info' | 'warn' | 'critical';

/** Tone for a 0..1 share: >= 0.8 positive, >= 0.5 warn, else negative (NaN included). */
export function toneForShare(share: number): 'positive' | 'warn' | 'negative' {
  if (share >= 0.8) return 'positive';
  if (share >= 0.5) return 'warn';
  return 'negative';
}
