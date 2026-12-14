---
title: Upload
summary: Drag-and-drop and click-to-browse file uploader using XHR multipart uploads, live progress tracking, client validation, SSR hydration, and hidden input sync.
since: 3.0
category: UI Components
order: 34
---

# Upload

> Multipart `XMLHttpRequest` file uploader that binds a drop zone, file picker, item template, and `<input type="hidden">` list so uploaded attachments work seamlessly with standard HTML form submissions.

Upload handles drag-and-drop and click-to-browse file selection, validates count, type, and size constraints before sending requests, streams upload progress into [Progress](./progress.md), hydrates pre-existing server-rendered items, and syncs hidden form inputs with uploaded file IDs.

## When to use it

- Uploading attachments immediately on selection with live percentage progress bars (`XMLHttpRequest` upload events).
- Edit forms that already contain server-saved attachments needing both deletion support and newly uploaded files.
- Forms that submit final saved records with an array of uploaded attachment IDs (`file_ids[]` or a custom hidden field name).

## Quick start

```html
<div
	data-ashlar-upload="/files/upload"
	data-ashlar-upload-accept="pdf,doc,docx"
	data-ashlar-upload-delete="/files/{id}"
	data-ashlar-upload-max-size="5242880"
	data-ashlar-upload-max-files="5"
>
	<input type="file" multiple hidden>

	<ul hidden>
		<li data-ashlar-upload-dict="remove">Remove file</li>
		<li data-ashlar-upload-dict="error">Upload failed</li>
	</ul>

	<template data-ashlar-template="ashlar-upload-item">
		<li data-ashlar-upload-item>
			<span data-ashlar-icon="file" aria-hidden="true"></span>
			<span data-ashlar-field="name"></span>
			<span data-ashlar-field="sizeText"></span>
			<div data-ashlar-upload-progress>
				<div data-ashlar-progress="0"></div>
			</div>
			<button
				type="button"
				class="btn btn-ghost btn-sm"
				data-ashlar-upload-action="remove"
				data-ashlar-attr="aria-label:removeLabel, title:removeLabel"
			>
				<span data-ashlar-icon="x" aria-hidden="true"></span>
			</button>
		</li>
	</template>

	<div data-ashlar-upload-zone class="card">
		<p>Drag files here or click to browse</p>
	</div>

	<ul data-ashlar-upload-list></ul>
</div>
```

## How it works

1. **Trigger & drop intake:** Clicking `[data-ashlar-upload-zone]` (or the root container when no separate zone is marked) triggers the nested `<input type="file">`. Dragging files over the zone sets `data-ashlar-upload-state="dragover"` until drop or dragleave.
2. **Client validation:** Each selected or dropped file is checked against `maxFiles`, `accept` (matching extensions like `pdf` or MIME types/wildcards like `image/*`, falling back to `<input accept>`), and `maxSize` in bytes. Failures emit `ashlar-upload:invalid` with `{ file, reason }`.
3. **Template cloning & upload:** For each valid file passing cancelable `ashlar-upload:before-upload`, `upload` clones the `ashlar-upload-item` template with [Fill](./fill.md), mounts it into `[data-ashlar-upload-list]`, assigns `data-ashlar-upload-local-id`, `data-ashlar-upload-ext`, and `data-ashlar-upload-state="uploading"`, and starts an `XMLHttpRequest` `POST`.
4. **Payload headers & metadata:** The multipart `FormData` sends the file under `fileFieldName` (`"file"` default) along with every other named non-file input inside the container (excluding `idsFieldName`). Requests automatically include `X-Requested-With: XMLHttpRequest`, `Accept: application/json`, and `X-CSRF-TOKEN` when `<meta name="csrf-token">` exists.
5. **Progress & completion:** During transfer, XHR `progress` updates `[data-ashlar-progress]` and emits `ashlar-upload:progress`. When `data-ashlar-upload-state` is `"uploading"`, `[data-ashlar-upload-progress]` is shown; otherwise CSS hides it. On a `2xx` JSON response, `upload` sets `data-ashlar-upload-id` and reconciles matching `<input type="hidden" name="<idsFieldName>">` elements inside the container.
6. **Removal & SSR hydration:** At boot, pre-existing `[data-ashlar-upload-item][data-ashlar-upload-id]` rows and existing hidden ID inputs are hydrated into `uploadedFiles`. Clicking `[data-ashlar-upload-action="remove"]` (or calling `remove(id)`) sets `data-ashlar-upload-state="deleting"` and issues a `DELETE` request if `data-ashlar-upload-delete` (or `{id}` in `data-ashlar-upload`) resolves to a URL, then removes the row and syncs hidden inputs.

## Examples

### Hydrating existing attachments in an edit form

Server-rendered `<li data-ashlar-upload-item data-ashlar-upload-id="...">` elements inside `[data-ashlar-upload-list]` are picked up automatically on mount alongside matching hidden inputs:

```html
<form method="post" action="/contracts/12">
	<div data-ashlar-upload="/api/uploads" data-ashlar-upload-delete="/api/uploads/{id}">
		<input type="file" multiple hidden>
		<input type="hidden" name="file_ids[]" value="101">

		<template data-ashlar-template="ashlar-upload-item">
			<li data-ashlar-upload-item>
				<span data-ashlar-field="name"></span>
				<span data-ashlar-field="sizeText"></span>
				<div data-ashlar-upload-progress><div data-ashlar-progress="0"></div></div>
				<button type="button" class="btn btn-ghost btn-sm" data-ashlar-upload-action="remove">Remove</button>
			</li>
		</template>

		<div data-ashlar-upload-zone class="card"><p>Add attachments</p></div>

		<ul data-ashlar-upload-list>
			<li
				data-ashlar-upload-item
				data-ashlar-upload-id="101"
				data-ashlar-upload-ext="pdf"
				data-ashlar-upload-size="1200000"
			>
				<span data-ashlar-field="name">contract.pdf</span>
				<span data-ashlar-field="sizeText">1.2 MB</span>
				<button type="button" class="btn btn-ghost btn-sm" data-ashlar-upload-action="remove">
					Remove
				</button>
			</li>
		</ul>
	</div>

	<div class="form-actions">
		<button type="submit" class="btn">Save contract</button>
	</div>
</form>
```

### Sending extra metadata and customizing field names

Any nested named inputs (`<input>`, `<select>`, `<textarea>`) inside `[data-ashlar-upload]` other than the file picker and `idsFieldName` hidden IDs are appended to every upload's `FormData`:

```html
<div
	data-ashlar-upload="/api/uploads"
	data-ashlar-upload-file-field="attachment"
	data-ashlar-upload-ids-field="attachment_ids[]"
>
	<input type="file" multiple hidden>
	<input type="hidden" name="folder_id" value="42">
	<!-- ...zone, template, list... -->
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-upload` | Root container *(author)* | URL string | `""` | Upload `POST` endpoint URL (also serves as fallback delete pattern if it contains `{id}`). |
| `data-ashlar-upload-accept` | Root container *(author)* | Comma-separated extensions or MIME patterns | `""` | Allowed file extensions or MIME types (e.g. `"pdf,jpg,image/*"`). Falls back to `<input accept>`. |
| `data-ashlar-upload-delete` | Root container *(author)* | URL pattern with `{id}` | `""` | Endpoint used for `DELETE` requests when removing uploaded or hydrated items. |
| `data-ashlar-upload-max-size` | Root container *(author)* | Integer (bytes) | `0` | Per-file size limit in bytes (`0` disables the limit). |
| `data-ashlar-upload-max-files` | Root container *(author)* | Integer | `0` | Maximum total active files allowed (`0` disables the limit). |
| `data-ashlar-upload-file-field` | Root container *(author)* | String | `"file"` | Multipart form field name under which each file is uploaded. |
| `data-ashlar-upload-ids-field` | Root container *(author)* | String | `"file_ids[]"` | `name` used on generated `<input type="hidden">` elements for form submission. |
| `data-ashlar-upload-zone` | Interactive element *(author)* | Marker (no value) | — | Click and drag-and-drop target; defaults to the root container if omitted. |
| `data-ashlar-upload-list` | List container *(author)* | Marker (no value) | — | Parent `<ul>` receiving cloned file item rows. |
| `data-ashlar-upload-item` | Row element *(author)* | Marker (no value) | — | Item root in the template or SSR attachment list. |
| `data-ashlar-upload-progress` | Progress wrapper *(author)* | Marker (no value) | — | Shown only while its row is in `data-ashlar-upload-state="uploading"`. |
| `data-ashlar-upload-action` | Action button *(author)* | `"remove"` *(schema also lists `"retry"`, not handled at runtime)* | — | Button inside an item row; clicking `"remove"` triggers `remove()`. |
| `data-ashlar-upload-dict` | `<li data-ashlar-upload-dict="key">` *(author)* | `"remove" \| "error" \| "unit-b" \| "unit-kb" \| "unit-mb" \| "unit-gb"` | — | Dictionary overrides inside `<ul hidden>` for labels, errors, and unit symbols. |
| `data-ashlar-upload-id` | Item row *(author SSR / runtime)* | Server ID string/number | — | Backend ID attached after upload or from SSR HTML. |
| `data-ashlar-upload-size` | Item row *(author SSR)* | Integer (bytes) | — | Raw file size carried on SSR items for `getFiles()`. |
| `data-ashlar-upload-ext` | Item row *(author SSR / runtime)* | Lowercase extension string | — | Normalized file extension (`"pdf"`, `"png"`) for styling hooks. |
| `data-ashlar-upload-local-id` | Item row *(runtime)* | `"file-N"` | — | Client-side tracking ID assigned at clone time. |
| `data-ashlar-upload-state` | Zone or item row *(runtime)* | Zone: `"dragover"`; Item: `"uploading" \| "error" \| "deleting"` | — | Active UI state attribute on the dropzone or attachment item. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-upload:request-upload` | No *(inbound)* | `{ files: FileList \| File[] }` | Starts validation and upload for external file lists. |
| `ashlar-upload:request-remove` | No *(inbound)* | `{ localId?: string, serverId?: string \| number }` | Triggers removal of the matching item. |
| `ashlar-upload:request-clear` | No *(inbound)* | `{}` | Triggers clearing of all active items. |
| `ashlar-upload:before-upload` | Yes | `{ file: File }` | Fires before cloning/uploading a validated file; cancel to block upload. |
| `ashlar-upload:before-remove` | Yes | `{ localId: string, serverId: string \| number \| null }` | Fires before deleting/removing an item; cancel to keep it. |
| `ashlar-upload:before-clear` | Yes | `{}` | Fires before `clear()` removes all items; cancel to abort. |
| `ashlar-upload:invalid` | No | `{ file: File, reason: "max-files" \| "accept" \| "max-size" }` | Fires when a file violates count, type/extension, or size rules. |
| `ashlar-upload:progress` | No | `{ localId: string, file: File, percent: number, loaded: number, total: number }` | Fires repeatedly as XHR upload bytes advance. |
| `ashlar-upload:uploaded` | No | `{ localId: string, serverId: string \| number, name: string, size: number, response: any }` | Fires after a 2xx response stores `serverId` and syncs hidden inputs. |
| `ashlar-upload:error` | No | `{ file: File \| null, message: string, status: number, error?: any }` | Fires when an upload or delete request fails. |
| `ashlar-upload:removed` | No | `{ localId: string, serverId: string \| number \| null }` | Fires after an item row and its hidden input are removed. |
| `ashlar-upload:cleared` | No | `{}` | Fires after `clear()` finishes emptying the uploader. |

### JavaScript API

Exposed on the upload root container via `el.ashlarUpload`:

| Member | Description |
|---|---|
| `uploadUrl`, `deleteUrlPattern`, `maxSize`, `maxFiles`, `fileFieldName`, `idsFieldName`, `allowedExts` | Read-only properties reading current upload configuration attributes. |
| `zone`, `list`, `input`, `uploadedFiles` | Resolved dropzone element, item list element, file `<input>`, and internal `Map` of active records. |
| `upload(files)` | Validates and starts uploads for a `FileList` or `File[]`. |
| `remove(id)` | Removes an item matching either `localId` or `serverId` (issuing `DELETE` when a delete URL resolves). |
| `clear()` | Removes all uploaded items and clears generated hidden inputs. |
| `getFileIds()` | Returns an array of current uploaded/hydrated `serverId` values. |
| `getFiles()` | Returns an array of `{ serverId, name, size }` records for uploaded/hydrated items. |
| `destroy()` | Aborts active XHR requests, unbinds listeners, clears internal maps, and deletes `el.ashlarUpload`. |

## Accessibility

- Keeping a real `<input type="file">` inside the component preserves native file-picker keyboard and OS integration.
- Bind `removeLabel` via `data-ashlar-attr="aria-label:removeLabel, title:removeLabel"` so icon-only remove buttons announce clear accessible names.
- `[data-ashlar-progress]` receives `role="progressbar"` and live `aria-valuenow` updates from [Progress](./progress.md).
- Wire `ashlar-upload:invalid` and `ashlar-upload:error` through [UI Coordinator](./ui-coordinator.md) (or your own listener) so validation and network failures appear as screen-reader-friendly [Toast](./toast.md) alerts.

## Common mistakes

- **Omitting the file input or item template:** Upload expects an `<input type="file">` and `<template data-ashlar-template="ashlar-upload-item">` inside the container or document.
- **Expecting server deletion without `{id}`:** Without `data-ashlar-upload-delete="/files/{id}"` (or `{id}` in `data-ashlar-upload`), removing an item removes it only in the browser and never sends a `DELETE` request.
- **Putting retry buttons in the template:** While schema metadata mentions `"retry"`, only `data-ashlar-upload-action="remove"` is handled at runtime.
- **Missing CSRF meta tag:** Laravel/CSRF-protected endpoints need `<meta name="csrf-token" content="...">` so the uploader can attach `X-CSRF-TOKEN`.

## Related

- [Progress](./progress.md)
- [Fill](./fill.md)
- [Form](./form.md)
- [UI Coordinator](./ui-coordinator.md)
- [Icon](./icon.md)
