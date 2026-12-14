---
title: Translations
summary: Clones translatable form inputs per added language using structured trans[lang][field] names, syncing language dropdown items, removable badges, and form fills.
since: 3.0
category: Coordinators
order: 16
---

# Translations

> Put `data-ashlar-translations` on a `<form>` containing `[data-ashlar-translatable="<field>"]` wrappers, a badge list, and a language menu—adding a language clones every marked input with `trans[<lang>][<field>]` names (including newly added [`repeater`](./repeater.md) rows) so everything submits natively as standard form fields.

## When to use it

- Multi-language CMS entities, product descriptions, settings forms, or repeated items where users opt in to editing secondary locales dynamically.
- Forms hydrated via [`fill`](./fill.md) containing nested `record.trans` translation maps.
- Use single plain `<input>` controls when only one language is ever collected.

## Quick start

Declare global item templates (`ashlar-translations-badge` and `ashlar-translations-menu-item`) alongside a `[data-ashlar-translations]` form:

```html
<form
	data-ashlar-form
	data-ashlar-translations
	data-ashlar-translations-default="en"
	data-ashlar-translations-locales='{"en":"English","mk":"Македонски","de":"Deutsch"}'>
	<header>
		<h3>Article</h3>
		<div class="actions">
			<ul data-ashlar-translations-active></ul>
			<div data-ashlar-dropdown>
				<button type="button" data-ashlar-translations-add data-ashlar-toggle-for="lang-menu" aria-label="Add translation">
					+ Language
				</button>
				<ul id="lang-menu" data-ashlar-toggle data-ashlar-translations-menu></ul>
			</div>
		</div>
	</header>

	<div class="form-element" data-ashlar-translatable="title">
		<label for="article-title">Title</label>
		<input id="article-title" type="text" name="title" required>
	</div>
	<div class="form-actions">
		<button type="submit" class="btn">Save</button>
	</div>
</form>

<template data-ashlar-template="ashlar-translations-badge">
	<li>
		<p data-ashlar-translations-lang>
			<span></span>
			<button type="button" aria-label="Remove">×</button>
		</p>
	</li>
</template>

<template data-ashlar-template="ashlar-translations-menu-item">
	<li><button type="button" data-ashlar-translations-lang></button></li>
</template>
```

## How it works

On initialization, `translations` parses `data-ashlar-translations-locales`, tags original controls inside each `[data-ashlar-translatable]` with `data-ashlar-translatable-lang="<default>"` (so per-language CSS flags apply uniformly), detects any server-rendered `[data-ashlar-translatable-lang]` fields already in the DOM, and renders the active badges and available-language dropdown (setting `triggerBtn.hidden = true` automatically once no unused languages remain).

When a language is activated (menu click, `addLanguage(lang, values?)`, or `ashlar-translations:request-add`):
1. Emits cancelable `ashlar-translations:before-add` (`{ target, lang, langName }`).
2. For each `[data-ashlar-translatable="<field>"]`, clones the original input/textarea (shallow) or `<select>` (deep, copying `<option>` items), sets `name` to `trans[<lang>][<field>]` or `<prefix>[trans][<lang>][<field>]` when `data-ashlar-translations-prefix` is present, strips duplicate `id`, assigns localized `placeholder` and `aria-label`, populates any initial values (`resolveTranslationValue`), tags `data-ashlar-translatable-lang="<lang>"`, and inserts the clone immediately after sibling inputs.
3. Updates badges and menu items and emits `ashlar-translations:added`.

When new subtrees containing `[data-ashlar-translatable]` arrive (such as [`repeater`](./repeater.md) row insertions), `core`'s subtree callback clones all active languages into them automatically. Dispatching `ashlar-fill` directly on the `[data-ashlar-translations]` host silently clears non-default languages first and populates `record.trans` (object or JSON string mapping `<lang>` → fields).

## Examples

### Nested prefixes and Repeater integration

Inside [`repeater`](./repeater.md) templates, pass `data-ashlar-translations-prefix="options[{index}]"` so cloned translation inputs receive names like `options[0][trans][de][label]`:

```html
<form
	data-ashlar-form
	data-ashlar-translations
	data-ashlar-translations-default="en"
	data-ashlar-translations-locales='{"en":"English","de":"Deutsch"}'>
	<div data-ashlar-repeater="options" data-ashlar-repeater-min="1">
		<ul data-ashlar-repeater-list></ul>
		<button type="button" class="btn btn-sm btn-outline" data-ashlar-repeater-add>Add option</button>

		<template data-ashlar-template="options">
			<li data-ashlar-repeater-item>
				<div data-ashlar-translatable="label" data-ashlar-translations-prefix="options[{index}]">
					<input type="text" name="options[{index}][label]" required>
				</div>
				<button type="button" class="btn btn-sm btn-ghost" data-ashlar-repeater-remove aria-label="Remove option">×</button>
			</li>
		</template>
	</div>
</form>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-translations` *(author)* | Form or container | Marker | — | Mounts translation coordination on the container. |
| `data-ashlar-translations-default` *(author)* | Container | ISO language code (e.g. `"en"`) | `""` | Primary default language; tagged onto original inputs and excluded from removable badges. |
| `data-ashlar-translations-locales` *(author)* | Container | JSON object (`{"code":"Label"}`) | `{}` | Map of available language codes to display labels. |
| `data-ashlar-translations-placeholder` *(author)* | Container | String pattern with `{lang}` | `"{lang} translation"` | Fallback pattern (overridden by `placeholder` dict entry) for cloned input placeholders and `aria-label`. |
| `data-ashlar-translations-remove-label` *(author)* | Container | String pattern with `{lang}` | `"Remove {lang}"` | Fallback pattern (overridden by `remove-label` dict entry) for badge remove `aria-label`. |
| `data-ashlar-translations-dict` *(author)* | Hidden `<li data-ashlar-translations-dict="...">` | `"placeholder"` \| `"remove-label"` | — | Optional localized label templates read via `buildDict`. |
| `data-ashlar-translations-active` *(author)* | Empty `<ul>` | Marker | — | Mount list for active language badges (`ashlar-translations-badge` template). |
| `data-ashlar-translations-menu` *(author)* | Dropdown `<ul>` (or `[data-ashlar-dropdown] > [data-ashlar-toggle]`) | Marker | — | Mount container for selectable unused language items (`ashlar-translations-menu-item` template). |
| `data-ashlar-translations-add` *(author)* | `<button type="button">` | Trigger | — | Trigger opening the add-language dropdown; sets `hidden = true` when all locales are active. |
| `data-ashlar-translations-lang` *(author & runtime)* | Badge or menu item anchor inside templates | Language code string | — | Required hook element inside both `<template>` definitions where code and text are injected. |
| `data-ashlar-translatable` *(author)* | Field wrapper around control | Field name string | — | Names the field property and groups original + cloned inputs. |
| `data-ashlar-translations-prefix` *(author)* | Field wrapper | Nested name prefix (e.g. `"company"`, `"options[0]"`) | `""` | Produces `<prefix>[trans][<lang>][<field>]` names when set. |
| `data-ashlar-translatable-lang` *(author & runtime)* | `<input>`, `<textarea>`, `<select>` | Language code string | — | Marks cloned/hydrated controls for per-language identification and CSS flag icons. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-translations:request-add` | *(listens on host)* | `{ lang, values? }` | Activates `lang` with optional prefilled field values. |
| `ashlar-translations:request-remove` | *(listens on host)* | `{ lang }` | Removes cloned inputs for `lang`. |
| `ashlar-fill` | *(listens on host target)* | Object (`{ trans: ... }`) \| `null` | Clears non-default languages silently and activates languages present in `record.trans`. |
| `ashlar-translations:before-add` | Yes | `{ target, lang, langName }` | Before cloning inputs for a newly selected language. |
| `ashlar-translations:added` | No | `{ target, lang, langName }` | After cloned inputs, dropdown, and badges finish updating. |
| `ashlar-translations:before-remove` | Yes | `{ target, lang }` | Before removing cloned inputs for an active language. |
| `ashlar-translations:removed` | No | `{ target, lang }` | After cloned inputs, dropdown, and badges finish updating. |

### JavaScript API

Instance attached at `el.ashlarTranslations`.

| Member | Description |
|---|---|
| `defaultLang`, `placeholderLabel`, `removeLabel` | Live string getters/setters backed by configuration attributes. |
| `activeLanguages` | Internal `Set` of currently active non-default language codes. |
| `addLanguage(lang, values?)` / `removeLanguage(lang)` | Programmatically adds or removes a language with full lifecycle events. |
| `hasLanguage(lang)` / `getActiveLanguages()` | Queries active language state (returns a cloned `Set`). |
| `sync()` | Re-scans `[data-ashlar-translatable]` wrappers, tagging originals and filling in missing active languages. |
| `destroy()` | Removes dynamically cloned inputs (leaving SSR translations untouched), restores add-button `hidden` state, clears badges/menu, detaches listeners, and deletes `el.ashlarTranslations`. |

## Accessibility

- Stripping `id` from cloned fields prevents duplicate IDs across languages; instead, each clone receives a descriptive language `aria-label` and `placeholder` (e.g. `"Deutsch translation"`).
- Badge remove buttons receive language-specific `aria-label`s (`"Remove Deutsch"`), and icon-only `[data-ashlar-translations-add]` buttons should carry an explicit `aria-label`.

## Common mistakes

- Omitting `<template data-ashlar-template="ashlar-translations-badge">` or `ashlar-translations-menu-item` → logs template warnings and leaves language badges or menu items empty → include both templates globally or scoped inside the form.
- Dispatching `ashlar-translations:request-add` on `document` instead of the `[data-ashlar-translations]` element → `translations` listens directly on its host element (`dom`), so `document` events never arrive → dispatch on the container element or a descendant inside it.
- Writing invalid single-quoted JSON in `data-ashlar-translations-locales` → `parseLocales` ignores malformed JSON and falls back to `{}` → wrap keys and labels in valid double-quoted JSON.

## Related

- [Repeater](./repeater.md) — dynamic row containers that compose cleanly with `[data-ashlar-translatable]`.
- [Fill](./fill.md) — hydrates `record.trans` maps on edit modal opens.
- [Dropdown](./dropdown.md) and [Toggle](./toggle.md) — language menu overlay primitives.
