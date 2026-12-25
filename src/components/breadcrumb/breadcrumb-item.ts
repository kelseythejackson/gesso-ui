import { LitElement, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { breadcrumbItemStyles } from './breadcrumb.styles.js';

/**
 * @internal Package-internal: `<sta-breadcrumb>` marks the last item current when no item
 * has `current` (breadcrumb.spec.md decision C), without writing an attribute on it.
 */
export const setImpliedCurrent = Symbol('staple.breadcrumb.setImpliedCurrent');

/**
 * One crumb in a `<sta-breadcrumb>`: a link to a page above the current one, or the current
 * page. Renders a native `<a href>` around its text, or plain text when it has no `href`; the
 * current page gets `aria-current="page"`.
 *
 * @summary Breadcrumb item. Spec: src/components/breadcrumb/breadcrumb.spec.md
 *
 * @slot - The crumb's text. Names the link.
 *
 * @csspart link - The `<a>`, when there's an `href`.
 * @csspart text - The text, when there's no `href`.
 */
@customElement('sta-breadcrumb-item')
export class StaBreadcrumbItem extends LitElement {
  static override styles = breadcrumbItemStyles;

  /** The page's URL. Without it, the crumb is text. */
  @property() href?: string;

  /** This crumb is the current page. With no item marked, the last item is. Reflects. */
  @property({ type: Boolean, reflect: true }) current = false;

  /** Set by the breadcrumb when this is the last item and no item is marked current. */
  @state() private impliedCurrent = false;

  /** @internal */
  [setImpliedCurrent](on: boolean): void {
    this.impliedCurrent = on;
  }

  protected override render() {
    const current = this.current || this.impliedCurrent ? 'page' : nothing;
    return this.href !== undefined && this.href !== null
      ? html`<a part="link" href=${this.href} aria-current=${current}><slot></slot></a>`
      : html`<span part="text" aria-current=${current}><slot></slot></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-breadcrumb-item': StaBreadcrumbItem;
  }
}
