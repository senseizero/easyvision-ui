import { toneForShare, type Tone } from './tone';

export interface EasyVisionProgressSegment {
  value: number;
  tone: Tone;
  label: string;
}

export interface EasyVisionProgressProps {
  value?: number;
  max: number;
  segments?: EasyVisionProgressSegment[];
  tone?: Tone;
  showValue?: boolean;
  label?: string;
  formatValue?: (value: number, max: number) => string;
}

const finite = (v: number): number => (Number.isFinite(v) ? Math.max(0, v) : 0);

const percent = (value: number, max: number, room = 100): number => {
  const p = max > 0 ? (value / max) * 100 : 0;
  return Number.isFinite(p) ? Math.min(Math.max(p, 0), room) : 0;
};

export function EasyVisionProgress({
  value = 0,
  max,
  segments,
  tone,
  showValue = false,
  label,
  formatValue = (v, m) => `${v} de ${m}`,
}: EasyVisionProgressProps) {
  const total = segments ? segments.reduce((sum, s) => sum + finite(s.value), 0) : value;
  let used = 0;
  const parts = segments
    ? segments.map((s) => {
        const width = percent(s.value, max, 100 - used);
        used += width;
        return { width, tone: s.tone, title: `${s.label}: ${s.value}` };
      })
    : [{ width: percent(value, max), tone: tone ?? toneForShare(max > 0 ? value / max : 0), title: undefined }];
  return (
    <span className="ev-progress">
      <span
        className="ev-progress-track"
        role="progressbar"
        aria-valuenow={total}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        {parts.map((p, i) => (
          <span
            key={i}
            className="ev-progress-fill"
            data-tone={p.tone}
            style={{ width: `${p.width}%` }}
            title={p.title}
          />
        ))}
      </span>
      {showValue && <span className="ev-progress-value">{formatValue(total, max)}</span>}
    </span>
  );
}
