// @vitest-environment jsdom
/**
 * The client hydrates the HTML that ServerTooltip wrote with Base UI straight
 * away: no mismatch, and the trigger and what it holds keep their nodes,
 * their state and the focus (nothing is mounted twice).
 */
import * as React from 'react';
import { act } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TooltipCell } from '../table/TooltipCell';
import { EasyVisionHint } from '../display/EasyVisionHint';
import { onServer } from './serverTooltip';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let mounts = 0;
let unmounts = 0;
function Probe({ text }: { text: string }) {
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    mounts++;
    return () => {
      unmounts++;
    };
  }, []);
  return (
    <a href="#x" className="probe" onClick={(e) => (e.preventDefault(), setN(n + 1))}>
      {text}:{n}
    </a>
  );
}

function App() {
  return (
    <table>
      <tbody>
        <tr>
          <td>
            <TooltipCell text="full text">
              <Probe text="cell" />
            </TooltipCell>
          </td>
          <td>
            <TooltipCell text="plain">plain text</TooltipCell>
          </td>
          <td>
            <EasyVisionHint label="Info">body</EasyVisionHint>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

/** The server's HTML, written where `document` is what the server has. */
function serverHtml(document: unknown) {
  vi.stubGlobal('document', document);
  try {
    expect(onServer()).toBe(true);
    return renderToString(<App />);
  } finally {
    vi.unstubAllGlobals();
  }
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('hydrating what ServerTooltip wrote', () => {
  // Node has no document; a runtime like goja may stub one that is not a Document.
  it.each([
    ['without a document', undefined],
    ['with a stubbed document', { createElement: () => ({}), querySelector: () => null }],
  ])('%s: Base UI takes it as is', async (_, stub) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = serverHtml(stub);
    expect(onServer()).toBe(false);
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    const nodes = () => [
      ...container.querySelectorAll('.ev-table-cell-truncate-inner, a.probe, button.ev-hint'),
    ];
    const before = nodes();
    const link = container.querySelector<HTMLElement>('a.probe')!;
    link.focus();
    mounts = 0;
    unmounts = 0;
    const recoverable: unknown[] = [];
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <App />, { onRecoverableError: (e) => recoverable.push(e) });
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    const logged = errors.mock.calls
      .map((c) => String(c[0]))
      .filter((m) => !m.includes('useLayoutEffect does nothing on the server'));
    errors.mockRestore();

    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(before).toHaveLength(4);
    expect(nodes()).toEqual(before);
    expect(document.activeElement).toBe(link);
    expect([mounts, unmounts]).toEqual([1, 0]);
    // Hydrated: the link's own state works.
    act(() => link.click());
    expect(link.textContent).toBe('cell:1');
    act(() => root.unmount());
  });
});
