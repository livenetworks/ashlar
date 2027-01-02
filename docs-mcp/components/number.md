---
name: number
classification: simple
status: stable
domain: frontend
summary: Formats number inputs in real time based on active locales, syncing clean numeric data using hidden fields.
source: components/number/src/number.js
tags: [forms, formatting, inputs, numbers]
---

# 🔢 number

> **Classification:** 🟢 Simple Component / Locale-Aware Real-Time Formatter  
> Applied to an `<input type="number" name="..." data-ashlar-number>` or text input. On initialization, it converts the visible element
> to `<input type="text" inputmode="decimal">` and injects a hidden `<input type="hidden" name="...">` for form submission.
> On user `input`, it parses digits, writes the unformatted number to `hiddenInput.value`, and writes the formatted localized
> string (`Intl.NumberFormat`) into `visibleInput.value` while preserving cursor position.

---

## 1. Core Behavior & Responsibility

- **Core Role:** Formats numeric input fields (currency, quantities, decimals) in real time according to the current BCP 47 locale (e.g., `1.234.567,89` for `mk` or `1,234,567.89` for `en-US`), while preserving raw numbers for server payloads.
- **Dynamic DOM Refactoring:** On initialization, converts the target input element to `type="text" inputmode="decimal"` (disabling native spinners), strips the `name` attribute, and injects a sibling `<input type="hidden">` carrying that `name` attribute to store clean numeric values.
- **Two-Way Value Interception:** Overrides native DOM `value` property descriptors. Assigning values programmatically (e.g. `input.value = 1500.5`) to the visible or hidden input automatically synchronizes and updates the formatted presentation.
- **Intelligent Cursor Tracking:** Measures digit offsets before formatting to preserve the cursor's logical position when the user types or deletes characters in the middle of a formatted string.
- **Locale Synchronization:** Listens to global page language changes via a `MutationObserver` on the `document.documentElement` lang attribute, instantly formatting all fields if the page language shifts.
- Located in [`components/number/src/number.js`](../../components/number/src/number.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT perform form validation** — Only `data-ashlar-number-max` is clamped during typing. `data-ashlar-number-min` is a declared minimum: a prefix such as `1` of `10` cannot be blocked. The native `min`, error output and form blocking are delegated to [`validate`](./validate.md).
> - **Does NOT implement visual spinners or buttons** — Custom increment/decrement buttons are left to global CSS/markup layout.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

An input field configured for basic real-time formatting:

```html
<div class="form-element">
    <label for="amount">Amount:</label>
    <input type="number" id="amount" name="amount" data-ashlar-number />
</div>
```

> [!NOTE]
> **DOM Transformation Output:**
> After initialization, the structure above transforms into:
> ```html
> <div class="form-element">
>     <label for="amount">Amount:</label>
>     <input type="text" id="amount" data-ashlar-number inputmode="decimal" />
>     <input type="hidden" name="amount" />
> </div>
> ```

---

### Variant: Formatting Non-Input Text Elements (`<span>`, `<td>`, `<div>`)

`number` can also be applied directly to inline or block text elements (such as `<span>`, `<td>`, `<div>`, `<p>`). It parses the raw numeric value from `data-ashlar-value`, `data-ashlar-number`, or inner `textContent`, and formats `textContent` automatically according to the active locale.

#### HTML Markup

```html
<!-- Text content formatting -->
<span data-ashlar-number>1234567.89</span>
<!-- Output in mk/de: 1.234.567,89 | Output in en-US: 1,234,567.89 -->

<!-- Explicit value & decimals configuration -->
<td data-ashlar-number="1234.567" data-ashlar-number-decimals="2">1234.567</td>
<!-- Output in mk/de: 1.234,57 | Output in en-US: 1,234.57 (a maximum: 5000 stays 5,000, no zeros are added) -->
```

> [!NOTE]
> When applied to text elements, `number` does NOT create hidden inputs. It updates `textContent` in-place and preserves the unformatted raw number in `data-ashlar-value`. Whenever the parent `lang` attribute changes, all `data-ashlar-number` text elements re-format instantly.

---

### Variant 1: Decimal Place Restrictions

Locks the maximum number of decimal places permitted:

```html
<div class="form-element">
    <label for="price">Price (max. 2 decimals):</label>
    <input type="number" id="price" name="price"
           data-ashlar-number
           data-ashlar-number-decimals="2" />
</div>
```

---

### Variant 2: Min / Max Range

The maximum is clamped while typing. The minimum is declared; the native `min` is what [`validate`](./validate.md) checks:

```html
<div class="form-element">
    <label for="quantity">Quantity (1 to 1,000,000):</label>
    <input type="number" id="quantity" name="quantity" min="1"
           data-ashlar-number
           data-ashlar-number-min="1"
           data-ashlar-number-max="1000000" />
</div>
```

---

### Variant 3: Pre-filled SSR Value

When initialized with a server-rendered value, the raw value is automatically parsed, synced to the hidden input, and formatted on the visible field:

```html
<div class="form-element">
    <label for="budget">Budget:</label>
    <input type="number" id="budget" name="budget" value="1500000"
           data-ashlar-number
           data-ashlar-number-decimals="2" />
</div>
```

---

### Variant 4: validate and form Integration

`number` integrates with form verification and serialization components. The `required` state remains on the visible field for validation, while [`form`](./form.md) reads clean values from the hidden input:

```html
<form id="profile-form" data-ashlar-form>
    <div class="form-element">
        <label for="salary">Salary:</label>
        <input type="number" id="salary" name="salary"
               required
               data-ashlar-validate
               data-ashlar-number
               data-ashlar-number-decimals="2" />
        <ul data-ashlar-validate-errors>
            <li class="hidden" data-ashlar-validate-error="required">Salary field is required</li>
        </ul>
    </div>
</form>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-number` | `<input>` or text element (`<data>`, `<td>`, `<strong>`) | Flag or numeric string | — | Initializes numeric formatting. On a text element, a numeric value supplies the raw number when `data-ashlar-value` (or `value` on `<data>`) is absent. |
| `data-ashlar-number-decimals` | `<input>` or text element | `Number` | — | Caps the number of decimal places allowed. |
| `data-ashlar-number-min` | `<input>` | `Number` | — | Declared minimum. Not clamped while typing; pair with the native `min` and `validate`. |
| `data-ashlar-number-max` | `<input>` | `Number` | — | Maximum value clamp. Inputs exceeding this value are blocked. |
| `data-ashlar-fill-as` | `<input>` | `String` | — | Ported automatically to the hidden field to allow targeting by data filling systems. |

### Programmatic JS API

Instance interfaces accessed via `element.ashlarNumber`:

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarNumber.value` | *Property* | `Number` | Getter / Setter for raw values. Reading returns a `Number` (or `NaN`). Setting updates the hidden and formatted values. |
| `element.ashlarNumber.formatted` | *Property* | `String` | Getter. Returns the formatted display string visible to the user. |
| `element.ashlarNumber.destroy` | `()` | `void` | Restores the original type and name attributes, purges the hidden input, and breaks listener hooks. |

### Events API

All events bubble from the parent container (`this.dom`):

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-number:input` | Emits | No | Dispatched upon user input or programmatic value changes. | `{ value: Number, formatted: String }` |

---

## 4. CSS Styling & Behavioral Concept

### Visual Guidelines

Right-aligning inputs displaying currency or decimals improves dashboard legibility:

```scss
input[data-ashlar-number] {
    text-align: right;
    font-variant-numeric: tabular-nums;
}
```

### Behavioral Mechanics

1. **Smart Cursor Indexing:** Prior to string mutation, the component counts standard digits to the left of the selection bounds. Once formatted, it relocates selection focus back to the identical digit position using `setSelectionRange()`.
2. **Writing Edge Cases:**
  - **Negative Sign (`-`):** Allowed as a lone starting character to support typing negative values without throwing `NaN`.
  - **Trailing Separators (`123.` or `123,`):** Preserved during active input so users can input decimals without instant deletion.
  - **Paste Sanitation:** Pasting mixed text (such as `"$1,234.50 USD"`) intercepts the paste event, filters non-numeric characters (retaining signs and decimal points), and passes the cleaned input to the formatting engine.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Mobile Semantics

- **Virtual Keypad:** Applying `inputmode="decimal"` triggers numeric keyboard layouts on touch screen operating systems (iOS, Android).
- **Label Association:** Label relationships targeting the visible input ID are preserved.
- **Screen Reader Protection:** The generated `<input type="hidden">` is absent from tab flows and accessibility trees, preventing duplicate value announcements.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Units Inside a Text Element:**
>    On a text element, `number` replaces the whole text with the formatted number, so `$`, `%` or `ms` inside it is lost. Keep the unit outside: `<strong><data value="99.9" data-ashlar-number>99.9</data>%</strong>`.
> 2. **Reading Name Attributes in Scripts:**
>    Because the `name` attribute is moved to the hidden input, querying `visibleInput.name` returns empty. Use form serialization or reference the hidden element's value.
> 3. **Setting Formatted Strings Programmatically:**
>    Always pass raw `Number` objects when modifying `input.ashlarNumber.value`. Passing formatted strings (like `"1.500,00"`) results in incorrect value synchronization.
>    ```javascript
>    // ❌ WRONG
>    inputEl.ashlarNumber.value = "1.500,50";
>
>    // ✅ CORRECT
>    inputEl.ashlarNumber.value = 1500.50;
>    ```

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant DOM as Visible input [type="text"]
    participant Engine as number Engine
    participant Hidden as Hidden input [type="hidden"]
    participant App as Application Code

    Note over DOM, Engine: 1. Setup & Refactoring
    App->>DOM: Add data-ashlar-number
    Engine->>DOM: Read name, id, value
    Engine->>DOM: Set type="text" & inputmode="decimal", remove name
    Engine->>Hidden: Create sibling hidden input with name attribute

    Note over User, Hidden: 2. Input Handling
    User->>DOM: Type numeric string ("1234567")
    DOM->>Engine: input event triggered
    Engine->>Engine: Capture cursor offset index
    Engine->>Engine: Parse number & format using Intl.NumberFormat
    Engine->>DOM: Render formatted string ("1,234,567")
    Engine->>DOM: Reset cursor position
    Engine->>Hidden: Sync raw value ("1234567")
    Engine->>App: Emit 'ashlar-number:input' { value: 1234567, formatted: "1,234,567" }

    Note over App, DOM: 3. Dynamic Updates
    App->>DOM: Set el.ashlarNumber.value = 5000
    Engine->>Hidden: Sync hidden.value = "5000"
    Engine->>DOM: Render formatted string ("5,000")
    
    User->>DOM: Modify global <html lang="en-US">
    Engine->>DOM: Locale Observer fires
    Engine->>DOM: Update separators automatically ("5,000")
```

---

## 7. Related Components

- [`form.md`](./form.md) — Coordinates form serialization and population.
- [`validate.md`](./validate.md) — Implements validation constraints (like `required`, `min`, `max`) on input fields.
- [`persist.md`](./persist.md) — Preserves form state inside local/session storage.
