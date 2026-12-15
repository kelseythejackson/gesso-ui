import { customElement } from '../../internal/define.js';
import { GsDisclosure } from '../disclosure/disclosure.js';
import type { GsIconPlacement } from '../disclosure/disclosure.js';
import { dispatchOpenEvent } from '../../internal/open-contract.js';

/**
 * One section of a `<gs-accordion>`: a disclosure whose button sits inside a heading. It
 * has Disclosure's whole API (slots, `label`, `open`, `show()` / `hide()` / `toggle()`, the open
 * contract's events, parts, and `--gs-disclosure-*` tokens); its accordion sets its heading
 * level, region, and icon placement. Outside an accordion, use `<gs-disclosure>`.
 *
 * @summary Accordion item. Spec: src/components/accordion/accordion.spec.md (decision A)
 *
 * @slot summary - The header button's label. Phrasing content only.
 * @slot - The panel content.
 *
 * @fires {CustomEvent<GsOpenEventDetail>} gs-close - Also fired when the user opened another item of an `exclusive` accordion, which closed this one. `detail: { open: false }`.
 */
/**
 * @internal Package-internal hook: an item calls its parent's `[siblingOpened](item)`, if the
 * parent has one, after the user's open has finished, `gs-open` included. `GsAccordion`
 * implements it to close the other item of an exclusive accordion. A symbol keeps it off the
 * public API, and calling the parent avoids importing the accordion here (it imports this file).
 */
export const siblingOpened = Symbol('gesso.accordion.siblingOpened');

type SiblingOpenedHost = { [siblingOpened]?: (item: GsAccordionItem) => void };

@customElement('gs-accordion-item')
export class GsAccordionItem extends GsDisclosure {
  /** In an accordion, an unknown value is replaced by the accordion's placement. */
  protected override get defaultIconPlacement(): GsIconPlacement {
    const parent = this.parentElement as (Element & { iconPlacement?: unknown }) | null;
    if (parent?.localName !== 'gs-accordion') return 'start';
    return parent.iconPlacement === 'start' ? 'start' : 'end';
  }

  /**
   * After a user's open has applied, rendered, and fired `gs-open`, tell the accordion, so
   * listeners hear this item open before the other one closes (accordion.spec.md decision C).
   */
  protected override requestOpen(
    next: boolean,
    cancelable?: boolean,
    afterApply?: () => void,
  ): boolean {
    const changed = super.requestOpen(next, cancelable, afterApply);
    if (changed && next) (this.parentElement as SiblingOpenedHost | null)?.[siblingOpened]?.(this);
    return changed;
  }

  /**
   * @internal Package-internal, for `GsAccordion`. Closes this item because the user opened
   * a sibling in an exclusive accordion. A user action caused it, so `gs-close` fires once
   * the close has rendered; there is no `gs-before-close`, because the user's open could
   * already be canceled at the sibling's `gs-before-open` (accordion.spec.md decision C).
   */
  closeForSibling(): void {
    if (!this.open) return;
    this.open = false;
    this.performUpdate();
    dispatchOpenEvent(this, 'gs-close', false, false);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'gs-accordion-item': GsAccordionItem;
  }
}
