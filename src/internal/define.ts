/**
 * Registers Staple's elements without throwing when a name is already taken.
 *
 * Two copies of Staple on one page (the CDN build and a bundled copy, or two bundles that each
 * include it) would each call `customElements.define('sta-button', …)`, and the second call throws
 * a `NotSupportedError` that stops the rest of that script. Instead, the first copy keeps the
 * name, the other copy's class is left unregistered, and one warning per page says why.
 *
 * Used in place of Lit's decorator: `@customElement('sta-button')`, imported from here. It keeps
 * Lit's name, which the manifest analyzer reads for each element's tag name.
 */

let warned = false;

/** Defines `tagName` as `ctor` unless the name is already defined. */
export function defineElement(tagName: string, ctor: CustomElementConstructor): void {
  const existing = customElements.get(tagName);
  if (existing === undefined) {
    customElements.define(tagName, ctor);
    return;
  }
  // The same class again: nothing to do.
  if (existing === ctor || warned) return;
  warned = true;
  console.warn(
    `Staple: <${tagName}> is already defined, so this copy of Staple didn't register its ` +
      'elements. The page loads Staple more than once (for example the CDN build and a bundled ' +
      'copy): load one copy, so `instanceof` checks and every element come from the same version.',
  );
}

/**
 * Class decorator registering the element as `tagName` through `defineElement()`: a drop-in for
 * Lit's `@customElement()` (legacy decorators, as the project compiles them).
 */
export function customElement(tagName: string) {
  return (ctor: CustomElementConstructor): void => defineElement(tagName, ctor);
}

/** Forgets that the warning was logged. Tests only. */
export function resetDefineWarning(): void {
  warned = false;
}
