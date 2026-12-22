import * as React from 'react';

/**
 * True where there is no real DOM: renderToString on Node, or a server
 * runtime that only stubs `document` (one that is not a Document node). It is
 * a property of the place, not of React's phase: the server snapshot of
 * useSyncExternalStore is also read while the client hydrates, and switching
 * from it to Base UI right after would make React replace the trigger (new
 * nodes, the focus lost). The client renders Base UI from the start, over the
 * same HTML.
 */
export function onServer(): boolean {
  return typeof document === 'undefined' || document.nodeType !== 9;
}

/** The attribute Base UI puts on every tooltip trigger. */
const TRIGGER_ATTR = 'data-base-ui-tooltip-trigger';

/**
 * What a closed Base UI tooltip (`<Tooltip><TooltipTrigger render={…}>…
 * </TooltipTrigger><TooltipContent>…</TooltipContent></Tooltip>`) writes on
 * the server, without Base UI: there nothing opens it, and its root and
 * trigger, with every interaction hook, were a sixth of a table's render.
 *
 * The same HTML, ids included: React derives an id from the shape of the tree
 * above it, so this keeps the shape that matters (a component with an id
 * holding three slots, the third with the trigger and the content, and a
 * trigger with an id of its own). `serverTooltip.test.tsx` checks it against
 * Base UI.
 */
export function ServerTooltip({
  render,
  props,
  children,
}: {
  /** The trigger's element, as in the trigger's `render`. */
  render: React.ReactElement<Record<string, unknown>>;
  /** The DOM props the trigger gets (`className` goes last, as in Base UI). */
  props: Record<string, unknown>;
  children?: React.ReactNode;
}) {
  return (
    <ServerRoot>
      <ServerTrigger render={render} props={props}>
        {children}
      </ServerTrigger>
      {null}
    </ServerRoot>
  );
}

// Tooltip.Root: an id of its own (the popup's), then [handle, interactions, children].
function ServerRoot({ children }: { children: React.ReactNode }) {
  React.useId();
  return [false, false, children];
}

function ServerTrigger({
  render,
  props,
  children,
}: {
  render: React.ReactElement<Record<string, unknown>>;
  props: Record<string, unknown>;
  children?: React.ReactNode;
}) {
  const id = `base-ui-${React.useId()}`;
  const { className, ...rest } = props;
  return React.createElement(
    render.type,
    { ...render.props, id, [TRIGGER_ATTR]: '', ...rest, className },
    children
  );
}
