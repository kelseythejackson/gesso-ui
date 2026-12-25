import { customElement } from '../../internal/define.js';
import { StaDialogBase } from '../dialog/dialog-base.js';

/**
 * A modal dialog that interrupts to ask for a response, such as confirming a destructive
 * action. Implements the WAI-ARIA APG Alert Dialog pattern on a native `<dialog>` opened with
 * `showModal()`, sharing `<sta-dialog>`'s behavior (alert-dialog.spec.md decision A): the
 * page behind is inert, Tab stays inside, and Escape closes it. Unlike a dialog, a click on the
 * backdrop never closes it. Themed with Dialog's `--sta-dialog-*` tokens (decision G), so
 * both dialogs change together.
 *
 * @summary Alert dialog. Spec: src/components/alert-dialog/alert-dialog.spec.md
 *
 * @attr {boolean} open - Whether it is open, always modally. Reflects. Setting it, `show()`, `hide()`, and `toggle()` fire no events.
 *
 * @slot heading - The visible title, usually an `h2`. Names the alert dialog.
 * @slot - The message. Describes the alert dialog.
 * @slot footer - The responses, such as Cancel and Delete. Put the least destructive first.
 *
 * @fires {CustomEvent<StaOpenEventDetail>} sta-before-close - The user is about to close it (Escape, the close button, a `method="dialog"` form, or `requestClose()`). Cancelable, except for an Escape the browser won't let be canceled. `detail: { open: false, returnValue }`.
 * @fires {CustomEvent<StaDialogCloseEventDetail>} sta-close - The user closed it, and focus was restored. `detail: { open: false, returnValue }`.
 *
 * @csspart dialog - The native `<dialog>` box.
 * @csspart header - Holds the heading and the close button.
 * @csspart heading - Wraps the `heading` slot; the alert dialog's name.
 * @csspart close-button - The built-in close button.
 * @csspart body - Wraps the default slot (the message); scrolls.
 * @csspart footer - Wraps the `footer` slot; hidden when empty.
 *
 *
 * @cssprop --sta-dialog-bg - Background. Falls back to `--sta-color-surface`.
 * @cssprop --sta-dialog-fg - Text. Falls back to `--sta-color-text`.
 * @cssprop --sta-dialog-radius - Corners. Falls back to `--sta-radius-popup`.
 * @cssprop --sta-dialog-padding - Inner spacing at the edges. Falls back to `--sta-space-6`.
 * @cssprop --sta-dialog-gap - Space between the header, body, and footer. Falls back to `--sta-space-4`.
 * @cssprop --sta-dialog-inline-size - Preferred width; never wider than the viewport minus `--sta-space-4` on each side. Falls back to `--sta-size-dialog`.
 * @cssprop --sta-dialog-max-block-size - Tallest it gets before the body scrolls. Defaults to the viewport height minus `--sta-space-6` on each side.
 * @cssprop --sta-dialog-shadow - Elevation. Falls back to `--sta-shadow-raised`; removed in forced colors.
 * @cssprop --sta-dialog-backdrop - The backdrop color. Falls back to `--sta-color-backdrop`.
 * @cssprop --sta-dialog-border-color - Edge. Transparent by default; `CanvasText` in forced colors.
 * @cssprop --sta-dialog-focus-ring-color - The focus outline of the close button and of a scrolling body. Falls back to `--sta-focus-ring-color`.
 */
@customElement('sta-alert-dialog')
export class StaAlertDialog extends StaDialogBase {
  /** `role="alertdialog"` on the native dialog (spec, Roles). */
  protected override get dialogRole(): string {
    return 'alertdialog';
  }

  /** The message (the default slot) is the description, as the APG requires (decision E). */
  protected override get describedByBody(): boolean {
    return true;
  }

  /**
   * Initial focus looks in the footer (the responses) before the body (the message), so a link
   * in the message never takes focus ahead of Cancel (decision D).
   */
  protected override get initialFocusSlots(): readonly string[] {
    return ['footer', ''];
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-alert-dialog': StaAlertDialog;
  }
}
