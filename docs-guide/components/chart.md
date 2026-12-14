---
title: Chart
summary: Zero-dependency SVG line and area chart renderer driven by coordinator datasets.
since: 3.0
category: UI Components
order: 46
---

# Chart

> `data-ashlar-chart` renders an ordered numeric series into your authored `<svg>` polyline and polygon elements whenever a coordinator delivers records via `ashlar-chart:set-data`.

## When to use it

- Compact line or area charts inside dashboards fed by a [Data Coordinator](./data-coordinator.md) or custom script.
- For interactive multi-series charts, zoomable timelines, or bar/scatter visualizations, use a dedicated charting library.
- For single percentage values, use [Progress](./progress.md) or [Circular Progress](./circular-progress.md).

## Quick start

```html
<figure
	id="monthly-revenue"
	class="chart"
	data-ashlar-chart="monthly-revenue"
	data-ashlar-chart-source="sales"
	data-ashlar-chart-x="month"
	data-ashlar-chart-y="revenue"
	data-ashlar-chart-type="area">
	<figcaption id="monthly-revenue-title">Monthly revenue</figcaption>
	<svg
		class="chart__plot"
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
		<li class="chart__label"><span>{{ label }}</span> <strong>{{ value }}</strong></li>
	</template>
	<p class="chart__empty" data-ashlar-chart-empty hidden>No chart data available.</p>
</figure>
```

## How it works

`chart` owns no store or network logic. On mount (and on `ashlar-chart:request-refresh` or changes to `data-ashlar-chart-source` / `data-ashlar-chart-sort`), it emits `ashlar-chart:request-data`. A coordinator queries its store and replies by dispatching `ashlar-chart:set-data` on the chart element.

When data arrives, `chart` extracts finite numeric values for `data-ashlar-chart-y` (default `'value'`) and category labels for `data-ashlar-chart-x` (default `'label'`), maps them linearly onto the authored `<svg data-ashlar-chart-plot>` `viewBox` (default `0 0 1000 320`), and updates `points` on `[data-ashlar-chart-line]` and `[data-ashlar-chart-area]`. It also populates optional `[data-ashlar-chart-min]`, `[data-ashlar-chart-max]`, `[data-ashlar-chart-count]`, and `<ol data-ashlar-chart-labels>` using `<template data-ashlar-template="<name>-label">`.

Visual appearance comes from `.chart` and `--chart-*` CSS custom properties.

## Examples

### Feeding a chart directly from a script

If there is no [Data Coordinator](./data-coordinator.md) wrapping the chart, listen for `ashlar-chart:request-data` and dispatch `ashlar-chart:set-data`.

```html
<figure id="uptime" class="chart" data-ashlar-chart="uptime" data-ashlar-chart-zero="false">
	<figcaption id="uptime-title">Weekly uptime (%)</figcaption>
	<svg class="chart__plot" data-ashlar-chart-plot viewBox="0 0 600 180" role="img" aria-labelledby="uptime-title">
		<polyline class="chart__line" data-ashlar-chart-line></polyline>
	</svg>
	<p>Min: <strong data-ashlar-chart-min></strong> · Max: <strong data-ashlar-chart-max></strong></p>
</figure>

<script>
const chartEl = document.getElementById('uptime');
chartEl.dispatchEvent(new CustomEvent('ashlar-chart:set-data', {
	bubbles: true,
	detail: {
		data: [
			{ label: 'Mon', value: 99.4 },
			{ label: 'Tue', value: 99.9 },
			{ label: 'Wed', value: 98.8 }
		]
	}
}));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-chart` | `<figure>` / host | string (author) | `""` | Chart identifier; also used to look up `<template data-ashlar-template="<name>-label">`. |
| `data-ashlar-chart-source` | host | string (author) | chart name | Store or dataset identifier sent in `request-data`. |
| `data-ashlar-chart-type` | host | `line` \| `area` \| `polygon` (author) | `line` | Show line only (`line`) or line plus filled area (`area` / `polygon`). |
| `data-ashlar-chart-x` | host | field name (author) | `"label"` | Record property used for point labels. |
| `data-ashlar-chart-y` | host | field name (author) | `"value"` | Record property used for numeric Y values; non-finite entries are skipped. |
| `data-ashlar-chart-sort` | host | `field:asc` \| `field:desc` (author) | — | Sort specification forwarded in `request-data`. |
| `data-ashlar-chart-padding` | host | integer `>= 0` (author) | `16` | Inner plot padding in `viewBox` units. |
| `data-ashlar-chart-zero` | host | `false` \| any (author) | `true` (zero included) | Set to `"false"` to scale Y strictly from `min` to `max` instead of including `0`. |
| `data-ashlar-chart-plot` | `<svg>` | presence (author) | — | Target SVG whose `viewBox` defines coordinate bounds. |
| `data-ashlar-chart-line` | `<polyline>` | presence (author) | — | Receives computed `points` and `hidden` when empty. |
| `data-ashlar-chart-area` | `<polygon>` | presence (author) | — | Receives baseline-closed `points` when type is `area` / `polygon`. |
| `data-ashlar-chart-labels` | `<ol>` / `<ul>` | presence (author) | — | Container populated from `<name>-label` template clones. |
| `data-ashlar-chart-empty` | child | presence (author) | — | Shown (un-hidden) when rendered point count is `0`. |
| `data-ashlar-chart-min` | child | presence (author) | — | Populated with locale-formatted minimum value. |
| `data-ashlar-chart-max` | child | presence (author) | — | Populated with locale-formatted maximum value. |
| `data-ashlar-chart-count` | child | presence (author) | — | Populated with locale-formatted point count. |

### Events

All emitted events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-chart:request-data` | emits | no | `{ chart, source, sort, filters, search }` | On mount, `request-refresh`, or changes to `source` / `sort`. |
| `ashlar-chart:rendered` | emits | no | `{ chart, count, min, max }` | After SVG points, stats, and labels render. |
| `ashlar-chart:set-data` | listens | no | `{ data }` | Supplies an array of records and triggers re-render. |
| `ashlar-chart:set-loading` | listens | no | `{ loading }` | Toggles `.ashlar-chart--loading` and `aria-busy`. |
| `ashlar-chart:request-refresh` | listens | no | `{}` | Re-emits `ashlar-chart:request-data`. |

### JavaScript API

Available on the host element as `el.ashlarChart`.

| Member | Description |
|---|---|
| `name` / `source` / `model` / `isLoaded` | Chart identifier, data source name, last computed geometry model, and load flag. |
| `requestData()` | Re-reads source/sort attributes and dispatches `ashlar-chart:request-data`. |
| `destroy()` | Removes event listeners, clears stored records, and detaches the instance. |

## Accessibility

Give `<svg data-ashlar-chart-plot>` `role="img"` and `aria-labelledby` referencing the `<figcaption>` `id`. Include `[data-ashlar-chart-labels]` and its `<template>` so every plotted value is also readable as structured HTML text. Loading state sets `aria-busy="true"` on the host.

## Common mistakes

- Expecting `data-ashlar-chart-type="bar"` or `"scatter"` to draw bars or dots → only line and area (`line`, `area`, `polygon`) are rendered → use `line` or `area`.
- Omitting the `<name>-label` template when using `data-ashlar-chart-labels` → the labels list stays empty → name the template `<data-ashlar-chart-value>-label`.
- Setting `data-ashlar-chart-padding="0"` on stroked lines → stroke edges can clip against the `viewBox` edge → keep a padding such as `16` or `20`.

## Related

- [Data Coordinator](./data-coordinator.md) — resolves `ashlar-chart:request-data` and pushes `ashlar-chart:set-data`.
- [Data Store](./data-store.md) — local IndexedDB dataset backing the chart.
- [Stat](./stat.md) — single-number metric display from the same coordinator.
