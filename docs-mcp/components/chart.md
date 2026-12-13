---
name: chart
classification: simple
status: stable
domain: frontend
summary: Zero-dependency SVG line/area renderer bound to data-coordinator datasets.
source: components/chart/README.md, components/chart/src/chart.js
tags: [component, chart, svg, data, coordinator]
---

# chart

> **Classification:** 🟢 Simple Component (Data Display / SVG Renderer)  
> Applied to a container element (`<figure data-ashlar-chart="name" data-ashlar-chart-source="sales">`) containing an SVG canvas (`<svg data-ashlar-chart-plot>`). It listens for `ashlar-chart:set-data` events dispatched by `data-coordinator`, calculates linear coordinates within the authored `viewBox`, and updates the geometry of child `<polyline data-ashlar-chart-line>` and `<polygon data-ashlar-chart-area>` elements. It holds no private data caches, acting purely as a presentational SVG renderer driven by CSS custom properties.

---

## 1. Core Behavior & Responsibility

`chart` renders one ordered numeric dataset as a responsive SVG line or area chart. It is a pure renderer: data arrives through `ashlar-chart:set-data`, and `data-coordinator` resolves `data-ashlar-chart-store` against its child store/connector.

- Authored SVG and templates are preserved; JS updates geometry attributes and bound text only.
- `.chart` is the prototype binding of the `chart` mixin (`theme/config/mixins/_chart.scss`); production may bind the mixin on its own selector. The component does not require the class.
- Instance customization rebinds `--chart-*` custom properties.
- Store/API knowledge remains exclusively in `data-coordinator`.
- Scaling is category-based on x and linear numeric on y; the zero baseline is included by default to avoid misleading magnitude.

Source: [`chart.js`](../../components/chart/src/chart.js).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<figure id="monthly-revenue"
        class="chart"
        data-ashlar-chart="monthly-revenue"
        data-ashlar-chart-source="sales"
        data-ashlar-chart-x="month"
        data-ashlar-chart-y="revenue"
        data-ashlar-chart-type="area">
  <figcaption id="monthly-revenue-title">Monthly revenue</figcaption>
  <svg class="chart__plot" data-ashlar-chart-plot viewBox="0 0 1000 320"
       role="img" aria-labelledby="monthly-revenue-title"
       preserveAspectRatio="none">
    <polygon class="chart__area" data-ashlar-chart-area hidden></polygon>
    <polyline class="chart__line" data-ashlar-chart-line></polyline>
  </svg>
  <ol class="chart__labels" data-ashlar-chart-labels></ol>
  <template data-ashlar-template="monthly-revenue-label">
    <li class="chart__label"><span>{{ label }}</span> <strong>{{ value }}</strong></li>
  </template>
  <p class="chart__empty" data-ashlar-chart-empty hidden>No chart data available.</p>
</figure>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-chart` | `figure` | String | — | Unique identifier and host for chart instance. |
| `data-ashlar-chart-source` | `figure` | String | — | Target store ID to subscribe to via data coordinator. |
| `data-ashlar-chart-type` | `figure` | `line` \| `area` \| `polygon` | `line` | `polygon` aliases the area renderer. |
| `data-ashlar-chart-x` | `figure` | String | — | Ordered category label field name. |
| `data-ashlar-chart-y` | `figure` | String | — | Numeric value field name; invalid records are ignored. |
| `data-ashlar-chart-sort` | `figure` | `field:asc` \| `field:desc` | — | Optional query sort direction. |
| `data-ashlar-chart-zero` | `figure` | `false` | `true` | Opts out of a zero-inclusive y domain. |
| `data-ashlar-chart-plot` | `svg` | Flag | — | Target SVG element where polylines and polygons are rendered. |
| `data-ashlar-chart-area` | `polygon` | Flag | — | Polygon element for filled area representation. |
| `data-ashlar-chart-line` | `polyline` | Flag | — | Polyline element for line representation. |
| `data-ashlar-chart-labels` | `ol` / `ul` | Flag | — | Container for category labels rendered from template. |
| `data-ashlar-chart-empty` | `p` / `div` | Flag | — | Element shown when dataset is empty. |
| `data-ashlar-chart-padding` | `figure` | `Integer` (min 0) | `20` | Internal plot padding in authored SVG viewBox units. |
| `data-ashlar-chart-min` | Descendant element | Flag | — | Optional destination element populated with the minimum rendered value. |
| `data-ashlar-chart-max` | Descendant element | Flag | — | Optional destination element populated with the maximum rendered value. |
| `data-ashlar-chart-count` | Descendant element | Flag | — | Optional destination element populated with the rendered point count. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-chart:request-data` | Emits | No | Renderer asks data coordinator for records. | `{ chart, source, sort, filters, search }` |
| `ashlar-chart:set-data` | Listens | No | Coordinator delivers records to chart. | `{ data, total?, filtered? }` |
| `ashlar-chart:set-loading` | Listens | No | Coordinator controls busy / loading state. | `{ loading }` |
| `ashlar-chart:request-refresh` | Listens | No | Asks the chart to issue its data query again. | `{}` |
| `ashlar-chart:rendered` | Emits | No | Rendering notification emitted after SVG geometry updates. | `{ chart, count, min, max }` |

---

## 4. CSS Styling & Behavioral Concept

Visual chrome is defined in `theme/config/mixins/_chart.scss`. Instance customization rebinds `--chart-*` custom properties:
- `--chart-stroke`: color of the line.
- `--chart-fill`: fill color / gradient of the area.
- `--chart-height`: height of the plot.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **ARIA labels:** The `<svg>` element must carry `role="img"` and `aria-labelledby` pointing to the `<figcaption>` id.
- **Fallback labels:** Always provide `<ol data-ashlar-chart-labels>` and `<template data-ashlar-template="...">` for semantic list representation.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant C as chart
    participant DC as data-coordinator
    participant S as data-store

    C->>DC: ashlar-chart:request-data
    DC->>S: query store
    S-->>DC: records
    DC->>C: ashlar-chart:set-data { data }
    C->>C: compute SVG geometry
    C->>DC: ashlar-chart:rendered
```

---

## 7. Related Components

- [`data-coordinator`](./data-coordinator.md) — Coordinates data loading and dispatches `ashlar-chart:set-data`.
- [`data-store`](./data-store.md) — Source data store providing records.
