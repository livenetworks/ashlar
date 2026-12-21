function Rr() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function Be() {
  return Rr() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function Et(t) {
  if (typeof window > "u") return !1;
  if (window.Ashlar && window.Ashlar.debug === !0) return !0;
  if (window.Ashlar && window.Ashlar._debugIsContained)
    return t ? window.Ashlar._debugIsContained(t) : window.Ashlar._debugSink !== null;
  if (t && t.closest) {
    const e = t.closest("[data-ashlar-debug]");
    return !(!e || typeof document < "u" && e === document.documentElement);
  }
  return typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") : !1;
}
function W(t, ...e) {
  let n = null;
  for (let a = 0; a < e.length; a++)
    if (e[a] && e[a].nodeType === 1) {
      n = e[a];
      break;
    }
  Et(n) && console.warn(t, ...e);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {});
function Ja(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function Za(t) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._persistSink = t;
}
function q(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: a
  }));
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.dispatch = q);
function $(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a);
  const o = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(o), o;
}
function Ir(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, q(t.dom, e, a);
}
function Vt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function yt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      yt(t, e);
    }), W("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function gt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Ft(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function ti(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function Rn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function ei(t, e) {
  return !t || !document.contains(t) || Rn(t) || e && typeof t[e] != "function" ? !1 : gt(t);
}
const ni = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), ri = /^(?:https?|mailto|tel):/i, ai = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, ii = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function Ue(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function He(t) {
  return !t || typeof t != "string" ? !1 : ni.has(t.trim().toLowerCase());
}
function Bt(t, e) {
  if (t == null) return !0;
  const n = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!n || !ii.test(n) || ri.test(n)) return !0;
  const a = e ? String(e).trim().toLowerCase() : "";
  return !!((a === "src" || a === "poster") && ai.test(n));
}
function qr(t, e) {
  if (!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  if (!n) return !1;
  const a = n.trim();
  if (!a || !Bt(a, "href")) return !1;
  const o = e.getAttribute("target");
  if (o && o.trim().toLowerCase() !== "_self" || e.hasAttribute("download")) return !1;
  const d = a.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (/^(?:mailto|tel):/i.test(d) || a === "#" || a.startsWith("#")) return !1;
  const i = typeof window < "u" && window.location ? window.location : null;
  if (i && i.origin && i.origin !== "null")
    try {
      const s = new URL(a, i.href || i.origin);
      if (s.origin === "null" || s.protocol !== "http:" && s.protocol !== "https:" || s.origin !== i.origin) return !1;
    } catch {
      return !1;
    }
  else if (/^\/\//.test(d) || i && e.hostname && e.hostname !== i.hostname) return !1;
  return !0;
}
function St(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ashlar-value") ? t.getAttribute("data-ashlar-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function dt(t, e, n) {
  if (e) {
    if (!t.has(e)) {
      const a = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: a }), a && e.classList.remove("hidden");
    }
    e.hidden = n;
  }
}
function Gt(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function Dr(t, e) {
  if (t === e) return 0;
  const n = t.compareDocumentPosition(e);
  return n & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : n & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
}
function Or(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function In(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, o = {}, d = t.elements, i = {};
  if (n)
    for (let s = 0; s < d.length; s++) {
      const l = d[s];
      l.name && l.type === "checkbox" && !l.disabled && (i[l.name] = (i[l.name] || 0) + 1);
    }
  for (let s = 0; s < d.length; s++) {
    const l = d[s];
    if (!(!l.name || l.disabled || l.type === "file" || l.type === "submit" || l.type === "button") && !(a && l.matches && l.matches(a)))
      if (l.type === "checkbox")
        n && i[l.name] === 1 ? o[l.name] = l.checked : (o[l.name] || (o[l.name] = []), l.checked && o[l.name].push(l.value));
      else if (l.type === "radio")
        l.checked && (o[l.name] = l.value);
      else if (l.type === "select-multiple") {
        o[l.name] = [];
        for (let r = 0; r < l.options.length; r++)
          l.options[r].selected && o[l.name].push(l.options[r].value);
      } else if (n && l.type === "hidden")
        o[l.name] = l.value;
      else if (n && (l.type === "number" || l.type === "range")) {
        const r = Number(l.value);
        o[l.name] = l.value === "" || isNaN(r) ? null : r;
      } else
        o[l.name] = l.value;
  }
  return o;
}
function Ce(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function qn(t, e) {
  const n = t.elements, a = [], o = {};
  for (let d = 0; d < n.length; d++) {
    const i = n[d];
    i.name && i.type === "checkbox" && (o[i.name] = (o[i.name] || 0) + 1);
  }
  for (let d = 0; d < n.length; d++) {
    const i = n[d];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const s = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!s || !(s in e)) continue;
    const l = e[s];
    if (i.type === "checkbox") {
      if (Array.isArray(l))
        i.checked = l.indexOf(i.value) !== -1;
      else if (o[i.name] > 1) {
        const r = String(l).split(",").map(function(c) {
          return c.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = Ce(l);
      a.push(i);
    } else if (i.type === "radio")
      i.checked = i.value === String(l), a.push(i);
    else if (i.type === "select-multiple") {
      if (Array.isArray(l))
        for (let r = 0; r < i.options.length; r++)
          i.options[r].selected = l.indexOf(i.options[r].value) !== -1;
      a.push(i);
    } else
      i.value = l, i.tagName === "SELECT" && l != null && i.setAttribute("data-ashlar-value", l), a.push(i);
  }
  return a;
}
function oe(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(o) {
      a ? a.call(this, o, (d) => e.set.call(this, d)) : e.set.call(this, o);
    },
    configurable: !0
  });
}
function si(t) {
  return t.form !== void 0 ? t.form : t.closest ? t.closest("form") : null;
}
const ke = /* @__PURE__ */ new WeakMap(), $n = /* @__PURE__ */ new WeakSet();
let cn = 0;
function Qe(t, e, n) {
  const a = ke.get(t);
  !a || si(t) !== e || a.forEach(function(o) {
    o.queue(n);
  });
}
function oi(t) {
  const e = t.target;
  if (e) {
    if (Qe(e, e, t), e.elements)
      for (let n = 0; n < e.elements.length; n++) Qe(e.elements[n], e, t);
    if (cn > 0 && e.querySelectorAll) {
      const n = e.querySelectorAll("*");
      for (let a = 0; a < n.length; a++) Qe(n[a], e, t);
    }
  }
}
function he(t, e) {
  $n.has(document) || ($n.add(document), document.addEventListener("reset", oi, !0));
  const n = t.form === void 0;
  n && cn++;
  let a = [], o = null;
  function d() {
    clearTimeout(o), o = null, a = [];
  }
  function i() {
    const r = a.some(function(c) {
      return !c.defaultPrevented;
    });
    d(), r && t.isConnected && e();
  }
  const s = {
    queue: function(r) {
      a[a.length - 1] !== r && (a.push(r), o === null && (o = setTimeout(i, 0)));
    }
  };
  let l = ke.get(t);
  return l || (l = /* @__PURE__ */ new Set(), ke.set(t, l)), l.add(s), {
    cancel: d,
    dispose: function() {
      d(), l.delete(s) && (l.size || ke.delete(t), n && cn--);
    }
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = Ce, window.Ashlar.populateForm = qn, window.Ashlar.serializeForm = In, window.Ashlar.resolveFormMethod = Or);
function Lt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Jt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function Mr(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const Nr = {};
function li(t, e) {
  Nr[t] = e;
}
function ci(t) {
  return Nr[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = li, window.Ashlar.getDataMapper = ci);
function tt(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Xt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, yt(function() {
    new MutationObserver(function() {
      q(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const Fr = {};
function Pr(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  Fr[n] = e;
}
function Dt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return Fr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = Pr, window.Ashlar.getLocaleFallback = Dt, window.Ashlar.ensureLocaleObserver = Xt);
function di(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const s = t[i];
    let l = 0, r = a.length;
    for (; l < r; ) {
      const c = l + r >> 1;
      t[a[c]] < s ? l = c + 1 : r = c;
    }
    n[i] = l > 0 ? a[l - 1] : -1, a[l] = i;
  }
  const o = new Array(a.length);
  let d = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    o[i] = t[d], d = n[d];
  return o;
}
function ui(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function wt(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const o = /* @__PURE__ */ new Map();
  for (let u = 0; u < e.length; u++) o.set(e[u], u);
  const d = [];
  let i = !0, s = !1;
  for (let u = t.firstChild; u; u = u.nextSibling) {
    const f = o.get(u);
    if (f === void 0) {
      s = !0;
      continue;
    }
    d.length && f < d[d.length - 1] && (i = !1), d.push(f);
  }
  if (s)
    if (!d.length)
      t.textContent = "";
    else
      for (let u = t.firstChild; u; ) {
        const f = u.nextSibling;
        o.has(u) || t.removeChild(u), u = f;
      }
  const l = new Uint8Array(e.length), r = i ? d : di(d);
  for (let u = 0; u < r.length; u++) l[r[u]] = 1;
  let c = null, h = null, m = null;
  for (let u = e.length - 1; u >= 0; u--) {
    const f = e[u];
    if (f.parentNode !== t) {
      h || (h = document.createDocumentFragment()), h.insertBefore(f, h.firstChild), m = f;
      continue;
    }
    h && (t.insertBefore(h, c), h = null, c = m), !l[u] && f.nextSibling !== c && ui(t, f, c), c = f;
  }
  h && t.insertBefore(h, c);
}
const Qn = {}, ye = /* @__PURE__ */ new Map();
function Le(t, e) {
  let n = ye.has(t) ? ye.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? ye.set(t, new WeakRef(n)) : ye.delete(t)), n ? n.content.cloneNode(!0) : (W("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function it(t, e, n) {
  if (t) {
    const a = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (a) return a.content.cloneNode(!0);
  }
  return Le(e, n);
}
const Dn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function ee(t, e) {
  const n = e.parentElement, a = n ? n.closest(Dn) : null;
  return a !== null && a !== t && t.contains(a);
}
function Br(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function lt(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(Dn) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let s = 0; s < a.length; s++) {
    const l = a[s], r = e[l.getAttribute("data-ashlar-field")];
    r === void 0 || n && ee(t, l) || Br(l, r);
  }
  const o = t.querySelectorAll("[data-ashlar-attr]");
  for (let s = 0; s < o.length; s++) {
    const l = o[s];
    if (n && ee(t, l)) continue;
    const r = l.getAttribute("data-ashlar-attr").split(",");
    for (let c = 0; c < r.length; c++) {
      const h = r[c].trim().split(":");
      if (h.length !== 2) continue;
      const m = h[0].trim();
      if (Ue(m)) {
        W('[ashlar-core] Refusing to bind unsafe attribute "' + m + '" in data-ashlar-attr', l);
        continue;
      }
      const u = e[h[1].trim()];
      if (u !== void 0)
        if (u === null)
          l.hasAttribute(m) && l.removeAttribute(m), m === "value" && "value" in l && l.value !== "" && (l.value = "");
        else {
          const f = String(u);
          if (He(m) && !Bt(f, m)) {
            W('[ashlar-core] Refusing unsafe URL for "' + m + '" in fill()', l), l.hasAttribute(m) && l.removeAttribute(m);
            continue;
          }
          l.getAttribute(m) !== f && (l.setAttribute(m, f), m === "value" && "value" in l && (l.value = f));
        }
    }
  }
  const d = t.querySelectorAll("[data-ashlar-show]");
  for (let s = 0; s < d.length; s++) {
    const l = d[s], r = l.getAttribute("data-ashlar-show");
    r in e && !(n && ee(t, l)) && l.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let s = 0; s < i.length; s++) {
    const l = i[s];
    if (n && ee(t, l)) continue;
    const r = l.getAttribute("data-ashlar-class").split(",");
    for (let c = 0; c < r.length; c++) {
      const h = r[c].trim().split(":");
      if (h.length !== 2) continue;
      const m = h[0].trim(), u = h[1].trim();
      u in e && l.classList.toggle(m, !!e[u]);
    }
  }
  return t;
}
function hi(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let a = 0; a < n.length; a++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[a], e ?? null), n[a].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      lt(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(Dn) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let o = 0; o < a.length; o++)
        n && ee(e, a[o]) || Br(a[o], null);
    }
})));
function On(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    d.textContent.indexOf("{{") !== -1 && (d.textContent = d.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, s) {
        return e[s] != null ? e[s] : "";
      }
    ));
  }
  const a = function(d, i) {
    return e[i] != null ? e[i] : "";
  }, o = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && o.push(t);
  for (let d = 0; d < o.length; d++) {
    const i = o[d], s = Array.from(i.attributes);
    for (let l = 0; l < s.length; l++) {
      const r = s[l];
      if (r.value.indexOf("{{") !== -1) {
        if (Ue(r.name)) {
          W('[ashlar-core] Refusing to interpolate unsafe attribute "' + r.name + '" in fillTemplate()', i);
          continue;
        }
        const c = r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a);
        if (He(r.name) && !Bt(c, r.name)) {
          W('[ashlar-core] Refusing unsafe URL for "' + r.name + '" in fillTemplate()', i), i.removeAttribute(r.name);
          continue;
        }
        i.setAttribute(r.name, c);
      }
    }
  }
  return t;
}
const fi = /\{\{\s*(\w+)\s*\}\}/g;
function Xn(t, e) {
  return t.replace(fi, function(n, a) {
    const o = e[a];
    return o ?? "";
  });
}
function Ur(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    if (d.nodeValue.indexOf("{{") === -1) continue;
    const i = d.parentNode;
    e.push({ node: d, el: i.childNodes.length === 1 ? i : null, raw: d.nodeValue, last: d.nodeValue });
  }
  const a = [], o = Array.from(t.querySelectorAll("*"));
  o.push(t);
  for (let d = 0; d < o.length; d++) {
    const i = o[d].attributes;
    for (let s = 0; s < i.length; s++)
      if (i[s].value.indexOf("{{") !== -1) {
        if (Ue(i[s].name)) {
          W('[ashlar-core] Refusing to compile unsafe attribute "' + i[s].name + '" in compileTokens()', o[d]);
          continue;
        }
        a.push({ el: o[d], name: i[s].name, raw: i[s].value, last: i[s].value });
      }
  }
  return { texts: e, attrs: a };
}
function dn(t, e) {
  const n = t.texts;
  for (let o = 0; o < n.length; o++) {
    const d = n[o], i = Xn(d.raw, e);
    i !== d.last && (d.last = i, d.el ? d.el.textContent = i : d.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let o = 0; o < a.length; o++) {
    const d = a[o], i = Xn(d.raw, e);
    if (He(d.name) && !Bt(i, d.name)) {
      d.last !== Qn && W('[ashlar-core] Refusing unsafe URL for "' + d.name + '" in applyTokens()', d.el), d.last = Qn, d.el.hasAttribute(d.name) && d.el.removeAttribute(d.name);
      continue;
    }
    i !== d.last && (d.last = i, d.el.setAttribute(d.name, i), d.name === "value" && "value" in d.el && (d.el.value = i));
  }
}
function xe(t, e, n, a, o) {
  const d = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let l = 0; l < n.length; l++) {
    const r = n[l];
    r !== null && (d.has(r) ? i.add(r) : d.add(r));
  }
  if (!i.size || !Et(a)) return;
  const s = o ? o + ' "' + e + '"' : '"' + e + '"';
  W(
    "[" + (t || "ashlar-core") + "] " + s + ": duplicate keys " + Array.from(i).map(function(l) {
      return JSON.stringify(l);
    }).join(", "),
    a
  );
}
const Yn = "data-ashlar-render-key", Jn = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function Zn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const o = t.slice(n, a), d = e.toLowerCase();
  Jn.lastIndex = 0;
  let i;
  for (; (i = Jn.exec(o)) !== null; )
    if (i[1].toLowerCase() === d) {
      const s = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return s !== "" ? s : null;
    }
  return null;
}
function Re(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && Zn(t.html, e) || Zn(t.html, "id") : null : null;
}
function $t() {
  const t = /* @__PURE__ */ new Map();
  return {
    add: function(e, n) {
      const a = t.get(e);
      a === void 0 ? t.set(e, n) : Array.isArray(a) ? a.push(n) : t.set(e, [1, a, n]);
    },
    take: function(e) {
      const n = t.get(e);
      if (n === void 0) return;
      if (!Array.isArray(n))
        return t.delete(e), n;
      const a = n[n[0]++];
      return n[0] >= n.length && t.delete(e), a;
    }
  };
}
function pi(t, e, n, a, o, d) {
  const i = $t();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const c = r.nodeType === 1 ? r.getAttribute(Yn) : null;
    c !== null && i.add(c, r);
  }
  const s = [], l = [];
  for (let r = 0; r < e.length; r++) {
    const c = e[r], h = String(a(c));
    s.push(h);
    let m = i.take(h);
    if (!m) {
      const u = Le(n, d);
      if (!u || (On(u, c), m = u.firstElementChild, !m)) continue;
      m.setAttribute(Yn, h);
    }
    o(m, c, r), l.push(m);
  }
  wt(t, l), xe(d || "ashlar-core", n, s, t, "renderList");
}
function Mn(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let o = 0; o < a.length; o++)
    n[a[o].getAttribute(e)] = a[o].textContent, a[o].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = On, window.Ashlar.fill = lt, window.Ashlar.ashlarFill = hi, window.Ashlar.renderList = pi);
function Y(t, e, n) {
  const a = t.getAttribute(e);
  return a === null ? n : a;
}
function Qt(t, e, n) {
  const a = parseInt(t.getAttribute(e), 10);
  return isNaN(a) ? n : a;
}
function Rt(t, e, n = !1) {
  const a = t.getAttribute(e);
  if (a === null) return !!n;
  const o = a.trim().toLowerCase();
  return !(o === "false" || o === "0");
}
function Nn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Xe = /* @__PURE__ */ new Map();
function Hr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Xe.has(n)) return Xe.get(n);
  const a = new Set(t || []), o = function(d, i) {
    const s = d.getAttribute(i);
    return s !== null && a.has(s) ? s : e;
  };
  return Xe.set(n, o), o;
}
function Kr(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function Fn(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function zr(t, e, n, a, o) {
  if (!t || e === null) return !0;
  const d = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const s = (l) => {
    o ? W(l, o) : W(l);
  };
  if (i === "boolean") {
    const l = e.trim().toLowerCase();
    return l !== "" && l !== "true" && l !== "false" && l !== "1" && l !== "0" ? (s(`[${d}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const l = t.values || [];
    return l.includes(e) ? !0 : (s(`[${d}] Invalid value "${e}" for attribute "${n}". Allowed: ${l.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return s(`[${d}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const l = parseInt(e, 10);
    return t.min !== void 0 && l < t.min ? (s(`[${d}] Value ${l} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && l > t.max ? (s(`[${d}] Value ${l} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (s(`[${d}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (l) {
      return s(`[${d}] Invalid JSON for attribute "${n}": ${l.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function J(t, e, n) {
  for (const a in n) {
    const [o, d, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return o(e, d, i);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function Z(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    if (!a || !a.prop) continue;
    let o = a.read;
    if (!o && a.type)
      switch (a.type) {
        case "enum":
          o = Hr(a.values, a.fallback);
          break;
        case "integer":
          o = Qt;
          break;
        case "float":
          o = Kr;
          break;
        case "boolean":
          o = Rt;
          break;
        case "list":
          o = Nn;
          break;
        case "json":
          o = Fn;
          break;
        case "string":
        default:
          o = Y;
          break;
      }
    o || (o = Y), e[a.prop] = [o, n, a.fallback];
  }
  return e;
}
function mi(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
  }
  return Object.keys(e).length ? e : null;
}
function gi(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = J, window.Ashlar.attrSpec = Z, window.Ashlar.attrStr = Y, window.Ashlar.attrInt = Qt, window.Ashlar.attrBool = Rt, window.Ashlar.attrList = Nn, window.Ashlar.attrEnum = Hr, window.Ashlar.attrFloat = Kr, window.Ashlar.attrJson = Fn);
const Ye = 100, un = /* @__PURE__ */ new Map();
let hn = !1;
function _i() {
  un.clear(), hn = !1;
}
function Wr() {
  return Rr() ? {} : null;
}
function jr(t, e, n, a) {
  let o = un.get(e);
  o || un.set(e, o = /* @__PURE__ */ new Map());
  let d = o.get(n);
  d || o.set(n, d = { count: 0, round: null }), d.round !== t && (d.round = t, hn || (hn = !0, setTimeout(_i, 0)), ++d.count === Ye && W(
    n ? "[ashlar-core] " + a + ': the effect for "' + n + '" ran ' + Ye + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + Ye + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Ie(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function Vr(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const d = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(d) && Ie(t, i), t.querySelectorAll) {
    const s = t.querySelectorAll(d);
    for (let l = 0; l < s.length; l++)
      Ie(s[l], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function yi() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function Je() {
  if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1), window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue)) {
    const t = window.Ashlar._bootQueue;
    window.Ashlar._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function Gr() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function ut(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function Ke() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function $r(t) {
  const e = Ke(), n = t.observed || [];
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    e.byAttr.has(o) || e.byAttr.set(o, []), e.byAttr.get(o).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const o = e.byDeclaredAttr.get(a);
      o.some((d) => d.componentTag === t.componentTag) || o.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = gi(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const o of a)
        e.byReactive.has(o) || e.byReactive.set(o, []), e.byReactive.get(o).push(t);
  }
  t.persist && e.persist.push(t), Pn();
}
function Qr() {
  if (Be()) return null;
  const t = Ke();
  if (t.reactiveWildcard.length > 0) return null;
  const e = /* @__PURE__ */ new Set();
  for (const n of t.byAttr.keys()) e.add(n);
  for (const n of t.byReactive.keys()) e.add(n);
  if (t.byDeclaredAttr)
    for (const n of t.byDeclaredAttr.keys()) e.add(n);
  return e.size || e.add("data-ashlar-debug"), Array.from(e);
}
function Xr(t) {
  const e = Wr();
  for (let n = 0; n < t.length; n++)
    try {
      wi(t[n], e);
    } catch (a) {
      console.error("[ashlar-core] mutation handler failed", t[n].target, a);
    }
}
function bi() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const n = Qr(), a = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  n && (a.attributeFilter = n), t.observe(document.body, a), e.length && Xr(e);
}
function Pn() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(bi));
}
function tr(t, e, n, a, o) {
  for (let d = 0; d < t.length; d++) {
    const i = t[d];
    if (!e[i.attribute]) continue;
    const l = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    l && (o && jr(o, e, n, i.componentTag), l(e, n, a));
  }
}
function wi(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, o = Ke(), d = o.byAttr.get(n), i = n.indexOf("data-") === 0 ? o.byReactive.get(n) : void 0, s = !!(o.byDeclaredAttr && o.byDeclaredAttr.has(n));
  if (!a && !d && !i && !(s && Et(t.target)))
    return;
  const l = t.target;
  if (t.oldValue === l.getAttribute(n)) return;
  if (s && Et(l)) {
    const c = o.byDeclaredAttr.get(n), h = l.getAttribute(n);
    for (let m = 0; m < c.length; m++)
      zr(c[m].spec, h, n, c[m].componentTag, l);
  }
  if (window.Ashlar._debugSink && (a || d || i) && window.Ashlar._debugSink("attr", n, l, { oldValue: t.oldValue, newValue: l.getAttribute(n) }), i && tr(i, l, n, t.oldValue, e), a && o.reactiveWildcard.length && tr(o.reactiveWildcard, l, n, t.oldValue, e), !d) return;
  const r = d.length > 1 ? d.slice() : d;
  for (let c = 0; c < r.length; c++) {
    const h = r[c];
    if (!h._ashlarDisposed) {
      if (h.handler) {
        h.handler(l, n, t.oldValue);
        continue;
      }
      h.onAttributeChange && l[h.attribute] ? h.onAttributeChange(l, n) : (Vr(l, h.selector, h.attribute, h.ComponentFn), h.onInit && h.onInit(l));
    }
  }
}
function Yr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = Pn, yt(function() {
    const t = new MutationObserver(Xr);
    window.Ashlar._attrObserver = t;
    const e = Qr(), n = {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    };
    e && (n.attributeFilter = e), t.observe(document.body, n);
  }, "ashlar-core"));
}
function qe() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function De() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function er(t, e) {
  if (!document.contains(t))
    for (let n = 0; n < e.length; n++) {
      const a = e[n];
      if (!a._ashlarDisposed) {
        if (a.attribute) {
          const o = t[a.attribute];
          if (!o) continue;
          if (typeof o.destroy == "function")
            try {
              o.destroy();
            } catch (d) {
              console.error("[" + a.attribute + "] destroy failed", t, d);
            }
          if (delete t[a.attribute], document.contains(t)) return;
        } else if (a.onDestroy && a.query && t.matches && t.matches(a.query) && (a.onDestroy(t), document.contains(t)))
          return;
      }
    }
}
function Jr(t) {
  const e = qe();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const i = n.nodeType === 1 ? n : n.parentElement;
    if (i && (i.isContentEditable || i.closest && i.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = e.slice(), o = De(), d = o.length ? o.slice() : o;
  if (t.target && d.length)
    for (let i = 0; i < d.length; i++) {
      const s = d[i];
      if (s._ashlarDisposed) continue;
      const l = s.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(l) ? t.target : t.target.closest ? t.target.closest(l) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(l) : null;
      r && s.onSubtreeChange(r, t);
    }
  for (let i = 0; i < t.addedNodes.length; i++) {
    const s = t.addedNodes[i];
    if (s.nodeType !== 1) continue;
    const l = !!(s.firstElementChild || s.children && s.children.length);
    for (let r = 0; r < a.length; r++) {
      const c = a[r];
      if (c._ashlarDisposed) continue;
      const h = c.query;
      if (h && (s.matches && s.matches(h) && (c.ComponentFn && Ie(s, c), c.onInit && c.onInit(s)), l && s.querySelectorAll)) {
        const m = s.querySelectorAll(h);
        for (let u = 0; u < m.length; u++)
          c.ComponentFn && Ie(m[u], c), c.onInit && c.onInit(m[u]);
      }
    }
  }
  for (let i = 0; i < t.removedNodes.length; i++) {
    const s = t.removedNodes[i];
    if (!(s.nodeType !== 1 || document.contains(s)) && (er(s, a), (s.firstElementChild || s.children && s.children.length) && s.querySelectorAll)) {
      const l = s.querySelectorAll("*");
      for (let r = 0; r < l.length; r++) er(l[r], a);
    }
  }
}
function fn() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, yt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            Jr(a);
          } catch (o) {
            console.error("[ashlar-core] lifecycle handler failed", a.target, o);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function Bn(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (o.type === "childList")
      try {
        Jr(o);
      } catch (d) {
        console.error("[ashlar-core] lifecycle handler failed", o.target, d);
      }
  }
  e.disconnect();
  try {
    return t();
  } finally {
    e.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }
}
function Ut(t, e) {
  const n = t ? Array.from(t) : [], a = { observed: n, handler: e };
  $r(a), Yr();
  let o = !1;
  return function() {
    if (o) return;
    o = !0, a._ashlarDisposed = !0;
    const i = Ke();
    for (let s = 0; s < n.length; s++) {
      const l = n[s], r = i.byAttr.get(l);
      if (r) {
        const c = r.indexOf(a);
        c !== -1 && r.splice(c, 1), r.length || i.byAttr.delete(l);
      }
    }
    Pn();
  };
}
function vi() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || /* @__PURE__ */ new WeakMap();
}
function fe(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = qe(), n = vi();
  if (e.indexOf(t) !== -1 && n.has(t))
    return fn(), n.get(t);
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && De().push(t)), fn();
  let a = !1;
  function o() {
    if (a) return;
    a = !0, n.get(t) === o && n.delete(t), t._ashlarDisposed = !0;
    const d = qe(), i = d.indexOf(t);
    i !== -1 && d.splice(i, 1);
    const s = De(), l = s.indexOf(t);
    l !== -1 && s.splice(l, 1);
  }
  return n.set(t, o), o;
}
function j(t, e, n, a, o = {}) {
  const d = o.extraAttributes || [], i = o.onAttributeChange || null, s = o.onSubtreeChange || null, l = o.onInit || null, r = o.onAttrChange || null, c = o.effects || null, h = o.attributes || null, m = h ? mi(h) : c, u = h ? new Set(Object.keys(h)) : null, f = o.persist || null;
  function b(I) {
    const y = I || document.body;
    if (Vr(y, t, e, n), h && Be())
      for (const w in h) {
        const T = h[w], L = Array.from(y.querySelectorAll("[" + w + "]"));
        y.matches && y.matches("[" + w + "]") && L.push(y);
        for (let v = 0; v < L.length; v++) {
          const E = L[v];
          Et(E) && zr(T, E.getAttribute(w), w, a, E);
        }
      }
    l && l(y);
  }
  const g = [];
  if (t.indexOf("[") !== -1) {
    const I = /\[([\w-]+)/g;
    let y;
    for (; (y = I.exec(t)) !== null; )
      g.push(y[1]);
  } else
    g.push(t);
  $r({
    selector: t,
    attribute: e,
    componentTag: a,
    attributes: h,
    ComponentFn: n,
    onInit: l,
    observed: g.concat(d),
    onAttributeChange: i,
    onAttrChange: r,
    effects: m,
    declared: u,
    persist: f
  }), Yr();
  const p = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, _ = o.subtreeQuery || (p ? t : "[" + t + "]"), A = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: l,
    onSubtreeChange: s,
    query: _
  };
  qe().push(A), s && _ && De().push(A), fn(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = b, window.Ashlar.registerComponent = j, window.Ashlar.observeLifecycle = fe, window.Ashlar.observeAttributes = Ut, window.Ashlar.withoutLifecycle = Bn);
  function k() {
    Gr() > 0 ? ut(function() {
      b(document.body);
    }) : b(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", k) : k(), b;
}
function ze(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    if (!(a === "" || a == null) && (e = !0, !Number.isFinite(Number(a))))
      return "string";
  }
  return e ? "number" : "string";
}
function We(t, e, n, a) {
  if (n === "number") {
    const i = parseFloat(t), s = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(s) ? 0 : s);
  }
  const o = t != null ? String(t) : "", d = e != null ? String(e) : "";
  return a ? a.compare(o, d) : o < d ? -1 : o > d ? 1 : 0;
}
function Pt(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const o = Wr();
      o && jr(o, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Pt);
function Zr(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, o = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const d = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let c = 0, h = 0, m = t.queryGen ?? 0, u = { sort: null, filters: {}, search: "" }, f = null, b = 0, g = 0, p = 0, _ = !1;
  function A(T) {
    l.set(T, ++b);
  }
  function k() {
    const T = Math.min(g, c), L = Math.min(p, c);
    if (L <= T) return [T, T];
    const v = Math.min(a, Math.floor(Math.max(0, e - (L - T)) / 2)), E = Math.max(0, T - v), C = Math.min(c, L + v);
    return [E, C];
  }
  function I() {
    return !!(u && (u.search || u.filters && Object.keys(u.filters).length));
  }
  function y() {
    const [T, L] = p > g ? k() : [0, Math.min(e, c)], v = Math.max(e, L - T);
    if (s.size <= v) return;
    const E = Array.from(s.keys()).sort(function(S, x) {
      const R = S >= T && S < L, O = x >= T && x < L;
      return R !== O ? R ? 1 : -1 : (l.get(S) || 0) - (l.get(x) || 0);
    });
    let C = 0;
    for (; s.size > v && C < E.length; )
      s.delete(E[C]), l.delete(E[C]), C++;
  }
  function w(T, L) {
    r.add(T), d(u, T, L);
  }
  return {
    get: function(T) {
      return s.get(T);
    },
    has: function(T) {
      return s.has(T);
    },
    peek: function() {
      return s.size ? s.values().next().value : void 0;
    },
    get logicalTotal() {
      return c;
    },
    get grandTotal() {
      return h;
    },
    get queryGen() {
      return m;
    },
    get size() {
      return s.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(T, L) {
      clearTimeout(f), g = T, p = L;
      for (let R = T; R < L; R++)
        s.has(R) && A(R);
      if (y(), c <= 0) return;
      const [v, E] = k();
      if (E <= v) return;
      const C = Math.floor(v / n), S = Math.floor(Math.max(0, E - 1) / n);
      let x = -1;
      for (let R = C; R <= S; R++) {
        const O = R * n, M = Math.min(n, c - O);
        let N = !1;
        const U = Math.max(O, v), H = Math.min(O + M, E);
        for (let B = U; B < H; B++)
          if (!s.has(B)) {
            N = !0;
            break;
          }
        if (N && !r.has(O)) {
          x = O;
          break;
        }
      }
      x !== -1 && (f = setTimeout(function() {
        w(x, n);
      }, o));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(T) {
      if (T = T || {}, T.queryGen != null && T.queryGen !== m) return !1;
      const L = T.offset || 0, v = T.data || [];
      let E = 0;
      for (let C = 0; C < v.length; C++)
        v[C] != null && E++;
      if (E === 0 && T.filtered > 0)
        return r.delete(L), !1;
      _ && (s.clear(), l.clear(), _ = !1), h = T.total != null ? T.total : h, c = T.filtered != null ? T.filtered : T.data ? T.data.length : c;
      for (let C = 0; C < v.length; C++)
        v[C] != null && (s.set(L + C, v[C]), A(L + C));
      return r.delete(L), y(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(T) {
      T && (u = T), w(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(T) {
      m++, r.clear(), clearTimeout(f), T && (u = T), _ = !0, w(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      m++, r.clear(), clearTimeout(f), _ = !0;
      const T = Math.max(0, Math.floor(g / n) * n);
      w(T, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(T) {
      r.delete(T);
    },
    destroy: function() {
      m++, clearTimeout(f), s.clear(), l.clear(), r.clear();
    },
    configure: function(T) {
      T = T || {};
      let L = !1;
      if (T.windowSize != null && T.windowSize > 0 && T.windowSize !== e) {
        const v = T.windowSize < e;
        e = T.windowSize, v && y(), L = !0;
      }
      T.pageSize != null && T.pageSize > 0 && (n = T.pageSize), T.threshold != null && T.threshold >= 0 && (a = T.threshold), T.fetchDebounce != null && T.fetchDebounce >= 0 && (o = T.fetchDebounce), this.ensure(g, p), L && i();
    },
    setGrandTotal: function(T) {
      T == null || isNaN(T) || T < 0 || (h = T, I() || (c = T), i());
    }
  };
}
const Oe = 200, ta = 15;
function pn(t, e, n, a, o = ta, d = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / d), s = Math.min(i, Math.floor(Math.max(0, t) / n)), l = Math.max(0, s - o), r = Math.min(i, l + Math.ceil(e / n) + 2 * o);
  return {
    start: l * d,
    end: Math.min(a, r * d),
    topPadding: l * n,
    bottomPadding: (i - r) * n
  };
}
function ea(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const a = getComputedStyle(n);
    if ((a.overflowY === "auto" || a.overflowY === "scroll") && e.push(n), a.position === "fixed") break;
  }
  return e;
}
function Me(t, e) {
  const n = ea(t).concat(document.scrollingElement), a = n.map(function(o) {
    return o.scrollTop;
  });
  e(), n.forEach(function(o, d) {
    o.scrollTo({ top: a[d], behavior: "instant" });
  });
}
function na({ host: t, body: e, from: n = e, onFrame: a, onResize: o }) {
  let d = [], i = [], s = t.offsetWidth, l = !1, r = null;
  const c = new ResizeObserver(h);
  function h() {
    r === null && (r = requestAnimationFrame(u));
  }
  function m() {
    l = !0, h();
  }
  function u() {
    r = null;
    const g = s;
    s = t.offsetWidth, s && ((l || s !== g) && (l = !1, b(), f(), o()), a());
  }
  function f() {
    d = ea(n), d.concat(window).forEach(function(g) {
      g.addEventListener("scroll", h, { passive: !0 });
    }), d.concat(t).forEach(function(g) {
      c.observe(g);
    }), i = d.filter(function(g) {
      return g !== t && t.contains(g);
    }).concat(t).map(function(g) {
      return { el: g, value: g.style.overflowAnchor };
    }), i.forEach(function(g) {
      g.el.style.overflowAnchor = "none";
    });
  }
  function b() {
    d.concat(window).forEach(function(g) {
      g.removeEventListener("scroll", h);
    }), c.disconnect(), i.forEach(function(g) {
      g.el.style.overflowAnchor = g.value;
    });
  }
  return f(), window.addEventListener("resize", m, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const g = d.map(function(A) {
        return { top: A.getBoundingClientRect().top + A.clientTop, height: A.clientHeight };
      });
      g.push({ top: 0, height: window.innerHeight });
      const p = g.reduce(function(A, k) {
        const I = Math.min(A.height, k.height), y = A.top + A.height - I;
        return { top: Math.max(A.top, Math.min(k.top, y)), height: I };
      }), _ = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: p.top - _, height: p.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(g) {
      (d.find(function(_) {
        return _.scrollHeight > _.clientHeight;
      }) || window).scrollBy({ top: g, behavior: "instant" });
    },
    destroy: function() {
      b(), window.removeEventListener("resize", m), r !== null && cancelAnimationFrame(r);
    }
  };
}
function ra(t) {
  return (t || "").replace(/^#/, "");
}
function Ot(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = ra(e);
  if (!a) return n;
  const o = a.split("&");
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (!i) continue;
    const s = i.indexOf(":"), l = s > -1 ? i.slice(0, s) : i, r = s > -1 ? i.slice(s + 1) : "";
    if (l)
      try {
        n[l] = decodeURIComponent(r);
      } catch {
        n[l] = r;
      }
  }
  return n;
}
function st(t) {
  if (!t) return null;
  const e = Ot();
  return t in e ? e[t] : null;
}
function ft(t, e) {
  if (!t) return;
  const n = Ot();
  e == null ? delete n[t] : n[t] = String(e);
  const o = Object.keys(n).map(function(d) {
    const i = n[d];
    return i === "" ? d : d + ":" + encodeURIComponent(i);
  }).join("&");
  ra(location.hash) !== o && (location.hash = o);
}
function Un(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function Tt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function aa(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function mn(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function ia(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function gn(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), o = a ? a.split(",").map(function(d) {
    try {
      return decodeURIComponent(d);
    } catch {
      return d;
    }
  }).filter(Boolean) : [];
  return { key: n, values: o };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = Ot, window.Ashlar.hashGet = st, window.Ashlar.hashSet = ft, window.Ashlar.hashLinkClick = Un, window.Ashlar.resolveHashNamespace = Tt, window.Ashlar.hashSortEncode = aa, window.Ashlar.hashSortDecode = mn, window.Ashlar.hashFilterEncode = ia, window.Ashlar.hashFilterDecode = gn);
function Ai(t) {
  return (t || "").replace(/^\?/, "");
}
function _n(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = Ai(e);
  if (!a) return n;
  const o = new URLSearchParams(a);
  for (const [d, i] of o.entries())
    n[d] = i;
  return n;
}
function At(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function le(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function Mt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "_" + e : a : e || null;
}
function sa(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function yn(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const n = e.sort_field || e.sort_by;
    if (n) {
      const a = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: n, direction: a };
    }
  }
  return null;
}
function oa(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function bn(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = _n, window.Ashlar.queryGet = At, window.Ashlar.querySet = le, window.Ashlar.resolveQueryParam = Mt, window.Ashlar.querySortEncode = sa, window.Ashlar.querySortDecode = yn, window.Ashlar.queryFilterEncode = oa, window.Ashlar.queryFilterDecode = bn);
function Ne(t, e, n, a) {
  const o = typeof a == "number" ? a : 4, d = window.innerWidth, i = window.innerHeight, s = e.width, l = e.height, r = (n || "bottom").split("-"), c = r[0], h = r[1] === "start" || r[1] === "end" ? r[1] : "center", m = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, u = m[c] || m.bottom;
  function f(A) {
    return A === "top" || A === "bottom" ? h === "start" ? t.left : h === "end" ? t.right - s : t.left + (t.width - s) / 2 : h === "start" ? t.top : h === "end" ? t.bottom - l : t.top + (t.height - l) / 2;
  }
  function b(A) {
    let k, I, y = !0;
    return A === "top" ? (k = t.top - o - l, I = f(A), k < 0 && (y = !1)) : A === "bottom" ? (k = t.bottom + o, I = f(A), k + l > i && (y = !1)) : A === "left" ? (k = f(A), I = t.left - o - s, I < 0 && (y = !1)) : (k = f(A), I = t.right + o, I + s > d && (y = !1)), { top: k, left: I, side: A, fits: y };
  }
  let g = null;
  for (let A = 0; A < u.length; A++) {
    const k = b(u[A]);
    if (k.fits) {
      g = k;
      break;
    }
  }
  g || (g = b(u[0]));
  let p = g.top, _ = g.left;
  return s >= d ? _ = 0 : (_ < 0 && (_ = 0), _ + s > d && (_ = d - s)), l >= i ? p = 0 : (p < 0 && (p = 0), p + l > i && (p = i - l)), { top: p, left: _, placement: g.side };
}
function wn(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, o = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const d = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = o, { width: d, height: i };
}
let ie = null;
const Ei = "ashlar:storage-salt:v1", nr = 32768;
function rr(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += nr)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + nr, n))
    );
  return btoa(e);
}
function ar(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let o = 0; o < n; o++)
    a[o] = e.charCodeAt(o);
  return a;
}
function la(t, e) {
  let n = ie, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function Si(t, e = {}) {
  if (!t)
    throw new Error("[ashlar-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", a = new TextEncoder();
  if (n === "sha256") {
    const l = await crypto.subtle.digest("SHA-256", a.encode(t));
    return crypto.subtle.importKey(
      "raw",
      l,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const o = e.salt || Ei, d = typeof o == "string" ? a.encode(o) : o, i = e.iterations || 1e5, s = await crypto.subtle.importKey(
    "raw",
    a.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: d,
      iterations: i,
      hash: "SHA-256"
    },
    s,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function ir(t, e = {}) {
  if (!t) {
    ie = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    ie = await Si(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), ie = null, n;
  }
}
function be() {
  return ie;
}
async function Ti(t, e, n) {
  const { key: a } = la(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const o = new TextEncoder(), d = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), s = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: d },
      a,
      o.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: rr(d),
      data: rr(new Uint8Array(s))
    };
  } catch (o) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", o), new Error("[ashlar-crypto] Encryption failed: " + (o && o.message ? o.message : String(o)));
  }
}
async function ki(t, e, n) {
  const { key: a, options: o } = la(e), d = o.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!a) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const i = new TextDecoder(), s = ar(t.iv), l = ar(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: s },
      a,
      l
    ), c = i.decode(r);
    try {
      return JSON.parse(c);
    } catch {
      return c;
    }
  } catch (i) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", i), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (i && i.message ? i.message : String(i)));
  }
}
function mt() {
  const t = typeof crypto < "u" ? crypto : null;
  if (t && typeof t.randomUUID == "function")
    return t.randomUUID();
  if (!t || typeof t.getRandomValues != "function")
    throw new Error("[ashlar-core/crypto] uuid(): no cryptographically secure random source (crypto.getRandomValues) is available");
  const e = t.getRandomValues(new Uint8Array(16));
  e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
  const n = Array.from(e, (a) => a.toString(16).padStart(2, "0")).join("");
  return n.slice(0, 8) + "-" + n.slice(8, 12) + "-" + n.slice(12, 16) + "-" + n.slice(16, 20) + "-" + n.slice(20);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = mt);
function ca(t, e = 100, n = 0) {
  const a = parseFloat(String(t)) || 0, o = parseFloat(String(e)) || 100, d = parseFloat(String(n)) || 0, i = Math.max(d, Math.min(a, o)), s = o - d;
  let l = 0;
  return s > 0 && (l = (i - d) / s * 100), l = Math.max(0, Math.min(100, l)), {
    value: a,
    min: d,
    max: o,
    clampedValue: i,
    percentage: l
  };
}
function ce() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function rt(t) {
  if (t == null || t === "") return null;
  if (t instanceof Date)
    return isNaN(t.getTime()) ? null : t;
  const e = Number(t);
  if (!isNaN(e) && e > 0) {
    const n = e < 1e11 ? e * 1e3 : e, a = new Date(n);
    return isNaN(a.getTime()) ? null : a;
  }
  if (typeof t == "string") {
    const n = t.trim();
    if (!n) return null;
    const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
    if (a) {
      const d = +a[1], i = +a[2], s = +a[3], l = new Date(d, i - 1, s);
      return l.getFullYear() !== d || l.getMonth() !== i - 1 || l.getDate() !== s ? null : l;
    }
    const o = new Date(n);
    return isNaN(o.getTime()) ? null : o;
  }
  return null;
}
function zt(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), a = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + a;
}
const vt = {};
function de(t) {
  const e = t || "default";
  if (!vt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), a = n.formatToParts(1234.5);
    let o = "", d = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (o = a[i].value), a[i].type === "decimal" && (d = a[i].value);
    vt[e] = { groupSep: o, decimalSep: d, fmt: n };
  }
  return vt[e];
}
function Hn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function Ci(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = de(e), o = Hn(n, a.groupSep, a.decimalSep);
  if (o === "" || o === "-") return NaN;
  const d = parseFloat(o);
  return isNaN(d) ? NaN : d;
}
function at(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", o = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, d = n.userDecimals != null ? n.userDecimals : null;
  if (o !== null) {
    const i = a + "|max:" + o;
    return vt[i] || (vt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: o
    })), vt[i].format(t);
  }
  if (d !== null && d > 0) {
    const i = a + "|exact:" + d;
    return vt[i] || (vt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: d,
      maximumFractionDigits: d
    })), vt[i].format(t);
  }
  return de(e).fmt.format(t);
}
function ne(t) {
  return String(t || "").trim().toLowerCase();
}
function vn(t) {
  const e = ne(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Li(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function da(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (n.indexOf(e[a]) === -1) return !1;
  return !0;
}
function xi(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
const Ri = /^(.+)\[(min|max)\]$/;
function je(t) {
  if (typeof t != "string") return null;
  const e = Ri.exec(t);
  return e ? { field: e[1], bound: e[2] } : null;
}
function Ve(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  if (Array.isArray(t)) return t.some((a) => Ve(a, e));
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Ii(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function qi(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Di(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Oi(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function a(i, s) {
    s = s || {};
    const l = Ii(i), r = qi(i, s), c = Di(l, r);
    Oi(r) && e.has(c) && (e.get(c).abort(), e.delete(c));
    const h = new AbortController(), m = s.signal;
    let u = null;
    m && (m.aborted ? h.abort(m.reason) : (u = function() {
      h.abort(m.reason);
    }, m.addEventListener("abort", u, { once: !0 })));
    const f = Object.assign({}, s, { signal: h.signal });
    return e.set(c, h), t(i, f).finally(function() {
      m && u && m.removeEventListener("abort", u), e.get(c) === h && e.delete(c);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function o(i) {
    if (!i.detail || !i.detail.url) return;
    const s = i.target, l = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const c = new AbortController(), h = i.detail.signal;
    let m = null;
    h && (h.aborted ? c.abort(h.reason) : (m = function() {
      c.abort(h.reason);
    }, h.addEventListener("abort", m, { once: !0 }))), r && n.set(r, c);
    const u = { method: l, signal: c.signal };
    i.detail.body !== void 0 && (u.body = i.detail.body), window.fetch(i.detail.url, u).then(function(f) {
      h && m && h.removeEventListener("abort", m), r && n.get(r) === c && n.delete(r), q(s, "ashlar-http:response", {
        ok: f.ok,
        status: f.status,
        response: f
      });
    }).catch(function(f) {
      h && m && h.removeEventListener("abort", m), r && n.get(r) === c && n.delete(r), !(f && f.name === "AbortError") && q(s, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: f
      });
    });
  }
  function d(i) {
    const s = i.detail || {};
    s.all ? window.Ashlar.http.cancelAll() : s.key ? window.Ashlar.http.cancelByKey(s.key) : s.url && window.Ashlar.http.cancel(s.url);
  }
  document.addEventListener("ashlar-http:request", o), document.addEventListener("ashlar-http:cancel", d), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(i) {
      let s = !1;
      return e.forEach(function(l, r) {
        r.endsWith(" " + i) && (l.abort(), e.delete(r), s = !0);
      }), s;
    },
    cancelByKey: function(i) {
      return n.has(i) ? (n.get(i).abort(), n.delete(i), !0) : !1;
    },
    cancelAll: function() {
      e.forEach(function(i) {
        i.abort();
      }), e.clear(), n.forEach(function(i) {
        i.abort();
      }), n.clear();
    },
    get inflight() {
      const i = [];
      return e.forEach(function(s, l) {
        const r = l.indexOf(" ");
        i.push({ method: l.slice(0, r), url: l.slice(r + 1) });
      }), n.forEach(function(s, l) {
        i.push({ key: l });
      }), i;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", o), document.removeEventListener("ashlar-http:cancel", d), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: Y, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = Z(n), o = /* @__PURE__ */ new Map();
  function d(i) {
    if (this.dom = i, J(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    yi(), this._held = !0;
    const s = this, l = this.url;
    let r = o.get(l);
    return r || (r = fetch(l).then(function(c) {
      if (!c.ok)
        throw new Error("HTTP error! status: " + c.status);
      return c.text();
    }).catch(function(c) {
      throw o.delete(l), c;
    }), o.set(l, r)), r.then(function(c) {
      if (s._destroyed) return;
      const h = document.createElement("template");
      h.innerHTML = c, s.dom.content.appendChild(h.content), q(s.dom, "ashlar-include:loaded", { target: s.dom, url: s.url }), s._held && (s._held = !1, Je());
    }).catch(function(c) {
      s._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + s.url + ":", c), q(s.dom, "ashlar-include:error", { target: s.dom, url: s.url, error: c }), s._held && (s._held = !1, Je()));
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Je()), delete this.dom[e]);
  }, j(t, e, d, "ashlar-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-form", e = "ashlarForm";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-form": { type: "marker", description: "Identifies the form element as an enhanced ashlar-form" },
    "data-ashlar-form-action-edit": { prop: "_actionEdit", type: "string", read: Y, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ashlar-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, a = Z(n);
  function o(i) {
    const s = i.target && i.target[e];
    !s || i.defaultPrevented || (s._applyActionMode(null), s._hiddens.forEach(function(l, r) {
      r.form === s.dom ? r.value = l : s._hiddens.delete(r);
    }));
  }
  function d(i) {
    this.dom = i, J(this, i, a), this._baseAction = i.getAttribute("action") || "", this._hiddens = /* @__PURE__ */ new Map();
    const s = this;
    return this._onLnFill = function(l) {
      l.target === s.dom && (l.detail ? (s.fill(l.detail), s._applyActionMode(l.detail)) : s.dom.reset());
    }, i.addEventListener("ashlar-fill", this._onLnFill), this;
  }
  d.prototype.fill = function(i) {
    if (i && typeof i == "object") {
      const l = this.dom.elements;
      for (let r = 0; r < l.length; r++) {
        const c = l[r];
        if (c.type === "hidden" && c.name !== "_method" && !Object.prototype.hasOwnProperty.call(c, "value") && !this._hiddens.has(c)) {
          const h = c.getAttribute("data-ashlar-fill-as") || c.name;
          h && h in i && this._hiddens.set(c, c.value);
        }
      }
    }
    const s = qn(this.dom, i);
    for (let l = 0; l < s.length; l++) {
      const r = s[l], c = r.tagName === "SELECT" || r.type === "checkbox" || r.type === "radio";
      r.dispatchEvent(new Event(c ? "change" : "input", { bubbles: !0 }));
    }
  }, d.prototype.reset = function() {
    this.dom.reset();
  }, d.prototype._ensureMethodInput = function() {
    let i = this.dom.querySelector('input[name="_method"]');
    return i || (i = document.createElement("input"), i.type = "hidden", i.name = "_method", i.value = "", this.dom.appendChild(i)), i;
  }, d.prototype._applyActionMode = function(i) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const s = i && i.id != null && i.id !== "" ? i.id : null, l = this._ensureMethodInput();
    if (s !== null) {
      const r = this._actionEdit;
      r ? this.dom.setAttribute("action", r.replace(":id", encodeURIComponent(s))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(s)), l.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), l.value = "";
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this._hiddens.clear(), delete this.dom[e]);
  }, typeof document < "u" && document.addEventListener("reset", o), j(t, e, d, "ashlar-form", {
    attributes: n
  });
})();
const sr = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function or(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Mi(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Ni(t, e) {
  const n = [];
  if (t) {
    const a = Object.keys(sr);
    for (let o = 0; o < a.length; o++) {
      const d = a[o], i = sr[d];
      t[i] && n.push(d);
    }
  }
  if (e) {
    const a = Array.from(e);
    for (let o = 0; o < a.length; o++)
      a[o] && n.indexOf(a[o]) === -1 && n.push(a[o]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", o = "ashlar-validate-valid", d = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  }, s = /* @__PURE__ */ new WeakSet();
  let l = null, r = null;
  function c(_, A) {
    const k = [];
    for (const I of Array.from(_.elements)) {
      if (I.form !== _) continue;
      const y = I[e] || (I.hasAttribute(t) ? new p(I, !0) : null);
      y && (y._touched = !0, y.validate(), k.push(I));
    }
    for (const I of k) {
      const y = I[e];
      y && I.form === _ && !y.isValid && A.indexOf(I) === -1 && A.push(I);
    }
  }
  function h(_) {
    const A = _.target;
    if (!A || !A.elements) return;
    let k = !1;
    for (const v of A.elements)
      v.form === A && (v[e] || v.hasAttribute(t) && new p(v, !0)) && (k = !0);
    if (!k) return;
    const I = { invalidFields: [] }, y = l, w = r;
    l = A, r = I;
    try {
      q(A, "ashlar-validate:request-validate", I);
    } finally {
      l = y, r = w;
    }
    const T = I.invalidFields;
    c(A, T);
    const L = new Set(T.filter((v) => v && v.isConnected));
    T.length = 0;
    for (const v of L) T.push(v);
    T.length !== 0 && (_.preventDefault(), T.sort(Dr), typeof T[0].focus == "function" && T[0].focus());
  }
  function m(_) {
    const A = _.target;
    if (!A || !A.elements || _.detail && _.detail === r) return;
    const k = _.detail && Array.isArray(_.detail.invalidFields) ? _.detail.invalidFields : [];
    c(A, k);
  }
  function u(_) {
    const A = _.target;
    if (_.defaultPrevented || !A || !A.elements) return;
    const k = A.elements;
    for (let I = 0; I < k.length; I++) {
      const y = k[I][e];
      y && k[I].form === A && y.reset();
    }
  }
  function f(_) {
    if (!_ || !_.elements) return;
    const A = s.has(_);
    if (_.hasAttribute("novalidate") && !A) return;
    let k = !1;
    for (const I of _.elements)
      if (I.form === _ && I[e]) {
        k = !0;
        break;
      }
    k && !A ? (_.setAttribute("novalidate", ""), s.add(_)) : !k && A && (_.removeAttribute("novalidate"), s.delete(_));
  }
  function b(_, A) {
    _ && f(_), A && A !== _ && f(A);
    const k = typeof document < "u" && document.forms;
    if (k)
      for (const I of k) I !== _ && I !== A && f(I);
  }
  function g(_) {
    const A = _[e];
    if (!A) return;
    A._errorItems = void 0;
    const k = A._form;
    A._form = _.form || null, b(k, A._form);
  }
  function p(_, A) {
    if (_[e]) return _[e];
    _[e] = this, this.dom = _, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set(), this._form = _.form || null;
    const k = this, I = _.tagName, y = _.type, w = I === "SELECT" || y === "checkbox" || y === "radio";
    return this._onInput = function() {
      k._touched = !0, k.validate();
    }, this._onChange = function() {
      k._touched = !0, k.validate();
    }, this._onSetCustom = function(T) {
      const L = T.detail && T.detail.error;
      if (!L) return;
      k._customErrors.add(L), k._touched = !0;
      const v = k._getErrorItems();
      if (v)
        for (let E = 0; E < v.length; E++)
          v[E].key === L && v[E].el.classList.remove("hidden");
      _.classList.remove(o), _.classList.add(d), _.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(T) {
      const L = T.detail && T.detail.error, v = k._getErrorItems();
      if (L) {
        if (k._customErrors.delete(L), v)
          for (let E = 0; E < v.length; E++)
            v[E].key === L && v[E].el.classList.add("hidden");
      } else {
        if (v)
          for (let E = 0; E < v.length; E++)
            k._customErrors.has(v[E].key) && v[E].el.classList.add("hidden");
        k._customErrors.clear();
      }
      k._touched && (!l || _.form !== l) && k.validate();
    }, w || _.addEventListener("input", this._onInput), _.addEventListener("change", this._onChange), _.addEventListener("ashlar-validate:set-custom", this._onSetCustom), _.addEventListener("ashlar-validate:clear-custom", this._onClearCustom), f(this._form), !A && Mi(_) && (this._touched = !0, this.validate()), this;
  }
  p.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const _ = this.dom.closest(":has(> [" + n + "])");
    if (_) {
      const A = _.querySelector("[" + n + "]");
      if (A) {
        const k = A.querySelectorAll("[" + a + "]");
        this._errorItems = [];
        for (let I = 0; I < k.length; I++)
          this._errorItems.push({
            el: k[I],
            key: k[I].getAttribute(a)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, p.prototype.validate = function() {
    const _ = this.dom, A = _.validity, k = or(A, this._customErrors.size), I = Ni(A, this._customErrors), y = this._getErrorItems();
    if (y)
      for (let L = 0; L < y.length; L++) {
        const v = !I.includes(y[L].key);
        y[L].el.classList.contains("hidden") !== v && y[L].el.classList.toggle("hidden", v);
      }
    _.classList.contains(o) !== k && _.classList.toggle(o, k), _.classList.contains(d) === k && _.classList.toggle(d, !k);
    const w = k ? "false" : "true";
    return _.getAttribute("aria-invalid") !== w && _.setAttribute("aria-invalid", w), q(_, k ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: _, field: _.name, errors: I }), k;
  }, p.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(o) && this.dom.classList.remove(o), this.dom.classList.contains(d) && this.dom.classList.remove(d), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const _ = this._getErrorItems();
    if (_)
      for (let A = 0; A < _.length; A++)
        _[A].el.classList.contains("hidden") || _[A].el.classList.add("hidden");
  }, Object.defineProperty(p.prototype, "isValid", {
    get: function() {
      return or(this.dom.validity, this._customErrors.size);
    }
  }), p.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const _ = this._form, A = this.dom.form;
    this._form = null, this.dom.classList.remove(o, d), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e], b(_, A);
  }, typeof document < "u" && (document.addEventListener("submit", h, !0), document.addEventListener("ashlar-validate:request-validate", m), document.addEventListener("reset", u), fe({ query: "form", onInit: b, onDestroy: b }), Ut(["id"], function(_) {
    _.tagName === "FORM" && b(_);
  })), j(t, e, p, "ashlar-validate", {
    attributes: i,
    extraAttributes: ["form"],
    onAttributeChange: g,
    onInit: g
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let o = null;
  const d = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(f) {
    return this.dom = f, s(f), this;
  }
  i.prototype.destroy = function() {
    c(this.dom);
  };
  function s(f) {
    const b = m(f);
    l(b.links), r(b.forms);
  }
  function l(f) {
    for (const b of f) {
      if (b[e + "Trigger"] || b.hostname && b.hostname !== window.location.hostname) continue;
      const g = b.getAttribute("href");
      if (g && g.includes("#")) continue;
      const p = function(_) {
        if (!qr(_, b)) return;
        const A = _.target.closest(a);
        if (A && A !== b && b.contains(A)) return;
        _.preventDefault();
        const k = b.getAttribute("href");
        k && h("GET", k, null, b);
      };
      b.addEventListener("click", p), b[e + "Trigger"] = p;
    }
  }
  function r(f) {
    for (const b of f) {
      if (b[e + "Trigger"]) continue;
      if (b.hasAttribute(n)) {
        b[e + "ScopeWarned"] || (b[e + "ScopeWarned"] = !0, W("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const g = function(p) {
        if (p.defaultPrevented) return;
        p.preventDefault();
        const _ = b.method.toUpperCase(), A = b.action, k = new FormData(b);
        for (const I of b.querySelectorAll('button, input[type="submit"]'))
          I.disabled = !0;
        h(_, A, k, b, function() {
          for (const I of b.querySelectorAll('button, input[type="submit"]'))
            I.disabled = !1;
        });
      };
      b.addEventListener("submit", g), b[e + "Trigger"] = g;
    }
  }
  function c(f) {
    if (!f[e]) return;
    const b = m(f);
    for (const g of b.links)
      g[e + "Trigger"] && (g.removeEventListener("click", g[e + "Trigger"]), delete g[e + "Trigger"]);
    for (const g of b.forms)
      g[e + "Trigger"] && (g.removeEventListener("submit", g[e + "Trigger"]), delete g[e + "Trigger"]);
    delete f[e];
  }
  function h(f, b, g, p, _) {
    if ($(p, "ashlar-ajax:before-start", { method: f, url: b }).defaultPrevented) return;
    f === "GET" && o && o(), q(p, "ashlar-ajax:start", { method: f, url: b }), p.classList.add("ashlar-ajax--loading");
    const k = document.createElement("span");
    k.className = "ashlar-ajax-spinner", p.appendChild(k);
    function I() {
      p.classList.remove("ashlar-ajax--loading");
      const E = p.querySelector(".ashlar-ajax-spinner");
      E && E.remove(), _ && _();
    }
    let y = b;
    const w = document.querySelector('meta[name="csrf-token"]'), T = w ? w.getAttribute("content") : null;
    g instanceof FormData && T && g.append("_token", T);
    const L = {
      method: f,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (T && (L.headers["X-CSRF-TOKEN"] = T), f === "GET" && g) {
      const E = new URLSearchParams(g);
      y = b + (b.includes("?") ? "&" : "?") + E.toString();
    } else f !== "GET" && g && (L.body = g);
    let v = null;
    if (f === "GET") {
      const E = new AbortController();
      L.signal = E.signal, v = function() {
        o = null, E.abort(), I(), q(p, "ashlar-ajax:aborted", { method: f, url: y });
      }, o = v;
    }
    fetch(y, L).then(function(E) {
      const C = E.ok, S = E.status;
      return E.text().then(function(x) {
        let R = null, O = null;
        if (x && x.trim())
          try {
            R = JSON.parse(x);
          } catch (M) {
            O = M;
          }
        return { ok: C, status: S, data: R, parseError: O };
      });
    }).then(function(E) {
      v && o === v && (o = null);
      const C = E.status, S = E.data, x = E.parseError;
      if (E.ok && !x) {
        if (S && S.title && (document.title = S.title), S && S.content)
          for (const R in S.content) {
            const O = document.getElementById(R);
            O && (O.innerHTML = S.content[R]);
          }
        if (p.tagName === "A") {
          const R = p.getAttribute("href");
          R && window.history.pushState({ ajax: !0 }, "", R);
        } else p.tagName === "FORM" && p.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", y);
        q(p, "ashlar-ajax:success", { method: f, url: y, data: S });
      } else
        q(p, "ashlar-ajax:error", {
          method: f,
          url: y,
          status: C,
          data: S,
          error: x || null
        });
      I(), q(p, "ashlar-ajax:complete", { method: f, url: y });
    }).catch(function(E) {
      E && E.name === "AbortError" || (v && o === v && (o = null), q(p, "ashlar-ajax:error", { method: f, url: y, status: 0, data: null, error: E }), I(), q(p, "ashlar-ajax:complete", { method: f, url: y }));
    });
  }
  function m(f) {
    const b = { links: [], forms: [] };
    return f.tagName === "A" && f.getAttribute(t) !== "false" ? b.links.push(f) : f.tagName === "FORM" && f.getAttribute(t) !== "false" ? b.forms.push(f) : (b.links = Array.from(f.querySelectorAll('a:not([data-ashlar-ajax="false"])')), b.forms = Array.from(f.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), b;
  }
  const u = j(t, e, i, "ashlar-ajax", {
    attributes: d,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(f, b) {
      if (f.getAttribute(t) !== "false")
        for (const g of b.addedNodes)
          g.nodeType === 1 && s(g);
    }
  });
  u.destroy = c;
})();
function Fi(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const o = n ? !a : !t.some((r) => r.match), d = [], i = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const c = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !c && r.targetEl && d.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || i.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  i.sort((r, c) => r.regionKey === "__primary__" ? -1 : c.regionKey === "__primary__" ? 1 : 0);
  const l = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: o, clears: d, swaps: i, owner: l };
}
function se(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Pi(t, e) {
  const n = se(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function ua(t, e) {
  const n = se(e);
  if (!n) return t || "/";
  const a = t || "/", o = a.indexOf("#"), d = o !== -1 ? a.slice(0, o) : a, i = o !== -1 ? a.slice(o) : "", s = d.indexOf("?"), l = s !== -1 ? d.slice(0, s) : d, r = s !== -1 ? d.slice(s) : "";
  let c;
  if (l === n)
    c = n + "/";
  else if (l.startsWith(n + "/"))
    c = l;
  else {
    const h = l.startsWith("/") ? l : "/" + l;
    c = h === "/" ? n + "/" : n + h;
  }
  return c + r + i;
}
function ha(t, e) {
  if (typeof t != "string") return { ok: !1, reason: "unsafe" };
  const n = t.trim(), a = t.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!a) return { ok: !0, relativeUrl: "/" };
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(a)) {
    if (/^(?:mailto|tel):/i.test(a)) return { ok: !1, reason: "non-http" };
    if (!/^https?:/i.test(a)) return { ok: !1, reason: "unsafe" };
  }
  if (!e || e === "null")
    return /^https?:/i.test(a) || /^\/\//.test(a) ? { ok: !1, reason: "cross-origin" } : { ok: !0, relativeUrl: n.startsWith("/") ? n : "/" + n };
  try {
    const o = new URL(n, e);
    return o.origin === "null" || o.protocol !== "http:" && o.protocol !== "https:" ? { ok: !1, reason: "unsafe" } : o.origin !== e ? { ok: !1, reason: "cross-origin" } : { ok: !0, relativeUrl: o.pathname + o.search + o.hash };
  } catch {
    return { ok: !1, reason: "unsafe" };
  }
}
function An() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return se(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return se(n.pathname);
    } catch {
      return se(e.getAttribute("href"));
    }
  return "";
}
const fa = {
  navigate: function(t) {
    ue(t, { historyAction: "push" });
  },
  replace: function(t) {
    ue(t, { historyAction: "replace" });
  },
  base: function() {
    return An();
  },
  toUrl: function(t) {
    return ua(t, An());
  },
  current: function() {
    return Fe === null ? null : {
      path: Fe,
      fullPath: ga,
      base: _a,
      params: ya,
      query: ba,
      route: wa,
      regions: ma
    };
  }
}, Kn = "data-ashlar-route", pa = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = fa);
function Ze(t) {
  Ta(t), Sa(t), _t.size > 0 && Ea();
}
const Bi = {
  "data-ashlar-route": { effect: Ze, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: Ze, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: Ze, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, _t = /* @__PURE__ */ new Map(), tn = /* @__PURE__ */ new WeakMap();
let ma = /* @__PURE__ */ new Map(), lr = !1, Fe = null, ga = null, _a = "", ya = {}, ba = {}, wa = null, En = !1;
function cr(t, e, n) {
  En ? queueMicrotask(function() {
    q(t, e, n);
  }) : q(t, e, n);
}
function zn(t) {
  try {
    const s = new URL(t, window.location.origin);
    t = s.pathname + s.search + s.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const o = {};
  if (a) {
    const s = new URLSearchParams(a);
    for (const [l, r] of s.entries())
      o[l] = r;
  }
  const d = An();
  return { path: Pi(n, d), query: o, base: d };
}
function va(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, o = Math.max(n.length, a.length);
  for (let d = 0; d < o; d++) {
    const i = n[d], s = a[d];
    if (i === void 0) return 1;
    if (s === void 0) return -1;
    if (i === "*") return 1;
    if (s === "*") return -1;
    const l = i.startsWith(":"), r = s.startsWith(":");
    if (l && !r) return 1;
    if (!l && r) return -1;
  }
  return 0;
}
function Aa(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const o = a.segments, d = {};
    let i = !0;
    if (!(n.length > o.length && o[o.length - 1] !== "*")) {
      for (let s = 0; s < o.length; s++) {
        const l = o[s], r = n[s];
        if (l === "*") {
          d.wildcard = n.slice(s).join("/");
          break;
        }
        if (r === void 0) {
          i = !1;
          break;
        }
        if (l.startsWith(":"))
          d[l.slice(1)] = decodeURIComponent(r);
        else if (l !== r) {
          i = !1;
          break;
        }
      }
      if (i && (o.indexOf("*") !== -1 || n.length <= o.length))
        return { route: a, params: d };
    }
  }
  return null;
}
function Sn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const o = document.getElementById(t);
    return !o && n && W(`[ashlar-router] Explicit target element #${t} not found in DOM`), o;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && W("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function dr(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const o of n)
    for (const d of Object.keys(o))
      if (d.startsWith("ashlar") && o[d] && typeof o[d].destroy == "function")
        try {
          o[d].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${d} on element:`, o, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const o of a) {
    const d = o.ashlarPopover;
    if (d && d.trigger && t.contains(d.trigger))
      try {
        d.destroy();
      } catch (i) {
        console.error("[ashlar-router] Error destroying open popover:", i);
      }
  }
}
function ue(t, e = {}) {
  if (typeof t != "string" || !Bt(t, "href")) {
    W("[ashlar-router] Refusing unsafe navigation URL:", t);
    return;
  }
  const n = typeof window < "u" && window.location ? window.location.origin : "", a = ha(t, n);
  if (!a.ok) {
    const p = a.reason === "cross-origin" ? "cross-origin" : a.reason === "non-http" ? "non-HTTP" : "unsafe";
    W(`[ashlar-router] Refusing ${p} navigation URL:`, t);
    return;
  }
  const { path: o, query: d, base: i } = zn(a.relativeUrl), s = ua(a.relativeUrl, i), l = /* @__PURE__ */ new Map();
  for (const [p, _] of _t)
    l.set(p, Aa(o, _.sorted));
  const r = l.get("__primary__") || null, c = Sn("__primary__", { warn: !!r }), h = _t.has("__primary__"), m = [];
  for (const [p, _] of l) {
    const A = p === "__primary__" ? c : Sn(p, { warn: !1 }), k = !A && !!(r && r.route && r.route.templateNode && r.route.templateNode.content && r.route.templateNode.content.querySelector("#" + CSS.escape(p)));
    !A && !k && _ && W(`[ashlar-router] Explicit target element #${p} not found in DOM`), m.push({
      regionKey: p,
      match: _,
      targetEl: A,
      isPending: k,
      hasKeep: !!A && A.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!A && A.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!A && A.children.length > 0,
      mountedTemplate: A && tn.get(A) || null
    });
  }
  const u = Fi(m, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: h,
    primaryMatch: r
  });
  if (u.notFound) {
    cr(document.body, "ashlar-router:not-found", { path: o });
    return;
  }
  if ($(c || document.body, "ashlar-router:before-navigate", {
    from: Fe,
    to: s,
    path: o,
    params: r ? r.params : {},
    query: d
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", s) : e.historyAction === "replace" && window.history.replaceState(null, "", s);
  const b = function() {
    for (const p of u.clears)
      dr(p.targetEl), p.targetEl.replaceChildren(), tn.delete(p.targetEl);
    for (const p of u.swaps) {
      if ((p.isPending || !p.targetEl || !document.contains(p.targetEl)) && (p.targetEl = p.regionKey === "__primary__" ? c : document.getElementById(p.regionKey)), !p.targetEl) {
        W(`[ashlar-router] Target element #${p.regionKey} could not be resolved`);
        continue;
      }
      if (p.skipMount || (dr(p.targetEl), p.targetEl.replaceChildren(p.match.route.templateNode.content.cloneNode(!0))), tn.set(p.targetEl, p.match.route.templateNode), u.owner && p.regionKey === u.owner.regionKey) {
        if (p.match.route.title) {
          let _ = p.match.route.title;
          if (p.match.params)
            for (const [A, k] of Object.entries(p.match.params))
              _ = _.replace(new RegExp("\\{\\{\\s*" + A + "\\s*\\}\\}", "g"), k);
          document.title = _;
        }
        if (!e.isHydration) {
          p.targetEl.hasAttribute("tabindex") || p.targetEl.setAttribute("tabindex", "-1");
          const _ = p.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          _ ? (_.setAttribute("tabindex", "-1"), _.focus()) : p.targetEl.focus(), p.regionKey === "__primary__" && p.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      cr(p.targetEl, "ashlar-router:navigated", {
        path: o,
        fullPath: s,
        base: i,
        params: p.match.params,
        query: d,
        route: p.match.route,
        target: p.targetEl,
        region: p.regionKey,
        isHydration: !!e.isHydration
      });
    }
    Fe = o, ga = s, _a = i, ba = d, wa = r ? r.route : null, ya = r ? r.params : {}, ma = new Map(
      Array.from(l.entries()).map(([p, _]) => [p, _ ? { route: _.route, params: _.params } : null])
    );
  }, g = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !g ? document.startViewTransition(b) : b();
}
function Ui(t) {
  const e = t.target.closest("a");
  if (!e || !qr(t, e)) return;
  const n = e.getAttribute("href"), a = typeof window < "u" && window.location ? window.location.origin : "", o = ha(n, a);
  if (!o.ok) return;
  const { path: d } = zn(o.relativeUrl);
  for (const i of _t.values())
    if (Aa(d, i.sorted)) {
      t.preventDefault(), ue(o.relativeUrl, { historyAction: "push" });
      return;
    }
}
function Hi(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let o = 0; o < n.length; o++) {
    const d = n[o];
    if (t[d] !== e[d]) return !1;
  }
  return !0;
}
function Ki() {
  const t = window.location.pathname + window.location.search, e = fa.current();
  if (e && e.path != null) {
    const n = zn(t);
    if (e.path === n.path && Hi(e.query, n.query))
      return;
  }
  ue(t, { historyAction: "skip" });
}
function Ea() {
  lr || (lr = !0, yt(function() {
    document.addEventListener("click", Ui), window.addEventListener("popstate", Ki), En = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    ue(t, { historyAction: "replace", isHydration: !0 }), En = !1;
  }, "ashlar-router"));
}
function Sa(t) {
  const e = t.getAttribute(Kn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    W(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const a = n || "__primary__";
  _t.has(a) || _t.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const o = _t.get(a);
  if (o.routes.has(e)) {
    W(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const d = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), s = {
    pattern: e,
    segments: i,
    target: n,
    title: d,
    templateNode: t
  }, l = Sn(a);
  l && l.contains(t) && W(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), o.routes.set(e, s), o.sorted = Array.from(o.routes.values()).sort(va);
}
function Ta(t) {
  const e = t.getAttribute(Kn);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", o = _t.get(a);
  o && (o.routes.delete(e), o.sorted = Array.from(o.routes.values()).sort(va), o.routes.size === 0 && _t.delete(a));
}
function ka(t) {
  return this.dom = t, Sa(t), this;
}
ka.prototype.destroy = function() {
  Ta(this.dom), delete this.dom[pa];
};
j(Kn, pa, ka, "ashlar-router", {
  attributes: Bi,
  onInit: function() {
    _t.size > 0 && Ea();
  }
});
(function() {
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", a = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: c,
      description: "Control state of the modal dialog"
    },
    "data-ashlar-modal-for": {
      type: "string",
      description: "Target modal ID to open on trigger click"
    },
    "data-ashlar-modal-mode": {
      type: "enum",
      values: ["new", "edit"],
      fallback: "new",
      description: "Operational mode of the modal (new vs edit)"
    },
    "data-ashlar-modal-close": {
      type: "trigger",
      description: "Click dismiss trigger inside the modal"
    }
  }, d = /* @__PURE__ */ new Set();
  let i = null;
  function s() {
    i || (i = function(h) {
      if (Ft(h)) return;
      const m = h.target.closest("[" + n + "]");
      if (!m || Rn(m)) return;
      const u = m.getAttribute(n);
      if (!u) return;
      const f = document.getElementById(u);
      !f || !f[e] || (h.preventDefault(), m.hasAttribute("data-ashlar-modal-mode") ? f.setAttribute("data-ashlar-modal-mode", m.getAttribute("data-ashlar-modal-mode")) : f.hasAttribute("data-ashlar-modal-mode") && f.setAttribute("data-ashlar-modal-mode", "new"), f.setAttribute(t, "open"));
    }, document.addEventListener("click", i));
  }
  function l() {
    d.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function r(h) {
    this.dom = h, this.isOpen = h.getAttribute(t) === "open";
    const m = this;
    return this._onRequestOpen = function() {
      m.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      m.dom.setAttribute(t, "close");
    }, this._onCancel = function(u) {
      u.preventDefault(), m.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !m.isOpen || m.dom.getAttribute(t) !== "open" || m.dom.open || (m._isNativeClosing = !0, m.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(u) {
      const f = u.target.closest("[" + a + "]");
      f && m.dom.contains(f) && (u.preventDefault(), m.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), d.add(this), s(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), q(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  r.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, r.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, r.prototype.toggle = function() {
    const h = this.dom.getAttribute(t);
    this.dom.setAttribute(t, h === "open" ? "close" : "open");
  }, r.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), d.delete(this), l(), this.isOpen) {
        const h = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(u) {
            return u !== h;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function c(h) {
    const m = h[e];
    if (!m) return;
    const u = !!m._isNativeClosing;
    m._isNativeClosing = !1;
    const b = h.getAttribute(t) === "open";
    if (b === m.isOpen) {
      b && h.isConnected && !h.open && typeof h.showModal == "function" && h.showModal();
      return;
    }
    if (b) {
      if ($(h, "ashlar-modal:before-open", { modalId: h.id, target: h }).defaultPrevented) {
        h.setAttribute(t, "close");
        return;
      }
      m.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof h.showModal == "function" && h.showModal();
      const p = h.querySelector("[autofocus]");
      if (p && gt(p))
        p.focus();
      else {
        const _ = h.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), A = Array.prototype.find.call(_, gt);
        if (A) A.focus();
        else {
          const k = h.querySelectorAll("a[href], button:not([disabled])"), I = Array.prototype.find.call(k, gt);
          I && I.focus();
        }
      }
      q(h, "ashlar-modal:open", { modalId: h.id, target: h });
    } else {
      if (!u && $(h, "ashlar-modal:before-close", { modalId: h.id, target: h }).defaultPrevented) {
        h.setAttribute(t, "open");
        return;
      }
      m.isOpen = !1, h.hasAttribute("data-ashlar-modal-mode") && h.setAttribute("data-ashlar-modal-mode", "new"), typeof h.close == "function" && h.open && h.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), q(h, "ashlar-modal:close", { modalId: h.id, target: h });
    }
  }
  j(t, e, r, "ashlar-modal", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-ui-coordinator", e = "ashlarUiCoordinator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-ui-coordinator": {
      type: "marker",
      description: "Mounts UI coordinator mediating global hash-routing, modals, and toasts"
    }
  };
  document.addEventListener("click", function(r) {
    if (r.ctrlKey || r.metaKey || r.button === 1) return;
    const c = r.target.closest('a[href^="#"]');
    if (!c) return;
    const h = c.getAttribute("href"), m = Ot(h);
    for (const u in m) {
      const f = document.getElementById(u);
      if (f && f.ashlarModal) {
        if (!Un(r)) return;
        ft(u, m[u]), f.ashlarModal.isOpen || q(f, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && q(r, "ashlar-modal:request-open", {});
  }
  function o(r) {
    if (!r || !r.id || !location.hash) return;
    const c = Ot(location.hash);
    r.id in c && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in Ot(location.hash) && a(r);
    }));
  }
  function d() {
    const r = location.hash;
    if (!r) return;
    const c = Ot(r);
    for (const h in c) {
      const m = document.getElementById(h);
      m && o(m);
    }
  }
  function i(r) {
    const c = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let m = 0; m < c.length; m++) {
      const u = c[m];
      r && r.contains(u) || u.querySelector('[data-ashlar-toggle="open"]') && u.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const h = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let m = 0; m < h.length; m++) {
      const u = h[m];
      r && r.contains(u) || u.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function s() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let c = 0; c < r.length; c++) {
      const h = r[c], m = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(h.id) : h.id;
      (h.classList.contains("app-sidebar") || h.parentElement && h.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + m + '"][data-ashlar-toggle-action="close"]')) && h.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", d), document.addEventListener("ashlar-router:navigated", function(r) {
    d(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && s());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), fe({
    query: "[data-ashlar-modal]",
    onInit: o
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const c = r.target;
    c && c.id && st(c.id) !== null && ft(c.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const h = (r.detail || {}).data;
    if (h && h.message) {
      const u = h.message;
      q(window, "ashlar-toast:enqueue", {
        type: u.type || "success",
        title: u.title || "",
        message: typeof u == "string" ? u : u.body || ""
      });
    }
    const m = r.target.closest("[data-ashlar-modal]");
    m && m.ashlarModal && (m.id && st(m.id) !== null && ft(m.id, null), q(m, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const h = (r.detail || {}).data;
    if (h && h.message) {
      const m = h.message;
      q(window, "ashlar-toast:enqueue", {
        type: m.type || "error",
        title: m.title || "",
        message: typeof m == "string" ? m : m.body || ""
      });
    }
  }), document.addEventListener("ashlar-upload:error", function(r) {
    const c = r.detail || {};
    c.message && q(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: c.message
    });
  });
  function l(r) {
    return this.dom = r, this;
  }
  l.prototype.destroy = function() {
    delete this.dom[e];
  }, j(t, e, l, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: d
  });
})();
function zi(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, a = 0;
  for (let o = 0; o < t.length && n > 0; o++)
    a = o + 1, /[0-9]/.test(t[o]) && n--;
  return n > 0 && (a = t.length), a;
}
(function() {
  const t = "data-ashlar-number", e = "ashlarNumber";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(c) {
    const h = c[e];
    h && (h.isTextElement ? h._initTextElement() : isNaN(h.value) || h._displayFormatted(h.value));
  }
  const a = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), d = /* @__PURE__ */ new Set();
  let i = !1;
  function s() {
    Xt(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      d.forEach(function(c) {
        c.isTextElement ? c._formatTextContent() : isNaN(c.value) || c._displayFormatted(c.value);
      });
    }));
  }
  function l(c) {
    if (c[e]) return c[e];
    c[e] = this, this.dom = c;
    const h = this;
    if (d.add(this), s(), c.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(f) {
        f.target === c && (h._animating = !0);
      }, this._onCountDone = function(f) {
        f.target === c && (h._animating = !1, h._formatTextContent());
      }, c.addEventListener("ashlar-count:start", this._onCountStart), c.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const m = document.createElement("input");
    m.type = "hidden", m.name = c.name, c.removeAttribute("name"), c.hasAttribute("data-ashlar-fill-as") && m.setAttribute("data-ashlar-fill-as", c.getAttribute("data-ashlar-fill-as")), c.type = "text", c.setAttribute("inputmode", "decimal"), c.insertAdjacentElement("afterend", m), this._hidden = m, this._formReset = he(c, function() {
      const f = c.defaultValue;
      if (f !== "") {
        const b = parseFloat(f);
        if (!isNaN(b)) {
          const g = c.getAttribute("data-ashlar-number-decimals");
          h._setHiddenRaw(b), h._setDisplayRaw(at(b, tt(c), { maxDecimals: g })), c.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
      }
      h._setHiddenRaw(""), h._setDisplayRaw(""), c.dispatchEvent(new Event("input", { bubbles: !0 }));
    }), oe(m, o, {
      set: function(f, b) {
        if (h._formReset.cancel(), b(f), f !== "" && !isNaN(parseFloat(f))) {
          const g = h.dom.getAttribute("data-ashlar-number-decimals");
          h._setDisplayRaw(at(parseFloat(f), tt(h.dom), { maxDecimals: g }));
        } else
          h._setDisplayRaw("");
        h.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), oe(c, o, {
      get: function() {
        return o.get.call(c);
      },
      set: function(f) {
        if (h._formReset.cancel(), f === "") {
          h._setDisplayRaw(""), h._setHiddenRaw(""), c.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const b = typeof f == "number" ? f : parseFloat(String(f));
        if (isNaN(b))
          h._setDisplayRaw(String(f)), h._setHiddenRaw("");
        else {
          h._setHiddenRaw(b);
          const g = c.getAttribute("data-ashlar-number-decimals");
          h._setDisplayRaw(at(b, tt(c), { maxDecimals: g }));
        }
        c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      h._handleInput();
    }, c.addEventListener("input", this._onInput), this._onKeyDown = function(f) {
      if (f.key !== "Backspace") return;
      const b = c.selectionStart, g = c.selectionEnd;
      if (b !== g || b === 0) return;
      const p = de(tt(c)), _ = o.get.call(c), A = _[b - 1];
      if (A === p.groupSep || /\s/.test(A)) {
        f.preventDefault();
        const k = b - 2 >= 0 ? b - 2 : 0, I = _.slice(0, k) + _.slice(b);
        o.set.call(c, I), c.setSelectionRange(k, k), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, c.addEventListener("keydown", this._onKeyDown), this._onPaste = function(f) {
      f.preventDefault();
      const b = (f.clipboardData || window.clipboardData).getData("text"), g = Ci(b, tt(c));
      h.value = isNaN(g) ? NaN : g;
    }, c.addEventListener("paste", this._onPaste);
    const u = c.value;
    if (u !== "") {
      const f = parseFloat(u);
      if (!isNaN(f)) {
        const b = c.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(f), this._setDisplayRaw(at(f, tt(c), { maxDecimals: b })), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return this;
  }
  l.prototype._initTextElement = function() {
    const c = this.dom;
    let h = c.getAttribute("data-ashlar-value"), m = c.getAttribute("data-ashlar-number");
    const u = m !== null && m !== "" && m !== "true", f = this._autoValue && h !== null && h === this._mirrorValue;
    f && (u || c.textContent !== this._formattedText) && (h = null);
    let b = null;
    const g = c.tagName === "DATA" ? c.getAttribute("value") : null;
    h !== null && h !== "" ? b = h : g !== null && g !== "" ? b = g : u ? b = m : b = c.textContent.trim();
    const p = parseFloat(b);
    if (isNaN(p))
      this._rawValue = null;
    else {
      if (this._rawValue = p, !c.hasAttribute("data-ashlar-value") || f) {
        const _ = String(p);
        this._autoValue = !0, this._mirrorValue = _, c.getAttribute("data-ashlar-value") !== _ && c.setAttribute("data-ashlar-value", _);
      }
      this._formatTextContent();
    }
  }, l.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const c = this.dom.getAttribute("data-ashlar-number-decimals"), h = at(this._rawValue, tt(this.dom), { maxDecimals: c });
      this._formattedText = h, this.dom.textContent !== h && (this.dom.textContent = h);
    }
  }, l.prototype._handleInput = function() {
    const c = this.dom, h = o.get.call(c);
    if (h === "") {
      this._setHiddenRaw(""), q(c, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (h === "-") {
      this._setHiddenRaw(""), q(c, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const m = c.selectionStart;
    let u = 0;
    for (let L = 0; L < m; L++)
      /[0-9]/.test(h[L]) && u++;
    const f = tt(c), b = de(f);
    let g = h, p = Hn(h, b.groupSep, b.decimalSep), _ = parseFloat(p);
    if (isNaN(_)) {
      this._setHiddenRaw(""), q(c, "ashlar-number:input", { value: NaN, formatted: h });
      return;
    }
    const A = c.getAttribute("data-ashlar-number-decimals"), k = p.indexOf(".");
    if (A !== null && k !== -1) {
      const L = parseInt(A, 10), v = p.slice(k + 1);
      if (L === 0)
        p = p.slice(0, k), g = g.split(b.decimalSep)[0], _ = parseFloat(p), this._setDisplayRaw(g);
      else if (v.length > L) {
        p = p.slice(0, k + 1 + L);
        const E = g.split(b.decimalSep);
        g = E[0] + b.decimalSep + E[1].slice(0, L), _ = parseFloat(p), this._setDisplayRaw(g);
      }
    }
    const I = c.getAttribute("data-ashlar-number-max");
    if (I !== null && _ > parseFloat(I)) {
      const L = parseFloat(I), v = at(L, f, { maxDecimals: A });
      this._setDisplayRaw(v), this._setHiddenRaw(L), c.setSelectionRange(v.length, v.length), q(c, "ashlar-number:input", { value: L, formatted: v });
      return;
    }
    if (g.endsWith(b.decimalSep) || b.decimalSep !== "." && g.endsWith(".")) {
      this._setHiddenRaw(_), q(c, "ashlar-number:input", { value: _, formatted: g });
      return;
    }
    const y = p.indexOf(".");
    if (y !== -1 && p.slice(y + 1).endsWith("0")) {
      this._setHiddenRaw(_), q(c, "ashlar-number:input", { value: _, formatted: g });
      return;
    }
    let w;
    if (A !== null)
      w = at(_, f, { maxDecimals: A });
    else {
      const L = y !== -1 ? p.slice(y + 1).length : 0;
      w = at(_, f, { userDecimals: L });
    }
    this._setDisplayRaw(w);
    const T = zi(w, u);
    c.setSelectionRange(T, T), this._setHiddenRaw(_), q(c, "ashlar-number:input", { value: _, formatted: w });
  }, l.prototype._setHiddenRaw = function(c) {
    this._hidden && o.set.call(this._hidden, String(c));
  }, l.prototype._setDisplayRaw = function(c) {
    this.isTextElement ? this.dom.textContent = String(c) : o.set.call(this.dom, String(c));
  }, l.prototype._displayFormatted = function(c) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const h = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(at(c, tt(this.dom), { maxDecimals: h }));
    }
  }, Object.defineProperty(l.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const c = o.get.call(this._hidden);
      return c === "" ? NaN : parseFloat(c);
    },
    set: function(c) {
      const h = typeof c == "number" ? c : parseFloat(c);
      if (this.isTextElement) {
        isNaN(h) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = h, this.dom.setAttribute("data-ashlar-value", String(h)), this._formatTextContent());
        return;
      }
      if (this._formReset.cancel(), isNaN(h)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(h);
      const m = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(at(h, tt(this.dom), { maxDecimals: m })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(l.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : o.get.call(this.dom);
    }
  }), l.prototype.destroy = function() {
    if (this.dom[e] === this) {
      if (d.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement)
        this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone);
      else {
        this._formReset.dispose(), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste);
        const c = this._hidden ? o.get.call(this._hidden) : "";
        this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove(), this._hidden = null), delete this.dom.value, this.dom.type = "number", this.dom.removeAttribute("inputmode"), this.dom.value = c;
      }
      delete this.dom[e];
    }
  };
  function r(c) {
    const h = c[e];
    !h || !h.isTextElement || h._animating || c.textContent !== h._formattedText && (h._autoValue && c.removeAttribute("data-ashlar-value"), h._initTextElement());
  }
  j(t, e, l, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const Tn = /^(short|medium|long)(\s+datetime)?$/, Wi = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function ji(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(Tn) ? Wi[t.trim()] : null;
}
function Zt(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (e.length < 6) return null;
  let n, a;
  if (e.indexOf(".") !== -1)
    n = ".", a = e.split(".");
  else if (e.indexOf("/") !== -1)
    n = "/", a = e.split("/");
  else if (e.indexOf("-") !== -1)
    n = "-", a = e.split("-");
  else
    return null;
  if (a.length !== 3) return null;
  const o = [];
  for (let r = 0; r < 3; r++) {
    const c = parseInt(a[r], 10);
    if (isNaN(c)) return null;
    o.push(c);
  }
  let d, i, s;
  n === "." ? (d = o[0], i = o[1], s = o[2]) : n === "/" ? (i = o[0], d = o[1], s = o[2]) : a[0].length === 4 ? (s = o[0], i = o[1], d = o[2]) : (d = o[0], i = o[1], s = o[2]), s < 100 && (s += s < 50 ? 2e3 : 1900);
  const l = new Date(s, i - 1, d);
  return l.getFullYear() !== s || l.getMonth() !== i - 1 || l.getDate() !== d ? null : l;
}
function en(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const o = t.getDate(), d = t.getMonth(), i = t.getFullYear(), s = t.getHours(), l = t.getMinutes();
  let r, c;
  const h = (n || "").toLowerCase().split("-")[0];
  let m = !1;
  try {
    const b = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    m = !!(a && b !== h);
  } catch {
    m = !!a;
  }
  if (m && a && a.monthsLong)
    r = a.monthsLong[d];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(d + 1);
    }
  if (m && a && a.monthsShort)
    c = a.monthsShort[d];
  else
    try {
      c = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      c = String(d + 1);
    }
  const u = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: c,
    MM: String(d + 1).padStart(2, "0"),
    M: String(d + 1),
    dd: String(o).padStart(2, "0"),
    d: String(o),
    HH: String(s).padStart(2, "0"),
    mm: String(l).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(f) {
    return u[f] !== void 0 ? u[f] : f;
  });
}
function we(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const o = ji(e);
  if (o)
    try {
      const d = new Intl.DateTimeFormat(n, o), i = (n || "").toLowerCase().split("-")[0], s = d.resolvedOptions().locale.toLowerCase().split("-")[0];
      return a && s !== i ? en(t, "dd.MM.yyyy", n, a) : d.format(t);
    } catch {
      return en(t, "dd.MM.yyyy", n, a);
    }
  return en(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(u) {
    const f = u[e];
    if (f) {
      if (f.isTextElement)
        f._initTextElement();
      else if (f.value) {
        const b = rt(f.value);
        b && f._displayFormatted(b);
      }
    }
  }
  const a = {
    "data-ashlar-date": { type: "enum", values: ["short", "medium", "long", "full", "iso"], fallback: "medium", effect: n, description: "Date display style preset or activator" },
    "data-ashlar-date-format": { type: "string", effect: n, description: "Custom Intl.DateTimeFormat pattern or options" },
    "data-ashlar-date-locale": { type: "string", effect: n, description: "BCP 47 language tag override for date formatting" },
    "data-ashlar-value": { type: "string", effect: n, description: "Raw ISO date string or timestamp for non-time elements (td, span)" },
    "data-ashlar-date-dict": { type: "marker", description: "Container for date translation dictionary" },
    "data-ashlar-date-dict-key": { type: "string", description: "Dictionary key for relative time or custom date formatting" },
    "data-ashlar-date-field": { type: "string", description: "Field name mapping for date record binding" },
    "data-ashlar-date-label": { type: "string", description: "Accessible label text for the date input" }
  }, o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(u, f, b) {
    q(u.dom, "ashlar-date:change", {
      value: f,
      formatted: u.dom.value,
      date: b
    }), u.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function i(u, f, b, g) {
    u._formReset.cancel(), u._setHiddenRaw(f), o.set.call(u._picker, f), u._lastISO = f, g !== void 0 ? (u._isFormatting = !0, u.dom.value = g, u._isFormatting = !1) : b && u._displayFormatted(b), d(u, f, b);
  }
  function s(u) {
    u._formReset.cancel(), u._setHiddenRaw(""), o.set.call(u._picker, ""), u._isFormatting = !0, u.dom.value = "", u._isFormatting = !1, u._lastISO = "", d(u, "", null);
  }
  const l = /* @__PURE__ */ new Set();
  let r = !1;
  function c() {
    Xt(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      l.forEach(function(u) {
        if (u.isTextElement)
          u._formatTextContent();
        else if (u.value) {
          const f = rt(u.value);
          f && u._displayFormatted(f);
        }
      });
    }));
  }
  function h(u) {
    if (u[e]) return u[e];
    u[e] = this, this.dom = u, this._destroyed = !1;
    const f = this;
    if (l.add(this), c(), u.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const b = u.value, g = u.name, p = u.parentNode;
    if (p) {
      const y = p.querySelectorAll("[data-ashlar-date-dict]");
      for (let w = 0; w < y.length; w++) {
        const T = y[w].getAttribute("data-ashlar-date-dict");
        if (T) {
          const L = Mn(y[w], "data-ashlar-date-dict-key");
          L["months-long"] && (L.monthsLong = L["months-long"].split(",").map((v) => v.trim())), L["months-short"] && (L.monthsShort = L["months-short"].split(",").map((v) => v.trim())), Pr(T, L);
        }
      }
    }
    const _ = document.createElement("span");
    _.setAttribute("data-ashlar-date-field", ""), u.parentNode.insertBefore(_, u), _.appendChild(u), this._wrapper = _;
    const A = document.createElement("input");
    A.type = "hidden", A.name = g, u.removeAttribute("name"), u.hasAttribute("data-ashlar-fill-as") && A.setAttribute("data-ashlar-fill-as", u.getAttribute("data-ashlar-fill-as")), u.insertAdjacentElement("afterend", A), this._hidden = A;
    const k = document.createElement("input");
    k.type = "date", k.tabIndex = -1, k.setAttribute("tabindex", "-1"), k.setAttribute("aria-hidden", "true"), k.setAttribute("aria-label", u.getAttribute("data-ashlar-date-label") || "Date picker"), k.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", A.insertAdjacentElement("afterend", k), this._picker = k, u.type = "text";
    const I = document.createElement("button");
    if (I.type = "button", I.setAttribute("aria-label", u.getAttribute("data-ashlar-date-label") || "Open date picker"), I.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', k.insertAdjacentElement("afterend", I), this._btn = I, this._lastISO = "", this._formReset = he(u, function() {
      const y = f.dom.value;
      if (y) {
        const w = rt(y) || Zt(y);
        if (w) {
          const T = zt(w);
          i(f, T, w);
          return;
        }
      }
      s(f);
    }), oe(A, o, {
      set: function(y, w) {
        if (w(y), y && y !== "") {
          const T = rt(y);
          T && i(f, y, T);
        } else y === "" && s(f);
      }
    }), oe(u, o, {
      get: function() {
        return o.get.call(u);
      },
      set: function(y, w) {
        if (f._isFormatting) {
          w(y);
          return;
        }
        if (!y || y === "") {
          w(""), s(f);
          return;
        }
        const T = rt(y) || Zt(y);
        if (T) {
          const L = zt(T), v = u.getAttribute(t) || "", E = tt(u), C = Dt(E), S = we(T, v, E, C);
          w(S), i(f, L, T, S);
        } else
          w(String(y)), s(f);
      }
    }), this._onPickerChange = function() {
      const y = k.value;
      if (y) {
        const w = rt(y);
        w && i(f, y, w);
      } else
        s(f);
    }, k.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const y = f.dom.value.trim();
      if (y === "") {
        f._lastISO !== "" && s(f);
        return;
      }
      if (f._lastISO) {
        const T = rt(f._lastISO);
        if (T) {
          const L = f.dom.getAttribute(t) || "", v = tt(f.dom), E = Dt(v);
          if (y === we(T, L, v, E)) return;
        }
      }
      const w = Zt(y);
      if (w) {
        const T = zt(w);
        i(f, T, w);
      } else if (f._lastISO) {
        const T = rt(f._lastISO);
        T && f._displayFormatted(T);
      } else
        f.dom.value = "";
    }, u.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      f._openPicker();
    }, I.addEventListener("click", this._onBtnClick), b && b !== "") {
      const y = rt(b);
      y && i(f, b, y);
    }
    return this;
  }
  h.prototype._initTextElement = function() {
    const u = this.dom;
    let f = u.getAttribute("data-ashlar-value");
    const b = u.getAttribute("data-ashlar-date"), g = u.getAttribute("datetime");
    let p = null;
    g !== null && g !== "" ? p = g : b !== null && b !== "" && b !== "true" && !Tn.test(b) && (p = b);
    const _ = this._autoValue && f !== null && f === this._mirrorValue;
    _ && (p !== null || u.textContent !== this._formattedText) && (f = null);
    let A = null;
    u.tagName === "TIME" && g !== null && g !== "" ? A = g : f !== null && f !== "" ? A = f : p !== null ? A = p : A = u.textContent.trim();
    const k = rt(A) || Zt(A);
    if (k && !isNaN(k.getTime())) {
      const I = zt(k);
      this._rawValue = I, u.tagName !== "TIME" && (!u.hasAttribute("data-ashlar-value") || _) && (this._autoValue = !0, this._mirrorValue = I, u.getAttribute("data-ashlar-value") !== I && u.setAttribute("data-ashlar-value", I)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, h.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const u = rt(this._rawValue);
      if (u) {
        let b = this.dom.getAttribute("data-ashlar-date-format");
        if (!b) {
          const A = this.dom.getAttribute("data-ashlar-date");
          A && Tn.test(A) && (b = A);
        }
        const g = tt(this.dom), p = Dt(g), _ = we(u, b || "medium", g, p);
        this._formattedText = _, this.dom.textContent !== _ && (this.dom.textContent = _);
      }
    }
  }, h.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, h.prototype._setHiddenRaw = function(u) {
    o.set.call(this._hidden, u);
  }, h.prototype._displayFormatted = function(u) {
    const f = this.dom.getAttribute(t) || "", b = tt(this.dom), g = Dt(b);
    this._isFormatting = !0, this.dom.value = we(u, f, b, g), this._isFormatting = !1;
  }, Object.defineProperty(h.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : o.get.call(this._hidden);
    },
    set: function(u) {
      if (this.isTextElement) {
        if (!u || u === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const b = rt(u) || Zt(u);
        if (!b) return;
        const g = zt(b);
        this._rawValue = g, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", g) : this.dom.setAttribute("data-ashlar-value", g), this._formatTextContent();
        return;
      }
      if (!u || u === "") {
        s(this);
        return;
      }
      const f = rt(u);
      f && i(this, u, f);
    }
  }), Object.defineProperty(h.prototype, "date", {
    get: function() {
      const u = this.value;
      return u ? rt(u) : null;
    },
    set: function(u) {
      if (!u || !(u instanceof Date) || isNaN(u.getTime())) {
        this.value = "";
        return;
      }
      this.value = zt(u);
    }
  }), Object.defineProperty(h.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), h.prototype.destroy = function() {
    if (this.dom[e] !== this || this._destroyed) return;
    if (this._destroyed = !0, l.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._formReset.dispose(), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const u = this.value, f = this._hidden.name;
    if (this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper) {
      const b = this._wrapper, g = this.dom;
      this._wrapper = null, Bn(function() {
        b.contains(g) && b.parentNode && b.parentNode.insertBefore(g, b), b.remove();
      });
    }
    delete this.dom.value, this.dom.name = f, this.dom.type = "date", u && (this.dom.value = u), delete this.dom[e];
  };
  function m(u) {
    const f = u[e];
    !f || !f.isTextElement || u.textContent !== f._formattedText && (f._autoValue && u.removeAttribute("data-ashlar-value"), f._initTextElement());
  }
  j(t, e, h, "ashlar-date", {
    attributes: a,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: m
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: i, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: Rt, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = Z(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const s = history.pushState;
    history.pushState = function() {
      s.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    };
    const l = history.replaceState;
    history.replaceState = function() {
      l.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    }, history._ashlarNavPatched = !0;
  }
  function o(s) {
    return this.dom = s, J(this, s, a), this.activeClass = s.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  o.prototype.update = function() {
    if (!this.activeClass || $(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const l = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, c = d(r), h = [];
    for (const m of l) {
      const u = m.getAttribute("href");
      if (!u || u === "#" || u.startsWith("#") || u.startsWith("javascript:") || u.startsWith("mailto:") || u.startsWith("tel:")) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      if (m.hostname && m.hostname !== window.location.hostname) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      const f = d(u), b = f === c, g = !this.exact && f !== "/" && c.startsWith(f + "/");
      b || g ? (m.classList.add(this.activeClass), m.setAttribute("aria-current", "page"), h.push(m)) : (m.classList.remove(this.activeClass), m.removeAttribute("aria-current"));
    }
    q(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: h });
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const s = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    s !== -1 && history._ashlarNavCallbacks.splice(s, 1), delete this.dom[e];
  };
  function d(s) {
    try {
      return new URL(s, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return s.replace(/\/$/, "") || "/";
    }
  }
  function i(s, l) {
    const r = s[e];
    if (r) {
      if (l === t) {
        if (!s.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const c = r.activeClass, h = s.getAttribute(t) || "active";
        if (c !== h) {
          const m = s.querySelectorAll("a");
          for (const u of m)
            c && u.classList.remove(c);
          r.activeClass = h;
        }
      }
      r.update();
    }
  }
  j(t, e, o, "ashlar-nav", {
    attributes: n,
    onSubtreeChange: function(s) {
      s[e] && s[e].update();
    }
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._persistBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._persistBound = !0);
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(i, s) {
    const l = i.getAttribute("data-ashlar-persist"), r = l !== null && l !== "" ? l : i.id;
    return r ? i.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + s : "ashlar:" + r + ":" + s : (W('[ashlar-persist] Element requires id or data-ashlar-persist="key"', i), null);
  }
  let n = null;
  function a() {
    if (n !== null) return n;
    try {
      if (typeof localStorage > "u") return n = !1;
      const i = "__ashlar_persist_test__";
      return localStorage.setItem(i, i), localStorage.removeItem(i), n = !0;
    } catch {
      return n = !1;
    }
  }
  const o = /* @__PURE__ */ new Set();
  function d(i, s) {
    const l = window.Ashlar && window.Ashlar._attrRegistry, r = l && l.persist || [];
    let c = null;
    for (let f = 0; f < r.length; f++)
      if (r[f].selector === s) {
        c = r[f];
        break;
      }
    if (!c) return;
    const h = c.persist;
    if (o.has(h.attr) || (o.add(h.attr), Ut([h.attr], function(f, b) {
      if (!f.hasAttribute("data-ashlar-persist") || h.hashActive && h.hashActive(f)) return;
      const g = e(f, b);
      if (!g || !a()) return;
      const p = f.getAttribute(b);
      try {
        p === null ? localStorage.removeItem(g) : localStorage.setItem(g, p);
      } catch {
      }
    })), h.hashActive && h.hashActive(i)) return;
    const m = e(i, h.attr);
    if (!m || !a()) return;
    const u = localStorage.getItem(m);
    u !== null && i.setAttribute(h.attr, u);
  }
  Za(d);
})();
function ur(t, e, n, a) {
  const o = (t || "").toLowerCase().trim();
  if (o) return o;
  if ((e || "").toUpperCase() !== "A") return "";
  const d = n || "";
  if (!d.startsWith("#")) return "";
  const i = d.slice(1);
  if (!i) return "";
  const s = i.split("&"), l = (a || "").toLowerCase().trim();
  if (l)
    for (const h of s) {
      const m = h.indexOf(":");
      if (m > 0 && h.slice(0, m).toLowerCase().trim() === l)
        return h.slice(m + 1).toLowerCase().trim();
    }
  const r = s[s.length - 1] || "", c = r.indexOf(":");
  return (c > 0 ? r.slice(c + 1) : r).toLowerCase().trim();
}
function hr(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (d) => (d.tagName || "").toUpperCase() === "A" && (d.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, o = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !o ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!o,
    warning: null
  };
}
function fr(t, e, n) {
  const a = (t || "").toLowerCase().trim();
  return a && Array.isArray(e) && e.includes(a) ? a : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ashlar-tabs", e = "ashlarTabs";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(l) {
    const r = l.getAttribute("data-ashlar-tabs-active");
    l[e] && l[e]._applyActive(r);
  }
  function a(l, r) {
    return (l.getAttribute(r) || l.id || "").toLowerCase().trim();
  }
  const o = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: Rt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, d = Z(o);
  function i(l) {
    return this.dom = l, J(this, l, d), this.activeKey = null, s.call(this), this;
  }
  function s() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const l = this.tabs.map((h) => ({
      tagName: h.tagName,
      href: h.getAttribute("href")
    })), r = hr(l, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? W('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && W("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const h of this.tabs) {
      const m = ur(h.getAttribute("data-ashlar-tab"), h.tagName, h.getAttribute("href"), this.nsKey);
      m ? this.mapTabs[m] = h : W('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', h);
    }
    for (const h of this.panels) {
      const m = (h.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      m && (this.mapPanels[m] = h);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const c = this;
    this._clickHandlers = [];
    for (const h of this.tabs) {
      if (h[e + "Trigger"]) continue;
      const m = function(u) {
        const f = h.tagName === "A";
        if (!f && (u.ctrlKey || u.metaKey || u.button === 1)) return;
        const b = ur(h.getAttribute("data-ashlar-tab"), h.tagName, h.getAttribute("href"), c.nsKey);
        b && (f && !Un(u) || (c.hashEnabled ? st(c.nsKey) === b ? c.dom.setAttribute("data-ashlar-tabs-active", b) : ft(c.nsKey, b) : c.dom.setAttribute("data-ashlar-tabs-active", b)));
      };
      h.addEventListener("click", m), h[e + "Trigger"] = m, c._clickHandlers.push({ el: h, handler: m });
    }
    if (this._onRequestSelect = function(h) {
      const m = h.detail && (h.detail.key || h.detail.tab);
      m && c.select(m);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!c.hashEnabled) return;
      const h = st(c.nsKey);
      c.dom.setAttribute("data-ashlar-tabs-active", h !== null ? h : c.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const h = fr(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", h);
    }
  }
  i.prototype.select = function(l) {
    const r = (l + "").toLowerCase().trim();
    r && (this.hashEnabled ? st(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : ft(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(l) {
    var c;
    if (l = fr(l, Object.keys(this.mapPanels), this.defaultKey), l === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && $(this.dom, "ashlar-tabs:before-change", {
      key: l,
      previousKey: r,
      tab: this.mapTabs[l],
      panel: this.mapPanels[l],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && st(this.nsKey) !== r && ft(this.nsKey, r));
      return;
    }
    this.activeKey = l;
    for (const h in this.mapTabs) {
      const m = this.mapTabs[h];
      h === l ? (m.hasAttribute("data-ashlar-active") || m.setAttribute("data-ashlar-active", ""), m.getAttribute("aria-selected") !== "true" && m.setAttribute("aria-selected", "true")) : (m.hasAttribute("data-ashlar-active") && m.removeAttribute("data-ashlar-active"), m.getAttribute("aria-selected") !== "false" && m.setAttribute("aria-selected", "false"));
    }
    for (const h in this.mapPanels) {
      const m = this.mapPanels[h], u = h === l;
      m.hidden !== !u && (m.hidden = !u), m.classList.contains("hidden") !== !u && m.classList.toggle("hidden", !u);
      const f = u ? "false" : "true";
      m.getAttribute("aria-hidden") !== f && m.setAttribute("aria-hidden", f);
    }
    if (this.autoFocus) {
      const h = (c = this.mapPanels[l]) == null ? void 0 : c.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      h && setTimeout(() => h.focus({ preventScroll: !0 }), 0);
    }
    q(this.dom, "ashlar-tabs:change", {
      key: l,
      previousKey: r,
      tab: this.mapTabs[l],
      panel: this.mapPanels[l],
      target: this.dom
    });
  }, i.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ashlar-tabs:request-select", this._onRequestSelect);
      for (const { el: l, handler: r } of this._clickHandlers)
        l.removeEventListener("click", r), delete l[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, j(t, e, i, "ashlar-tabs", {
    attributes: o,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(l) {
        const r = Array.from(l.querySelectorAll("[data-ashlar-tab]")).map(function(h) {
          return { tagName: h.tagName, href: h.getAttribute("href") };
        }), c = (l.getAttribute("data-ashlar-tabs-key") || l.id || "").toLowerCase().trim();
        return hr(r, c).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", a = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-toggle": { effect: m, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, d = /* @__PURE__ */ new Set();
  let i = null;
  function s(u, f) {
    return f === "open" ? "open" : f === "close" || u === "open" ? "close" : "open";
  }
  function l() {
    i || (i = function(u) {
      if (Ft(u)) return;
      const f = u.target.closest("[" + n + "]");
      if (!f || Rn(f)) return;
      const b = f.getAttribute(n);
      if (!b) return;
      const g = document.getElementById(b);
      if (!g || !g[e]) return;
      u.preventDefault();
      const p = f.getAttribute(a) || "toggle", _ = g.getAttribute(t);
      g.setAttribute(t, s(_, p));
    }, document.addEventListener("click", i));
  }
  function r() {
    d.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function c(u, f) {
    if (!u || !u.id) return;
    const b = document.querySelectorAll(
      "[" + n + '="' + u.id + '"]'
    );
    for (let g = 0; g < b.length; g++)
      b[g].setAttribute("aria-expanded", f ? "true" : "false");
  }
  function h(u) {
    this.dom = u;
    const f = this;
    return this._onRequestOpen = function() {
      f.open();
    }, this._onRequestClose = function() {
      f.close();
    }, this._onRequestToggle = function() {
      f.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = u.getAttribute(t) === "open", this.isOpen && u.classList.add("open"), c(u, this.isOpen), d.add(this), l(), this;
  }
  h.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, h.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, h.prototype.toggle = function() {
    const u = this.dom.getAttribute(t);
    this.dom.setAttribute(t, s(u, "toggle"));
  }, h.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), d.delete(this), delete this.dom[e], r());
  };
  function m(u) {
    const f = u[e];
    if (!f) return;
    const g = u.getAttribute(t) === "open";
    if (g !== f.isOpen)
      if (g) {
        if ($(u, "ashlar-toggle:before-open", { target: u }).defaultPrevented) {
          u.setAttribute(t, "close");
          return;
        }
        f.isOpen = !0, u.classList.add("open"), c(u, !0), q(u, "ashlar-toggle:open", { target: u });
      } else {
        if ($(u, "ashlar-toggle:before-close", { target: u }).defaultPrevented) {
          u.setAttribute(t, "open");
          return;
        }
        f.isOpen = !1, u.classList.remove("open"), c(u, !1), q(u, "ashlar-toggle:close", { target: u });
      }
  }
  j(t, e, h, "ashlar-toggle", {
    attributes: o,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-accordion", e = "ashlarAccordion";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function a(o) {
    return this.dom = o, this._onToggleOpen = function(d) {
      if (!d.detail || !d.detail.target || d.detail.target.closest("[data-ashlar-accordion]") !== o) return;
      const i = o.querySelectorAll("[data-ashlar-toggle]");
      for (const s of i)
        s !== d.detail.target && s.closest("[data-ashlar-accordion]") === o && s.getAttribute("data-ashlar-toggle") === "open" && s.setAttribute("data-ashlar-toggle", "close");
      q(o, "ashlar-accordion:change", { target: d.detail.target });
    }, o.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, j(t, e, a, "ashlar-accordion", {
    attributes: n
  });
})();
const ve = typeof Symbol == "function" ? Symbol.for("ashlar.floatingStack") : "__ashlarFloatingStack__", re = "data-ashlar-floating-stacked", pr = { stack: [], escHandler: null };
function Ge() {
  if (typeof window > "u") return pr;
  try {
    return (!Object.prototype.hasOwnProperty.call(window, ve) || !window[ve]) && (window[ve] = { stack: [], escHandler: null }), window[ve];
  } catch {
    return pr;
  }
}
function mr() {
  if (typeof document > "u") return [];
  try {
    return Array.from(document.querySelectorAll("dialog:modal"));
  } catch {
    return [];
  }
}
function kn(t, e) {
  return !e || !t ? !1 : typeof t.composedPath == "function" ? t.composedPath().indexOf(e) !== -1 : typeof e.contains == "function" && e.contains(t.target);
}
function Wn(t, e) {
  if (!t || !e || !kn(e, t)) return !1;
  if (e.target !== t || !e.isTrusted || !(e.detail > 0)) return !0;
  const n = t.getBoundingClientRect();
  return e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
}
function Ca(t) {
  if (!t) return [];
  const e = Ge(), n = /* @__PURE__ */ new Set([t]), a = [t];
  for (; a.length > 0; ) {
    const o = a.shift();
    for (let d = 0; d < e.stack.length; d++) {
      const i = e.stack[d];
      if (n.has(i)) continue;
      const s = typeof i.getTrigger == "function" ? i.getTrigger() : null;
      !!(o.panel && i.panel && o.panel.contains && o.panel.contains(i.panel) || o.host && i.host && o.host.contains && o.host.contains(i.host) || s && (o.panel && o.panel.contains && o.panel.contains(s) || o.host && o.host.contains && o.host.contains(s))) && (n.add(i), a.push(i));
    }
  }
  return n.delete(t), n.size === 0 ? [] : e.stack.filter(function(o) {
    return n.has(o);
  });
}
function La(t, e) {
  const n = Ca(t);
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (Wn(o.panel, e)) return !0;
    const d = typeof o.getTrigger == "function" ? o.getTrigger() : null;
    if (d && kn(e, d) || o.host && o.host !== o.panel && e.target !== o.panel && kn(e, o.host)) return !0;
  }
  return !1;
}
function xa(t) {
  const e = Ca(t);
  for (let n = e.length - 1; n >= 0; n--)
    typeof e[n].onAncestorClose == "function" && e[n].onAncestorClose();
}
function Ra() {
  const t = Ge();
  let e = 0;
  for (let n = 0; n < t.stack.length; n++) {
    const a = t.stack[n] && t.stack[n].panel;
    !a || !a.isConnected || (e === 0 ? a.hasAttribute(re) && a.removeAttribute(re) : a.hasAttribute(re) || a.setAttribute(re, ""), e++);
  }
}
function Ia(t) {
  if (!t) return;
  const e = Ge();
  t.modalsAtOpen = new Set(mr());
  const n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), e.stack.push(t), Ra(), !e.escHandler && typeof document < "u" && (e.escHandler = function(a) {
    if (a.key !== "Escape" || a.defaultPrevented || a.isComposing || e.stack.length === 0) return;
    const o = e.stack[e.stack.length - 1];
    mr().some(function(s) {
      return !(o.modalsAtOpen && o.modalsAtOpen.has(s));
    }) || (a.preventDefault(), typeof o.onEscape == "function" && o.onEscape());
  }, document.addEventListener("keydown", e.escHandler));
}
function Pe(t) {
  const e = Ge(), n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), t && t.panel && typeof t.panel.removeAttribute == "function" && t.panel.removeAttribute(re), Ra(), e.stack.length === 0 && e.escHandler && typeof document < "u" && (document.removeEventListener("keydown", e.escHandler), e.escHandler = null);
}
(function() {
  const t = "data-ashlar-dropdown", e = "ashlarDropdown", n = "bottom-end";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ashlar-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: n, description: "Preferred positioning anchor" },
    "data-ashlar-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" },
    "data-ashlar-floating-stacked": { type: "marker", description: "Runtime marker applied to stacked floating overlays to suppress duplicate top-layer backdrops" }
  }, o = Z(a);
  function d(i) {
    this.dom = i, J(this, i, o), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const s = this;
    return this._overlayEntry = this.toggleEl ? {
      panel: this.toggleEl,
      host: i,
      getTrigger: function() {
        return s.triggerBtn;
      },
      onEscape: function() {
        s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (s._dismissReason = "escape", s.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (s._dismissReason = null);
        }));
      },
      onAncestorClose: function() {
        s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (s._dismissReason = "ancestor", s.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (s._dismissReason = null);
        }));
      }
    } : null, this._onRequestOpen = function() {
      s.toggleEl && s.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      s.toggleEl && s.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (s.toggleEl) {
        const l = s.toggleEl.getAttribute("data-ashlar-toggle");
        s.toggleEl.setAttribute("data-ashlar-toggle", l === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(l) {
      const r = s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (l.key === "Tab") {
        r && (s.triggerBtn && s.triggerBtn.focus(), s.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const c = s._getMenuItems().filter(gt);
      if (c.length === 0) return;
      if (!r && (l.key === "ArrowDown" || l.key === "ArrowUp")) {
        l.preventDefault(), s.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const m = s._getMenuItems().filter(gt);
          m.length > 0 && s._focusItem(m, l.key === "ArrowDown" ? 0 : m.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const h = c.indexOf(document.activeElement);
      if (l.key === "ArrowDown") {
        l.preventDefault();
        const m = h < c.length - 1 ? h + 1 : 0;
        s._focusItem(c, m);
      } else if (l.key === "ArrowUp") {
        l.preventDefault();
        const m = h > 0 ? h - 1 : c.length - 1;
        s._focusItem(c, m);
      } else l.key === "Home" ? (l.preventDefault(), s._focusItem(c, 0)) : l.key === "End" && (l.preventDefault(), s._focusItem(c, c.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onNativeToggle = function(l) {
      l.target === s.toggleEl && l.newState === "closed" && s.toggleEl.getAttribute("data-ashlar-toggle") === "open" && s.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onToggleOpen = function(l) {
      !l.detail || l.detail.target !== s.toggleEl || (s._dismissReason = null, s.triggerBtn && s.triggerBtn.setAttribute("aria-expanded", "true"), typeof s.toggleEl.showPopover == "function" && s.toggleEl.isConnected && !s.toggleEl.matches(":popover-open") && s.toggleEl.showPopover(), s._initMenuAria(), s._reposition(), s._addOutsideClickListener(), s._addScrollRepositionListener(), s._addResizeCloseListener(), Ia(s._overlayEntry), q(i, "ashlar-dropdown:open", { target: l.detail.target }));
    }, this._onToggleClose = function(l) {
      if (!l.detail || l.detail.target !== s.toggleEl) return;
      const r = s._dismissReason;
      s._dismissReason = null;
      const c = typeof document < "u" ? document.activeElement : null;
      xa(s._overlayEntry);
      const h = !!(c && (s.toggleEl && s.toggleEl.contains(c) || c === document.body));
      s.triggerBtn && s.triggerBtn.setAttribute("aria-expanded", "false"), s._removeOutsideClickListener(), s._removeScrollRepositionListener(), s._removeResizeCloseListener(), s.toggleEl.style.top = "", s.toggleEl.style.left = "", s.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof s.toggleEl.hidePopover == "function" && s.toggleEl.matches(":popover-open") && s.toggleEl.hidePopover(), Pe(s._overlayEntry), !s._destroying && r !== "outside" && r !== "ancestor" && r !== "resize" && (r === "escape" || h) && s.triggerBtn && s.triggerBtn.isConnected && gt(s.triggerBtn) && s.triggerBtn.focus(), q(i, "ashlar-dropdown:close", { target: l.detail.target });
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.addEventListener("toggle", this._onNativeToggle)), this;
  }
  d.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const l of i)
      l.closest("[data-ashlar-dropdown-menu]") === this.toggleEl && !l.closest("[data-ashlar-popover]") && l.setAttribute("role", "none");
    const s = this._getMenuItems();
    for (let l = 0; l < s.length; l++)
      s[l].setAttribute("role", "menuitem"), s[l].setAttribute("tabindex", l === 0 ? "0" : "-1");
  }, d.prototype._getMenuItems = function() {
    if (!this.toggleEl) return [];
    const i = this.toggleEl;
    return Array.from(i.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')).filter(function(s) {
      return s.closest("[data-ashlar-dropdown-menu]") === i && !s.closest("[data-ashlar-popover]");
    });
  }, d.prototype._focusItem = function(i, s) {
    for (let l = 0; l < i.length; l++)
      i[l].setAttribute("tabindex", l === s ? "0" : "-1");
    i[s] && i[s].focus();
  }, d.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), s = wn(this.toggleEl), l = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, c = Ne(i, s, r, l), h = c.top + "px", m = c.left + "px";
    this.toggleEl.style.top !== h && (this.toggleEl.style.top = h), this.toggleEl.style.left !== m && (this.toggleEl.style.left = m), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== c.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", c.placement);
  }, d.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(s) {
      i.dom.contains(s.target) && s.target !== i.toggleEl && !(i.toggleEl && i.toggleEl.contains(s.target)) || Wn(i.toggleEl, s) || La(i._overlayEntry, s) || i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "outside", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = null);
      }));
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0);
  }, d.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, d.prototype._addScrollRepositionListener = function() {
    const i = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      i._scrollRepositionRaf || (i._scrollRepositionRaf = requestAnimationFrame(function() {
        i._scrollRepositionRaf = null, i._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, d.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, d.prototype._addResizeCloseListener = function() {
    const i = this;
    this._boundResizeClose = function() {
      i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "resize", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = null);
      }));
    }, window.addEventListener("resize", this._boundResizeClose);
  }, d.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1);
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this._overlayEntry && Pe(this._overlayEntry), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.removeEventListener("toggle", this._onNativeToggle)), delete this.dom[e]);
  }, j(t, e, d, "ashlar-dropdown", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", a = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: s, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-floating-stacked": { type: "marker", description: "Runtime marker applied to stacked floating overlays to suppress duplicate top-layer backdrops" }
  };
  function d(l) {
    this.dom = l, this.isOpen = l.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null, this._dismissReason = null, this._destroying = !1;
    const r = this;
    return this._overlayEntry = {
      panel: l,
      host: l,
      getTrigger: function() {
        return r.trigger;
      },
      onEscape: function() {
        r._dismissReason = "escape", r.close();
      },
      onAncestorClose: function() {
        r._dismissReason = "ancestor", r.close();
      }
    }, this._onRequestOpen = function(c) {
      const h = c.detail && c.detail.trigger ? c.detail.trigger : null;
      r.open(h);
    }, this._onRequestClose = function() {
      r.close();
    }, this._onRequestToggle = function(c) {
      const h = c.detail && c.detail.trigger ? c.detail.trigger : null;
      r.toggle(h);
    }, this._onNativeToggle = function(c) {
      c.target === r.dom && c.newState === "closed" && r.isOpen && (r._applyClose(), r.dom.setAttribute(t, "closed"));
    }, l.addEventListener("ashlar-popover:request-open", this._onRequestOpen), l.addEventListener("ashlar-popover:request-close", this._onRequestClose), l.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), l.addEventListener("toggle", this._onNativeToggle), l.hasAttribute("tabindex") || l.setAttribute("tabindex", "-1"), l.hasAttribute("role") || l.setAttribute("role", "dialog"), l.hasAttribute("popover") || l.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  d.prototype.open = function(l) {
    this.isOpen || (this.trigger = l || null, this.dom.setAttribute(t, "open"));
  }, d.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, d.prototype.toggle = function(l) {
    this.isOpen ? this.close() : this.open(l);
  }, d.prototype._applyOpen = function(l) {
    this.isOpen = !0, this._dismissReason = null, l && (this.trigger = l), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.isConnected && !this.dom.matches(":popover-open") && this.dom.showPopover();
    const r = wn(this.dom);
    if (this.trigger) {
      const u = this.trigger.getBoundingClientRect(), f = this.dom.getAttribute(a) || "bottom", b = Ne(u, r, f, 8);
      this.dom.style.top = b.top + "px", this.dom.style.left = b.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", b.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const c = this, h = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), m = Array.prototype.find.call(h, function(u) {
      return u.closest("[data-ashlar-popover]") === c.dom && gt(u);
    });
    m ? m.focus() : this.dom.focus(), this._boundDocClick = function(u) {
      Wn(c.dom, u) || c.trigger && c.trigger.contains(u.target) || La(c._overlayEntry, u) || (c._dismissReason = "outside", c.close());
    }, c._docClickTimeout = setTimeout(function() {
      c._docClickTimeout = null, document.addEventListener("click", c._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!c.trigger || !document.contains(c.dom)) return;
      const u = c.trigger.getBoundingClientRect(), f = wn(c.dom), b = c.dom.getAttribute(a) || "bottom", g = Ne(u, f, b, 8), p = g.top + "px", _ = g.left + "px";
      c.dom.style.top !== p && (c.dom.style.top = p), c.dom.style.left !== _ && (c.dom.style.left = _), c.dom.getAttribute("data-ashlar-popover-placement") !== g.placement && c.dom.setAttribute("data-ashlar-popover-placement", g.placement);
    }, this._boundReposition = function() {
      c._repositionRaf || (c._repositionRaf = requestAnimationFrame(function() {
        c._repositionRaf = null, c._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), Ia(this._overlayEntry), q(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, d.prototype._applyClose = function() {
    const l = this._dismissReason;
    this._dismissReason = null;
    const r = typeof document < "u" ? document.activeElement : null;
    this.isOpen = !1, xa(this._overlayEntry), this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false");
    const c = !!(r && (this.dom.contains(r) || r === document.body));
    typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover(), Pe(this._overlayEntry), !this._destroying && l !== "outside" && l !== "ancestor" && (l === "escape" || c) && (this.trigger && this.trigger.isConnected && gt(this.trigger) ? this.trigger.focus() : this._previousFocus && this._previousFocus.isConnected && gt(this._previousFocus) && this._previousFocus.focus()), this._previousFocus = null, q(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen ? this._applyClose() : Pe(this._overlayEntry), delete this.dom[e]);
  };
  function i(l) {
    this.dom = l;
    const r = l.getAttribute(n);
    return l.setAttribute("aria-haspopup", "dialog"), l.setAttribute("aria-expanded", "false"), l.setAttribute("aria-controls", r), this._onClick = function(c) {
      if (c.ctrlKey || c.metaKey || c.button === 1) return;
      c.preventDefault();
      const h = document.getElementById(r);
      if (!h) return;
      h[e] && (h[e].trigger = l);
      const m = h.getAttribute(t);
      h.setAttribute(t, m === "open" ? "closed" : "open");
    }, l.addEventListener("click", this._onClick), this;
  }
  i.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function s(l) {
    const r = l[e];
    if (!r) return;
    const h = l.getAttribute(t) === "open";
    if (h !== r.isOpen)
      if (h) {
        if ($(l, "ashlar-popover:before-open", {
          popoverId: l.id,
          target: l,
          trigger: r.trigger
        }).defaultPrevented) {
          l.setAttribute(t, "closed");
          return;
        }
        r._applyOpen(r.trigger);
      } else {
        if ($(l, "ashlar-popover:before-close", {
          popoverId: l.id,
          target: l,
          trigger: r.trigger
        }).defaultPrevented) {
          r._dismissReason = null, l.setAttribute(t, "open");
          return;
        }
        r._applyClose();
      }
  }
  j(t, e, d, "ashlar-popover", {
    attributes: o
  }), j(n, e + "Trigger", i, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", o = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const d = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, s = null, l = null, r = null, c = null, h = null, m = null;
  function u() {
    return s && s.parentNode || (s = document.getElementById(o), s || (s = document.createElement("div"), s.id = o, document.body.appendChild(s)), s.hasAttribute("popover") || s.setAttribute("popover", "manual")), s;
  }
  function f() {
    m || (m = function(A) {
      A.key === "Escape" && p();
    }, document.addEventListener("keydown", m));
  }
  function b() {
    m && (document.removeEventListener("keydown", m), m = null);
  }
  function g(A) {
    if (r === A) return;
    p();
    const k = A.getAttribute(e) || A.getAttribute("title");
    if (!k) return;
    u(), typeof s.showPopover == "function" && s.showPopover(), A.hasAttribute("title") && (c = A.getAttribute("title"), A.removeAttribute("title"));
    const I = A.getAttribute("aria-describedby");
    I ? h = I : h = null;
    const y = document.createElement("div");
    y.className = "ashlar-tooltip", y.textContent = k, A[a + "Uid"] || (i += 1, A[a + "Uid"] = "ashlar-tooltip-" + i), y.id = A[a + "Uid"], s.appendChild(y);
    const w = y.offsetWidth, T = y.offsetHeight, L = A.getBoundingClientRect(), v = A.getAttribute(n) || "top", E = Ne(L, { width: w, height: T }, v, 6);
    y.style.top = E.top + "px", y.style.left = E.left + "px", y.setAttribute("data-ashlar-tooltip-placement", E.placement), h ? A.setAttribute("aria-describedby", h + " " + y.id) : A.setAttribute("aria-describedby", y.id), l = y, r = A, f();
  }
  function p() {
    if (!l) {
      b();
      return;
    }
    r && (h !== null ? r.setAttribute("aria-describedby", h) : r.removeAttribute("aria-describedby"), h = null, c !== null && r.setAttribute("title", c)), c = null, l.parentNode && l.parentNode.removeChild(l), l = null, r = null, s && typeof s.hidePopover == "function" && s.matches(":popover-open") && s.hidePopover(), b();
  }
  function _(A) {
    return this.dom = A, A.hasAttribute("data-ashlar-tooltip-enhanced") || (A.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      g(A);
    }, this._onLeave = function() {
      r === A && !A.contains(document.activeElement) && p();
    }, this._onFocus = function() {
      g(A);
    }, this._onBlur = function() {
      r === A && !A.matches(":hover") && p();
    }, A.addEventListener("mouseenter", this._onEnter), A.addEventListener("mouseleave", this._onLeave), A.addEventListener("focus", this._onFocus, !0), A.addEventListener("blur", this._onBlur, !0), this;
  }
  _.prototype.destroy = function() {
    const A = this.dom;
    A.removeEventListener("mouseenter", this._onEnter), A.removeEventListener("mouseleave", this._onLeave), A.removeEventListener("focus", this._onFocus, !0), A.removeEventListener("blur", this._onBlur, !0), r === A && p(), this._addedEnhancedAttr && A.removeAttribute("data-ashlar-tooltip-enhanced"), delete A[a], delete A[a + "Uid"];
  }, j(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    a,
    _,
    "ashlar-tooltip",
    {
      attributes: d
    }
  );
})();
(function() {
  const t = "data-ashlar-toast", e = "ashlarToast", n = "ashlar-toast-item";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Qt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Qt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, o = Z(a);
  function d(g) {
    if (!(!g || !(g instanceof HTMLElement)) && (g.hasAttribute("popover") || g.setAttribute("popover", "manual"), typeof g.showPopover == "function")) {
      if (g.matches(":popover-open"))
        try {
          g.hidePopover();
        } catch {
        }
      try {
        g.showPopover();
      } catch {
      }
    }
  }
  function i(g) {
    if (!g || !(g instanceof HTMLElement)) return;
    if (g.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof g.hidePopover == "function" && g.matches(":popover-open"))
      try {
        g.hidePopover();
      } catch {
      }
  }
  function s(g) {
    this.dom = g, J(this, g, o);
    const p = Array.from(g.querySelectorAll("[data-ashlar-toast-item]"));
    for (; p.length > this.max; ) g.removeChild(p.shift());
    for (const _ of p) u(_, this);
    return p.length > 0 && d(g), this;
  }
  s.prototype.enqueue = function(g) {
    if (!g) return;
    const p = l(g, this.dom);
    if (!p) return;
    const _ = Number.isFinite(g.timeout) ? g.timeout : this.timeoutDefault;
    c(this, p), _ > 0 && (p._timer = setTimeout(() => h(p), _));
  }, s.prototype.clear = function() {
    for (const g of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      h(g);
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const g of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        h(g);
      i(this.dom), delete this.dom[e];
    }
  };
  function l(g, p) {
    const _ = ((g.type || "") + "").trim().toLowerCase(), A = it(p, n, "ashlar-toast");
    if (!A)
      return W('[ashlar-toast] Template "' + n + '" not found'), null;
    lt(A, {
      type: _,
      title: g.title,
      message: typeof g.message == "string" ? g.message : void 0
    });
    const k = A.firstElementChild;
    if (!k) return null;
    k.hasAttribute("data-ashlar-toast-item") || k.setAttribute("data-ashlar-toast-item", ""), k.classList.add("ashlar-enter");
    const I = k.querySelector('[data-ashlar-field="message"]');
    I && r(I, g);
    const y = k.querySelector("[data-ashlar-toast-close]");
    return y && y.addEventListener("click", function() {
      h(k);
    }), k;
  }
  function r(g, p) {
    if (Array.isArray(p.message)) {
      const _ = document.createElement("ul");
      for (const A of p.message) {
        const k = document.createElement("li");
        k.textContent = A, _.appendChild(k);
      }
      g.appendChild(_);
    }
    if (p.data && p.data.errors) {
      const _ = document.createElement("ul");
      for (const A of Object.values(p.data.errors).flat()) {
        const k = document.createElement("li");
        k.textContent = A, _.appendChild(k);
      }
      g.appendChild(_);
    }
  }
  function c(g, p) {
    const _ = Array.from(g.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; _.length >= g.max && _.length > 0; ) g.dom.removeChild(_.shift());
    g.dom.appendChild(p), d(g.dom), requestAnimationFrame(() => p.classList.remove("ashlar-enter"));
  }
  function h(g) {
    if (!g || !g.parentNode) return;
    const p = g.parentNode;
    clearTimeout(g._timer), g.classList.remove("ashlar-enter"), g.classList.add("ashlar-out"), setTimeout(() => {
      g.parentNode && (g.parentNode.removeChild(g), i(p));
    }, 200);
  }
  function m(g) {
    let p = g && g.container;
    return typeof p == "string" && (p = document.querySelector(p)), p instanceof HTMLElement || (p = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), p || null;
  }
  function u(g, p) {
    if (g._ashlarToastHydrated) return;
    g._ashlarToastHydrated = !0;
    const _ = g.querySelector("[data-ashlar-toast-close]");
    _ && _.addEventListener("click", function() {
      h(g);
    });
    const A = +(g.getAttribute("data-ashlar-toast-timeout") ?? p.timeoutDefault);
    A > 0 && (g._timer = setTimeout(function() {
      h(g);
    }, A));
  }
  function f(g) {
    const p = g.detail || {}, _ = m(p);
    if (!_) {
      W("[ashlar-toast] No toast container found");
      return;
    }
    (_[e] || (_[e] = new s(_))).enqueue(p);
  }
  function b(g) {
    const p = g && g.detail || {};
    if (p.container) {
      const _ = m(p);
      _ && (_[e] || (_[e] = new s(_))).clear();
    } else {
      const _ = document.querySelectorAll("[" + t + "]");
      for (const A of Array.from(_))
        (A[e] || (A[e] = new s(A))).clear();
    }
  }
  yt(function() {
    window.addEventListener("ashlar-toast:enqueue", f), window.addEventListener("ashlar-toast:clear", b), window.addEventListener("ashlar-modal:open", function() {
      const g = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const p of Array.from(g))
        p.querySelectorAll("[data-ashlar-toast-item]").length > 0 && d(p);
    });
  }, "ashlar-toast"), j(t, e, s, "ashlar-toast", {
    attributes: a
  });
})();
function Vi(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function qa(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function Gi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = qa(t.name), a = String(t.type || "").toLowerCase();
  return e.some((o) => {
    if (o.includes("/")) {
      if (o.endsWith("/*")) {
        const d = o.slice(0, -1);
        return a.startsWith(d);
      }
      return a === o;
    }
    return n === o;
  });
}
function $i(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, o = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], d = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(d, o.length - 1), s = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(s) + " " + o[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-upload": { prop: "uploadUrl", read: Y, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: Y, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Qt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Qt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ashlar-upload-file-field": { prop: "fileFieldName", read: Y, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ashlar-upload-ids-field": { prop: "idsFieldName", read: Y, type: "string", fallback: a, description: "Form field name for submitting uploaded file IDs" },
    "data-ashlar-upload-dict": { type: "string", description: "Dictionary key prefix mapping for translatable upload messages" },
    "data-ashlar-upload-zone": { type: "marker", description: "Designates container as dropzone for drag-and-drop file uploads" },
    "data-ashlar-upload-list": { type: "marker", description: "Container element holding rendered upload items" },
    "data-ashlar-upload-item": { type: "marker", description: "Container element for an individual file upload item" },
    "data-ashlar-upload-action": { type: "enum", values: ["remove", "retry"], description: "Action button within upload item" },
    "data-ashlar-upload-state": { type: "enum", values: ["ready", "dragover", "pending", "uploading", "success", "error"], description: "Runtime status of dropzone or individual upload item" },
    "data-ashlar-upload-id": { type: "string", description: "Server-assigned file identifier for completed upload" },
    "data-ashlar-upload-local-id": { type: "string", description: "Client-generated unique ID for tracking file item in DOM" },
    "data-ashlar-upload-size": { type: "integer", min: 0, description: "File size in bytes" },
    "data-ashlar-upload-ext": { type: "string", description: "Normalized file extension" }
  }, d = Z(o);
  function i(r, c, h) {
    return $i(r, c, h);
  }
  function s() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function l(r) {
    this.dom = r, J(this, r, d), this.dict = Mn(r, "data-ashlar-upload-dict"), this.locale = tt(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || W('[ashlar-upload] Missing <input type="file"> in container:', r);
    const c = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = Vi(c), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  l.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const c = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let m = 0; m < c.length; m++) {
      const u = c[m], f = u.getAttribute("data-ashlar-upload-id"), b = "file-" + ++r.fileIdCounter;
      u.setAttribute("data-ashlar-upload-local-id", b);
      const g = u.querySelector('[data-ashlar-field="name"]'), p = u.querySelector('[data-ashlar-field="sizeText"]'), _ = u.getAttribute("data-ashlar-upload-size"), A = _ ? parseInt(_, 10) : null;
      r.uploadedFiles.set(b, {
        serverId: f || null,
        name: g ? g.textContent.trim() : "",
        size: A !== null && !isNaN(A) ? A : p ? p.textContent.trim() : ""
      });
    }
    const h = this.dom.querySelectorAll('input[type="hidden"]');
    for (let m = 0; m < h.length; m++) {
      const u = h[m];
      if (u.name === r.idsFieldName && u.value && !Array.from(r.uploadedFiles.values()).some(function(b) {
        return String(b.serverId) === String(u.value);
      })) {
        const b = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(b, {
          serverId: u.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, l.prototype._syncHiddenInputs = function() {
    const r = this, c = this.dom.querySelectorAll('input[type="hidden"]');
    for (let h = 0; h < c.length; h++)
      c[h].name === r.idsFieldName && c[h].remove();
    for (const [, h] of this.uploadedFiles)
      if (h.serverId) {
        const m = document.createElement("input");
        m.type = "hidden", m.name = r.idsFieldName, m.value = h.serverId, r.dom.appendChild(m);
      }
  }, l.prototype._bindEvents = function() {
    const r = this;
    this._onZoneClick = function(c) {
      r.zone === r.dom && c.target.closest("[data-ashlar-upload-list], [data-ashlar-upload-action], input, button, a") || r.input && c.target !== r.input && r.input.click();
    }, this._onInputChange = function() {
      r.input && r.input.files && (r.upload(r.input.files), r.input.value = "");
    }, this._onDragEnter = function(c) {
      c.preventDefault(), c.stopPropagation(), r._dragDepth++, r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragOver = function(c) {
      c.preventDefault(), c.stopPropagation(), r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragLeave = function(c) {
      c.preventDefault(), c.stopPropagation(), r._dragDepth--, r._dragDepth <= 0 && (r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"));
    }, this._onDrop = function(c) {
      c.preventDefault(), c.stopPropagation(), r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"), c.dataTransfer && c.dataTransfer.files && r.upload(c.dataTransfer.files);
    }, this._onListClick = function(c) {
      const h = c.target.closest('[data-ashlar-upload-action="remove"]');
      if (!h || !r.list || !r.list.contains(h) || h.disabled) return;
      const m = h.closest("[data-ashlar-upload-item]");
      if (m) {
        const u = m.getAttribute("data-ashlar-upload-local-id");
        u && r.remove(u);
      }
    }, this._onRequestUpload = function(c) {
      c.detail && c.detail.files && r.upload(c.detail.files);
    }, this._onRequestRemove = function(c) {
      if (c.detail) {
        const h = c.detail.localId !== void 0 ? c.detail.localId : c.detail.serverId;
        h !== void 0 && r.remove(h);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, l.prototype.upload = function(r) {
    const c = this, h = Array.from(r);
    for (let m = 0; m < h.length; m++) {
      const u = h[m];
      if (c.maxFiles > 0 && c.uploadedFiles.size >= c.maxFiles) {
        q(c.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "max-files"
        });
        continue;
      }
      if (!Gi(u, c.allowedExts)) {
        q(c.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "accept"
        });
        continue;
      }
      if (c.maxSize > 0 && u.size > c.maxSize) {
        q(c.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "max-size"
        });
        continue;
      }
      $(c.dom, "ashlar-upload:before-upload", { file: u }).defaultPrevented || c._uploadSingleFile(u);
    }
  }, l.prototype._uploadSingleFile = function(r) {
    const c = this, h = "file-" + ++c.fileIdCounter, m = qa(r.name);
    let u = null;
    if (this.list) {
      const _ = it(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (_ && (u = _.firstElementChild, u)) {
        u.setAttribute("data-ashlar-upload-item", ""), u.setAttribute("data-ashlar-upload-local-id", h), u.setAttribute("data-ashlar-upload-ext", m), u.setAttribute("data-ashlar-upload-state", "uploading"), lt(u, {
          name: r.name,
          sizeText: "0%",
          removeLabel: c.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const A = u.querySelector('[data-ashlar-upload-action="remove"]');
        A && (A.disabled = !0);
        const k = u.querySelector("[data-ashlar-progress]");
        k && k.setAttribute("data-ashlar-progress", "0"), c.list.appendChild(u);
      }
    }
    const f = new FormData();
    f.append(c.fileFieldName, r);
    const b = this.dom.querySelectorAll("input, select, textarea");
    for (let _ = 0; _ < b.length; _++) {
      const A = b[_];
      !A.name || A.name === c.idsFieldName || A.type === "file" || (A.type === "checkbox" || A.type === "radio") && !A.checked || f.append(A.name, A.value);
    }
    const g = new XMLHttpRequest();
    c.uploadedFiles.set(h, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: g
    }), g.upload.addEventListener("progress", function(_) {
      if (_.lengthComputable) {
        const A = Math.round(_.loaded / _.total * 100);
        if (u) {
          const k = u.querySelector("[data-ashlar-progress]");
          k && k.setAttribute("data-ashlar-progress", String(A)), lt(u, { sizeText: A + "%" });
        }
        q(c.dom, "ashlar-upload:progress", {
          localId: h,
          file: r,
          percent: A,
          loaded: _.loaded,
          total: _.total
        });
      }
    }), g.addEventListener("load", function() {
      const _ = c.uploadedFiles.get(h);
      if (_ && delete _.xhr, g.status >= 200 && g.status < 300) {
        let A;
        try {
          A = JSON.parse(g.responseText);
        } catch (I) {
          p(c.dict.error || "Error", g.status, I);
          return;
        }
        const k = A.id || A.serverId;
        if (u) {
          u.removeAttribute("data-ashlar-upload-state"), k && u.setAttribute("data-ashlar-upload-id", String(k)), lt(u, {
            sizeText: i(A.size || r.size, c.locale, c.dict),
            uploading: !1
          });
          const I = u.querySelector('[data-ashlar-upload-action="remove"]');
          I && (I.disabled = !1);
        }
        _ && (_.serverId = k, _.size = A.size || r.size, _.name = A.name || r.name), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:uploaded", {
          localId: h,
          serverId: k,
          name: A.name || r.name,
          size: A.size || r.size,
          response: A
        });
      } else {
        let A = "";
        try {
          A = JSON.parse(g.responseText).message || "";
        } catch {
        }
        p(A, g.status, null);
      }
    }), g.addEventListener("error", function() {
      const _ = c.uploadedFiles.get(h);
      _ && delete _.xhr, p("", 0, null);
    });
    function p(_, A, k) {
      if (u) {
        u.setAttribute("data-ashlar-upload-state", "error"), lt(u, {
          sizeText: c.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const I = u.querySelector('[data-ashlar-upload-action="remove"]');
        I && (I.disabled = !1);
      }
      q(c.dom, "ashlar-upload:error", {
        file: r,
        message: _,
        status: A,
        error: k
      });
    }
    c.uploadUrl ? (g.open("POST", c.uploadUrl), g.setRequestHeader("X-CSRF-TOKEN", s()), g.setRequestHeader("X-Requested-With", "XMLHttpRequest"), g.setRequestHeader("Accept", "application/json"), g.send(f)) : W("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, l.prototype.remove = function(r) {
    const c = this;
    let h = null, m = null;
    if (c.uploadedFiles.has(r))
      h = r, m = c.uploadedFiles.get(r);
    else
      for (const [g, p] of c.uploadedFiles)
        if (String(p.serverId) === String(r)) {
          h = g, m = p;
          break;
        }
    if (!h || !m || $(c.dom, "ashlar-upload:before-remove", {
      localId: h,
      serverId: m.serverId
    }).defaultPrevented) return;
    const f = c.list ? c.list.querySelector('[data-ashlar-upload-local-id="' + h + '"]') : null;
    if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), !m.serverId) {
      f && f.remove(), c.uploadedFiles.delete(h), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:removed", { localId: h, serverId: null });
      return;
    }
    let b = null;
    if (c.deleteUrlPattern ? b = c.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : c.uploadUrl && c.uploadUrl.includes("{id}") && (b = c.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), !b) {
      f && f.remove(), c.uploadedFiles.delete(h), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:removed", { localId: h, serverId: m.serverId });
      return;
    }
    f && (f.setAttribute("data-ashlar-upload-state", "deleting"), lt(f, { deleting: !0 })), fetch(b, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": s(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(g) {
      g.ok ? (f && f.remove(), c.uploadedFiles.delete(h), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:removed", {
        localId: h,
        serverId: m.serverId
      })) : (f && (f.removeAttribute("data-ashlar-upload-state"), lt(f, { deleting: !1 })), q(c.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: g.status
      }));
    }).catch(function(g) {
      f && (f.removeAttribute("data-ashlar-upload-state"), lt(f, { deleting: !1 })), q(c.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: 0,
        error: g
      });
    });
  }, l.prototype.clear = function() {
    const r = this;
    if (!$(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, h] of this.uploadedFiles)
        if (h.xhr && typeof h.xhr.abort == "function" && h.xhr.abort(), h.serverId) {
          let m = null;
          r.deleteUrlPattern ? m = r.deleteUrlPattern.replace("{id}", encodeURIComponent(h.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (m = r.uploadUrl.replace("{id}", encodeURIComponent(h.serverId))), m && fetch(m, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": s(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      r.uploadedFiles.clear(), r.list && (r.list.innerHTML = ""), r._syncHiddenInputs(), q(r.dom, "ashlar-upload:cleared", {});
    }
  }, l.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return r.serverId;
    }).filter(Boolean);
  }, l.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return {
        serverId: r.serverId,
        name: r.name,
        size: r.size
      };
    });
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, r] of this.uploadedFiles)
        r.xhr && typeof r.xhr.abort == "function" && r.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, j(t, e, l, "ashlar-upload", {
    attributes: o
  });
})();
function Da(t, e) {
  if (t.length !== 1) return t;
  const n = t.charCodeAt(0);
  if (n >= 65 && n <= 90) {
    const a = ((n - 65 + e) % 26 + 26) % 26;
    return String.fromCharCode(65 + a);
  }
  if (n >= 97 && n <= 122) {
    const a = ((n - 97 + e) % 26 + 26) % 26;
    return String.fromCharCode(97 + a);
  }
  if (n >= 48 && n <= 57) {
    const a = ((n - 48 + e) % 10 + 10) % 10;
    return String.fromCharCode(48 + a);
  }
  return t;
}
function Oa(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const o = n.length;
    for (let d = 0; d < o; d++)
      a += String.fromCharCode(n[d]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Ma(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), a = new Uint8Array(n.length);
      for (let o = 0; o < n.length; o++)
        a[o] = n.charCodeAt(o);
      return new TextDecoder().decode(a);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Na(t, e) {
  const n = String(e || "ashlar-ashlar");
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const o = a.length || 1, d = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    d[i] = t[i] ^ a[i % o];
  return d;
}
function Fa(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const o = Na(a, e);
  let d = "";
  for (let i = 0; i < o.length; i++)
    d += String.fromCharCode(o[i]);
  return typeof btoa < "u" ? btoa(d) : typeof Buffer < "u" ? Buffer.from(o).toString("base64") : "";
}
function Pa(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  try {
    const n = String(t).trim();
    let a = "";
    if (typeof atob < "u")
      a = atob(n);
    else if (typeof Buffer < "u")
      a = Buffer.from(n, "base64").toString("binary");
    else
      return t;
    const o = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++)
      o[i] = a.charCodeAt(i);
    const d = Na(o, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(d);
    if (typeof Buffer < "u")
      return Buffer.from(d).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Ba(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, o = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: o };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function Qi(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Ba(e);
  return n.codec === "base64" ? Oa(t) : n.codec === "xor" ? Fa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => Da(a, n.shift));
}
function nn(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Ba(e);
  return n.codec === "base64" ? Ma(t) : n.codec === "xor" ? Pa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => Da(a, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const s = i[e];
    s && s.deobfuscate();
  }
  const a = {
    "data-ashlar-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ashlar-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ashlar-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function o(i) {
    return i[e] ? i[e] : (i[e] = this, this.dom = i, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  o.prototype.deobfuscate = function() {
    const i = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((g) => !this.dom.contains(g.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const g = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(p) {
          return p.parentElement && p.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; g.nextNode(); )
        this._originalTextNodes.push({
          node: g.currentNode,
          raw: g.currentNode.nodeValue
        });
    }
    const l = this.dom.getAttribute(t), r = parseInt(l, 10), c = isNaN(r) ? 13 : r, h = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), m = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let u = "rot";
    h === "xor" || h === "base64" ? u = h : m && (u = "xor");
    const f = m || "ashlar-ashlar", b = { codec: u, shift: c, key: f };
    if (this._originalTextNodes)
      for (let g = 0; g < this._originalTextNodes.length; g++) {
        const p = this._originalTextNodes[g];
        p.node && p.raw && p.raw.length > 0 && (p.node.nodeValue = nn(p.raw, b));
      }
    if (i && this._originalHref) {
      const g = nn(this._originalHref, b);
      this.dom.setAttribute("href", g);
    }
    q(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: u,
      shift: c,
      key: u === "xor" ? f : null
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const s = this._originalTextNodes[i];
          s.node && s.raw && (s.node.nodeValue = s.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const d = j(t, e, o, "ashlar-obfuscator", {
    attributes: a
  });
  d.obfuscate = Qi, d.deobfuscate = nn, d.utf8ToBase64 = Oa, d.base64ToUtf8 = Ma, d.xorObfuscate = Fa, d.xorDeobfuscate = Pa;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function a(s) {
    return s.isContentEditable ? !1 : (s.protocol === "http:" || s.protocol === "https:") && s.hostname !== window.location.hostname;
  }
  function o(s) {
    return ((s.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function d(s) {
    return this.dom = s, this._added = null, this.sync(), this;
  }
  d.prototype.sync = function() {
    const s = a(this.dom);
    s && !this._added ? this._decorate() : !s && this._added && this._restore();
  }, d.prototype._decorate = function() {
    const s = this.dom;
    if (s.getAttribute("data-ashlar-external-link") === "processed") return;
    const l = ["noopener", "noreferrer"].filter((c) => !s.relList.contains(c)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = o(s), this._added = { target: s.getAttribute("target"), rel: l, hint: r }, s.target = "_blank", s.relList.add(...l), s.appendChild(r), s.setAttribute("data-ashlar-external-link", "processed"), q(s, "ashlar-external-links:processed", {
      link: s,
      href: s.href
    });
  }, d.prototype._restore = function() {
    const s = this.dom, l = this._added;
    l && (this._added = null, l.hint.remove(), l.target === null ? s.removeAttribute("target") : s.setAttribute("target", l.target), s.relList.remove(...l.rel), s.relList.length || s.removeAttribute("rel"), s.removeAttribute("data-ashlar-external-link"));
  }, d.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = j(t, e, d, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(s) {
      s[e].sync();
    }
  });
  i.process = function(s) {
    const l = s || document.body;
    i(l);
    for (const r of l.querySelectorAll(t)) r[e].sync();
  }, Xt(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const s of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      s.textContent = o(s.parentElement);
  }), yt(function() {
    document.body.addEventListener("click", function(s) {
      const l = s.target.closest("a, area");
      l && l.getAttribute("data-ashlar-external-link") === "processed" && q(l, "ashlar-external-links:clicked", {
        link: l,
        href: l.href,
        text: l.textContent || l.title || ""
      });
    });
  }, "ashlar-external-links");
})();
(function() {
  const t = "data-ashlar-link", e = "ashlarLink";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let n = null;
  function a() {
    n = document.createElement("div"), n.className = "ashlar-link-status", document.body.appendChild(n);
  }
  function o(p) {
    n && (n.textContent = p, n.classList.add("ashlar-link-status--visible"));
  }
  function d() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(p, _) {
    if (_.target.closest("a, button, input, select, textarea")) return;
    const A = p.querySelector("a");
    if (!A) return;
    const k = A.getAttribute("href");
    if (!k || !Bt(k, "href")) return;
    if (_.ctrlKey || _.metaKey || _.button === 1) {
      window.open(k, "_blank", "noopener,noreferrer");
      return;
    }
    $(p, "ashlar-link:navigate", { target: p, href: k, link: A }).defaultPrevented || A.click();
  }
  function s(p) {
    const _ = p.querySelector("a");
    if (!_) return;
    const A = _.getAttribute("href");
    A && o(A);
  }
  function l() {
    d();
  }
  function r(p) {
    p[e + "Row"] || !p.querySelector("a") || (p[e + "Row"] = !0, p._ashlarLinkClick = function(A) {
      i(p, A);
    }, p._ashlarLinkEnter = function() {
      s(p);
    }, p.addEventListener("click", p._ashlarLinkClick), p.addEventListener("mouseenter", p._ashlarLinkEnter), p.addEventListener("mouseleave", l));
  }
  function c(p) {
    p[e + "Row"] && (p._ashlarLinkClick && p.removeEventListener("click", p._ashlarLinkClick), p._ashlarLinkEnter && p.removeEventListener("mouseenter", p._ashlarLinkEnter), p.removeEventListener("mouseleave", l), delete p._ashlarLinkClick, delete p._ashlarLinkEnter, delete p[e + "Row"]);
  }
  function h(p) {
    if (!p[e + "Init"]) return;
    const _ = p.tagName;
    if (_ === "TABLE" || _ === "TBODY") {
      const A = _ === "TABLE" && p.querySelector("tbody") || p;
      for (const k of A.querySelectorAll("tr"))
        c(k);
    } else
      c(p);
    delete p[e + "Init"];
  }
  function m(p) {
    if (p[e + "Init"]) return;
    p[e + "Init"] = !0;
    const _ = p.tagName;
    if (_ === "TABLE" || _ === "TBODY") {
      const A = _ === "TABLE" && p.querySelector("tbody") || p;
      for (const k of A.querySelectorAll("tr"))
        r(k);
    } else
      r(p);
  }
  function u(p) {
    p.hasAttribute && p.hasAttribute(t) && m(p);
    const _ = p.querySelectorAll ? p.querySelectorAll("[" + t + "]") : [];
    for (const A of _)
      m(A);
  }
  function f() {
    yt(function() {
      fe({
        query: "[" + t + "]",
        onInit: function(p) {
          u(p);
        },
        onSubtreeChange: function(p, _) {
          for (let A = 0; A < _.addedNodes.length; A++) {
            const k = _.addedNodes[A];
            if (k.nodeType === 1) {
              if (k.tagName === "TR")
                r(k);
              else if (k.querySelectorAll) {
                const I = k.querySelectorAll("tr");
                for (let y = 0; y < I.length; y++)
                  r(I[y]);
              }
            }
          }
        }
      }), Ut([t], function(p) {
        p.hasAttribute && p.hasAttribute(t) ? u(p) : h(p);
      });
    }, "ashlar-link");
  }
  function b(p) {
    u(p);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: b, destroy: h });
  function g() {
    a(), f(), b(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", g) : g();
})();
(function() {
  const t = "data-ashlar-scroll", e = "ashlarScroll";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-scroll": { effect: null, type: "string", description: "Target element ID or CSS selector to scroll into view" },
    "data-ashlar-scroll-behavior": { effect: null, type: "enum", values: ["smooth", "auto"], fallback: "smooth", description: "Scroll animation behavior transition" },
    "data-ashlar-scroll-block": { effect: null, type: "enum", values: ["start", "center", "end", "nearest"], fallback: "start", description: "Vertical alignment positioning of scrolled target" },
    "data-ashlar-scroll-set": { effect: null, type: "string", description: "Optional state attribute assignment on target after scroll (e.g. data-ashlar-toggle=open)" },
    "data-ashlar-scroll-focus": { effect: null, type: "string", description: 'CSS selector of element to focus after scroll, or "false" to disable' },
    "data-ashlar-scroll-delay": { effect: null, type: "integer", fallback: 450, min: 0, description: "Delay in milliseconds before shifting keyboard focus" },
    "data-ashlar-scroll-update-hash": { effect: null, type: "boolean", fallback: !1, description: "Whether to update URL hash with target ID" }
  };
  function a(o) {
    if (o[e]) return o[e];
    if (!(!o || o.tagName !== "A" && o.tagName !== "BUTTON"))
      return o[e] = this, this.dom = o, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(o) {
    if (this.dom.tagName === "A" && (o.ctrlKey || o.metaKey || o.shiftKey || o.altKey || o.button !== 0))
      return;
    let d = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (d || (d = (this.dom.getAttribute("href") || "").trim()), !d || d === "#")
      return;
    !d.startsWith("#") && !d.startsWith(".") && !d.startsWith("[") && (d = "#" + d);
    let i = null;
    try {
      i = document.querySelector(d);
    } catch {
      const f = d.replace(/^#/, "");
      i = document.getElementById(f);
    }
    if (!i) return;
    o.preventDefault();
    const s = this.dom.getAttribute("data-ashlar-scroll-set");
    if (s) {
      const u = s.indexOf(":");
      if (u !== -1) {
        const f = s.slice(0, u).trim(), b = s.slice(u + 1).trim();
        try {
          const g = document.querySelector(f);
          g && (g.value = b, g.dispatchEvent(new Event("input", { bubbles: !0 })), g.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if ($(this.dom, "ashlar-scroll:before-scroll", {
      target: i,
      link: this.dom,
      href: d
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", c = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (i.scrollIntoView({ behavior: r, block: c }), Rt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", d);
      } catch {
      }
    const m = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (m !== "false" && m !== "0") {
      const u = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), f = isNaN(u) ? 450 : u;
      window.setTimeout(function() {
        let b = null;
        if (m && m !== "true" && m !== "1")
          try {
            b = document.querySelector(m);
          } catch {
          }
        b || (b = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !b && i.getAttribute("tabindex") !== null && (b = i), b && typeof b.focus == "function" && b.focus({ preventScroll: !0 });
      }, f);
    }
    q(this.dom, "ashlar-scroll:scrolled", {
      target: i,
      link: this.dom,
      href: d
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, j(t, e, a, "ashlar-scroll", {
    attributes: n
  });
})();
function Xi(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function Yi(t) {
  if (!t || t.charAt(0) !== "#" || t.length < 2) return "";
  try {
    return decodeURIComponent(t.slice(1));
  } catch {
    return t.slice(1);
  }
}
(function() {
  const t = "data-ashlar-scrollspy", e = "ashlarScrollspy", n = "location";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-scrollspy": { effect: s, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, o = "0px 0px -60% 0px";
  function d(l) {
    if (l[e]) return l[e];
    l[e] = this, this.dom = l, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = l.getAttribute(t) || "";
    const r = l.querySelectorAll('a[href^="#"]');
    for (let h = 0; h < r.length; h++) {
      const m = Yi(r[h].getAttribute("href")), u = m ? document.getElementById(m) : null;
      u && (this._links.has(m) || (this._links.set(m, []), this._sections.push(u), this._geometry.set(m, { inZone: !1, fullyVisible: !1 })), this._links.get(m).push(r[h]));
    }
    if (this._sections.sort(Dr), i(this, this._committed, !0), !this._sections.length) return this;
    const c = this;
    this._zone = new IntersectionObserver(function(h) {
      for (let m = 0; m < h.length; m++)
        c._geometry.get(h[m].target.id).inZone = h[m].isIntersecting;
      c._update();
    }, { rootMargin: o, threshold: 0 }), this._end = new IntersectionObserver(function(h) {
      for (let m = 0; m < h.length; m++)
        c._geometry.get(h[m].target.id).fullyVisible = h[m].intersectionRatio >= 0.98;
      c._update();
    }, { threshold: [0.98, 1] });
    for (let h = 0; h < this._sections.length; h++) this._zone.observe(this._sections[h]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  d.prototype._update = function() {
    const l = this, r = Xi(this._sections.map(function(c) {
      const h = l._geometry.get(c.id);
      return { id: c.id, inZone: h.inZone, fullyVisible: h.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, d.prototype.destroy = function() {
    this.dom[e] === this && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(l, r, c) {
    const h = r ? l._links.get(r) : null;
    if (h)
      for (let m = 0; m < h.length; m++)
        c ? h[m].setAttribute("aria-current", n) : h[m].removeAttribute("aria-current");
  }
  function s(l) {
    const r = l[e];
    if (!r) return;
    const c = r._committed, h = l.getAttribute(t) || "";
    if (h === c) return;
    if ($(l, "ashlar-scrollspy:before-change", { from: c, to: h }).defaultPrevented) {
      l.setAttribute(t, c);
      return;
    }
    i(r, c, !1), i(r, h, !0), r._committed = h;
    const u = h ? r._links.get(h) : null;
    q(l, "ashlar-scrollspy:change", { from: c, to: h, link: u ? u[0] : null });
  }
  j(t, e, d, "ashlar-scrollspy", {
    attributes: a
  });
})();
function Ji(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function Zi(t, e, n, a) {
  const d = t != null && String(t).trim() !== "" ? String(t).trim() : Hn(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(d)) return null;
  const i = d.indexOf(".");
  return {
    value: parseFloat(d),
    decimals: i === -1 ? 0 : d.length - i - 1
  };
}
function ts(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * Ji(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: f, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = Z(n), o = /* @__PURE__ */ new Set();
  let d = null;
  function i(b) {
    for (let g = 0; g < b.length; g++) {
      const p = b[g];
      if (!p.isIntersecting) continue;
      const _ = p.target[e];
      l(_, p.target), _ && _._run();
    }
  }
  function s(b) {
    d || (d = new IntersectionObserver(i, { threshold: 0.4 })), o.add(b), d.observe(b.dom);
  }
  function l(b, g) {
    b && o.delete(b), d && d.unobserve(g), d && o.size === 0 && (d.disconnect(), d = null);
  }
  function r(b) {
    return b.getAttribute(t) === "done" ? "done" : "idle";
  }
  const c = /* @__PURE__ */ new Set();
  let h = !1;
  function m() {
    Xt(), !h && (h = !0, document.addEventListener("ashlar-core:locale-change", function() {
      c.forEach(function(b) {
        b._onLocaleChange();
      });
    }));
  }
  function u(b) {
    return this.dom = b, J(this, b, a), this.isRunning = !1, this._frame = 0, this._authored = b.textContent, this._parsed = this._target(), this._committed = r(b), c.add(this), m(), this._committed === "idle" && this._arm(), this;
  }
  u.prototype._target = function() {
    const b = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), g = de(tt(this.dom));
    return Zi(b, this._authored, g.groupSep, g.decimalSep);
  }, u.prototype._onLocaleChange = function() {
    const b = this._target() || this._parsed;
    if (!b) return;
    this._parsed = b;
    const g = at(b.value, tt(this.dom), { maxDecimals: b.decimals });
    this._authored = g, this.isRunning || (this.dom.textContent = g);
  }, u.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const b = this._target();
      b && (this._parsed = b);
    }
    s(this);
  }, u.prototype._run = function() {
    const b = this.dom, g = this._target() || this._parsed;
    if (!g) {
      b.setAttribute(t, "done");
      return;
    }
    if (this._parsed = g, $(b, "ashlar-count:before-start", { value: g.value }).defaultPrevented || ce() || !(this.duration > 0)) {
      b.setAttribute(t, "done");
      return;
    }
    const _ = this, A = this.duration, k = performance.now();
    this.isRunning = !0, q(b, "ashlar-count:start", { value: g.value });
    function I(y) {
      if (!document.body.contains(b)) {
        _.isRunning = !1, _._frame = 0;
        return;
      }
      const w = (y - k) / A;
      if (w >= 1) {
        _._frame = 0, b.setAttribute(t, "done");
        return;
      }
      b.textContent = at(ts(g.value, w, g.decimals), tt(b), { maxDecimals: g.decimals }), _._frame = requestAnimationFrame(I);
    }
    this._frame = requestAnimationFrame(I);
  }, u.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, u.prototype.destroy = function() {
    this.dom[e] && (c.delete(this), this._stop(), l(this, this.dom), delete this.dom[e]);
  };
  function f(b) {
    const g = b[e];
    if (!g) return;
    const p = r(b);
    if (p === g._committed) return;
    if (g._committed = p, p === "idle") {
      g._arm();
      return;
    }
    l(g, b), g._stop(), b.textContent = g._authored;
    const _ = g._target();
    q(b, "ashlar-count:done", { value: _ ? _.value : null });
  }
  j(t, e, u, "ashlar-count", {
    attributes: n
  });
})();
function es(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function ns(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: f, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, o = "cubic-bezier(0.2, 0.7, 0.2, 1)", d = 90, i = 450, s = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], l = /* @__PURE__ */ new Set();
  let r = null;
  function c(b) {
    let g = 0;
    for (let p = 0; p < b.length; p++) {
      const _ = b[p], A = _.target[e];
      if (A) {
        if (A._committed === "auto") {
          const k = _.boundingClientRect, I = es(k.top, k.bottom, window.innerHeight);
          I === "shown" && m(A), A._quiet = I === "shown", _.target.setAttribute(t, I);
          continue;
        }
        _.isIntersecting && (A._delay = ns(g++, d, i), _.target.setAttribute(t, "shown"));
      }
    }
  }
  function h(b) {
    r || (r = new IntersectionObserver(c, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), l.add(b), r.observe(b.dom);
  }
  function m(b) {
    l.delete(b) && (r && r.unobserve(b.dom), r && l.size === 0 && (r.disconnect(), r = null));
  }
  function u(b) {
    this.dom = b, this._animation = null, this._delay = 0, this._quiet = !1;
    const g = b.getAttribute(t);
    return this._committed = g === "idle" || g === "shown" ? g : "auto", ce() && this._committed !== "shown" ? (this._committed = "shown", b.setAttribute(t, "shown"), this) : (this._committed !== "shown" && h(this), this);
  }
  u.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ce()) return;
    const b = this;
    this._animation = this.dom.animate(s, {
      duration: a,
      delay: this._delay,
      easing: o,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      b._animation = null;
    };
  }, u.prototype.destroy = function() {
    this.dom[e] && (m(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function f(b) {
    const g = b[e];
    if (!g) return;
    const p = b.getAttribute(t) === "idle" ? "idle" : "shown";
    if (p === g._committed) return;
    if (p === "idle") {
      g._animation && g._animation.cancel(), g._animation = null, g._committed = "idle", h(g);
      return;
    }
    if (g._quiet) {
      g._quiet = !1, g._committed = "shown";
      return;
    }
    if ($(b, "ashlar-reveal:before-show", { target: b }).defaultPrevented) {
      b.setAttribute(t, "idle");
      return;
    }
    m(g), g._committed = "shown", g._play(), g._delay = 0, q(b, "ashlar-reveal:show", { target: b });
  }
  j(t, e, u, "ashlar-reveal", {
    attributes: n
  });
})();
function rs(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const d = t.chars - 1;
    return d <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: d, phase: "erase" }, wait: n.erase };
  }
  const o = t.chars + 1;
  return o >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: o, phase: "type" }, wait: n.type };
}
function as(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: s, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = Z(n), o = 350, d = 300;
  function i(l) {
    this.dom = l, J(this, l, a), this._items = [];
    for (let c = 0; c < l.children.length; c++)
      l.children[c].tagName === "LI" && this._items.push(l.children[c]);
    if (this._texts = this._items.map(function(c) {
      return c.textContent;
    }), this._lengths = this._texts.map(function(c) {
      return Array.from(c).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || ce(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(c) {
      c.type === "focusout" && l.contains(c.relatedTarget) || (r._held = !1);
    }, l.addEventListener("pointerenter", this._onHold), l.addEventListener("pointerleave", this._onRelease), l.addEventListener("focusin", this._onHold), l.addEventListener("focusout", this._onRelease), this._committed = l.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (l.getAttribute(t) !== "running" && l.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  i.prototype._timing = function() {
    const l = this.speed;
    return { type: l, erase: Math.round(l / 2), hold: this.hold, gap: o };
  }, i.prototype._render = function() {
    const l = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const c = this._items[r];
      r === l.index ? (c.removeAttribute("hidden"), c.textContent = as(this._texts[r], l.chars)) : (c.setAttribute("hidden", ""), c.textContent = this._texts[r]);
    }
  }, i.prototype._schedule = function(l) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, l);
  }, i.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(d);
      return;
    }
    const l = rs(this._state, this._lengths, this._timing());
    this._state = l.state, this._render(), this._schedule(l.wait);
  }, i.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const l = this._state.index;
    this._state = { index: l, chars: this._lengths[l], phase: "hold" }, this._render();
  }, i.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let l = 0; l < this._items.length; l++)
          this._items[l].removeAttribute("hidden"), this._items[l].textContent = this._texts[l];
      }
      delete this.dom[e];
    }
  };
  function s(l) {
    const r = l[e];
    if (!r || r._inert) return;
    const c = r._committed, h = l.getAttribute(t) === "paused" ? "paused" : "running";
    if (h === c) return;
    const m = h === "paused";
    if ((m ? $(l, "ashlar-typewriter:before-pause", { index: r._state.index }) : $(l, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      l.setAttribute(t, c);
      return;
    }
    r._committed = h, r._complete(), m ? q(l, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(l, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  j(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function is(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function o(i) {
    this.dom = i, this._originals = [];
    for (let l = 0; l < i.children.length; l++)
      i.children[l].tagName === "LI" && this._originals.push(i.children[l]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || ce(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const s = this;
    return this._resize = new ResizeObserver(function() {
      s._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  o.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, s = this.dom.scrollWidth / i, l = is(s, this.dom.parentElement.clientWidth);
    for (let r = i; r < l; r++)
      for (let c = 0; c < this._originals.length; c++) {
        const h = this._originals[c].cloneNode(!0);
        h.setAttribute(n, ""), h.setAttribute("aria-hidden", "true"), h.setAttribute("inert", "");
        const m = h.querySelectorAll("[id]");
        for (let u = 0; u < m.length; u++) m[u].removeAttribute("id");
        h.removeAttribute("id"), this.dom.appendChild(h), this._clones.push(h);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let i = 0; i < this._clones.length; i++) this._clones[i].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function d(i) {
    const s = i[e];
    if (!s || s._inert) return;
    const l = s._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === l) return;
    const c = r === "paused";
    if ((c ? $(i, "ashlar-marquee:before-pause", { target: i }) : $(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, l);
      return;
    }
    s._committed = r, c ? q(i, "ashlar-marquee:pause", { target: i }) : q(i, "ashlar-marquee:resume", { target: i });
  }
  j(t, e, o, "ashlar-marquee", {
    attributes: a
  });
})();
const ae = ["Ctrl", "Alt", "Shift", "Meta"], ss = {
  alt: "Alt",
  control: "Ctrl",
  ctrl: "Ctrl",
  meta: "Meta",
  command: "Meta",
  cmd: "Meta",
  option: "Alt",
  shift: "Shift",
  esc: "Escape",
  escape: "Escape",
  space: "Space",
  spacebar: "Space",
  enter: "Enter",
  return: "Enter",
  tab: "Tab",
  backspace: "Backspace",
  delete: "Delete",
  del: "Delete",
  insert: "Insert",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
  arrowup: "ArrowUp",
  up: "ArrowUp",
  arrowdown: "ArrowDown",
  down: "ArrowDown",
  arrowleft: "ArrowLeft",
  left: "ArrowLeft",
  arrowright: "ArrowRight",
  right: "ArrowRight"
};
function Ua(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = ss[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function Ha(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let o = "";
  for (let i = 0; i < n.length; i++) {
    const s = Ua(n[i]);
    if (!s) return "";
    if (ae.indexOf(s) !== -1) {
      a.add(s);
      continue;
    }
    if (o) return "";
    o = s;
  }
  if (!o) return "";
  const d = [];
  for (let i = 0; i < ae.length; i++)
    a.has(ae[i]) && d.push(ae[i]);
  return d.push(o), d.join("+");
}
function os(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let o = 0; o < n.length; o++) {
    const d = Ha(n[o]);
    d && a.indexOf(d) === -1 && a.push(d);
  }
  return a;
}
function ls(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : Ha(a ? a + "+" + n : n);
}
function cs(t) {
  if (!t) return "";
  const e = Ua(t.key);
  if (!e || ae.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function ds(t) {
  if (!t || !t.tagName) return null;
  const e = String(t.tagName).toLowerCase();
  if (e === "button" || e === "a" && t.hasAttribute && t.hasAttribute("href")) return "click";
  if (e === "input" || e === "textarea" || e === "select" || t.isContentEditable) return "focus";
  if (t.hasAttribute && t.hasAttribute("contenteditable")) {
    const n = t.getAttribute("contenteditable");
    if (n === "" || String(n).toLowerCase() !== "false") return "focus";
  }
  return null;
}
function us(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const o = String(e.tagName || "").toLowerCase();
  return o === "button" ? a === "Enter" || a === "Space" : o === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", o = "data-ashlar-key-modifier", d = "data-ashlar-key-for", i = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(_) {
    const A = _[e];
    if (A) {
      if (!_.hasAttribute(t)) {
        A.destroy();
        return;
      }
      A.sync();
    }
  }
  function l(_) {
    const A = _[i];
    A && !_.hasAttribute(d) && A.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: s, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: s, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: s, description: "Permits shortcut execution even when focused inside an editable input" }
  }, c = {
    "data-ashlar-key-for": { type: "string", effect: l, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, h = /* @__PURE__ */ new Set();
  let m = null;
  function u() {
    m || (m = function(_) {
      if (_.defaultPrevented || _.isComposing || _.repeat) return;
      const A = cs(_);
      if (!A) return;
      const k = ti(_.target), I = document.querySelectorAll("[" + t + "], [" + d + "]");
      let y = null, w = !1, T = !1;
      for (let E = 0; E < I.length; E++) {
        const C = I[E], S = C[e] || C[i];
        if (!S || !S.matches(A) || k && !S.allowsInput()) continue;
        const x = S.resolveTarget(), R = ds(x);
        if (!(!R || !ei(x, R))) {
          if (us(_, x, R, A)) {
            T = !0;
            continue;
          }
          y ? w = !0 : y = { host: C, target: x, action: R };
        }
      }
      if (T || !y) return;
      w && W('[ashlar-key] Duplicate active shortcut "' + A + '"; first DOM match wins.');
      const L = {
        source: y.host,
        target: y.target,
        action: y.action,
        key: A,
        event: _
      };
      $(y.host, "ashlar-key:before-trigger", L).defaultPrevented || (_.preventDefault(), y.target[y.action](), q(y.host, "ashlar-key:trigger", L));
    }, document.addEventListener("keydown", m));
  }
  function f() {
    h.size > 0 || !m || (document.removeEventListener("keydown", m), m = null);
  }
  function b(_) {
    return this.dom = _, this.shortcuts = [], h.add(this), this.sync(), u(), this;
  }
  b.prototype.sync = function() {
    this.shortcuts = os(this.dom.getAttribute(t));
  }, b.prototype.matches = function(_) {
    return this.shortcuts.indexOf(_) !== -1;
  }, b.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, b.prototype.resolveTarget = function() {
    const _ = this.dom.getAttribute(n);
    return _ ? p(_, n) : this.dom;
  }, b.prototype.destroy = function() {
    this.dom[e] && (h.delete(this), delete this.dom[e], f());
  };
  function g(_) {
    return this.dom = _, h.add(this), u(), this;
  }
  g.prototype._modifierContext = function() {
    return this.dom.closest("[" + o + "], [data-ashlar-key-map]");
  }, g.prototype.shortcut = function() {
    const _ = this._modifierContext(), A = _ && (_.getAttribute(o) || _.getAttribute("data-ashlar-key-map")) || "";
    return ls(A, this.dom.textContent);
  }, g.prototype.matches = function(_) {
    return this.shortcut() === _;
  }, g.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const _ = this._modifierContext();
    return !!(_ && _.hasAttribute(a));
  }, g.prototype.resolveTarget = function() {
    return p(this.dom.getAttribute(d), d);
  }, g.prototype.destroy = function() {
    this.dom[i] && (h.delete(this), delete this.dom[i], f());
  };
  function p(_, A) {
    if (!_) return null;
    try {
      const k = document.querySelector(_) || document.getElementById(_);
      return k || W("[ashlar-key] Target not found for " + A + ' selector or ID "' + _ + '".'), k;
    } catch {
      const I = document.getElementById(_);
      return I || (W("[ashlar-key] Invalid " + A + ' selector "' + _ + '".'), null);
    }
  }
  j(t, e, b, "ashlar-key", {
    attributes: r
  }), j(d, i, g, "ashlar-key-for", {
    attributes: c
  });
})();
function hs(t, e, n = 100) {
  if (e != null && e !== "") {
    const a = parseFloat(String(e));
    if (!isNaN(a) && a > 0) return a;
  }
  if (t != null && t !== "") {
    const a = parseFloat(String(t));
    if (!isNaN(a) && a > 0) return a;
  }
  return n;
}
(function() {
  const t = "[data-ashlar-progress]", e = "ashlarProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const s = i[e];
    s && d.call(s);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function o(i) {
    return this.dom = i, this._parentObserver = null, d.call(this), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function d() {
    const i = this.dom.getAttribute("data-ashlar-progress"), s = this.dom.parentElement, l = s ? s.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), c = hs(r, l, 100), h = ca(i, c);
    this.dom.style.width = h.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(h.min)), this.dom.setAttribute("aria-valuemax", String(h.max)), this.dom.setAttribute("aria-valuenow", String(h.clampedValue)), q(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: h.value,
      max: h.max,
      percentage: h.percentage
    });
  }
  j(
    t,
    e,
    o,
    "ashlar-progress",
    {
      attributes: a
    }
  ), Ut(["data-ashlar-progress-max"], function(i) {
    const s = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let l = 0; l < s.length; l++) {
      const r = s[l][e];
      r && d.call(r);
    }
  });
})();
function Ka(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function fs(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let o = 0; o < a.length; o++) {
    const d = e[a[o]];
    let i = "";
    if (d.col !== null && d.col !== void 0 ? i = t[d.col] || "" : d.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(d.attr) || ""), !Ve(i, d.values))
      return !1;
  }
  return !0;
}
function gr(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const o = e.getAttribute("data-ashlar-filter-col");
    if (o !== null && !isNaN(parseInt(o, 10)))
      return parseInt(o, 10);
    if (typeof e.closest == "function") {
      const d = e.closest("th");
      if (d && typeof d.cellIndex == "number")
        return d.cellIndex;
      const i = e.closest("[data-ashlar-popover], [id]");
      if (i && i.id) {
        const s = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (s && typeof s.querySelector == "function") {
          const l = s.querySelector('[data-ashlar-popover-for="' + i.id + '"]');
          if (l && typeof l.closest == "function") {
            const r = l.closest("th");
            if (r && typeof r.cellIndex == "number")
              return r.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const o = t.querySelectorAll("thead th, tr:first-child th"), d = String(n).trim().toLowerCase();
    for (let i = 0; i < o.length; i++) {
      const s = o[i], l = s.getAttribute("data-ashlar-table-filter-col") || s.getAttribute("data-ashlar-filter-col") || s.getAttribute("data-ashlar-filter-key") || s.getAttribute("data-ashlar-table-col") || s.getAttribute("data-ashlar-col") || s.getAttribute("data-ashlar-field");
      if (l && l.trim().toLowerCase() === d)
        return typeof s.cellIndex == "number" ? s.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, s = i && i.id || e.id || null;
      if (s)
        for (let l = 0; l < o.length; l++) {
          const r = o[l];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + s + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : l;
        }
    }
    for (let i = 0; i < o.length; i++) {
      const s = o[i], r = Array.from(s.childNodes || []).filter((h) => h.nodeType === 3), c = (r.length > 0 ? r.map((h) => h.textContent.trim()).join(" ") : s.textContent || "").trim().toLowerCase();
      if (c && c === d)
        return typeof s.cellIndex == "number" ? s.cellIndex : i;
    }
  }
  return null;
}
function ps(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    !e && o.key && (e = o.key), o.checked && !o.isReset && o.value && n.push(o.value);
  }
  return { key: e, values: n };
}
function ms(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function _r(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
const za = "..";
function Cn(t) {
  return t == null ? "" : String(t).trim();
}
function gs(t, e) {
  const n = Cn(t), a = Cn(e);
  return !n && !a ? null : n + za + a;
}
function te(t) {
  const e = { min: "", max: "" };
  if (!t || typeof t != "string") return e;
  const n = t.split(za);
  return n.length !== 2 ? e : { min: n[0].trim(), max: n[1].trim() };
}
function yr(t, e) {
  const n = Cn(t);
  if (!n) return null;
  if (e === "date") {
    const o = rt(n);
    return o ? new Date(o.getFullYear(), o.getMonth(), o.getDate()).getTime() : null;
  }
  const a = Number(n);
  return Number.isFinite(a) ? a : null;
}
function _s(t, e, n, a, o) {
  let d = yr(t, n), i = yr(e, n);
  if (d !== null && i !== null && d > i) {
    const r = d;
    d = i, i = r;
  }
  if (n === "date") {
    const r = a === "ms" ? 1 : 1e3;
    let c = "";
    if (i !== null) {
      const h = new Date(i), m = new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1).getTime();
      c = String(Math.floor(m / r) - 1);
    }
    return { min: d === null ? "" : String(Math.floor(d / r)), max: c };
  }
  const s = Number.isFinite(o) && o > 0 ? o : 1, l = (r) => r === null ? "" : String(Number((r * s).toPrecision(15)));
  return { min: l(d), max: l(i) };
}
function ys(t, e, n, a) {
  const o = t || { key: e, values: ["", ""], state: null }, d = o.key !== e || Ka(o.values, n), i = o.values[0] !== "" || o.values[1] !== "";
  return {
    changed: d || o.state !== a,
    boundsChanged: d,
    reset: d && i && n[0] === "" && n[1] === ""
  };
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", o = "data-ashlar-filter-hide", d = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", s = "data-ashlar-hash", l = "data-ashlar-query", r = "data-ashlar-filter-values", c = "data-ashlar-filter-target", h = "data-ashlar-filter-range", m = "data-ashlar-filter-unit", u = "data-ashlar-filter-scale", f = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function b(S, x) {
    return S.hasAttribute(x) ? S.getAttribute(x) === "date" ? "date" : "number" : null;
  }
  const g = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: Y, fallback: null, effect: C, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: C, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: C, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: C, description: "Encoded active filter values, present only while the root is active (checkbox root: comma-joined; range root: min..max in typed units)" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" },
    "data-ashlar-filter-range": { prop: "rangeType", type: "enum", values: ["number", "date"], fallback: "number", read: b, effect: C, description: "Marks a range root whose two inputs are named field[min] and field[max]; value sets how typed bounds are read" },
    "data-ashlar-filter-unit": { prop: "rangeUnit", type: "enum", values: ["s", "ms"], fallback: "s", effect: C, description: "Timestamp unit of the record field for a date range" },
    "data-ashlar-filter-scale": { prop: "rangeScale", type: "float", fallback: 1, effect: C, description: "Multiplier from typed value to record value for a number range (1048576 for MB to bytes)" }
  }, p = Z(g);
  function _(S) {
    if (!S.hasAttribute(l)) return null;
    const x = S.getAttribute(l);
    if (x && x.trim() !== "") return x.trim();
    const R = S.getAttribute(i);
    if (R && isNaN(parseInt(R, 10))) return R.trim();
    const O = S.querySelector("[" + n + "]");
    if (O) {
      const N = O.getAttribute(n);
      if (N && N.trim() !== "") return N.trim();
    }
    const M = w(S).field;
    return M || Mt(S, "filter");
  }
  function A(S) {
    return S.hasAttribute(d) || !S.getAttribute(a);
  }
  function k(S) {
    const x = S.dom.querySelectorAll("[" + n + "]"), R = [];
    for (let M = 0; M < x.length; M++) {
      const N = x[M];
      R.push({
        key: N.getAttribute(n),
        value: N.getAttribute(a) || "",
        checked: N.checked,
        isReset: A(N)
      });
    }
    const O = ps(R);
    return { key: O.key, values: O.values, targetId: S.targetId };
  }
  function I(S, x, R) {
    const O = S.querySelectorAll("[" + n + "]"), M = Array.isArray(R) && R.length > 0;
    for (let N = 0; N < O.length; N++) {
      const U = O[N];
      A(U) ? U.checked = !M : M && U.getAttribute(n) === x && R.indexOf(U.getAttribute(a)) !== -1 ? U.checked = !0 : U.checked = !1;
    }
  }
  function y(S) {
    const x = { field: null, min: null, max: null }, R = S.querySelectorAll("[name]");
    for (let O = 0; O < R.length; O++) {
      const M = je(R[O].getAttribute("name"));
      M && (x.field === null && (x.field = M.field), M.field === x.field && (x[M.bound] = R[O]));
    }
    return x;
  }
  function w(S) {
    const x = y(S), R = (O) => O ? String(O.value || "").trim() : "";
    return { field: x.field, min: R(x.min), max: R(x.max) };
  }
  function T(S, x) {
    const R = y(S.dom);
    S._writingRange = !0;
    try {
      R.min && R.min.value !== x.min && (R.min.value = x.min), R.max && R.max.value !== x.max && (R.max.value = x.max);
    } finally {
      S._writingRange = !1;
    }
  }
  function L(S) {
    this.dom = S, J(this, S, p);
    const x = S.getAttribute(i);
    this.colIndex = x !== null ? parseInt(x, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = Tt(S, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = _(S), this.queryEnabled = !!this.queryParam;
    const R = this, O = Pt(function() {
      R._destroyed || R._render();
    });
    this._queueRender = O;
    const M = Pt(function() {
      !R._destroyed && !R._delegated && R._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = M;
    function N() {
      if (!R.targetId) return;
      const H = document.getElementById(R.targetId);
      H && !H.hasAttribute(c) && H.setAttribute(c, R.targetId);
    }
    if (this._ensureTargetMarked = N, N(), ut(function() {
      R._destroyed || N();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (R._destroyed || !R.hashEnabled) return;
      if (R.dom.hasAttribute(h)) {
        T(R, te(st(R.nsKey))), R._render();
        return;
      }
      const H = st(R.nsKey), B = gn(H);
      B && B.key && B.values.length > 0 ? I(R.dom, B.key, B.values) : I(R.dom, null, []), R._render();
    }, this._onPopState = function() {
      if (R._destroyed || !R.queryEnabled) return;
      if (R.dom.hasAttribute(h)) {
        T(R, te(At(R.queryParam))), R._render();
        return;
      }
      const H = At(R.queryParam), B = bn(H), K = R.dom.querySelector("[" + n + "]"), G = K ? K.getAttribute(n) : R.queryParam;
      I(R.dom, G, B), R._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), S.hasAttribute(h)) {
      let H = te(this.hashEnabled ? st(this.nsKey) : this.queryEnabled ? At(this.queryParam) : null);
      !H.min && !H.max && (H = te(S.getAttribute(r))), (H.min || H.max) && T(this, H);
      const B = w(S);
      return (B.min || B.max || S.hasAttribute(r)) && ut(function() {
        R._destroyed || R._render();
      }), this;
    }
    let U = !1;
    if (this.hashEnabled) {
      const H = st(this.nsKey), B = gn(H);
      B && B.key && B.values.length > 0 && (I(S, B.key, B.values), ut(function() {
        R._destroyed || R._render();
      }), U = !0);
    } else if (this.queryEnabled) {
      const H = At(this.queryParam), B = bn(H);
      if (B.length > 0) {
        const K = S.querySelector("[" + n + "]"), G = K ? K.getAttribute(n) : R.queryParam;
        I(S, G, B), ut(function() {
          R._destroyed || R._render();
        }), U = !0;
      }
    }
    if (!U) {
      const H = _r(S.getAttribute(r));
      if (H.length > 0) {
        const B = S.querySelector("[" + n + "]"), K = B ? B.getAttribute(n) : null;
        K && (I(S, K, H), ut(function() {
          R._destroyed || R._render();
        }), U = !0);
      }
    }
    if (!U) {
      const H = S.querySelectorAll("[" + n + "]");
      for (let B = 0; B < H.length; B++)
        if (H[B].checked && !A(H[B])) {
          ut(function() {
            R._destroyed || R._render();
          }), U = !0;
          break;
        }
    }
    if (!U && S.hasAttribute(r)) {
      const H = k(this);
      this._lastSnapshot = { key: H.key, values: H.values.slice() }, S.removeAttribute(r);
    }
    return this;
  }
  L.prototype._attachHandlers = function() {
    const S = this;
    this._onDomChange = function(x) {
      if (S.dom.hasAttribute(h)) {
        S._writingRange || S._queueRender();
        return;
      }
      const R = x.target;
      if (!R || !R.hasAttribute || !R.hasAttribute(n)) return;
      const O = Array.from(S.dom.querySelectorAll("[" + n + "]"));
      if (A(R)) {
        for (let M = 0; M < O.length; M++)
          A(O[M]) || (O[M].checked = !1);
        R.checked = !0, S._queueRender();
        return;
      }
      if (R.checked) {
        for (let N = 0; N < O.length; N++)
          A(O[N]) && (O[N].checked = !1);
        let M = !1;
        for (let N = 0; N < O.length; N++)
          if (A(O[N])) {
            M = !0;
            break;
          }
        if (M) {
          let N = !0;
          for (let U = 0; U < O.length; U++)
            if (!A(O[U]) && !O[U].checked) {
              N = !1;
              break;
            }
          if (N)
            for (let U = 0; U < O.length; U++)
              A(O[U]) ? O[U].checked = !0 : O[U].checked = !1;
        }
      } else {
        let M = !1;
        for (let N = 0; N < O.length; N++)
          if (!A(O[N]) && O[N].checked) {
            M = !0;
            break;
          }
        if (!M)
          for (let N = 0; N < O.length; N++)
            A(O[N]) && (O[N].checked = !0);
      }
      S._queueRender();
    }, this._onDomInput = function() {
      S.dom.hasAttribute(h) && !S._writingRange && S._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange), this.dom.addEventListener("input", this._onDomInput);
  }, L.prototype._render = function() {
    if (this.dom.hasAttribute(h)) {
      this._renderRange();
      return;
    }
    const S = this, x = k(this), R = ms(x.values);
    R ? this.dom.getAttribute(r) !== R && this.dom.setAttribute(r, R) : this.dom.hasAttribute(r) && this.dom.removeAttribute(r);
    const O = this._lastSnapshot;
    if (!(!O || O.key !== x.key || Ka(O.values, x.values))) return;
    x.key === null || x.values.length;
    const N = document.getElementById(S.targetId), U = {
      key: x.key,
      values: x.values.slice(),
      targetId: S.targetId
    };
    q(S.dom, "ashlar-filter:change", U);
    let H = !1;
    N && N !== S.dom && $(N, "ashlar-filter:change", U).defaultPrevented && (H = !0);
    const B = O && O.values.length > 0, K = x.values.length === 0;
    if (B && K) {
      const G = { targetId: S.targetId };
      q(S.dom, "ashlar-filter:reset", G), N && N !== S.dom && q(N, "ashlar-filter:reset", G);
    }
    if (this._lastSnapshot = { key: x.key, values: x.values.slice() }, this.hashEnabled) {
      const G = ia(x.key, x.values);
      ft(this.nsKey, G);
    } else if (this.queryEnabled) {
      const G = oa(x.values), X = this.queryParam || x.key;
      X && le(X, G);
    }
    this._delegated = H, !H && S._applyDomFilter(N);
  }, L.prototype._renderRange = function() {
    const S = w(this.dom), x = _s(S.min, S.max, this.rangeType, this.rangeUnit, this.rangeScale), R = gs(x.min === "" ? "" : S.min, x.max === "" ? "" : S.max);
    if (R === null ? this.dom.hasAttribute(r) && this.dom.removeAttribute(r) : this.dom.getAttribute(r) !== R && this.dom.setAttribute(r, R), !S.field) return;
    const O = [x.min, x.max], M = ys(this._lastSnapshot, S.field, O, R);
    if (M.changed) {
      if (this._lastSnapshot = { key: S.field, values: O, state: R }, M.boundsChanged) {
        const N = document.getElementById(this.targetId), U = N && N !== this.dom;
        let H = !1;
        const B = [["min", x.min], ["max", x.max]];
        for (let K = 0; K < B.length; K++) {
          const G = { key: S.field + "[" + B[K][0] + "]", values: B[K][1] === "" ? [] : [B[K][1]], targetId: this.targetId };
          q(this.dom, "ashlar-filter:change", G), U && $(N, "ashlar-filter:change", G).defaultPrevented && (H = !0);
        }
        if (M.reset) {
          const K = { targetId: this.targetId };
          q(this.dom, "ashlar-filter:reset", K), U && q(N, "ashlar-filter:reset", K);
        }
        U && !H && !this._rangeWarned && (this._rangeWarned = !0, W('[ashlar-filter] Range filter "' + S.field + '" needs a data-store source bound to an ashlar-data-coordinator; "' + this.targetId + '" did not claim it.', this.dom));
      }
      this.hashEnabled ? ft(this.nsKey, R) : this.queryEnabled && le(this.queryParam, R);
    }
  }, L.prototype._applyDomFilter = function(S) {
    const x = S || document.getElementById(this.targetId);
    if (!x) return;
    const R = k(this), O = R.key === null || R.values.length === 0, M = x.tagName === "TABLE" ? x : x.querySelector ? x.querySelector("table") : null;
    if (M)
      this._filterTableRows(R, M);
    else {
      const N = x.children;
      for (let U = 0; U < N.length; U++) {
        const H = N[U], B = O ? null : H.getAttribute("data-" + R.key), K = !O && B !== null && !Ve(B, R.values), G = H.hasAttribute(o);
        K && !G ? H.setAttribute(o, "true") : !K && G && H.removeAttribute(o);
      }
    }
  };
  function v(S) {
    if (!S) return "";
    const x = S.querySelector ? S.querySelector("[data-ashlar-value]") : null;
    return St(x || S);
  }
  function E(S) {
    return !!(!S || typeof S != "object" || S.tagName === "TEMPLATE" || typeof S.hasAttribute == "function" && (S.hasAttribute("data-ashlar-sort-exclude") || S.hasAttribute("data-ashlar-table-empty") || S.hasAttribute("hidden")) || S.classList && S.classList.contains("hidden") || S.style && S.style.display === "none");
  }
  L.prototype._filterTableRows = function(S, x) {
    if (!x) {
      const H = document.getElementById(this.targetId);
      if (!H || (x = H.tagName === "TABLE" ? H : H.querySelector ? H.querySelector("table") : null, !x)) return;
    }
    const R = gr(x, this.dom, S.key, this.colIndex), O = S.key || this.dom.getAttribute("data-ashlar-filter-key") || (R !== null ? "col" + R : "attr-filter"), M = S.values;
    f.has(x) || f.set(x, {});
    const N = f.get(x);
    O && M.length > 0 ? N[O] = {
      col: R,
      values: M.slice(),
      attr: "data-" + O
    } : O && delete N[O];
    const U = x.tBodies;
    for (let H = 0; H < U.length; H++) {
      const B = U[H].rows;
      for (let K = 0; K < B.length; K++) {
        const G = B[K];
        if (E(G)) continue;
        const X = {};
        for (let bt = 0; bt < G.cells.length; bt++)
          X[bt] = v(G.cells[bt]);
        const nt = !fs(X, N, G), ot = G.hasAttribute(o);
        nt && !ot ? G.setAttribute(o, "true") : !nt && ot && G.removeAttribute(o);
      }
    }
  }, L.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const S = document.getElementById(this.targetId);
    if (S) {
      const x = S.tagName === "TABLE" ? S : S.querySelector ? S.querySelector("table") : null;
      if (x && !this.dom.hasAttribute(h) && f.has(x)) {
        const R = f.get(x), O = gr(x, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), M = this.dom.getAttribute("data-ashlar-filter-key") || (O !== null ? "col" + O : this.colIndex !== null ? "col" + this.colIndex : null);
        M && R[M] && (delete R[M], this._filterTableRows({ key: null, values: [] }, x)), Object.keys(R).length === 0 && f.delete(x);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && S.removeAttribute(c);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this._onDomInput && (this.dom.removeEventListener("input", this._onDomInput), delete this._onDomInput), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function C(S, x) {
    const R = S[e];
    if (!(!R || R._destroyed))
      if (x === s)
        R.hashEnabled && R._onHashChange && window.removeEventListener("hashchange", R._onHashChange), R.nsKey = Tt(S, "filter"), R.hashEnabled = !!R.nsKey, R.hashEnabled && window.addEventListener("hashchange", R._onHashChange);
      else if (x === l)
        R.queryEnabled && R._onPopState && window.removeEventListener("popstate", R._onPopState), R.queryParam = _(S), R.queryEnabled = !!R.queryParam, R.queryEnabled && window.addEventListener("popstate", R._onPopState);
      else if (x === r) {
        if (S.hasAttribute(h)) {
          T(R, te(S.getAttribute(r))), R._render();
          return;
        }
        const O = _r(S.getAttribute(r)), M = S.querySelector("[" + n + "]"), N = M ? M.getAttribute(n) : null;
        N ? (I(S, N, O), R._render()) : S.hasAttribute(r) && S.removeAttribute(r);
      } else x === h || x === m || x === u ? R._render() : x === t && (R.targetId = S.getAttribute(t) || null, R._ensureTargetMarked(), R._render());
  }
  j(t, e, L, "ashlar-filter", {
    attributes: g,
    subtreeQuery: "[" + t + "], [" + c + "]",
    onSubtreeChange: function(S, x) {
      if (x.addedNodes.length === 0 && x.removedNodes.length === 0) return;
      let R = null, O = null;
      if (S.hasAttribute(c) ? (O = S, R = S.getAttribute(c) || S.id) : S.hasAttribute(t) && (R = S.getAttribute(t), O = R ? document.getElementById(R) : null), !R || !O) return;
      const M = document.querySelectorAll("[" + t + '="' + R + '"]');
      for (let N = 0; N < M.length; N++) {
        const U = M[N][e];
        U && !U._destroyed && !U._delegated && k(U).values.length > 0 && U._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(S) {
        return !!Tt(S, "filter") || !!_(S);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", o = "data-ashlar-search-items", d = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", s = "data-ashlar-search-hide", l = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-search": { type: "string", effect: I, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: I, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: I, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: Y, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, h = Z(c);
  function m(y) {
    const w = Tt(y, "search");
    if (w) return w;
    if (y.id) {
      const T = document.querySelector("[" + n + '="' + y.id + '"]');
      if (T) {
        const L = Tt(T, "search");
        if (L) return L;
      }
    }
    return null;
  }
  function u(y) {
    const w = Mt(y, "search");
    if (w) return w;
    if (y.id) {
      const T = document.querySelector("[" + n + '="' + y.id + '"]');
      if (T) {
        const L = Mt(T, "search");
        if (L) return L;
      }
    }
    return null;
  }
  function f(y) {
    return y.matches("input, textarea") ? y : y.querySelector("input, textarea");
  }
  function b(y, w) {
    const T = y.childNodes;
    for (let L = 0; L < T.length; L++) {
      const v = T[L];
      if (v.nodeType === 3) {
        w.push(v.nodeValue);
        continue;
      }
      v.nodeType === 1 && (v.hasAttribute(i) || b(v, w));
    }
  }
  function g(y) {
    if (y._ashlarSearchText !== void 0) return y._ashlarSearchText;
    const w = [];
    b(y, w);
    const T = xi(w);
    return y._ashlarSearchText = T, T;
  }
  function p(y, w) {
    if (!y.id) return;
    const T = document.querySelectorAll("[" + n + '="' + y.id + '"]');
    for (const L of T) {
      const v = f(L);
      v && v.value !== w && (v.value = w);
    }
  }
  function _(y) {
    this.dom = y, this.term = y.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const w = this;
    return this.nsKey = m(y), this.hashEnabled = !!this.nsKey, this.queryParam = u(y), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Pt(function() {
      !w._destroyed && !w._delegated && w._applyDomFilter();
    }), this._onHashChange = function() {
      if (w._destroyed || !w.hashEnabled) return;
      const T = st(w.nsKey), L = w.dom.getAttribute(t) || "";
      T !== null && T !== L ? w.dom.setAttribute(t, T) : T === null && L !== "" && w.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (w._destroyed || !w.queryEnabled) return;
      const T = At(w.queryParam) || "", L = w.dom.getAttribute(t) || "";
      T !== L && w.dom.setAttribute(t, T);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), ut(function() {
      if (!w._destroyed) {
        if (w.hashEnabled) {
          const T = st(w.nsKey);
          if (T !== null && T !== w.term) {
            w.term = T, w.dom.setAttribute(t, T), p(w.dom, T), w._apply();
            return;
          }
        } else if (w.queryEnabled) {
          const T = At(w.queryParam);
          if (T !== null && T !== w.term) {
            w.term = T, w.dom.setAttribute(t, T), p(w.dom, T), w._apply();
            return;
          }
        }
        ne(w.term) && (p(w.dom, w.term), w._apply());
      }
    }), this;
  }
  _.prototype._apply = function() {
    const y = this.dom, w = ne(this.term), T = vn(w);
    this.hashEnabled ? ft(this.nsKey, this.term ? this.term : null) : this.queryEnabled && le(this.queryParam, this.term ? this.term : null);
    const L = Li(y.getAttribute(d)), v = $(y, "ashlar-search:change", {
      term: w,
      tokens: T,
      targetId: y.id,
      fields: L
    });
    this._delegated = v.defaultPrevented, !v.defaultPrevented && this._applyDomFilter(T);
  }, _.prototype._applyDomFilter = function(y) {
    const w = this.dom, T = y !== void 0 ? y : vn(ne(this.term)), L = w.getAttribute(o), v = L ? w.querySelectorAll(L) : w.children;
    for (let E = 0; E < v.length; E++) {
      const C = v[E];
      if (C.hasAttribute(i)) {
        C.hasAttribute(s) && C.removeAttribute(s);
        continue;
      }
      const S = T.length > 0 && !da(g(C), T), x = C.hasAttribute(s);
      S && !x ? C.setAttribute(s, "true") : !S && x && C.removeAttribute(s);
    }
  }, _.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function A(y) {
    if (this.dom = y, J(this, y, h), this.input = f(y), this._attachHandler(), this.input && this.input.value.trim()) {
      const w = this;
      ut(function() {
        const T = document.getElementById(w.targetId);
        T && ((T.getAttribute(t) || "").trim() || w._write(w.input.value));
      });
    }
    return this;
  }
  A.prototype._write = function(y) {
    const w = document.getElementById(this.targetId);
    w && w.getAttribute(t) !== y && w.setAttribute(t, y);
  }, A.prototype._attachHandler = function() {
    if (!this.input) return;
    const y = this;
    this._onInput = function() {
      y._write(y.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, A.prototype.destroy = function() {
    this.dom[a] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[a]);
  };
  function k(y) {
    const w = y.getAttribute("data-ashlar-search-clear-for");
    if (w) {
      const C = document.getElementById(w), S = document.querySelector("[" + n + '="' + w + '"]'), x = S ? f(S) : null;
      return { target: C, input: x };
    }
    const T = y.closest("[" + t + "]");
    if (T) {
      const C = T.id ? document.querySelector("[" + n + '="' + T.id + '"]') : null, S = C ? f(C) : null;
      return { target: T, input: S };
    }
    const L = y.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (L) {
      const C = L.getAttribute("data-ashlar-table-source") || L.getAttribute("data-ashlar-list-source"), S = C ? document.getElementById(C) : null;
      if (S && S.hasAttribute(t)) {
        const x = document.querySelector("[" + n + '="' + C + '"]'), R = x ? f(x) : null;
        return { target: S, input: R };
      }
    }
    const v = y.closest("[" + n + "]");
    if (v) {
      const C = v.getAttribute(n), S = C ? document.getElementById(C) : null, x = f(v);
      return { target: S, input: x };
    }
    const E = y.parentElement;
    if (E) {
      const C = E.querySelector("[" + n + "]");
      if (C) {
        const S = C.getAttribute(n), x = S ? document.getElementById(S) : null, R = f(C);
        return { target: x, input: R };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(y) {
    const w = y.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!w) return;
    const T = k(w);
    !T.target && !T.input || (y.preventDefault(), T.input && (T.input.value = "", T.input.focus()), T.target && T.target.setAttribute(t, ""));
  });
  function I(y, w) {
    const T = y[e];
    if (!T || T._destroyed) return;
    if (w === l) {
      T._onHashChange && window.removeEventListener("hashchange", T._onHashChange), T.nsKey = m(y), T.hashEnabled = !!T.nsKey, T.hashEnabled && window.addEventListener("hashchange", T._onHashChange);
      return;
    }
    if (w === r) {
      T._onPopState && window.removeEventListener("popstate", T._onPopState), T.queryParam = u(y), T.queryEnabled = !!T.queryParam, T.queryEnabled && window.addEventListener("popstate", T._onPopState);
      return;
    }
    const L = y.getAttribute(t) || "";
    L !== T.term && (T.term = L, p(y, L), T._apply());
  }
  j(t, e, _, "ashlar-search", {
    attributes: c,
    onSubtreeChange: function(y, w) {
      const T = w.target;
      T && T._ashlarSearchText !== void 0 && delete T._ashlarSearchText, T && T.parentElement && T.parentElement._ashlarSearchText !== void 0 && delete T.parentElement._ashlarSearchText;
      const L = y[e];
      if (L && !L._destroyed && !L._delegated && ne(L.term) && (w.addedNodes.length > 0 || w.removedNodes.length > 0)) {
        for (let v = 0; v < w.addedNodes.length; v++) {
          const E = w.addedNodes[v];
          E._ashlarSearchText !== void 0 && delete E._ashlarSearchText;
        }
        L._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(y) {
        return !!m(y) || !!u(y);
      }
    }
  }), j(n, a, A, "ashlar-search-control");
})();
function xt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function bs(t) {
  const e = xt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function ws(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function vs(t, e, n, a) {
  const o = xt(t);
  if (o === "none") return () => 0;
  const d = o === "desc" ? -1 : 1, i = typeof a == "function" ? a : (s) => s;
  return function(s, l) {
    const r = i(s), c = i(l);
    return We(r, c, e, n) * d;
  };
}
function rn(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function As(t, e) {
  if (!t || typeof t != "object" || t.nodeType !== 1) return [];
  const n = e || (typeof t.getAttribute == "function" ? t.getAttribute("data-ashlar-sort-items") : null) || null;
  if (n && typeof t.querySelectorAll == "function")
    return Array.from(t.querySelectorAll(n));
  if (t.tagName === "TABLE") {
    const a = t.tBodies && t.tBodies.length ? t.tBodies[0] : typeof t.querySelector == "function" ? t.querySelector("tbody") : null;
    if (a)
      return Array.from(a.children || []);
    if (typeof t.querySelectorAll == "function")
      return Array.from(t.querySelectorAll("tbody tr, tr"));
  }
  return Array.from(t.children || []);
}
(function() {
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", o = "data-ashlar-sort-dir", d = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(f, b) {
    return f.getAttribute(b) || null;
  }
  const l = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: Y, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: s, effect: u, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: s, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: u, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: u, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: u, description: "URL query parameter name for sort state persistence" }
  }, r = Z(l), c = /* @__PURE__ */ new WeakMap();
  function h(f, b, g) {
    if (b) {
      const p = f.querySelector('[data-ashlar-field="' + b + '"]');
      return p ? St(p) : "";
    }
    return g != null && f.cells && f.cells[g] ? St(f.cells[g]) : St(f);
  }
  function m(f) {
    this.dom = f, J(this, f, r);
    const b = f.closest("th");
    this.column = !this.field && b ? b.cellIndex : null, this._state = xt(f.getAttribute(a)), f.hasAttribute(a) || f.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = Tt(f, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = Mt(f, "sort"), this.queryEnabled = !!this.queryParam;
    const g = this;
    this._onClick = function(_) {
      const A = _.target.closest("[" + o + "]");
      if (!A) return;
      const k = xt(A.getAttribute(o));
      g._apply(k);
    }, f.addEventListener("click", this._onClick), this._onSortChange = function(_) {
      if (g._destroyed || !_.detail) return;
      const A = g._resolveTarget();
      if (!(A && (_.target === A || A.contains(_.target)) || _.detail.targetId && _.detail.targetId === g.targetId)) return;
      if (ws(
        { field: g.field, column: g.column },
        { field: _.detail.field, column: _.detail.column }
      )) {
        const y = xt(_.detail.direction);
        y && f.getAttribute(a) !== y && (g._state = y, f.setAttribute(a, y), g._updateAriaSort(y));
        return;
      }
      f.getAttribute(a) !== "none" && (g._state = "none", f.setAttribute(a, "none"), g._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (g._destroyed || !g.hashEnabled) return;
      const _ = st(g.nsKey), A = mn(_);
      if (A)
        g.field !== null && A.fieldOrColumn === g.field || g.column !== null && String(g.column) === A.fieldOrColumn ? g._state !== A.direction && g._apply(A.direction, !0) : g._state !== "none" && (g._state = "none", f.setAttribute(a, "none"), g._updateAriaSort("none"));
      else if (g._state !== "none") {
        g._state = "none", f.setAttribute(a, "none"), g._updateAriaSort("none");
        const k = g._resolveTarget();
        k && ($(k, "ashlar-sort:change", {
          field: g.field,
          column: g.column,
          direction: "none",
          targetId: g.targetId
        }).defaultPrevented || g._defaultSort(k, "none"));
      }
    }, this._onPopState = function() {
      if (g._destroyed || !g.queryEnabled) return;
      const _ = At(g.queryParam), A = _n(), k = yn(_, A);
      if (k)
        g.field !== null && k.fieldOrColumn === g.field || g.column !== null && String(g.column) === k.fieldOrColumn ? g._state !== k.direction && g._apply(k.direction, !0) : g._state !== "none" && (g._state = "none", f.setAttribute(a, "none"), g._updateAriaSort("none"));
      else if (g._state !== "none") {
        g._state = "none", f.setAttribute(a, "none"), g._updateAriaSort("none");
        const I = g._resolveTarget();
        I && ($(I, "ashlar-sort:change", {
          field: g.field,
          column: g.column,
          direction: "none",
          targetId: g.targetId
        }).defaultPrevented || g._defaultSort(I, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let p = !1;
    if (this.hashEnabled) {
      const _ = st(this.nsKey), A = mn(_);
      A && ((g.field !== null && A.fieldOrColumn === g.field || g.column !== null && String(g.column) === A.fieldOrColumn) && ut(function() {
        g._destroyed || g._apply(A.direction, !0);
      }), p = !0);
    } else if (this.queryEnabled) {
      const _ = At(this.queryParam), A = _n(), k = yn(_, A);
      k && ((g.field !== null && k.fieldOrColumn === g.field || g.column !== null && String(g.column) === k.fieldOrColumn) && ut(function() {
        g._destroyed || g._apply(k.direction, !0);
      }), p = !0);
    }
    if (!p) {
      const _ = xt(f.getAttribute(a));
      _ && _ !== "none" && ut(function() {
        g._destroyed || g._apply(_, !0);
      });
    }
    return this;
  }
  m.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, m.prototype._updateAriaSort = function(f) {
    const b = this.dom.closest("th");
    b && b.setAttribute("aria-sort", bs(f));
  }, m.prototype._apply = function(f, b) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const k = this.dom.closest("th");
      k && k.cellIndex !== void 0 && (this.column = k.cellIndex);
    }
    const g = xt(f);
    this._state = g, this.dom.getAttribute(a) !== g && this.dom.setAttribute(a, g), this._updateAriaSort(g);
    const p = this._resolveTarget();
    if (!p) return;
    const _ = {
      field: this.field,
      column: this.column,
      direction: g,
      targetId: this.targetId
    };
    if (!b) {
      if (this.hashEnabled) {
        const k = aa(this.field !== null ? this.field : this.column, g);
        ft(this.nsKey, k);
      } else if (this.queryEnabled) {
        const k = sa(this.field !== null ? this.field : this.column, g);
        le(this.queryParam, k);
      }
    }
    $(p, "ashlar-sort:change", _).defaultPrevented || this._defaultSort(p, g);
  }, m.prototype._defaultSort = function(f, b) {
    const g = As(f, this.itemsSelector);
    if (!g.length) return;
    const p = g[0].parentNode, _ = g.filter(function(k) {
      return !rn(k);
    });
    if (!_.length) return;
    c.has(f) || c.set(f, _.slice());
    let A;
    if (b === "none") {
      const k = c.get(f) || _;
      c.delete(f), A = k.filter(function(I) {
        return I.parentNode === p && !rn(I);
      });
    } else {
      const k = this.field, I = this.column, y = _.map(function(v) {
        return { el: v, val: h(v, k, I) };
      }), w = ze(y.map(function(v) {
        return v.val;
      })), T = typeof Intl < "u" ? new Intl.Collator(tt(this.dom), { sensitivity: "base", numeric: !0 }) : null, L = vs(b, w, T, function(v) {
        return v.val;
      });
      y.sort(L), A = y.map(function(v) {
        return v.el;
      });
    }
    Bn(function() {
      const k = document.createDocumentFragment();
      let I = 0;
      for (let y = 0; y < g.length; y++) {
        const w = g[y];
        rn(w) ? k.appendChild(w) : I < A.length && k.appendChild(A[I++]);
      }
      p.appendChild(k);
    });
  }, m.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function u(f, b) {
    const g = f[e];
    if (!(!g || g._destroyed))
      if (b === n) {
        const p = f.closest("th");
        g.column = !g.field && p ? p.cellIndex : null;
      } else if (b === a) {
        const p = xt(f.getAttribute(a));
        p !== g._state && g._apply(p);
      } else b === d ? (g.hashEnabled && g._onHashChange && window.removeEventListener("hashchange", g._onHashChange), g.nsKey = Tt(f, "sort"), g.hashEnabled = !!g.nsKey, g.hashEnabled && window.addEventListener("hashchange", g._onHashChange)) : b === i && (g.queryEnabled && g._onPopState && window.removeEventListener("popstate", g._onPopState), g.queryParam = Mt(f, "sort"), g.queryEnabled = !!g.queryParam, g.queryEnabled && window.addEventListener("popstate", g._onPopState));
  }
  j(t, e, m, "ashlar-sort", {
    attributes: l,
    persist: {
      attr: a,
      hashActive: function(f) {
        return !!Tt(f, "sort") || !!Mt(f, "sort");
      }
    }
  });
})();
function Es(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let o = 0;
  if (Array.isArray(t))
    for (let s = 0; s < t.length; s++)
      a.has(t[s]) && o++;
  else
    o = a.size;
  const d = n > 0 && o === n, i = o > 0 && o < n;
  return { totalCount: n, selectedCount: o, isAllSelected: d, isIndeterminate: i };
}
function br(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function an(t, e, n) {
  const a = new Set(t);
  if (!Array.isArray(e)) return a;
  if (n)
    for (let o = 0; o < e.length; o++)
      e[o] != null && a.add(e[o]);
  else
    for (let o = 0; o < e.length; o++)
      a.delete(e[o]);
  return a;
}
function Wa(t) {
  return t.map(function(e) {
    return e > 0 ? "1" : "0";
  }).join("");
}
function Ss(t, e) {
  const n = t.filter(function(d) {
    return d > 0;
  });
  if (!n.length) return null;
  const a = n.reduce(function(d, i) {
    return d + i;
  }, 0), o = e > 0 && a <= e + 1;
  return {
    columns: Wa(t),
    cols: n.map(function(d) {
      return o ? (d / a * 100).toFixed(3) + "%" : d + "px";
    })
  };
}
function Ts(t, e, n) {
  const a = Wa(n);
  return a.indexOf("1") === -1 ? !1 : e !== t.width || a !== t.columns;
}
const wr = {};
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(v) {
    var E;
    (E = v[e]) == null || E._syncSource();
  }
  function s(v) {
    const E = v[e];
    E && (E._selectable ? E._enableSelection() : E._disableSelection());
  }
  function l(v) {
    const E = v[e];
    if (!E || !E.isDataDriven || v.getAttribute("data-ashlar-table-source") !== E._boundSource) return;
    const C = v.hasAttribute("data-ashlar-table-window");
    C && !E._windowed ? (clearTimeout(E._initialRequestTimer), E._queryGen++, E._data = [], E._filteredData = [], E._hasInitialSeed = !1, E._enterWindowedMode(), E._kickWindowInitial()) : !C && E._windowed ? (clearTimeout(E._initialRequestTimer), E._exitWindowedMode()) : C && E._cache.configure({ windowSize: E._windowSize });
  }
  function r(v) {
    const E = v[e];
    !E || !E._windowed || E._cache.configure({ pageSize: E._windowPage });
  }
  function c(v) {
    const E = v[e];
    !E || !E._windowed || E._cache.configure({ threshold: E._windowThreshold });
  }
  function h(v) {
    const E = v[e];
    !E || !E._windowed || !(E._declaredTotal >= 0) || E._cache.setGrandTotal(E._declaredTotal);
  }
  const m = {
    "data-ashlar-table": { prop: "name", type: "string", read: Y, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: Y, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: Rt, effect: s, description: "Enables row selection check controls" },
    "data-ashlar-table-sticky": { type: "boolean", fallback: !0, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
    "data-ashlar-table-row": { type: "marker", description: "Table row template element" },
    "data-ashlar-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ashlar-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ashlar-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ashlar-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ashlar-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ashlar-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ashlar-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ashlar-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: l, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ashlar-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Rows requested per page in windowed mode" },
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: c, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: h, description: "Declared unfiltered grand total for a windowed table" }
  }, u = Z(m), f = /* @__PURE__ */ Object.create(null);
  function b(v) {
    if (typeof Intl > "u") return null;
    const E = tt(v) || "";
    return f[E] ?? (f[E] = new Intl.Collator(E || void 0, { sensitivity: "base" }));
  }
  function g(v, E) {
    if (!v) return;
    if (E == null || isNaN(E)) {
      v.removeAttribute("data-ashlar-value"), "value" in v && v.tagName === "DATA" && (v.value = ""), v.ashlarNumber ? v.ashlarNumber.value = NaN : v.textContent = "";
      return;
    }
    const C = String(E);
    v.setAttribute("data-ashlar-value", C), "value" in v && v.tagName === "DATA" && (v.value = C), v.ashlarNumber ? v.ashlarNumber.value = E : v.textContent = C;
  }
  function p(v, E, C) {
    if (C === null) {
      if (!v.hasAttribute(E)) return;
      v.removeAttribute(E);
    } else {
      if (v.getAttribute(E) === C) return;
      v.setAttribute(E, C);
    }
    E === "value" && "value" in v && (v.value = C === null ? "" : C);
  }
  function _(v) {
    return v.id == null ? null : String(v.id);
  }
  function A(v) {
    const E = [];
    for (let C = v.firstElementChild; C; C = C.nextElementSibling)
      C._ashlarBindings && C._ashlarRecord && E.push(C);
    return E;
  }
  function k(v) {
    const E = $t();
    for (let C = 0; C < v.length; C++) {
      const S = v[C];
      S.style.display !== "none" && E.add(_(S._ashlarRecord), S);
    }
    return E;
  }
  function I(v) {
    const E = $t(), C = /* @__PURE__ */ new Map();
    for (let S = v.firstElementChild; S; S = S.nextElementSibling)
      S._ashlarHtml !== void 0 && (S._ashlarHtmlKey !== null ? E.add(S._ashlarHtmlKey, S) : S._ashlarRecord && C.set(S._ashlarRecord, S));
    return { keyed: E, unkeyed: C };
  }
  function y(v) {
    const E = document.createElement("tbody");
    return E.innerHTML = v.html, E.firstElementChild;
  }
  function w(v) {
    return v.offsetWidth;
  }
  function T(v) {
    const E = document.createElement("tr");
    E.className = "ashlar-table__spacer", E.setAttribute("aria-hidden", "true");
    const C = document.createElement("td");
    return C.setAttribute("colspan", v), C.style.padding = "0", C.style.border = "none", E.appendChild(C), E;
  }
  function L(v) {
    this.dom = v, this._authoredVisibility = /* @__PURE__ */ new Map(), J(this, v, u), this.table = v.querySelector("table"), this.tbody = v.querySelector("[data-ashlar-table-body]") || v.querySelector("tbody"), this.thead = v.querySelector("thead");
    const E = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = E ? Array.from(E.querySelectorAll("th")) : [], this._totalSpan = v.querySelector("[data-ashlar-table-total]"), this._filteredSpan = v.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._loadingIndicator = v.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && dt(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = v.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._lockedFor = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const C = this;
    return this._onSetSearch = function(S) {
      const x = (S.detail && S.detail.query != null ? S.detail.query : S.detail && S.detail.term != null ? S.detail.term : "").trim();
      if (C.isDataDriven)
        C.currentSearch = x, q(v, "ashlar-table:search", {
          table: C.name,
          query: C.currentSearch
        }), C._requestData();
      else {
        const R = x.toLowerCase();
        if (R === C._searchTerm) return;
        C._searchTerm = R, C._applyFilterAndSort(), C._vStart = -1, C._vEnd = -1, C._render(), C._updateFooter(), q(v, "ashlar-table:filter", {
          term: C._searchTerm,
          matched: C._filteredData.length,
          total: C._data.length
        });
      }
    }, v.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(S) {
      S.target !== v && S.target !== C.table || (S.preventDefault(), C._onSetSearch(S));
    }, v.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      C.isDataDriven ? (C.currentFilters = {}, C.currentSearch = "", q(v, "ashlar-table:clear-filters", { table: C.name }), C._requestData()) : (C._searchTerm = "", C._columnFilters = {}, C._applyFilterAndSort(), C._vStart = -1, C._vEnd = -1, C._render(), C._updateFooter(), q(v, "ashlar-table:filter", {
        term: "",
        matched: C._filteredData.length,
        total: C._data.length
      }));
    }, v.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      C._selectableActive && (C.selectedIds = an(C.selectedIds, Array.from(C.selectedIds), !1), C.selectedCount = 0, C._restoreSelection(), C._updateFooter(), q(v, "ashlar-table:select", { table: C.name, selectedIds: C.selectedIds, count: 0 }));
    }, v.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  L.prototype._bindSourceMode = function(v) {
    const E = this, C = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, C.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(S) {
      const x = S.detail || {};
      if (C.getAttribute("data-ashlar-table-source") !== E._boundSource || Vt(E, x)) return;
      const R = x.data || [], O = x.total != null ? x.total : R.length;
      if (E._hasInitialSeed && !E.isLoaded && R.length === 0 && O === 0)
        return;
      const M = typeof x.search == "string" ? x.search : E.currentSearch;
      if (E._windowed) {
        E._cache.ingest(x) && (E._resultSearch = M, C.classList.remove("ashlar-table--loading"), C.setAttribute("aria-busy", "false"), E._loadingIndicator && dt(E._authoredVisibility, E._loadingIndicator, !0));
        return;
      }
      E._resultSearch = M, E._data = R, E._lastTotal = O, E._lastFiltered = x.filtered != null ? x.filtered : E._data.length, E.totalCount = E._lastTotal, E.visibleCount = E._lastFiltered, E.isLoaded = !0, E._initialLoaded = !0, E._hasInitialSeed = !1, C.classList.remove("ashlar-table--loading"), C.setAttribute("aria-busy", "false"), E._loadingIndicator && dt(E._authoredVisibility, E._loadingIndicator, !0), E._vStart = -1, E._vEnd = -1, E._applyFilterAndSort(), E._render(), E._updateFooter(), q(C, "ashlar-table:rendered", {
        table: E.name,
        total: E.totalCount,
        visible: E.visibleCount
      });
    }, C.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(S) {
      if (C.getAttribute("data-ashlar-table-source") !== E._boundSource || Vt(E, S.detail)) return;
      const x = !!(S.detail && S.detail.loading);
      x && E._windowed && E._initialLoaded || (C.classList.toggle("ashlar-table--loading", x), C.setAttribute("aria-busy", x ? "true" : "false"), x && !E._initialLoaded && (E.isLoaded = !1, E._showLoadingState()), E._loadingIndicator && dt(E._authoredVisibility, E._loadingIndicator, !(x && E._initialLoaded)));
    }, C.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      E._windowed && E._cache.revalidate();
    }, C.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(S) {
      C.getAttribute("data-ashlar-table-source") !== E._boundSource || Vt(E, S.detail) || E._windowed && E._cache.release(S.detail && S.detail.offset);
    }, C.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      E._windowed && E._requestData();
    }, C.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(S) {
      !S.detail || S.detail.field == null || (S.preventDefault(), E.currentSort = S.detail.direction === "none" ? null : { field: S.detail.field, direction: S.detail.direction }, E._requestData());
    }, C.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(S) {
      if (S.target.closest("[data-ashlar-table-row-select]") || S.target.closest("[data-ashlar-table-row-action]") || S.target.closest("a") || S.target.closest("button") || S.ctrlKey || S.metaKey || S.button === 1) return;
      const x = S.target.closest("[data-ashlar-table-row]");
      if (!x) return;
      const R = x.getAttribute("data-ashlar-table-row-id"), O = x._ashlarRecord || {};
      q(C, "ashlar-table:row-click", {
        table: E.name,
        id: R,
        record: O
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(S) {
      const x = S.target.closest("[data-ashlar-table-row-action]");
      if (!x) return;
      const R = x.closest("[data-ashlar-table-row]");
      if (!R) return;
      const O = x.getAttribute("data-ashlar-table-row-action"), M = R.getAttribute("data-ashlar-table-row-id"), N = R._ashlarRecord || {};
      q(C, "ashlar-table:row-action", {
        table: E.name,
        id: M,
        action: O,
        record: N
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), v && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), C.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!E.dom[e] || !document.contains(E.dom) || C.getAttribute("data-ashlar-table-source") !== E._boundSource)) {
        if (E._windowed) {
          E._kickWindowInitial();
          return;
        }
        q(C, "ashlar-table:request-data", {
          queryGen: E._queryGen,
          table: E.name,
          sort: E.currentSort,
          filters: E.currentFilters,
          search: E.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      E.tbody.rows.length > 0 && (E._emptyTbodyObserver.disconnect(), E._emptyTbodyObserver = null, E._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(S) {
      if (!S.detail || S.detail.column == null && S.detail.field == null) return;
      S.preventDefault();
      const x = S.detail.direction === "none" ? null : S.detail.direction;
      let R = S.detail.column;
      if (R == null && S.detail.field != null) {
        for (let O = 0; O < E.ths.length; O++)
          if (E.ths[O].getAttribute("data-ashlar-table-col") === S.detail.field) {
            R = O;
            break;
          }
      }
      E._sortCol = x === null || R == null ? -1 : R, E._sortDir = x, E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), q(C, "ashlar-table:sorted", {
        column: R,
        direction: S.detail.direction,
        matched: E._filteredData.length,
        total: E._data.length
      });
    }, C.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(S) {
      if (S.target !== C && S.target !== E.table || (S.preventDefault(), !S.detail)) return;
      const x = S.detail.key, R = S.detail.values || [];
      if (x) {
        if (je(x)) {
          E._rangeFilterWarned || (E._rangeFilterWarned = !0, W('[ashlar-table] Range filter "' + x + '" ignored: range filters need a data-store source (data-ashlar-table-source).', C));
          return;
        }
        if (R.length === 0)
          delete E._columnFilters[x];
        else {
          const O = [];
          for (let M = 0; M < R.length; M++)
            O.push(R[M].toLowerCase());
          E._columnFilters[x] = O;
        }
        E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(C, "ashlar-table:filter", {
          term: E._searchTerm,
          matched: E._filteredData.length,
          total: E._data.length
        });
      }
    }, C.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, L.prototype._syncSource = function() {
    const v = this.dom.getAttribute("data-ashlar-table-source");
    v !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(E) {
      return E.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = v, this.isDataDriven = v !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), dt(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && wt(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, L.prototype._parseRows = function() {
    const v = this.tbody.rows, E = this.ths;
    this._data = [], v.length > 0 && (this._rowHeight = v[0].offsetHeight || 40), this._lockColumnWidths();
    for (let C = 0; C < v.length; C++) {
      const S = v[C], x = [], R = [], O = [];
      for (let H = 0; H < S.cells.length; H++) {
        const B = S.cells[H], K = B.textContent.trim();
        x[H] = St(B), R[H] = K.toLowerCase(), B.querySelector("[data-ashlar-table-row-action]") || O.push(K.toLowerCase());
      }
      let M = null;
      if (this.isDataDriven) {
        M = {};
        const H = S.getAttribute("data-ashlar-table-row-id");
        H != null && (M.id = H);
        for (let B = 0; B < E.length; B++) {
          const K = E[B].getAttribute("data-ashlar-table-col");
          if (K) {
            const G = B;
            if (G < S.cells.length) {
              const X = S.cells[G];
              M[K] = St(X);
            }
          }
        }
      }
      const N = {};
      for (let H = 0; H < S.attributes.length; H++) {
        const B = S.attributes[H];
        if (B.name.startsWith("data-") && !B.name.startsWith("data-ashlar-")) {
          const K = B.name.slice(5);
          K && (N[K] = B.value.toLowerCase());
        }
      }
      const U = {
        values: x,
        rawTexts: R,
        attrs: N,
        searchText: O.join(" "),
        id: this.isDataDriven && M ? M.id : void 0,
        ...M,
        el: S,
        html: S.outerHTML
      };
      S._ashlarRecord = U, this._data.push(U);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, L.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const v = this._data || [], E = this._searchTerm, C = E ? E.split(/\s+/).filter(Boolean) : [], S = this._columnFilters || {}, x = Object.keys(S), R = x.length > 0, O = {};
    if (R)
      for (let M = 0; M < x.length; M++) {
        const N = x[M];
        let U = -1;
        for (let H = 0; H < this.ths.length; H++) {
          const B = this.ths[H];
          if ((B.getAttribute("data-ashlar-table-filter-col") || B.getAttribute("data-ashlar-filter-col") || B.getAttribute("data-ashlar-filter-key") || B.getAttribute("data-ashlar-table-col")) === N) {
            U = H;
            break;
          }
        }
        O[N] = U;
      }
    if (C.length === 0 && !R ? this._filteredData = v.slice() : this._filteredData = v.filter(function(M) {
      if (C.length > 0) {
        for (let N = 0; N < C.length; N++)
          if (!M.searchText || M.searchText.indexOf(C[N]) === -1) return !1;
      }
      if (R)
        for (let N = 0; N < x.length; N++) {
          const U = x[N], H = S[U];
          if (!H || H.length === 0) continue;
          const B = O[U];
          let K = !1;
          if (B !== -1) {
            const G = M.rawTexts && M.rawTexts[B] != null ? M.rawTexts[B] : "", X = M.values && M.values[B] != null ? String(M.values[B]).toLowerCase() : "";
            (H.indexOf(G) !== -1 || H.indexOf(X) !== -1) && (K = !0);
          }
          if (!K && M.attrs && M.attrs[U] !== void 0 && H.indexOf(M.attrs[U]) !== -1 && (K = !0), !K) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const M = this._sortCol, N = this._sortDir === "desc" ? -1 : 1, U = b(this.dom), H = this._filteredData.map(function(K) {
        return K.values ? K.values[M] : void 0;
      }), B = ze(H);
      this._filteredData.sort(function(K, G) {
        const X = K.values ? K.values[M] : void 0, nt = G.values ? G.values[M] : void 0;
        return We(X, nt, B, U) * N;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, L.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const v = this.table.querySelector(":scope > colgroup");
    if (v) {
      this._colgroup = v;
      return;
    }
    if (getComputedStyle(this.table).tableLayout === "fixed") return;
    const E = Ss(this.ths.map(w), this.dom.clientWidth);
    if (!E) return;
    const C = document.createElement("colgroup");
    E.cols.forEach(function(S) {
      const x = document.createElement("col");
      x.style.width = S, C.appendChild(x);
    }), this.table.insertBefore(C, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = C, this._lockedFor = { width: this.dom.clientWidth, columns: E.columns };
  }, L.prototype._unlockColumnWidths = function() {
    this._lockedFor && (this._colgroup.remove(), this._colgroup = null, this._lockedFor = null, this.table.style.tableLayout = "");
  }, L.prototype._relockColumnWidths = function() {
    return !this._lockedFor || !Ts(this._lockedFor, this.dom.clientWidth, this.ths.map(w)) ? !1 : (this._unlockColumnWidths(), this._lockColumnWidths(), !0);
  }, L.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const v = this._lastTotal, E = this.visibleCount;
        if (v === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || E === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > Oe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > Oe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, L.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this, E = this.table && this.table.parentElement || this.tbody, C = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || C.length > 0 && !C[0].html && !C[0].el) {
      const S = this._rowsFor(C);
      Me(E, function() {
        wt(v.tbody, S);
      }), this._selectable && this._updateSelectAll();
    } else {
      const S = [];
      for (let x = 0; x < C.length; x++) {
        const R = C[x].el || y(C[x]);
        R && (C[x].el = R, R._ashlarRecord = C[x], S.push(R));
      }
      Me(E, function() {
        wt(v.tbody, S);
      }), this._selectable && this._restoreSelection();
    }
  }, L.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const v = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let E = null;
        this.isDataDriven && this._data.length > 0 && (E = this._buildRow(this._data[0])), E && this.tbody && (this.tbody.appendChild(E), this._rowHeight = E.offsetHeight || 40, E.remove());
      }
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = na({
      host: this.dom,
      body: this.tbody,
      from: this.table.parentElement,
      // onResize runs first in a frame whose width changed; a column hidden or shown by CSS needs no resize.
      onFrame: function() {
        v._relockColumnWidths() && (v._vResized = !0), v._windowed ? v._renderWindowed() : v._renderVirtual();
      },
      // A lock deferred while no header cell had a box happens here; onFrame measures a stale one again.
      onResize: function() {
        v._lockColumnWidths(), v._vResized = !0;
      }
    });
  }, L.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null, this.isDataDriven && this._unlockColumnWidths());
  }, L.prototype._compileRowBindings = function(v) {
    const E = [], C = Array.from(v.querySelectorAll("[data-ashlar-table-cell-attr]"));
    v.hasAttribute("data-ashlar-table-cell-attr") && C.push(v);
    for (let S = 0; S < C.length; S++) {
      const x = C[S].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let R = 0; R < x.length; R++) {
        const O = x[R].trim().split(":");
        if (O.length !== 2) continue;
        const M = O[1].trim();
        if (Ue(M)) {
          W('[ashlar-table] Refusing to bind unsafe attribute "' + M + '" in data-ashlar-table-cell-attr', C[S]);
          continue;
        }
        const N = C[S].getAttribute(M);
        E.push({ el: C[S], field: O[0].trim(), attr: M, base: N, last: N });
      }
    }
    return v._ashlarBindings = { tokens: Ur(v), cellAttrs: E }, v._ashlarBindings;
  }, L.prototype._hasRowTemplate = function() {
    const v = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(v + ", template[data-ashlar-table-row]") || document.querySelector(v));
  }, L.prototype._cloneRow = function() {
    let v = it(this.dom, this.name + "-row", "ashlar-table");
    if (!v) {
      const C = this.dom.querySelector("template[data-ashlar-table-row]");
      C && (v = document.importNode(C.content, !0));
    }
    const E = v ? v.querySelector("[data-ashlar-table-row]") || v.firstElementChild : null;
    return E && this._compileRowBindings(E), E;
  }, L.prototype._createTemplateRow = function() {
    const v = this._cloneRow();
    return !v && Et(this.dom) && W(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), v;
  }, L.prototype._updateRow = function(v, E) {
    E && (v._ashlarBindings || this._compileRowBindings(v), this._bindRow(v, E));
  }, L.prototype._bindRow = function(v, E) {
    v._ashlarRecord = E;
    const C = v._ashlarBindings;
    if (C) {
      dn(C.tokens, E);
      for (let x = 0; x < C.cellAttrs.length; x++) {
        const R = C.cellAttrs[x], O = E[R.field], M = O == null ? R.base : String(O);
        if (He(R.attr) && M !== null && !Bt(M, R.attr)) {
          R.last !== wr && W('[ashlar-table] Refusing unsafe URL for "' + R.attr + '" in data-ashlar-table-cell-attr', R.el), R.last = wr, R.el.hasAttribute(R.attr) && R.el.removeAttribute(R.attr);
          continue;
        }
        M !== R.last && (R.last = M, p(R.el, R.attr, M));
      }
      if (C.tokens.texts.length === 0 && C.tokens.attrs.length === 0) {
        C.columns ?? (C.columns = this.ths.flatMap(function(x, R) {
          const O = x.getAttribute("data-ashlar-table-col"), M = v.cells[R];
          return O && M ? [{ field: O, cell: M, initial: Array.from(M.childNodes, function(N) {
            return N.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const x of C.columns) {
          const R = E[x.field], O = R == null ? null : String(R);
          O !== x.last && (x.last = O, O !== null ? x.cell.textContent = O : x.cell.replaceChildren(...x.initial.map(function(M) {
            return M.cloneNode(!0);
          })));
        }
      }
    }
    const S = E.id == null ? null : String(E.id);
    if (p(v, "data-ashlar-table-row-id", S), this._selectable) {
      const x = S !== null && this.selectedIds.has(S);
      v.classList.toggle("ashlar-row-selected", x);
      const R = v.querySelector("[data-ashlar-table-row-select]");
      R && R.checked !== x && (R.checked = x);
    }
  }, L.prototype._ensureSpacers = function(v) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(v) && (this._topTd.setAttribute("colspan", v), this._bottomTd.setAttribute("colspan", v));
      return;
    }
    this._topSpacer = T(v), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = T(v), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, L.prototype._setSpacers = function(v, E) {
    this._topTd.style.height = v > 0 ? v + "px" : "0px", this._topSpacer.style.display = v > 0 ? "" : "none", this._bottomTd.style.height = E > 0 ? E + "px" : "0px", this._bottomSpacer.style.display = E > 0 ? "" : "none";
  }, L.prototype._growPool = function(v) {
    for (; this._rowPool.length < v; ) {
      const E = this._createTemplateRow();
      if (!E) break;
      this._rowPool.push(E), this.tbody.insertBefore(E, this._bottomSpacer);
    }
  }, L.prototype._assignPool = function(v, E, C) {
    const S = Math.min(C, v.length - E), x = A(this.tbody), R = k(x), O = [], M = [], N = /* @__PURE__ */ new Set();
    for (let K = 0; K < S; K++) {
      const G = _(v[E + K]);
      O.push(G);
      const X = R.take(G);
      X && N.add(X), M.push(X);
    }
    xe("ashlar-table", this.name, O, this.tbody);
    const U = x.filter(function(K) {
      return !N.has(K);
    });
    let H = 0;
    const B = [];
    for (let K = 0; K < S; K++) {
      const G = M[K] || U[H++] || this._createTemplateRow();
      if (!G) break;
      B.push(G);
    }
    this._rowPool = B, wt(this.tbody, [this._topSpacer].concat(B, [this._bottomSpacer]));
  }, L.prototype._showServerRows = function(v) {
    const E = new Map(this._rowPool.map(function(C) {
      return [C._ashlarRecord, C];
    }));
    this._rowPool = v.map(function(C) {
      const S = C.el || E.get(C) || y(C);
      return S && (C.el = S, S._ashlarRecord = C), S;
    }).filter(Boolean), wt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, L.prototype._shiftRowPool = function(v) {
    const E = this._rowPool, C = Math.abs(v);
    if (!(C === 0 || C >= E.length))
      if (v > 0) {
        const S = E.splice(0, C);
        for (let x = 0; x < C; x++) this.tbody.insertBefore(S[x], this._bottomSpacer);
        E.push(...S);
      } else {
        const S = E.splice(E.length - C, C), x = E[0];
        for (let R = 0; R < C; R++) this.tbody.insertBefore(S[R], x);
        E.unshift(...S);
      }
  }, L.prototype._renderVirtual = function() {
    const v = this._filteredData, E = v.length;
    if (!this._rowHeight || !E) return;
    const C = this._scroll.metrics();
    let S = C.offset;
    if (this._vResized) {
      this._vResized = !1;
      const X = this._vEnd - this._vStart, nt = this._rowPool && this._rowPool[X - 1], ot = nt ? (nt.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / X : 0;
      ot && ot !== this._rowHeight && (this._rowHeight = ot, this._vStart = -1, this._vTop > 0 && (S = this._vTop * ot));
    }
    const x = this._rowHeight;
    this._vTop = S / x;
    const R = pn(S, C.height, x, E), O = R.start, M = R.end;
    if (O === this._vStart && M === this._vEnd) return;
    const N = this._vStart, U = N >= 0;
    this._vStart = O, this._vEnd = M;
    const H = this.ths.length || 1, B = M - O;
    this._ensureSpacers(H), this._rowPool || (this._rowPool = []);
    const K = this._hasInitialSeed, G = !K && !this._hasRowTemplate();
    if (K)
      this._showServerRows(v.slice(O, M)), this._setSpacers(R.topPadding, R.bottomPadding);
    else if (G)
      this._setSpacers(R.topPadding, R.bottomPadding), this._rowPool = this._rowsFor(v.slice(O, M), H), wt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      U ? (this._growPool(B), this._shiftRowPool(O - N)) : this._assignPool(v, O, B), this._setSpacers(R.topPadding, R.bottomPadding);
      for (let X = 0; X < this._rowPool.length; X++) {
        const nt = this._rowPool[X], ot = O + X;
        if (X < B && ot < E) {
          nt.style.display && (nt.style.display = "");
          const bt = v[ot];
          if (U && nt._ashlarRecord === bt) continue;
          this._updateRow(nt, bt);
        } else nt.style.display !== "none" && (nt.style.display = "none");
      }
    }
    this._lockColumnWidths(), this._selectable && (K ? this._restoreSelection() : this._updateSelectAll()), S !== C.offset && this._scroll.scrollBy(S - C.offset);
  }, L.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let E = null, C = it(this.dom, this.name + "-loading", "ashlar-table") || it(this.dom, "table-loading", "ashlar-table");
    if (!C) {
      const S = this.dom.querySelector("template[data-ashlar-table-loading]");
      S && (C = document.importNode(S.content, !0));
    }
    if (C)
      if (C.tagName === "TR")
        E = C;
      else {
        const S = document.createElement("td");
        S.setAttribute("colspan", String(v)), S.appendChild(C);
        const x = document.createElement("tr");
        x.appendChild(S), E = x;
      }
    E ? (E.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(E)) : this.tbody.replaceChildren();
  }, L.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let E = null, C = null;
    if (this.isDataDriven) {
      const S = this._lastTotal != null ? this._lastTotal : this._data.length, R = this.visibleCount === 0 && S > 0, O = R ? this.name + "-empty-filtered" : this.name + "-empty";
      if (C = it(this.dom, O, "ashlar-table") || it(this.dom, R ? "table-empty-filtered" : "table-empty", "ashlar-table"), !C) {
        const M = this.dom.querySelector("template[data-ashlar-table-empty]");
        if (M) {
          const N = R ? "search" : "initial", U = M.content.querySelector('[data-ashlar-table-empty-when="' + N + '"]') || M.content.firstElementChild;
          U && (C = document.importNode(U, !0));
        }
      }
    } else if (C = it(this.dom, this.name + "-empty", "ashlar-table") || it(this.dom, "table-empty", "ashlar-table"), !C) {
      const S = this.dom.querySelector("template[data-ashlar-table-empty]");
      S && (C = document.importNode(S.content, !0));
    }
    if (C)
      if (C.tagName === "TR")
        E = C;
      else {
        const S = document.createElement("td");
        S.setAttribute("colspan", String(v)), S.appendChild(C);
        const x = document.createElement("tr");
        x.appendChild(S), E = x;
      }
    E ? (E.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(E)) : this.tbody.replaceChildren(), q(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, L.prototype._markHtmlRow = function(v, E) {
    if (v._ashlarRecord = E, E.id != null && p(v, "data-ashlar-table-row-id", String(E.id)), this._selectable) {
      const C = v.getAttribute("data-ashlar-table-row-id"), S = C !== null && this.selectedIds.has(C);
      v.classList.toggle("ashlar-row-selected", S);
      const x = v.querySelector("[data-ashlar-table-row-select]");
      x && x.checked !== S && (x.checked = S);
    }
  }, L.prototype._buildRow = function(v) {
    if (this._hasRowTemplate()) {
      const E = this._cloneRow();
      if (E)
        return this._bindRow(E, v), E;
    }
    if (v && v.html) {
      const E = y(v);
      return E && (E._ashlarHtml = v.html, E._ashlarHtmlKey = Re(v, "data-ashlar-table-row-id"), this._markHtmlRow(E, v)), E;
    }
    return Et(this.dom) && W(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, L.prototype._rowsFor = function(v, E) {
    const C = this._hasRowTemplate(), S = C ? k(A(this.tbody)) : null, x = C ? null : I(this.tbody), R = [], O = [];
    let M = !1;
    for (let N = 0; N < v.length; N++) {
      const U = v[N];
      if (U === null) {
        O.push(this._buildPlaceholderRow(E));
        continue;
      }
      if (C) {
        const H = _(U);
        R.push(H);
        let B = S.take(H);
        B ? this._bindRow(B, U) : B = this._buildRow(U), B && O.push(B);
      } else if (U && U.html) {
        const H = Re(U, "data-ashlar-table-row-id");
        R.push(H);
        let B = null;
        if (H !== null) {
          const K = x.keyed.take(H);
          K && K._ashlarHtml === U.html && (B = K);
        } else {
          const K = x.unkeyed.get(U);
          K && K._ashlarHtml === U.html && (x.unkeyed.delete(U), B = K);
        }
        B || (B = y(U), B && (B._ashlarHtml = U.html, B._ashlarHtmlKey = H)), B && (this._markHtmlRow(B, U), O.push(B));
      } else M || (M = !0, Et(this.dom) && W(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return xe("ashlar-table", this.name, R, this.tbody), O;
  }, L.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Ir(this, "ashlar-table:request-data", "table");
  }, L.prototype._enterWindowedMode = function() {
    const v = this, E = this.dom;
    this._onCacheChange = function() {
      v._cache !== C || E.getAttribute("data-ashlar-table-source") !== v._boundSource || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._initialLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(E, "ashlar-table:rendered", {
        table: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = Pt(this._onCacheChange);
    const C = this._cache = Zr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(S, x, R) {
        E.getAttribute("data-ashlar-table-source") === v._boundSource && q(E, "ashlar-table:request-data", {
          table: v.name,
          sort: S.sort,
          filters: S.filters,
          search: S.search,
          offset: x,
          limit: R,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && dt(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, L.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const v = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: v, filtered: v });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, L.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Gt(this._authoredVisibility, this._selectAllCheckbox);
  }, L.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, L.prototype._measureWindowedRow = function() {
    const v = this._cache.peek(), E = v ? this._buildRow(v) : null;
    if (!E || !this.tbody) return 0;
    this.tbody.appendChild(E);
    const C = E.offsetHeight || 40;
    return E.remove(), C;
  }, L.prototype._buildPlaceholderRow = function(v) {
    const E = document.createElement("tr");
    E.className = "ashlar-table__placeholder", E.setAttribute("aria-hidden", "true"), E.style.height = this._rowHeight + "px";
    const C = document.createElement("td");
    return C.setAttribute("colspan", v), E.appendChild(C), E;
  }, L.prototype._renderWindowed = function() {
    const v = this._cache;
    if (this.isLoaded && v.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const O = this._measureWindowedRow();
      O && O !== this._rowHeight && (this._rowHeight = O, this._vStart = -1);
    }
    const E = v.logicalTotal;
    if (!this._rowHeight || !E) return;
    const C = this._scroll.metrics(), S = pn(C.offset, C.height, this._rowHeight, E);
    if (S.start === this._vStart && S.end === this._vEnd) return;
    this._vStart = S.start, this._vEnd = S.end;
    const x = this.ths.length || 1, R = [];
    for (let O = S.start; O < S.end; O++) R.push(v.has(O) ? v.get(O) : null);
    this._ensureSpacers(x), this._setSpacers(S.topPadding, S.bottomPadding), wt(this.tbody, [this._topSpacer].concat(this._rowsFor(R, x), [this._bottomSpacer])), this._lockColumnWidths(), v.ensure(S.start, S.end);
  }, L.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-table-row]"), E = [];
    for (let S = 0; S < v.length; S++) {
      const x = v[S].getAttribute("data-ashlar-table-row-id");
      x != null && E.push(x);
    }
    const C = Es(E, this.selectedIds);
    this._selectAllCheckbox.checked = C.isAllSelected, this._selectAllCheckbox.indeterminate = C.isIndeterminate;
  }, L.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let E = 0; E < v.length; E++) {
      const C = v[E].getAttribute("data-ashlar-table-row-id"), S = C != null && this.selectedIds.has(C);
      v[E].classList.toggle("ashlar-row-selected", S);
      const x = v[E].querySelector("[data-ashlar-table-row-select]");
      x && (x.checked = S);
    }
    this._updateSelectAll();
  }, Object.defineProperty(L.prototype, "selectedCount", {
    get: function() {
      return this.selectedIds.size;
    },
    set: function() {
    }
  }), L.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const v = this;
    if (this._onSelectionChange = function(E) {
      const C = E.target.closest("[data-ashlar-table-row-select]");
      if (!C) return;
      const S = C.closest("[data-ashlar-table-row]");
      if (!S) return;
      const x = S.getAttribute("data-ashlar-table-row-id");
      if (x == null) {
        C.checked = !1;
        return;
      }
      v.selectedIds = br(v.selectedIds, x, C.checked), S.classList.toggle("ashlar-row-selected", C.checked), v.selectedCount = v.selectedIds.size, v._updateSelectAll(), v._updateFooter(), q(v.dom, "ashlar-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const E = document.createElement("input");
      E.type = "checkbox";
      const C = v.dom.querySelector('[data-ashlar-table-dict="select-all"]'), S = v.dom.getAttribute("data-ashlar-table-select-all-label") || (C ? C.textContent.trim() : null) || "Select all";
      E.setAttribute("aria-label", S), this._selectAllCheckbox.appendChild(E), this._selectAllCheckbox = E, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const E = v._selectAllCheckbox.checked, C = v.tbody ? v.tbody.querySelectorAll("[data-ashlar-table-row]") : [], S = [];
      for (let x = 0; x < C.length; x++) {
        const R = C[x].getAttribute("data-ashlar-table-row-id"), O = C[x].querySelector("[data-ashlar-table-row-select]");
        R != null && (S.push(R), C[x].classList.toggle("ashlar-row-selected", E), O && (O.checked = E));
      }
      v.selectedIds = an(v.selectedIds, S, E), v.selectedCount = v.selectedIds.size, q(v.dom, "ashlar-table:select-all", {
        table: v.name,
        selected: E
      }), q(v.dom, "ashlar-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && dt(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const E = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let C = 0; C < E.length; C++) {
        const S = E[C].querySelector("[data-ashlar-table-row-select]"), x = E[C].getAttribute("data-ashlar-table-row-id");
        S && S.checked && x != null && (v.selectedIds = br(v.selectedIds, x, !0), E[C].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, L.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Gt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = an(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const v = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let E = 0; E < v.length; E++) {
          v[E].classList.remove("ashlar-row-selected");
          const C = v[E].querySelector("[data-ashlar-table-row-select]");
          C && (C.checked = !1);
        }
      }
      for (let v = 0; v < this._data.length; v++) {
        const E = this._data[v] && this._data[v].el;
        if (E) {
          E.classList.remove("ashlar-row-selected");
          const C = E.querySelector("[data-ashlar-table-row-select]");
          C && (C.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, L.prototype._updateFooter = function() {
    let v = 0, E = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, E = this.visibleCount) : (v = this._data.length, E = this._filteredData.length);
    const C = E < v;
    if (this._totalSpan && g(this._totalSpan, v), this._filteredSpan && g(this._filteredSpan, C ? E : null), this._filteredWrap && dt(this._authoredVisibility, this._filteredWrap, !C), this._selectedSpan) {
      const S = this.selectedIds ? this.selectedIds.size : 0;
      g(this._selectedSpan, S > 0 ? S : null), this._selectedWrap && dt(this._authoredVisibility, this._selectedWrap, S === 0);
    }
  }, L.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, L.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._unlockColumnWidths(), this._colgroup = null, this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const E of Array.from(this._authoredVisibility.keys())) Gt(this._authoredVisibility, E);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, j(t, e, L, "ashlar-table", {
    attributes: m
  });
})();
(function() {
  const t = "data-ashlar-table-coordinator", e = "ashlarTableCoordinator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(h) {
    if (h.key !== "/" || h.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const m = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!m) return;
    const u = m.tagName === "INPUT" || m.tagName === "TEXTAREA" ? m : m.querySelector('input[type="search"], input[type="text"], input');
    u && (h.preventDefault(), u.focus());
  });
  function a(h) {
    return !(h.hasAttribute("data-ashlar-search-hide") || h.hasAttribute("data-ashlar-filter-hide") || h.hidden || h.classList && h.classList.contains("hidden") || h.style && h.style.display === "none");
  }
  function o(h) {
    if (h._emptyEl) return h._emptyEl;
    const m = h.dom.querySelector("template[data-ashlar-table-empty]");
    if (!m) return null;
    const u = m.content.firstElementChild;
    if (!u) return null;
    const f = document.importNode(u, !0);
    f.setAttribute("data-ashlar-table-empty", ""), f.classList.add("hidden"), f.hidden = !0;
    const b = h.dom.querySelector("table");
    return b ? ((b.closest(".table-container") || b).insertAdjacentElement("afterend", f), h._emptyEl = f, f) : null;
  }
  function d(h) {
    const m = h.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !h.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = o(h);
    if (!f) return;
    const b = m.querySelectorAll("tbody tr");
    let g = !1;
    for (let _ = 0; _ < b.length; _++) {
      const A = b[_];
      if (!A.hasAttribute("data-ashlar-table-empty") && a(A)) {
        g = !0;
        break;
      }
    }
    b.length > 0 && !g ? (f.classList.remove("hidden"), f.hidden = !1) : (f.classList.add("hidden"), f.hidden = !0);
  }
  function i(h) {
    const m = h.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !h.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = m.querySelector("tbody") || m, b = new MutationObserver(function() {
      d(h);
    });
    b.observe(f, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), h._emptyObserver = b, d(h);
  }
  function s(h) {
    return this.dom = h, this._emptyEl = null, this._emptyObserver = null, c(this), i(this), this;
  }
  function l(h, m) {
    const u = m ? '[data-ashlar-search-for="' + m + '"]' : "[data-ashlar-search-for]", f = h.querySelector(u) || document.querySelector(u);
    return f ? f.tagName === "INPUT" || f.tagName === "TEXTAREA" ? f : f.querySelector("input, textarea") : null;
  }
  function r(h, m) {
    if (m) {
      const f = h.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (f.length > 0) return f;
      const b = document.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (b.length > 0) return b;
    }
    const u = h.querySelectorAll("[data-ashlar-filter]");
    return u.length > 0 ? u : document.querySelectorAll("[data-ashlar-filter]");
  }
  function c(h) {
    const m = h.dom;
    function u(f) {
      const b = f.target;
      if (b && b.hasAttribute && (b.hasAttribute("data-ashlar-table") || b.tagName === "TABLE")) return b;
      const g = f.detail && f.detail.targetId || b && b.id;
      if (!g) return null;
      const p = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(g) : g.replace(/(["\\])/g, "\\$1");
      return m.querySelector('[data-ashlar-table-source="' + p + '"]') || m.querySelector('[data-ashlar-table="' + p + '"]') || (m.id === g ? m : null) || document.getElementById(g);
    }
    h._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. The header funnel is not touched either: its active look is
      // CSS on the filter root's own data-ashlar-filter-values, read through the
      // trigger + popover adjacency. What is left is the plain-table empty state.
      filter: function(f) {
        f.detail && u(f) && d(h);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(f) {
        const b = f.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!b) return;
        const g = b.closest("[data-ashlar-table], table") || m.querySelector("[data-ashlar-table], table");
        if (!g) return;
        const p = g.ashlarTable && g.ashlarTable.name || g.id, _ = g.getAttribute("data-ashlar-table-source") || g.id, A = _ ? document.getElementById(_) || m.querySelector('[data-ashlar-data-coordinator="' + _ + '"]') : null;
        if (A && A.hasAttribute("data-ashlar-search"))
          A.setAttribute("data-ashlar-search", "");
        else {
          const y = l(m, _);
          y && y.value !== "" && (y.value = "", y.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const k = A && A.hasAttribute("data-ashlar-data-coordinator") ? A : A && A.closest ? A.closest("[data-ashlar-data-coordinator]") : null;
        k && k.getAttribute("data-ashlar-data-coordinator-search") && k.setAttribute("data-ashlar-data-coordinator-search", "");
        const I = r(m, _);
        for (let y = 0; y < I.length; y++) {
          if (I[y].hasAttribute("data-ashlar-filter-range")) {
            I[y].removeAttribute("data-ashlar-filter-values");
            continue;
          }
          const w = I[y].querySelector("[data-ashlar-filter-reset]");
          if (!w) continue;
          const T = I[y].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!w.checked || T) && (w.checked = !0, w.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        g.ashlarTable && !g.hasAttribute("data-ashlar-table-source") && q(g, "ashlar-table:request-clear-filters", { table: p }), d(h);
      }
    }, m.addEventListener("ashlar-filter:change", h._handlers.filter), m.addEventListener("click", h._handlers.clear);
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, j(t, e, s, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(y) {
    var w;
    (w = y[e]) == null || w._syncSource();
  }
  function s(y) {
    const w = y[e];
    w && (w._selectable ? w._enableSelection() : w._disableSelection());
  }
  function l(y) {
    const w = y[e];
    if (!w || !w.isDataDriven || y.getAttribute("data-ashlar-list-source") !== w._boundSource) return;
    const T = y.hasAttribute("data-ashlar-list-window");
    T && !w._windowed ? (w._queryGen++, w._data = [], w._filteredData = [], w._hasInitialSeed = !1, w._enterWindowedMode(), w._kickWindowInitial()) : !T && w._windowed ? w._exitWindowedMode() : T && w._windowed && w._cache.configure({ windowSize: w._windowSize });
  }
  function r(y) {
    const w = y[e];
    !w || !w.isDataDriven || !w._windowed || !w._cache || w._cache.configure({ pageSize: w._windowPage });
  }
  function c(y) {
    const w = y[e];
    !w || !w.isDataDriven || !w._windowed || !w._cache || w._cache.configure({ threshold: w._windowThreshold });
  }
  function h(y) {
    const w = y[e];
    !w || !w.isDataDriven || !w._windowed || !w._cache || !(w._declaredTotal >= 0) || w._cache.setGrandTotal(w._declaredTotal);
  }
  const m = {
    "data-ashlar-list": { prop: "name", type: "string", read: Y, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: Y, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: Rt, effect: s, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: l, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: c, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: h, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, u = Z(m);
  function f(y, w) {
    if (y == null || isNaN(y)) return "";
    try {
      return new Intl.NumberFormat(tt(w)).format(y);
    } catch {
      return String(y);
    }
  }
  function b(y) {
    if (!y) return 0;
    const w = getComputedStyle(y), T = parseFloat(w.marginTop) || 0, L = parseFloat(w.marginBottom) || 0;
    return y.offsetHeight + T + L;
  }
  function g(y) {
    return Array.from(y.children).filter((w) => w.tagName === "TEMPLATE");
  }
  function p(y) {
    return Array.from(y.children).filter((w) => w.tagName !== "TEMPLATE" && !w.classList.contains("ashlar-list__spacer"));
  }
  function _(y) {
    return y.id == null ? null : String(y.id);
  }
  function A(y, w) {
    let T = null;
    for (const L in w)
      (!(L in y) || y[L] !== w[L]) && (T || (T = {}), T[L] = w[L]);
    for (const L in y)
      if (!(L in w) || w[L] === void 0 && y[L] !== void 0) return !1;
    return T;
  }
  function k(y, w) {
    if (!y || !w || typeof w != "object") return !1;
    for (const T in w)
      if (T !== "html" && w[T] != null != (y[T] != null))
        return !1;
    for (const T in y)
      if (T !== "html" && w[T] != null != (y[T] != null))
        return !1;
    return !0;
  }
  function I(y) {
    this.dom = y, this._authoredVisibility = /* @__PURE__ */ new Map(), J(this, y, u), this.tbody = y.querySelector("[data-ashlar-list-body]") || y, this._boundSource = y.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = y.querySelector("[data-ashlar-list-total]"), this._filteredSpan = y.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== y ? this._filteredSpan.parentElement : null), this._selectedSpan = y.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== y ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const w = this;
    return this._onSetSearch = function(T) {
      const L = (T.detail && T.detail.query != null ? T.detail.query : T.detail && T.detail.term != null ? T.detail.term : "").trim();
      if (w.isDataDriven)
        w.currentSearch = L, q(y, "ashlar-list:search", {
          list: w.name,
          query: w.currentSearch
        }), w._requestData();
      else {
        const v = L.toLowerCase();
        if (v === w._searchTerm) return;
        w._searchTerm = v, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(y, "ashlar-list:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, y.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(T) {
      T.preventDefault(), w._onSetSearch(T);
    }, y.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      w.isDataDriven ? (w.currentFilters = {}, w.currentSearch = "", q(y, "ashlar-list:clear-filters", { list: w.name }), w._requestData()) : (w._searchTerm = "", w._filters = {}, w._sortField = null, w._sortDir = null, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(y, "ashlar-list:filter", {
        term: "",
        matched: w._filteredData.length,
        total: w._data.length
      }));
    }, y.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      w._selectableActive && (w.selectedIds.clear(), w._restoreSelection(), w._updateFooter(), q(y, "ashlar-list:select", { list: w.name, selectedIds: w.selectedIds, count: 0 }));
    }, y.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = p(this.tbody)), this._bindSourceMode(!0), this;
  }
  I.prototype._bindSourceMode = function(y) {
    const w = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const v = L.detail || {};
      if (T.getAttribute("data-ashlar-list-source") !== w._boundSource || Vt(w, v)) return;
      const E = v.data || [], C = v.total != null ? v.total : E.length;
      if (w._hasInitialSeed && !w.isLoaded && E.length === 0 && C === 0)
        return;
      const S = typeof v.search == "string" ? v.search : w.currentSearch;
      if (w._windowed) {
        w._cache.ingest(v) && (w._resultSearch = S, T.classList.remove("ashlar-list--loading"), T.setAttribute("aria-busy", "false"));
        return;
      }
      w._resultSearch = S, w._data = E, w._lastTotal = C, w._lastFiltered = v.filtered != null ? v.filtered : w._data.length, w.totalCount = w._lastTotal, w.visibleCount = w._lastFiltered, w.isLoaded = !0, w._initialLoaded = !0, w._hasInitialSeed = !1, T.classList.remove("ashlar-list--loading"), T.setAttribute("aria-busy", "false"), w._vStart = -1, w._vEnd = -1, w._applyFilterAndSort(), w._render(), w._updateFooter(), q(T, "ashlar-list:rendered", {
        list: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      });
    }, T.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (T.getAttribute("data-ashlar-list-source") !== w._boundSource || Vt(w, L.detail)) return;
      const v = !!(L.detail && L.detail.loading);
      v && w._windowed && w._initialLoaded || (T.classList.toggle("ashlar-list--loading", v), T.setAttribute("aria-busy", v ? "true" : "false"), v && !w._initialLoaded && (w.isLoaded = !1));
    }, T.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(L) {
      T.getAttribute("data-ashlar-list-source") !== w._boundSource || Vt(w, L.detail) || !w._windowed || !w._cache || w._cache.release(L.detail && L.detail.offset);
    }, T.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !w._windowed || !w._cache || w._cache.revalidate();
    }, T.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !w._windowed || !w._cache || w._requestData();
    }, T.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), w.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, w._requestData());
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(L) {
      if (L.target.closest("[data-ashlar-item-select]") || L.target.closest("[data-ashlar-item-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const v = L.target.closest("[data-ashlar-item]");
      if (!v) return;
      const E = v.getAttribute("data-ashlar-item-id"), C = v._ashlarRecord || {};
      q(T, "ashlar-list:item-click", {
        list: w.name,
        id: E,
        record: C
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(L) {
      const v = L.target.closest("[data-ashlar-item-action]");
      if (!v) return;
      const E = v.closest("[data-ashlar-item]");
      if (!E) return;
      const C = v.getAttribute("data-ashlar-item-action"), S = E.getAttribute("data-ashlar-item-id"), x = E._ashlarRecord || {};
      q(T, "ashlar-list:item-action", {
        list: w.name,
        id: S,
        action: C,
        record: x
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), y && p(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(T, "ashlar-list:request-data", {
      queryGen: w._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, p(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      p(w.tbody).length > 0 && (w._emptyObserver.disconnect(), w._emptyObserver = null, w._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const v = L.detail.key, E = L.detail.values || [];
      if (v) {
        if (je(v)) {
          w._rangeFilterWarned || (w._rangeFilterWarned = !0, W('[ashlar-list] Range filter "' + v + '" ignored: range filters need a data-store source (data-ashlar-list-source).', T));
          return;
        }
        if (E.length === 0)
          delete w._filters[v];
        else {
          const C = [];
          for (let S = 0; S < E.length; S++)
            C.push(E[S].toLowerCase());
          w._filters[v] = C;
        }
        w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(T, "ashlar-list:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, T.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(L) {
      if (!L.detail || L.detail.field == null) return;
      L.preventDefault();
      const v = L.detail.direction === "none" ? null : L.detail.direction;
      w._sortField = v === null ? null : L.detail.field, w._sortDir = v, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(T, "ashlar-list:sorted", {
        field: w._sortField,
        direction: L.detail && L.detail.direction,
        matched: w._filteredData.length,
        total: w._data.length
      });
    }, T.addEventListener("ashlar-sort:change", this._onSort));
  }, I.prototype._syncSource = function() {
    const y = this.dom.getAttribute("data-ashlar-list-source");
    y !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(w) {
      return w.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = y, this.isDataDriven = y !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, I.prototype._parseChildren = function() {
    const y = p(this.tbody);
    this._data = [], y.length > 0 && (this._itemHeight = b(y[0]) || 50);
    for (let w = 0; w < y.length; w++) {
      const T = y[w], L = T.getAttribute("data-ashlar-item-id") || T.getAttribute("id"), v = T.textContent.trim().toLowerCase();
      let E = null;
      if (this.isDataDriven) {
        E = {}, L != null && (E.id = L);
        const R = T.querySelectorAll("[data-ashlar-list-field]");
        for (let O = 0; O < R.length; O++) {
          const M = R[O], N = M.getAttribute("data-ashlar-list-field");
          N && (E[N] = St(M));
        }
      }
      const C = {}, S = T.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let R = 0; R < S.length; R++) {
        const O = S[R], M = O.getAttribute("data-ashlar-list-field") || O.getAttribute("data-ashlar-field");
        M && (C[M] = St(O));
      }
      for (let R = 0; R < T.attributes.length; R++) {
        const O = T.attributes[R];
        if (O.name.startsWith("data-") && !O.name.startsWith("data-ashlar-")) {
          const M = O.name.slice(5);
          M && (C[M] = O.value);
        }
      }
      const x = {
        id: L,
        searchText: v,
        fields: C,
        ...E || {},
        el: T,
        html: T.outerHTML
      };
      T._ashlarRecord = x, this._data.push(x);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, I.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const y = this._searchTerm, w = y ? y.split(/\s+/).filter(Boolean) : [], T = this._filters || {}, L = Object.keys(T).length > 0;
      if (w.length === 0 && !L ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(v) {
        if (w.length > 0 && !w.every(function(C) {
          return v.searchText && v.searchText.indexOf(C) !== -1;
        }))
          return !1;
        if (L)
          for (const E in T) {
            const C = T[E];
            if (C && C.length > 0) {
              const S = v.fields && v.fields[E] !== void 0 ? v.fields[E] : v[E] !== void 0 ? v[E] : null, x = S != null ? String(S).toLowerCase() : "";
              if (C.indexOf(x) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const v = this._sortField, E = this._sortDir === "desc" ? -1 : 1, C = typeof Intl < "u" ? new Intl.Collator(tt(this.dom), { sensitivity: "base" }) : null, S = this._filteredData.map(function(R) {
          return R.fields && R.fields[v] !== void 0 ? R.fields[v] : R[v];
        }), x = ze(S);
        this._filteredData.sort(function(R, O) {
          const M = R.fields && R.fields[v] !== void 0 ? R.fields[v] : R[v], N = O.fields && O.fields[v] !== void 0 ? O.fields[v] : O[v];
          return We(M, N, x, C) * E;
        });
      }
    }
  }, I.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const y = this._lastTotal, w = this.visibleCount;
        if (y === 0 || this._filteredData.length === 0 || w === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Oe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const y = this._filteredData.length;
        y === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : y > Oe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, I.prototype._renderAll = function() {
    const y = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const w = this._itemsFor(this._filteredData);
      Me(this.tbody, function() {
        y._mount(w, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const w = this._filteredData, T = [];
      for (let L = 0; L < w.length; L++) {
        const v = w[L].el || this._parseHtmlItem(w[L].html);
        v && (w[L].el = v, v._ashlarRecord = w[L], T.push(v));
      }
      Me(this.tbody, function() {
        y._mount(T, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, I.prototype._spacer = function(y, w) {
    if (w <= 0) return null;
    let T = this[y];
    return T || (T = this[y] = document.createElement(this.isUl ? "li" : "div"), T.className = "ashlar-list__spacer", T.setAttribute("aria-hidden", "true")), T.style.height = w + "px", T;
  }, I.prototype._mount = function(y, w, T) {
    const L = g(this.tbody), v = this._spacer("_spacerTop", w), E = this._spacer("_spacerBottom", T);
    v && L.push(v);
    for (let C = 0; C < y.length; C++) L.push(y[C]);
    E && L.push(E), wt(this.tbody, L);
  }, I.prototype._readGridLayout = function() {
    const y = getComputedStyle(this.tbody), w = y.gridTemplateColumns;
    let T = 1;
    if (w && w !== "none") {
      const v = w.trim().split(/\s+/).filter(Boolean);
      v.length > 0 && (T = v.length);
    }
    const L = parseFloat(y.rowGap);
    return { columns: T, rowGap: isNaN(L) ? 0 : L };
  }, I.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let y = this.tbody.querySelector("[data-ashlar-item]");
      if (y) {
        this._itemHeight = b(y) || 50;
        return;
      }
      const w = this._windowed ? this._cache.peek() : this._data[0];
      w ? y = this._buildItem(w) : this._windowed && (y = this._buildPlaceholderItem()), y && (this._mount([y], 0, 0), this._itemHeight = b(y) || 50, this._mount([], 0, 0));
    } else {
      const y = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      y && (this._itemHeight = b(y) || 50);
    }
  }, I.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const y = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = na({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        y._windowed ? y._renderWindowed() : y._renderVirtual();
      },
      onResize: function() {
        y._itemHeight = 0, y._measureItemHeight(), y._vStart = -1, y._vEnd = -1;
      }
    });
  }, I.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, I.prototype._nextWindow = function(y) {
    const w = this._scroll.metrics(), T = this._readGridLayout(), L = pn(w.offset, w.height, this._itemHeight + T.rowGap, y, ta, T.columns);
    return L.start === this._vStart && L.end === this._vEnd ? null : (this._vStart = L.start, this._vEnd = L.end, L);
  }, I.prototype._renderVirtual = function() {
    const y = this._filteredData;
    if (!this._itemHeight || !y.length) return;
    const w = this._nextWindow(y.length);
    if (w)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(y.slice(w.start, w.end)), w.topPadding, w.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const T = [];
        for (let L = w.start; L < w.end; L++) {
          const v = y[L].el || this._parseHtmlItem(y[L].html);
          v && (y[L].el = v, v._ashlarRecord = y[L], T.push(v));
        }
        this._mount(T, w.topPadding, w.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, I.prototype._buildPlaceholderItem = function() {
    const y = document.createElement(this.isUl ? "li" : "div");
    return y.className = "ashlar-list__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._itemHeight + "px", y;
  }, I.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const y = this._nextWindow(this._cache.logicalTotal);
    if (!y) return;
    const w = [];
    for (let T = y.start; T < y.end; T++) w.push(this._cache.has(T) ? this._cache.get(T) : null);
    this._mount(this._itemsFor(w), y.topPadding, y.bottomPadding), this._cache.ensure(y.start, y.end);
  }, I.prototype._showEmptyState = function() {
    let y = null;
    if (this.isDataDriven) {
      const w = this._lastTotal != null ? this._lastTotal : this._data.length, L = this.visibleCount === 0 && w > 0, v = L ? this.name + "-empty-filtered" : this.name + "-empty";
      if (y = it(this.dom, v, "ashlar-list"), !y) {
        const E = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (E) {
          const C = L ? "search" : "initial", S = E.content.querySelector(`[data-ashlar-empty-when="${C}"]`) || E.content.firstElementChild;
          S && (y = document.importNode(S, !0));
        }
      }
    } else {
      const w = this.dom.querySelector(`template[${n}]`);
      if (w) {
        const T = w.content.firstElementChild;
        T && (y = document.importNode(T, !0));
      }
    }
    if (y)
      if (y.tagName === "LI" || y.tagName === "TR")
        this._mount([y], 0, 0);
      else {
        const w = document.createElement(this.isUl ? "li" : "div");
        w.appendChild(y), this._mount([w], 0, 0);
      }
    else
      this._mount([], 0, 0);
    q(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, I.prototype._hasRowTemplate = function() {
    const y = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(y + ", template[data-ashlar-item]") || document.querySelector(y));
  }, I.prototype._parseHtmlItem = function(y) {
    if (!y) return null;
    const w = document.createElement(this.isUl ? "ul" : "div");
    return w.innerHTML = y, w.firstElementChild;
  }, I.prototype._itemsFor = function(y) {
    const w = this._hasRowTemplate(), T = $t(), L = $t(), v = /* @__PURE__ */ new Map(), E = $t();
    for (let x = this.tbody.firstElementChild; x; x = x.nextElementSibling)
      x._ashlarTokens ? T.add(_(x._ashlarSeen), x) : x._ashlarHtml !== void 0 ? x._ashlarHtmlKey !== null ? L.add(x._ashlarHtmlKey, x) : x._ashlarRecord && v.set(x._ashlarRecord, x) : x._ashlarGenerated && E.add(_(x._ashlarSeen), x);
    const C = [], S = [];
    for (let x = 0; x < y.length; x++) {
      const R = y[x];
      if (R === null) {
        S.push(this._buildPlaceholderItem());
        continue;
      }
      if (w) {
        const O = _(R);
        C.push(O);
        const M = T.take(O), N = M && this._reuseItem(M, R) || this._buildTemplateItem(R);
        N && S.push(N);
      } else if (R && R.html) {
        const O = Re(R, "data-ashlar-item-id");
        C.push(O);
        let M = null;
        if (O !== null) {
          const N = L.take(O);
          N && N._ashlarHtml === R.html && (M = N);
        } else {
          const N = v.get(R);
          N && N._ashlarHtml === R.html && (v.delete(R), M = N);
        }
        M || (M = this._parseHtmlItem(R.html), M && (M._ashlarHtml = R.html, M._ashlarHtmlKey = O)), M && (this._markHtmlItem(M, R), S.push(M));
      } else {
        const O = _(R);
        C.push(O);
        const M = E.take(O), N = M && this._reuseGeneratedItem(M, R) || this._buildGeneratedItem(R);
        N && S.push(N);
      }
    }
    return xe("ashlar-list", this.name, C, this.tbody), S;
  }, I.prototype._reuseItem = function(y, w) {
    const T = A(y._ashlarSeen, w);
    return T === !1 ? null : (T !== null && (dn(y._ashlarTokens, w), lt(y, T)), this._markItem(y, w), y);
  }, I.prototype._reuseGeneratedItem = function(y, w) {
    if (!k(y._ashlarSeen, w)) return null;
    const T = A(y._ashlarSeen, w);
    return T === !1 ? null : (T !== null && lt(y, T), this._markItem(y, w), y);
  }, I.prototype._buildTemplateItem = function(y) {
    let w = it(this.dom, this.name + "-row", "ashlar-list");
    if (!w) {
      const L = this.dom.querySelector("template[data-ashlar-item]");
      L && (w = document.importNode(L.content, !0));
    }
    const T = w ? w.querySelector("[data-ashlar-item]") || w.firstElementChild : null;
    return T ? (T._ashlarTokens = Ur(T), dn(T._ashlarTokens, y), lt(T, y), this._markItem(T, y), T) : null;
  }, I.prototype._buildGeneratedItem = function(y) {
    const w = document.createElement(this.isUl ? "li" : "div");
    if (w.setAttribute("data-ashlar-item", ""), w._ashlarGenerated = !0, y && typeof y == "object") {
      for (const T in y)
        if (T !== "html" && y[T] != null) {
          const L = document.createElement("span");
          L.setAttribute("data-ashlar-field", T), L.textContent = String(y[T]), w.appendChild(L);
        }
    }
    return this._markItem(w, y), w;
  }, I.prototype._buildItem = function(y) {
    if (this._hasRowTemplate()) {
      const w = this._buildTemplateItem(y);
      if (w) return w;
    }
    if (y && y.html) {
      const w = this._parseHtmlItem(y.html);
      return w && (w._ashlarHtml = y.html, w._ashlarHtmlKey = Re(y, "data-ashlar-item-id"), this._markHtmlItem(w, y)), w;
    }
    return this._buildGeneratedItem(y);
  }, I.prototype._markItem = function(y, w) {
    y._ashlarRecord = w, (y._ashlarTokens || y._ashlarGenerated) && (y._ashlarSeen = Object.assign({}, w));
    const T = _(w);
    if (T === null ? y.removeAttribute("data-ashlar-item-id") : y.getAttribute("data-ashlar-item-id") !== T && y.setAttribute("data-ashlar-item-id", T), this._selectable) {
      const L = T !== null && this.selectedIds.has(T);
      y.classList.toggle("ashlar-item-selected", L);
      const v = y.querySelector("[data-ashlar-item-select]");
      v && v.checked !== L && (v.checked = L);
    }
  }, I.prototype._markHtmlItem = function(y, w) {
    if (y._ashlarRecord = w, w.id != null) {
      const T = String(w.id);
      y.getAttribute("data-ashlar-item-id") !== T && y.setAttribute("data-ashlar-item-id", T);
    }
    if (this._selectable) {
      const T = y.getAttribute("data-ashlar-item-id"), L = T !== null && this.selectedIds.has(T);
      y.classList.toggle("ashlar-item-selected", L);
      const v = y.querySelector("[data-ashlar-item-select]");
      v && v.checked !== L && (v.checked = L);
    }
  }, I.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let w = 0; w < y.length; w++) {
      const T = y[w].getAttribute("data-ashlar-item-id"), L = T != null && this.selectedIds.has(String(T));
      y[w].classList.toggle("ashlar-item-selected", L);
      const v = y[w].querySelector("[data-ashlar-item-select]");
      v && (v.checked = L);
    }
    this._updateSelectAll();
  }, I.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const y = this;
    this._onSelectionChange = function(w) {
      const T = w.target.closest("[data-ashlar-item-select]");
      if (!T) return;
      const L = T.closest("[data-ashlar-item]");
      if (!L) return;
      const v = L.getAttribute("data-ashlar-item-id");
      if (v == null) {
        T.checked = !1;
        return;
      }
      T.checked ? (y.selectedIds.add(String(v)), L.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(v)), L.classList.remove("ashlar-item-selected")), y._updateSelectAll(), y._updateFooter(), q(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const w = y._selectAllCheckbox.checked, T = y.tbody.querySelectorAll("[data-ashlar-item]");
      for (let L = 0; L < T.length; L++) {
        const v = T[L], E = v.getAttribute("data-ashlar-item-id"), C = v.querySelector("[data-ashlar-item-select]");
        E != null && (w ? (y.selectedIds.add(String(E)), v.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(E)), v.classList.remove("ashlar-item-selected")), C && (C.checked = w));
      }
      q(y.dom, "ashlar-list:select-all", { list: y.name, selected: w }), q(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      }), y._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && dt(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, I.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Gt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const y = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let w = 0; w < y.length; w++) {
          y[w].classList.remove("ashlar-item-selected");
          const T = y[w].querySelector("[data-ashlar-item-select]");
          T && (T.checked = !1);
        }
      }
      for (let y = 0; y < this._data.length; y++) {
        const w = this._data[y] && this._data[y].el;
        if (w) {
          w.classList.remove("ashlar-item-selected");
          const T = w.querySelector("[data-ashlar-item-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, I.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    let w = !0, T = !1;
    for (let L = 0; L < y.length; L++) {
      const v = y[L].getAttribute("data-ashlar-item-id");
      if (v != null && (T = !0, !this.selectedIds.has(v))) {
        w = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = T && w;
  }, I.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Ir(this, "ashlar-list:request-data", "list");
  }, I.prototype._enterWindowedMode = function() {
    const y = this, w = this.dom;
    this._onCacheChange = function() {
      y._cache !== T || w.getAttribute("data-ashlar-list-source") !== y._boundSource || (y.totalCount = y._cache.grandTotal, y.visibleCount = y._cache.logicalTotal, y._lastTotal = y._cache.grandTotal, y.isLoaded = !0, y._initialLoaded = !0, y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), q(w, "ashlar-list:rendered", {
        list: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      }));
    }, this._renderBatch = Pt(this._onCacheChange);
    const T = this._cache = Zr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, v, E) {
        w.getAttribute("data-ashlar-list-source") === y._boundSource && q(w, "ashlar-list:request-data", {
          list: y.name,
          sort: L.sort,
          filters: L.filters,
          search: L.search,
          offset: v,
          limit: E,
          queryGen: y._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && dt(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, I.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const y = this._declaredTotal, w = y > 0 ? y : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: w,
        filtered: w
      });
    } else
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, I.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Gt(this._authoredVisibility, this._selectAllCheckbox);
  }, I.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, I.prototype._updateFooter = function() {
    let y = 0, w = 0;
    this.isDataDriven ? (y = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount) : (y = this._data.length, w = this._filteredData.length);
    const T = w < y;
    if (this._totalSpan && (this._totalSpan.textContent = f(y, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = T ? f(w, this.dom) : ""), this._filteredWrap && dt(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = L > 0 ? f(L, this.dom) : "", this._selectedWrap && dt(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, I.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, I.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const y = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), y && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const w of Array.from(this._authoredVisibility.keys())) Gt(this._authoredVisibility, w);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, j(t, e, I, "ashlar-list", {
    attributes: m
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(m) {
    const u = m[e];
    u && h.call(u);
  }
  const a = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, o = "http://www.w3.org/2000/svg", d = 36, i = 16, s = 2 * Math.PI * i;
  function l(m) {
    return this.dom = m, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, c.call(this), h.call(this), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(m, u) {
    const f = document.createElementNS(o, m);
    for (const [b, g] of Object.entries(u))
      f.setAttribute(b, g);
    return f;
  }
  function c() {
    this.svg = r("svg", {
      viewBox: "0 0 " + d + " " + d,
      width: d,
      height: d
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: d / 2,
      cy: d / 2,
      r: i,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: d / 2,
      cy: d / 2,
      r: i,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": s,
      "stroke-dashoffset": s,
      transform: "rotate(-90 " + d / 2 + " " + d / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function h() {
    const m = this.dom.getAttribute("data-ashlar-circular-progress"), u = this.dom.getAttribute("data-ashlar-circular-progress-max"), f = ca(m, u || 100), b = s - f.percentage / 100 * s;
    this.progressCircle.setAttribute("stroke-dashoffset", b);
    const g = this.dom.getAttribute("data-ashlar-circular-progress-label"), p = g !== null ? g : Math.round(f.percentage) + "%";
    this.labelEl.textContent = p, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(f.min)), this.dom.setAttribute("aria-valuemax", String(f.max)), this.dom.setAttribute("aria-valuenow", String(f.clampedValue)), this.dom.setAttribute("aria-valuetext", p), q(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: f.value,
      max: f.max,
      percentage: f.percentage
    });
  }
  j(t, e, l, "ashlar-circular-progress", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-sortable": { effect: d, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function o(i) {
    this.dom = i, this.isEnabled = i.getAttribute(t) !== "disabled", this._dragging = null, i.setAttribute("aria-roledescription", "sortable list");
    const s = this;
    return this._onPointerDown = function(l) {
      s.isEnabled && s._handlePointerDown(l);
    }, i.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(l) {
      const r = l.target.closest("[" + n + "]");
      !r || !i.contains(r) || (l.preventDefault(), l.stopPropagation());
    }, i.addEventListener("click", this._onHandleClick, !0), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, o.prototype._handlePointerDown = function(i) {
    let s = i.target.closest("[" + n + "]"), l;
    if (s) {
      for (l = s; l && l.parentElement !== this.dom; )
        l = l.parentElement;
      if (!l || l.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (l = i.target; l && l.parentElement !== this.dom; )
        l = l.parentElement;
      if (!l || l.parentElement !== this.dom) return;
      s = l;
    }
    const c = Array.from(this.dom.children).indexOf(l);
    if ($(this.dom, "ashlar-sortable:before-drag", {
      item: l,
      index: c
    }).defaultPrevented) return;
    i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation(), s.setPointerCapture(i.pointerId), this._dragging = l, l.classList.add("ashlar-sortable--dragging"), l.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), q(this.dom, "ashlar-sortable:drag-start", {
      item: l,
      index: c
    });
    const m = this;
    let u = null, f = null;
    const b = function(p) {
      f = p, !u && (u = requestAnimationFrame(function() {
        u = null, f && m._handlePointerMove(f);
      }));
    }, g = function(p) {
      u && (cancelAnimationFrame(u), u = null), m._handlePointerEnd(p), s.removeEventListener("pointermove", b), s.removeEventListener("pointerup", g), s.removeEventListener("pointercancel", g);
    };
    s.addEventListener("pointermove", b), s.addEventListener("pointerup", g), s.addEventListener("pointercancel", g);
  }, o.prototype._handlePointerMove = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const s = Array.from(this.dom.children), l = this._dragging;
    let r = null, c = null;
    for (let h = 0; h < s.length; h++) {
      const m = s[h];
      if (m === l) continue;
      const u = m.getBoundingClientRect(), f = u.top + u.height / 2;
      if (i.clientY >= u.top && i.clientY < f) {
        r = m, c = "before";
        break;
      } else if (i.clientY >= f && i.clientY <= u.bottom) {
        r = m, c = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === c)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = c;
      for (let h = 0; h < s.length; h++) {
        const m = s[h];
        m !== r && (m.classList.contains("ashlar-sortable--drop-before") && m.classList.remove("ashlar-sortable--drop-before"), m.classList.contains("ashlar-sortable--drop-after") && m.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const h = c === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", m = c === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(m) && r.classList.remove(m), r.classList.contains(h) || r.classList.add(h);
      }
    }
  }, o.prototype._handlePointerEnd = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const s = this._dragging, l = Array.from(this.dom.children), r = l.indexOf(s);
    let c = null, h = null;
    for (const m of l) {
      if (m.classList.contains("ashlar-sortable--drop-before")) {
        c = m, h = "before";
        break;
      }
      if (m.classList.contains("ashlar-sortable--drop-after")) {
        c = m, h = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const m of l)
      m.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (s.classList.remove("ashlar-sortable--dragging"), s.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), c && c !== s) {
      h === "before" ? this.dom.insertBefore(s, c) : this.dom.insertBefore(s, c.nextElementSibling);
      const u = Array.from(this.dom.children).indexOf(s);
      q(this.dom, "ashlar-sortable:reordered", {
        item: s,
        oldIndex: r,
        newIndex: u
      });
    }
    this._dragging = null;
  };
  function d(i) {
    const s = i[e];
    if (!s) return;
    const l = i.getAttribute(t) !== "disabled";
    l !== s.isEnabled && (s.isEnabled = l, q(i, l ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: i }));
  }
  j(t, e, o, "ashlar-sortable", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: s, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: l, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function d(r) {
    if (r[e]) return r[e];
    if (r[e] = this, this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return W("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const h of [this.available, this.selected])
      for (const m of h.children)
        this._initial.push(m);
    this.sync();
    const c = this;
    return this._formReset = he(r, function() {
      c.sync();
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] === this && (this._onChange && this.dom.removeEventListener("change", this._onChange), this._formReset && this._formReset.dispose(), delete this.dom[e]);
  }, d.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, d.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, d.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let h = 0; h < r.length; h++)
      this._initial.includes(r[h]) || this._initial.push(r[h]);
    let c = 0;
    for (let h = 0; h < this._initial.length; h++) {
      const m = this._initial[h];
      if (!m.isConnected) continue;
      const u = m.querySelector('input[type="checkbox"]');
      if (!u) continue;
      let f;
      u.checked ? this.max === null || c < this.max ? (f = this.selected, c++) : (u.checked = !1, f = this.available) : f = this.available, f.appendChild(m);
    }
  }, d.prototype._onChange = function(r) {
    const c = r.target.closest('input[type="checkbox"]');
    if (!c) return;
    const h = c.closest("li");
    if (!h) return;
    const m = h.parentElement;
    if (m !== this.available && m !== this.selected) return;
    if (!this.isEnabled) {
      c.checked = !c.checked;
      return;
    }
    const u = c.checked ? this.selected : this.available;
    if (m === u) return;
    if (u === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      c.checked = !c.checked, q(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: h,
        checkbox: c,
        count: this.selected.children.length
      });
      return;
    }
    const f = { item: h, from: m, to: u, checkbox: c };
    if ($(this.dom, "ashlar-picklist:before-move", f).defaultPrevented) {
      c.checked = !c.checked;
      return;
    }
    const b = document.activeElement === c;
    u.appendChild(h), b && c.focus(), q(this.dom, "ashlar-picklist:move", f);
  };
  function i(r) {
    const c = r.getAttribute(a);
    if (c === null || c === "") return null;
    const h = parseInt(c, 10);
    return isNaN(h) || h < 0 ? null : h;
  }
  function s(r) {
    const c = r[e];
    if (!c) return;
    const h = r.getAttribute(t) !== "disabled";
    h !== c.isEnabled && (c.isEnabled = h, q(r, h ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function l(r) {
    const c = r[e];
    c && (c.max = i(r));
  }
  j(t, e, d, "ashlar-picklist", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(h, m, u) {
    return h.getAttribute(m) || u;
  }
  function i(h, m, u) {
    const f = parseFloat(h.getAttribute(m));
    return isNaN(f) || f <= 0 ? u : f;
  }
  function s(h) {
    const m = document.createElement("span");
    return m.setAttribute(a, ""), m.setAttribute("role", "alert"), m.textContent = h, m;
  }
  const l = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: d, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (h, m) => h.getAttribute(m) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Z(l);
  function c(h) {
    this.dom = h, J(this, h, r), this.revertTimer = null, this._submitted = !1, this.idleEl = h.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = h.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : h.textContent.trim();
    const m = this;
    return this._onClick = function(u) {
      if (!Ft(u))
        if (!m.confirming)
          u.preventDefault(), u.stopImmediatePropagation(), m._enterConfirm();
        else {
          if (m._submitted) return;
          m._submitted = !0, m._reset();
        }
    }, h.addEventListener("click", this._onClick), this;
  }
  c.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const h = this.activeEl ? this.activeEl.textContent.trim() : "";
      h && (this.dom.setAttribute("aria-label", h), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const h = this.dom.querySelector("svg.ashlar-icon use");
      h && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = h.getAttribute("href"), h.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(s(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, c.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const h = this, m = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      h._reset();
    }, m);
  }, c.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const h = this.dom.querySelector("svg.ashlar-icon use");
      h && this.originalIconHref && h.setAttribute("href", this.originalIconHref);
      const m = this.dom.querySelector("[" + a + "]");
      m && m.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, j(t, e, c, "ashlar-confirm", {
    attributes: l
  });
})();
function vr(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function Ae(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function ks(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
}
function Ar(t, e) {
  return t < e;
}
function Er(t, e) {
  return t > e;
}
function Cs(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const o = /\[(\d+)\]/g;
    for (let d = 0; d < t.length; d++) {
      const i = t[d];
      if (typeof i != "string") continue;
      o.lastIndex = 0;
      let s;
      for (; (s = o.exec(i)) !== null; ) {
        const l = parseInt(s[1], 10);
        l > n && (n = l);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
}
function Ls(t) {
  if (Array.isArray(t)) return t;
  if (typeof t == "string" && t.trim() !== "")
    try {
      const e = JSON.parse(t);
      if (Array.isArray(e)) return e;
    } catch {
      return null;
    }
  return null;
}
function xs(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let a = e.length - 1; a >= 0; a--) {
    const o = e[a].slice(1, -1);
    if (o !== "" && !/^\d+$/.test(o))
      return o;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Rs(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", o = t.indexOf(a);
  return o === -1 ? t : t.slice(0, o) + "[" + n + "]" + t.slice(o + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", o = "data-ashlar-repeater-add", d = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const s = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: h, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: h, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, l = Z(s), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function c(m) {
    this.dom = m, J(this, m, l), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const u = this;
    return this._onClick = function(f) {
      if (Ft(f)) return;
      const b = f.target.closest("[" + o + "]");
      if (b && u._ownsElement(b)) {
        if (b.disabled) return;
        f.preventDefault(), u.add(null, { focus: !0 });
        return;
      }
      const g = f.target.closest("[" + i + "]");
      if (g && u._ownsElement(g)) {
        if (g.disabled) return;
        f.preventDefault();
        const p = u._resolveItemFromDescendant(g);
        p && u.remove(p, { focusNeighbor: !0 });
      }
    }, m.addEventListener("click", this._onClick), this._onRequestAdd = function(f) {
      if (f.target !== u.dom) return;
      const b = f.detail || {};
      u.add(b.values !== void 0 ? b.values : null, {
        focus: !!b.focus
      });
    }, this._onRequestRemove = function(f) {
      if (f.target !== u.dom || !f.detail) return;
      const b = f.detail.item !== void 0 ? f.detail.item : f.detail.index;
      b != null && u.remove(b, { focusNeighbor: !!f.detail.focusNeighbor });
    }, m.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), m.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(f) {
      f.target === u.listEl && (u.reindex && u._reindexItems(), u._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(f) {
      if (f.target === u.dom) {
        u._handleFill(f.detail);
        return;
      }
      u._form && f.target === u._form && !u.dom.hasAttribute("data-ashlar-fillable") && u._handleFill(f.detail);
    }, m.addEventListener("ashlar-fill", this._onFill), this._form = m.closest("form"), this._form && this._form !== m && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(c.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(c.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), c.prototype._ownsElement = function(m) {
    return !!m && m.closest("[" + t + "]") === this.dom;
  }, c.prototype._getBounds = function() {
    return ks(this._minRaw, this._maxRaw);
  }, c.prototype._resolveList = function() {
    const m = this.dom.querySelectorAll("[" + n + "]");
    for (let u = 0; u < m.length; u++)
      if (this._ownsElement(m[u])) return m[u];
    return this.dom;
  }, c.prototype._getItems = function() {
    const m = this.listEl.children, u = [], f = this.listEl === this.dom;
    for (let b = 0; b < m.length; b++) {
      const g = m[b];
      g.tagName !== "TEMPLATE" && (f && !g.hasAttribute(a) || u.push(g));
    }
    return u;
  }, c.prototype._resolveItemFromDescendant = function(m) {
    let u = m;
    for (; u && u.parentElement !== this.listEl; )
      u = u.parentElement;
    return !u || u.parentElement !== this.listEl || u.tagName === "TEMPLATE" || this.listEl === this.dom && !u.hasAttribute(a) ? null : u;
  }, c.prototype._detectInitialNextIndex = function() {
    const m = this._getItems(), u = [];
    for (let f = 0; f < m.length; f++) {
      const b = m[f];
      b.hasAttribute(a) || b.setAttribute(a, "");
      const g = b.querySelectorAll("[name]");
      for (let p = 0; p < g.length; p++) {
        const _ = g[p].getAttribute("name");
        _ && u.push(_);
      }
      this._itemIndices.set(b, f);
    }
    return Cs(u, m.length);
  }, c.prototype._cloneRow = function() {
    const m = this.templateName;
    if (m) {
      const f = this.dom.querySelectorAll('template[data-ashlar-template="' + m + '"]');
      for (let b = 0; b < f.length; b++)
        if (this._ownsElement(f[b]))
          return f[b].content.cloneNode(!0);
      return it(this.dom, m, "ashlar-repeater");
    }
    const u = this.dom.querySelectorAll("template");
    for (let f = 0; f < u.length; f++)
      if (this._ownsElement(u[f]))
        return u[f].content.cloneNode(!0);
    return Be() && W("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, c.prototype._applyTokens = function(m, u) {
    const f = Array.from(m.querySelectorAll("*"));
    f.unshift(m);
    for (let b = 0; b < f.length; b++) {
      const g = f[b], p = g.attributes;
      let _ = null;
      for (let A = 0; A < p.length; A++) {
        const k = p[A];
        vr(k.value) && (_ || (_ = /* @__PURE__ */ new Map()), _.set(k.name, k.value), g.setAttribute(k.name, Ae(k.value, u)));
      }
      _ && this._attrTemplates.set(g, _), g.id && (!_ || !_.has("id")) && document.getElementById(g.id) && g.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const b = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (; b.nextNode(); ) {
        const g = b.currentNode;
        vr(g.textContent) && (this._textTemplates.set(g, g.textContent), g.textContent = Ae(g.textContent, u));
      }
    }
    this._itemIndices.set(m, u);
  }, c.prototype._populateRow = function(m, u) {
    if (u == null) return;
    const f = m.querySelectorAll("input, textarea, select");
    if (typeof u != "object") {
      for (let b = 0; b < f.length; b++) {
        const g = f[b];
        if (!(g.type === "hidden" || g.type === "button" || g.type === "submit" || g.type === "file")) {
          g.type === "checkbox" ? g.checked = Ce(u) : g.value = String(u);
          break;
        }
      }
      return;
    }
    for (let b = 0; b < f.length; b++) {
      const g = f[b];
      if (g.type === "button" || g.type === "submit" || g.type === "file") continue;
      const p = g.getAttribute("data-ashlar-fill-as");
      let _ = null;
      if (p && p in u)
        _ = p;
      else if (g.name && g.name in u)
        _ = g.name;
      else if (g.name) {
        const k = xs(g.name);
        k && k in u && (_ = k);
      }
      if (_ === null) continue;
      const A = u[_];
      if (g.type === "checkbox")
        Array.isArray(A) ? g.checked = A.indexOf(g.value) !== -1 : g.checked = Ce(A);
      else if (g.type === "radio")
        g.checked = g.value === String(A);
      else if (g.type === "select-multiple" && Array.isArray(A))
        for (let k = 0; k < g.options.length; k++)
          g.options[k].selected = A.indexOf(g.options[k].value) !== -1;
      else
        g.value = A == null ? "" : String(A), g.tagName === "SELECT" && A != null && g.setAttribute("data-ashlar-value", String(A));
    }
    lt(m, u);
  }, c.prototype._reindexItems = function() {
    const m = this._getItems();
    for (let u = 0; u < m.length; u++) {
      const f = m[u], b = this._itemIndices.has(f) ? this._itemIndices.get(f) : u, g = Array.from(f.querySelectorAll("*"));
      g.unshift(f);
      for (let p = 0; p < g.length; p++) {
        const _ = g[p], A = this._attrTemplates.get(_);
        if (A)
          A.forEach(function(k, I) {
            _.setAttribute(I, Ae(k, u));
          });
        else if (b !== u) {
          const k = _.getAttribute("name");
          k && k.indexOf("[" + b + "]") !== -1 && _.setAttribute("name", Rs(k, b, u));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const p = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        for (; p.nextNode(); ) {
          const _ = p.currentNode, A = this._textTemplates.get(_);
          A !== void 0 && (_.textContent = Ae(A, u));
        }
      }
      this._itemIndices.set(f, u);
    }
    this._nextIndex = m.length, q(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: m.length
    });
  }, c.prototype._getAddTriggers = function() {
    const m = [], u = this.dom.querySelectorAll("[" + o + "]");
    for (let f = 0; f < u.length; f++)
      this._ownsElement(u[f]) && m.push(u[f]);
    if (this.dom.id) {
      const f = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, b = document.querySelectorAll("[" + d + '="' + f + '"]');
      for (let g = 0; g < b.length; g++)
        m.push(b[g]);
    }
    return m;
  }, c.prototype._snapshotTrigger = function(m) {
    this._triggerSnapshots.has(m) || this._triggerSnapshots.set(m, {
      disabled: m.disabled,
      ariaDisabled: m.getAttribute("aria-disabled")
    });
  }, c.prototype._restoreTrigger = function(m) {
    const u = this._triggerSnapshots.get(m);
    u && (m.disabled = u.disabled, u.ariaDisabled !== null ? m.setAttribute("aria-disabled", u.ariaDisabled) : m.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(m));
  }, c.prototype._syncControls = function() {
    const m = this._getBounds(), u = this._getItems(), f = u.length, b = Ar(f, m.max), g = Er(f, m.min), p = this._getAddTriggers();
    for (let _ = 0; _ < p.length; _++) {
      const A = p[_];
      this._snapshotTrigger(A), A.disabled = !b, b ? A.removeAttribute("aria-disabled") : A.setAttribute("aria-disabled", "true");
    }
    for (let _ = 0; _ < u.length; _++) {
      const A = u[_].querySelectorAll("[" + i + "]");
      for (let k = 0; k < A.length; k++) {
        const I = A[k];
        this._ownsElement(I) && (this._snapshotTrigger(I), I.disabled = !g, g ? I.removeAttribute("aria-disabled") : I.setAttribute("aria-disabled", "true"));
      }
    }
  }, c.prototype._ensureMin = function() {
    const m = this._getBounds();
    let u = m.min;
    for (; this._getItems().length < m.min && u-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, c.prototype._handleFill = function(m) {
    if (m == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const u = this.templateName;
    if (!u || !(u in m)) return;
    const f = Ls(m[u]);
    if (f === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const b = this._getBounds(), g = Math.min(f.length, b.max);
    for (let p = 0; p < g; p++)
      this.add(f[p], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, c.prototype._focusFirstControl = function(m) {
    if (!m) return;
    const u = m.querySelector(r);
    u && typeof u.focus == "function" && u.focus();
  }, c.prototype._focusAfterRemove = function(m) {
    const u = this._getItems();
    if (u.length > 0) {
      const b = u[Math.min(m, u.length - 1)], g = b.querySelector(r) || b.querySelector("[" + i + "]:not(:disabled)");
      if (g && typeof g.focus == "function") {
        g.focus();
        return;
      }
    }
    const f = this._getAddTriggers();
    for (let b = 0; b < f.length; b++)
      if (!f[b].disabled && typeof f[b].focus == "function") {
        f[b].focus();
        return;
      }
  }, c.prototype.add = function(m, u) {
    if (this._destroyed) return null;
    const f = u || {}, b = this._getBounds(), g = this._getItems().length;
    if (!Ar(g, b.max))
      return q(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: b.max,
        count: g
      }), null;
    const p = this.reindex ? g : this._nextIndex;
    if (!f._silent && $(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: p,
      count: g
    }).defaultPrevented)
      return null;
    const _ = this._cloneRow();
    if (!_) return null;
    const A = _.firstElementChild;
    return A ? (A.hasAttribute(a) || A.setAttribute(a, ""), this._applyTokens(A, p), this._populateRow(A, m), this.listEl.appendChild(A), this._nextIndex = Math.max(this._nextIndex + 1, p + 1), this._syncControls(), f.focus && this._focusFirstControl(A), f._silent || q(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: A,
      index: p,
      count: this._getItems().length
    }), A) : null;
  }, c.prototype.remove = function(m, u) {
    if (this._destroyed) return !1;
    const f = u || {}, b = this._getBounds(), g = this._getItems();
    let p = null, _ = -1;
    if (typeof m == "number" ? (_ = m, p = g[_] || null) : (p = m, _ = g.indexOf(p)), !p || _ === -1) return !1;
    if (!f.force && !Er(g.length, b.min))
      return q(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: b.min,
        count: g.length
      }), !1;
    const A = this._itemIndices.has(p) ? this._itemIndices.get(p) : _;
    if (!f._silent && $(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: p,
      index: A,
      count: g.length
    }).defaultPrevented)
      return !1;
    const k = !!(document.activeElement && p.contains(document.activeElement));
    return p.parentNode && p.parentNode.removeChild(p), this.reindex && !f._skipReindex && this._reindexItems(), this._syncControls(), f.focusNeighbor && k && this._focusAfterRemove(_), f._silent || q(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: p,
      index: A,
      count: this._getItems().length
    }), !0;
  }, c.prototype.clear = function(m) {
    if (this._destroyed) return;
    const u = m || {}, f = this._getItems();
    for (let b = f.length - 1; b >= 0 && this.remove(f[b], {
      force: !!u.force,
      _silent: !!u._silent,
      _skipReindex: !0
    }); b--)
      ;
    this.reindex && !u._silent && this._reindexItems(), this._syncControls();
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const m of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(m);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function h(m) {
    const u = m[e];
    u && (u._ensureMin(), u._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(m) {
    if (Ft(m)) return;
    const u = m.target.closest("[" + d + "]");
    if (!u || u.disabled) return;
    const f = u.getAttribute(d);
    if (!f) return;
    const b = document.getElementById(f);
    b && (m.preventDefault(), q(b, "ashlar-repeater:request-add", { focus: !0 }));
  }), j(t, e, c, "ashlar-repeater", {
    attributes: s
  });
})();
function Is(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function qs(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Ds(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function Sr(t, e = {}) {
  if (!t) return { ...e };
  if (typeof t == "object" && t !== null && !Array.isArray(t))
    return { ...t };
  if (typeof t == "string")
    try {
      const n = JSON.parse(t);
      if (typeof n == "object" && n !== null && !Array.isArray(n))
        return n;
    } catch {
    }
  return { ...e };
}
function sn(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const o = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (o) return o;
    } catch {
    }
  return t;
}
function Os(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), o = (n || "").toLowerCase().trim(), d = [];
  for (const [i, s] of Object.entries(t)) {
    const l = i.toLowerCase().trim();
    !a.has(i) && !a.has(l) && (!o || l !== o) && d.push([i, s]);
  }
  return d;
}
function Ms(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let o = t;
    for (let s = 0; s < a.length; s++) {
      if (o == null || typeof o != "object") {
        o = void 0;
        break;
      }
      o = o[a[s]];
    }
    if (o && typeof o == "object" && o[e] !== void 0 && o[e] !== null)
      return String(o[e]);
    const d = `${n}[${e}]`;
    if (t[d] !== void 0 && t[d] !== null)
      return String(t[d]);
    const i = `${n}.${e}`;
    return t[i] !== void 0 && t[i] !== null ? String(t[i]) : "";
  }
  return t[e] !== void 0 && t[e] !== null ? String(t[e]) : "";
}
(function() {
  const t = "data-ashlar-translations", e = "ashlarTranslations";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-translations": { type: "marker", description: "Mounts multi-language translation coordinator on form container" },
    "data-ashlar-translations-default": { prop: "defaultLang", read: Y, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ashlar-translations-placeholder": { prop: "placeholderLabel", read: Y, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ashlar-translations-remove-label": { prop: "removeLabel", read: Y, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: Fn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = Z(n);
  function o(d) {
    this.dom = d, J(this, d, a), this.dict = Mn(d, "data-ashlar-translations-dict"), this.locale = tt(d), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = d.querySelector("[data-ashlar-translations-active]"), this.menuEl = d.querySelector("[data-ashlar-translations-menu]") || d.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = Sr(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(s) {
      if (Ft(s)) return;
      const l = s.target.closest("button[data-ashlar-translations-lang]");
      if (!l || !i.menuEl.contains(l)) return;
      s.preventDefault(), s.stopPropagation();
      const r = l.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(s) {
      if (Ft(s)) return;
      const l = s.target.closest("button");
      if (!l || !i.badgesEl.contains(l)) return;
      const r = l.closest("[data-ashlar-translations-lang]"), c = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      c && (s.preventDefault(), s.stopPropagation(), i.removeLanguage(c));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(s) {
      s.detail && s.detail.lang && i.addLanguage(s.detail.lang, s.detail.values);
    }, this._onRequestRemove = function(s) {
      s.detail && s.detail.lang && i.removeLanguage(s.detail.lang);
    }, d.addEventListener("ashlar-translations:request-add", this._onRequestAdd), d.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(s) {
      if (s.target !== i.dom || (i._clearLanguages(), !s.detail)) return;
      const l = Sr(s.detail.trans);
      for (const r of Object.keys(l))
        i.addLanguage(r, l[r]);
    }, d.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  o.prototype._applyDefaultLangToWrapper = function(d) {
    if (!this.defaultLang || !d) return;
    const i = d.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const s of i)
      s.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(s);
  }, o.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const d = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of d)
      this._applyDefaultLangToWrapper(i);
  }, o.prototype._cloneForWrapper = function(d, i, s) {
    if (!d || !i || d.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const l = d.getAttribute("data-ashlar-translatable"), r = d.getAttribute("data-ashlar-translations-prefix") || "", c = d.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || d.querySelector("input, textarea, select");
    if (!c) return;
    const h = sn(i, this.locales, this.locale), m = this.dict && this.dict.placeholder || this.placeholderLabel, u = qs(m, h), f = c.cloneNode(c.tagName === "SELECT");
    f.name = Is(l, i, r), f.value = s ? Ms(s, l, r) : "", f.removeAttribute("id"), "placeholder" in f && (f.placeholder = u), f.setAttribute("aria-label", u), f.setAttribute("data-ashlar-translatable-lang", i);
    const b = d.querySelectorAll("[data-ashlar-translatable-lang]"), g = b.length > 0 ? b[b.length - 1] : c;
    g.parentNode.insertBefore(f, g.nextSibling), this._clonedFields.add(f);
  }, o.prototype._syncWrapper = function(d) {
    if (d) {
      this._applyDefaultLangToWrapper(d);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(d, i, null);
    }
  }, o.prototype._onSubtreeChange = function(d) {
    if (!(!d || !d.addedNodes || !d.addedNodes.length))
      for (let i = 0; i < d.addedNodes.length; i++) {
        const s = d.addedNodes[i];
        if (s.nodeType === 1 && (s.matches && s.matches("[data-ashlar-translatable]") && this._syncWrapper(s), s.querySelectorAll)) {
          const l = s.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < l.length; r++)
            this._syncWrapper(l[r]);
        }
      }
  }, o.prototype._detectExisting = function() {
    const d = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of d) {
      const s = i.getAttribute("data-ashlar-translatable-lang");
      s && s !== this.defaultLang && this.activeLanguages.add(s);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, o.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const d = Os(this.locales, this.activeLanguages, this.defaultLang);
    for (let s = 0; s < d.length; s++) {
      const [l, r] = d[s], c = it(this.dom, "ashlar-translations-menu-item") || Le("ashlar-translations-menu-item", "ashlar-translations");
      if (!c) return;
      const h = c.querySelector("[data-ashlar-translations-lang]");
      h && (h.setAttribute("data-ashlar-translations-lang", l), h.textContent = r, this.menuEl.appendChild(c));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = d.length === 0);
  }, o.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const d = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(s) {
      const l = it(d.dom, "ashlar-translations-badge") || Le("ashlar-translations-badge", "ashlar-translations");
      if (!l) return;
      const r = l.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", s);
      const c = sn(s, d.locales, d.locale), h = r.querySelector("span");
      h && (h.textContent = c);
      const m = r.querySelector("button");
      m && m.setAttribute("aria-label", Ds(i, c)), d.badgesEl.appendChild(l);
    });
  }, o.prototype._removeLanguageFields = function(d) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + d + '"]');
    for (const s of i)
      this._clonedFields.delete(s), s.parentNode.removeChild(s);
    this.activeLanguages.delete(d);
  }, o.prototype._clearLanguages = function() {
    for (const d of Array.from(this.activeLanguages))
      this._removeLanguageFields(d);
    this._updateDropdown(), this._updateBadges();
  }, o.prototype.addLanguage = function(d, i) {
    if (!d || d === this.defaultLang || this.activeLanguages.has(d)) return;
    const s = sn(d, this.locales, this.locale);
    if ($(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: d,
      langName: s
    }).defaultPrevented) return;
    this.activeLanguages.add(d), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const c of r)
      this._cloneForWrapper(c, d, i);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: d,
      langName: s
    });
  }, o.prototype.sync = function() {
    const d = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of d)
      this._syncWrapper(i);
  }, o.prototype.removeLanguage = function(d) {
    !d || d === this.defaultLang || !this.activeLanguages.has(d) || $(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: d
    }).defaultPrevented || (this._removeLanguageFields(d), this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: d
    }));
  }, o.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, o.prototype.hasLanguage = function(d) {
    return this.activeLanguages.has(d);
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const d = this.dom.querySelector("[data-ashlar-translations-add]");
    d && this._triggerHiddenSnapshots.has(d) && (d.hidden = this._triggerHiddenSnapshots.get(d), this._triggerHiddenSnapshots.delete(d)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, j(t, e, o, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(d, i) {
      d[e] && d[e]._onSubtreeChange(i);
    }
  });
})();
const Ns = "ashlar-autosave:", Fs = 1e3;
function Ps(t, e) {
  return e ? Ns + (t || "") + ":" + e : null;
}
function Bs(t, e = Fs) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", o = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function i(l) {
    const r = l.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function s(l) {
    const c = l.getAttribute(t) || l.id, h = Ps(window.location.pathname, c);
    if (!h) {
      W("ashlar-autosave: form needs an id or data-ashlar-autosave value", l);
      return;
    }
    this.dom = l, this.key = h;
    let m = null;
    function u() {
      const p = In(l, { exclude: o });
      try {
        localStorage.setItem(h, JSON.stringify(p));
      } catch {
        return;
      }
      q(l, "ashlar-autosave:saved", { target: l, data: p });
    }
    function f() {
      let p;
      try {
        p = localStorage.getItem(h);
      } catch {
        return;
      }
      if (!p) return;
      let _;
      try {
        _ = JSON.parse(p);
      } catch {
        return;
      }
      if ($(l, "ashlar-autosave:before-restore", { target: l, data: _ }).defaultPrevented) return;
      const k = qn(l, _);
      for (let I = 0; I < k.length; I++)
        k[I].dispatchEvent(new Event("input", { bubbles: !0 })), k[I].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(l, "ashlar-autosave:restored", { target: l, data: _ });
    }
    function b() {
      try {
        localStorage.removeItem(h);
      } catch {
        return;
      }
      q(l, "ashlar-autosave:cleared", { target: l });
    }
    this._onFocusout = function(p) {
      const _ = p.target;
      i(_) && _.name && !_.matches(o) && u();
    }, this._onChange = function(p) {
      const _ = p.target;
      i(_) && _.name && !_.matches(o) && u();
    }, this._onSubmit = function() {
      b();
    }, this._onReset = function() {
      b();
    }, this._onClearClick = function(p) {
      p.target.closest("[" + n + "]") && b();
    }, l.addEventListener("focusout", this._onFocusout), l.addEventListener("change", this._onChange), l.addEventListener("submit", this._onSubmit), l.addEventListener("reset", this._onReset), l.addEventListener("click", this._onClearClick);
    const g = Bs(l.getAttribute(a));
    return g > 0 && (this._onInput = function(p) {
      const _ = p.target;
      !i(_) || !_.name || _.matches(o) || (m !== null && clearTimeout(m), m = setTimeout(u, g));
    }, l.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return m;
    }, f(), this;
  }
  s.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const l = this._getInputTimer();
        l !== null && clearTimeout(l);
      }
      delete this.dom[e];
    }
  }, j(t, e, s, "ashlar-autosave", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-editor", e = "ashlarEditor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-editor": { type: "marker", description: "Mounts rich text editor instance on container" },
    "data-ashlar-editor-action": { type: "enum", values: ["bold", "italic", "underline", "strikethrough", "heading-2", "heading-3", "heading-4", "blockquote", "code", "paragraph", "ordered-list", "unordered-list", "link", "unlink", "clear", "confirm-link", "cancel-link"], description: "Rich text toolbar formatting action" },
    "data-ashlar-editor-source": { type: "string", description: "Selector or ID of backing textarea synchronized with editor content" },
    "data-ashlar-placeholder": { type: "string", description: "Placeholder text mirrored onto the rich-text editor surface" }
  }, a = {
    P: !0,
    BR: !0,
    STRONG: !0,
    B: !0,
    EM: !0,
    I: !0,
    U: !0,
    S: !0,
    A: !0,
    UL: !0,
    OL: !0,
    LI: !0,
    H2: !0,
    H3: !0,
    H4: !0,
    BLOCKQUOTE: !0,
    PRE: !0,
    CODE: !0,
    DIV: !0
  }, o = {
    SCRIPT: !0,
    STYLE: !0,
    TEMPLATE: !0,
    NOSCRIPT: !0,
    IFRAME: !0,
    FRAME: !0,
    FRAMESET: !0,
    OBJECT: !0,
    EMBED: !0,
    TITLE: !0,
    TEXTAREA: !0,
    SELECT: !0,
    XMP: !0,
    NOEMBED: !0,
    NOFRAMES: !0
  }, d = /^(?:https?:|mailto:|\/|#)/i;
  function i(y) {
    return d.test(String(y ?? "").replace(/[\u0000-\u0020\u007f]/g, ""));
  }
  const s = {
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough"
  }, l = {
    "heading-2": "h2",
    "heading-3": "h3",
    "heading-4": "h4",
    blockquote: "blockquote",
    code: "pre",
    paragraph: "p"
  }, r = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let c = 0;
  function h(y) {
    return !!(s[y] || l[y] || r[y] || y === "link");
  }
  function m(y) {
    if (y[e]) return y[e];
    y[e] = this, this.dom = y;
    const w = this;
    if (this._textarea = y.querySelector("textarea"), !this._textarea)
      return W("[ashlar-editor] No <textarea> found inside", y), this;
    const T = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), T && this._surface.setAttribute("data-ashlar-placeholder", T);
    const L = this._textarea.id;
    if (L) {
      const C = y.querySelector('label[for="' + L + '"]');
      C && (C.id || (C.id = L + "-label"), this._surface.setAttribute("aria-labelledby", C.id));
    }
    this._surface.id = L ? L + "-surface" : "ashlar-editor-surface-" + ++c;
    const v = this._textarea.value.trim();
    v && this._setSurfaceHTML(v) && this._syncToTextarea();
    const E = y.querySelector('[role="toolbar"]');
    if (E && E.nextSibling ? y.insertBefore(this._surface, E.nextSibling) : y.appendChild(this._surface), E) {
      E.setAttribute("aria-controls", this._surface.id);
      const C = E.querySelectorAll("[data-ashlar-editor-action]");
      for (let S = 0; S < C.length; S++) {
        const x = C[S].getAttribute("data-ashlar-editor-action");
        h(x) && C[S].setAttribute("aria-pressed", "false");
      }
    }
    return this._onInput = function() {
      w._syncToTextarea(), q(w.dom, "ashlar-editor:changed", {
        html: w._textarea.value,
        target: w.dom
      });
    }, this._onMousedownToolbar = function(C) {
      C.target.closest("[data-ashlar-editor-action]") && C.preventDefault();
    }, this._onClickToolbar = function(C) {
      const S = C.target.closest("[data-ashlar-editor-action]");
      if (!S) return;
      const x = S.getAttribute("data-ashlar-editor-action");
      w._execAction(x);
    }, this._onPaste = function(C) {
      C.preventDefault();
      const S = b(C.clipboardData);
      S && w._execEditCommand("insertHTML", S);
    }, this._onDragOver = function(C) {
      const S = C.dataTransfer;
      !S || !S.types.includes("text/html") && !S.types.includes("text/plain") || (C.preventDefault(), S.dropEffect = "copy");
    }, this._onDrop = function(C) {
      g(w, C);
    }, this._onKeydown = function(C) {
      k(w, C);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      w._rafSelection || (w._rafSelection = requestAnimationFrame(function() {
        w._rafSelection = null, document.contains(w._surface) && w._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      w._listeningSelection || (w._listeningSelection = !0, document.addEventListener("selectionchange", w._onSelectionChange));
    }, this._detachSelection = function() {
      w._listeningSelection && (w._listeningSelection = !1, document.removeEventListener("selectionchange", w._onSelectionChange)), w._rafSelection && (cancelAnimationFrame(w._rafSelection), w._rafSelection = null);
    }, this._onFocus = function() {
      w._attachSelection(), w._updateActiveStates(), q(w.dom, "ashlar-editor:focus", { target: w.dom });
    }, this._onBlur = function() {
      w._detachSelection(), w._syncToTextarea(), q(w.dom, "ashlar-editor:blur", { target: w.dom });
    }, this._onTextareaInput = function() {
      const C = w._surface.innerHTML;
      w._setSurfaceHTML(w._textarea.value) && w._syncToTextarea(), w._surface.innerHTML !== C && q(w.dom, "ashlar-editor:changed", {
        html: w._surface.innerHTML,
        target: w.dom
      });
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("dragover", this._onDragOver), this._surface.addEventListener("drop", this._onDrop), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), E && (E.addEventListener("mousedown", this._onMousedownToolbar), E.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(C) {
      const S = C.detail && C.detail.html;
      S !== void 0 && (w._setSurfaceHTML(S), w._syncToTextarea(), q(w.dom, "ashlar-editor:changed", {
        html: w._textarea.value,
        target: w.dom
      }));
    }, y.addEventListener("ashlar-editor:set-content", this._onSetContent), this._formReset = he(this._textarea, function() {
      w._setSurfaceHTML(w._textarea.value) && w._syncToTextarea(), q(y, "ashlar-editor:changed", {
        html: w._surface.innerHTML,
        target: y
      });
    }), this;
  }
  m.prototype._setSurfaceHTML = function(y) {
    const w = [], T = { mutated: !1 }, L = _(y == null ? "" : String(y), w, T);
    return this._surface.innerHTML !== L && (this._surface.innerHTML = L), w.length && Et(this.dom) && W("[ashlar-editor] Sanitizer removed: " + w.join(", "), this.dom), w.length > 0 || T.mutated;
  }, m.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, m.prototype._execEditCommand = function(y, w = null) {
    const T = this._surface, L = T.innerHTML;
    let v = !1;
    const E = () => {
      v = !0;
    };
    T.addEventListener("input", E, !0);
    try {
      document.execCommand(y, !1, w);
    } finally {
      T.removeEventListener("input", E, !0);
    }
    !v && T.innerHTML !== L && this._onInput();
  }, m.prototype._execAction = function(y) {
    if (!(!y || $(this.dom, "ashlar-editor:before-change", {
      action: y,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), s[y])
        this._execEditCommand(s[y]);
      else if (l[y]) {
        const T = l[y], L = u(this._surface);
        L && L.toLowerCase() === T ? this._execEditCommand("formatBlock", "<p>") : this._execEditCommand("formatBlock", "<" + T + ">");
      } else r[y] ? this._execEditCommand(r[y]) : y === "link" ? I(this) : y === "unlink" ? this._execEditCommand("unlink") : y === "clear" && (this._execEditCommand("removeFormat"), this._execEditCommand("formatBlock", "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, m.prototype._updateActiveStates = function() {
    const y = this.dom.querySelector('[role="toolbar"]');
    if (!y) return;
    const w = window.getSelection();
    if (!w || w.rangeCount === 0) return;
    const T = w.anchorNode;
    if (!T || !this._surface.contains(T)) return;
    const L = y.querySelectorAll("[data-ashlar-editor-action]");
    for (let v = 0; v < L.length; v++) {
      const E = L[v], C = E.getAttribute("data-ashlar-editor-action");
      let S = !1;
      if (s[C])
        try {
          S = document.queryCommandState(s[C]);
        } catch {
        }
      else if (l[C]) {
        const x = u(this._surface);
        S = x && x.toLowerCase() === l[C];
      } else if (r[C])
        try {
          S = document.queryCommandState(r[C]);
        } catch {
        }
      else C === "link" && (S = !!f(w.anchorNode, "A", this._surface));
      if (h(C)) {
        const x = String(S);
        E.getAttribute("aria-pressed") !== x && E.setAttribute("aria-pressed", x);
      }
      S ? E.classList.contains("ashlar-editor-active") || E.classList.add("ashlar-editor-active") : E.classList.contains("ashlar-editor-active") && E.classList.remove("ashlar-editor-active");
    }
  }, m.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, m.prototype.setHTML = function(y) {
    this._surface && (this._setSurfaceHTML(y), this._syncToTextarea(), q(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, m.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("dragover", this._onDragOver), this._surface.removeEventListener("drop", this._onDrop), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const y = this.dom.querySelector('[role="toolbar"]');
    if (y && (y.removeEventListener("mousedown", this._onMousedownToolbar), y.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent), this._formReset && this._formReset.dispose(), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const w = this.dom.querySelector(".ashlar-editor__link-popover");
      w && w.remove();
    }
    delete this.dom[e];
  };
  function u(y) {
    const w = window.getSelection();
    if (!w || w.rangeCount === 0) return null;
    let T = w.anchorNode;
    if (!T) return null;
    for (; T && T !== y; ) {
      if (T.nodeType === 1) {
        const L = T.tagName;
        if (L === "H2" || L === "H3" || L === "H4" || L === "BLOCKQUOTE" || L === "PRE" || L === "P")
          return L;
      }
      T = T.parentNode;
    }
    return null;
  }
  function f(y, w, T) {
    for (; y && y !== T; ) {
      if (y.nodeType === 1 && y.tagName === w)
        return y;
      y = y.parentNode;
    }
    return null;
  }
  function b(y) {
    if (!y) return "";
    const w = y.getData("text/html");
    if (w) return _(w);
    const T = y.getData("text/plain");
    if (!T) return "";
    const L = T.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    return _("<p>" + L + "</p>");
  }
  function g(y, w) {
    var S, x;
    if (w.defaultPrevented) return;
    w.preventDefault();
    const T = b(w.dataTransfer);
    if (!T) return;
    const L = y._surface, v = (S = document.caretPositionFromPoint) == null ? void 0 : S.call(document, w.clientX, w.clientY);
    let E = document.createRange();
    v ? E.setStart(v.offsetNode, v.offset) : E = ((x = document.caretRangeFromPoint) == null ? void 0 : x.call(document, w.clientX, w.clientY)) || E, L.contains(E.startContainer) || (E.selectNodeContents(L), E.collapse(!1)), L.focus({ preventScroll: !0 });
    const C = document.getSelection();
    C.removeAllRanges(), C.addRange(E), y._execEditCommand("insertHTML", T);
  }
  function p(y, w) {
    y && y.indexOf(w) === -1 && y.push(w);
  }
  function _(y, w, T) {
    const L = document.createElement("template");
    return L.innerHTML = y, A(L.content, w, T), L.innerHTML;
  }
  function A(y, w, T) {
    const L = Array.from(y.childNodes);
    for (let v = 0; v < L.length; v++) {
      const E = L[v];
      if (E.nodeType === 3) continue;
      if (E.nodeType !== 1) {
        T && (T.mutated = !0), y.removeChild(E);
        continue;
      }
      const C = E.tagName, S = C.toLowerCase();
      if (E.namespaceURI !== "http://www.w3.org/1999/xhtml" || o[C]) {
        p(w, S), T && (T.mutated = !0), y.removeChild(E);
        continue;
      }
      if (a[C]) {
        const x = Array.from(E.attributes);
        for (let R = 0; R < x.length; R++) {
          const O = x[R].name;
          if (C === "A" && O === "href") {
            const M = E.getAttribute("href") || "";
            if (!i(M))
              p(w, "a[href]"), T && (T.mutated = !0), E.removeAttribute("href");
            else {
              const N = M.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
              N !== M && (E.setAttribute("href", N), T && (T.mutated = !0));
            }
          } else {
            if (C === "A" && O === "rel" && E.getAttribute("rel") === "noopener noreferrer")
              continue;
            p(w, S + "[" + O + "]"), T && (T.mutated = !0), E.removeAttribute(O);
          }
        }
        C === "A" && E.getAttribute("rel") !== "noopener noreferrer" && (E.setAttribute("rel", "noopener noreferrer"), T && (T.mutated = !0)), A(E, w, T);
      } else {
        for (A(E, w, T), p(w, S), T && (T.mutated = !0); E.firstChild; )
          y.insertBefore(E.firstChild, E);
        y.removeChild(E);
      }
    }
  }
  function k(y, w) {
    if (!(w.ctrlKey || w.metaKey)) return;
    let T = null;
    switch (w.key.toLowerCase()) {
      case "b":
        T = "bold";
        break;
      case "i":
        T = "italic";
        break;
      case "u":
        T = "underline";
        break;
      case "k":
        T = "link";
        break;
    }
    T && (w.preventDefault(), y._execAction(T));
  }
  function I(y) {
    const w = window.getSelection();
    if (!w || w.rangeCount === 0) return;
    const T = f(w.anchorNode, "A", y._surface), L = w.getRangeAt(0).cloneRange();
    y._closeLinkPopover && y._closeLinkPopover();
    const v = it(y.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!v) return;
    const E = v.firstElementChild;
    if (!E) return;
    const C = E.querySelector('input[type="url"]'), S = E.querySelector('[data-ashlar-editor-action="confirm-link"]'), x = E.querySelector('[data-ashlar-editor-action="cancel-link"]');
    T && (C.value = T.getAttribute("href") || "");
    const R = y.dom.querySelector('[role="toolbar"]');
    R ? R.after(E) : y.dom.insertBefore(E, y._surface), C.focus();
    function O() {
      const K = window.getSelection();
      K.removeAllRanges(), K.addRange(L);
    }
    function M() {
      document.removeEventListener("mousedown", B), y._closeLinkPopover = null, E.remove();
    }
    function N() {
      const K = C.value.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
      if (M(), O(), y._surface.focus(), !(K && !i(K)))
        if (K)
          if (T)
            T.setAttribute("href", K), T.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea(), q(y.dom, "ashlar-editor:changed", {
              html: y._textarea.value,
              target: y.dom
            });
          else {
            y._execEditCommand("createLink", K);
            const G = window.getSelection();
            if (G && G.anchorNode) {
              const X = f(G.anchorNode, "A", y._surface);
              X && (X.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea());
            }
          }
        else T && y._execEditCommand("unlink");
    }
    function U() {
      M(), O(), y._surface.focus();
    }
    function H() {
      M();
    }
    function B(K) {
      const G = y.dom.contains(K.target) && K.target.closest('[data-ashlar-editor-action="link"]');
      !E.contains(K.target) && !G && H();
    }
    y._closeLinkPopover = M, S.addEventListener("click", N), x.addEventListener("click", U), C.addEventListener("keydown", function(K) {
      K.key === "Enter" ? (K.preventDefault(), N()) : K.key === "Escape" && (K.preventDefault(), U());
    }), document.addEventListener("mousedown", B);
  }
  j(t, e, m, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(a) {
    const o = {}, d = a.dataset;
    for (const i in d) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const s = i.slice(10);
      s && (o[s.charAt(0).toLowerCase() + s.slice(1)] = d[i]);
    }
    return o;
  }
  function n(a, o) {
    const d = window.CSS && CSS.escape ? CSS.escape(o) : o, i = document.querySelectorAll('[data-ashlar-fill-id="' + d + '"]');
    if (i.length === 0) return null;
    for (let s = 0; s < i.length; s++) {
      const l = i[s].getAttribute("data-ashlar-fill-form");
      if (l) {
        const r = document.getElementById(l);
        if (r && a.contains(r)) return i[s];
      }
    }
    return i[0];
  }
  document.addEventListener("click", function(a) {
    if (a.ctrlKey || a.metaKey || a.button === 1) return;
    const o = a.target.closest("[data-ashlar-fill-form]");
    if (!o) return;
    const d = o.getAttribute("data-ashlar-fill-form"), i = document.getElementById(d);
    if (!i) return;
    const s = e(o), l = Object.keys(s).length > 0;
    window.Ashlar.ashlarFill(i, l ? s : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const o = a.detail;
    if (!o) return;
    const d = a.target, i = o.id;
    if (i == null) {
      window.Ashlar.ashlarFill(d, null);
      return;
    }
    const s = n(d, i);
    if (!s) return;
    const l = e(s);
    window.Ashlar.ashlarFill(d, l);
  });
})();
function Us(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: Y, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = Z(n), o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(i) {
    if (i[e]) return i[e];
    if (i[e] = this, this.dom = i, this.form = null, this.source = null, i.tagName !== "INPUT")
      return W("[ashlar-slug] Can only be applied to <input>, got:", i.tagName), this;
    const s = i.form;
    if (!s)
      return W("[ashlar-slug] Slug input is not inside a <form>:", i), this;
    J(this, i, a);
    const l = s.elements[this.sourceName];
    if (!l)
      return W('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', i), this;
    if (typeof l.addEventListener != "function")
      return W('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', i), this;
    const r = this;
    return this.form = s, this.source = l, this._pristine = i.value === "", this._mirroring = !1, this._formReset = he(i, function() {
      r._pristine = i.value === "";
    }), oe(i, o, {
      get: function() {
        return o.get.call(i);
      },
      set: function(c) {
        r._formReset.cancel(), o.set.call(i, c), r._mirroring || (r._pristine = c === "" || c === null || c === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = i.value === "");
    }, l.addEventListener("input", this._onSource), i.addEventListener("input", this._onSlug), this._pristine && l.value.trim() !== "" && this._mirror(), this;
  }
  d.prototype._mirror = function() {
    this._mirroring = !0;
    try {
      this.dom.value = Us(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    } finally {
      this._mirroring = !1;
    }
  }, d.prototype.destroy = function() {
    this.dom[e] === this && (this.source && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._formReset.dispose(), delete this.dom.value), this.form = null, this.source = null, delete this.dom[e]);
  }, j(t, e, d, "ashlar-slug", {
    attributes: n
  });
})();
function Hs(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), o = Math.floor((a - n) / 1e3), d = Math.abs(o);
  return d < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : d < 60 ? { value: o, unit: "second", isOlderThanMonth: !1 } : d < 3600 ? { value: Math.round(o / 60), unit: "minute", isOlderThanMonth: !1 } : d < 86400 ? { value: Math.round(o / 3600), unit: "hour", isOlderThanMonth: !1 } : d < 604800 ? { value: Math.round(o / 86400), unit: "day", isOlderThanMonth: !1 } : d < 2592e3 ? { value: Math.round(o / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(o / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function Ee(t, e, n = /* @__PURE__ */ new Date()) {
  switch (t) {
    case "full":
      return { dateStyle: "long", timeStyle: "short" };
    case "date":
      return { dateStyle: "medium" };
    case "time":
      return { timeStyle: "short" };
    case "short":
    default: {
      const a = { month: "short", day: "numeric" };
      return e && e.getFullYear() !== n.getFullYear() && (a.year = "numeric"), a;
    }
  }
}
(function() {
  const t = "data-ashlar-time", e = "ashlarTime";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: w, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: w, description: "BCP 47 language tag override for time formatting" }
  }, a = {}, o = {};
  function d(v) {
    return v.getAttribute("data-ashlar-time-locale") || tt(v);
  }
  function i(v, E) {
    const C = (v || "") + "|" + JSON.stringify(E);
    return a[C] || (a[C] = new Intl.DateTimeFormat(v, E)), a[C];
  }
  function s(v) {
    const E = v || "";
    return o[E] || (o[E] = new Intl.RelativeTimeFormat(v, { numeric: "auto", style: "narrow" })), o[E];
  }
  const l = /* @__PURE__ */ new Set();
  let r = null;
  function c() {
    r || (r = setInterval(m, 6e4));
  }
  function h() {
    r && (clearInterval(r), r = null);
  }
  function m() {
    for (const v of l) {
      if (!document.body.contains(v.dom)) {
        l.delete(v);
        continue;
      }
      _(v);
    }
    l.size === 0 && h();
  }
  function u(v, E) {
    const C = Dt(E), S = (E || "").toLowerCase().split("-")[0], x = i(E, Ee("full", v)), R = x.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (C && R !== S && C.monthsLong) {
      const O = C.monthsLong[v.getMonth()], M = v.getDate(), N = v.getFullYear(), U = String(v.getHours()).padStart(2, "0"), H = String(v.getMinutes()).padStart(2, "0");
      return `${M} ${O} ${N}, ${U}:${H}`;
    }
    return x.format(v);
  }
  function f(v, E) {
    const C = Ee("short", v), S = Dt(E), x = (E || "").toLowerCase().split("-")[0], R = i(E, C), O = R.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (S && O !== x && S.monthsShort) {
      const M = S.monthsShort[v.getMonth()], N = v.getDate(), U = C.year ? " " + v.getFullYear() : "";
      return `${N} ${M}${U}`;
    }
    return R.format(v);
  }
  function b(v, E) {
    return i(E, Ee("date", v)).format(v);
  }
  function g(v, E) {
    return i(E, Ee("time", v)).format(v);
  }
  function p(v, E) {
    const C = Hs(v);
    return C.isOlderThanMonth ? f(v, E) : s(E).format(C.value, C.unit);
  }
  function _(v) {
    const E = v.dom.getAttribute("datetime");
    if (!E) return;
    const C = rt(E);
    if (!C) return;
    const S = v.dom.getAttribute(t) || "short", x = d(v.dom);
    let R;
    switch (S) {
      case "relative":
        R = p(C, x);
        break;
      case "full":
        R = u(C, x);
        break;
      case "date":
        R = b(C, x);
        break;
      case "time":
        R = g(C, x);
        break;
      default:
        R = f(C, x);
        break;
    }
    v._formattedText = R, v.dom.textContent !== R && (v.dom.textContent = R), S !== "full" && (v.dom.title = u(C, x));
  }
  const A = /* @__PURE__ */ new Set();
  let k = !1;
  function I() {
    Xt(), !k && (k = !0, document.addEventListener("ashlar-core:locale-change", function() {
      A.forEach(function(v) {
        _(v);
      });
    }));
  }
  function y(v) {
    return this.dom = v, A.add(this), I(), _(this), v.getAttribute(t) === "relative" && (l.add(this), c()), this;
  }
  y.prototype.render = function() {
    _(this);
  }, y.prototype.destroy = function() {
    A.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), l.delete(this), l.size === 0 && h(), delete this.dom[e];
  };
  function w(v) {
    const E = v[e];
    if (!E) return;
    v.getAttribute(t) === "relative" ? (l.add(E), c()) : (l.delete(E), l.size === 0 && h()), _(E);
  }
  function T(v) {
    v.nodeType === 1 && v.hasAttribute && v.hasAttribute(t) && v[e] && _(v[e]);
  }
  function L(v) {
    const E = v[e];
    E && v.textContent !== E._formattedText && _(E);
  }
  j(t, e, y, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: w,
    onSubtreeChange: L,
    onInit: T
  });
})();
function Ks(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: a, direction: o } = e, d = o === "desc", i = t.map((l) => l ? l[a] : void 0), s = ze(i);
  return [...t].sort((l, r) => {
    const c = l ? l[a] : void 0, h = r ? r[a] : void 0, m = We(c, h, s, n);
    return d ? -m : m;
  });
}
function on(t) {
  const e = typeof t == "number" ? t : typeof t == "string" && t.trim() !== "" ? Number(t) : NaN;
  return Number.isFinite(e) ? e : NaN;
}
function ja(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((o) => Array.isArray(e[o]) && e[o].length > 0);
  if (!n.length) return t;
  const a = n.map((o) => {
    const d = je(o);
    if (!d) return (s) => Ve(s[o], e[o]);
    const i = on(e[o][0]);
    return Number.isNaN(i) ? () => !1 : d.bound === "min" ? (s) => on(s[d.field]) >= i : (s) => on(s[d.field]) <= i;
  });
  return t.filter((o) => !!o && a.every((d) => d(o)));
}
function zs(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = vn(e);
  return a.length ? t.filter((o) => o ? a.every(
    (d) => n.some((i) => {
      const s = o[i];
      return s != null && da(String(s), [d]);
    })
  ) : !1) : t;
}
function Ws(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((d) => d && d[e] != null ? parseFloat(d[e]) : NaN).filter((d) => Number.isFinite(d)), o = a.reduce((d, i) => d + i, 0);
  return n === "sum" ? o : n === "avg" && a.length ? o / a.length : 0;
}
function js(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const o = t.length;
  let d = t;
  e.filters && (d = ja(d, e.filters)), e.search && (d = zs(d, e.search, n));
  const i = d.length;
  if (e.sort && (d = Ks(d, e.sort, a)), e.offset || e.limit) {
    const s = e.offset || 0, l = e.limit || d.length;
    d = d.slice(s, s + l);
  }
  return { records: d, total: o, filtered: i };
}
function Vs(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [o, d] of Object.entries(e))
      if (typeof d == "function")
        try {
          a[o] = d(n);
        } catch {
          a[o] = void 0;
        }
    return a;
  });
}
function Gs(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const o of Object.keys(e || {})) {
    if (!t.includes(o)) return !0;
    const d = e[o] && e[o].indexes || [], i = n && n[o] || [];
    if (d.some((s) => !i.includes(s))) return !0;
  }
  return !1;
}
function Tr(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function $s(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const a = /* @__PURE__ */ new Map();
    for (const o of n) {
      const d = o == null ? void 0 : o.id;
      if (typeof d != "string" && typeof d != "number") return null;
      a.set(d, o);
    }
    return Array.from(a.values()).sort((o, d) => typeof o.id != typeof d.id ? typeof o.id == "number" ? -1 : 1 : o.id < d.id ? -1 : o.id > d.id ? 1 : 0);
  } catch {
    return null;
  }
}
const qt = "ashlar_data_store";
function Qs({ name: t = qt, getIdb: e, getRequiredStores: n, metaStore: a, onBlocked: o, warn: d }) {
  const i = typeof t == "string" && t.trim() ? t.trim() : qt;
  let s = null, l = null;
  function r(h) {
    const m = () => {
      s === h && (s = null, l = null);
    };
    h.onversionchange = () => {
      h.close(), m();
    }, h.onclose = m, s = h, l = null;
  }
  function c() {
    if (s) return Promise.resolve(s);
    if (l) return l;
    const h = e();
    if (!h)
      return d("[ashlar-data-store] IndexedDB is not available in this environment"), Promise.resolve(null);
    let m;
    try {
      m = h.open(i);
    } catch {
      return d("[ashlar-data-store] IndexedDB open failed"), Promise.resolve(null);
    }
    const u = new Promise((f) => {
      const b = (_) => {
        l === u && (l = null), d(_), f(null);
      }, g = n(), p = Object.keys(g);
      m.onerror = () => b("[ashlar-data-store] IndexedDB open failed"), m.onsuccess = (_) => {
        const A = _.target.result;
        try {
          const k = Array.from(A.objectStoreNames), I = p.filter((C) => k.includes(C));
          let y = {};
          if (I.length > 0) {
            const C = A.transaction(I, "readonly");
            for (const S of I)
              y[S] = Array.from(C.objectStore(S).indexNames);
          }
          if (!Gs(k, g, y, a))
            return r(A), f(A);
          const T = A.version;
          A.close();
          const L = h.open(i, T + 1);
          let v = !1, E = null;
          L.onblocked = () => {
            d("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), o(), E || (E = setTimeout(() => {
              v || (v = !0, b("[ashlar-data-store] Database upgrade timed out while blocked"));
            }, 5e3));
          }, L.onerror = () => {
            v || (E && clearTimeout(E), v = !0, b("[ashlar-data-store] Database upgrade failed"));
          }, L.onupgradeneeded = (C) => {
            const S = C.target.result, x = C.target.transaction;
            S.objectStoreNames.contains(a) || S.createObjectStore(a, { keyPath: "key" });
            for (const R of p)
              if (S.objectStoreNames.contains(R)) {
                const O = x.objectStore(R);
                for (const M of g[R].indexes)
                  O.indexNames.contains(M) || O.createIndex(M, M, { unique: !1 });
              } else {
                const O = S.createObjectStore(R, { keyPath: "id" });
                for (const M of g[R].indexes)
                  O.createIndex(M, M, { unique: !1 });
              }
          }, L.onsuccess = (C) => {
            if (v) {
              C.target.result && C.target.result.close();
              return;
            }
            E && clearTimeout(E), v = !0;
            const S = C.target.result;
            r(S), f(S);
          };
        } catch {
          try {
            A && A.close();
          } catch {
          }
          b("[ashlar-data-store] Database upgrade failed");
        }
      };
    });
    return l = u, u;
  }
  return { get: c };
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(D, F, P) {
    const V = D.getAttribute(F);
    if (V === "never" || V === "-1") return -1;
    const z = parseInt(V, 10);
    return isNaN(z) ? P : z;
  }
  const a = {
    "data-ashlar-data-store": { type: "marker", effect: $e, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-db": { type: "string", fallback: qt, effect: $e, description: "IndexedDB database name (namespace). All data-store elements on a page must use the same value." },
    "data-ashlar-data-store-indexes": { type: "list", effect: $e, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: Nn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Rt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, o = Z(a), d = "_meta", i = "1.0", s = /* @__PURE__ */ Object.create(null);
  function l(D) {
    D && D.name === "QuotaExceededError" && q(document, "ashlar-data-store:quota-exceeded", { error: D });
  }
  function r() {
    const D = {};
    for (const F of document.querySelectorAll(`[${t}]`)) {
      const P = F.id;
      if (P) {
        const V = F.getAttribute("data-ashlar-data-store-indexes") || "";
        D[P] = {
          indexes: V.split(",").map((z) => z.trim()).filter(Boolean)
        };
      }
    }
    return D;
  }
  let c = null, h = null;
  function m(D) {
    if (!D) return qt;
    const F = D.getAttribute("data-ashlar-data-store-db");
    if (F === null) return qt;
    const P = F.trim();
    return P || (W('[ashlar-data-store] Empty data-ashlar-data-store-db attribute — falling back to "' + qt + '"', D), qt);
  }
  function u(D) {
    if (h) return h;
    const F = D || (typeof document < "u" ? document.querySelector(`[${t}]`) : null);
    return c = m(F), h = Qs({
      name: c,
      getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
      getRequiredStores: r,
      metaStore: d,
      onBlocked: () => q(document, "ashlar-data-store:blocked", { db: c }),
      warn: (P) => W(P)
    }), h;
  }
  const f = () => u().get();
  async function b(D) {
    if (!be() || !D) return D;
    const F = { ...D }, P = F.id, V = await Ti(F);
    return !V || !V.encrypted ? D : {
      ...V,
      id: P
    };
  }
  async function g(D) {
    return !D || !D.encrypted || !be() ? D : ki(D, { silent: !0 });
  }
  const p = (D, F) => f().then((P) => P ? P.transaction(D, F).objectStore(D) : null);
  function _(D) {
    return new Promise((F, P) => {
      D.onsuccess = () => F(D.result), D.onerror = () => P(D.error);
    });
  }
  const A = (D) => p(D, "readonly").then((F) => F ? _(F.getAll()) : []).then((F) => be() ? Promise.all(F.map((P) => g(P))) : F), k = (D) => {
    if (typeof D == "string" && D.trim() !== "") {
      const F = Number(D);
      return Number.isFinite(F) && String(F) === D.trim() ? F : void 0;
    }
    if (typeof D == "number" && Number.isFinite(D)) return String(D);
  }, I = (D, F) => p(D, "readonly").then((P) => P ? _(P.get(F)).then((V) => {
    if (V !== void 0) return V;
    const z = k(F);
    return z === void 0 ? null : _(P.get(z));
  }) : null).then((P) => P ? g(P) : null), y = (D) => p(D, "readonly").then((F) => F ? _(F.count()) : 0), w = (D) => p(d, "readonly").then((F) => F ? _(F.get(D)) : null);
  function T(D) {
    if (D._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function L(D, {
    records: F = [],
    ids: P = [],
    resolveIds: V = !1,
    reset: z = !1,
    snapshot: Q = !0,
    syncedAt: kt = D.lastSyncedAt,
    total: me
  } = {}) {
    T(D);
    const Ht = be() ? await Promise.all(F.map(b)) : F, ge = await f();
    if (T(D), !ge) throw new Error("IndexedDB is unavailable");
    const Ct = D._writing = ge.transaction(Q ? [D._name, d] : D._name, "readwrite"), Gn = new Promise((pt, Yt) => {
      Ct.oncomplete = pt, Ct.onabort = () => Yt(Ct.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const pt = Ct.objectStore(D._name);
      z && pt.clear();
      for (const Kt of Ht) pt.put(Kt);
      if (V && P.length) {
        const Kt = await Promise.all(P.map((_e) => _(pt.getKey(_e))));
        P = P.map((_e, Ya) => Kt[Ya] === void 0 ? k(_e) : _e);
      }
      for (const Kt of P) Kt !== void 0 && pt.delete(Kt);
      const Yt = me !== void 0 ? me : await _(pt.count());
      return Q && Ct.objectStore(d).put({
        key: D._name,
        schema_version: i,
        last_synced_at: kt,
        has_cache: !z || kt !== null,
        record_count: Yt
      }), await Gn, T(D), Yt;
    } catch (pt) {
      try {
        Ct.abort();
      } catch {
      }
      throw await Gn.catch(() => {
      }), D._destroyed || l(Ct.error || pt), Ct.error || pt;
    } finally {
      D._writing = null;
    }
  }
  function v(D) {
    if (this.dom = D, this._name = D.id, this._name || W("[ashlar-data-store] missing id — the store cannot be addressed", D), J(this, D, o), !h)
      u(D);
    else {
      const F = m(D);
      F !== c && W(`[ashlar-data-store] Conflicting data-ashlar-data-store-db="${F}" on #${this._name || "(anonymous)"} ignored — using "${c}"`, D);
    }
    return this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), s[this._name] = this, E(this), this.ready = H(this), this;
  }
  function E(D) {
    D._handlers = {
      create: (F) => S(D, "create", F.detail, () => R(D, F.detail)),
      update: (F) => S(D, "update", F.detail, () => O(D, F.detail)),
      delete: (F) => S(D, "delete", F.detail, () => M(D, F.detail)),
      "bulk-delete": (F) => S(D, "bulk-delete", F.detail, () => N(D, F.detail)),
      "force-sync": () => D.forceSync(),
      "apply-query": (F) => {
        const P = F.detail;
        if (!Array.isArray(P == null ? void 0 : P.records)) return;
        const V = D.applyQuery(P.records, P.meta);
        typeof P.respondWith == "function" && P.respondWith(V);
      },
      "apply-sync": (F) => {
        const P = F.detail;
        if (!Array.isArray(P == null ? void 0 : P.records) || !Array.isArray(P.deletedIds)) return;
        const V = D.applySync(P.records, P.deletedIds, P.syncedAt, P.meta);
        typeof P.respondWith == "function" && P.respondWith(V);
      },
      "sync-failed": (F) => {
        D.isSyncing = !1, q(D.dom, "ashlar-data-store:sync-error", {
          store: D._name,
          error: F.detail && F.detail.error,
          status: F.detail && F.detail.status
        });
      }
    };
    for (const [F, P] of Object.entries(D._handlers))
      D.dom.addEventListener(`ashlar-data-store:request-${F}`, P);
  }
  function C(D, F) {
    const P = D._mutationChain.then(async () => (T(D), await D.ready, T(D), F()));
    return D._mutationChain = P.then(() => {
    }, () => {
    }), P;
  }
  function S(D, F, P, V) {
    return C(D, async () => {
      if (await D._population, T(D), D.initializationError) throw D.initializationError;
      return V();
    }).catch((z) => {
      D._destroyed || (console.error("[ashlar-data-store] " + F + " failed:", z), q(D.dom, "ashlar-data-store:mutation-error", {
        store: D._name,
        action: F,
        requestId: P && P.requestId,
        error: z
      }));
    });
  }
  async function x(D, F) {
    const P = await L(D, F);
    T(D), D.totalCount = P, D.hasCache = D.isLoaded = D.canServe = !0;
  }
  async function R(D, { tempId: F, data: P = {}, requestId: V } = {}) {
    const z = { ...P, id: F };
    await x(D, { records: [z] }), D._destroyed || q(D.dom, "ashlar-data-store:created", { store: D._name, record: z, tempId: F, requestId: V });
  }
  async function O(D, { id: F, data: P = {}, requestId: V } = {}) {
    const z = await I(D._name, F);
    if (!z) throw new Error(`Record not found: ${F}`);
    const Q = { ...z, ...P, id: P.id === void 0 ? z.id : P.id };
    await x(D, { records: [Q], ids: Q.id !== z.id ? [z.id] : [] }), D._destroyed || q(D.dom, "ashlar-data-store:updated", { store: D._name, record: Q, previous: z, requestId: V });
  }
  async function M(D, { id: F, requestId: P } = {}) {
    const V = await I(D._name, F);
    V && await x(D, { ids: [V.id] }), D._destroyed || q(D.dom, "ashlar-data-store:deleted", {
      store: D._name,
      id: V ? V.id : F,
      requestId: P,
      ...!V && { missing: !0 }
    });
  }
  async function N(D, { ids: F = [], requestId: P } = {}) {
    const z = (await Promise.all(F.map((Q) => I(D._name, Q)))).filter(Boolean).map((Q) => Q.id);
    z.length && await x(D, { ids: z }), D._destroyed || q(D.dom, "ashlar-data-store:deleted", { store: D._name, ids: z, requestId: P });
  }
  function U(D) {
    let F = null;
    const P = D.dom.getAttribute("data-ashlar-data-store-seed");
    if (P && (F = document.getElementById(P), !F))
      try {
        F = document.querySelector(P);
      } catch {
      }
    return F || (F = D.dom.querySelector('script[type="application/json"]') || D.dom.querySelector("script")), F && F.textContent ? $s(F.textContent) : null;
  }
  function H(D) {
    const F = U(D);
    return D._seedRecords = F, D._population = Promise.resolve(), F ? (D.lastSyncedAt = Math.floor(Date.now() / 1e3), D.totalCount = F.length, D.hasCache = !0, D.isLoaded = !0, D.canServe = !0, D.isInitialized = !0, D._readyTimer = setTimeout(() => {
      D._destroyed || (q(D.dom, "ashlar-data-store:ready", { store: D._name, count: D.totalCount, source: "seed" }), D._destroyed || q(D.dom, "ashlar-data-store:initialized", { store: D._name, hasCache: !0, lastSyncedAt: D.lastSyncedAt, count: D.totalCount, source: "seed" }));
    }, 0), D._population = f().then((P) => {
      if (!P) throw new Error("IndexedDB is unavailable");
      return L(D, { records: F, reset: !0 });
    }).then(() => {
      D._destroyed || (D._seedRecords = null);
    }), D._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : f().then((P) => {
      if (!P) throw new Error("IndexedDB is unavailable");
      return w(D._name);
    }).then(async (P) => {
      if (!D._destroyed) {
        if (P && P.schema_version !== i) {
          if (await L(D, { reset: !0 }), D._destroyed) return;
          P = null;
        }
        D.lastSyncedAt = (P == null ? void 0 : P.last_synced_at) || null, D.totalCount = (P == null ? void 0 : P.record_count) || 0, D.hasCache = (P == null ? void 0 : P.has_cache) === !0 || D.totalCount > 0, !(D.hasCache && (D.isLoaded = D.canServe = !0, q(D.dom, "ashlar-data-store:ready", { store: D._name, count: D.totalCount, source: "cache" }), D._destroyed)) && (D.isInitialized = !0, q(D.dom, "ashlar-data-store:initialized", { store: D._name, hasCache: D.hasCache, lastSyncedAt: D.lastSyncedAt, count: D.totalCount }));
      }
    }).catch((P) => {
      if (!D._destroyed)
        return D.isInitialized = !0, D.isLoaded = !1, D.canServe = !1, D.hasCache = !1, D.isSyncing = !1, D.initializationError = P, q(D.dom, "ashlar-data-store:initialization-error", { store: D._name, error: P }), { ok: !1, error: P };
    });
  }
  function B(D) {
    D.isSyncing = !0, q(D.dom, "ashlar-data-store:request-remote-sync", { since: D.lastSyncedAt });
  }
  const K = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function G(D, F, P) {
    return Ws(D, F, P);
  }
  function X(D, F) {
    return Vs(F, D.presenters && D.presenters.computed);
  }
  function nt(D, F, P) {
    return js(F, P, D._searchFields, K);
  }
  const ot = (D) => D._seedRecords ? Promise.resolve(D._seedRecords) : A(D._name), bt = (D, F) => {
    if (!D._seedRecords) return I(D._name, F);
    const P = k(F), V = D._seedRecords.find((z) => z.id === F) || (P === void 0 ? null : D._seedRecords.find((z) => z.id === P));
    return Promise.resolve(V || null);
  };
  function Vn(D) {
    D._seedRecords = null, D._population = Promise.resolve();
  }
  v.prototype.getAll = function(D = {}) {
    const F = this;
    return ot(F).then((P) => {
      const V = nt(F, P, D);
      return {
        data: X(F, V.records),
        total: V.total,
        filtered: V.filtered
      };
    });
  }, v.prototype.getById = function(D) {
    return bt(this, D).then((F) => F ? X(this, [F])[0] : null);
  }, v.prototype.count = function(D) {
    return !(D && Object.keys(D).length > 0) && !this._seedRecords ? y(this._name) : ot(this).then((P) => ja(P, D).length);
  }, v.prototype.aggregate = function(D, F) {
    return ot(this).then((P) => G(P, D, F));
  }, v.prototype.setPresenters = function(D) {
    this.presenters = D;
  }, Object.defineProperty(v.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), v.prototype.applySync = function(D, F, P, V) {
    V = V || {};
    const z = this;
    return C(z, async () => {
      await z._population;
      const Q = await L(z, { records: D, ids: F, resolveIds: !0, syncedAt: P, total: V.total });
      T(z), z.totalCount = Q, z.hasCache = !0;
      const kt = !z.isLoaded;
      return z.isLoaded = !0, z.canServe = !0, z.isSyncing = !1, z.lastSyncedAt = P, kt ? (q(z.dom, "ashlar-data-store:loaded", { store: z._name, count: z.totalCount, meta: V }), z._destroyed || q(z.dom, "ashlar-data-store:ready", { store: z._name, count: z.totalCount, source: "server", meta: V })) : q(z.dom, "ashlar-data-store:synced", {
        store: z._name,
        added: D.length,
        deleted: F.length,
        changed: !0,
        meta: V
      }), { ok: !0 };
    }).catch((Q) => {
      if (z._destroyed) return Tr(Q);
      z.isSyncing = !1;
      const kt = Q && Q.message ? Q.message : String(Q);
      return console.error("[ashlar-data-store] applySync failed:", Q), q(z.dom, "ashlar-data-store:sync-error", {
        store: z._name,
        error: kt
      }), Tr(Q);
    });
  }, v.prototype.applyQuery = function(D, F) {
    F = F || {};
    const P = this;
    return C(P, async () => {
      try {
        await P._population;
      } catch {
        return P._destroyed ? [] : X(P, D);
      }
      const V = await L(P, { records: D, snapshot: !1, total: F.total });
      return T(P), P.totalCount = V, D.length > 0 && (P.canServe = !0), X(P, D);
    }).catch((V) => (P._destroyed || console.error("[ashlar-data-store] applyQuery failed:", V), []));
  }, v.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || B(this);
  }, v.prototype.fullReload = function() {
    const D = this;
    return C(D, async () => {
      await D._population.catch(() => {
      }), await L(D, { reset: !0, syncedAt: null }), Vn(D), D.isLoaded = D.hasCache = D.canServe = !1, D.lastSyncedAt = null, D.totalCount = 0, B(D);
    }).catch((F) => {
      if (!D._destroyed) throw F;
    });
  }, v.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [D, F] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ashlar-data-store:request-${D}`, F);
        this._handlers = null;
      }
      s[this._name] === this && delete s[this._name], delete this.dom[e];
    }
  };
  function Qa() {
    const D = Object.values(s);
    for (const z of D) clearTimeout(z._readyTimer);
    const F = D.map((z) => Promise.all([z.ready, z._population.catch(() => {
    }), z._mutationChain])), P = Promise.all(F).then(() => f()).then((z) => {
      if (!z) return !1;
      const Q = Array.from(z.objectStoreNames);
      return new Promise((kt, me) => {
        const Ht = z.transaction(Q, "readwrite");
        Q.forEach((ge) => Ht.objectStore(ge).clear()), Ht.oncomplete = () => kt(!0), Ht.onabort = () => me(Ht.error);
      });
    }).then((z) => {
      z && D.forEach((Q) => {
        Q._destroyed || (Vn(Q), Q.isLoaded = !1, Q.canServe = !1, Q.isInitialized = !0, Q.initializationError = null, Q.hasCache = !1, Q.isSyncing = !1, Q.lastSyncedAt = null, Q.totalCount = 0);
      });
    }), V = P.catch(() => {
    });
    for (const z of D) z._mutationChain = V;
    return P;
  }
  const Xa = "data-ashlar-data-store-frozen";
  function $e(D, F) {
    D.setAttribute(Xa, F);
  }
  const pe = j(t, e, v, "ashlar-data-store", {
    attributes: a
  });
  pe.clearAll = Qa, pe.init = pe, pe.setStorageKey = ir, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = ir);
})();
const Xs = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function It(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const a = String(e);
    return n === 0 ? a.replace(/\/+$/, "") : a.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function Ys(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, Xs);
  if (e && typeof e == "object")
    for (const o in e)
      e[o] !== void 0 && e[o] !== null && e[o] !== "" && (n[o] = e[o]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((o) => {
    const d = t.filters[o];
    Array.isArray(d) && d.length > 0 && a.append(o, d.join(","));
  }), a.toString();
}
function Js(t, e, n) {
  let a = It(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function kr(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(u) {
    const f = u[e];
    f && f.refreshConfig();
  }
  function o(u) {
    return u.getAttribute("data-ashlar-api-path") || u.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const d = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: Y, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: o, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: o, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: Y, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = Z(d);
  function s(u) {
    return u.ok ? u.status === 204 ? null : u.json() : u.json().catch(() => null).then((f) => {
      const b = new Error("HTTP " + u.status + ": " + u.statusText);
      throw b.status = u.status, b.data = f, b;
    });
  }
  const l = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function c(u, f) {
    return !u || f == null ? u || "query" : (l.has(u) || l.set(u, ++r), "page:" + l.get(u) + ":" + f);
  }
  function h(u) {
    return this.dom = u, J(this, u, i), u[e] = this, u[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, m(this), this;
  }
  h.prototype.refreshConfig = function() {
    const u = this.dom;
    this.credentials = "same-origin", this.headers = Mr(this.rawHeaders);
    const f = {}, b = u.getAttribute("data-ashlar-api-param-offset");
    b && (f.offset = b);
    const g = u.getAttribute("data-ashlar-api-param-limit");
    g && (f.limit = g);
    const p = u.getAttribute("data-ashlar-api-param-search");
    p && (f.search = p);
    const _ = u.getAttribute("data-ashlar-api-param-sort-field");
    _ && (f.sortField = _);
    const A = u.getAttribute("data-ashlar-api-param-sort-dir");
    A && (f.sortDir = A), this.paramKeys = f;
    const k = u.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = k !== null ? +k : 200, q(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, h.prototype._reqHeaders = function(u) {
    const f = Object.assign({}, this.headers);
    return !f.Accept && !f.accept && (f.Accept = "application/json"), !f["Content-Type"] && !f["content-type"] && (f["Content-Type"] = "application/json"), u && (f["X-Idempotency-Key"] = u), f;
  }, h.prototype.cancel = function(u) {
    return u && this._inflight.has(u) ? (this._inflight.get(u).abort(), this._inflight.delete(u), !0) : !1;
  }, h.prototype.fetchDelta = function(u, f) {
    const b = this;
    let g = It(b.baseUrl, b.path);
    u != null && u !== "" && (g += (g.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(u));
    const p = f || "sync";
    b._inflight.has(p) && b._inflight.get(p).abort();
    const _ = new AbortController();
    return b._inflight.set(p, _), window.fetch(g, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: _.signal
    }).then(s).finally(function() {
      b._inflight.get(p) === _ && b._inflight.delete(p);
    });
  }, h.prototype.query = function(u, f) {
    const b = this, g = Ys(u, b.paramKeys), p = Js(b.baseUrl, b.path, g), _ = c(f, u && u.offset);
    b._inflight.has(_) && b._inflight.get(_).abort();
    const A = new AbortController();
    return b._inflight.set(_, A), window.fetch(p, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: A.signal
    }).then(s).finally(function() {
      b._inflight.get(_) === A && b._inflight.delete(_);
    });
  }, h.prototype.create = function(u, f, b) {
    const g = this;
    return window.fetch(It(g.baseUrl, f || g.path), {
      method: "POST",
      headers: g._reqHeaders(b),
      credentials: g.credentials,
      body: JSON.stringify(u)
    }).then(s);
  }, h.prototype.update = function(u, f, b, g, p) {
    const _ = this;
    b != null && (f = Object.assign({}, f, { expected_version: b }));
    const A = g ? It(_.baseUrl, g) : It(_.baseUrl, _.path, u);
    return window.fetch(A, {
      method: "PUT",
      headers: _._reqHeaders(p),
      credentials: _.credentials,
      body: JSON.stringify(f)
    }).then(s);
  }, h.prototype.delete = function(u, f, b) {
    const g = this;
    return window.fetch(It(g.baseUrl, f || g.path, u), {
      method: "DELETE",
      headers: g._reqHeaders(b),
      credentials: g.credentials
    }).then(s);
  }, h.prototype.bulkDelete = function(u, f, b) {
    const g = this;
    return window.fetch(It(g.baseUrl, f || g.path, "bulk-delete"), {
      method: "DELETE",
      headers: g._reqHeaders(b),
      credentials: g.credentials,
      body: JSON.stringify({ ids: u })
    }).then(s);
  };
  function m(u) {
    u._handlers = {
      sync: function(f) {
        const b = f.detail || {}, g = b.meta && b.meta.targetEl ? b.meta.targetEl : null;
        u.fetchDelta(b.since, g).then(function(p) {
          q(u.dom, "ashlar-api-connector:fetched", { data: p, since: b.since, meta: b.meta || null });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            since: b.since,
            meta: b.meta || null
          });
        });
      },
      query: function(f) {
        const b = f.detail || {}, g = b.query || b, p = b.meta && b.meta.targetEl ? b.meta.targetEl : null, _ = c(p, g.offset), A = u.queryDebounce;
        function k(y, w, T) {
          u.query(w, T).then(function(L) {
            const v = L || {};
            q(u.dom, "ashlar-api-connector:fetched", {
              data: v.data || (Array.isArray(v) ? v : []),
              total: v.total,
              filtered: v.filtered,
              offset: w.offset,
              queryGen: w.queryGen,
              meta: y.meta || null
            });
          }).catch(function(L) {
            L && L.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
              action: "query",
              error: L.message,
              status: L.status || 0,
              data: L.data || null,
              meta: y.meta || null
            });
          });
        }
        if (A === 0) {
          k(b, g, p);
          return;
        }
        u._queryTimers.has(_) && clearTimeout(u._queryTimers.get(_));
        const I = setTimeout(function() {
          u._queryTimers.delete(_), k(b, g, p);
        }, A);
        u._queryTimers.set(_, I);
      },
      cancel: function(f) {
        const b = f.detail || {}, g = b.meta && b.meta.targetEl ? b.meta.targetEl : b.targetEl || b.key;
        g && u.cancel(g);
      },
      create: function(f) {
        const b = f.detail || {};
        u.create(b.data, b.url, b.idempotencyKey).then(function(g) {
          const p = kr(g);
          q(u.dom, "ashlar-api-connector:created", {
            record: p.record,
            tempId: b.tempId,
            message: p.message,
            meta: b.meta || null
          });
        }).catch(function(g) {
          g && g.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "create",
            error: g.message,
            status: g.status || 0,
            data: g.data || null,
            tempId: b.tempId,
            meta: b.meta || null
          });
        });
      },
      update: function(f) {
        const b = f.detail || {};
        u.update(b.id, b.data, b.expected_version, b.url, b.idempotencyKey).then(function(g) {
          const p = kr(g);
          q(u.dom, "ashlar-api-connector:updated", {
            record: p.record,
            id: b.id,
            message: p.message,
            meta: b.meta || null
          });
        }).catch(function(g) {
          g && g.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "update",
            error: g.message,
            status: g.status || 0,
            data: g.data || null,
            id: b.id,
            conflictData: g.status === 409 ? g.data : null,
            meta: b.meta || null
          });
        });
      },
      delete: function(f) {
        const b = f.detail || {};
        u.delete(b.id, b.url, b.idempotencyKey).then(function(g) {
          const p = g && g.message ? g.message : null;
          q(u.dom, "ashlar-api-connector:deleted", {
            response: g,
            id: b.id,
            message: p,
            meta: b.meta || null
          });
        }).catch(function(g) {
          g && g.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: g.message,
            status: g.status || 0,
            data: g.data || null,
            id: b.id,
            meta: b.meta || null
          });
        });
      },
      bulkDelete: function(f) {
        const b = f.detail || {};
        u.bulkDelete(b.ids, b.url, b.idempotencyKey).then(function(g) {
          const p = g && g.message ? g.message : null;
          q(u.dom, "ashlar-api-connector:bulk-deleted", {
            response: g,
            ids: b.ids,
            message: p,
            meta: b.meta || null
          });
        }).catch(function(g) {
          g && g.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: g.message,
            status: g.status || 0,
            data: g.data || null,
            ids: b.ids,
            meta: b.meta || null
          });
        });
      }
    }, u.dom.addEventListener("ashlar-api-connector:request-sync", u._handlers.sync), u.dom.addEventListener("ashlar-api-connector:request-query", u._handlers.query), u.dom.addEventListener("ashlar-api-connector:request-cancel", u._handlers.cancel), u.dom.addEventListener("ashlar-api-connector:request-create", u._handlers.create), u.dom.addEventListener("ashlar-api-connector:request-update", u._handlers.update), u.dom.addEventListener("ashlar-api-connector:request-delete", u._handlers.delete), u.dom.addEventListener("ashlar-api-connector:request-bulk-delete", u._handlers.bulkDelete);
  }
  h.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const u = this;
    u._inflight && (u._inflight.forEach(function(f) {
      f.abort();
    }), u._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(f) {
      f && clearTimeout(f);
    }), this._queryTimers.clear()), this._handlers && (u.dom.removeEventListener("ashlar-api-connector:request-sync", u._handlers.sync), u.dom.removeEventListener("ashlar-api-connector:request-query", u._handlers.query), u.dom.removeEventListener("ashlar-api-connector:request-cancel", u._handlers.cancel), u.dom.removeEventListener("ashlar-api-connector:request-create", u._handlers.create), u.dom.removeEventListener("ashlar-api-connector:request-update", u._handlers.update), u.dom.removeEventListener("ashlar-api-connector:request-delete", u._handlers.delete), u.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", u._handlers.bulkDelete), u._handlers = null), delete this.dom[e], delete this.dom[n];
  }, j(t, e, h, "ashlar-api-connector", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(f) {
    const b = f[e];
    b && b.refreshConfig();
  }
  const o = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: Y, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: Y, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: Y, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, d = Z(o);
  function i(f) {
    const b = f && f.content !== void 0 ? f.content : f, g = f && f.message ? f.message : null;
    return { content: b, message: g };
  }
  function s(f) {
    return this.dom = f, J(this, f, d), f[e] = this, f[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, u(this), this;
  }
  s.prototype.refreshConfig = function() {
    const f = this.dom;
    this.credentials = "same-origin";
    const b = f.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = Mr(b, "ashlar-couchdb-connector"), this.auth && W("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), b.toLowerCase().includes("authorization") && W("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(f, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function l(f, b, g) {
    const p = Object.assign({}, Jt(f.headers, f.auth), g || {});
    return b && (p["Idempotency-Key"] = b), p;
  }
  s.prototype.fetchDelta = function(f) {
    const b = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const g = this._deltaController.signal, p = ["include_docs=true", "feed=normal"];
    f && p.push("since=" + encodeURIComponent(f));
    const _ = Lt(b.url, b.db, "_changes") + "?" + p.join("&");
    return window.fetch(_, { method: "GET", headers: Jt(b.headers, b.auth), credentials: b.credentials, signal: g }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const k = A.results || [];
      return {
        data: k.filter((I) => !I.deleted && I.doc).map((I) => Object.assign({}, I.doc, { id: I.doc._id })),
        deleted: k.filter((I) => I.deleted).map((I) => I.id),
        synced_at: A.last_seq || f || ""
      };
    }).finally(() => {
      b._deltaController && b._deltaController.signal === g && (b._deltaController = null);
    });
  };
  function r(f, b, g) {
    const p = Object.assign({ _id: b.id }, b);
    return p._id || delete p._id, window.fetch(Lt(f.url, f.db), {
      method: "POST",
      headers: l(f, g),
      credentials: f.credentials,
      body: JSON.stringify(p)
    }).then((_) => {
      if (!_.ok) throw new Error("HTTP " + _.status + ": " + _.statusText);
      return _.json();
    }).then((_) => {
      const A = i(_), k = A.content;
      return { record: Object.assign({}, p, { id: k.id, _id: k.id, _rev: k.rev }), message: A.message };
    });
  }
  s.prototype.create = function(f, b) {
    return r(this, f, b).then((g) => g.record);
  };
  function c(f, b, g, p) {
    const _ = Object.assign({ id: String(b), _id: String(b) }, g), A = _._rev || _.rev;
    return (A ? Promise.resolve(A) : window.fetch(Lt(f.url, f.db, null, b), { method: "GET", headers: Jt(f.headers, f.auth), credentials: f.credentials }).then((I) => {
      if (!I.ok) throw new Error("Could not retrieve document for revision mapping");
      return I.json().then((y) => y._rev);
    })).then((I) => {
      const y = Object.assign({}, _, { _rev: I });
      delete y.rev;
      const w = l(f, p, { "If-Match": I });
      return window.fetch(Lt(f.url, f.db, null, b), {
        method: "PUT",
        headers: w,
        credentials: f.credentials,
        body: JSON.stringify(y)
      }).then((T) => {
        if (T.ok) return T.json().then((L) => {
          const v = i(L);
          return { record: Object.assign({}, y, { _rev: v.content.rev }), message: v.message };
        });
        if (T.status === 409) return T.json().then((L) => {
          const v = new Error("Conflict");
          throw v.status = 409, v.data = L, v;
        });
        throw new Error("HTTP " + T.status + ": " + T.statusText);
      });
    });
  }
  s.prototype.update = function(f, b, g) {
    return c(this, f, b, g).then((p) => p.record);
  };
  function h(f, b, g, p) {
    return (g ? Promise.resolve(g) : window.fetch(Lt(f.url, f.db, null, b), { method: "GET", headers: Jt(f.headers, f.auth), credentials: f.credentials }).then((A) => {
      if (!A.ok) throw new Error("Could not retrieve document for revision delete");
      return A.json().then((k) => k._rev);
    })).then((A) => {
      const k = Lt(f.url, f.db, null, b) + "?rev=" + encodeURIComponent(A);
      return window.fetch(k, { method: "DELETE", headers: l(f, p), credentials: f.credentials }).then((I) => {
        if (!I.ok) throw new Error("HTTP " + I.status + ": " + I.statusText);
        return I.json();
      }).then((I) => {
        const y = i(I);
        return { response: y.content, message: y.message };
      });
    });
  }
  s.prototype.delete = function(f, b, g) {
    return h(this, f, b, g).then((p) => p.response);
  };
  function m(f, b, g) {
    return !b || b.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Lt(f.url, f.db, "_all_docs"), {
      method: "POST",
      headers: Jt(f.headers, f.auth),
      credentials: f.credentials,
      body: JSON.stringify({ keys: b })
    }).then((p) => {
      if (!p.ok) throw new Error("HTTP " + p.status + ": " + p.statusText);
      return p.json();
    }).then((p) => {
      const A = (p.rows || []).filter((k) => !k.error && k.value && k.value.rev).map((k) => ({ _id: k.id, _rev: k.value.rev, _deleted: !0 }));
      return A.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Lt(f.url, f.db, "_bulk_docs"), {
        method: "POST",
        headers: l(f, g),
        credentials: f.credentials,
        body: JSON.stringify({ docs: A })
      }).then((k) => {
        if (!k.ok) throw new Error("HTTP " + k.status + ": " + k.statusText);
        return k.json();
      }).then((k) => {
        const I = i(k);
        return { response: { ok: !0, results: I.content, deletedCount: A.length }, message: I.message };
      });
    });
  }
  s.prototype.bulkDelete = function(f, b) {
    return m(this, f, b).then((g) => g.response);
  };
  function u(f) {
    f._handlers = {
      sync: function(b) {
        const g = b.detail || {};
        f.fetchDelta(g.since).then(function(p) {
          q(f.dom, "ashlar-couchdb-connector:fetched", { data: p, since: g.since, meta: g.meta || null });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(f.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: p.message,
            status: p.status || 0,
            since: g.since,
            meta: g.meta || null
          });
        });
      },
      create: function(b) {
        const g = b.detail || {};
        r(f, g.data, g.idempotencyKey).then(function(p) {
          q(f.dom, "ashlar-couchdb-connector:created", { record: p.record, tempId: g.tempId, message: p.message, meta: g.meta || null });
        }).catch(function(p) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: p.message,
            status: p.status || 0,
            tempId: g.tempId,
            meta: g.meta || null
          });
        });
      },
      update: function(b) {
        const g = b.detail || {}, p = Object.assign({}, g.data);
        g.expected_version !== void 0 && (p._rev = g.expected_version), c(f, g.id, p, g.idempotencyKey).then(function(_) {
          q(f.dom, "ashlar-couchdb-connector:updated", { record: _.record, id: g.id, message: _.message, meta: g.meta || null });
        }).catch(function(_) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: _.message,
            status: _.status || 0,
            id: g.id,
            data: _.status === 409 ? _.data : null,
            conflictData: _.status === 409 ? _.data : null,
            meta: g.meta || null
          });
        });
      },
      delete: function(b) {
        const g = b.detail || {};
        h(f, g.id, g.rev, g.idempotencyKey).then(function(p) {
          q(f.dom, "ashlar-couchdb-connector:deleted", { response: p.response, id: g.id, message: p.message, meta: g.meta || null });
        }).catch(function(p) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: p.message,
            status: p.status || 0,
            id: g.id,
            meta: g.meta || null
          });
        });
      },
      bulkDelete: function(b) {
        const g = b.detail || {};
        m(f, g.ids, g.idempotencyKey).then(function(p) {
          q(f.dom, "ashlar-couchdb-connector:bulk-deleted", { response: p.response, ids: g.ids, message: p.message, meta: g.meta || null });
        }).catch(function(p) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: p.message,
            status: p.status || 0,
            ids: g.ids,
            meta: g.meta || null
          });
        });
      }
    }, f.dom.addEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.addEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.addEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.addEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete);
  }
  s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const f = this;
    f._deltaController && (f._deltaController.abort(), f._deltaController = null), f._handlers && (f.dom.removeEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.removeEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.removeEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.removeEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete), f._handlers = null), delete this.dom[e], delete this.dom[n];
  }, j(t, e, s, "ashlar-couchdb-connector", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, o = 3e4;
  function d(m) {
    const u = m[e];
    u && (u.command === "connect" ? u._open() : u._disconnect());
  }
  function i(m) {
    const u = m[e];
    !u || u.command !== "connect" || (u._drop("url-changed"), u._open());
  }
  const s = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: d, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: Y, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, l = Z(s), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function c(m, u) {
    return m === "sync" ? { since: u.since } : m === "query" ? { query: u.query || {} } : m === "create" ? { data: u.data, idempotencyKey: u.idempotencyKey } : m === "update" ? { id: u.id, data: u.data, expected_version: u.expected_version, idempotencyKey: u.idempotencyKey } : m === "delete" ? { id: u.id, idempotencyKey: u.idempotencyKey } : { ids: u.ids, idempotencyKey: u.idempotencyKey };
  }
  function h(m) {
    this.dom = m, J(this, m, l), m[e] = this, m[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const u = this;
    this._onRequest = function(f) {
      u._request(r[f.type], f.detail || {});
    };
    for (const f in r) m.addEventListener(f, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  h.prototype._open = function() {
    if (this._socket || this._timer) return;
    const m = this, u = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ashlar-websocket-connector:connecting", { url: u, attempt: this._attempt });
    let f;
    try {
      f = new WebSocket(u);
    } catch (b) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, b.message), this._held = [], q(this.dom, "ashlar-websocket-connector:disconnected", { url: u, code: 0, reason: b.message, willReconnect: !1 });
      return;
    }
    this._socket = f, f.onopen = function() {
      m._status = "connected", m._attempt = 0, q(m.dom, "ashlar-websocket-connector:connected", { url: u });
      const b = m._held;
      m._held = [];
      for (let g = 0; g < b.length; g++) m._send(b[g]);
    }, f.onmessage = function(b) {
      m._receive(b.data);
    }, f.onclose = function(b) {
      m._socket = null, m._status = "disconnected", m._failPending("connection closed");
      const g = m.command === "connect";
      q(m.dom, "ashlar-websocket-connector:disconnected", { url: u, code: b.code, reason: b.reason, willReconnect: g }), g && m._scheduleReconnect();
    };
  }, h.prototype._scheduleReconnect = function() {
    const m = this, u = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), o);
    this._timer = setTimeout(function() {
      m._timer = null, m._open();
    }, u);
  }, h.prototype._drop = function(m) {
    const u = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, m), this._socket = null), u && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: m, willReconnect: !1 }));
  }, h.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, h.prototype._request = function(m, u) {
    const f = { ref: String(++this._seq), type: m, detail: u };
    this._status === "connected" ? this._send(f) : this.command === "connect" ? this._held.push(f) : this._fail(f, 0, "disconnected", null);
  }, h.prototype._send = function(m) {
    this._pending.set(m.ref, m), this._socket.send(JSON.stringify(Object.assign({ ref: m.ref, type: m.type }, c(m.type, m.detail))));
  }, h.prototype._receive = function(m) {
    let u;
    try {
      u = JSON.parse(m);
    } catch {
      W("[ashlar-websocket-connector] Ignored a frame that is not JSON:", m);
      return;
    }
    if (u.ref !== void 0) {
      const f = this._pending.get(String(u.ref));
      if (!f) return;
      this._pending.delete(f.ref), u.ok ? this._resolve(f, u.content, u.message || null) : this._fail(f, u.status || 0, u.error, u.data);
      return;
    }
    u.type === "changes" && q(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: u.data || [], deleted: u.deleted || [], synced_at: u.synced_at },
      since: null,
      meta: null
    });
  }, h.prototype._resolve = function(m, u, f) {
    const b = m.detail, g = b.meta || null, p = this.dom;
    if (m.type === "sync")
      q(p, "ashlar-websocket-connector:fetched", { data: u, since: b.since, meta: g });
    else if (m.type === "query") {
      const _ = b.query || {}, A = u || {};
      q(p, "ashlar-websocket-connector:fetched", {
        data: A.data || [],
        total: A.total,
        filtered: A.filtered,
        offset: _.offset,
        queryGen: _.queryGen,
        meta: g
      });
    } else m.type === "create" ? q(p, "ashlar-websocket-connector:created", { record: u, tempId: b.tempId, message: f, meta: g }) : m.type === "update" ? q(p, "ashlar-websocket-connector:updated", { record: u, id: b.id, message: f, meta: g }) : m.type === "delete" ? q(p, "ashlar-websocket-connector:deleted", { response: u, id: b.id, message: f, meta: g }) : q(p, "ashlar-websocket-connector:bulk-deleted", { response: u, ids: b.ids, message: f, meta: g });
  }, h.prototype._fail = function(m, u, f, b) {
    const g = m.detail;
    q(this.dom, "ashlar-websocket-connector:error", {
      action: m.type,
      error: f,
      status: u,
      data: b || null,
      conflictData: u === 409 && b || null,
      since: g.since,
      id: g.id,
      ids: g.ids,
      tempId: g.tempId,
      meta: g.meta || null
    });
  }, h.prototype._failAll = function(m, u) {
    for (let f = 0; f < m.length; f++) this._fail(m[f], 0, u, null);
  }, h.prototype._failPending = function(m) {
    const u = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(u, m);
  }, h.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m in r) this.dom.removeEventListener(m, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, j(t, e, h, "ashlar-websocket-connector", {
    attributes: s
  });
})();
function Zs(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function to(t, e) {
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function eo(t, e) {
  const n = t || {}, a = e || {}, o = n.filters && typeof n.filters == "object" ? n.filters : {}, d = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, o, d),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class no {
  constructor() {
    this._pending = /* @__PURE__ */ new Map();
  }
  wait(e) {
    return new Promise((n, a) => {
      this._pending.set(e, { resolve: n, reject: a });
    });
  }
  resolve(e) {
    return this._settle(e, !1);
  }
  reject(e) {
    return this._settle(e, !0);
  }
  close(e) {
    const n = e || new Error("Mutation receipt registry closed");
    for (const a of this._pending.values()) a.reject(n);
    this._pending.clear();
  }
  _settle(e, n) {
    const a = e && e.requestId;
    if (!a) return !1;
    const o = this._pending.get(a);
    return o ? (this._pending.delete(a), n ? o.reject(e.error || new Error("Store mutation failed")) : o.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = "data-ashlar-data-coordinator-search", o = "data-ashlar-data-coordinator-filters", d = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", s = {
    "data-ashlar-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ashlar-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ashlar-data-coordinator-mapper": { type: "string", effect: b, description: "Name of the registered data mapper transform" },
    "data-ashlar-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: b, description: "Active search query term" },
    "data-ashlar-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: b, description: "Active encoded filter parameters" },
    "data-ashlar-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: b, description: "Sort field name" },
    "data-ashlar-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: b, description: "Sort direction" },
    "data-ashlar-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ashlar-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, l = Z(s), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function c(p) {
    const _ = p.getAttribute("data-ashlar-data-coordinator-connector");
    if (_) return p.querySelector(_) || document.querySelector(_) || document.getElementById(_);
    const A = p.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (A) return A;
    for (const k of p.querySelectorAll("*")) {
      if (k.ashlarConnector) return k;
      for (const I of k.attributes) if (I.name.startsWith("data-ashlar-") && I.name.endsWith("-connector")) return k;
    }
    return null;
  }
  function h(p) {
    var A;
    if (!p) return "ashlar-connector";
    if ((A = p.ashlarConnector) != null && A.namespace) return p.ashlarConnector.namespace;
    const _ = p.getAttribute("data-ashlar-connector");
    if (_ && _ !== "true") return _.startsWith("ashlar-") ? _ : "ashlar-" + _ + (_.endsWith("-connector") ? "" : "-connector");
    for (const k of p.attributes) if (k.name.startsWith("data-ashlar-") && k.name.endsWith("-connector")) return k.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function m(p) {
    const _ = this;
    return this.dom = p, J(this, p, l), this._name || W("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", p), p[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new no(), this._delivering = !1, this._queueQueryRefresh = Pt(() => {
      _._destroyed || _._refreshAll(null, !0);
    }), this.refreshMapper(), u(this), this._checkInitialSync(), this;
  }
  m.prototype._noAutosync = function(p) {
    var _;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((_ = p.storeEl) != null && _.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, m.prototype._isStale = function(p) {
    var A, k;
    const _ = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((A = p.storeEl) == null ? void 0 : A.getAttribute("data-ashlar-data-store-stale"));
    return _ === "never" || _ === "-1" ? !1 : !((k = p.store) != null && k.lastSyncedAt) || Date.now() / 1e3 - p.store.lastSyncedAt > (parseInt(_, 10) || 300);
  }, m.prototype._checkInitialSync = function() {
    const p = this, _ = this.findChildren();
    _.store && Promise.resolve(_.store.ready).then(() => {
      if (p._destroyed) return;
      const A = p.findChildren();
      A.store && A.connector && !p._noAutosync(A) && !A.store.isSyncing && (!A.store.hasCache || p._isStale(A)) && q(A.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((A) => p._reportError("store-initialize", A, null));
  }, m.prototype.refreshMapper = function() {
    var A, k;
    const p = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, _ = p && ((k = (A = window.Ashlar) == null ? void 0 : A.getDataMapper) == null ? void 0 : k.call(A, p)) || null;
    this.mapper = { ingress: (_ == null ? void 0 : _.ingress) || ((I) => I), egress: (_ == null ? void 0 : _.egress) || ((I) => I) };
  }, m.prototype.findChildren = function() {
    const p = this.dom.querySelector("[data-ashlar-data-store]"), _ = c(this.dom), A = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: p, connectorEl: _, queueEl: A, store: (p == null ? void 0 : p.ashlarDataStore) || null, connector: (_ == null ? void 0 : _.ashlarConnector) || (_ == null ? void 0 : _.ashlarApiConnector) || (_ == null ? void 0 : _.ashlarCouchDbConnector) || (_ == null ? void 0 : _.ashlarWebsocketConnector) || null, queue: (A == null ? void 0 : A.ashlarApiQueue) || null };
  }, m.prototype._fanOutRemote = function(p, _, A, k) {
    this._destroyed || (this.refreshMapper(), p.queue ? q(p.queueEl, "ashlar-api-queue:request-enqueue", A) : p.connector && q(p.connectorEl, h(p.connectorEl) + ":request-" + _, k));
  }, m.prototype._fanOutCreate = function(p, _, A) {
    const k = "_temp_" + mt(), I = this.mapper.egress(_);
    p.storeEl && q(p.storeEl, "ashlar-data-store:request-create", { tempId: k, data: I }), this._fanOutRemote(p, "create", { chainKey: k, op: "create", targetId: null, payload: I, expectedVersion: null, meta: { tempId: k, action: A } }, { data: I, url: A, meta: { entryId: mt(), queued: !1, op: "create", tempId: k } });
  }, m.prototype._fanOutUpdate = function(p, _, A, k, I) {
    const y = this, w = (T) => {
      if (y._destroyed) return;
      const L = y.mapper.egress(A);
      p.storeEl && q(p.storeEl, "ashlar-data-store:request-update", { id: _, data: L }), y._fanOutRemote(p, "update", { chainKey: _, op: "update", targetId: _, payload: L, expectedVersion: k, meta: { id: _, action: I, snapshot: T } }, { id: _, data: L, expected_version: k, url: I, meta: { entryId: mt(), queued: !1, op: "update", id: _, snapshot: T } });
    };
    p.store && typeof p.store.getById == "function" ? p.store.getById(_).then((T) => w(T ? Object.assign({}, T) : null)).catch(() => w(null)) : w(null);
  }, m.prototype._fanOutDelete = function(p, _) {
    const A = this, k = (I) => {
      A._destroyed || (p.storeEl && q(p.storeEl, "ashlar-data-store:request-delete", { id: _ }), A._fanOutRemote(p, "delete", { chainKey: _, op: "delete", targetId: _, payload: null, expectedVersion: null, meta: { id: _, snapshot: I } }, { id: _, meta: { entryId: mt(), queued: !1, op: "delete", id: _, snapshot: I } }));
    };
    p.store && typeof p.store.getById == "function" ? p.store.getById(_).then((I) => k(I ? Object.assign({}, I) : null)).catch(() => k(null)) : k(null);
  }, m.prototype._fanOutBulkDelete = function(p, _) {
    const A = _.join(",");
    p.storeEl && q(p.storeEl, "ashlar-data-store:request-bulk-delete", { ids: _ }), this._fanOutRemote(p, "bulk-delete", { chainKey: A, op: "bulk-delete", targetId: null, payload: { ids: _ }, expectedVersion: null, meta: { bulkKey: A, ids: _ } }, { ids: _, meta: { entryId: mt(), queued: !1, op: "bulk-delete", bulkKey: A } });
  }, m.prototype._requestStoreMutation = function(p, _, A) {
    if (!p.storeEl) return Promise.reject(new Error("Store element not found"));
    const k = mt(), I = this._mutationReceipts.wait(k);
    return q(p.storeEl, "ashlar-data-store:request-" + _, Object.assign({}, A, { requestId: k })), I;
  }, m.prototype._reportError = function(p, _, A) {
    this._destroyed || q(this.dom, "ashlar-data-coordinator:error", { operation: p, error: _, meta: A || null });
  }, m.prototype._owns = function(p) {
    var A;
    const _ = this._name || ((A = this.findChildren().storeEl) == null ? void 0 : A.id);
    return !!p && p === _;
  }, m.prototype._currentQuery = function() {
    const p = this.dom.getAttribute(d), _ = this.dom.getAttribute(i), A = new URLSearchParams(this.dom.getAttribute(o) || ""), k = {};
    for (const I of new Set(A.keys())) k[I] = A.getAll(I);
    return { search: this.dom.getAttribute(a) || "", filters: k, sort: p && _ ? { field: p, direction: _ } : null };
  }, m.prototype._refreshAll = function(p, _) {
    for (const [A, k, I] of r)
      for (const y of this.dom.ownerDocument.querySelectorAll(A))
        if (this._owns(y.getAttribute(k))) {
          if ((I === "table" || I === "list") && y.hasAttribute(I === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            q(y, "ashlar-" + I + (_ ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(y, I, null, p);
        }
  }, m.prototype._deliverWrites = function() {
    var _;
    if (this._delivering) return;
    this._delivering = !0;
    const p = this;
    Promise.resolve((_ = this.findChildren().store) == null ? void 0 : _.settled).then(() => {
      p._delivering = !1, p._destroyed || p._refreshAll(null, !1);
    });
  }, m.prototype._currentRead = function(p) {
    if (this._destroyed || !p.targetEl) return !1;
    const _ = this._boundQueries.get(p.targetEl);
    return _ && !this._owns(p.targetEl.getAttribute(_.attr)) ? !1 : p.requestId != null ? (_ == null ? void 0 : _.requestId) === p.requestId : p.queryGen == null || (_ == null ? void 0 : _.queryGen) == null || _.queryGen === p.queryGen;
  }, m.prototype._deliverRows = function(p, _, A, k) {
    const { targetEl: I, kind: y, offset: w, queryGen: T } = p;
    if (this._currentRead(p) && (w == null && q(I, "ashlar-" + y + ":set-loading", { loading: !1, queryGen: T }), this._currentRead(p))) {
      const L = { data: _, total: A, filtered: k, offset: w, queryGen: T };
      (y === "list" || y === "table") && typeof p.search == "string" && (L.search = p.search), q(I, "ashlar-" + y + ":set-data", L);
    }
  }, m.prototype._serveElement = function(p, _, A, k) {
    const I = this.findChildren(), y = I.store, w = this._boundQueries.get(p), T = A || w || {}, L = A ? A.queryGen : void 0, E = T.offset != null && (w == null ? void 0 : w.offset) != null && L === w.queryGen ? w.requestId : mt(), C = r.find(([, , M]) => M === _)[1];
    this._boundQueries.set(p, { ...T, queryGen: L, attr: C, requestId: E });
    const S = eo(T, this._currentQuery()), x = { targetEl: p, kind: _, offset: T.offset, limit: T.limit, queryGen: L, requestId: E };
    (_ === "list" || _ === "table") && (x.search = S.search);
    const R = () => this._currentRead(x), O = this;
    return Promise.resolve(y == null ? void 0 : y.ready).then(() => {
      if (!R()) return;
      const M = to(y, I.connector);
      if (_ === "table" || _ === "list" || _ === "chart") {
        if (M === "remote") {
          q(p, "ashlar-" + _ + ":set-loading", { loading: !0, queryGen: x.queryGen }), R() && q(I.connectorEl, h(I.connectorEl) + ":request-query", { query: S, meta: x });
          return;
        }
        return M !== "store" ? q(p, "ashlar-" + _ + ":set-loading", { loading: !1, queryGen: x.queryGen }) : y.getAll(S).then((N) => O._deliverRows(x, N.data, (k == null ? void 0 : k.total) ?? N.total, (k == null ? void 0 : k.filtered) ?? N.filtered));
      }
      if (_ === "options") {
        if (M === "remote") return q(I.connectorEl, h(I.connectorEl) + ":request-query", { query: {}, meta: x });
        if (M === "store") return y.getAll({}).then((N) => R() && q(p, "ashlar-options:set-data", { data: N.data }));
      }
      if (_ === "stat") {
        let N = A == null ? void 0 : A.filters;
        if (!N) {
          const U = p.getAttribute("data-ashlar-stat-filter");
          if (U != null && U.includes(":")) {
            const H = U.split(":");
            N = { [H[0].trim()]: [H.slice(1).join(":").trim()] };
          }
        }
        if (M === "remote") return q(I.connectorEl, h(I.connectorEl) + ":request-query", { query: { filters: N }, meta: x });
        if (M === "store") return y.count(N).then((U) => R() && q(p, "ashlar-stat:set-count", { count: U }));
      }
    }).catch((M) => {
      R() && (f(x), O._reportError(_ + "-query", M, { targetEl: p, kind: _ }));
    });
  };
  function u(p) {
    const _ = p._unsubs = [], A = (S, x, R) => {
      S.addEventListener(x, R), _.push(() => S.removeEventListener(x, R));
    };
    A(p.dom, "ashlar-data-store:request-remote-sync", (S) => {
      var R;
      p.refreshMapper();
      const x = p.findChildren();
      x.store && x.connector && q(x.connectorEl, h(x.connectorEl) + ":request-sync", { since: (R = S.detail) == null ? void 0 : R.since, meta: { op: "sync" } });
    });
    const k = (S) => typeof S == "string" || Number.isFinite(S), I = (S) => S && typeof S == "object" && !Array.isArray(S);
    A(p.dom, "ashlar-data-coordinator:request-create", ({ detail: S }) => {
      I(S == null ? void 0 : S.data) && p._fanOutCreate(p.findChildren(), S.data, S.action);
    }), A(p.dom, "ashlar-data-coordinator:request-update", ({ detail: S }) => {
      k(S == null ? void 0 : S.id) && I(S.data) && p._fanOutUpdate(p.findChildren(), S.id, S.data, S.expected_version, S.action);
    }), A(p.dom, "ashlar-data-coordinator:request-delete", ({ detail: S }) => {
      k(S == null ? void 0 : S.id) && p._fanOutDelete(p.findChildren(), S.id);
    }), A(p.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: S }) => {
      Array.isArray(S == null ? void 0 : S.ids) && S.ids.length && S.ids.every(k) && p._fanOutBulkDelete(p.findChildren(), S.ids);
    }), A(p.dom, "ashlar-api-queue:send", (S) => p._onQueueSend(S.detail || {})), A(p.dom, "ashlar-api-queue:failed", (S) => {
      var x;
      return p._reportError("queue-failed", ((x = S == null ? void 0 : S.detail) == null ? void 0 : x.error) || new Error("Queue failed"), (S == null ? void 0 : S.detail) || null);
    }), A(p.dom, "ashlar-data-store:initialized", (S) => {
      var R;
      const x = p.findChildren();
      x.store && !x.store.initializationError && x.connector && !p._noAutosync(x) && !x.store.isSyncing && (!((R = S.detail) != null && R.hasCache) || p._isStale(x)) && q(x.storeEl, "ashlar-data-store:request-force-sync");
    });
    const y = () => {
      const S = p.findChildren();
      S.store && !S.store.initializationError && S.connector && !p._noAutosync(S) && S.store.isInitialized && !S.store.isSyncing && q(S.storeEl, "ashlar-data-store:request-force-sync");
    };
    A(p.dom, "ashlar-websocket-connector:connected", y), A(document, "submit", (S) => p._onFormSubmit(S));
    const w = (S, x, R) => {
      var O;
      p._owns(S.target.getAttribute(R)) && p._serveElement(S.target, x, x === "stat" ? { filters: ((O = S.detail) == null ? void 0 : O.filters) || null } : x === "options" ? null : Zs(S.detail || {}), null);
    };
    A(document, "ashlar-table:request-data", (S) => w(S, "table", "data-ashlar-table-source")), A(document, "ashlar-list:request-data", (S) => w(S, "list", "data-ashlar-list-source")), A(document, "ashlar-chart:request-data", (S) => w(S, "chart", "data-ashlar-chart-source")), A(document, "ashlar-options:request-data", (S) => w(S, "options", "data-ashlar-options")), A(document, "ashlar-stat:request-count", (S) => w(S, "stat", "data-ashlar-stat"));
    const T = (S) => {
      p._mutationReceipts.resolve(S.detail), p._refreshAll(null, !1);
    }, L = (S) => {
      p._mutationReceipts.resolve(S.detail), p._deliverWrites();
    };
    A(p.dom, "ashlar-data-store:ready", T), A(p.dom, "ashlar-data-store:created", L), A(p.dom, "ashlar-data-store:updated", L), A(p.dom, "ashlar-data-store:deleted", L), A(p.dom, "ashlar-data-store:mutation-error", (S) => p._mutationReceipts.reject(S.detail)), A(p.dom, "ashlar-data-store:synced", (S) => {
      var x;
      (x = S.detail) != null && x.changed && p._refreshAll(S.detail.meta, !1);
    }), A(p.dom, "ashlar-search:change", (S) => {
      var R;
      S.preventDefault();
      const x = ((R = S.detail) == null ? void 0 : R.term) != null ? S.detail.term : "";
      x !== (p.dom.getAttribute(a) || "") && p.dom.setAttribute(a, x);
    }), A(p.dom, "ashlar-filter:change", (S) => {
      var H;
      S.preventDefault();
      const x = (H = S.detail) == null ? void 0 : H.key;
      if (!x) return;
      const R = (S.detail.values || []).slice(), O = p._currentQuery().filters, M = O[x];
      if (M ? M.length === R.length && M.every((B, K) => B === R[K]) : !R.length) return;
      R.length ? O[x] = R : delete O[x];
      const N = new URLSearchParams();
      Object.keys(O).forEach((B) => O[B].forEach((K) => N.append(B, K)));
      const U = N.toString();
      U ? p.dom.setAttribute(o, U) : p.dom.removeAttribute(o);
    }), A(p.dom, "ashlar-sort:change", (S) => {
      var N, U;
      S.preventDefault();
      const x = (N = S.detail) == null ? void 0 : N.field, R = (U = S.detail) == null ? void 0 : U.direction, O = x && R && R !== "none" ? { field: x, direction: R } : null, M = p._currentQuery().sort;
      !M && !O || M && O && M.field === O.field && M.direction === O.direction || (O ? (p.dom.setAttribute(d, O.field), p.dom.setAttribute(i, O.direction)) : (p.dom.removeAttribute(d), p.dom.removeAttribute(i)));
    });
    const v = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), E = p.findChildren().connectorEl;
    if (E) {
      const S = h(E);
      v.add(S), A(p.dom, S + ":connected", y);
    }
    const C = () => {
      const S = p.findChildren().store;
      (!S || S.initializationError) && p._refreshAll(null, !1);
    };
    v.forEach((S) => {
      A(p.dom, S + ":fetched", (x) => p._reconcileServerFetch(x.detail).catch((R) => {
        var M;
        const O = (M = x.detail) == null ? void 0 : M.meta;
        if (O != null && O.kind) {
          if (!p._currentRead(O)) return;
          f(O);
        }
        p._reportError("connector-fetch", R, O);
      })), A(p.dom, S + ":created", (x) => p._reconcileServerMutation("create", x.detail)), A(p.dom, S + ":updated", (x) => p._reconcileServerMutation("update", x.detail)), A(p.dom, S + ":deleted", (x) => p._reconcileServerMutation("ack", x.detail)), A(p.dom, S + ":bulk-deleted", (x) => p._reconcileServerMutation("ack", x.detail)), A(p.dom, S + ":created", C), A(p.dom, S + ":updated", C), A(p.dom, S + ":deleted", C), A(p.dom, S + ":bulk-deleted", C), A(p.dom, S + ":error", (x) => p._reconcileServerMutation("error", x.detail));
    });
  }
  m.prototype._onQueueSend = function(p) {
    this.refreshMapper();
    const _ = this.findChildren();
    if (!_.connector || !_.queue) return;
    const A = p.meta || {}, k = h(_.connectorEl), I = p.idempotencyKey || p.entryId, y = {
      create: () => q(_.connectorEl, k + ":request-create", { data: p.payload, url: A.action || null, idempotencyKey: I, meta: { entryId: p.entryId, queued: !0, op: "create", tempId: A.tempId } }),
      update: () => q(_.connectorEl, k + ":request-update", { id: p.targetId, data: p.payload, expected_version: p.expectedVersion, url: A.action || null, idempotencyKey: I, meta: { entryId: p.entryId, queued: !0, op: "update", id: p.targetId } }),
      delete: () => q(_.connectorEl, k + ":request-delete", { id: p.targetId, idempotencyKey: I, meta: { entryId: p.entryId, queued: !0, op: "delete", id: p.targetId } }),
      "bulk-delete": () => {
        var w;
        return q(_.connectorEl, k + ":request-bulk-delete", { ids: ((w = p.payload) == null ? void 0 : w.ids) || [], idempotencyKey: I, meta: { entryId: p.entryId, queued: !0, op: "bulk-delete", bulkKey: A.bulkKey } });
      }
    };
    y[p.op] && y[p.op]();
  }, m.prototype._onFormSubmit = function(p) {
    const _ = p.target;
    if (p.defaultPrevented) return;
    const A = _.hasAttribute(n) ? _.getAttribute(n) : null;
    if (A === null || (A ? !this._owns(A) : _.closest("[" + t + "]") !== this.dom)) return;
    const k = Or(_);
    if (k !== "POST" && k !== "PUT" && k !== "PATCH") return;
    p.preventDefault();
    const I = In(_);
    delete I._method, delete I._token;
    const y = I.id, w = I.expected_version, T = _.getAttribute("action") || "", L = this.findChildren();
    delete I.id, delete I.expected_version, k === "POST" ? this._fanOutCreate(L, I, T) : this._fanOutUpdate(L, y, I, w, T);
  };
  function f({ targetEl: p, kind: _, offset: A, queryGen: k }) {
    _ !== "table" && _ !== "list" && _ !== "chart" || (A != null && q(p, "ashlar-" + _ + ":page-failed", { offset: A, queryGen: k }), q(p, "ashlar-" + _ + ":set-loading", { loading: !1, queryGen: k }));
  }
  m.prototype._reconcileServerFetch = async function(p) {
    if (!p) return;
    const _ = p.meta || {}, A = this.findChildren(), k = p.data;
    if (_.kind && !this._currentRead(_)) return;
    this.refreshMapper();
    const I = Array.isArray(k) ? k : (k == null ? void 0 : k.data) || [];
    if (!Array.isArray(I)) return;
    const y = Array.isArray(k == null ? void 0 : k.deleted) ? k.deleted : [], w = Array.isArray(k) ? Math.floor(Date.now() / 1e3) : (k == null ? void 0 : k.synced_at) ?? (k == null ? void 0 : k.since) ?? Math.floor(Date.now() / 1e3), T = I.map((x) => this.mapper.ingress(x)), L = !A.store || A.store.initializationError;
    if (L && !_.kind) return;
    if (!_.kind) return q(A.storeEl, "ashlar-data-store:request-apply-sync", {
      records: T,
      deletedIds: y,
      syncedAt: w,
      meta: { total: p.total, filtered: p.filtered }
    });
    const { targetEl: v, kind: E } = _;
    let C = T;
    L || q(A.storeEl, "ashlar-data-store:request-apply-query", {
      records: T,
      meta: { total: p.total },
      respondWith: (x) => {
        C = x;
      }
    });
    const S = await C;
    if (this._currentRead(_))
      if (E === "table" || E === "list" || E === "chart")
        this._deliverRows({ ..._, offset: p.offset ?? _.offset }, S, p.total ?? S.length, p.filtered ?? S.length);
      else if (E === "options") {
        const x = L ? S : (await A.store.getAll({})).data;
        this._currentRead(_) && q(v, "ashlar-options:set-data", { data: x });
      } else E === "stat" && q(v, "ashlar-stat:set-count", { count: p.filtered ?? p.total ?? T.length });
  }, m.prototype._reconcileServerMutation = function(p, _) {
    var I;
    if (!_) return;
    const A = this.findChildren(), k = _.meta || {};
    if (p === "create") {
      if (!_.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), k);
      const y = this.mapper.ingress(_.record);
      (A.storeEl ? this._requestStoreMutation(A, "update", { id: k.tempId, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && k.queued && A.queue && q(A.queueEl, "ashlar-api-queue:resolve-create", { entryId: k.entryId, oldKey: k.tempId, newId: y.id });
      }).catch((w) => this._reportError("create-reconcile", w, k));
    } else if (p === "update") {
      const y = _.record ? this.mapper.ingress(_.record) : null;
      (A.storeEl && y ? this._requestStoreMutation(A, "update", { id: k.id, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && k.queued && A.queue && q(A.queueEl, "ashlar-api-queue:ack", { entryId: k.entryId });
      }).catch((w) => this._reportError("update-reconcile", w, k));
    } else if (p === "ack")
      k.queued && A.queue && q(A.queueEl, "ashlar-api-queue:ack", { entryId: k.entryId });
    else if (p === "error") {
      const y = _.status || ((I = _.error) == null ? void 0 : I.status) || 0;
      if (k.kind)
        return this._currentRead(k) ? (f(k), this._reportError("connector-error", _.error || _, k)) : void 0;
      k.queued && A.queue && q(A.queueEl, "ashlar-api-queue:nack", { entryId: k.entryId, reason: y === 401 || y === 419 ? "auth" : y === 0 || y >= 500 ? "retry" : "drop" }), A.storeEl && (q(A.storeEl, "ashlar-data-store:request-sync-failed", { error: _.error || _, status: y }), k.queued || (k.op === "update" && k.snapshot ? q(A.storeEl, "ashlar-data-store:request-update", { id: k.id, data: k.snapshot }) : k.op === "create" && k.tempId ? q(A.storeEl, "ashlar-data-store:request-delete", { id: k.tempId }) : k.op === "delete" && k.snapshot && q(A.storeEl, "ashlar-data-store:request-create", { tempId: k.id, data: k.snapshot }))), this._reportError("connector-error", _.error || _, k);
    }
  }, m.prototype.destroy = function() {
    var p;
    if (this.dom[e]) {
      for (this._destroyed = !0; (p = this._unsubs) != null && p.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function b(p, _) {
    const A = p[e];
    if (A) {
      if (_ === "data-ashlar-data-coordinator-mapper") A.refreshMapper();
      else if (_ === a || _ === o || _ === d || _ === i) {
        if (_ === a) {
          const k = p.getAttribute(a) || "";
          p.hasAttribute("data-ashlar-search") && p.getAttribute("data-ashlar-search") !== k && p.setAttribute("data-ashlar-search", k);
        }
        A._queueQueryRefresh();
      }
    }
  }
  const g = j(t, e, m, "ashlar-data-coordinator", {
    attributes: s
  });
  g.init = g;
})();
const ro = "ashlar_api_queue", ao = 2, et = "outbox", ct = "_queue_meta";
function ht(t, e) {
  return t.error || new Error(e);
}
function Wt(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function Cr(t) {
  return "seq:" + t;
}
function Se(t) {
  return "paused:" + t;
}
function Lr(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function io(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function so(t, e, n, a) {
  const o = /* @__PURE__ */ new Map(), d = [], i = [];
  for (const s of t || [])
    o.has(s.chainKey) || o.set(s.chainKey, []), o.get(s.chainKey).push(s);
  return o.forEach((s, l) => {
    s.sort((c, h) => c.seq - h.seq);
    const r = s[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > a) {
        i.push({ chainKey: l, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > a) {
        i.push({ chainKey: l, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = a + n, r.updatedAt = a, d.push(r);
    }
  }), { entries: d, wakeups: i };
}
function oo(t, e, n, a, o) {
  const d = [], i = [];
  for (const s of t || []) {
    if (s.entryId === e) {
      i.push(s.entryId);
      continue;
    }
    s.chainKey === n && (s.chainKey = a, s.targetId === n && (s.targetId = a), s.meta && s.meta.id === n && (s.meta.id = a), s.meta && typeof s.meta.action == "string" && (s.meta.action = io(s.meta.action, n, a)), s.updatedAt = o, d.push(s));
  }
  return { changed: d, deleted: i };
}
class lo {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || ro, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, ao);
      a.onupgradeneeded = (o) => {
        const d = o.target.result;
        let i;
        d.objectStoreNames.contains(et) ? i = o.target.transaction.objectStore(et) : i = d.createObjectStore(et, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), d.objectStoreNames.contains(ct) || d.createObjectStore(ct, { keyPath: "key" });
      }, a.onerror = () => n(ht(a, "Queue database open failed")), a.onsuccess = (o) => {
        this._db = o.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const a = this.indexedDB.deleteDatabase(this.dbName);
      a.onsuccess = () => e(), a.onerror = () => n(ht(a, "Queue database delete failed")), a.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(et, "readonly").objectStore(et).index("by_scope_seq").getAll(Wt(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => o(ht(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((o, d) => {
      const i = a.transaction([ct, et], "readwrite"), s = i.objectStore(ct), l = i.objectStore(et), r = Cr(e);
      let c = null;
      const h = (u) => {
        const f = u + 1;
        c = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: f,
          op: n.op,
          targetId: n.targetId !== void 0 ? n.targetId : null,
          payload: n.payload,
          expectedVersion: n.expectedVersion !== void 0 ? n.expectedVersion : null,
          meta: n.meta || {},
          attempts: 0,
          nextAttemptAt: 0,
          status: "pending",
          leaseOwner: null,
          leaseUntil: 0,
          createdAt: this.now(),
          updatedAt: this.now()
        }, s.put({ key: r, value: f }), l.put(c);
      }, m = s.get(r);
      m.onerror = () => d(ht(m, "Queue sequence read failed")), m.onsuccess = () => {
        const u = m.result;
        if (u && typeof u.value == "number") {
          h(u.value);
          return;
        }
        const f = l.index("by_scope_seq").getAll(Wt(this.keyRange, e));
        f.onerror = () => d(ht(f, "Queue sequence migration failed")), f.onsuccess = () => {
          const b = (f.result || []).reduce((g, p) => Math.max(g, p.seq || 0), 0);
          h(b);
        };
      }, i.oncomplete = () => o(c), i.onerror = () => d(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => d(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((o) => o ? new Promise((d, i) => {
      const s = o.transaction(et, "readwrite"), l = s.objectStore(et), r = l.index("by_scope_seq").getAll(Wt(this.keyRange, e)), c = this.now();
      let h = { entries: [], wakeups: [] };
      r.onerror = () => i(ht(r, "Queue claim read failed")), r.onsuccess = () => {
        h = so(r.result || [], n, a, c);
        for (const m of h.entries) l.put(m);
      }, s.oncomplete = () => d(h), s.onerror = () => i(s.error || new Error("Queue claim transaction failed")), s.onabort = () => i(s.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, o) => (o.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, o) {
    o = o || {};
    const d = o.maxAttempts || 8, i = o.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((s) => s ? new Promise((l, r) => {
      const c = s.transaction([et, ct], "readwrite"), h = c.objectStore(et), m = c.objectStore(ct), u = h.get(n);
      let f = null;
      u.onerror = () => r(ht(u, "Queue nack read failed")), u.onsuccess = () => {
        const b = u.result;
        if (!(!b || b.scope !== e)) {
          if (a === "drop") {
            h.delete(b.entryId), f = { status: "dropped", entry: b };
            return;
          }
          if (Lr(b), b.updatedAt = this.now(), a === "auth") {
            b.status = "pending", h.put(b), m.put({ key: Se(e), value: "auth" }), f = { status: "auth", entry: b };
            return;
          }
          if (a === "retry") {
            if (b.attempts = (b.attempts || 0) + 1, b.attempts >= d) {
              b.status = "failed", b.nextAttemptAt = 0, h.put(b), f = { status: "failed", entry: b };
              return;
            }
            const g = i[Math.min(b.attempts - 1, i.length - 1)];
            b.status = "pending", b.nextAttemptAt = this.now() + g, h.put(b), f = { status: "retry", entry: b, delay: g };
          }
        }
      }, c.oncomplete = () => l(f), c.onerror = () => r(c.error || new Error("Queue nack transaction failed")), c.onabort = () => r(c.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, o) {
    return this._remapTransaction(e, n, a, o);
  }
  _remapTransaction(e, n, a, o) {
    return this.open().then((d) => d ? new Promise((i, s) => {
      const l = d.transaction(et, "readwrite"), r = l.objectStore(et), c = r.index("by_scope_seq").getAll(Wt(this.keyRange, e));
      let h = { changed: [], deleted: [] };
      c.onerror = () => s(ht(c, "Queue remap read failed")), c.onsuccess = () => {
        h = oo(c.result || [], n, a, o, this.now());
        for (const m of h.deleted) r.delete(m);
        for (const m of h.changed) r.put(m);
      }, l.oncomplete = () => i(h.changed), l.onerror = () => s(l.error || new Error("Queue remap transaction failed")), l.onabort = () => s(l.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const d = n.transaction(et, "readwrite"), i = d.objectStore(et), s = i.index("by_scope_seq").getAll(Wt(this.keyRange, e));
      let l = 0;
      s.onerror = () => o(ht(s, "Queue failed-entry read failed")), s.onsuccess = () => {
        for (const r of s.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), Lr(r), i.put(r), l++);
      }, d.oncomplete = () => a(l), d.onerror = () => o(d.error || new Error("Queue failed-entry reset failed")), d.onabort = () => o(d.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(ct, "readonly").objectStore(ct).get(Se(e));
      i.onsuccess = () => {
        const s = i.result ? i.result.value : !1;
        a(s || !1);
      }, i.onerror = () => o(ht(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((o, d) => {
          const i = a.transaction(ct, "readwrite"), s = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(ct).put({ key: Se(e), value: s }), i.oncomplete = () => o(), i.onerror = () => d(i.error || new Error("Queue pause-state write failed")), i.onabort = () => d(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, o) => {
          const d = n.transaction([et, ct], "readwrite"), s = d.objectStore(et).index("by_scope_seq").openCursor(Wt(this.keyRange, e));
          s.onsuccess = (l) => {
            const r = l.target.result;
            r && (r.delete(), r.continue());
          }, s.onerror = () => o(ht(s, "Queue clear failed")), d.objectStore(ct).delete(Cr(e)), d.objectStore(ct).delete(Se(e)), d.oncomplete = () => a(), d.onerror = () => o(d.error || new Error("Queue clear transaction failed")), d.onabort = () => o(d.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((o) => o ? new Promise((d, i) => {
      const s = o.transaction(et, "readwrite"), l = s.objectStore(et), r = l.get(n);
      let c = null;
      r.onerror = () => i(ht(r, "Queue entry read failed")), r.onsuccess = () => {
        const h = r.result;
        !h || h.scope !== e || (c = a(h, l));
      }, s.oncomplete = () => d(c), s.onerror = () => i(s.error || new Error("Queue entry transaction failed")), s.onabort = () => i(s.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, o = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(r) {
    const c = r[e];
    c && c._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: d, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, s = new lo({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: mt
  });
  function l(r) {
    this.dom = r, r[e] = this;
    const c = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (c ? c.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = mt(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const h = this;
    return s.open().then((m) => m ? s.getPaused(h.scope) : (W("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((m) => {
      if (h._paused = !!m, h._paused) {
        const u = typeof m == "string" ? m : "auth";
        q(h.dom, "ashlar-api-queue:paused", { reason: u, restored: !0 });
      }
      return h._emitPendingCount();
    }).then(() => h._drain()).catch((m) => {
      console.error("[ashlar-api-queue] Initialization failed:", m), q(h.dom, "ashlar-api-queue:error", { operation: "initialize", error: m });
    }), this;
  }
  l.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, l.prototype._emitPendingCount = function() {
    const r = this;
    return s.allForScope(r.scope).then((c) => (q(r.dom, "ashlar-api-queue:pending-count", { count: c.length, scope: r.scope }), c.length === 0 && q(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), c));
  }, l.prototype._clearTimer = function(r) {
    const c = this._timers.get(r);
    c && (clearTimeout(c), this._timers.delete(r));
  }, l.prototype._scheduleTimer = function(r, c) {
    const h = Math.max(0, c), m = this._timers.get(r);
    m && clearTimeout(m);
    const u = this, f = setTimeout(() => {
      u._timers.delete(r), u._drain();
    }, h);
    this._timers.set(r, f);
  }, l.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = s.claimReady(r.scope, r._workerId, o).then((c) => {
      for (const h of c.wakeups)
        r._scheduleTimer(h.chainKey, h.at - Date.now());
      for (const h of c.entries)
        r._clearTimer(h.chainKey), q(r.dom, "ashlar-api-queue:send", {
          entryId: h.entryId,
          chainKey: h.chainKey,
          op: h.op,
          targetId: h.targetId,
          payload: h.payload,
          expectedVersion: h.expectedVersion,
          idempotencyKey: h.entryId,
          meta: h.meta
        });
    }).catch((c) => {
      console.error("[ashlar-api-queue] Drain failed:", c), q(r.dom, "ashlar-api-queue:error", { operation: "drain", error: c });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, l.prototype._onEnqueue = function(r) {
    const c = this;
    return s.enqueue(c.scope, r.detail || {}).then((h) => {
      if (h)
        return c._emitPendingCount().then((m) => (q(c.dom, "ashlar-api-queue:enqueued", {
          entryId: h.entryId,
          chainKey: h.chainKey,
          count: m.length
        }), c._drain()));
    }).catch((h) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "enqueue", error: h });
    });
  }, l.prototype._onAck = function(r) {
    const c = this, h = r.detail || {};
    return s.ack(c.scope, h.entryId).then(() => c._emitPendingCount()).then(() => c._drain()).catch((m) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "ack", entryId: h.entryId, error: m });
    });
  }, l.prototype._onNack = function(r) {
    const c = this, h = r.detail || {};
    return s.nack(c.scope, h.entryId, h.reason, {
      maxAttempts: a,
      backoff: n
    }).then((m) => {
      if (m)
        return m.status === "failed" ? q(c.dom, "ashlar-api-queue:failed", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey,
          attempts: m.entry.attempts
        }) : m.status === "retry" ? c._scheduleTimer(m.entry.chainKey, m.delay) : m.status === "auth" && (c._paused = !0, q(c.dom, "ashlar-api-queue:paused", { reason: "auth" }), q(c.dom, "ashlar-api-queue:auth-required", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey
        })), c._emitPendingCount().then(() => {
          if (m.status === "dropped") return c._drain();
        });
    }).catch((m) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "nack", entryId: h.entryId, error: m });
    });
  }, l.prototype._onRemap = function(r) {
    const c = this, h = r.detail || {};
    return s.remap(c.scope, h.oldKey, h.newId).catch((m) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "remap", error: m });
    });
  }, l.prototype._onResolveCreate = function(r) {
    const c = this, h = r.detail || {};
    return s.resolveCreate(c.scope, h.entryId, h.oldKey, h.newId).then(() => c._emitPendingCount()).then(() => c._drain()).catch((m) => {
      q(c.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: h.entryId,
        error: m
      });
    });
  }, l.prototype._onResume = function() {
    const r = this;
    return s.setPaused(r.scope, !1).then(() => (r._paused = !1, q(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "resume", error: c });
    });
  }, l.prototype._onPause = function() {
    const r = this;
    return s.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, q(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "pause", error: c });
    });
  }, l.prototype._onDrain = function() {
    const r = this;
    return s.resetFailed(r.scope).then(() => {
      const c = r._drainPromise;
      return c ? c.then(() => r._drain()) : r._drain();
    }).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: c });
    });
  }, l.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((c) => clearTimeout(c)), r._timers.clear(), s.clear(r.scope).then(() => {
      r._paused = !1, q(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), q(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "clear", error: c });
    });
  }, l.prototype._bindEvents = function() {
    const r = this;
    r._handlers = {
      enqueue: (c) => r._onEnqueue(c),
      ack: (c) => r._onAck(c),
      nack: (c) => r._onNack(c),
      remap: (c) => r._onRemap(c),
      resolveCreate: (c) => r._onResolveCreate(c),
      resume: () => r._onResume(),
      pause: () => r._onPause(),
      drain: () => r._onDrain(),
      clear: () => r._onClear()
    }, r.dom.addEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.addEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.addEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.addEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.addEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.addEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.addEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.addEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.addEventListener("ashlar-api-queue:request-clear", r._handlers.clear);
  }, l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((c) => clearTimeout(c)), r._timers.clear(), delete r.dom[e];
  }, j(t, e, l, "ashlar-api-queue", {
    attributes: i
  });
})();
function Va(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function jt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function co(t, e, n) {
  const a = Va(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
}
function uo(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function ho(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function fo(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", o = e.yField || "value", d = e.includeZero !== !1, i = co(e.padding, n.width, n.height), s = Array.isArray(t) ? t : [], l = [];
  for (let k = 0; k < s.length; k++) {
    const I = s[k] || {}, y = Va(I[o]);
    y !== null && l.push({
      record: I,
      sourceIndex: k,
      label: I[a] == null ? String(k + 1) : String(I[a]),
      value: y
    });
  }
  if (l.length === 0)
    return {
      points: [],
      linePoints: "",
      areaPoints: "",
      count: 0,
      min: null,
      max: null,
      domainMin: 0,
      domainMax: 1,
      baselineY: n.y + n.height - i
    };
  let r = l[0].value, c = l[0].value;
  for (let k = 1; k < l.length; k++)
    l[k].value < r && (r = l[k].value), l[k].value > c && (c = l[k].value);
  let h = r, m = c;
  d && (h = Math.min(0, h), m = Math.max(0, m)), h === m && (m === 0 ? m = 1 : m > 0 ? h = 0 : m = 0);
  const u = Math.max(1, n.width - i * 2), f = Math.max(1, n.height - i * 2), b = m - h, g = n.y + n.height - i - (0 - h) / b * f, p = [];
  for (let k = 0; k < l.length; k++) {
    const I = l[k], y = l.length === 1 ? 0.5 : k / (l.length - 1), w = n.x + i + y * u, T = n.y + n.height - i - (I.value - h) / b * f;
    p.push({
      record: I.record,
      sourceIndex: I.sourceIndex,
      label: I.label,
      value: I.value,
      x: w,
      y: T,
      pointString: jt(w) + "," + jt(T)
    });
  }
  const _ = p.map((k) => k.pointString).join(" ");
  let A = "";
  if (p.length > 0) {
    const k = p[0], I = p[p.length - 1], y = jt(k.x) + "," + jt(g), w = jt(I.x) + "," + jt(g);
    A = y + " " + _ + " " + w;
  }
  return {
    points: p,
    linePoints: _,
    areaPoints: A,
    count: p.length,
    min: r,
    max: c,
    domainMin: h,
    domainMax: m,
    baselineY: g
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const c = r[e];
    c && c.requestData();
  }
  function o(r) {
    const c = r[e];
    c && c._render();
  }
  const d = {
    "data-ashlar-chart": { prop: "name", type: "string", read: Y, fallback: "", effect: o, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: o, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: o, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: o, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: o, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: o, description: "Forces Y axis scale to start at zero" }
  }, i = Z(d);
  function s(r, c) {
    r && (r.textContent = c);
  }
  function l(r) {
    this.dom = r, J(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const c = this;
    return this._onSetData = function(h) {
      const m = h.detail || {};
      c._data = Array.isArray(m.data) ? m.data : [], c.isLoaded = !0, c._setLoading(!1), c._render();
    }, this._onSetLoading = function(h) {
      c._setLoading(!!(h.detail && h.detail.loading));
    }, this._onRefresh = function() {
      c.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  l.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), c = r === null ? NaN : Number(r), h = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(c) && c >= 0 ? c : 16,
      type: h === "area" || h === "polygon" ? "area" : "line",
      viewBox: this.plot && uo(this.plot.getAttribute("viewBox")) || n
    };
  }, l.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, l.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const c = this.name + "-label", h = '[data-ashlar-template="' + c + '"]';
    if (!this.dom.querySelector(h) && !document.querySelector(h)) return;
    const m = it(this.dom, c, "ashlar-chart");
    if (!m) return;
    const u = tt(this.dom);
    for (const f of r.points) {
      const b = m.cloneNode(!0);
      On(b, {
        label: f.label,
        value: at(f.value, u)
      }), this.labels.appendChild(b);
    }
  }, l.prototype._render = function() {
    const r = this._readOptions(), c = fo(this._data, r);
    this.model = c, this.line && (this.line.setAttribute("points", c.linePoints), this.line.toggleAttribute("hidden", c.count === 0)), this.area && (this.area.setAttribute("points", c.areaPoints), this.area.toggleAttribute("hidden", c.count === 0 || r.type !== "area"));
    const h = c.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", h), this.empty && this.empty.toggleAttribute("hidden", !h);
    const m = tt(this.dom);
    s(this.minimum, at(c.min, m)), s(this.maximum, at(c.max, m)), s(this.count, at(c.count, m)), this._renderLabels(c), q(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: c.count,
      min: c.min,
      max: c.max
    });
  }, l.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, q(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: ho(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, j(t, e, l, "ashlar-chart", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: Y, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: Y, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: Y, fallback: "name", description: "Field name used for option visible label text" }
  }, a = Z(n);
  function o(d) {
    this.dom = d, J(this, d, a);
    const i = this;
    return this._onSetData = function(s) {
      s.detail && i._rebuild(s.detail.data || []);
    }, d.addEventListener("ashlar-options:set-data", this._onSetData), q(d, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  o.prototype._rebuild = function(d) {
    const i = this.dom, s = this._valueField, l = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, c = i.querySelectorAll("option");
    for (let m = c.length - 1; m >= 0; m--)
      c[m].value !== "" && i.removeChild(c[m]);
    for (let m = 0; m < d.length; m++) {
      const u = d[m], f = document.createElement("option");
      f.value = String(u[s]), f.textContent = u[l] != null ? u[l] : "", i.appendChild(f);
    }
    const h = i.options;
    for (let m = 0; m < h.length; m++)
      if (h[m].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, j(t, e, o, "ashlar-options", {
    attributes: n
  });
})();
function po(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const o = {};
  return o[n] = [a], o;
}
function mo(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: Y, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: Y, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, a = Z(n);
  function o(d) {
    return this.dom = d, J(this, d, a), this._onSetCount = function(i) {
      d.textContent = mo(i.detail && i.detail.count), d.classList.remove("is-loading");
    }, d.addEventListener("ashlar-stat:set-count", this._onSetCount), q(d, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: po(this._filterRaw)
    }), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, j(t, e, o, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  let d = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), s = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), l = "ashlar_icon:", r = "ashlar_icon:v", c = "1";
  function h() {
    try {
      if (localStorage.getItem(r) !== c) {
        for (let _ = localStorage.length - 1; _ >= 0; _--) {
          const A = localStorage.key(_);
          A && A.indexOf(l) === 0 && localStorage.removeItem(A);
        }
        localStorage.setItem(r, c);
      }
    } catch {
    }
  }
  h();
  function m() {
    return d || (d = document.getElementById(t), d || (d = document.createElementNS("http://www.w3.org/2000/svg", "svg"), d.id = t, d.setAttribute("hidden", ""), d.setAttribute("aria-hidden", "true"), d.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(d, document.body.firstChild))), d;
  }
  function u(_) {
    return _.indexOf(n) === 0 ? s + "/" + _.slice(n.length) + ".svg" : i + "/" + _.slice(e.length) + ".svg";
  }
  function f(_, A) {
    const k = A.match(/viewBox="([^"]+)"/), I = k ? k[1] : "0 0 24 24", y = A.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), w = y ? y[1].trim() : "", T = A.match(/<svg([^>]*)>/i), L = T ? T[1] : "", v = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    v.id = _, v.setAttribute("viewBox", I), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(E) {
      const C = L.match(new RegExp(E + '="([^"]*)"'));
      C && v.setAttribute(E, C[1]);
    }), v.innerHTML = w, m().querySelector("defs").appendChild(v);
  }
  function b(_) {
    if (a.has(_) || o.has(_)) return;
    if (_.indexOf(n) === 0 && !s) {
      W("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", _);
      return;
    }
    const A = _.slice(1);
    try {
      const I = localStorage.getItem(l + A);
      if (I) {
        f(A, I), a.add(_);
        return;
      }
    } catch {
    }
    o.add(_);
    const k = u(_);
    fetch(k).then(function(I) {
      if (!I.ok) throw new Error(I.status);
      return I.text();
    }).then(function(I) {
      f(A, I), a.add(_), o.delete(_);
      try {
        localStorage.setItem(l + A, I);
      } catch {
      }
    }).catch(function(I) {
      console.error("[ashlar-icon] Fetch failed for:", A, I), o.delete(_);
    });
  }
  function g(_) {
    const A = 'use[href^="' + e + '"], use[href^="' + n + '"]', k = _.querySelectorAll ? _.querySelectorAll(A) : [];
    if (_.matches && _.matches(A)) {
      const I = _.getAttribute("href");
      I && b(I);
    }
    Array.prototype.forEach.call(k, function(I) {
      const y = I.getAttribute("href");
      y && b(y);
    });
  }
  function p() {
    g(document), yt(function() {
      fe({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(_) {
          g(_);
        }
      }), Ut(["href"], function(_) {
        if ((_.tagName ? _.tagName.toLowerCase() : "") === "use") {
          const k = _.getAttribute("href");
          k && (k.indexOf(e) === 0 || k.indexOf(n) === 0) && b(k);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", p) : p();
})();
const jn = /* @__PURE__ */ new Set([
  "data-ashlar-accordion",
  "data-ashlar-active",
  "data-ashlar-ajax",
  "data-ashlar-api-base-url",
  "data-ashlar-api-connector",
  "data-ashlar-api-connector-query-debounce",
  "data-ashlar-api-endpoint",
  "data-ashlar-api-headers",
  "data-ashlar-api-param-limit",
  "data-ashlar-api-param-offset",
  "data-ashlar-api-param-search",
  "data-ashlar-api-param-sort-dir",
  "data-ashlar-api-param-sort-field",
  "data-ashlar-api-path",
  "data-ashlar-api-queue",
  "data-ashlar-api-queue-online",
  "data-ashlar-attr",
  "data-ashlar-autoresize",
  "data-ashlar-autosave",
  "data-ashlar-autosave-clear",
  "data-ashlar-autosave-debounce-input",
  "data-ashlar-autosave-exclude",
  "data-ashlar-badge",
  "data-ashlar-chart",
  "data-ashlar-chart-area",
  "data-ashlar-chart-count",
  "data-ashlar-chart-empty",
  "data-ashlar-chart-labels",
  "data-ashlar-chart-line",
  "data-ashlar-chart-max",
  "data-ashlar-chart-min",
  "data-ashlar-chart-padding",
  "data-ashlar-chart-plot",
  "data-ashlar-chart-sort",
  "data-ashlar-chart-source",
  "data-ashlar-chart-type",
  "data-ashlar-chart-x",
  "data-ashlar-chart-y",
  "data-ashlar-chart-zero",
  "data-ashlar-circular-progress",
  "data-ashlar-circular-progress-label",
  "data-ashlar-circular-progress-max",
  "data-ashlar-class",
  "data-ashlar-col",
  "data-ashlar-confirm",
  "data-ashlar-confirm-active",
  "data-ashlar-confirm-announcer",
  "data-ashlar-confirm-idle",
  "data-ashlar-confirm-state",
  "data-ashlar-confirm-timeout",
  "data-ashlar-connector",
  "data-ashlar-couchdb-auth",
  "data-ashlar-couchdb-connector",
  "data-ashlar-couchdb-db",
  "data-ashlar-couchdb-headers",
  "data-ashlar-couchdb-url",
  "data-ashlar-count",
  "data-ashlar-count-duration",
  "data-ashlar-data-coordinator",
  "data-ashlar-data-coordinator-connector",
  "data-ashlar-data-coordinator-filters",
  "data-ashlar-data-coordinator-mapper",
  "data-ashlar-data-coordinator-no-autosync",
  "data-ashlar-data-coordinator-scope",
  "data-ashlar-data-coordinator-search",
  "data-ashlar-data-coordinator-sort-direction",
  "data-ashlar-data-coordinator-sort-field",
  "data-ashlar-data-coordinator-stale",
  "data-ashlar-data-store",
  "data-ashlar-data-store-db",
  "data-ashlar-data-store-frozen",
  "data-ashlar-data-store-indexes",
  "data-ashlar-data-store-no-autosync",
  "data-ashlar-data-store-no-local-query",
  "data-ashlar-data-store-search-fields",
  "data-ashlar-data-store-seed",
  "data-ashlar-data-store-stale",
  "data-ashlar-date",
  "data-ashlar-date-dict",
  "data-ashlar-date-dict-key",
  "data-ashlar-date-field",
  "data-ashlar-date-format",
  "data-ashlar-date-label",
  "data-ashlar-date-locale",
  "data-ashlar-debug",
  "data-ashlar-density",
  "data-ashlar-dropdown",
  "data-ashlar-dropdown-menu",
  "data-ashlar-dropdown-placement",
  "data-ashlar-dropdown-position",
  "data-ashlar-editor",
  "data-ashlar-editor-action",
  "data-ashlar-editor-source",
  "data-ashlar-empty",
  "data-ashlar-empty-state",
  "data-ashlar-empty-when",
  "data-ashlar-error",
  "data-ashlar-external-link",
  "data-ashlar-external-links-hint",
  "data-ashlar-external-links-label",
  "data-ashlar-field",
  "data-ashlar-fill-as",
  "data-ashlar-fill-form",
  "data-ashlar-fill-id",
  "data-ashlar-fillable",
  "data-ashlar-filter",
  "data-ashlar-filter-col",
  "data-ashlar-filter-hide",
  "data-ashlar-filter-key",
  "data-ashlar-filter-options",
  "data-ashlar-filter-range",
  "data-ashlar-filter-reset",
  "data-ashlar-filter-scale",
  "data-ashlar-filter-search",
  "data-ashlar-filter-target",
  "data-ashlar-filter-unit",
  "data-ashlar-filter-value",
  "data-ashlar-filter-values",
  "data-ashlar-floating-stacked",
  "data-ashlar-fluid",
  "data-ashlar-form",
  "data-ashlar-form-action-edit",
  "data-ashlar-form-action-method",
  "data-ashlar-hash",
  "data-ashlar-include",
  "data-ashlar-item",
  "data-ashlar-item-action",
  "data-ashlar-item-id",
  "data-ashlar-item-select",
  "data-ashlar-key",
  "data-ashlar-key-allow-input",
  "data-ashlar-key-for",
  "data-ashlar-key-map",
  "data-ashlar-key-modifier",
  "data-ashlar-key-target",
  "data-ashlar-label",
  "data-ashlar-link",
  "data-ashlar-list",
  "data-ashlar-list-body",
  "data-ashlar-list-count",
  "data-ashlar-list-empty",
  "data-ashlar-list-field",
  "data-ashlar-list-filtered",
  "data-ashlar-list-select-all",
  "data-ashlar-list-selectable",
  "data-ashlar-list-selected",
  "data-ashlar-list-source",
  "data-ashlar-list-total",
  "data-ashlar-list-window",
  "data-ashlar-list-window-page",
  "data-ashlar-list-window-threshold",
  "data-ashlar-marquee",
  "data-ashlar-marquee-clone",
  "data-ashlar-modal",
  "data-ashlar-modal-close",
  "data-ashlar-modal-for",
  "data-ashlar-modal-mode",
  "data-ashlar-modal-when",
  "data-ashlar-mode",
  "data-ashlar-nav",
  "data-ashlar-nav-exact",
  "data-ashlar-number",
  "data-ashlar-number-decimals",
  "data-ashlar-number-max",
  "data-ashlar-number-min",
  "data-ashlar-obfuscator",
  "data-ashlar-obfuscator-codec",
  "data-ashlar-obfuscator-key",
  "data-ashlar-options",
  "data-ashlar-options-label",
  "data-ashlar-options-value",
  "data-ashlar-outlet",
  "data-ashlar-panel",
  "data-ashlar-persist",
  "data-ashlar-persist-scope",
  "data-ashlar-picklist",
  "data-ashlar-picklist-list",
  "data-ashlar-picklist-max",
  "data-ashlar-placeholder",
  "data-ashlar-popover",
  "data-ashlar-popover-for",
  "data-ashlar-popover-placement",
  "data-ashlar-popover-position",
  "data-ashlar-popular",
  "data-ashlar-progress",
  "data-ashlar-progress-max",
  "data-ashlar-query",
  "data-ashlar-render-key",
  "data-ashlar-repeater",
  "data-ashlar-repeater-add",
  "data-ashlar-repeater-add-for",
  "data-ashlar-repeater-item",
  "data-ashlar-repeater-list",
  "data-ashlar-repeater-max",
  "data-ashlar-repeater-min",
  "data-ashlar-repeater-reindex",
  "data-ashlar-repeater-remove",
  "data-ashlar-reveal",
  "data-ashlar-route",
  "data-ashlar-route-keep",
  "data-ashlar-route-target",
  "data-ashlar-route-title",
  "data-ashlar-router-base",
  "data-ashlar-router-hydrate",
  "data-ashlar-scroll",
  "data-ashlar-scroll-behavior",
  "data-ashlar-scroll-block",
  "data-ashlar-scroll-delay",
  "data-ashlar-scroll-focus",
  "data-ashlar-scroll-set",
  "data-ashlar-scroll-update-hash",
  "data-ashlar-scrollspy",
  "data-ashlar-search",
  "data-ashlar-search-clear",
  "data-ashlar-search-clear-for",
  "data-ashlar-search-exclude",
  "data-ashlar-search-fields",
  "data-ashlar-search-for",
  "data-ashlar-search-hide",
  "data-ashlar-search-items",
  "data-ashlar-show",
  "data-ashlar-skin",
  "data-ashlar-slug-from",
  "data-ashlar-sort",
  "data-ashlar-sort-dir",
  "data-ashlar-sort-exclude",
  "data-ashlar-sort-field",
  "data-ashlar-sort-icon",
  "data-ashlar-sort-items",
  "data-ashlar-sort-state",
  "data-ashlar-sortable",
  "data-ashlar-sortable-handle",
  "data-ashlar-stat",
  "data-ashlar-stat-card",
  "data-ashlar-stat-filter",
  "data-ashlar-stat-label",
  "data-ashlar-stat-trend",
  "data-ashlar-stat-value",
  "data-ashlar-step",
  "data-ashlar-step-label",
  "data-ashlar-stepper",
  "data-ashlar-store",
  "data-ashlar-tab",
  "data-ashlar-table",
  "data-ashlar-table-body",
  "data-ashlar-table-cell-attr",
  "data-ashlar-table-clear",
  "data-ashlar-table-clear-all",
  "data-ashlar-table-col",
  "data-ashlar-table-col-filter",
  "data-ashlar-table-col-select",
  "data-ashlar-table-col-sort",
  "data-ashlar-table-coordinator",
  "data-ashlar-table-count",
  "data-ashlar-table-dict",
  "data-ashlar-table-empty",
  "data-ashlar-table-empty-when",
  "data-ashlar-table-filter-col",
  "data-ashlar-table-filtered",
  "data-ashlar-table-loading",
  "data-ashlar-table-row",
  "data-ashlar-table-row-action",
  "data-ashlar-table-row-id",
  "data-ashlar-table-row-select",
  "data-ashlar-table-select-all-label",
  "data-ashlar-table-selectable",
  "data-ashlar-table-selected",
  "data-ashlar-table-sort",
  "data-ashlar-table-source",
  "data-ashlar-table-sticky",
  "data-ashlar-table-total",
  "data-ashlar-table-window",
  "data-ashlar-table-window-page",
  "data-ashlar-table-window-threshold",
  "data-ashlar-tabs",
  "data-ashlar-tabs-active",
  "data-ashlar-tabs-default",
  "data-ashlar-tabs-focus",
  "data-ashlar-tabs-key",
  "data-ashlar-template",
  "data-ashlar-theme",
  "data-ashlar-theme-config",
  "data-ashlar-theme-prefix",
  "data-ashlar-time",
  "data-ashlar-time-locale",
  "data-ashlar-toast",
  "data-ashlar-toast-close",
  "data-ashlar-toast-item",
  "data-ashlar-toast-max",
  "data-ashlar-toast-timeout",
  "data-ashlar-toast-when",
  "data-ashlar-toggle",
  "data-ashlar-toggle-action",
  "data-ashlar-toggle-for",
  "data-ashlar-tooltip",
  "data-ashlar-tooltip-enhance",
  "data-ashlar-tooltip-enhanced",
  "data-ashlar-tooltip-placement",
  "data-ashlar-tooltip-position",
  "data-ashlar-translatable",
  "data-ashlar-translatable-lang",
  "data-ashlar-translations",
  "data-ashlar-translations-active",
  "data-ashlar-translations-add",
  "data-ashlar-translations-default",
  "data-ashlar-translations-dict",
  "data-ashlar-translations-lang",
  "data-ashlar-translations-locales",
  "data-ashlar-translations-menu",
  "data-ashlar-translations-placeholder",
  "data-ashlar-translations-prefix",
  "data-ashlar-translations-remove-label",
  "data-ashlar-typewriter",
  "data-ashlar-typewriter-hold",
  "data-ashlar-typewriter-speed",
  "data-ashlar-ui-coordinator",
  "data-ashlar-upload",
  "data-ashlar-upload-accept",
  "data-ashlar-upload-action",
  "data-ashlar-upload-delete",
  "data-ashlar-upload-dict",
  "data-ashlar-upload-ext",
  "data-ashlar-upload-file-field",
  "data-ashlar-upload-id",
  "data-ashlar-upload-ids-field",
  "data-ashlar-upload-item",
  "data-ashlar-upload-list",
  "data-ashlar-upload-local-id",
  "data-ashlar-upload-max-files",
  "data-ashlar-upload-max-size",
  "data-ashlar-upload-progress",
  "data-ashlar-upload-size",
  "data-ashlar-upload-state",
  "data-ashlar-upload-zone",
  "data-ashlar-validate",
  "data-ashlar-validate-error",
  "data-ashlar-validate-errors",
  "data-ashlar-value",
  "data-ashlar-websocket-connector",
  "data-ashlar-websocket-connector-url"
]);
function go(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let a = 0; a <= e.length; a++) n[a] = [a];
  for (let a = 0; a <= t.length; a++) n[0][a] = a;
  for (let a = 1; a <= e.length; a++)
    for (let o = 1; o <= t.length; o++)
      e.charAt(a - 1) === t.charAt(o - 1) ? n[a][o] = n[a - 1][o - 1] : n[a][o] = Math.min(
        n[a - 1][o - 1] + 1,
        n[a][o - 1] + 1,
        n[a - 1][o] + 1
      );
  return n[e.length][t.length];
}
function _o(t, e = jn) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const o = Math.max(3, Math.floor(t.length * 0.4));
  for (const d of e) {
    if (Math.abs(t.length - d.length) > 3 || Math.abs(t.length - d.length) >= a) continue;
    const i = go(t, d);
    i < a && (a = i, n = d);
  }
  return a <= o ? n : null;
}
function Ga(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function yo(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (i.attributes)
      for (let s = 0; s < i.attributes.length; s++) {
        const l = i.attributes[s];
        if (l.name.startsWith("data-ashlar-") && l.name.endsWith("-for")) {
          const r = (l.value || "").trim();
          if (!r) {
            a.push({
              type: "id-empty",
              element: i,
              attribute: l.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${i.tagName.toLowerCase()} ${l.name}="">.`
            });
            continue;
          }
          e.getElementById(r) || e.querySelector("#" + Ga(r)) || a.push({
            type: "id-unresolved",
            element: i,
            attribute: l.name,
            targetId: r,
            message: `[ashlar-debug] Unresolved ID reference: <${i.tagName.toLowerCase()} ${l.name}="${r}"> targets "#${r}", but no element with id="${r}" exists in the document.`
          });
        }
      }
  }
  return a;
}
function bo(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (i.attributes)
      for (let s = 0; s < i.attributes.length; s++) {
        const l = i.attributes[s];
        if (l.name.startsWith("data-ashlar-") && (l.name.endsWith("-source") || l.name.endsWith("-store")) && l.name !== "data-ashlar-data-store") {
          const c = (l.value || "").trim();
          if (!c) {
            a.push({
              type: "store-empty",
              element: i,
              attribute: l.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${i.tagName.toLowerCase()} ${l.name}="">.`
            });
            continue;
          }
          const h = Ga(c), m = e.querySelector(`[data-ashlar-data-store="${h}"], [data-ashlar-store="${h}"]`), u = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(c);
          !m && !u && a.push({
            type: "store-unresolved",
            element: i,
            attribute: l.name,
            storeName: c,
            message: `[ashlar-debug] Unresolved store reference: <${i.tagName.toLowerCase()} ${l.name}="${c}"> targets store "${c}", but no [data-ashlar-data-store="${c}"] exists in the document.`
          });
        }
      }
  }
  return a;
}
function wo(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const o = /* @__PURE__ */ new Map();
  for (let d = 0; d < a.length; d++) {
    const i = a[d], s = (i.getAttribute("data-ashlar-data-store") || "").trim();
    s && (o.has(s) || o.set(s, []), o.get(s).push(i));
  }
  for (const [d, i] of o.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: d,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${d}". Store names must be unique across the document.`
    });
  return n;
}
function vo(t = typeof document < "u" ? document : null, e = jn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (i.attributes)
      for (let s = 0; s < i.attributes.length; s++) {
        const l = i.attributes[s];
        if (!l.name.startsWith("data-ashlar-") || e.has(l.name)) continue;
        const r = _o(l.name, e);
        a.push({
          type: "attribute-unknown",
          element: i,
          attribute: l.name,
          suggestion: r,
          message: `[ashlar-debug] Unknown attribute "${l.name}" on <${i.tagName.toLowerCase()}>.${r ? ` Did you mean "${r}"?` : ""}`
        });
      }
  }
  return a;
}
function Ln(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || jn, a = yo(t), o = bo(t), d = wo(t), i = vo(t, n), s = [
    ...a,
    ...o,
    ...d,
    ...i
  ];
  if (!e.silent)
    for (let l = 0; l < s.length; l++)
      console.warn(s[l].message);
  return {
    idIssues: a,
    storeIssues: o,
    uniquenessIssues: d,
    spellingIssues: i,
    total: s.length
  };
}
let ln = null;
function Te(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !Be()) return;
  clearTimeout(ln);
  const a = () => {
    ln = setTimeout(() => {
      ln = null;
      const o = Ln(t);
      n && n(o);
    }, e);
  };
  if (Gr() > 0) return ut(a);
  a();
}
function Ao(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Nt = [];
function Eo() {
  Nt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Nt.push(document.body);
}
function $a(t) {
  if (t === window || t === document)
    return Nt.indexOf(document.body) !== -1;
  for (let e = 0; e < Nt.length; e++)
    if (Nt[e].contains(t)) return !0;
  return !1;
}
function So(t, e, n, a) {
  $a(n) && Ao(t, e, n, a);
}
function xn() {
  Eo(), Ja(Nt.length > 0 ? So : null, Nt.length > 0 ? $a : null);
}
function xr() {
  xn();
}
function To() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, yt(function() {
    xn(), Ut(["data-ashlar-debug"], xn);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  To();
  function a(d) {
    return this.dom = d, Te(d), xr(), this;
  }
  a.prototype.verify = function(d, i) {
    return Ln(d || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], xr();
  };
  const o = j(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (d) => Te(d),
    onSubtreeChange: (d) => Te(d)
  });
  o.verify = function(d, i) {
    return Ln(d || document, i);
  }, o.schedule = function(d, i, s) {
    return Te(d || document, i, s);
  };
})();
