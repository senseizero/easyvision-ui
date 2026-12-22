import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { TooltipCell } from '../table/TooltipCell';
import { EasyVisionHint } from '../display/EasyVisionHint';

// What TooltipCell and EasyVisionHint rendered before ServerTooltip, verbatim:
// on the server they must write exactly this, ids included.
function BaseUiCell({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <Tooltip open={false} onOpenChange={() => {}}>
      <TooltipTrigger
        delay={300}
        className="ev-table-cell-truncate-inner"
        tabIndex={undefined}
        aria-description={undefined}
        onPointerOver={() => {}}
        onFocus={() => {}}
        render={<div />}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top" style={{ maxWidth: 420 }}>
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

function BaseUiHint({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger
        delay={150}
        className="ev-hint"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        render={<button type="button" />}
      >
        <Info size={16} aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side="top" style={{ maxWidth: 420 }} className="ev-hint-content">
        {children}
      </TooltipContent>
    </Tooltip>
  );
}

// Something inside with ids of its own, linked as a cell's content links them.
function Described({ text }: { text: string }) {
  const id = React.useId();
  const other = React.useId();
  return (
    <span>
      <a href="/x" aria-describedby={id}>
        {text}
      </a>
      <span id={id}>{text}</span>
      <span id={other} />
    </span>
  );
}

type Kit = {
  Cell: (p: { text: string; children: React.ReactNode }) => React.ReactNode;
  Hint: (p: { label: string; children: React.ReactNode }) => React.ReactNode;
};

// A table's worth: rows in a list, a cell with a hint inside, siblings with ids.
function Page({ kit: { Cell, Hint } }: { kit: Kit }) {
  const rows = ['uno', 'dos <b>tres</b>', 'cuatro'];
  return (
    <table>
      <tbody>
        {rows.map((row) => (
          <tr key={row}>
            <td>
              <Cell text={`${row} · fuente`}>
                <Described text={row} />
                <Hint label="Resumen">{row}</Hint>
              </Cell>
            </td>
            <td>
              <Cell text={row}>{row}</Cell>
            </td>
            <td>
              <Hint label="Más">{row}</Hint>
              <Described text={row} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

describe('ServerTooltip', () => {
  // React 18 warns on the server about TooltipCell's layout effect, which is
  // meant for the browser: only that warning is silenced.
  beforeAll(() => {
    const error = console.error;
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      if (!String(args[0]).includes('useLayoutEffect does nothing on the server')) error(...args);
    });
  });
  afterAll(() => vi.restoreAllMocks());

  it('TooltipCell and EasyVisionHint write on the server what Base UI wrote, ids included', () => {
    const before = renderToString(<Page kit={{ Cell: BaseUiCell, Hint: BaseUiHint }} />);
    const after = renderToString(<Page kit={{ Cell: TooltipCell, Hint: EasyVisionHint }} />);
    expect(before).toContain('data-base-ui-tooltip-trigger');
    expect(after).toBe(before);
  });
});
