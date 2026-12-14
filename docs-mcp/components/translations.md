---
name: translations
classification: simple
status: stable
domain: frontend
summary: A zero-dependency form translation coordinator that clones translatable fields per language, synchronizing a locale-picker dropdown and active-language badges.
source: components/translations/src/translations.js
tags: [i18n, forms, translation, localization, clone]
---

# ðŸ”¤ translations

> **Classification:** ðŸŸ¢ Simple component  
> Applied to a form element (`<form data-ashlar-translations data-ashlar-translations-default="en">`). It coordinates translatable input containers (`[data-ashlar-translatable="field"]`), dynamically cloning the inner form controls with deterministic nested names (`trans[lang][field]`) when languages are added, and synchronizes active language badges and dropdown menus via `<template>` elements. It manages no network transport or validation, submitting cloned fields natively through the standard `<form>` submission pipeline.

---

## 1. Core Behavior & Responsibility

- **Inline field cloning:** wraps translatable form fields via `data-ashlar-translatable`; when a language is activated (`addLanguage`), scans for translatable fields in the DOM, clones the wrapper's original `<input>`/`<textarea>`/`<select>` and appends the clone flagged with `data-ashlar-translatable-lang="{lang}"`.
- **Deterministic name generation:** cloned inputs get a nested array `name`, e.g. `trans[en][title]`, or `product[trans][en][title]` when the wrapper declares `data-ashlar-translations-prefix="product"`.
- **Menu & badge synchronization:** renders the available-language dropdown menu and the active-language badge list from two `<template>` elements (`ashlar-translations-menu-item`, `ashlar-translations-badge`), keeping both in sync on every add/remove.
- **Server-rendered hydration:** on init, scans the container for existing `[data-ashlar-translatable-lang]` elements and treats any language found there (other than the default) as already active, rebuilding the menu and badges accordingly — no `addLanguage()` call required.
- **Dynamic row synchronization:** observes dynamically inserted `[data-ashlar-translatable]` subtrees via `core`'s shared lifecycle observer (for example, new rows appended by [`repeater`](./repeater.md)), automatically flagging default-language inputs and cloning all currently active languages onto each newly added wrapper.

The JavaScript source follows the Two-Tier Archetype: domain logic and algorithms are isolated in [translations-model.js](../../components/translations/src/translations-model.js), while the DOM coordinator shell is implemented in [translations.js](../../components/translations/src/translations.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT perform AJAX:** it only manipulates form fields in the DOM; submission is handled by the native `<form>` or [`form`](./form.md).
> - **Does NOT open its own modals or dialogs:** the language menu is delegated to [`dropdown`](./dropdown.md) + [`toggle`](./toggle.md); the component never manages overlay state itself.
> - **Does NOT hardcode translatable field names or locale lists:** the active locales list is configurable via `data-ashlar-translations-locales` JSON, and the translatable field names are declared via `data-ashlar-translatable` attributes.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<form data-ashlar-translations data-ashlar-translations-default="en">
	<header>
		<h3>Company Info</h3>
		<div class="actions">
			<ul data-ashlar-translations-active></ul>
			<div data-ashlar-dropdown>
				<button type="button" data-ashlar-translations-add data-ashlar-toggle-for="trans-menu" aria-label="Add translation">
					<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-world"></use></svg>
				</button>
				<ul id="trans-menu" data-ashlar-toggle></ul>
			</div>
		</div>
	</header>

	<main>
		<div class="form-element">
			<label for="company-name">Name</label>
			<input type="text" id="company-name" name="name" value="Acme Corp">
		</div>

		<div class="form-element" data-ashlar-translatable="tagline">
			<label for="company-tagline">Tagline</label>
			<input type="text" id="company-tagline" name="tagline" value="Quality since 1990">
		</div>

		<div class="form-element" data-ashlar-translatable="scope" data-ashlar-translations-prefix="company">
			<label for="company-scope">Scope</label>
			<textarea id="company-scope" name="company[scope]">Food and beverage production</textarea>
		</div>
	</main>
</form>

<!-- Required global templates â€” declare once per page -->
<template data-ashlar-template="ashlar-translations-badge">
	<li>
		<p data-ashlar-translations-lang>
			<span></span>
			<button type="button" aria-label="Remove">
				<svg class="ashlar-icon ashlar-icon--sm" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
			</button>
		</p>
	</li>
</template>

<template data-ashlar-template="ashlar-translations-menu-item">
	<li><button type="button" data-ashlar-translations-lang></button></li>
</template>
```

### Variant 1: Server-Rendered / Pre-Hydrated Translations

When translations are already rendered server-side, mark each pre-rendered field with `data-ashlar-translatable-lang="{lang}"`. On init the component scans for these attributes, treats every non-default language found as already active, and renders the matching menu/badge state â€” no `addLanguage()` call needed.

#### HTML Markup
```html
<form data-ashlar-translations data-ashlar-translations-default="en">
	<header>
		<h3>Standard Details</h3>
		<div class="actions">
			<ul data-ashlar-translations-active></ul>
			<div data-ashlar-dropdown>
				<button type="button" data-ashlar-translations-add data-ashlar-toggle-for="trans-menu-2" aria-label="Add translation">
					<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-world"></use></svg>
				</button>
				<ul id="trans-menu-2" data-ashlar-toggle></ul>
			</div>
		</div>
	</header>

	<main>
		<div class="form-element" data-ashlar-translatable="title">
			<label for="doc-title">Title</label>
			<input type="text" id="doc-title" name="title" value="Information Security">
			<input data-ashlar-translatable-lang="en" name="trans[en][title]" value="Information Security" placeholder="English translation">
		</div>
	</main>
</form>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-translations` | Container (`<form>` or any element) | Flag | â€” | Initializes the translations coordinator on the container element. |
| `data-ashlar-translations-default` | Container | `String` | `""` | Default language code. When set, flags the original (non-cloned) translatable inputs with `data-ashlar-translatable-lang="{default}"` on init. |
| `data-ashlar-translations-locales` | Container | `JSON` | `null` | JSON object mapping language codes to display labels. Auto-parsed via `attrJson`. |
| `data-ashlar-translations-active` | `<ul>` | Flag | â€” | Empty component-owned mount container where active-language badges are rendered exclusively from templates (cleared via `textContent = ''` on `destroy()`). |
| `data-ashlar-translations-add` | `<button>` | Flag | â€” | Marks the trigger button that opens the language menu; the native `hidden` attribute is set automatically once every configured language is active. |
| `data-ashlar-translatable` | Field wrapper | `String` (field name) | â€” *(required)* | Marks a translatable field group; the value is the field name used in generated `name` attributes. |
| `data-ashlar-translations-prefix` | Field wrapper | `String` | `""` | Optional name prefix for nested entities, e.g. `items[1]` produces `items[1][trans][en][title]`. |
| `data-ashlar-translatable-lang` | `<input>`, `<textarea>`, `<select>` | `String` (language code) | â€” | Marks a cloned or server-rendered translation field for a specific language; written by the component and also readable on server-rendered markup for hydration. |
| `data-ashlar-translations-lang` | Inside `<template data-ashlar-template="ashlar-translations-badge">` and `<template data-ashlar-template="ashlar-translations-menu-item">` | Flag (contract attribute) | â€” *(required)* | Required anchor attribute inside both templates â€” the component locates it via `querySelector` to populate the language code, label and event bindings. Templates without it fail to render. |
| `data-ashlar-translations-placeholder` | Container | `String` | `"{lang} translation"` | Opt-in placeholder template for cloned translation inputs (`{lang}` is replaced with the language label). |
| `data-ashlar-translations-remove-label` | Container | `String` | `"Remove {lang}"` | Opt-in `aria-label` template for active-language badge remove buttons. |

### Programmatic JS API

The initialized instance is exposed on the container element via `dom.ashlarTranslations`.

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `dom.ashlarTranslations.addLanguage` | `(lang: String, values?: Object)` | `void` | Activates `lang`, clones translatable fields (optionally seeded with `values` keyed by field name), updates the menu and badges, and dispatches the add lifecycle events. No-op if `lang` is already active. |
| `dom.ashlarTranslations.removeLanguage` | `(lang: String)` | `void` | Deactivates `lang`, removes its cloned fields, updates the menu and badges, and dispatches the remove lifecycle events. No-op if `lang` is not active. |
| `dom.ashlarTranslations.hasLanguage` | `(lang: String)` | `Boolean` | Returns whether `lang` is currently active. |
| `dom.ashlarTranslations.getActiveLanguages` | `()` | `Set<String>` | Returns a new `Set` copy of the active languages (safe to mutate without affecting internal state). |
| `dom.ashlarTranslations.sync` | `()` | `void` | Re-scans all `[data-ashlar-translatable]` wrappers, applies `defaultLang` to unflagged originals, and clones any missing active-language fields. |
| `dom.ashlarTranslations.destroy` | `()` | `void` | Removes only dynamically cloned fields (preserving SSR `[data-ashlar-translatable-lang]` fields), strips auto-tagged `defaultLang` attributes from originals, clears the component-owned `active` and `menu` mount containers, restores the add trigger's initial `hidden` state, detaches listeners, and deletes the instance reference. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-translations:request-add` | Listens | No | Requests activation of a language programmatically. Event listener is bound to the container element (`data-ashlar-translations`), not `document`. | `{ lang: String }` |
| `ashlar-translations:request-remove` | Listens | No | Requests deactivation of a language programmatically. Event listener is bound to the container element (`data-ashlar-translations`), not `document`. | `{ lang: String }` |
| `ashlar-fill` | Listens | No | Rebuilds the translation languages from a record: every active non-default language is removed (server-rendered ones included, without `before-remove`/`removed` events), then each language in `record.trans` is activated. A `null` record removes them only. Handled only when the event target is the container itself. | `Object` (record) \| `null` |
| `ashlar-translations:before-add` | Emits | Yes | Fires before a language's fields are cloned. `preventDefault()` aborts the activation. | `{ target: HTMLElement, lang: String, langName: String }` |
| `ashlar-translations:added` | Emits | No | Fires after a language's fields are cloned and the menu/badges are updated. | `{ target: HTMLElement, lang: String, langName: String }` |
| `ashlar-translations:before-remove` | Emits | Yes | Fires before a language's cloned fields are removed. `preventDefault()` aborts the removal. | `{ target: HTMLElement, lang: String }` |
| `ashlar-translations:removed` | Emits | No | Fires after a language's cloned fields are removed and the menu/badges are updated. | `{ target: HTMLElement, lang: String }` |

> [!NOTE]
> Both `request-add` and `request-remove` listeners are bound directly on the container element (the one carrying `data-ashlar-translations`), never on `document`. Dispatch the event on the container itself or on a bubbling descendant â€” a `document`-level dispatch never reaches the component.

> [!NOTE]
> **Fill record shape (`ashlar-fill`).** `ashlarFill(container, record)`, `data-ashlar-fill-form` triggers and `ashlar-fill:request` dispatch `ashlar-fill` only at elements matching `[data-ashlar-form], [data-ashlar-fillable]`. The translations container therefore carries one of them: `<form data-ashlar-form data-ashlar-translations data-ashlar-translations-default="en">`.
>
> `record.trans = { "<lang>": { "<field>": "<value>" } }`
>
> - `trans` is an object, or a JSON string of one (as read from a `data-ashlar-fill-trans='{"sq":{"title":"..."}}'` trigger attribute). Any other value, including malformed JSON, activates no language.
> - Keys are language codes; each value is a field-name to value map, the same shape as `addLanguage(lang, values)`; missing fields are empty.
> - The default language is not read from `trans`; its values live in the base fields filled by `form`.
> - The base fields are never written by this component.
> - **Intentional non-transactional `ashlar-fill` semantics:** `_clearLanguages()` always clears previous record languages first (including SSR ones) to prevent cross-record data bleed when switching records in Edit modals. If an external listener vetoes `ashlar-translations:before-add` for one language, only that language is skipped while the rest of the record still hydrates cleanly.

---

## 4. CSS Styling & Behavioral Concept

`translations` ships co-located production SCSS: reusable mixins in [`theme/config/mixins/_translations.scss`](../../theme/config/mixins/_translations.scss) and selector bindings in [`theme/components/_translations.scss`](../../theme/components/_translations.scss).

### SCSS Mixins Reference
```scss
// In theme/config/mixins/_translations.scss
@mixin translations-actions {
	@include inline-flex;
	block-size: var(--size-lg);
	--gap: var(--size-xs);
	gap: var(--gap);
	margin-left: auto;
}

@mixin translations-dropdown {
	@include flex;
}

@mixin translations-active-list {
	@include inline-flex;
	--gap: var(--size-xs);
	gap: var(--gap);
}

@mixin translations-active-item {
	@include flex;
}

@mixin translations-badge {
	@include inline-flex;
	@include items-center;
	--gap: var(--size-xs);
	gap: var(--gap);
	--padding-x: var(--size-xs);
	padding-inline: var(--padding-x);
	@include text-xs;
	@include font-semibold;
	@include rounded-sm;
	@include tinted-surface(0.08);
	background-position: var(--size-xs) center; // reserved slot for the per-language flag icon
	background-size: 1rem auto;
	--padding-x: var(--size-lg);
	padding-left: var(--padding-x);
}

@mixin translations-badge-remove {
	background: none;
	border: none;
	@include cursor-pointer;
	color: inherit;

	&:hover { @include text-error; }
}

@mixin translations-add-button {
	@include inline-flex;
	@include items-center;
	@include justify-center;
	aspect-ratio: 1;
	@include rounded-sm;
	@include tinted-surface(0.08);

	&:hover { @include tinted-surface(0.15); }
}
```

### SCSS Component Selector Bindings
```scss
// In theme/components/_translations.scss
[data-ashlar-translations] .actions { @include translations-actions; }
[data-ashlar-translations] .actions [data-ashlar-dropdown] { @include translations-dropdown; }
[data-ashlar-translations-active] { @include translations-active-list; }
[data-ashlar-translations-active] > li { @include translations-active-item; }
[data-ashlar-translations-active] p { @include translations-badge; }
[data-ashlar-translations-active] button { @include translations-badge-remove; }
[data-ashlar-translations-add] { @include translations-add-button; }
[data-ashlar-translatable-lang] { @include translations-flag-input; }
[data-ashlar-toggle] button[data-ashlar-translations-lang] { @include translations-dropdown-flag; }
```

### Behavioral Concept

1. **Per-language flag icons (pure CSS, data-driven):** every `[data-ashlar-translatable-lang]` field, every active-badge root, and every dropdown menu-item button gets a `background-image` flag icon keyed by its language code, resolved to a country flag through an ISO 639-1 â†’ ISO 3166-1 lookup table (e.g. `en` â†’ `gb`, `sq` â†’ `al`, `sr` â†’ `rs` via an explicit override map; other codes map to their own country code automatically). Assets are expected at `/assets/flags/{country}.svg`. This is entirely CSS-driven â€” the JS layer never touches flags. Because `data-ashlar-translations-default` also flags the *original* fields with `data-ashlar-translatable-lang="{default}"`, the flag icon applies uniformly to originals and clones alike, not just clones.
2. **Cloning semantics:** `cloneNode(false)` is used for all translatable control elements (`input`, `textarea`, `select`). Event listeners are never copied (they do not exist on the clone). The `id` attribute IS copied and then explicitly stripped (`removeAttribute('id')`) to avoid duplicate IDs.
3. **Name syntax:** `trans[lang][field]` without a prefix, `prefix[trans][lang][field]` when the wrapper declares `data-ashlar-translations-prefix`.
4. **Add-button auto-hide:** once every configured locale is active, `data-ashlar-translations-add` has its `style.display` set to `'none'`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Dynamic labels & placeholders:** every cloned field's `placeholder` is automatically set to `${langName} translation` (e.g. `English translation`), and every badge remove button's `aria-label` is set to `Remove ${langName}` â€” screen reader users always get a language-specific label.
- **Keyboard-native controls:** every interactive element (menu item, add trigger, badge remove button) is a native `<button>`, so `Tab` / `Enter` / `Space` work without extra JS wiring.
- **Icon-only add trigger:** `[data-ashlar-translations-add]` renders only an SVG icon â€” it MUST carry an explicit `aria-label` (e.g. `"Add translation"`); the component does not supply one automatically.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Invalid JSON in `data-ashlar-translations-locales`:** malformed JSON (e.g. single quotes instead of double quotes) falls back to an empty dictionary, so the language menu only populates from valid declared JSON or dictionary elements.
> 2. **Manually re-adding `id` to a clone:** the component strips `id` from every cloned field on purpose to avoid duplicate IDs in the document; re-adding it defeats that safeguard and breaks `<label for>` associations.
> 3. **Missing `ashlar-translations-badge` / `ashlar-translations-menu-item` templates:** without both global `<template>` elements present on the page, `cloneTemplate` warns and returns `null` â€” no badges render and the language menu stays empty.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
	autonumber
	actor User
	participant Menu as Menu Item [data-ashlar-translations-lang]
	participant Comp as translations Engine
	participant Wrapper as [data-ashlar-translatable]
	participant Dropdown as Dropdown Menu
	participant Badges as [data-ashlar-translations-active]

	User->>Menu: Click language item
	Menu->>Comp: addLanguage(lang)
	Comp->>Comp: Emit ashlar-translations:before-add (cancelable)
	alt Prevented
		Comp->>Comp: Abort â€” no clones created
	else Approved
		Comp->>Comp: Add lang to activeLanguages Set
		loop For each [data-ashlar-translatable] wrapper
			Comp->>Wrapper: Find original input/textarea/select
			Comp->>Comp: cloneNode(false) & removeAttribute('id')
			Comp->>Comp: Set name = "trans[lang][field]" (or prefixed)
			Comp->>Comp: Set placeholder = `${langName} translation`
			Comp->>Wrapper: Insert clone after original
		end
		Comp->>Dropdown: _updateDropdown() â€” remove lang from available items, hide add button if none remain (display:none)
		Comp->>Badges: _updateBadges() â€” render badge from template
		Comp->>Comp: Emit ashlar-translations:added
	end

	Note over User,Badges: Removing a language mirrors the same lifecycle
	User->>Badges: Click badge remove button
	Badges->>Comp: removeLanguage(lang)
	Comp->>Comp: Emit ashlar-translations:before-remove (cancelable)
	alt Prevented
		Comp->>Comp: Abort â€” clones remain
	else Approved
		Comp->>Wrapper: Remove all [data-ashlar-translatable-lang="lang"] clones
		Comp->>Comp: Delete lang from activeLanguages Set
		Comp->>Dropdown: _updateDropdown() â€” lang becomes available again
		Comp->>Badges: _updateBadges() â€” badge removed
		Comp->>Comp: Emit ashlar-translations:removed
	end
```

---

## 7. Related Components

- [`form`](./form.md) â€” the enclosing form coordinator that submits the generated `trans[lang][field]` fields as native form data.
- [`dropdown`](./dropdown.md) â€” provides the overlay positioning and dismissal behavior for the language-selection menu.
- [`toggle`](./toggle.md) â€” the binary open/close state primitive that `dropdown` observes to drive the menu.
- [`validate`](./validate.md) — validates cloned translation fields the same way it validates the originals, since clones inherit `required`/`pattern` attributes.
- [`repeater`](./repeater.md) — dynamically cloned repeater rows containing `[data-ashlar-translatable]` automatically receive default-language flags and all active translation inputs via `onSubtreeChange`.
