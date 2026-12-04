// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EasyVisionProgress, type EasyVisionProgressProps } from './EasyVisionProgress';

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

const render = (props: EasyVisionProgressProps) =>
  act(() => root.render(<EasyVisionProgress {...props} />));
const fills = () => [...host.querySelectorAll<HTMLElement>('.ev-progress-fill')];

describe('EasyVisionProgress', () => {
  it('is a progressbar named by label', () => {
    render({ value: 10, max: 20, label: 'Cobertura' });
    const bar = host.querySelector('[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('10');
    expect(bar.getAttribute('aria-valuemax')).toBe('20');
    expect(bar.getAttribute('aria-label')).toBe('Cobertura');
  });

  it('simple bar: fill width and tone from the share', () => {
    render({ value: 10, max: 20 });
    expect(fills()).toHaveLength(1);
    expect(fills()[0].style.width).toBe('50%');
    expect(fills()[0].getAttribute('data-tone')).toBe('warn');
  });

  it('explicit tone wins over the share', () => {
    render({ value: 10, max: 20, tone: 'info' });
    expect(fills()[0].getAttribute('data-tone')).toBe('info');
  });

  it('stacked segments render in order with proportional widths and titles', () => {
    render({
      max: 20,
      segments: [
        { value: 6, tone: 'positive', label: 'Ok' },
        { value: 4, tone: 'warn', label: 'Parcial' },
        { value: 7, tone: 'negative', label: 'Sin' },
        { value: 3, tone: 'neutral', label: 'Pendiente' },
      ],
    });
    expect(fills().map((f) => f.style.width)).toEqual(['30%', '20%', '35%', '15%']);
    expect(fills().map((f) => f.getAttribute('title'))).toEqual([
      'Ok: 6',
      'Parcial: 4',
      'Sin: 7',
      'Pendiente: 3',
    ]);
    expect(host.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('20');
  });

  it('max=0 gives 0% everywhere, never NaN', () => {
    render({ value: 0, max: 0 });
    expect(fills()[0].style.width).toBe('0%');
    render({ max: 0, segments: [{ value: 0, tone: 'info', label: 'a' }] });
    expect(fills()[0].style.width).toBe('0%');
  });

  it('clamps a segment larger than max to 100%', () => {
    render({ max: 20, segments: [{ value: 30, tone: 'info', label: 'a' }] });
    expect(fills()[0].style.width).toBe('100%');
  });

  it('stacked segments never overflow the track together', () => {
    render({
      max: 20,
      segments: [
        { value: 15, tone: 'info', label: 'a' },
        { value: 15, tone: 'warn', label: 'b' },
      ],
    });
    expect(fills().map((f) => f.style.width)).toEqual(['75%', '25%']);
  });

  it('showValue prints the default and the custom text', () => {
    render({ value: 10, max: 20, showValue: true });
    expect(host.querySelector('.ev-progress-value')!.textContent).toBe('10 de 20');
    render({ value: 10, max: 20, showValue: true, formatValue: (v, m) => `${v} of ${m}` });
    expect(host.querySelector('.ev-progress-value')!.textContent).toBe('10 of 20');
  });

  it('prints nothing extra without showValue', () => {
    render({ value: 10, max: 20 });
    expect(host.querySelector('.ev-progress-value')).toBeNull();
  });

  it('a NaN segment never makes aria-valuenow or the value text NaN', () => {
    render({
      max: 20,
      showValue: true,
      segments: [
        { value: 6, tone: 'positive', label: 'a' },
        { value: NaN, tone: 'warn', label: 'b' },
      ],
    });
    expect(host.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('6');
    expect(host.querySelector('.ev-progress-value')!.textContent).toBe('6 de 20');
    expect(fills().map((f) => f.style.width)).toEqual(['30%', '0%']);
  });

  it('max > 0 with all-zero segments gives 0% widths', () => {
    render({
      max: 20,
      segments: [
        { value: 0, tone: 'positive', label: 'a' },
        { value: 0, tone: 'warn', label: 'b' },
      ],
    });
    expect(fills().map((f) => f.style.width)).toEqual(['0%', '0%']);
    expect(host.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('0');
  });
});
