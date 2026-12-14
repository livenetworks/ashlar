---
name: alert
classification: css
status: active
domain: frontend
summary: Contextual inline alerts and full-width system banners with status tints, left-border indicators, and dismiss buttons.
source: theme/config/mixins/_alert.scss
tags: [alert, banner, feedback, status, notifications]
---

# ⚠️ alert

---

## 1. Core Behavior & Responsibility

The `alert` component (`theme/config/mixins/_alert.scss` and `theme/components/_alert.scss`) delivers inline status feedback and page-level system banners:

- **Accent Leading Border & Tinted Fill:** An 8% accent wash background paired with a 3px solid leading accent border indicator (`border-inline-start`).
- **Dynamic Semantic Colors:** Color is driven entirely by `--color-primary`. Status variants (`.success`, `.warning`, `.error`, `.info`) rebind `--color-primary`, shifting icon color, border, and wash background simultaneously.
- **Full-Width Banner (`.alert.banner` / `alert-banner`):** A delta-only variant designed for page-top and section-wide announcements (`border-inline: none; border-block-start: none; border-radius: 0`), single bottom divider (`border-block-end`), and `--padding-x: var(--card-padding-x, var(--size-lg))` so icon and text align with card/page headers. Inside `panel-body` (`.section-card > main`), pure banner bodies automatically strip outer `<main>` padding (`padding: 0`) and suppress `border-block-end` on the last visible banner (avoiding double card bottom borders even when trailing banners are dismissed), while banners mixed with body content bleed flush to the card walls.
- **Dismissible Wiring:** Dismiss buttons align automatically to the right (`margin-left: auto`) and wire directly with `toggle`.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Warning Alert)

```html
<div class="alert warning" role="alert">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-alert-triangle"></use></svg>
    <p>Your subscription is set to renew in 3 days.</p>
    <button type="button" aria-label="Dismiss">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
    </button>
</div>
```

### Variant 1: Full-Width Top Banner

```html
<div class="alert banner error" role="status" aria-live="polite">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-circle-x"></use></svg>
    <p>Database connection degraded. Retrying automatically...</p>
</div>
```

---

## 3. SCSS API (Mixins, Classes & Tokens)

| Name | Kind | Parameters / Values | Description |
|---|---|---|---|
| `alert` | mixin | — | Base inline alert recipe (tinted fill, 3px `border-inline-start` indicator) |
| `alert-banner` | mixin | — | Full-width banner delta on `alert` (`border-inline: none`, `border-block-start: none`, `border-radius: 0`, bottom border, `--card-padding-x` alignment) |
| `.alert` | class | — | Prototyping class for `alert` |
| `.alert.banner` | class | — | Applies `alert-banner` on `.alert` |
| `.success`, `.warning`, `.error`, `.info` | class | — | Status color rebind modifier classes |

---

## 4. Accessibility & Common Pitfalls

> [!CAUTION]
> 1. **ARIA Roles:** Use `role="alert"` for critical or time-sensitive interruptions, and `role="status"` with `aria-live="polite"` for non-urgent advisory notices.
> 2. **Dismiss Button Labeling:** Always provide an explicit `aria-label="Dismiss"` or `aria-label="Close"` on dismiss button triggers when they contain only SVG icons.
> 3. **Never Override Backgrounds with Hex Colors:** Rebind `--color-primary: var(--color-danger);` so the 8% background wash and left-border stay visually harmonized.

---

## 5. Related Documents

- [`tokens`](./tokens.md) — Status color tokens and alpha transparency syntax.
- [`toast`](../components/toast.md) — Floating toast notification stack.
- [`toggle`](../components/toggle.md) — Dismissible state mechanics.
