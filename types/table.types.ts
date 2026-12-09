import type { ReactNode, Ref } from 'react';
import type { BaseStatefulProps } from './common.types';
import type {
  EasyVisionMultifilterProps,
  MultifilterHandle,
  MultifilterQuery,
} from './multifilter.types';
import type { CreateLoopbackTableFetcherOptions, LoopbackFilter } from '../adapters/loopback';
import type { CreateIngotTableFetcherOptions } from '../adapters/ingot';
import type { ExportCellStyle, ExportCellValue } from './export.types';

export type TableMode = 'local' | 'api';

/**
 * Controls the fallback sorting behavior when a column does not specify
 * `sortable` explicitly:
 *  - `'nonNested'` (default): flat fields sortable, nested (dot-path) fields not.
 *  - `'all'`: every data column sortable, including nested fields.
 *  - `'disabled'`: no data column sortable unless it sets `sortable: true`.
 *
 * Per-column `sortable: true | false` always wins over this default.
 */
export type DefaultSortingMode = 'disabled' | 'nonNested' | 'all';

/**
 * Column definition for EasyVisionTable.
 *
 * Two variants distinguished by `type`:
 *  - `data` (default): maps to a value in the row. `field` is the dot-path used
 *    for both the column ID and value extraction. Sortable by default for flat
 *    fields; nested fields require `sortable: true` to enable sorting.
 *  - `ui`: presentational column with no underlying value. `field` is just a
 *    unique ID. `cell` is required.
 *
 * `cell` receives the row item directly. When omitted on a `data` column, the
 * library renders the resolved value in a standard span.
 */
export type EasyVisionColumn<T> =
  | {
      type?: 'data';
      /** Dot-path to the value (e.g. `"client.name"`). Doubles as the column ID. */
      field: string;
      header: string | ReactNode | ((props: unknown) => ReactNode);
      /** Custom renderer. Receives the row item directly. Omit for default span. */
      cell?: (item: T) => ReactNode;
      /**
       * Force-enable or force-disable sorting. Defaults: flat fields → enabled,
       * nested fields → disabled (because most APIs don't support nested sort).
       */
      sortable?: boolean;
      /**
       * Horizontal alignment of the header and the cells of this column
       * together. Default `'left'`. A score or gauge cell is centred anyway.
       */
      align?: 'left' | 'center' | 'right';
      initiallyHidden?: boolean;
      largeScreensOnly?: boolean;
      /**
       * Fixed column width. Number → pixels; string → any CSS width value
       * (`'200px'`, `'12rem'`, `'min-content'`). When unset, the column grows
       * to fit its content (the table uses `min-w-max`).
       */
      width?: number | string;
      /**
       * Clamp the cell content to a single line with an ellipsis. For the
       * default cell renderer the full text is also exposed via `title=` for
       * a native hover tooltip; for custom `cell` renderers, set your own
       * `title` if you want one.
       *
       * Combine with `width` (or `resizable`) to bound the column — without a
       * width, a `<table>` cell will still expand to fit, defeating truncation.
       */
      /**
       * `columnFit: 'hide'`: higher stays longer when width runs out. Without
       * one, columns drop right to left; the first column and a header-less
       * one (a row's actions) never drop.
       */
      priority?: number;
      /**
       * A column whose text wraps (a title, a name): the narrowest it gets, in
       * px. Its cells break lines, and `columnFit: 'hide'` reserves this much
       * for it instead of its one-line width.
       */
      minWidth?: number;
      truncate?: boolean;
      /**
       * Tooltip for the cell, from the row: a styled popup on hover and
       * keyboard focus of the truncating wrapper of a `truncate` column (e.g.
       * the full text of a clamped title). Returning `undefined` shows none.
       * Replaces the default native title.
       */
      tooltip?: (row: T) => string | undefined;
      /**
       * Allow the user to drag the column's right edge to resize it. The
       * starting width is `width` (or 240px if unset). User-resized widths
       * live in the table slice alongside page / sort / visibility, so they
       * survive unmount when the table is mounted with `persist`.
       */
      resizable?: boolean;
      /**
       * Header text in an exported sheet. Defaults to `header` when it is a
       * plain string, otherwise to `field`.
       */
      exportHeader?: string;
      /**
       * Cell value in an exported sheet. Defaults to the value at `field`,
       * with arrays joined by ", ". Use this to format dates, map codes to
       * labels, or reach into fields the column doesn't render.
       */
      exportValue?: (item: T) => ExportCellValue;
      /**
       * Per-cell styling in an exported sheet. Return ARGB colour strings
       * (alpha first, e.g. 'FFDC2626'). Return undefined to leave the cell
       * unstyled.
       */
      exportStyle?: (value: ExportCellValue, item: T) => ExportCellStyle | undefined;
      /**
       * Include this column in exports. Defaults to true for `data` columns
       * and false for `ui` columns — set it true on a `ui` column alongside an
       * `exportValue` to export a computed column.
       */
      exportable?: boolean;
      /**
       * Written to exports, never drawn: not a table column, not in the column
       * menu (e.g. a URL beside the title). Always exported, whatever the
       * visibility.
       */
      exportOnly?: boolean;
    }
  | {
      type: 'ui';
      /** Unique column ID. */
      field: string;
      header: string | ReactNode | ((props: unknown) => ReactNode);
      cell: (item: T) => ReactNode;
      /**
       * Horizontal alignment of the header and the cells of this column
       * together. Default `'left'`. A score or gauge cell is centred anyway.
       */
      align?: 'left' | 'center' | 'right';
      initiallyHidden?: boolean;
      largeScreensOnly?: boolean;
      /** See data-column docs. */
      width?: number | string;
      /** See data-column docs. */
      truncate?: boolean;
      /** See data-column docs. */
      tooltip?: (row: T) => string | undefined;
      /** See data-column docs. */
      priority?: number;
      /** See data-column docs. */
      minWidth?: number;
      /** See data-column docs. */
      resizable?: boolean;
      /**
       * Header text in an exported sheet. Defaults to `header` when it is a
       * plain string, otherwise to `field`.
       */
      exportHeader?: string;
      /**
       * Cell value in an exported sheet. Defaults to the value at `field`,
       * with arrays joined by ", ". Use this to format dates, map codes to
       * labels, or reach into fields the column doesn't render.
       */
      exportValue?: (item: T) => ExportCellValue;
      /**
       * Per-cell styling in an exported sheet. Return ARGB colour strings
       * (alpha first, e.g. 'FFDC2626'). Return undefined to leave the cell
       * unstyled.
       */
      exportStyle?: (value: ExportCellValue, item: T) => ExportCellStyle | undefined;
      /**
       * Include this column in exports. Defaults to true for `data` columns
       * and false for `ui` columns — set it true on a `ui` column alongside an
       * `exportValue` to export a computed column.
       */
      exportable?: boolean;
      /** See data-column docs. */
      exportOnly?: boolean;
    };

export interface ApiFetchParams {
  page: number;
  itemsPerPage: number;
  sort: { column: string; descending: boolean } | null;
  /** Latest perform-confirmed multifilter query, when a multifilter is bound. */
  filter?: MultifilterQuery;
  /**
   * Hint that only the row id is needed. Set by the table during eager-ids
   * select-all resolution so adapters can shrink the wire payload (e.g.
   * Loopback's `fields: ['id']`, skipping `include`). Adapters that ignore
   * this still work — they just send full rows that the table discards.
   */
  idsOnly?: boolean;
}

export interface ApiFetchResult<T> {
  rows: T[];
  totalCount: number;
}

export type SelectionChange<T = unknown> =
  | { scope: 'page'; ids: string[]; rows: T[] }
  | { scope: 'all'; mode: 'in-memory'; ids: string[]; rows: T[] }
  | { scope: 'all'; mode: 'in-memory-ids'; ids: string[] }
  | { scope: 'all'; mode: 'wildcard'; ids: string[]; exceptIds: string[]; rows: T[] };

export interface TableLabels {
  rowsPerPage: string;
  results: string;
  page: string;
  of: string;
  noData: string;
  loading: string;
  customizeColumns: string;
  selectAllPage: string;
  selectAllAll: string;
  selectedAllBanner: (n: number) => string;
  selectedCountBanner: (n: number) => string;
  clearSelection: string;
  /** A row's checkbox: "Seleccionar" + the row's label (`getRowLabel`). */
  selectRow: string;
  previousPage: string;
  nextPage: string;
  /** Column menu, next to a column `columnFit: 'hide'` hid for lack of width. */
  noRoom: string;
}

export interface EasyVisionTableProps<T> extends BaseStatefulProps {
  columns: EasyVisionColumn<T>[];
  paginationMode?: TableMode;
  orderingMode?: TableMode;
  /**
   * Fallback sorting behavior for columns that don't set `sortable` explicitly.
   * Defaults to `'nonNested'`.
   */
  defaultSorting?: DefaultSortingMode;
  /**
   * What a table that runs out of width does. `'scroll'` (default): it
   * scrolls sideways. `'hide'`: it hides columns by `priority` and brings
   * them back as it widens; the column menu marks them «sin sitio», and the
   * export and the saved visibility never see that hiding.
   */
  columnFit?: 'scroll' | 'hide';

  /** local mode: full dataset; the table slices it. */
  data?: T[];

  /** api mode: server-driven. */
  fetchData?: (params: ApiFetchParams) => Promise<ApiFetchResult<T>>;

  /**
   * Declarative shortcut for LoopBack-backed tables. When set, the table
   * builds its own `fetchData` via `createLoopbackTableFetcher` and forces
   * `paginationMode` / `orderingMode` to `'api'`. Mutually exclusive with
   * an explicit `fetchData`.
   *
   * @example
   *   <EasyVisionTable
   *     id="alerts"
   *     loopback={{
   *       fetchPage: fetchAlertsByFilter,
   *       fetchCount: countAlertsByFilter,
   *       include: [{ relation: 'client' }],
   *       fields: ALERT_FIELDS,
   *       defaultOrder: ['created DESC'],
   *     }}
   *     columns={columns}
   *   />
   */
  loopback?: CreateLoopbackTableFetcherOptions<T>;

  /**
   * Same shortcut for ingot backends (NML v3). The multifilter's mongo-style
   * `where` is translated to ingot operators (`$in`→`inq`, text search →
   * `ilike`…), and the total comes from the page response itself, so
   * `fetchPage` returns `{ rows, totalCount }` with `totalCount` read from
   * the `X-Total-Count` header. Mutually exclusive with `loopback`.
   *
   * @example
   *   <EasyVisionTable
   *     id="documents"
   *     ingot={{
   *       fetchPage: async (filter) => {
   *         const res = await api.get('/documents', { params: { filter: JSON.stringify(filter) } });
   *         return { rows: res.data, totalCount: Number(res.headers['x-total-count']) };
   *       },
   *       include: [{ relation: 'subject' }],
   *       defaultOrder: ['updatedAt DESC'],
   *     }}
   *     columns={columns}
   *   />
   */
  ingot?: CreateIngotTableFetcherOptions<T>;

  /**
   * The order the server applies when no sort is chosen (api mode). Its
   * column shows the arrow and `aria-sort` meanwhile; a click on it turns it
   * around, and coming back to it clears the chosen sort.
   */
  defaultSort?: { column: string; descending: boolean };

  /**
   * Fires after each successful API fetch with the freshly loaded rows and total count.
   * Useful when the page needs to mirror the loaded slice into another store
   * (e.g. a global context for export/selection) without wrapping `fetchData`.
   */
  onDataLoaded?: (rows: T[], totalCount: number) => void;

  /** Declarative bound multifilter — auto-mounted in the toolbar. */
  multifilter?: EasyVisionMultifilterProps;
  /** Forwarded to the bound multifilter; lets callers call `perform()` programmatically. */
  multifilterRef?: Ref<MultifilterHandle>;
  /**
   * Where the multifilter renders. `'above'` (default): a panel over the card.
   * `'toolbar'`: inside the card's toolbar, first in the left section, before
   * `toolbarLeft`, as an inline row (see `EasyVisionMultifilterProps.layout`).
   */
  multifilterPlacement?: 'above' | 'toolbar';
  /**
   * Force a refetch in api mode by changing this value. The table also resets
   * `page` to 1 on change, mirroring the multifilter Buscar semantics. Useful
   * when the page drives its own filter UI separate from a bound multifilter.
   */
  refetchSignal?: unknown;
  /**
   * Like `refetchSignal`, but the page stays: for rows that changed under the
   * same query (an edit, a move), not for a new query.
   */
  reloadSignal?: unknown;
  /** The table's accessible name: what a screen reader says it is. */
  ariaLabel?: string;
  /** What a row is called, for its checkbox's name ("Seleccionar Alerta 2"). */
  getRowLabel?: (row: T) => string;
  /**
   * A row that opens: what does not fit in a cell (a text to read) in a row of
   * its own under it, full width, rendered only while its id is in
   * `expandedIds`. The host owns which are open (toggle them in `onRowClick`
   * or a cell's button).
   */
  renderDetail?: (row: T) => ReactNode;
  expandedIds?: string[];
  /** The detail row's DOM id, for a toggle's `aria-controls`. Default `<id>-detail`. */
  getDetailId?: (rowId: string) => string;
  /** External `where` to merge into every fetch. Used when the page drives its own filter UI. */
  externalFilter?: { where?: Record<string, unknown> };

  /**
   * In local pagination mode, this function decides whether a row passes the
   * current `where` clause (built from the bound multifilter and/or
   * `externalFilter`). Defaults to `matchLoopbackWhere` — a pure evaluator for
   * the LoopBack `where` DSL — so a multifilter authored once works the same
   * locally and against an API.
   *
   * Override to:
   *  - extend matching with domain rules (`(row, where) => matchLoopbackWhere(row, where) && row.isActive`)
   *  - speak a different DSL than LoopBack
   *  - run hand-written predicates that ignore `where` entirely
   *
   * Ignored when `paginationMode` is `'api'` (the server filters there).
   */
  localMatch?: (row: T, where: LoopbackFilter['where'] | undefined) => boolean;

  /**
   * Resolve a stable id for a row. Defaults to `row.id` (cast to string).
   * Override only if your rows don't have a top-level `id` field.
   */
  getRowId?: (row: T) => string;
  itemsPerPage?: number;
  itemsPerPageOptions?: number[];

  /**
   * Controls how the pagination footer is displayed. Independent of
   * `paginationMode` (which decides where slicing happens — local or api).
   *
   * - `'always'` (default): full footer — rows-per-page selector, item count,
   *   page selector + nav. Matches the historical behavior.
   * - `'fixedItemsPerPage'`: rows-per-page selector is hidden (the value is
   *   considered fixed). Item count is always visible. Page selector + nav
   *   appear only when `totalCount > itemsPerPage`. Good for tables where
   *   the page size is a deliberate product choice but you still want
   *   pagination on overflow.
   * - `'fixedTotalItems'`: the footer is not rendered at all. Pair with a
   *   large `itemsPerPage` so every row fits in a single page. Good for
   *   short, naturally-bounded lists (a product's plans, conditions,
   *   periods, …) where pagination is just noise.
   */
  paginationDisplay?: 'always' | 'fixedItemsPerPage' | 'fixedTotalItems';

  enableRowSelection?: boolean;
  selectAllScope?: 'page' | 'all' | 'toggleable';
  /**
   * How to handle "select all matching" (wildcard) selections in api mode.
   *
   * - `'lazy'` (default): emit `{ scope: 'all', mode: 'wildcard', exceptIds }`.
   *   The host page is responsible for materializing the full id list when
   *   needed (typically at action time). Cheap; selection is independent of
   *   row count; column ordering remains free.
   *
   * - `'eager'`: as soon as the user enters wildcard, the table paginates
   *   `fetchData` with the active filter to materialize every matching id
   *   and emits `{ scope: 'all', mode: 'in-memory', ids: [...full] }` once
   *   resolved. While a wildcard selection is active, **column sorting is
   *   locked** (otherwise the captured order would silently desync from
   *   the rendered view). Best for flows that need the full id list up
   *   front (preview, reorder, in-memory transforms before submit).
   *
   * - `'eager-ids'`: like `'eager'` but only materializes ids — row objects
   *   are dropped as they are paginated. Emits
   *   `{ scope: 'all', mode: 'in-memory-ids', ids: [...full] }` (no `rows`).
   *   Same sort lock as `'eager'`. Use when the consumer only needs ids
   *   (bulk action by id, export by id) and carrying every row in memory
   *   is wasteful — e.g. selections of 50k+ rows.
   *
   * Has no effect when `paginationMode === 'local'` (the table already
   * knows the full set in memory).
   */
  selectAllResolution?: 'lazy' | 'eager' | 'eager-ids';
  onSelectionChange?: (event: SelectionChange<T>) => void;

  isLoading?: boolean;
  emptyMessage?: string;
  emptyAction?: ReactNode;

  onRowClick?: (row: T) => void;
  /**
   * Highlight rows independently of selection. Useful for master/detail UIs
   * where the active row should stay marked. Returning `true` adds a `bg-muted/50`
   * tint plus `data-highlighted="true"` on the row for custom styling.
   */
  isRowHighlighted?: (row: T) => boolean;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;

  showColumnVisibility?: boolean;
  /**
   * Cap the table body's height so it scrolls vertically instead of expanding
   * the page when there are many rows per page. Number → pixels; string →
   * any CSS length (`'60vh'`, `'400px'`). The header stays sticky at the top
   * of the scroll container while rows scroll underneath.
   *
   * Use together with horizontal scroll: the same container handles both, so
   * the layout stays consistent (toolbar + clamped scrollable region +
   * pagination footer). When unset, the table grows to its natural height
   * and the page scrolls.
   */
  maxBodyHeight?: number | string;
  labels?: Partial<TableLabels>;
  className?: string;
}

