---
'gesso-ui': patch
---

Elements no longer write their default values onto themselves as attributes, so a page gets only
the attributes its author wrote, and a framework hydrating server-rendered markup no longer
reports them as mismatches. An unknown value an author wrote (`orientation="Vertical"`) is also
left as written; the property still reads the default. Styling is unchanged. If your CSS selected a
default from its attribute (`gs-input[variant='outlined']`), select the element without it.

- `<gs-alert>`: `variant`.
- `<gs-carousel>`: `picker`.
- `<gs-checkbox>` and `<gs-switch>`: `value`.
- `<gs-combobox>`: `completion`.
- `<gs-comparison>`: `orientation` and `position`.
- `<gs-file-upload>`: `accept`.
- `<gs-input>`: `type` and `variant`.
- `<gs-listbox>`: `activation`.
- `<gs-menubar>`: `orientation`.
- `<gs-multi-thumb-slider>`: `min`, `max`, `step`, and `min-gap`.
- `<gs-progress>`: `shape`.
- `<gs-radio>`: `value`; `<gs-radio-group>`: `orientation`.
- `<gs-slider>`: `min`, `max`, `step`, and `orientation`.
- `<gs-spinbutton>`: `step`.
- `<gs-tabs>`: `activation` and `orientation`.
- `<gs-textarea>`: `rows`, `resize`, and `variant`.
- `<gs-toolbar>`: `orientation`.
- `<gs-tooltip>`: `for` and `placement`.
- `<gs-tree>` and `<gs-treegrid>`: `selection`.
- `<gs-window-splitter>`: `value`, `min`, `max`, `step`, `orientation`, and `primary-position`.
