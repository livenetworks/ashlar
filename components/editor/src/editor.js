import { dispatch, dispatchCancelable, registerComponent, cloneTemplateScoped, isDevMode, warn } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-editor';
	const DOM_ATTRIBUTE = 'ashlarEditor';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-editor':        { type: 'marker', description: 'Mounts rich text editor instance on container' },
		'data-ashlar-editor-action': { type: 'enum', values: ['bold', 'italic', 'underline', 'strikethrough', 'heading-2', 'heading-3', 'heading-4', 'blockquote', 'code', 'paragraph', 'ordered-list', 'unordered-list', 'link', 'unlink', 'clear', 'confirm-link', 'cancel-link'], description: 'Rich text toolbar formatting action' },
		'data-ashlar-editor-source': { type: 'string', description: 'Selector or ID of backing textarea synchronized with editor content' },
		'data-ashlar-placeholder':   { type: 'string', description: 'Placeholder text mirrored onto the rich-text editor surface' }
	};

	// ─── Allowed tags for content sanitization (all entry points) ───
	const ALLOWED_TAGS = {
		P: true, BR: true, STRONG: true, B: true, EM: true, I: true,
		U: true, S: true, A: true, UL: true, OL: true, LI: true,
		H2: true, H3: true, H4: true, BLOCKQUOTE: true, PRE: true,
		CODE: true, DIV: true
	};

	// Tags removed together with all their descendant content
	const DROP_TAGS = {
		SCRIPT: true, STYLE: true, TEMPLATE: true, NOSCRIPT: true,
		IFRAME: true, FRAME: true, FRAMESET: true, OBJECT: true,
		EMBED: true, TITLE: true, TEXTAREA: true, SELECT: true,
		XMP: true, NOEMBED: true, NOFRAMES: true
	};

	const SAFE_HREF = /^(?:https?:|mailto:|\/|#)/i;

	function _isSafeHref(href) {
		return SAFE_HREF.test(String(href == null ? '' : href).replace(/[\u0000-\u0020\u007f]/g, ''));
	}

	// ─── Action → execCommand mapping ─────────────────────────
	const INLINE_COMMANDS = {
		'bold': 'bold',
		'italic': 'italic',
		'underline': 'underline',
		'strikethrough': 'strikeThrough'
	};

	const BLOCK_COMMANDS = {
		'heading-2': 'h2',
		'heading-3': 'h3',
		'heading-4': 'h4',
		'blockquote': 'blockquote',
		'code': 'pre',
		'paragraph': 'p'
	};

	const LIST_COMMANDS = {
		'ordered-list': 'insertOrderedList',
		'unordered-list': 'insertUnorderedList'
	};

	// Monotonic id source for surfaces whose textarea has no id
	let _uid = 0;

	// Toggle-able formatting actions get aria-pressed; one-shot actions
	// (unlink, clear, confirm-link, cancel-link) do not.
	function _isToggleAction(action) {
		return !!(INLINE_COMMANDS[action] || BLOCK_COMMANDS[action] ||
			LIST_COMMANDS[action] || action === 'link');
	}

	// ─── Component ────────────────────────────────────────────
	function AshlarEditor(dom) {
		this.dom = dom;
		const self = this;

		// Find the textarea inside the container
		this._textarea = dom.querySelector('textarea');
		if (!this._textarea) {
			warn('[ashlar-editor] No <textarea> found inside', dom);
			return this;
		}

		// Read placeholder from textarea
		const placeholder = this._textarea.getAttribute('placeholder') || '';

		// Mark textarea as source (CSS hides it)
		this._textarea.setAttribute('data-ashlar-editor-source', '');

		// Create the editing surface
		this._surface = document.createElement('div');
		this._surface.className = 'ashlar-editor__surface';
		this._surface.setAttribute('contenteditable', 'true');
		this._surface.setAttribute('role', 'textbox');
		this._surface.setAttribute('aria-multiline', 'true');
		if (placeholder) {
			this._surface.setAttribute('data-ashlar-placeholder', placeholder);
		}

		// Transfer textarea label association via aria-labelledby
		const textareaId = this._textarea.id;
		if (textareaId) {
			const label = dom.querySelector('label[for="' + textareaId + '"]');
			if (label) {
				if (!label.id) label.id = textareaId + '-label';
				this._surface.setAttribute('aria-labelledby', label.id);
			}
		}

		// Stable id so the toolbar can reference the surface via aria-controls
		this._surface.id = textareaId ? textareaId + '-surface' : 'ashlar-editor-surface-' + (++_uid);

		// Set initial content from textarea value
		const initialHtml = this._textarea.value.trim();
		if (initialHtml && this._setSurfaceHTML(initialHtml)) {
			this._syncToTextarea();
		}

		// Insert the surface into the DOM (after the toolbar, or at end)
		const toolbar = dom.querySelector('[role="toolbar"]');
		if (toolbar && toolbar.nextSibling) {
			dom.insertBefore(this._surface, toolbar.nextSibling);
		} else {
			dom.appendChild(this._surface);
		}

		// Wire toolbar → surface relationship and seed toggle-button states
		if (toolbar) {
			toolbar.setAttribute('aria-controls', this._surface.id);
			const _tbBtns = toolbar.querySelectorAll('[data-ashlar-editor-action]');
			for (let _b = 0; _b < _tbBtns.length; _b++) {
				const _act = _tbBtns[_b].getAttribute('data-ashlar-editor-action');
				if (_isToggleAction(_act)) _tbBtns[_b].setAttribute('aria-pressed', 'false');
			}
		}

		// ─── Event handlers (bound references for cleanup) ────
		this._onInput = function () {
			self._syncToTextarea();
			dispatch(self.dom, 'ashlar-editor:changed', {
				html: self._textarea.value,
				target: self.dom
			});
		};

		this._onMousedownToolbar = function (e) {
			// Prevent toolbar click from stealing focus from surface
			const btn = e.target.closest('[data-ashlar-editor-action]');
			if (btn) e.preventDefault();
		};

		this._onClickToolbar = function (e) {
			const btn = e.target.closest('[data-ashlar-editor-action]');
			if (!btn) return;
			const action = btn.getAttribute('data-ashlar-editor-action');
			self._execAction(action);
		};

		this._onPaste = function (e) {
			e.preventDefault();
			const html = _sanitizeTransfer(e.clipboardData);
			if (html) self._execEditCommand('insertHTML', html);
		};

		this._onDragOver = function (e) {
			const transfer = e.dataTransfer;
			if (!transfer || (!transfer.types.includes('text/html') && !transfer.types.includes('text/plain'))) return;
			e.preventDefault();
			transfer.dropEffect = 'copy';
		};

		this._onDrop = function (e) {
			_handleDrop(self, e);
		};

		this._onKeydown = function (e) {
			_handleKeydown(self, e);
		};

		this._listeningSelection = false;
		this._rafSelection = null;

		this._onSelectionChange = function () {
			if (self._rafSelection) return;
			self._rafSelection = requestAnimationFrame(function () {
				self._rafSelection = null;
				if (!document.contains(self._surface)) return;
				self._updateActiveStates();
			});
		};

		this._attachSelection = function () {
			if (!self._listeningSelection) {
				self._listeningSelection = true;
				document.addEventListener('selectionchange', self._onSelectionChange);
			}
		};

		this._detachSelection = function () {
			if (self._listeningSelection) {
				self._listeningSelection = false;
				document.removeEventListener('selectionchange', self._onSelectionChange);
			}
			if (self._rafSelection) {
				cancelAnimationFrame(self._rafSelection);
				self._rafSelection = null;
			}
		};

		this._onFocus = function () {
			self._attachSelection();
			self._updateActiveStates();
			dispatch(self.dom, 'ashlar-editor:focus', { target: self.dom });
		};

		this._onBlur = function () {
			self._detachSelection();
			// Sync on blur to ensure textarea is up-to-date
			self._syncToTextarea();
			dispatch(self.dom, 'ashlar-editor:blur', { target: self.dom });
		};

		this._onTextareaInput = function () {
			const before = self._surface.innerHTML;
			const removed = self._setSurfaceHTML(self._textarea.value);
			if (removed) self._syncToTextarea();
			if (self._surface.innerHTML !== before) {
				dispatch(self.dom, 'ashlar-editor:changed', {
					html: self._surface.innerHTML,
					target: self.dom
				});
			}
		};

		// ─── Bind events ──────────────────────────────────────
		this._surface.addEventListener('input', this._onInput);
		this._surface.addEventListener('paste', this._onPaste);
		this._surface.addEventListener('dragover', this._onDragOver);
		this._surface.addEventListener('drop', this._onDrop);
		this._surface.addEventListener('keydown', this._onKeydown);
		this._surface.addEventListener('focus', this._onFocus);
		this._surface.addEventListener('blur', this._onBlur);
		this._textarea.addEventListener('input', this._onTextareaInput);

		if (toolbar) {
			toolbar.addEventListener('mousedown', this._onMousedownToolbar);
			toolbar.addEventListener('click', this._onClickToolbar);
		}

		// Request event — set content programmatically
		this._onSetContent = function (e) {
			const html = e.detail && e.detail.html;
			if (html !== undefined) {
				// Direct innerHTML set fires no native input — dispatch manually.
				self._setSurfaceHTML(html);
				self._syncToTextarea();
				dispatch(self.dom, 'ashlar-editor:changed', {
					html: self._textarea.value,
					target: self.dom
				});
			}
		};
		dom.addEventListener('ashlar-editor:set-content', this._onSetContent);

		// Handle parent form reset
		const form = this._textarea.form;
		if (form) {
			this._onFormReset = function () {
				setTimeout(function () {
					if (self._setSurfaceHTML(self._textarea.value)) {
						self._syncToTextarea();
					}
					dispatch(dom, 'ashlar-editor:changed', {
						html: self._surface.innerHTML,
						target: dom
					});
				}, 0);
			};
			form.addEventListener('reset', this._onFormReset);
		}

		return this;
	}

	// ─── Prototype Methods ────────────────────────────────────

	AshlarEditor.prototype._setSurfaceHTML = function (html) {
		const removed = [];
		const meta = { mutated: false };
		const clean = _sanitizeHTML(html == null ? '' : String(html), removed, meta);
		if (this._surface.innerHTML !== clean) {
			this._surface.innerHTML = clean;
		}
		if (removed.length && isDevMode(this.dom)) {
			warn('[ashlar-editor] Sanitizer removed: ' + removed.join(', '), this.dom);
		}
		return removed.length > 0 || meta.mutated;
	};

	AshlarEditor.prototype._syncToTextarea = function () {
		if (!this._textarea) return;
		this._textarea.value = this._surface.innerHTML;
	};

	AshlarEditor.prototype._execEditCommand = function (command, value = null) {
		const surface = this._surface;
		const previousHTML = surface.innerHTML;
		let receivedInput = false;
		const markInput = () => { receivedInput = true; };
		surface.addEventListener('input', markInput, true);
		try {
			document.execCommand(command, false, value);
		} finally {
			surface.removeEventListener('input', markInput, true);
		}

		// Browsers can apply an editing command without emitting a native input event.
		if (!receivedInput && surface.innerHTML !== previousHTML) this._onInput();
	};

	AshlarEditor.prototype._execAction = function (action) {
		if (!action) return;

		const before = dispatchCancelable(this.dom, 'ashlar-editor:before-change', {
			action: action,
			target: this.dom
		});
		if (before.defaultPrevented) return;

		// Ensure focus is on the surface
		this._surface.focus();

		if (INLINE_COMMANDS[action]) {
			this._execEditCommand(INLINE_COMMANDS[action]);
		} else if (BLOCK_COMMANDS[action]) {
			// Toggle: if current block matches, revert to <p>
			const tag = BLOCK_COMMANDS[action];
			const current = _getActiveBlockTag(this._surface);
			if (current && current.toLowerCase() === tag) {
				this._execEditCommand('formatBlock', '<p>');
			} else {
				this._execEditCommand('formatBlock', '<' + tag + '>');
			}
		} else if (LIST_COMMANDS[action]) {
			this._execEditCommand(LIST_COMMANDS[action]);
		} else if (action === 'link') {
			_handleLink(this);
		} else if (action === 'unlink') {
			this._execEditCommand('unlink');
		} else if (action === 'clear') {
			this._execEditCommand('removeFormat');
			this._execEditCommand('formatBlock', '<p>');
		}

		this._syncToTextarea();
		this._updateActiveStates();
	};

	AshlarEditor.prototype._updateActiveStates = function () {
		const toolbar = this.dom.querySelector('[role="toolbar"]');
		if (!toolbar) return;

		// Only update if the selection is within our surface
		const sel = window.getSelection();
		if (!sel || sel.rangeCount === 0) return;
		const anchorNode = sel.anchorNode;
		if (!anchorNode || !this._surface.contains(anchorNode)) return;

		const buttons = toolbar.querySelectorAll('[data-ashlar-editor-action]');
		for (let i = 0; i < buttons.length; i++) {
			const btn = buttons[i];
			const action = btn.getAttribute('data-ashlar-editor-action');
			let isActive = false;

			if (INLINE_COMMANDS[action]) {
				try {
					isActive = document.queryCommandState(INLINE_COMMANDS[action]);
				} catch (e) {
					// Ignore — some commands may not be queryable
				}
			} else if (BLOCK_COMMANDS[action]) {
				const currentBlock = _getActiveBlockTag(this._surface);
				isActive = currentBlock && currentBlock.toLowerCase() === BLOCK_COMMANDS[action];
			} else if (LIST_COMMANDS[action]) {
				try {
					isActive = document.queryCommandState(LIST_COMMANDS[action]);
				} catch (e) {
					// Ignore
				}
			} else if (action === 'link') {
				// Check if selection is inside an <a>
				isActive = !!_getAncestorTag(sel.anchorNode, 'A', this._surface);
			}

			if (_isToggleAction(action)) {
				const pressedStr = String(isActive);
				if (btn.getAttribute('aria-pressed') !== pressedStr) {
					btn.setAttribute('aria-pressed', pressedStr);
				}
			}
			if (isActive) {
				if (!btn.classList.contains('ashlar-editor-active')) {
					btn.classList.add('ashlar-editor-active');
				}
			} else {
				if (btn.classList.contains('ashlar-editor-active')) {
					btn.classList.remove('ashlar-editor-active');
				}
			}
		}
	};

	AshlarEditor.prototype.getHTML = function () {
		return this._surface ? this._surface.innerHTML : '';
	};

	AshlarEditor.prototype.setHTML = function (html) {
		if (!this._surface) return;
		// Direct innerHTML set fires no native input — dispatch manually.
		this._setSurfaceHTML(html);
		this._syncToTextarea();
		dispatch(this.dom, 'ashlar-editor:changed', {
			html: this._textarea.value,
			target: this.dom
		});
	};

	AshlarEditor.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;

		// Remove event listeners
		if (this._surface) {
			this._surface.removeEventListener('input', this._onInput);
			this._surface.removeEventListener('paste', this._onPaste);
			this._surface.removeEventListener('dragover', this._onDragOver);
			this._surface.removeEventListener('drop', this._onDrop);
			this._surface.removeEventListener('keydown', this._onKeydown);
			this._surface.removeEventListener('focus', this._onFocus);
			this._surface.removeEventListener('blur', this._onBlur);
			this._surface.remove();
		}

		const toolbar = this.dom.querySelector('[role="toolbar"]');
		if (toolbar) {
			toolbar.removeEventListener('mousedown', this._onMousedownToolbar);
			toolbar.removeEventListener('click', this._onClickToolbar);
		}

		if (this._detachSelection) {
			this._detachSelection();
		} else {
			document.removeEventListener('selectionchange', this._onSelectionChange);
		}
		this.dom.removeEventListener('ashlar-editor:set-content', this._onSetContent);

		const form = this._textarea ? this._textarea.form : null;
		if (form && this._onFormReset) {
			form.removeEventListener('reset', this._onFormReset);
		}

		// Restore textarea visibility and remove input listener
		if (this._textarea) {
			if (this._onTextareaInput) {
				this._textarea.removeEventListener('input', this._onTextareaInput);
			}
			this._textarea.removeAttribute('data-ashlar-editor-source');
		}

		// Close/remove link popover if present
		if (this._closeLinkPopover) {
			this._closeLinkPopover();
		} else {
			const popover = this.dom.querySelector('.ashlar-editor__link-popover');
			if (popover) popover.remove();
		}

		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Private helpers ──────────────────────────────────────

	/**
	 * Walk up from node to find the active block-level tag within the surface.
	 */
	function _getActiveBlockTag(surface) {
		const sel = window.getSelection();
		if (!sel || sel.rangeCount === 0) return null;

		let node = sel.anchorNode;
		if (!node) return null;

		// Walk up to find block element
		while (node && node !== surface) {
			if (node.nodeType === 1) {
				const tag = node.tagName;
				if (tag === 'H2' || tag === 'H3' || tag === 'H4' ||
					tag === 'BLOCKQUOTE' || tag === 'PRE' || tag === 'P') {
					return tag;
				}
			}
			node = node.parentNode;
		}
		return null;
	}

	/**
	 * Walk up from node to find an ancestor with the given tag.
	 */
	function _getAncestorTag(node, tagName, boundary) {
		while (node && node !== boundary) {
			if (node.nodeType === 1 && node.tagName === tagName) {
				return node;
			}
			node = node.parentNode;
		}
		return null;
	}

	function _sanitizeTransfer(transfer) {
		if (!transfer) return '';
		const html = transfer.getData('text/html');
		if (html) return _sanitizeHTML(html);

		const text = transfer.getData('text/plain');
		if (!text) return '';
		const escaped = text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/\n\n/g, '</p><p>')
			.replace(/\n/g, '<br>');
		return _sanitizeHTML('<p>' + escaped + '</p>');
	}

	function _handleDrop(instance, e) {
		if (e.defaultPrevented) return;
		e.preventDefault();
		const html = _sanitizeTransfer(e.dataTransfer);
		if (!html) return;

		const surface = instance._surface;
		const point = document.caretPositionFromPoint?.(e.clientX, e.clientY);
		let range = document.createRange();
		if (point) {
			range.setStart(point.offsetNode, point.offset);
		} else {
			range = document.caretRangeFromPoint?.(e.clientX, e.clientY) || range;
		}
		if (!surface.contains(range.startContainer)) {
			range.selectNodeContents(surface);
			range.collapse(false);
		}

		surface.focus({ preventScroll: true });
		const selection = document.getSelection();
		selection.removeAllRanges();
		selection.addRange(range);
		instance._execEditCommand('insertHTML', html);
	}

	function _recordRemoved(removed, token) {
		if (removed && removed.indexOf(token) === -1) {
			removed.push(token);
		}
	}

	/**
	 * Inertly parse and recursively sanitize an HTML string, keeping only allowed tags.
	 */
	function _sanitizeHTML(html, removed, meta) {
		const t = document.createElement('template');
		t.innerHTML = html;
		_walkAndSanitize(t.content, removed, meta);
		return t.innerHTML;
	}

	function _walkAndSanitize(node, removed, meta) {
		const children = Array.from(node.childNodes);
		for (let i = 0; i < children.length; i++) {
			const child = children[i];

			// Keep text nodes
			if (child.nodeType === 3) continue;

			// Remove non-element nodes (comments, etc.)
			if (child.nodeType !== 1) {
				if (meta) meta.mutated = true;
				node.removeChild(child);
				continue;
			}

			const tagName = child.tagName;
			const lowerTag = tagName.toLowerCase();

			if (child.namespaceURI !== 'http://www.w3.org/1999/xhtml' || DROP_TAGS[tagName]) {
				_recordRemoved(removed, lowerTag);
				if (meta) meta.mutated = true;
				node.removeChild(child);
				continue;
			}

			if (!ALLOWED_TAGS[tagName]) {
				// Sanitize descendants before unwrapping so nested unsafe markup cannot bypass
				_walkAndSanitize(child, removed, meta);
				_recordRemoved(removed, lowerTag);
				if (meta) meta.mutated = true;
				while (child.firstChild) {
					node.insertBefore(child.firstChild, child);
				}
				node.removeChild(child);
			} else {
				// Strip all attributes except safe href on <a> (and preserve exact safe rel)
				const attrs = Array.from(child.attributes);
				for (let j = 0; j < attrs.length; j++) {
					const attrName = attrs[j].name;
					if (tagName === 'A' && attrName === 'href') {
						// Sanitize href — only allow http/https/mailto/relative/fragment
						const href = child.getAttribute('href') || '';
						if (!_isSafeHref(href)) {
							_recordRemoved(removed, 'a[href]');
							if (meta) meta.mutated = true;
							child.removeAttribute('href');
						} else {
							const cleanHref = href.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
							if (cleanHref !== href) {
								child.setAttribute('href', cleanHref);
								if (meta) meta.mutated = true;
							}
						}
					} else if (tagName === 'A' && attrName === 'rel' && child.getAttribute('rel') === 'noopener noreferrer') {
						continue;
					} else {
						_recordRemoved(removed, lowerTag + '[' + attrName + ']');
						if (meta) meta.mutated = true;
						child.removeAttribute(attrName);
					}
				}

				// Ensure links open safely
				if (tagName === 'A') {
					if (child.getAttribute('rel') !== 'noopener noreferrer') {
						child.setAttribute('rel', 'noopener noreferrer');
						if (meta) meta.mutated = true;
					}
				}

				// Recurse
				_walkAndSanitize(child, removed, meta);
			}
		}
	}

	/**
	 * Handle keyboard shortcuts.
	 */
	function _handleKeydown(instance, e) {
		if (!(e.ctrlKey || e.metaKey)) return;

		let action = null;
		switch (e.key.toLowerCase()) {
			case 'b': action = 'bold'; break;
			case 'i': action = 'italic'; break;
			case 'u': action = 'underline'; break;
			case 'k': action = 'link'; break;
		}

		if (action) {
			e.preventDefault();
			instance._execAction(action);
		}
	}

	/**
	 * Handle link insertion — inline popover approach.
	 * Creates a small URL input inline at the toolbar level.
	 */
	function _handleLink(instance) {
		const sel = window.getSelection();
		if (!sel || sel.rangeCount === 0) return;

		// Check if already inside a link — if so, let user edit the href
		const existingLink = _getAncestorTag(sel.anchorNode, 'A', instance._surface);

		// Save the current selection range so we can restore it
		const savedRange = sel.getRangeAt(0).cloneRange();

		// Clean up any existing active popover for this instance
		if (instance._closeLinkPopover) {
			instance._closeLinkPopover();
		}

		// Clone popover template
		const fragment = cloneTemplateScoped(instance.dom, 'ashlar-editor-link-popover', 'ashlar-editor');
		if (!fragment) return;
		const popover = fragment.firstElementChild;
		if (!popover) return;

		const input = popover.querySelector('input[type="url"]');
		const confirmBtn = popover.querySelector('[data-ashlar-editor-action="confirm-link"]');
		const removeBtn = popover.querySelector('[data-ashlar-editor-action="cancel-link"]');

		if (existingLink) {
			input.value = existingLink.getAttribute('href') || '';
		}

		// Insert popover after the toolbar
		const toolbar = instance.dom.querySelector('[role="toolbar"]');
		if (toolbar) {
			toolbar.after(popover);
		} else {
			instance.dom.insertBefore(popover, instance._surface);
		}

		input.focus();

		function _restoreSelection() {
			const sel = window.getSelection();
			sel.removeAllRanges();
			sel.addRange(savedRange);
		}

		function _cleanupPopover() {
			document.removeEventListener('mousedown', _onDocClick);
			instance._closeLinkPopover = null;
			popover.remove();
		}

		function _apply() {
			const url = input.value.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
			_cleanupPopover();

			_restoreSelection();
			instance._surface.focus();

			if (url && !_isSafeHref(url)) return;

			if (url) {
				if (existingLink) {
					// Bare setAttribute — no execCommand, so no native input
					// fires. Sync + dispatch 'changed' exactly once here.
					existingLink.setAttribute('href', url);
					existingLink.setAttribute('rel', 'noopener noreferrer');
					instance._syncToTextarea();
					dispatch(instance.dom, 'ashlar-editor:changed', {
						html: instance._textarea.value,
						target: instance.dom
					});
				} else {
					instance._execEditCommand('createLink', url);
					const sel = window.getSelection();
					if (sel && sel.anchorNode) {
						const newLink = _getAncestorTag(sel.anchorNode, 'A', instance._surface);
						if (newLink) {
							// rel lands after _onInput already captured innerHTML —
							// silently re-sync the textarea, no second dispatch.
							newLink.setAttribute('rel', 'noopener noreferrer');
							instance._syncToTextarea();
						}
					}
				}
			} else if (existingLink) {
				instance._execEditCommand('unlink');
			}
		}

		function _cancel() {
			_cleanupPopover();
			_restoreSelection();
			instance._surface.focus();
		}

		function _dismiss() {
			_cleanupPopover();
		}

		function _onDocClick(e) {
			const inThisLinkBtn = instance.dom.contains(e.target) && e.target.closest('[data-ashlar-editor-action="link"]');
			if (!popover.contains(e.target) && !inThisLinkBtn) {
				_dismiss();
			}
		}

		instance._closeLinkPopover = _cleanupPopover;

		confirmBtn.addEventListener('click', _apply);
		removeBtn.addEventListener('click', _cancel);

		input.addEventListener('keydown', function (e) {
			if (e.key === 'Enter') {
				e.preventDefault();
				_apply();
			} else if (e.key === 'Escape') {
				e.preventDefault();
				_cancel();
			}
		});

		document.addEventListener('mousedown', _onDocClick);
	}

	// ─── Init ─────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarEditor, 'ashlar-editor', {
		attributes: ATTRIBUTES
	});
})();
