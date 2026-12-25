// The contract every framework app in apps/ implements, so one suite (suite.ts) tests them all.
//
// Each app renders the same markup from framework state, in that framework's own idiom, as the
// docs page "Use with a framework" (site/src/content/docs/frameworks.mdx) tells authors to:
//
//   <form id="form">
//     <sta-input name="email" label="Email" value={email} on input → email>
//     <sta-checkbox name="terms" checked={terms} on change → terms>Terms</sta-checkbox>
//     <sta-select name="size" label="Size" value={size} on change → size>
//       one <sta-option value={s}>{S}</sta-option> per sizes, keyed by s
//     </sta-select>
//     <sta-slider name="volume" label="Volume" value={volume} valueFormatter={formatVolume}>
//     <sta-button type="submit" disabled={disabled}>Save</sta-button>
//   </form>
//   <sta-disclosure label="Details" open={open} on sta-open / sta-close → open><p>Body</p></sta-disclosure>
//   only while dialog: <sta-dialog open label="Hello"><p>Dialog body</p></sta-dialog>
//
// Every handler also pushes a name onto `events` ('input:email', 'change:terms', 'change:size',
// 'sta-open', 'sta-close'), so the suite can tell an event the framework heard from one it missed.

export interface State {
  email: string;
  terms: boolean;
  size: string;
  sizes: string[];
  volume: number;
  open: boolean;
  disabled: boolean;
  dialog: boolean;
}

// Each method may finish synchronously (where the framework renders at once) or return a promise.
export interface App {
  /** Changes framework state the framework's own way, then renders it. */
  set(patch: Partial<State>): void | Promise<void>;
  /** The framework's current state (a plain copy). */
  state(): State;
  /** Applies any update the framework has queued (an event handler's), where it queues them. */
  flush(): void | Promise<void>;
  /** Unmounts the app the framework's own way. */
  unmount(): void | Promise<void>;
}

export type Mount = (container: HTMLElement, events: string[]) => App | Promise<App>;

export const initialState = (): State => ({
  email: 'ada@example.com',
  terms: false,
  size: 'm',
  sizes: ['s', 'm', 'l'],
  volume: 40,
  open: false,
  disabled: false,
  dialog: false,
});

/** Slider's `valueFormatter`: a function, so only a property can carry it. */
export const formatVolume = (value: number): string => `${value} percent`;
