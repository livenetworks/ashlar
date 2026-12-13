# number

> Applied to an `<input type="number" name="..." data-ashlar-number>` or text input. On initialization, it converts the visible element
> to `<input type="text" inputmode="decimal">` and injects a hidden `<input type="hidden" name="...">` for form submission.
> On user `input`, it parses digits, writes the unformatted number to `hiddenInput.value`, and writes the formatted localized
> string (`Intl.NumberFormat`) into `visibleInput.value` while preserving cursor position.

## Usage

```html
<input type="number" name="amount" data-ashlar-number>
```

The component creates a hidden input that holds the raw numeric value for form submission and formats the visible input with locale-aware thousand separators. After initialization:

```html
<input type="text" inputmode="decimal" data-ashlar-number>
<input type="hidden" name="amount" value="1234567">
```

## Loading & Source Files

### Loading the Component

#### 1. In-Bundle (Standard Integration)
To load `number` as part of the main Ashlar bundle, include the compiled bundle script:
```html
<script src="dist/ashlar.iife.js" defer></script>
```

#### 2. Standalone (Zero-Dependency IIFE)
To load `number` as a standalone component, include its compiled IIFE under the component directory:
```html
<script src="components/number/number.js" defer></script>
```

### Source Files

* **Active Development Source**: [components/number/src/number.js](./src/number.js) (source of truth)
* **Pure Mathematical & Formatting Model**: [components/number/src/number-model.js](./src/number-model.js)
* **Compiled Standalone**: [components/number/number.js](./number.js)

## Attributes

| Attribute | On | Description |
|-----------|-----|-------------|
| `data-ashlar-number` | `<input>` | Enables number formatting |
| `data-ashlar-number-decimals` | `<input>` | Max decimal places (default: unlimited) |
| `data-ashlar-number-min` | `<input>` | Minimum allowed value |
| `data-ashlar-number-max` | `<input>` | Maximum allowed value |

## Events

| Event | Bubbles | Cancelable | Detail |
|-------|---------|------------|--------|
| `ashlar-number:input` | yes | no | `{ value: Number, formatted: String }` |

## API

```javascript
const el = document.querySelector('[data-ashlar-number]');

el.ashlarNumber.value;           // get raw number (Number or NaN if empty)
el.ashlarNumber.value = 1234.56; // set value programmatically — formats display
el.ashlarNumber.formatted;       // get formatted display string

el.ashlarNumber.destroy();       // remove component, restore original input
```

## Locale

The component reads the nearest ancestor `[lang]` attribute (typically `<html lang>`); falls back to `navigator.language`. Locale changes propagate live — re-formatting all instances when `<html lang>` changes.

| `lang` | Display |
|---|---|
| `mk` | `1.234.567` |
| `en-US` | `1,234,567` |

## Machine vs. human input

Two different parsing rules apply depending on where a value comes from:

- **Machine channel** — a pre-filled `value=""`, an authored `data-ashlar-value`, an authored `data-ashlar-number`,
  and programmatic `el.value = "1234.56"` assignments are parsed canonically: dot is always the decimal
  point, no locale grouping. This matches the HTML spec for `<input type="number">.value` and keeps authored
  markup and backend payloads locale-independent — the same `data-ashlar-value="123.45"` means the same number
  under every `lang`.
- **Human channel** — pasting and typing into the field are parsed with the active locale's separators
  (`getLocale`), because that reflects what the person actually typed.

### Backend contract for `data-ashlar-value` / `data-ashlar-number`

This is the standing raw-format contract for `data-ashlar-value` (see
[`core`'s `data-ashlar-value` primitive](../core/README.md#the-data-ashlar-value-primitive) —
"plain number, dot decimal, NO thousands grouping") — `number` now actually reads its inputs this way
instead of running them through locale-aware parsing:

- Dot as the decimal separator — `12345.67`.
- No grouping separators, ever — never `12,345.67`, never `12.345,67`.
- No currency symbol, no whitespace.
- A leading minus is allowed; a bare integer is a valid value.
- Display text stays free-form — the backend may put anything in the element's `textContent` or the visible
  input's initial value; `number` overwrites it with the locale-formatted number on init.

## Examples

```html
<!-- Basic -->
<div class="form-element">
    <label for="amount">Amount</label>
    <input type="number" id="amount" name="amount" data-ashlar-number>
</div>

<!-- With decimal limit -->
<div class="form-element">
    <label for="price">Price</label>
    <input type="number" id="price" name="price"
           data-ashlar-number data-ashlar-number-decimals="2">
</div>

<!-- With min/max -->
<div class="form-element">
    <label for="quantity">Quantity</label>
    <input type="number" id="quantity" name="quantity"
           data-ashlar-number data-ashlar-number-min="0" data-ashlar-number-max="999999">
</div>

<!-- Pre-filled value -->
<div class="form-element">
    <label for="budget">Budget</label>
    <input type="number" id="budget" name="budget" value="1500000"
           data-ashlar-number>
</div>
```

## Integration with validate

Place `data-ashlar-validate` on the same input. The `required` attribute stays
on the visible input and works as expected:

```html
<div class="form-element">
    <label for="salary">Salary</label>
    <input type="number" id="salary" name="salary"
           required data-ashlar-validate data-ashlar-number>
    <ul data-ashlar-validate-errors>
        <li class="hidden" data-ashlar-validate-error="required">Required field</li>
    </ul>
</div>
```

## Integration with form

Works automatically. `serializeForm()` reads the hidden input (which has the
`name`). `populateForm()` sets the hidden input's value, which triggers the
display update.

---

## 🔧 Internals

Source: `components/number/src/number.js` and `components/number/src/number-model.js`. Each `[data-ashlar-number]` gets an `AshlarNumber` instance at `element.ashlarNumber`, holding `dom` (visible input), `_hidden` (hidden input), and bound `_onInput`/`_onKeyDown`/`_onPaste` handlers.

### Formatter cache

One `Intl.NumberFormat` instance per unique locale, cached at module level (`_formatterCache[locale]`), storing the formatter plus `groupSep`/`decimalSep` extracted once via `formatToParts()`. Supports standard spaces, commas, dots, and Unicode narrow no-break space (`\u202F` for `fr-FR`). Separate cache keys exist for decimal-capped and user-decimal-preserving formatters.

### Input flow

```mermaid
flowchart TD
    A["Read dom.value as raw"] --> B{"raw === '' or raw === '-'"}
    B -->|Yes| C["Set _hidden = '', dispatch ashlar-number:input, Return"]
    B -->|No| D["Extract locale separators and clean numeric string"]
    D --> E{"isNaN(num)"}
    E -->|Yes| F["Set _hidden = '', dispatch ashlar-number:input, Return"]
    E -->|No| G["Transformation: Apply data-ashlar-number-decimals cap"]
    G --> H{"maxAttr !== null && num > max"}
    H -->|Yes| I["Clamp num = max, Format max, Set _hidden = max, Set dom.value = max, Dispatch ashlar-number:input, Return"]
    H -->|No| J{"workingStr ends with decimalSep"}
    J -->|Yes| K["Set _hidden = num, Keep workingStr, Dispatch ashlar-number:input, Return"]
    J -->|No| L{"afterDecimal ends with '0'"}
    L -->|Yes| M["Set _hidden = num, Keep workingStr, Dispatch ashlar-number:input, Return"]
    L -->|No| N["Standard Format: Format num, Restore cursor, Set _hidden = num, Set dom.value = formatted, Dispatch ashlar-number:input"]
```

On every `input` event:
1. **Empty / Minus Sign:** Clears `_hidden` and dispatches `ashlar-number:input`.
2. **Parsing & Cleaning:** Numeric strings are cleaned of separators and parsed according to active locale rules.
3. **Decimal Cap Transformation:** `data-ashlar-number-decimals` truncates excessive decimal digits *before* trailing zero/separator checks.
4. **Max Clamping:** Evaluated *before* trailing separators/zeros to strictly prevent typing values beyond `max`.
5. **Trailing Decimals & Zeros:** Preserves input text during active progressive decimal typing, synchronizes `_hidden`, and dispatches `ashlar-number:input`.
6. **Standard Formatting:** `Intl.NumberFormat` formats the display value, restores cursor position via digit-count index calculation, synchronizes `_hidden`, and dispatches `ashlar-number:input`.

### Text elements

On an element other than `<input>`, the raw number is read from the first of: `data-ashlar-value`, a `data-ashlar-number` that carries a figure (`data-ashlar-number="1234.5"`), the text. When the element has no `data-ashlar-value`, `number` writes the figure there itself. That copy follows its source: when `data-ashlar-number` changes (a recycled `ashlar-table` row filled with another record), or the text is replaced, the figure is read from the source again and the copy is rewritten. A `data-ashlar-value` written by anyone else is left alone and still wins over `data-ashlar-number`.

### Backspace Separator Interception

When the cursor is positioned directly after a thousand separator (e.g. `1,|234`), pressing Backspace is intercepted by `_onKeyDown` (guarded against active range selections). It deletes the preceding digit directly and dispatches a native `input` event, keeping parent form validations (`validate`, `autosave`) synchronized and preventing infinite cursor traps.

### Hidden input value interceptor

`hidden.value` is wrapped via `Object.defineProperty` so programmatic sets (e.g. `populateForm()` writing `hidden.value = "1234"`) route through the same parse → format → display path as user input. Internal code writes through `_setHiddenRaw()`, which calls the prototype's original setter directly — bypassing the custom setter avoids the interceptor re-triggering itself (infinite loop).

### Auto-init

A single `document.body` `MutationObserver` watches `childList` (subtree — new `[data-ashlar-number]` elements auto-initialize via `findElements`) and `attributes` on `data-ashlar-number` (attribute added to an existing element initializes it in place).
