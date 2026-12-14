# translations

> Applied to a form element (`<form data-ashlar-translations data-ashlar-translations-default="en">`). It coordinates translatable input containers (`[data-ashlar-translatable="field"]`), dynamically cloning the inner form controls with deterministic nested names (`trans[lang][field]`) when languages are added, and synchronizes active language badges and dropdown menus via `<template>` elements. It manages no network transport or validation, submitting cloned fields natively through the standard `<form>` submission pipeline.

A zero-dependency, event-driven **Form Translation Coordinator** that manages inline multi-lingual inputs by dynamically cloning translatable fields on-demand.

Instead of writing custom layout handlers to manage multi-language fields, this coordinator intercepts locale additions and removals, duplicates translatable fields with deterministic nested naming conventions, and handles pre-rendered server payloads automatically.

---

## 1. Core Behavior & Responsibility

- **Inline field cloning:** wraps translatable form fields via `data-ashlar-translatable`; when a language is activated (`addLanguage`), scans for translatable fields in the DOM, clones the wrapper's original `<input>`/`<textarea>`/`<select>` and appends the clone flagged with `data-ashlar-translatable-lang="{lang}"`.
- **Deterministic name generation:** cloned inputs get a nested array `name`, e.g. `trans[en][title]`, or `product[trans][en][title]` when the wrapper declares `data-ashlar-translations-prefix="product"`.
- **Menu & badge synchronization:** renders the available-language dropdown menu and the active-language badge list from two `<template>` elements (`ashlar-translations-menu-item`, `ashlar-translations-badge`), keeping both in sync on every add/remove.
- **Server-rendered hydration:** on init, scans the container for existing `[data-ashlar-translatable-lang]` elements and treats any language found there (other than the default) as already active, rebuilding the menu and badges accordingly — no `addLanguage()` call required.
- **Dynamic row synchronization:** observes dynamically inserted `[data-ashlar-translatable]` subtrees via `core`'s shared lifecycle observer (e.g. rows appended by [`repeater`](../repeater/README.md)), automatically flagging default-language inputs and cloning all currently active languages onto each newly added wrapper.

The JavaScript source follows the Two-Tier Archetype: domain logic and algorithms are isolated in [translations-model.js](./src/translations-model.js), while the DOM coordinator shell is implemented in [translations.js](./src/translations.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT perform AJAX:** it only manipulates form fields in the DOM; submission is handled by the native `<form>` or `form`.
> - **Does NOT open its own modals or dialogs:** the language menu is delegated to `dropdown` + `toggle`; the component never manages overlay state itself.
> - **Does NOT hardcode translatable field names or locale lists:** the active locales list is configurable via `data-ashlar-translations-locales` JSON or dictionary, and the translatable field names are declared via `data-ashlar-translatable` attributes.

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
					<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-world"></use></svg>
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

<!-- Required global templates — declare once per page -->
<template data-ashlar-template="ashlar-translations-badge">
	<li>
		<p data-ashlar-translations-lang>
			<span></span>
			<button type="button" aria-label="Remove">
				<svg class="icon ashlar-icon--sm" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
			</button>
		</p>
	</li>
</template>

<template data-ashlar-template="ashlar-translations-menu-item">
	<li><button type="button" data-ashlar-translations-lang></button></li>
</template>
```

### Variant: Server-Rendered / Pre-Hydrated Translations

When translations are already rendered server-side, mark each pre-rendered field with `data-ashlar-translatable-lang="{lang}"`. On init the component scans for these attributes, treats every non-default language found as already active, and renders the matching menu/badge state — no `addLanguage()` call needed.

```html
<form data-ashlar-translations data-ashlar-translations-default="en">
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
| `data-ashlar-translations` | Container (`<form>`) | Marker | — | Initializes the translations coordinator on the container element. |
| `data-ashlar-translations-default` | Container | `String` | `""` | Default primary language code (e.g. `en`). Flags original translatable inputs on init. |
| `data-ashlar-translations-placeholder` | Container | `String` | `"{lang} translation"` | Placeholder label pattern for cloned translation inputs; `{lang}` is replaced with language display name. |
| `data-ashlar-translations-remove-label` | Container | `String` | `"Remove {lang}"` | Accessible label template for translation removal buttons; `{lang}` is replaced with language display name. |
| `data-ashlar-translations-locales` | Container | `JSON` | `{"en":"English","sq":"Shqip","sr":"Srpski"}` | JSON object mapping language codes to display labels. Auto-parsed via `attrJson`. |
| `data-ashlar-translations-dict` | Container | `String` | — | Dictionary key prefix mapping for translatable labels (`placeholder`, `remove-label`). |
| `data-ashlar-translations-menu` | Menu container | Marker | — | Empty component-owned mount container holding available language buttons rendered exclusively from templates (cleared via `textContent = ''` on `destroy()`). |
| `data-ashlar-translations-active` | `<ul>` | Marker | — | Empty component-owned mount container where active-language badges are rendered exclusively from templates (cleared via `textContent = ''` on `destroy()`). |
| `data-ashlar-translations-add` | `<button>` | Trigger | — | Marks the trigger button that opens the language menu; hidden automatically once all languages are active. |
| `data-ashlar-translatable` | Field wrapper | `String` (field name) | — *(required)* | Marks a translatable field group; value is the field name used in generated `name` attributes. |
| `data-ashlar-translations-prefix` | Field wrapper | `String` | `""` | Optional name prefix for nested entities, e.g. `items[1]` produces `items[1][trans][en][title]`. |
| `data-ashlar-translatable-lang` | `<input>`, `<textarea>`, `<select>` | `String` (language code) | — | Marks a cloned or server-rendered translation field for a specific language. |
| `data-ashlar-translations-lang` | Inside templates | `String` (language code) | — *(required)* | Required anchor attribute inside both templates — populated with target language code and bindings. |

### Programmatic JS API

The initialized instance is exposed on the container element via `dom.ashlarTranslations`.

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `dom.ashlarTranslations.addLanguage` | `(lang: String, values?: Object)` | `void` | Activates `lang`, clones translatable fields (optionally seeded with `values` keyed by field name), updates menu/badges, and dispatches add lifecycle events. |
| `dom.ashlarTranslations.removeLanguage` | `(lang: String)` | `void` | Deactivates `lang`, removes its cloned fields, updates menu/badges, and dispatches remove lifecycle events. |
| `dom.ashlarTranslations.hasLanguage` | `(lang: String)` | `Boolean` | Returns whether `lang` is currently active. |
| `dom.ashlarTranslations.getActiveLanguages` | `()` | `Set<String>` | Returns a new `Set` copy of the active languages. |
| `dom.ashlarTranslations.sync` | `()` | `void` | Re-scans all `[data-ashlar-translatable]` wrappers, applies `defaultLang` to unflagged originals, and clones any missing active-language fields. |
| `dom.ashlarTranslations.destroy` | `()` | `void` | Removes only dynamically cloned fields (preserving SSR `[data-ashlar-translatable-lang]` fields), strips auto-tagged `defaultLang` attributes from originals, clears the component-owned `active` and `menu` mount containers, restores the add trigger's initial `hidden` state, detaches listeners, and deletes the instance. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-translations:request-add` | Listens | No | Requests activation of a language programmatically. | `{ lang: String, values?: Object }` |
| `ashlar-translations:request-remove` | Listens | No | Requests deactivation of a language programmatically. | `{ lang: String }` |
| `ashlar-fill` | Listens | No | Rebuilds the translation languages from a record: every active non-default language is removed (server-rendered ones included, without `before-remove`/`removed` events), then each language in `record.trans` is activated. A `null` record removes them only. Handled only when the event target is the container itself. | `Object` (record) \| `null` |
| `ashlar-translations:before-add` | Emits | Yes | Fires before a language's fields are cloned. `preventDefault()` aborts activation. | `{ target: HTMLElement, lang: String, langName: String }` |
| `ashlar-translations:added` | Emits | No | Fires after a language's fields are cloned and menu/badges are updated. | `{ target: HTMLElement, lang: String, langName: String }` |
| `ashlar-translations:before-remove` | Emits | Yes | Fires before a language's cloned fields are removed. `preventDefault()` aborts removal. | `{ target: HTMLElement, lang: String }` |
| `ashlar-translations:removed` | Emits | No | Fires after a language's cloned fields are removed and menu/badges are updated. | `{ target: HTMLElement, lang: String }` |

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

`translations` co-locates production SCSS: reusable mixins in `theme/config/mixins/_translations.scss` and selector bindings in `theme/components/_translations.scss`.

- **Per-language flag icons (CSS data-driven):** every `[data-ashlar-translatable-lang]` field, active badge, and dropdown button gets a flag icon keyed by ISO 639-1 -> ISO 3166-1 country lookup (`/assets/flags/{country}.svg`).
- **CSS Logical Properties:** spacing and positioning use `padding-inline-start`, `margin-inline-start`, and `padding-block`.
- **Cloning semantics:** `cloneNode(false)` is used for translatable inputs/textareas and `cloneNode(true)` for selects. Duplicate `id` attributes are explicitly stripped (`removeAttribute('id')`).

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **Dynamic labels & placeholders:** cloned fields receive `placeholder` and `aria-label` matching `{langName} translation` (e.g. `English translation`), and badge remove buttons carry `aria-label="Remove {langName}"`.
- **Keyboard-native controls:** all interactive items (dropdown items, triggers, badge close buttons) are native `<button type="button">`.
- **Missing Templates Warning:** without both global `<template data-ashlar-template="ashlar-translations-badge">` and `<template data-ashlar-template="ashlar-translations-menu-item">` present on the page, `cloneTemplateScoped` returns `null` and badges/menu items cannot render.

---

## 6. Sequence & Lifecycle Flow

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
		Comp->>Comp: Abort - no clones created
	else Approved
		Comp->>Comp: Add lang to activeLanguages Set
		loop For each [data-ashlar-translatable] wrapper
			Comp->>Wrapper: Find original input/textarea/select
			Comp->>Comp: cloneNode() & removeAttribute('id')
			Comp->>Comp: Set name = buildFieldName(field, lang, prefix)
			Comp->>Comp: Set placeholder & aria-label
			Comp->>Wrapper: Insert clone after original
		end
		Comp->>Dropdown: _updateDropdown() - remove lang, hide trigger if none remain
		Comp->>Badges: _updateBadges() - render badge from template
		Comp->>Comp: Emit ashlar-translations:added
	end
```

---

## 7. Related Components & Coordinators

- [`form`](../form/README.md) — submits the generated `trans[lang][field]` fields as standard native form data.
- [`dropdown`](../dropdown/README.md) — provides dropdown menu positioning and dismissal behavior for language selection.
- [`toggle`](../toggle/README.md) — binary open/close state primitive that `dropdown` coordinates.
- [`validate`](../validate/README.md) — validates cloned translation fields according to standard HTML constraints.
- [`repeater`](../repeater/README.md) — dynamically cloned repeater rows containing `[data-ashlar-translatable]` automatically receive default-language flags and all active translation inputs via `onSubtreeChange`.
