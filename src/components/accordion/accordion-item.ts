import { customElement } from '../../internal/define.js';
import { StaDisclosure } from '../disclosure/disclosure.js';
import type { StaIconPlacement } from '../disclosure/disclosure.js';
import { dispatchOpenEvent } from '../../internal/open-contract.js';

/**
 * One section of a `<sta-accordion>`: a disclosure whose button sits inside a heading. It
 * has Disclosure's whole API (slots, `label`, `open`, `show()` / `hide()` / `toggle()`, the open
 * contract's events, parts, and `--sta-disclosure-*` tokens); its accordion sets its heading
 * level, region, and icon placement. Outside an accordion, use `<sta-disclosure>`.
 *
 * @summary Accordion item. Spec: src/components/accordion/accordion.spec.md (decision A)
 *
 * @slot summary - The header button's label. Phrasing content only.
 * @slot - The panel content.
 *
 * @fires {CustomEvent<StaOpenEventDetail>} sta-close - Also fired when the user opened another item of an `exclusive` accordion, which closed this one. `detail: { open: false }`.
 */
/**
 * @internal Package-internal hook: an item calls its parent's `[siblingOpened](item)`, if the
 * parent has one, after the user's open has finished, `sta-open` included. `StaAccordion`
 * implements it to close the other item of an exclusive accordion. A symbol keeps it off the
 * public API, and calling the parent avoids importing the accordion here (it imports this file).
 */
export const siblingOpened = Symbol('staple.accordion.siblingOpened');

type SiblingOpenedHost = { [siblingOpened]?: (item: StaAccordionItem) => void };

@customElement('sta-accordion-item')
export class StaAccordionItem extends StaDisclosure {
  /** In an accordion, an unknown value is replaced by the accordion's placement. */
  protected override get defaultIconPlacement(): StaIconPlacement {
    const parent = this.parentElement as (Element & { iconPlacement?: unknown }) | null;
    if (parent?.localName !== 'sta-accordion') return 'start';
    return parent.iconPlacement === 'start' ? 'start' : 'end';
  }

  /**
   * After a user's open has applied, rendered, and fired `sta-open`, tell the accordion, so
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
   * @internal Package-internal, for `StaAccordion`. Closes this item because the user opened
   * a sibling in an exclusive accordion. A user action caused it, so `sta-close` fires once
   * the close has rendered; there is no `sta-before-close`, because the user's open could
   * already be canceled at the sibling's `sta-before-open` (accordion.spec.md decision C).
   */
  closeForSibling(): void {
    if (!this.open) return;
    this.open = false;
    this.performUpdate();
    dispatchOpenEvent(this, 'sta-close', false, false);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-accordion-item': StaAccordionItem;
  }
}
