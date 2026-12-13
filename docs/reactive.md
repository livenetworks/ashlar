# Reactive Architecture Reference

How Ashlar components manage state and drive DOM updates. Covers the core DOM primitives (`fill`, `renderList`) and the `createBatcher` microtask scheduler.

For the high-level pattern summary, see [components/COMPONENTS.md — Reactive Rendering Pattern](../components/COMPONENTS.md).

---

## Two-Layer State Model

Every Ashlar component has two state layers that serve different purposes. They are not alternatives — they work together.

### External State — Attributes

Coordinators control components from outside via `setAttribute`. The component observes the change via `MutationObserver` and reacts.

```
coordinator.setAttribute('data-ln-profile-mode', 'edit')
    → MutationObserver fires
    → Component reacts to new attribute value
```

State is visible in the DOM inspector. Any code can read or set it. This is the intentional interface between the outside world and a component.

**Use for:** mode switches (`view`/`edit`), open/closed, loading state, active tab ID — any externally controlled flag.

### Internal State — JavaScript Memory & Batcher

Complex data (objects, arrays, cache records, query generation counters) lives inside the component instance in JS memory. Synchronous state changes schedule microtask renders via `createBatcher`.

```
this.data.push(newItem)
    → this._queueRender()
    → queueMicrotask schedules _render()
    → fill() + renderList() update DOM
    → Component emits change event
```

Internal state is not exposed directly as DOM attributes. Operational mechanics (promises, AbortController, queryGen) live in JS memory.

**Use for:** record lists, client caches, filter parameters, window indexes — operational data that does not belong on attributes.

### How they connect

An attribute change reaches the component through the single shared attribute observer and its declared effect:

```
coordinator.setAttribute('data-ln-profile-mode', 'edit')
    ↓
Shared attribute observer → declared effect
    ↓
this.state.mode = 'edit'
this.scheduleRender()
    ↓
fill() updates DOM
    ↓
dispatch('ln-profile:changed', { mode: 'edit' })
```

The attribute is the interface. The instance fields are working memory, and changing them triggers nothing until the component schedules a render.

---

## `fill(root, data)` — Declarative DOM Binding

`fill` reads four data attributes from the subtree of `root` and applies values from `data`. Eliminates manual `querySelector` + assignment chains.

```javascript
import { fill } from '../ln-core';

fill(containerEl, {
    name: 'Dalibor',
    email: 'dalibor@example.com',
    avatar: '/img/dalibor.jpg',
    isAdmin: true,
    isBanned: false
});
```

### Bindings

> [!IMPORTANT]
> **These are `fill()` bindings — NOT components.**
> `data-ln-field`, `data-ln-attr`, `data-ln-show`, and `data-ln-class` are the four
> binding instructions the `fill(root, data)` helper reads from `ln-core`. None is a
> custom element or auto-initializing component — there is no `ln-field`, `ln-attr`,
> `ln-show`, or `ln-class`. They do nothing on their own and take effect only where a
> component explicitly calls `fill()`. Apply them to standard HTML tags (`<h3>`, `<img>`,
> `<span>`, …).

**`data-ln-field="prop"` → `textContent`**

```html
<h3 data-ln-field="name"></h3>
<p data-ln-field="email"></p>
```

Sets `el.textContent = String(data[prop])` only when the value differs. Missing or `undefined` properties are not written; `null` clears to empty text; `''` writes an empty string.

> [!WARNING]
> **`data-ln-field` works only where `fill()` runs — and nothing calls `fill()` automatically.**
> A component must call `fill(root, data)` explicitly, and re-call it to update. Inside a
> `renderList` template it works when `fillFn` calls `fill()`; `ln-table` row templates never
> call `fill()` and use `{{ field }}` / `data-ln-table-cell-attr` instead. Decision matrix:
> [docs/architecture/data-flow.md](./architecture/data-flow.md).

---

**`data-ln-attr="attr:prop, attr:prop"` → `setAttribute`**

```html
<img data-ln-attr="src:avatar, alt:name">
<a data-ln-attr="href:url">Link</a>
```

Each comma-separated pair maps one attribute to one data property, writing only when the value differs. Missing or `undefined` properties are not written; `null` removes the attribute; `''` writes an empty string. For `value:prop`, `fill()` also sets the control's `.value` (`null` clears it).

---

**`data-ln-show="prop"` → `classList.toggle('hidden', !value)`**

```html
<span data-ln-show="isAdmin">Admin</span>
<div data-ln-show="hasError">...</div>
```

Checks `prop in data`, then toggles `.hidden` by `!data[prop]`. A truthy value shows the element; falsy hides it.

---

**`data-ln-class="cls:prop, cls:prop"` → `classList.toggle(cls, !!value)`**

```html
<li data-ln-class="active:isSelected, disabled:isLocked">
```

Checks `prop in data`, then toggles each class by `!!data[prop]`.

---

### Rules

- **Idempotent & diff-checked** — only differing values are written
- **Missing vs. `null` vs. `''`** — `undefined` or missing properties are not written (existing content is preserved); `null` clears (empty text for `data-ln-field`, `removeAttribute` for `data-ln-attr`); `''` writes the empty string
- **Form controls** — `data-ln-field` writes `textContent`; `data-ln-attr="value:prop"` sets both the attribute and `.value`; populate full forms with `populateForm` / `lnFill`
- **Scoped** — only queries within `root`, and skips elements inside a nested `[data-ln-fillable]` or a `renderList` row

---

## `renderList(container, items, tpl, keyFn, fillFn, tag)` — Keyed List Rendering

Renders a list with in-place DOM reuse. A row whose key stays is the same element, so its focus, typed text, event listeners, and nested components survive. Only genuinely new items are cloned from the template.

```javascript
import { renderList, fill } from '../ln-core';

renderList(
    this.dom.querySelector('[data-app-user-list-body]'),
    this.state.users,
    'user-item',                          // <template data-ln-template="user-item">
    function (user) { return user.id; },  // key function — must return unique string/number
    function (el, user, idx) {
        fill(el, {
            name: user.name,
            email: user.email,
            isAdmin: user.role === 'admin'
        });
    },
    'app-user-list'                       // optional — componentTag for template-not-found warning
);
```

### How it works

1. Existing children are matched to items by `data-ln-render-key` — a row whose key stays is the same element, updated in place by `fillFn(existingEl, item, i)`
2. New keys clone the template, set `data-ln-render-key`, and run `fillFn(newEl, item, i)`; keys no longer in `items` are removed
3. Only rows that change place are moved (`reorderChildren`); rows already in order are not touched
4. Duplicate keys render every item and emit a `console.warn` in development; a throwing `keyFn` or `fillFn` leaves the container as it was

### Requirements

- Each item must have a stable unique key (typically `id`)
- The template name is `{value}` matching `<template data-ln-template="{value}">`
- `fillFn` signature: `(el, item, index)` — `el` is the cloned/reused root element

---

## State Synchronization & Microtask Batching

Ashlar components manage internal state directly on component instances (or via `ln-data-store` for domain entities) rather than heavyweight reactive proxy wrappers, maintaining the DOM and attributes as the observable single source of truth.

---

## `createBatcher(renderFn, afterRender)` — Render Scheduler

Returns a `schedule()` function. The first call to `schedule()` enqueues `renderFn` via `queueMicrotask`. Subsequent calls within the same synchronous block are no-ops. After `renderFn` runs, `afterRender` is called (if provided).

```javascript
import { createBatcher } from '../ln-core';

const self = this;

const scheduleRender = createBatcher(
    function () { self._render(); },
    function () { self._afterRender(); }  // fires after render — dispatch events here
);

this.state = { key: null, count: 0 };
this.scheduleRender = scheduleRender;
```

### Why batching matters

Without batching, calling `_render()` after each synchronous state mutation triggers multiple renders:

```javascript
this.state.name = 'Dalibor';
this._render();
this.state.email = 'a@b.com';
this._render();
this.state.mode = 'edit';
this._render();
// 3 renders for one logical operation
```

With `createBatcher`:

```javascript
this.state.name = 'Dalibor';
this.scheduleRender();   // queued
this.state.email = 'a@b.com';
this.scheduleRender();   // already queued, no-op
this.state.mode = 'edit';
this.scheduleRender();   // already queued, no-op
// --- microtask checkpoint ---
// _render() fires once with final state
```

This uses the native `queueMicrotask` API. In development, 100 rounds without a task give one `console.warn`, and a loop is never stopped; see [Loop diagnostics](../components/ln-core/README.md#loop-diagnostics).

### Canonical Render Loop

`createBatcher` + `fill` work together as a lean microtask rendering unit:

```javascript
import { createBatcher, fill, dispatch } from '../ln-core';

function _component(dom) {
    this.dom = dom;
    this.state = {
        label: '',
        value: null,
        isActive: false
    };
    const self = this;

    this.scheduleRender = createBatcher(
        function () {
            if (!self._destroyed) {
                self._render();
            }
        },
        function () {
            if (!self._destroyed) {
                dispatch(self.dom, 'ln-example:changed', {
                    value: self.state.value
                });
            }
        }
    );
}

_component.prototype._render = function () {
    fill(this.dom, this.state);
};

_component.prototype.setValue = function (val) {
    this.state.value = val;
    this.scheduleRender();
};
```

Any number of `scheduleRender()` calls in one synchronous block give one render. The notification event fires after the DOM is updated.

---

## Attribute ↔ State Bridge

When a coordinator sets an attribute, the single shared attribute observer invokes the `effect` declared in `registerComponent`'s `attributes` table, which updates state and schedules a render:

```javascript
const ATTRIBUTES = {
    'data-app-profile':      { type: 'marker' },
    'data-app-profile-mode': {
        type: 'enum',
        values: ['view', 'edit'],
        fallback: 'view',
        effect: function (dom) {
            const inst = dom.appProfile;
            if (!inst) return;
            inst.state.mode = dom.getAttribute('data-app-profile-mode') || 'view';
            inst.scheduleRender();
        }
    }
};

registerComponent('data-app-profile', 'appProfile', _component, 'app-profile', {
    attributes: ATTRIBUTES
});
```

The attribute is the external interface. Attribute changes update instance state and call `scheduleRender()` rather than mutating DOM nodes directly inside the effect.

---

## Data Attributes Reference

| Attribute | Location | Read by | Effect |
|-----------|----------|---------|--------|
| `data-ln-field="prop"` | template / live DOM | `fill` | `el.textContent = data[prop]` |
| `data-ln-attr="attr:prop, ..."` | template / live DOM | `fill` | `el.setAttribute(attr, data[prop])` |
| `data-ln-show="prop"` | template / live DOM | `fill` | `classList.toggle('hidden', !data[prop])` |
| `data-ln-class="cls:prop, ..."` | template / live DOM | `fill` | `classList.toggle(cls, !!data[prop])` |
| `data-ln-render-key="id"` | rendered list item | `renderList` | keyed DOM node reuse |

Existing component attributes (`data-ln-modal`, `data-ln-tabs`, etc.) are not part of this layer.

---

## Complete Example

A bundled app imports from `@livenetworks/ashlar/components/ln-core/index.js` (and does not also load the IIFE bundle). On a script-tag page, `registerComponent`, `createBatcher`, `dispatch`, `fill`, and `renderList` are all available on `window.lnCore`.

```javascript
import {
    registerComponent, createBatcher, dispatch, fill, renderList
} from '@livenetworks/ashlar/components/ln-core/index.js';

(function () {
    const DOM_SELECTOR = 'data-app-user-list';
    const DOM_ATTRIBUTE = 'appUserList';
    if (window[DOM_ATTRIBUTE] !== undefined) return;

    const ATTRIBUTES = {
        'data-app-user-list': { type: 'marker', description: 'Activates the user list component' },
        'data-app-user-list-selected': {
            type: 'string',
            effect: function (dom) {
                const inst = dom[DOM_ATTRIBUTE];
                if (!inst || inst._destroyed) return;
                inst.state.selectedId = dom.getAttribute('data-app-user-list-selected') || null;
                inst.scheduleRender();
            },
            description: 'Currently selected user ID'
        }
    };

    function _component(dom) {
        this.dom = dom;
        this._destroyed = false;
        this.state = {
            users: [],
            selectedId: dom.getAttribute('data-app-user-list-selected') || null
        };
        const self = this;

        this.scheduleRender = createBatcher(
            function () {
                if (!self._destroyed) self._render();
            },
            function () {
                if (!self._destroyed) {
                    dispatch(self.dom, 'app-user-list:changed', {
                        count: self.state.users.length
                    });
                }
            }
        );

        this._handlers = {
            'app-user-list:request-load': function (e) {
                self.state.users = (e.detail && e.detail.users) ? e.detail.users.slice() : [];
                self.scheduleRender();
            },
            'app-user-list:request-select': function (e) {
                self.state.selectedId = e.detail ? e.detail.id : null;
                self.scheduleRender();
            },
            'app-user-list:request-add': function (e) {
                if (!e.detail || !e.detail.user) return;
                self.state.users.push(e.detail.user);
                self.scheduleRender();
            },
            'app-user-list:request-remove': function (e) {
                const id = e.detail && e.detail.id;
                const idx = self.state.users.findIndex(function (u) { return u.id === id; });
                if (idx !== -1) {
                    self.state.users.splice(idx, 1);
                    self.scheduleRender();
                }
            }
        };

        for (const [ev, fn] of Object.entries(this._handlers)) {
            this.dom.addEventListener(ev, fn);
        }

        this._render();
        return this;
    }

    _component.prototype._render = function () {
        const self = this;
        const body = this.dom.querySelector('[data-app-user-list-body]');

        renderList(
            body,
            this.state.users,
            'user-item',
            function (u) { return u.id; },
            function (el, user) {
                el.classList.toggle('active', String(user.id) === String(self.state.selectedId));
                fill(el, {
                    avatar: user.avatar,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isAdmin: user.role === 'admin'
                });
            },
            'app-user-list'
        );

        fill(this.dom, {
            'user-count': this.state.users.length,
            'has-users': this.state.users.length > 0
        });
    };

    _component.prototype.destroy = function () {
        this._destroyed = true;
        for (const [ev, fn] of Object.entries(this._handlers)) {
            this.dom.removeEventListener(ev, fn);
        }
        this._handlers = {};
        delete this.dom[DOM_ATTRIBUTE];
    };

    registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, _component, 'app-user-list', {
        attributes: ATTRIBUTES
    });
})();
```

```html
<template data-ln-template="user-item">
    <li>
        <img data-ln-attr="src:avatar, alt:name">
        <p data-ln-field="name"></p>
        <p data-ln-field="email"></p>
        <p data-ln-field="role"></p>
        <span data-ln-show="isAdmin">Admin</span>
    </li>
</template>

<section data-app-user-list>
    <ul data-app-user-list-body></ul>
    <p data-ln-show="has-users">
        <span data-ln-field="user-count"></span> users
    </p>
</section>
```
