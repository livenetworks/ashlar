# upload

> Applied to a `<div data-ashlar-upload="URL">` container enclosing an `<input type="file" hidden>` and a drop zone
> (`[data-ashlar-upload-zone]`). It intercepts file drops and picker changes, validates file constraints, clones `<template data-ashlar-template="ashlar-upload-item">`,
> and uploads files via `fetch(FormData)`. On upload completion, it injects an `<input type="hidden" name="file_ids[]" value="id">`
> into the DOM for native form submission.

## Rationale & Mindset

The `upload` component follows an **HTML-first declarative design mindset**:
* **Inputs as Parameters**: Any metadata sent alongside uploaded files is defined via standard form fields (`<input type="hidden">`, `<select>`, etc.) inside the `[data-ashlar-upload]` container and dynamically serialized into `FormData`.
* **Zero JS UI Strings**: Localized messages and unit labels live in `<ul hidden><li data-ashlar-upload-dict="..."></li></ul>` (read once via `buildDict`), with number formatting resolved via `Intl.NumberFormat` with `getLocale(dom)`.
* **Pure Data Attributes (No BEM in JS)**: All JS behaviors bind strictly to declarative attributes (`[data-ashlar-upload-zone]`, `[data-ashlar-upload-list]`, `[data-ashlar-upload-item]`, `[data-ashlar-upload-progress]`, `[data-ashlar-progress]`, `[data-ashlar-upload-action="remove"]`).
* **SSR Hydration**: Pre-rendered server files inside `[data-ashlar-upload-list]` carrying `data-ashlar-upload-id="123"` are automatically hydrated into internal state on mount.

## Attributes

| Attribute | Element | Description |
|-----------|---------|-------------|
| `data-ashlar-upload="URL"` | Container | Upload POST endpoint URL |
| `data-ashlar-upload-accept=".pdf,.doc"` | Container / Input | Allowed extensions or MIME patterns (e.g. `pdf,doc`, `.pdf,.docx`, `image/*`) |
| `data-ashlar-upload-delete="URL/{id}"` | Container | Optional delete URL pattern containing `{id}` |
| `data-ashlar-upload-max-size="10485760"` | Container | Maximum allowed file size in bytes |
| `data-ashlar-upload-max-files="5"` | Container | Maximum total uploaded files limit |
| `data-ashlar-upload-file-field="file"` | Container | Name of the file field in `FormData` (default: `file`) |
| `data-ashlar-upload-ids-field="file_ids[]"` | Container | Name of the synced hidden inputs (default: `file_ids[]`) |
| `data-ashlar-upload-dict="key"` | Hidden `<li>` | Dictionary entries for translations |

## Dictionary (i18n)

All keys are optional. Dict entries are read once at init via `buildDict()` and removed from the DOM:

| Key | Purpose | Fallback |
|-----|---------|----------|
| `remove` | Remove button aria-label and tooltip | `Remove` |
| `error` | Status text when upload fails | `Error` |
| `unit-b`, `unit-kb`, `unit-mb`, `unit-gb` | Localized byte units | `B`, `KB`, `MB`, `GB` |

## HTML Structure

```html
<div data-ashlar-upload="/files/upload" data-ashlar-upload-accept="pdf,doc,docx" data-ashlar-upload-delete="/files/{id}">
    <input type="file" multiple hidden>

    <!-- Scoped Template -->
    <template data-ashlar-template="ashlar-upload-item">
        <li data-ashlar-upload-item>
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-file"></use></svg>
            <span data-ashlar-field="name"></span>
            <span data-ashlar-field="sizeText"></span>
            <button type="button" data-ashlar-upload-action="remove" data-ashlar-attr="aria-label:removeLabel, title:removeLabel">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
            <div data-ashlar-upload-progress>
                <div data-ashlar-progress="0"></div>
            </div>
        </li>
    </template>

    <div data-ashlar-upload-zone>
        <p>Drop files here or click to browse</p>
    </div>

    <ul data-ashlar-upload-list>
        <!-- SSR Pre-rendered files are hydrated automatically on mount -->
        <li data-ashlar-upload-item data-ashlar-upload-id="42" data-ashlar-upload-ext="pdf" data-ashlar-upload-size="1200000">
            <span data-ashlar-field="name">contract.pdf</span>
            <span data-ashlar-field="sizeText">1.2 MB</span>
            <button type="button" data-ashlar-upload-action="remove"><svg class="icon"><use href="#ashlar-icon-x"></use></svg></button>
        </li>
    </ul>
</div>
```

## Programmatic API

```javascript
const el = document.querySelector('[data-ashlar-upload]');

el.ashlarUpload.getFileIds();   // ['42', '43']
el.ashlarUpload.getFiles();     // [{ serverId: '42', name: 'contract.pdf', size: 1200000 }]
el.ashlarUpload.upload(files);  // Upload FileList or Array of File objects
el.ashlarUpload.remove(id);     // Remove by localId or serverId
el.ashlarUpload.clear();        // Clear and delete all files
el.ashlarUpload.destroy();      // Clean up listeners and abort in-flight uploads
```

## Custom Events

| Event | Type | Detail |
|-------|------|--------|
| `ashlar-upload:request-upload` | Command | `{ files: FileList \| File[] }` |
| `ashlar-upload:request-remove` | Command | `{ localId?: string, serverId?: string\|number }` |
| `ashlar-upload:request-clear` | Command | `{}` |
| `ashlar-upload:before-upload` | Cancelable | `{ file: File }` |
| `ashlar-upload:before-remove` | Cancelable | `{ localId: string, serverId: string\|number }` |
| `ashlar-upload:before-clear` | Cancelable | `{}` |
| `ashlar-upload:uploaded` | Notification | `{ localId, serverId, name, size, response }` |
| `ashlar-upload:progress` | Notification | `{ localId, file, percent, loaded, total }` |
| `ashlar-upload:removed` | Notification | `{ localId, serverId }` |
| `ashlar-upload:invalid` | Notification | `{ file, reason }` |
| `ashlar-upload:error` | Notification | `{ file, message, status, error }` |
| `ashlar-upload:cleared` | Notification | `{}` |

---

## 🔧 Internals

Source: `components/upload/src/upload.js`. Registered via `registerComponent('data-ashlar-upload', 'ashlarUpload', AshlarUpload, 'upload')`.

### State & Storage
Each container holds an internal `uploadedFiles` Map (`localId -> { serverId, name, size, xhr? }`). Unique local IDs (`file-1`, `file-2`, ...) identify in-DOM items across their lifecycle.

### SSR Hydration Flow
During `_hydrate()`, `upload` scans `[data-ashlar-upload-list] [data-ashlar-upload-item]` and pre-rendered hidden inputs:
1. Resolves `serverId` from `data-ashlar-upload-id` and assigns a local identifier (`data-ashlar-upload-local-id`).
2. Reads `name` from `[data-ashlar-field="name"]` and `size` from `data-ashlar-upload-size` or `[data-ashlar-field="sizeText"]`.
3. Registers existing files into `uploadedFiles` and ensures hidden `<input type="hidden" name="file_ids[]">` elements match without duplicates.

### Upload Flow
1. Files dropped or picked pass through client validation (`accept`, `maxSize`, `maxFiles`). If invalid, `ashlar-upload:invalid` is emitted.
2. `dispatchCancelable('ashlar-upload:before-upload', { file })` is checked.
3. The scoped template `ashlar-upload-item` is cloned and mounted into `[data-ashlar-upload-list]`, stamped with `data-ashlar-upload-local-id` and `data-ashlar-upload-ext`.
4. `FormData` is built by appending the file under `fileFieldName` and serializing any nested inputs (skipping `idsFieldName`).
5. Real-time progress updates `[data-ashlar-progress]` attribute and emits `ashlar-upload:progress`.
6. On success, `data-ashlar-upload-id` is assigned, size is formatted via `Intl.NumberFormat`, hidden inputs are synced via `_syncHiddenInputs()`, and `ashlar-upload:uploaded` is dispatched.

### Removal & Clear Flows
- **`remove(id)`**: Cancels in-flight XHR if active. If `serverId` exists and a delete URL pattern is configured, sends a `DELETE` request. On success, removes the item from DOM, deletes from `uploadedFiles`, syncs hidden inputs, and emits `ashlar-upload:removed`.
- **`clear()`**: Checks `ashlar-upload:before-clear` once. Aborts all active uploads, issues background DELETE requests for existing server files, clears `uploadedFiles`, empties the list container, syncs hidden inputs, and immediately emits `ashlar-upload:cleared`.

### Teardown
`destroy()` aborts all pending XHRs, removes event listeners (drag/drop, input change, removal clicks, command listeners), and clears internal state and dictionary.
