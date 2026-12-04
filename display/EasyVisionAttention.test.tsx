// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EasyVisionAttention } from './EasyVisionAttention';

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

describe('EasyVisionAttention', () => {
  it('renders nothing at all when count is 0 or less', () => {
    act(() => root.render(<EasyVisionAttention count={0} label="fallidas" />));
    expect(host.innerHTML).toBe('');
    act(() => root.render(<EasyVisionAttention count={-2} label="fallidas" />));
    expect(host.innerHTML).toBe('');
  });

  it('renders nothing for a NaN count', () => {
    act(() => root.render(<EasyVisionAttention count={NaN} label="fallidas" />));
    expect(host.innerHTML).toBe('');
  });

  it('renders nothing for an infinite count', () => {
    act(() => root.render(<EasyVisionAttention count={Infinity} label="fallidas" />));
    expect(host.innerHTML).toBe('');
  });

  it('shows count and label, negative by default, with the "!" hidden from assistive tech', () => {
    act(() => root.render(<EasyVisionAttention count={4} label="fallidas" />));
    const el = host.querySelector('.ev-attention')!;
    expect(el.tagName).toBe('SPAN');
    expect(el.getAttribute('data-tone')).toBe('negative');
    expect(el.textContent).toBe('!4fallidas');
    const bang = el.querySelector('[aria-hidden="true"]')!;
    expect(bang.textContent).toBe('!');
    expect(el.getAttribute('title')).toBe('4 fallidas');
  });

  it('takes the tone it is given', () => {
    act(() => root.render(<EasyVisionAttention count={7} label="por validar" tone="warn" />));
    expect(host.querySelector('.ev-attention')!.getAttribute('data-tone')).toBe('warn');
  });

  it('is a link with href', () => {
    act(() => root.render(<EasyVisionAttention count={4} label="fallidas" href="/x" />));
    const a = host.querySelector('a.ev-attention')!;
    expect(a.getAttribute('href')).toBe('/x');
  });

  it('is a button with onClick, which fires', () => {
    const onClick = vi.fn();
    act(() => root.render(<EasyVisionAttention count={4} label="fallidas" onClick={onClick} />));
    const b = host.querySelector('button.ev-attention') as HTMLButtonElement;
    expect(b.type).toBe('button');
    act(() => b.click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
