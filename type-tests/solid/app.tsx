import type {} from 'gesso-ui/solid';

export const good = (
  <div>
    <gs-select
      label="Size"
      required
      hide-label
      onGs-open={(e) => {
        const open: boolean = e.detail.open;
        return open;
      }}
      onInput={(e) => e.type}
    >
      <gs-option value="s">Small</gs-option>
    </gs-select>
    <gs-tree selection="single" onGs-select={(e) => e.detail.item.level} />
    <gs-treegrid onGs-activate={(e) => e.detail.cell} />
    <gs-link current="auto" new-tab-label="(new tab)">
      <a href="/">Home</a>
    </gs-link>
    <gs-slider label="Volume" value={5} prop:value={5} min={0} max={10} />
    <gs-dialog label="Settings" onGs-close={(e) => e.detail.returnValue} />
  </div>
);

// @ts-expect-error: not 'none' | 'single' | 'multiple'
export const badValue = <gs-tree selection="several" />;

// @ts-expect-error: the open contract's detail has no 'nope'
export const badDetail = <gs-select onGs-open={(e) => e.detail.nope} />;

// @ts-expect-error: a slider's value is a number
export const badType = <gs-slider prop:value="5" />;

// @ts-expect-error: no such element
export const badTag = <gs-nope />;
