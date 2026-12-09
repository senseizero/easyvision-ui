// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EasyVisionTable } from './EasyVisionTable';
import { easyVisionRegistry } from '../store/registry';
import type { EasyVisionColumn } from '../types/table.types';
import type { MultifilterConfig } from '../types/multifilter.types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Row = { id: string; a: string };
const ROWS: Row[] = [{ id: '1', a: 'Ada' }];
const COLUMNS: EasyVisionColumn<Row>[] = [{ field: 'a', header: 'Alpha' }];
const CONFIG: MultifilterConfig = {
  fields: [
    { id: 'q', type: 'text', label: 'Buscar', field: 'a', prominent: true, pinned: true },
    { id: 'n', type: 'text', label: 'Nombre', field: 'a' },
  ],
};

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  easyVisionRegistry.setState({ slices: {} } as never);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const draw = async (props: Record<string, unknown> = {}) => {
  act(() =>
    root.render(<EasyVisionTable<Row> id="t" data={ROWS} columns={COLUMNS} {...props} />),
  );
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
};

describe('multifilterPlacement', () => {
  it("default 'above': multifilter outside the card, panel layout", async () => {
    await draw({ multifilter: { id: 'mf', config: CONFIG } });
    expect(host.querySelector('.ev-table-multifilter')).not.toBeNull();
    expect(host.querySelector('.ev-table-card .ev-mf-panel')).toBeNull();
    expect(host.querySelector('.ev-mf-panel')!.getAttribute('data-layout')).toBe('panel');
  });

  it("'toolbar': multifilter inside the card toolbar, first in the left section, inline", async () => {
    await draw({
      multifilterPlacement: 'toolbar',
      toolbarLeft: <span data-testid="shortcut">x</span>,
      multifilter: { id: 'mf', config: CONFIG },
    });
    expect(host.querySelector('.ev-table-multifilter')).toBeNull();
    const left = host.querySelector('.ev-table-card .ev-table-toolbar .ev-table-toolbar-section')!;
    const panel = left.querySelector('.ev-mf-panel')!;
    expect(panel.getAttribute('data-layout')).toBe('inline');
    const shortcut = left.querySelector('[data-testid=shortcut]')!;
    expect(panel.compareDocumentPosition(shortcut) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('caller layout wins over the inline default', async () => {
    await draw({
      multifilterPlacement: 'toolbar',
      multifilter: { id: 'mf', config: CONFIG, layout: 'panel' },
    });
    expect(host.querySelector('.ev-mf-panel')!.getAttribute('data-layout')).toBe('panel');
  });

  it('inline add button shows its label; panel one does not', async () => {
    await draw({ multifilterPlacement: 'toolbar', multifilter: { id: 'mf', config: CONFIG } });
    expect(host.querySelector('.ev-mf-add-btn')!.textContent).toContain('Añadir filtro');
    await draw({ multifilter: { id: 'mf', config: CONFIG } });
    expect(host.querySelector('.ev-mf-add-btn')!.textContent).toBe('');
  });

  it('without a multifilter nor toolbar content, no toolbar even in toolbar placement', async () => {
    await draw({ multifilterPlacement: 'toolbar', showColumnVisibility: false });
    expect(host.querySelector('.ev-table-toolbar')).toBeNull();
  });

  it("'above' with a multifilter and nothing else: no toolbar (today's rendering)", async () => {
    await draw({ multifilter: { id: 'mf', config: CONFIG }, showColumnVisibility: false });
    expect(host.querySelector('.ev-table-toolbar')).toBeNull();
  });

  it("'toolbar' with a multifilter that has nothing to show leaves no empty panel", async () => {
    await draw({
      multifilterPlacement: 'toolbar',
      toolbarLeft: <span>x</span>,
      multifilter: { id: 'mf', config: { fields: [] }, editable: false },
    });
    expect(host.querySelector('.ev-mf-panel')).toBeNull();
    expect(host.querySelector('.ev-table-toolbar-section')!.children.length).toBe(1);
  });

  it("'toolbar': search, chip field and toolbarLeft all sit in the left section's flex container", async () => {
    await draw({
      multifilterPlacement: 'toolbar',
      toolbarLeft: <span data-testid="shortcut">x</span>,
      multifilter: { id: 'mf', config: CONFIG },
    });
    const left = host.querySelector('.ev-table-toolbar-section')!;
    const flexItems = (el: Element): Element[] =>
      [...el.children].flatMap((c) =>
        c.matches('[data-mf-layout="inline"], .ev-mf-panel, .ev-mf-row') ? flexItems(c) : [c],
      );
    const items = flexItems(left);
    for (const sel of ['.ev-mf-search-slot', '.ev-mf-add-btn', '[data-testid=shortcut]']) {
      expect(items.some((el) => el.matches(sel))).toBe(true);
    }
    expect(left.querySelector('[data-mf-layout="inline"]')).not.toBeNull();
  });
});
