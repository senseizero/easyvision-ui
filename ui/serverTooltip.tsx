import * as React from 'react';

const subscribe = () => () => {};

/**
 * True while React renders on the server (renderToString and the like) or
 * hydrates what the server wrote: only then does it read the server snapshot.
 */
export function useIsServerRender(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => false,
    () => true
  );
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
