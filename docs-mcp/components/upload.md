---
name: upload
classification: simple
status: stable
domain: frontend
summary: A file upload component featuring drag-and-drop zones, progress tracking via progress, file extension and size validation, SSR hydration, and automatic hidden input generation for form submits.
source: components/upload/src/upload.js
tags: [upload, file-upload, drag-and-drop, progress, forms, hydration]
---

# 📁 upload

> **Classification:** 🟢 Simple Component  
> Applied to a `<div data-ashlar-upload="URL">` container enclosing an `<input type="file" hidden>` and a drop zone
> (`[data-ashlar-upload-zone]`). It intercepts file drops and picker changes, validates file constraints, clones `<template data-ashlar-template="ashlar-upload-item">`,
> and uploads files via `fetch(FormData)`. On upload completion, it injects an `<input type="hidden" name="file_ids[]" value="id">`
> into the DOM for native form submission.

---

## 1. Core Behavior & Responsibility

The `upload` component is a file upload manager supporting drag-and-drop file selection, real-time XHR progress tracking, client-side validation, SSR hydration of pre-existing attachments, and dynamic hidden input synchronization for form submissions.

The JavaScript source is located at [upload.js](../../components/upload/src/upload.js).

Key responsibilities include:
- **Drag-and-Drop Intake:** Listening for drag events (`dragover`, `dragleave`, `drop`) on `[data-ashlar-upload-zone]` and triggering selection on an authored native `<input type="file" multiple>` element.
- **XHR Progress & State Rendering:** Uploading files via `XMLHttpRequest` with live progress events updated on `[data-ashlar-progress]` for [`progress`](./progress.md) to manage.
- **SSR Hydration:** On initialization, hydrating existing server-rendered attachments declared inside `[data-ashlar-upload-list]` carrying `data-ashlar-upload-id` and synchronizing hidden inputs without wiping existing records.
- **Declarative Parameter Serialization:** Dynamically gathering any `<input>`, `<select>`, or `<textarea>` declared inside the `[data-ashlar-upload]` container and appending them into the `FormData` POST request.
- **Form Submit Integration:** Generating and syncing `<input type="hidden" name="file_ids[]" value="serverId">` (or custom field name) after every upload or deletion so native form submissions send current server IDs.
- **i18n Dictionary:** Reading localized error and action strings via `buildDict()` (`data-ashlar-upload-dict`) and formatting numbers via `Intl.NumberFormat`.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Toast Management:** It does not dispatch `ashlar-toast:enqueue`; instead it emits `ashlar-upload:invalid` and `ashlar-upload:error` bubbling events for [`ui-coordinator`](./ui-coordinator.md) to route to toasts.
> - **DOM Injection of Templates/Inputs:** It expects authored HTML markup (`<input type="file">`, `<template data-ashlar-template="ashlar-upload-item">`).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Below is a standard file upload dropzone:

```html
<div data-ashlar-upload="/files/upload" data-ashlar-upload-accept="pdf,doc,docx" data-ashlar-upload-delete="/files/{id}">
    <input type="file" multiple hidden>

    <template data-ashlar-template="ashlar-upload-item">
        <li data-ashlar-upload-item>
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-file"></use></svg>
            <span data-ashlar-field="name"></span>
            <span data-ashlar-field="sizeText"></span>
            <button type="button" data-ashlar-upload-action="remove" data-ashlar-attr="aria-label:removeLabel, title:removeLabel">
                <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
            <div data-ashlar-upload-progress>
                <div data-ashlar-progress="0"></div>
            </div>
        </li>
    </template>

    <div data-ashlar-upload-zone>
        <p>Drag files here or click to browse</p>
    </div>
    <ul data-ashlar-upload-list></ul>
</div>
```

### Variant 1: SSR Hydration in Edit Forms

Pre-rendered attachments on the server are hydrated on mount by tagging them with `data-ashlar-upload-item` and `data-ashlar-upload-id`:

```html
<div data-ashlar-upload="/api/uploads" data-ashlar-upload-delete="/api/uploads/{id}">
    <input type="file" multiple hidden>

    <!-- Pre-existing hidden inputs for SSR form submission -->
    <input type="hidden" name="file_ids[]" value="101">

    <div data-ashlar-upload-zone><p>Add attachments</p></div>
    <ul data-ashlar-upload-list>
        <li data-ashlar-upload-item data-ashlar-upload-id="101" data-ashlar-upload-ext="pdf" data-ashlar-upload-size="1200000">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-file"></use></svg>
            <span data-ashlar-field="name">contract.pdf</span>
            <span data-ashlar-field="sizeText">1.2 MB</span>
            <button type="button" data-ashlar-upload-action="remove">
                <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
        </li>
    </ul>
</div>
```

### Variant 2: Nested Metadata Parameters & Custom Field Names

Nested inputs inside the container are automatically appended to the `FormData` request:

```html
<div data-ashlar-upload="/api/uploads" 
     data-ashlar-upload-file-field="attachment" 
     data-ashlar-upload-ids-field="attachment_ids[]"
     data-ashlar-upload-max-size="5242880"
     data-ashlar-upload-max-files="3">
    <input type="file" multiple hidden>
    <input type="hidden" name="entity_id" value="42">
    <input type="hidden" name="category" value="invoices">

    <div data-ashlar-upload-zone><p>Upload invoices</p></div>
    <ul data-ashlar-upload-list></ul>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-upload` | Container | URL String | `""` | Endpoint URL for POST upload requests. |
| `data-ashlar-upload-zone` | Container / Element | *none* | — | Interactive drag-and-drop zone element (defaults to container). |
| `data-ashlar-upload-list` | Element (`<ul>`) | *none* | — | Target container where attachment items mount. |
| `data-ashlar-upload-item` | Element (`<li>`) | *none* | — | Attachment item row root in template or SSR markup. |
| `data-ashlar-upload-progress` | Element | *none* | — | Wrapper for upload progress bar. |
| `data-ashlar-upload-action="remove"` | Button | `"remove"` | — | Trigger button to remove an attachment item. |
| `data-ashlar-upload-accept` | Container / Input | String | `""` | Comma-separated allowed extensions or MIME types (`pdf,doc`, `image/*`). |
| `data-ashlar-upload-delete` | Container | Pattern String | `""` | Delete endpoint URL pattern containing `{id}`. |
| `data-ashlar-upload-max-size` | Container | Integer Bytes | `0` | Maximum file size in bytes (e.g. `5242880` for 5MB). |
| `data-ashlar-upload-max-files` | Container | Integer | `0` | Maximum total allowed files limit. |
| `data-ashlar-upload-file-field` | Container | String | `"file"` | Name of the file field in `FormData`. |
| `data-ashlar-upload-ids-field` | Container | String | `"file_ids[]"` | Name of the synchronized hidden form inputs. |
| `data-ashlar-upload-id` | Item (`<li>`) | String / Number | — | Server file ID for SSR hydration and deletion. |
| `data-ashlar-upload-size` | Item (`<li>`) | Integer Bytes | — | Optional raw byte size attribute for SSR items. |
| `data-ashlar-upload-local-id` | Item (`<li>`) | String | *runtime* | Client-generated local tracking ID (`file-1`, `file-2`). |
| `data-ashlar-upload-state` | Zone / Item | State String | *runtime* | Active state (`dragover`, `uploading`, `error`, `deleting`). |
| `data-ashlar-upload-ext` | Item (`<li>`) | Extension | *runtime* | Lowercase file extension for CSS/SCSS styling. |
| `data-ashlar-upload-dict` | Hidden `<li>` | String Key | — | Dictionary key for localized UI messages (`remove`, `error`, `unit-b`, etc.). |

### Programmatic JS API

The element API is exposed on the container element via `dom.ashlarUpload`.

| Method | Signature | Returns | Description |
|---|---|---|---|
| `dom.ashlarUpload.getFileIds()` | `()` | `Array<Number\|String>` | Returns array of uploaded server file IDs. |
| `dom.ashlarUpload.getFiles()` | `()` | `Array<Object>` | Returns array of uploaded file objects (`{ serverId, name, size }`). |
| `dom.ashlarUpload.upload(files)` | `(FileList\|File[])` | `void` | Programmatically triggers upload of files. |
| `dom.ashlarUpload.remove(id)` | `(String\|Number)` | `void` | Removes a file by `localId` or `serverId`. |
| `dom.ashlarUpload.clear()` | `()` | `void` | Deletes all uploaded files from the server and resets the UI. |
| `dom.ashlarUpload.destroy()` | `()` | `void` | Cleans up event listeners, Map state, and aborts active uploads. |

### Events API

All events bubble up (`bubbles: true`).

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-upload:request-upload` | Listens | No | Inbound command to upload files. | `{ files: FileList \| File[] }` |
| `ashlar-upload:request-remove` | Listens | No | Inbound command to remove a file. | `{ localId?: String, serverId?: String\|Number }` |
| `ashlar-upload:request-clear` | Listens | No | Inbound command to clear all files. | `{}` |
| `ashlar-upload:before-upload` | Emits | Yes | Fires before an upload starts. | `{ file: File }` |
| `ashlar-upload:before-remove` | Emits | Yes | Fires before a file is deleted/removed. | `{ localId: String, serverId: String\|Number }` |
| `ashlar-upload:before-clear` | Emits | Yes | Fires before clearing all files. | `{}` |
| `ashlar-upload:uploaded` | Emits | No | Fires after a file successfully uploads (2xx response). | `{ localId, serverId, name, size, response }` |
| `ashlar-upload:progress` | Emits | No | Fires on XHR upload progress updates. | `{ localId, file, percent, loaded, total }` |
| `ashlar-upload:invalid` | Emits | No | Fires when a file fails extension/size/count validation. | `{ file, reason }` |
| `ashlar-upload:error` | Emits | No | Fires when an upload or delete request fails. | `{ file, message, status, error }` |
| `ashlar-upload:removed` | Emits | No | Fires after a file is deleted from server and removed from DOM. | `{ localId, serverId }` |
| `ashlar-upload:cleared` | Emits | No | Fires after `clear()` wipes all file instances. | `{}` |

---

## 4. CSS Styling & Behavioral Concept

SCSS styles live in `theme/components/_upload.scss` and `theme/config/mixins/_upload.scss`.

### Attribute Hooks & States

- `[data-ashlar-upload]`: Main container wrapper.
- `[data-ashlar-upload-zone]`: Interactive drag-and-drop zone.
- `[data-ashlar-upload-zone][data-ashlar-upload-state="dragover"]`: Active dragover state.
- `[data-ashlar-upload-list]`: Unordered list (`<ul>`) holding file item rows.
- `[data-ashlar-upload-item]`: File item row (`<li>`).
- `[data-ashlar-upload-item][data-ashlar-upload-state="uploading"]`: Applied during active XHR transfer.
- `[data-ashlar-upload-item][data-ashlar-upload-state="error"]`: Applied when upload fails.
- `[data-ashlar-upload-item][data-ashlar-upload-state="deleting"]`: Applied while DELETE request is in flight.
- `[data-ashlar-upload-ext="pdf"]`: Carries lowercase file extension for CSS/SCSS icon and color styling.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **File Picker:** Authored `<input type="file">` element stays accessible for keyboard click triggers.
- **Icon Buttons:** Remove buttons receive `aria-label` and `title` populated via `dict.remove` or dictionary fallback.
- **Progress:** Progress is mapped onto `[data-ashlar-progress]` for native ARIA attributes (`role="progressbar"`, `aria-valuenow`).

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Missing Input Element:** The container MUST include an authored `<input type="file" multiple hidden>` element.
> 2. **Missing Template:** A `<template data-ashlar-template="ashlar-upload-item">` must be provided scoped within the container or at the document root.
> 3. **Hardcoding BEM Classes:** Do NOT rely on `.ashlar-upload__*` classes for JS behavior; bind all structure to `[data-ashlar-upload-*]` attributes.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Zone as Dropzone [data-ashlar-upload-zone]
    participant Upload as upload
    participant Coord as ui-coordinator
    participant Server as Backend Endpoint
    
    User->>Zone: Drop / Select File
    Upload->>Upload: Validate Accept, Max-Size, Max-Files
    
    alt Validation Failed
        Upload->>Coord: Emit ashlar-upload:invalid
        Coord->>User: Enqueue Error Toast
    else Validation Passed
        Upload->>Upload: Emit ashlar-upload:before-upload
        Upload->>Upload: Clone Template & Append [data-ashlar-upload-item]
        Upload->>Server: Send POST XHR (multipart/form-data)
        
        loop Progress Events
            Upload->>Upload: Update [data-ashlar-progress] & sizeText
            Upload->>Upload: Emit ashlar-upload:progress
        end
        
        alt Upload 2xx Success
            Server-->>Upload: { id, name, size }
            Upload->>Upload: Sync hidden inputs (idsFieldName)
            Upload->>Upload: Emit ashlar-upload:uploaded
        else Upload Failed
            Server-->>Upload: Error Response
            Upload->>Upload: Set state="error"
            Upload->>Coord: Emit ashlar-upload:error
            Coord->>User: Enqueue Error Toast
        end
    end
```

---

## 7. Related Components & Coordinators

- [`ui-coordinator`](./ui-coordinator.md) — Listens to `ashlar-upload:invalid` and `ashlar-upload:error` to display toasts.
- [`form`](./form.md) — Form wrapper that submits uploaded `file_ids[]`.
- [`progress`](./progress.md) — Manages ARIA and rendering on `[data-ashlar-progress]`.
- [`icon`](./icon.md) — Renders file extension icons based on markup.
