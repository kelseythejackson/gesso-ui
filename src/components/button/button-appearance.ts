/**
 * Button's appearance values, in their own module so components that look like a button (Menu
 * Button, menu-button.spec.md decision O) can share them without registering `<gs-button>`.
 * Re-exported from `button.ts`.
 */

/** Values accepted by `variant` on `<gs-button>` and `<gs-menu-button>`. */
export const BUTTON_VARIANTS = ['default', 'primary', 'success', 'warning', 'danger'] as const;
export type GsButtonVariant = (typeof BUTTON_VARIANTS)[number];

/** Values accepted by `size`; `small`, `medium`, and `large` equal `s`, `m`, `l`. */
export const BUTTON_SIZES = ['xs', 's', 'm', 'l', 'xl', 'small', 'medium', 'large'] as const;
export type GsButtonSize = (typeof BUTTON_SIZES)[number];
