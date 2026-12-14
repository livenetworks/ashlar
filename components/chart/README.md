# `chart`

> Applied to a container element (`<figure data-ashlar-chart="name" data-ashlar-chart-source="sales">`) containing an SVG canvas (`<svg data-ashlar-chart-plot>`). It listens for `ashlar-chart:set-data` events dispatched by `data-coordinator`, calculates linear coordinates within the authored `viewBox`, and updates the geometry of child `<polyline data-ashlar-chart-line>` and `<polygon data-ashlar-chart-area>` elements. It holds no private data caches, acting purely as a presentational SVG renderer driven by CSS custom properties.

A zero-dependency, responsive SVG dataset renderer for Ashlar. It is the
chart equivalent of `ashlar-table` / `list`: the component owns only its SVG DOM
and rendering state, while `data-coordinator` owns local-store and API
routing.

The first contract supports a single numeric series rendered as a `line` or an
`area` (`polygon` is accepted as an alias). SVG geometry is calculated in the
authored `viewBox`; presentation is controlled entirely by CSS custom
properties.

## Data-coordinator example

```html
<ul data-ashlar-data-coordinator="sales" hidden>
  <li data-ashlar-data-store="sales"></li>
  <li data-ashlar-api-connector data-ashlar-api-endpoint="/api/sales"></li>
</ul>

<figure id="monthly-revenue"
        class="chart"
        data-ashlar-chart="monthly-revenue"
        data-ashlar-chart-source="sales"
        data-ashlar-chart-x="month"
        data-ashlar-chart-y="revenue"
        data-ashlar-chart-sort="month:asc"
        data-ashlar-chart-type="area">
  <figcaption id="monthly-revenue-title">Monthly revenue</figcaption>

  <svg class="chart__plot"
       data-ashlar-chart-plot
       viewBox="0 0 1000 320"
       role="img"
       aria-labelledby="monthly-revenue-title"
       preserveAspectRatio="none">
    <polygon class="chart__area" data-ashlar-chart-area hidden></polygon>
    <polyline class="chart__line" data-ashlar-chart-line></polyline>
  </svg>

  <ol class="chart__labels" data-ashlar-chart-labels></ol>
  <template data-ashlar-template="monthly-revenue-label">
    <li class="chart__label">
      <span>{{ label }}</span>
      <strong>{{ value }}</strong>
    </li>
  </template>

  <p class="chart__empty" data-ashlar-chart-empty hidden>No chart data available.</p>
  <dl class="chart__summary">
    <div><dt>Minimum</dt><dd data-ashlar-chart-min></dd></div>
    <div><dt>Maximum</dt><dd data-ashlar-chart-max></dd></div>
    <div><dt>Points</dt><dd data-ashlar-chart-count></dd></div>
  </dl>
</figure>
```

The dataset may come from IndexedDB or the connector. Records are expected to
contain the configured x/y fields, for example:

```json
[
  { "month": "Jan", "revenue": 1200 },
  { "month": "Feb", "revenue": 1850 },
  { "month": "Mar", "revenue": 1630 }
]
```

## Attributes

| Attribute | Description |
|---|---|
| `data-ashlar-chart="<name>"` | Component name and event identity. |
| `data-ashlar-chart-source="<source>"` | `id` of the `data-store` this chart binds to. |
| `data-ashlar-chart-x="<field>"` | Record field used as the ordered category label. |
| `data-ashlar-chart-y="<field>"` | Record field containing the numeric value. Invalid/non-numeric records are ignored. |
| `data-ashlar-chart-type="line\|area\|polygon"` | Rendering mode. Default `line`; `polygon` aliases `area`. |
| `data-ashlar-chart-sort="field:asc\|desc"` | Optional store/API sort passed with `request-data`. |
| `data-ashlar-chart-padding="N"` | Inner SVG viewBox padding. Default `16`. |
| `data-ashlar-chart-zero="false"` | Opt out of the default zero-inclusive y domain. |

## Authored child roles

| Attribute | Expected element | Purpose |
|---|---|---|
| `data-ashlar-chart-plot` | `<svg viewBox="…">` | Responsive plotting surface. |
| `data-ashlar-chart-line` | `<polyline>` | Line geometry target. Required for both modes. |
| `data-ashlar-chart-area` | `<polygon>` | Optional area fill target. |
| `data-ashlar-chart-labels` | List/container | Optional x-label destination. Uses `{chartName}-label` template. |
| `data-ashlar-chart-empty` | Authored empty-state element | Shown only when no valid values exist. |
| `data-ashlar-chart-min/max/count` | Authored text elements | Optional numeric summary destinations. |

## Events

### Emitted

- `ashlar-chart:request-data` `{ chart, source, sort, filters, search }` — asks the
  coordinator for records.
- `ashlar-chart:rendered` `{ chart, count, min, max }` — geometry and optional
  labels have been updated.

### Listened

- `ashlar-chart:set-data` `{ data, total?, filtered? }` — replaces the current
  dataset and renders it.
- `ashlar-chart:set-loading` `{ loading }` — toggles `aria-busy` and the
  `ashlar-chart--loading` state class.
- `ashlar-chart:request-refresh` — asks the component to issue its data query again.

## CSS custom properties

The `.chart` mixin exposes:

- `--chart-height`
- `--chart-gap`
- `--chart-radius`
- `--chart-line-color`
- `--chart-line-width`
- `--chart-area-color`
- `--chart-grid-color`
- `--chart-grid-column-size`
- `--chart-grid-row-size`
- `--chart-label-color`

Override variables on the chart instance; do not override internal selectors:

```css
#monthly-revenue {
  --chart-height: 24rem;
  --chart-line-color: hsl(var(--color-success));
  --chart-area-color: hsl(var(--color-success) / 0.14);
}
```

## Architecture notes

- `chart` never imports or reads `data-store` or a connector.
- The SVG skeleton, labels template, empty state, caption, and summary are
  authored HTML. JavaScript updates only data geometry and bound text.
- The runtime has no charting dependency. Scaling lives in the pure
  `src/chart-model.js` module and is covered by Node behavioral tests.
- The v1 contract intentionally excludes multi-series legends, interaction,
  and tooltips. Those can be composed later without changing the read protocol.
