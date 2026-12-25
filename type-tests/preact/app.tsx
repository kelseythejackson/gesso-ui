import type {} from 'staple-ui/preact';

export const good = (
  <div>
    <sta-select
      label="Size"
      required
      hideLabel
      onsta-open={(e) => {
        const open: boolean = e.detail.open;
        return open;
      }}
      oninput={(e) => e.type}
    >
      <sta-option value="s">Small</sta-option>
    </sta-select>
    <sta-tree selection="single" onsta-select={(e) => e.detail.item.level} />
    <sta-treegrid onsta-activate={(e) => e.detail.cell} />
    <sta-link current="auto" new-tab-label="(new tab)">
      <a href="/">Home</a>
    </sta-link>
    <sta-slider label="Volume" value={5} min={0} max={10} />
    <sta-dialog label="Settings" onsta-close={(e) => e.detail.returnValue} />
  </div>
);

// @ts-expect-error: not 'none' | 'single' | 'multiple'
export const badValue = <sta-tree selection="several" />;

// @ts-expect-error: the open contract's detail has no 'nope'
export const badDetail = <sta-select onsta-open={(e) => e.detail.nope} />;

// @ts-expect-error: a slider's value is a number
export const badType = <sta-slider value="5" />;

// @ts-expect-error: no such element
export const badTag = <sta-nope />;
