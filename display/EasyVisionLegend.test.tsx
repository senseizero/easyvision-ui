// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EasyVisionLegend } from './EasyVisionLegend';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('EasyVisionLegend', () => {
  it('renders one li per item with its label', () => {
    act(() => root.render(<EasyVisionLegend items={[{ label: 'Total' }, { label: 'Parcial' }]} />));
    const lis = host.querySelectorAll('ul.ev-legend > li');
    expect([...lis].map((l) => l.textContent)).toEqual(['Total', 'Parcial']);
  });

  it('paints the dot with an explicit colour', () => {
    act(() => root.render(<EasyVisionLegend items={[{ label: 'A', color: '#123456' }]} />));
    const dot = host.querySelector('.ev-legend-dot') as HTMLElement;
    expect(dot.style.background).toBe('rgb(18, 52, 86)');
    expect(dot.getAttribute('aria-hidden')).toBe('true');
  });

  it('exposes the tone on the item', () => {
    act(() => root.render(<EasyVisionLegend items={[{ label: 'A', tone: 'positive' }, { label: 'B' }]} />));
    const lis = host.querySelectorAll('li');
    expect(lis[0].getAttribute('data-tone')).toBe('positive');
    expect(lis[1].getAttribute('data-tone')).toBe('neutral');
  });

  it('prints the value after the label', () => {
    act(() => root.render(<EasyVisionLegend items={[{ label: 'Total', value: 12 }]} />));
    expect(host.querySelector('.ev-legend-value')!.textContent).toBe('12');
  });

  it('renders no value element for an item without value', () => {
    act(() => root.render(<EasyVisionLegend items={[{ label: 'Total' }]} />));
    expect(host.querySelector('.ev-legend-value')).toBeNull();
  });

  it('renders an empty list for no items', () => {
    act(() => root.render(<EasyVisionLegend items={[]} />));
    expect(host.querySelectorAll('li')).toHaveLength(0);
  });
});
