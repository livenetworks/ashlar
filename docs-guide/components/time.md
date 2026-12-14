---
title: Time
summary: Formats Unix timestamps or ISO strings on native time elements into locale-aware dates, times, or auto-refreshing relative labels via Intl APIs.
since: 3.0
category: UI Components
order: 61
---

# Time

> Put `data-ashlar-time` on `<time datetime="...">` elements—Ashlar parses Unix seconds, milliseconds, or ISO strings, formats the visible text using native `Intl` formatters, sets a full-date tooltip (`title`), and updates `"relative"` timestamps automatically every minute.

## When to use it

- Activity feeds, audit logs, comment timestamps, or tables displaying `"5m ago"` (`"relative"`), `"Jan 15"` (`"short"`), or full localized timestamps (`"full"`).
- Progressive enhancement over server-rendered fallback strings inside `<time datetime="...">`.
- Use [`date`](./date.md) instead for `<input>` date formatting or static date-only displays without timestamps/relative ticks.

## Quick start

Render `<time data-ashlar-time datetime="...">` with a Unix timestamp in seconds (or ISO 8601 string) and optional preset:

```html
<p>Published <time data-ashlar-time="short" datetime="1736952600">Jan 15</time></p>
<p>Updated <time data-ashlar-time="relative" datetime="1736952600">just now</time></p>
```

## How it works

`time` reads `datetime` via `core`'s `parseDateInput` (reading numbers `>= 1e11` as milliseconds, smaller integers as Unix seconds, and ISO date/time strings cleanly), resolves the active locale from `data-ashlar-time-locale` or `<html lang>` (`getLocale`), and formats `textContent` according to the mode on `data-ashlar-time`:

- `"short"` *(actual runtime default when bare or unrecognized)*: `"Jan 15"` for current year, `"Jan 15, 2024"` for other years.
- `"relative"`: Uses `Intl.RelativeTimeFormat` (`numeric: 'auto'`, `style: 'narrow'`) with thresholds `< 10s` (`now`), `< 60s`, `< 60m`, `< 24h`, `< 7d`, `< 30d`, falling back to `"short"` when `>= 30 days`. All active `"relative"` elements share a single 60-second `setInterval` loop that cleans up detached DOM nodes automatically.
- `"full"`: Long date + short time (`dateStyle: 'long', timeStyle: 'short'`).
- `"date"`: Medium localized date (`dateStyle: 'medium'`).
- `"time"`: Short localized time (`timeStyle: 'short'`).

For every mode except `"full"`, `time` writes the full formatted timestamp to the element's `title` attribute. Changing `datetime`, `data-ashlar-time`, `data-ashlar-time-locale`, or document `lang` updates the text automatically.

> [!NOTE]
> The component schema lists enum values `["relative", "short", "medium", "long", "iso"]` with fallback `"relative"`, whereas runtime `time.js` actually formats `relative`, `full`, `date`, `time`, and falls back to `short` when omitted or given an unrecognized preset such as `"medium"` or `"iso"`.

## Examples

### All supported runtime presets and locale overrides

Combine semantic `<time>` presets with per-element BCP 47 locale overrides when needed:

```html
<ul>
	<li>Short: <time data-ashlar-time="short" datetime="1736952600">Jan 15</time></li>
	<li>Full: <time data-ashlar-time="full" datetime="1736952600">Jan 15, 2025</time></li>
	<li>Date only: <time data-ashlar-time="date" datetime="1736952600">1/15/2025</time></li>
	<li>Time only: <time data-ashlar-time="time" datetime="1736952600">14:30</time></li>
	<li>German: <time data-ashlar-time="full" data-ashlar-time-locale="de" datetime="1736952600">15. Jan 2025</time></li>
</ul>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-time` *(author, observable)* | `<time>` | `"short"` \| `"relative"` \| `"full"` \| `"date"` \| `"time"` *(schema lists `medium`/`long`/`iso`)* | `"short"` (runtime default) | Display format preset; unrecognized or empty values render as `"short"`. |
| `datetime` *(author, observable)* | `<time>` | Unix timestamp (seconds or ms) or ISO 8601 string | — | Source timestamp parsed on mount and whenever mutated. Missing/invalid values leave `textContent` unchanged. |
| `data-ashlar-time-locale` *(author, observable)* | `<time>` | BCP 47 language code (e.g. `"en-US"`, `"mk"`) | Inherited via `<html lang>` | Overrides the document/subtree locale for this element. |

### Events

`time` dispatches no custom `ashlar-time:*` events; it listens globally to `ashlar-core:locale-change` to re-render when document `lang` changes.

### JavaScript API

Instance attached at `el.ashlarTime`.

| Member | Description |
|---|---|
| `render()` | Re-parses `datetime` and refreshes `textContent` and `title` manually. |
| `destroy()` | Unregisters the instance from the global relative ticker and locale pool and deletes `el.ashlarTime`. |

## Accessibility

- Uses semantic HTML5 `<time datetime="...">` so machines read exact timestamps while users hear localized strings.
- Automatically populates `title` with the full date and time on `"relative"`, `"short"`, `"date"`, and `"time"` presets so users can inspect exact precision on hover.

## Common mistakes

- Passing `data-ashlar-time="long"` or `"iso"` expecting [`date`](./date.md) presets → `time.js` switches on `'relative'`, `'full'`, `'date'`, `'time'` and defaults anything else to `'short'` → use `"full"` or [`date`](./date.md) for date-specific formats.
- Expecting `"relative"` badges to count seconds (`"4s ago"`) → the shared interval refreshes every 60 seconds and clamps `< 10s` differences to `"now"` to avoid battery and timer overhead.

## Related

- [Date](./date.md) — form input and static date formatting (`short`, `medium`, `long`).
- [Core](./core.md) — provides `parseDateInput` and global locale observation.
- [Table](./table.md) — commonly renders `<time data-ashlar-time>` cells with `.tabular-nums`.
