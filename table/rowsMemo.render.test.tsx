// @vitest-environment jsdom
/**
 * The rows draw again only when something they show changes: not when the
 * table renders again for itself (the fit pins a width, the toolbar changes).
 * Each cell counts its renders.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EasyVisionTable } from './EasyVisionTable';
import { easyVisionRegistry } from '../store/registry';
import type { EasyVisionColumn } from '../types/table.types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Row = { id: string; a: string; b: string };
const ROWS: Row[] = [
  { id: '1', a: 'Ada', b: 'Bletchley' },
  { id: '2', a: 'Alan', b: 'Turing' },
];

let renders = 0;
const columnsWith = (suffix = ''): EasyVisionColumn<Row>[] => [
  {
    field: 'a',
    header: 'Alpha',
    cell: (row) => {
      renders++;
      return `${row.a}${suffix}`;
    },
  },
  { field: 'b', header: 'Beta', truncate: true, tooltip: (row) => row.b },
];
const COLUMNS = columnsWith();

let fireResize: () => void = () => {};
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  renders = 0;
  // A measured table (jsdom measures 0): the fit pins the widths it reads.
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('easyvision-table-scroll') ? 1000 : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.getAttribute('data-field') ? 120 : 0;
    },
  });
  const callbacks: (() => void)[] = [];
  fireResize = () => callbacks.forEach((cb) => cb());
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        callbacks.push(cb);
      }
      observe() {}
      disconnect() {}
    }
  );
  easyVisionRegistry.setState({ slices: {} } as never);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  document.body.innerHTML = '';
  // @ts-expect-error back to jsdom's own (absent) getters
  delete HTMLElement.prototype.clientWidth;
  // @ts-expect-error idem
  delete HTMLElement.prototype.offsetWidth;
  vi.unstubAllGlobals();
});

const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });

async function draw(props: Partial<Parameters<typeof EasyVisionTable<Row>>[0]> = {}) {
  act(() =>
    root.render(
      <EasyVisionTable<Row>
        id="t"
        data={ROWS}
        columns={COLUMNS}
        columnFit="hide"
        enableRowSelection
        {...props}
      />
    )
  );
  await flush();
}

const cells = () => [...document.querySelectorAll('tbody td')].map((td) => td.textContent);

describe('rows', () => {
  it('draw once per row: the fit pinning widths and a resize do not draw them again', async () => {
    await draw();
    expect(document.querySelector('th[data-field="a"]')?.getAttribute('style')).toContain('120px');
    expect(renders).toBe(2);
    act(() => fireResize());
    await flush();
    expect(renders).toBe(2);
  });

  it('nor does a new toolbar with the same columns and data', async () => {
    await draw();
    await draw({ toolbarRight: <span>otra</span> });
    expect(document.body.textContent).toContain('otra');
    expect(renders).toBe(2);
  });

  it('draw again with new columns, new data or a new selection', async () => {
    await draw();
    await draw({ columns: columnsWith('!') });
    expect(cells()).toContain('Ada!');
    expect(renders).toBe(4);

    await draw({ columns: columnsWith('!'), data: [{ id: '3', a: 'Grace', b: 'Hopper' }] });
    expect(cells()).toContain('Grace!');

    act(() =>
      easyVisionRegistry
        .getState()
        .patch('t-table', { selection: { ids: { '3': true }, scope: 'page' } } as never)
    );
    await flush();
    expect(document.querySelector('tbody tr')?.getAttribute('data-state')).toBe('selected');
  });
});
