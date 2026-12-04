import type { ReactNode } from 'react';
import type { Tone } from './tone';

export interface EasyVisionLegendItem {
  label: string;
  tone?: Tone;
  color?: string;
  value?: ReactNode;
}

export interface EasyVisionLegendProps {
  items: EasyVisionLegendItem[];
}

export function EasyVisionLegend({ items }: EasyVisionLegendProps) {
  return (
    <ul className="ev-legend">
      {items.map((item, i) => (
        <li key={i} className="ev-legend-item" data-tone={item.tone ?? 'neutral'}>
          <span
            className="ev-legend-dot"
            aria-hidden="true"
            style={item.color ? { background: item.color } : undefined}
          />
          <span className="ev-legend-label">{item.label}</span>
          {item.value !== undefined && <span className="ev-legend-value">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}
