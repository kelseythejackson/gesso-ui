import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { LocalizeController } from '../../internal/localize.js';
import { syncScrollStop } from '../../internal/scroll-region.js';
import { cellStyles, styles } from './table.styles.js';

/** A sort direction (decision E); `none` when no column is sorted. */
export type GsTableSortDirection = 'ascending' | 'descending' | 'none';

/** Detail of `gs-before-sort` and `gs-sort` (decision D). */
export interface GsTableSortEventDetail {
  /** The sorted column: its header cell's index in the header row. */
  column: number;
  /** The header cell of that column. */
  header: HTMLTableCellElement;
  /** The direction being applied. */
  direction: Exclude<GsTableSortDirection, 'none'>;
}

/** The direction icons (decision C): different shapes, in `currentColor`, never in the name. */
const ICONS: Record<GsTableSortDirection, string> = {
  ascending:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3"/><path d="M4 7l4-4 4 4"/></svg>',
  descending:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v10"/><path d="M4 9l4 4 4-4"/></svg>',
  none: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l3-3 3 3"/><path d="M5 10l3 3 3-3"/></svg>',
};

/** Roots (the document, or shadow roots) that already have the cell stylesheet (decision B). */
const styledRoots = new WeakSet<Document | ShadowRoot>();
let cellSheet: CSSStyleSheet | null = null;

/**
 * Adopts the cell stylesheet into `root` once: shadow styles can't reach the author's slotted
 * cells, so the table's own root gets one zero-specificity sheet (decision B). Appended after the
 * root's own adopted sheets.
 */
function adoptCellStyles(root: Node): void {
  if (!(root instanceof Document || root instanceof ShadowRoot)) return;
  if (styledRoots.has(root)) return;
  styledRoots.add(root);
  if (!cellSheet) {
    cellSheet = new CSSStyleSheet();
    cellSheet.replaceSync(cellStyles.cssText);
  }
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, cellSheet];
}

/** Warnings already given on this page, so each is logged once (as Card's). */
const warned = new Set<string>();
function warnOnce(key: string, message: string): void {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
}

/**
 * The header row that holds the sort buttons: the last row of the `<thead>`, else the first row
 * of the table.
 */
function headerRow(table: HTMLTableElement): HTMLTableRowElement | null {
  const head = table.tHead;
  if (head && head.rows.length > 0) return head.rows[head.rows.length - 1];
  return table.rows[0] ?? null;
}

/** A cell's sort value (decision E): its `data-sort-value`, else its trimmed text. */
function sortValue(cell: HTMLTableCellElement | undefined): string {
  if (!cell) return '';
  return (cell.dataset.sortValue ?? cell.textContent ?? '').trim();
}

/**
 * A number from a sort value (decision E): grouping separators and spaces removed, then
 * `Number()`. Not a number (or empty) gives `null`, which sorts with the empty values.
 */
function sortNumber(value: string): number | null {
  const cleaned = value.replace(/[\s,_'\u2019\u00a0\u202f]/g, '');
  if (cleaned === '') return null;
  const n = Number(cleaned);
  return Number.isNaN(n) ? null : n;
}

/** Dispatches `gs-before-sort` (cancelable) or `gs-sort`. A module function, as the others. */
function dispatchSort(
  host: HTMLElement,
  type: 'gs-before-sort' | 'gs-sort',
  detail: GsTableSortEventDetail,
): boolean {
  return host.dispatchEvent(
    new CustomEvent<GsTableSortEventDetail>(type, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: type === 'gs-before-sort',
    }),
  );
}

/** The element with focus, through shadow roots. */
function deepActiveElement(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/**
 * A native data table with sortable columns and a scroll container every keyboard can use. The
 * author writes one `<table>` inside it, which stays in the light DOM with all its native
 * semantics (table.spec.md decision A). Implements the WAI-ARIA APG Table pattern and its
 * Sortable Table example: a `<button>` in each `th[data-sort]`, and `aria-sort` on the sorted
 * column's header only (decision C).
 *
 * @summary Table. Spec: src/components/table/table.spec.md
 *
 * @slot - One native `<table>`, with a `<caption>` that names it. Mark sortable columns with `data-sort` (or `data-sort="number"`) on their `<th>`.
 *
 * @attr {boolean} striped - Zebra rows.
 * @attr {boolean} compact - Less cell padding.
 * @attr {boolean} sticky-header - The header row stays in view; the container gets a maximum height.
 * @prop {number} sortColumn - The sorted column (its header's index in the header row), or -1. Read-only.
 * @prop {'ascending' | 'descending' | 'none'} sortDirection - The sort direction. Read-only.
 * @prop {(header: string, direction: 'ascending' | 'descending') => string} sortFormatter - The words of the status after a user sort. Default: the locale's `sortedBy` term ("Sorted by Age, ascending" in English).
 * @prop {HTMLTableElement | null} table - The slotted table. Read-only.
 *
 * @fires {CustomEvent<GsTableSortEventDetail>} gs-before-sort - The user asked to sort a column, before anything changes. Cancelable: cancel it to sort the data yourself, then call `sort()`. `detail: { column, header, direction }`.
 * @fires {CustomEvent<GsTableSortEventDetail>} gs-sort - The rows were sorted and `aria-sort` set, after a user sort. `detail: { column, header, direction }`.
 *
 * @cssprop --gs-table-fg - Cell text. Falls back to `--gs-color-text`.
 * @cssprop --gs-table-bg - Table background. Falls back to `--gs-color-surface`.
 * @cssprop --gs-table-header-fg - Header text. Falls back to `--gs-color-text`.
 * @cssprop --gs-table-header-bg - Header cells; Canvas in forced colors. Falls back to `--gs-color-surface-raised`.
 * @cssprop --gs-table-stripe-bg - Every other body row with `striped`. Falls back to `--gs-color-surface-raised`.
 * @cssprop --gs-table-caption-fg - The caption. Falls back to `--gs-color-text`.
 * @cssprop --gs-table-border-color - Row and header borders; CanvasText in forced colors. Falls back to `--gs-color-border-subtle`.
 * @cssprop --gs-table-border-width - Those borders. Falls back to `--gs-border-width`.
 * @cssprop --gs-table-cell-padding-block - Cell padding. Falls back to `--gs-space-2` (`--gs-space-1` with `compact`).
 * @cssprop --gs-table-cell-padding-inline - Cell padding. Falls back to `--gs-space-3` (`--gs-space-2` with `compact`).
 * @cssprop --gs-table-max-block-size - The container's height with `sticky-header`. Falls back to `--gs-size-table` (24rem).
 * @cssprop --gs-table-radius - The container's corners. Falls back to `--gs-radius-control`.
 * @cssprop --gs-table-sort-icon-size - The sort direction icon. Falls back to `--gs-control-size`.
 * @cssprop --gs-table-focus-ring-color - The container's and the sort buttons' focus ring. Falls back to `--gs-focus-ring-color`.
 * @cssprop --gs-table-focus-ring-width - Its width. Falls back to `--gs-focus-ring-width`.
 * @cssprop --gs-table-focus-ring-offset - The container's ring offset. Falls back to `--gs-focus-ring-offset`.
 *
 * @csspart scroller - The scroll container: draws the focus ring and is a named region while it scrolls with nothing focusable inside.
 * @csspart status - The visually hidden sort status.
 */
@customElement('gs-table')
export class GsTable extends LitElement {
  static override styles = styles;

  /** Zebra rows (decision J). */
  @property({ type: Boolean, reflect: true }) striped = false;

  /** Less cell padding (decision J). */
  @property({ type: Boolean, reflect: true }) compact = false;

  /** The header row stays in view; the container gets a maximum height (decision I). */
  @property({ type: Boolean, reflect: true, attribute: 'sticky-header' }) stickyHeader = false;

  /** The status words after a user sort (decision F). */
  @property({ attribute: false }) sortFormatter?: (
    header: string,
    direction: Exclude<GsTableSortDirection, 'none'>,
  ) => string;

  /** Built-in text in the element's language (docs/localization.spec.md). */
  private readonly localize = new LocalizeController(this);

  /** The sorted column's index in the header row, or -1. Set by sorting (Stage 5). */
  private sortedColumn = -1;
  private sortedDirection: GsTableSortDirection = 'none';

  /** Set once the sort state comes from code or a user, so markup's `aria-sort` no longer applies. */
  private sortTouched = false;

  /** The table whose headers are enhanced and whose changes are watched. */
  private watchedTable: HTMLTableElement | null = null;

  /** Rows, cells, and `data-sort` changing in the author's table (decision C). */
  private readonly mutationObserver = new MutationObserver(() => this.syncTable());

  /** The container or the table changing size (decision H). */
  private readonly resizeObserver =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this.syncScroller());

  /** The sorted column (its header's index in the header row), or -1. */
  get sortColumn(): number {
    return this.sortedColumn;
  }

  /** The sort direction, or `'none'`. */
  get sortDirection(): GsTableSortDirection {
    return this.sortedDirection;
  }

  /** The slotted table: the first `<table>` child. */
  get table(): HTMLTableElement | null {
    return this.querySelector(':scope > table');
  }

  /**
   * Sorts the body rows by `column` (a header cell's index in the header row) and sets
   * `aria-sort`, without events (decision K). A page that sorts its own data calls it afterwards so
   * the headers follow; the rows, already in order, stay put (the sort is stable).
   */
  sort(column: number, direction: Exclude<GsTableSortDirection, 'none'> = 'ascending'): void {
    this.sortTouched = true;
    this.sortedColumn = column;
    this.sortedDirection = direction;
    this.sortRows(column, direction);
    this.syncHeaders();
  }

  /** Removes the sort state (`aria-sort`) and leaves the rows as they are, without events. */
  clearSort(): void {
    this.sortTouched = true;
    this.sortedColumn = -1;
    this.sortedDirection = 'none';
    this.syncHeaders();
  }

  /** The table's language, for comparing text (decision E). */
  private get language(): string | undefined {
    const lang = this.table?.closest('[lang]')?.getAttribute('lang');
    return lang || undefined;
  }

  /**
   * Reorders the rows of each `<tbody>` by `column` (decision D, E). Header and footer rows never
   * move. A body with a cell spanning rows isn't reordered (a warning). Empty values go last in
   * both directions; the sort is stable. Rows move with `moveBefore()` where it exists, which
   * keeps focus inside them; otherwise focus lost from a moved row is put back (decision M).
   */
  private sortRows(column: number, direction: Exclude<GsTableSortDirection, 'none'>): void {
    const table = this.table;
    if (!table) return;
    const header = headerRow(table)?.cells[column];
    const numeric = header?.getAttribute('data-sort') === 'number';
    const collator = new Intl.Collator(this.language, { numeric: true, sensitivity: 'base' });
    const sign = direction === 'ascending' ? 1 : -1;
    const active = deepActiveElement();
    for (const body of table.tBodies) {
      const rows = [...body.rows];
      if (rows.some((row) => [...row.cells].some((cell) => cell.rowSpan > 1))) {
        warnOnce(
          'rowspan',
          'gs-table: a <tbody> with a cell spanning rows (rowspan) is not sorted.',
        );
        continue;
      }
      const keyed = rows.map((row) => {
        const value = sortValue(row.cells[column]);
        return { row, value, number: numeric ? sortNumber(value) : null };
      });
      const empty = (k: (typeof keyed)[number]) => (numeric ? k.number === null : k.value === '');
      const sorted = [...keyed].sort((a, b) => {
        const ea = empty(a);
        const eb = empty(b);
        if (ea || eb) return ea === eb ? 0 : ea ? 1 : -1;
        const order = numeric ? a.number! - b.number! : collator.compare(a.value, b.value);
        return order * sign;
      });
      if (sorted.every((k, i) => k.row === rows[i])) continue;
      const movable = body as Element & { moveBefore?(node: Node, child: Node | null): void };
      for (const { row } of sorted) {
        if (typeof movable.moveBefore === 'function') movable.moveBefore(row, null);
        else body.append(row);
      }
    }
    if (active instanceof HTMLElement && active.isConnected && deepActiveElement() !== active) {
      active.focus({ preventScroll: true });
    }
  }

  /** The text of the status region (decision F). */
  private statusText = '';

  /** Sets the status a frame after clearing it, so a repeat is announced (Copy Button's rule). */
  private announce(text: string): void {
    this.statusText = '';
    this.requestUpdate();
    requestAnimationFrame(() => {
      this.statusText = text;
      this.requestUpdate();
    });
  }

  /**
   * A sort button was activated (click, or Enter / Space on it): the first activation sorts
   * ascending, the next toggles (decision E). `gs-before-sort` may cancel; otherwise the rows
   * are sorted, `aria-sort` set, `gs-sort` fired, and the status spoken (decision F).
   */
  private readonly handleClick = (event: MouseEvent): void => {
    const button = (event.target as Element).closest?.('button.gs-table-sort');
    if (!button) return;
    const th = button.parentElement as HTMLTableCellElement | null;
    if (!th || !this.sortableHeaders.includes(th)) return;
    const column = th.cellIndex;
    const direction =
      this.sortedColumn === column && this.sortedDirection === 'ascending'
        ? 'descending'
        : 'ascending';
    const detail: GsTableSortEventDetail = { column, header: th, direction };
    if (!dispatchSort(this, 'gs-before-sort', detail)) return;
    this.sort(column, direction);
    dispatchSort(this, 'gs-sort', detail);
    const header = th.textContent?.trim() ?? '';
    this.announce(
      this.sortFormatter
        ? this.sortFormatter(header, direction)
        : this.localize.term('sortedBy', header, direction),
    );
  };

  /** The sortable header cells (`th[data-sort]`) of the header row. */
  protected get sortableHeaders(): HTMLTableCellElement[] {
    const row = this.table ? headerRow(this.table) : null;
    if (!row) return [];
    return [...row.cells].filter((c) => c.localName === 'th' && c.hasAttribute('data-sort'));
  }

  private get scroller(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="scroller"]') ?? null;
  }

  constructor() {
    super();
    this.addEventListener('click', this.handleClick);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    adoptCellStyles(this.getRootNode());
    if (this.hasUpdated) this.syncTable();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.mutationObserver.disconnect();
    this.resizeObserver?.disconnect();
    this.watchedTable = null;
  }

  protected override firstUpdated(): void {
    this.syncTable();
  }

  /** The slot's content changed: a table may have been added, removed, or replaced. */
  private readonly handleSlotChange = (): void => {
    this.syncTable();
  };

  /**
   * Finds the author's table, watches it, warns when it or its name is missing (decision A), and
   * brings the headers and the scroller up to date.
   */
  private syncTable(): void {
    const table = this.table;
    if (table !== this.watchedTable) {
      this.mutationObserver.disconnect();
      this.resizeObserver?.disconnect();
      this.watchedTable = table;
      if (table) {
        this.mutationObserver.observe(table, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-sort'],
        });
        this.resizeObserver?.observe(table);
      }
      const scroller = this.scroller;
      if (scroller) this.resizeObserver?.observe(scroller);
    }
    if (!table) {
      warnOnce('no-table', 'gs-table: put one native <table> inside <gs-table>.');
    } else if (
      !table.caption &&
      !table.hasAttribute('aria-label') &&
      !table.hasAttribute('aria-labelledby')
    ) {
      warnOnce(
        'no-name',
        'gs-table: give the table a <caption> (or aria-label / aria-labelledby) so it has a name.',
      );
    }
    this.readMarkupSort();
    this.syncHeaders();
    this.syncScroller();
  }

  /** An `aria-sort` in the markup is the starting state (decision C), until code or a user sorts. */
  private readMarkupSort(): void {
    if (this.sortTouched) return;
    const th = this.sortableHeaders.find((cell) =>
      ['ascending', 'descending'].includes(cell.getAttribute('aria-sort') ?? ''),
    );
    if (!th) return;
    this.sortedColumn = th.cellIndex;
    this.sortedDirection = th.getAttribute('aria-sort') as GsTableSortDirection;
  }

  /**
   * Each `th[data-sort]` gets a sort button around its content and the icon for its state, and
   * `aria-sort` sits on the sorted one only (decision C). Writes only what differs, so the
   * mutation observer doesn't loop.
   */
  private syncHeaders(): void {
    for (const th of this.sortableHeaders) {
      let button = th.querySelector<HTMLButtonElement>(':scope > button.gs-table-sort');
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'gs-table-sort';
        button.append(...th.childNodes);
        const icon = document.createElement('span');
        icon.className = 'gs-table-sort-icon';
        icon.setAttribute('aria-hidden', 'true');
        button.append(icon);
        th.append(button);
      }
      const sorted = th.cellIndex === this.sortedColumn && this.sortedDirection !== 'none';
      const state: GsTableSortDirection = sorted ? this.sortedDirection : 'none';
      const icon = button.querySelector<HTMLElement>(':scope > .gs-table-sort-icon');
      if (icon && icon.dataset.state !== state) {
        icon.dataset.state = state;
        icon.innerHTML = ICONS[state];
      }
      if (sorted) {
        if (th.getAttribute('aria-sort') !== state) th.setAttribute('aria-sort', state);
      } else if (th.hasAttribute('aria-sort')) {
        th.removeAttribute('aria-sort');
      }
    }
  }

  /**
   * While the container scrolls with nothing focusable inside, it is a Tab stop and a region named
   * like the table (decision H): by its caption, else its `aria-label`, else its labeling
   * elements. Otherwise it is a plain container.
   */
  private syncScroller(): void {
    const scroller = this.scroller;
    if (!scroller) return;
    const table = this.table;
    const stop = syncScrollStop(scroller, table ? [table] : []);
    if (!stop || !table) {
      scroller.removeAttribute('role');
      scroller.ariaLabel = null;
      scroller.ariaLabelledByElements = null;
      return;
    }
    scroller.setAttribute('role', 'region');
    const caption = table.caption;
    if (caption) {
      scroller.ariaLabel = null;
      const current = scroller.ariaLabelledByElements ?? [];
      if (current.length !== 1 || current[0] !== caption)
        scroller.ariaLabelledByElements = [caption];
      return;
    }
    const label = table.getAttribute('aria-label');
    if (label) {
      scroller.ariaLabelledByElements = null;
      scroller.ariaLabel = label;
      return;
    }
    const root = table.getRootNode() as Document | ShadowRoot;
    const ids = (table.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean);
    const labels = ids
      .map((id) => root.getElementById(id))
      .filter((e): e is HTMLElement => e !== null);
    scroller.ariaLabel = null;
    scroller.ariaLabelledByElements = labels.length ? labels : null;
  }

  override render() {
    return html`<div part="scroller"><slot @slotchange=${this.handleSlotChange}></slot></div>
      <div part="status" role="status">${this.statusText}</div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'gs-table': GsTable;
  }
  interface HTMLElementEventMap {
    'gs-before-sort': CustomEvent<GsTableSortEventDetail>;
    'gs-sort': CustomEvent<GsTableSortEventDetail>;
  }
}
