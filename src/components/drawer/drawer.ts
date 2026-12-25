import type { CSSResultGroup } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { StaDialogBase } from '../dialog/dialog-base.js';
import { styles as dialogStyles } from '../dialog/dialog.styles.js';
import { variantConverter } from '../../internal/variant.js';
import { drawerStyles } from './drawer.styles.js';

export type { StaDialogCloseEventDetail } from '../dialog/dialog-base.js';

/** The edges a drawer can slide from (drawer.spec.md decision B). */
export const DRAWER_PLACEMENTS = ['start', 'end', 'top', 'bottom'] as const;

/** One of `DRAWER_PLACEMENTS`; the default is `end`. */
export type StaDrawerPlacement = (typeof DRAWER_PLACEMENTS)[number];

/**
 * A modal panel that slides in from one edge of the viewport. Implements the WAI-ARIA APG Dialog
 * (Modal) pattern on a native `<dialog>` opened with `showModal()`, sharing `<sta-dialog>`'s
 * behavior (drawer.spec.md decision A): the page behind is inert, Tab stays inside, Escape
 * closes it, and focus returns to the invoker. Follows Staple's open contract; `show()` and
 * `open` both open it modally.
 *
 * @summary Drawer. Spec: src/components/drawer/drawer.spec.md
 *
 * @attr {boolean} open - Whether it is open, always modally. Reflects. Setting it, `show()`, `hide()`, and `toggle()` fire no events.
 * @attr {string} placement - The edge it slides from: `end` (default), `start`, `top`, or `bottom`. `start` and `end` follow the writing direction. Reflects. Unknown values read as `end` and warn once.
 * @attr {string} label - The drawer's name when it has no visible heading.
 * @attr {string} close-label - Name of the built-in close button. Default: the locale's `close` term ("Close" in English).
 * @attr {boolean} no-close-button - Hides the built-in close button. Reflects.
 * @attr {boolean} light-dismiss - A click on the backdrop closes it, as a user action. Reflects.
 *
 * @slot heading - The visible title, usually an `h2`. Names the drawer.
 * @slot - The body. Scrolls when tall.
 * @slot footer - Actions, such as Apply and Cancel. Hidden when empty.
 *
 * @fires {CustomEvent<StaDialogCloseEventDetail>} sta-before-close - The user is about to close it (Escape, the close button, a backdrop click with `light-dismiss`, a `method="dialog"` form, or `requestClose()`). Cancelable, except for an Escape the browser won't let be canceled. `detail: { open: false, returnValue }`.
 * @fires {CustomEvent<StaDialogCloseEventDetail>} sta-close - The user closed it, and focus was restored. `detail: { open: false, returnValue }`.
 *
 * @csspart dialog - The native `<dialog>`: the panel, flush with its edge.
 * @csspart header - Holds the heading and the close button.
 * @csspart heading - Wraps the `heading` slot; the drawer's name.
 * @csspart close-button - The built-in close button.
 * @csspart body - Wraps the default slot; scrolls. While its content overflows, it is a Tab stop with a focus ring.
 * @csspart footer - Wraps the `footer` slot; hidden when empty.
 *
 * @cssprop --sta-drawer-bg - Background. Falls back to `--sta-color-surface`.
 * @cssprop --sta-drawer-fg - Text. Falls back to `--sta-color-text`.
 * @cssprop --sta-drawer-size - Width of a `start` / `end` drawer; the most height of a `top` / `bottom` one, which sizes to its content. Never more than the viewport minus `--sta-space-8`. Falls back to `--sta-size-drawer`.
 * @cssprop --sta-drawer-padding - Inner spacing at the edges. Falls back to `--sta-space-6`.
 * @cssprop --sta-drawer-gap - Space between the header, body, and footer. Falls back to `--sta-space-4`.
 * @cssprop --sta-drawer-radius - The two corners away from the edge. Falls back to `--sta-radius-popup`.
 * @cssprop --sta-drawer-shadow - Elevation. Falls back to `--sta-shadow-raised`; removed in forced colors.
 * @cssprop --sta-drawer-backdrop - The backdrop color. Falls back to `--sta-color-backdrop`.
 * @cssprop --sta-drawer-border-color - The line on the edge facing the page. Falls back to `--sta-color-border`; `CanvasText` in forced colors.
 * @cssprop --sta-drawer-focus-ring-color - The focus outline of the close button and of a scrolling body. Falls back to `--sta-focus-ring-color`.
 * @cssprop --sta-drawer-motion-duration - The slide and the backdrop fade. Falls back to `--sta-motion-duration-medium` (0 under reduced motion).
 */
@customElement('sta-drawer')
export class StaDrawer extends StaDialogBase {
  static override styles: CSSResultGroup = [dialogStyles, drawerStyles];

  /** The edge it slides from. `start` and `end` follow the writing direction. Reflects. */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-drawer', DRAWER_PLACEMENTS, 'end', 'placement'),
  })
  placement: StaDrawerPlacement = 'end';

  /** A click on the backdrop closes it, as a user action (native `closedby="any"`). Reflects. */
  @property({ type: Boolean, reflect: true, attribute: 'light-dismiss' }) lightDismiss = false;

  protected override closedByValue(): 'any' | 'closerequest' {
    return this.lightDismiss ? 'any' : 'closerequest';
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-drawer': StaDrawer;
  }
}
