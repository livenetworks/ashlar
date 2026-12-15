function tr() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function an() {
  return tr() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function yt(t) {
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
if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, !window.Ashlar._warnBound)) {
  window.Ashlar._warnBound = !0;
  const t = console.warn;
  console.warn = function(...e) {
    if (typeof e[0] == "string" && (e[0].startsWith("[ashlar-") || e[0].startsWith("[Ashlar"))) {
      let i = null;
      for (let l = 1; l < e.length; l++)
        if (e[l] && e[l].nodeType === 1) {
          i = e[l];
          break;
        }
      if (!yt(i))
        return;
    }
    t.apply(console, e);
  };
}
function ha(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null;
}
function fa(t) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._persistSink = t;
}
function I(t, e, n) {
  const i = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, i), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: i
  }));
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.dispatch = I);
function W(t, e, n) {
  const i = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, i);
  const l = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: i
  });
  return t.dispatchEvent(l), l;
}
function er(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const i = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  i[n] = t.name, I(t.dom, e, i);
}
function Bt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function pt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      pt(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function Yt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function It(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function pa(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function sn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function ma(t, e) {
  return !t || !document.contains(t) || sn(t) || e && typeof t[e] != "function" ? !1 : Yt(t);
}
function nr(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  return !(!n || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || n.startsWith("mailto:") || n.startsWith("tel:") || n === "#" || n.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function bt(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ashlar-value") ? t.getAttribute("data-ashlar-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function st(t, e, n) {
  if (e) {
    if (!t.has(e)) {
      const i = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: i }), i && e.classList.remove("hidden");
    }
    e.hidden = n;
  }
}
function Ht(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function rr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function on(t, e) {
  const n = !!(e && e.typed), i = e && e.exclude, l = {}, h = t.elements, a = {};
  if (n)
    for (let s = 0; s < h.length; s++) {
      const o = h[s];
      o.name && o.type === "checkbox" && !o.disabled && (a[o.name] = (a[o.name] || 0) + 1);
    }
  for (let s = 0; s < h.length; s++) {
    const o = h[s];
    if (!(!o.name || o.disabled || o.type === "file" || o.type === "submit" || o.type === "button") && !(i && o.matches && o.matches(i)))
      if (o.type === "checkbox")
        n && a[o.name] === 1 ? l[o.name] = o.checked : (l[o.name] || (l[o.name] = []), o.checked && l[o.name].push(o.value));
      else if (o.type === "radio")
        o.checked && (l[o.name] = o.value);
      else if (o.type === "select-multiple") {
        l[o.name] = [];
        for (let r = 0; r < o.options.length; r++)
          o.options[r].selected && l[o.name].push(o.options[r].value);
      } else if (n && o.type === "hidden")
        l[o.name] = o.value;
      else if (n && (o.type === "number" || o.type === "range")) {
        const r = Number(o.value);
        l[o.name] = o.value === "" || isNaN(r) ? null : r;
      } else
        l[o.name] = o.value;
  }
  return l;
}
function me(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function ln(t, e) {
  const n = t.elements, i = [], l = {};
  for (let h = 0; h < n.length; h++) {
    const a = n[h];
    a.name && a.type === "checkbox" && (l[a.name] = (l[a.name] || 0) + 1);
  }
  for (let h = 0; h < n.length; h++) {
    const a = n[h];
    if (a.type === "file" || a.type === "submit" || a.type === "button") continue;
    const s = a.getAttribute("data-ashlar-fill-as") || a.name;
    if (!s || !(s in e)) continue;
    const o = e[s];
    if (a.type === "checkbox") {
      if (Array.isArray(o))
        a.checked = o.indexOf(a.value) !== -1;
      else if (l[a.name] > 1) {
        const r = String(o).split(",").map(function(c) {
          return c.trim();
        });
        a.checked = r.indexOf(a.value) !== -1;
      } else
        a.checked = me(o);
      i.push(a);
    } else if (a.type === "radio")
      a.checked = a.value === String(o), i.push(a);
    else if (a.type === "select-multiple") {
      if (Array.isArray(o))
        for (let r = 0; r < a.options.length; r++)
          a.options[r].selected = o.indexOf(a.options[r].value) !== -1;
      i.push(a);
    } else
      a.value = o, a.tagName === "SELECT" && o != null && a.setAttribute("data-ashlar-value", o), i.push(a);
  }
  return i;
}
function cn(t, e, { get: n, set: i }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(l) {
      i ? i.call(this, l, (h) => e.set.call(this, h)) : e.set.call(this, l);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = me, window.Ashlar.populateForm = ln, window.Ashlar.serializeForm = on, window.Ashlar.resolveFormMethod = rr);
function Et(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Gt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function ar(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const ir = {};
function ga(t, e) {
  ir[t] = e;
}
function _a(t) {
  return ir[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = ga, window.Ashlar.getDataMapper = _a);
function J(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function zt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, pt(function() {
    new MutationObserver(function() {
      I(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const sr = {};
function or(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  sr[n] = e;
}
function Ct(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return sr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = or, window.Ashlar.getLocaleFallback = Ct, window.Ashlar.ensureLocaleObserver = zt);
function ya(t) {
  const e = t.length, n = new Int32Array(e), i = [];
  for (let a = 0; a < e; a++) {
    const s = t[a];
    let o = 0, r = i.length;
    for (; o < r; ) {
      const c = o + r >> 1;
      t[i[c]] < s ? o = c + 1 : r = c;
    }
    n[a] = o > 0 ? i[o - 1] : -1, i[o] = a;
  }
  const l = new Array(i.length);
  let h = i.length ? i[i.length - 1] : -1;
  for (let a = i.length - 1; a >= 0; a--)
    l[a] = t[h], h = n[h];
  return l;
}
function ba(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function gt(t, e) {
  let n = t.firstChild, i = 0;
  for (; n && i < e.length && n === e[i]; )
    n = n.nextSibling, i++;
  if (!n && i === e.length) return;
  const l = /* @__PURE__ */ new Map();
  for (let d = 0; d < e.length; d++) l.set(e[d], d);
  const h = [];
  let a = !0, s = !1;
  for (let d = t.firstChild; d; d = d.nextSibling) {
    const f = l.get(d);
    if (f === void 0) {
      s = !0;
      continue;
    }
    h.length && f < h[h.length - 1] && (a = !1), h.push(f);
  }
  if (s)
    if (!h.length)
      t.textContent = "";
    else
      for (let d = t.firstChild; d; ) {
        const f = d.nextSibling;
        l.has(d) || t.removeChild(d), d = f;
      }
  const o = new Uint8Array(e.length), r = a ? h : ya(h);
  for (let d = 0; d < r.length; d++) o[r[d]] = 1;
  let c = null, m = null, p = null;
  for (let d = e.length - 1; d >= 0; d--) {
    const f = e[d];
    if (f.parentNode !== t) {
      m || (m = document.createDocumentFragment()), m.insertBefore(f, m.firstChild), p = f;
      continue;
    }
    m && (t.insertBefore(m, c), m = null, c = p), !o[d] && f.nextSibling !== c && ba(t, f, c), c = f;
  }
  m && t.insertBefore(m, c);
}
const le = /* @__PURE__ */ new Map();
function ge(t, e) {
  let n = le.has(t) ? le.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? le.set(t, new WeakRef(n)) : le.delete(t)), n ? n.content.cloneNode(!0) : (console.warn("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function et(t, e, n) {
  if (t) {
    const i = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (i) return i.content.cloneNode(!0);
  }
  return ge(e, n);
}
const dn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function Qt(t, e) {
  const n = e.parentElement, i = n ? n.closest(dn) : null;
  return i !== null && i !== t && t.contains(i);
}
function lr(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function at(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(dn) !== null, i = t.querySelectorAll("[data-ashlar-field]");
  for (let s = 0; s < i.length; s++) {
    const o = i[s], r = e[o.getAttribute("data-ashlar-field")];
    r === void 0 || n && Qt(t, o) || lr(o, r);
  }
  const l = t.querySelectorAll("[data-ashlar-attr]");
  for (let s = 0; s < l.length; s++) {
    const o = l[s];
    if (n && Qt(t, o)) continue;
    const r = o.getAttribute("data-ashlar-attr").split(",");
    for (let c = 0; c < r.length; c++) {
      const m = r[c].trim().split(":");
      if (m.length !== 2) continue;
      const p = m[0].trim(), d = e[m[1].trim()];
      if (d !== void 0)
        if (d === null)
          o.hasAttribute(p) && o.removeAttribute(p), p === "value" && "value" in o && o.value !== "" && (o.value = "");
        else {
          const f = String(d);
          o.getAttribute(p) !== f && (o.setAttribute(p, f), p === "value" && "value" in o && (o.value = f));
        }
    }
  }
  const h = t.querySelectorAll("[data-ashlar-show]");
  for (let s = 0; s < h.length; s++) {
    const o = h[s], r = o.getAttribute("data-ashlar-show");
    r in e && !(n && Qt(t, o)) && o.classList.toggle("hidden", !e[r]);
  }
  const a = t.querySelectorAll("[data-ashlar-class]");
  for (let s = 0; s < a.length; s++) {
    const o = a[s];
    if (n && Qt(t, o)) continue;
    const r = o.getAttribute("data-ashlar-class").split(",");
    for (let c = 0; c < r.length; c++) {
      const m = r[c].trim().split(":");
      if (m.length !== 2) continue;
      const p = m[0].trim(), d = m[1].trim();
      d in e && o.classList.toggle(p, !!e[d]);
    }
  }
  return t;
}
function wa(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let i = 0; i < n.length; i++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[i], e ?? null), n[i].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      at(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(dn) !== null, i = e.querySelectorAll("[data-ashlar-field]");
      for (let l = 0; l < i.length; l++)
        n && Qt(e, i[l]) || lr(i[l], null);
    }
})));
function un(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const h = n.currentNode;
    h.textContent.indexOf("{{") !== -1 && (h.textContent = h.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(a, s) {
        return e[s] != null ? e[s] : "";
      }
    ));
  }
  const i = function(h, a) {
    return e[a] != null ? e[a] : "";
  }, l = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && l.push(t);
  for (let h = 0; h < l.length; h++) {
    const a = l[h], s = a.attributes;
    for (let o = 0; o < s.length; o++) {
      const r = s[o];
      r.value.indexOf("{{") !== -1 && a.setAttribute(r.name, r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, i));
    }
  }
  return t;
}
const va = /\{\{\s*(\w+)\s*\}\}/g;
function Sn(t, e) {
  return t.replace(va, function(n, i) {
    const l = e[i];
    return l ?? "";
  });
}
function cr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const h = n.currentNode;
    if (h.nodeValue.indexOf("{{") === -1) continue;
    const a = h.parentNode;
    e.push({ node: h, el: a.childNodes.length === 1 ? a : null, raw: h.nodeValue, last: h.nodeValue });
  }
  const i = [], l = Array.from(t.querySelectorAll("*"));
  l.push(t);
  for (let h = 0; h < l.length; h++) {
    const a = l[h].attributes;
    for (let s = 0; s < a.length; s++)
      a[s].value.indexOf("{{") !== -1 && i.push({ el: l[h], name: a[s].name, raw: a[s].value, last: a[s].value });
  }
  return { texts: e, attrs: i };
}
function Ue(t, e) {
  const n = t.texts;
  for (let l = 0; l < n.length; l++) {
    const h = n[l], a = Sn(h.raw, e);
    a !== h.last && (h.last = a, h.el ? h.el.textContent = a : h.node.nodeValue = a);
  }
  const i = t.attrs;
  for (let l = 0; l < i.length; l++) {
    const h = i[l], a = Sn(h.raw, e);
    a !== h.last && (h.last = a, h.el.setAttribute(h.name, a), h.name === "value" && "value" in h.el && (h.el.value = a));
  }
}
function _e(t, e, n, i, l) {
  const h = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  for (let o = 0; o < n.length; o++) {
    const r = n[o];
    r !== null && (h.has(r) ? a.add(r) : h.add(r));
  }
  if (!a.size || !yt(i)) return;
  const s = l ? l + ' "' + e + '"' : '"' + e + '"';
  console.warn(
    "[" + (t || "ashlar-core") + "] " + s + ": duplicate keys " + Array.from(a).map(function(o) {
      return JSON.stringify(o);
    }).join(", "),
    i
  );
}
const Tn = "data-ashlar-render-key", kn = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function Cn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const i = t.indexOf(">", n);
  if (i === -1) return null;
  const l = t.slice(n, i), h = e.toLowerCase();
  kn.lastIndex = 0;
  let a;
  for (; (a = kn.exec(l)) !== null; )
    if (a[1].toLowerCase() === h) {
      const s = a[2] !== void 0 ? a[2] : a[3] !== void 0 ? a[3] : a[4] !== void 0 ? a[4] : "";
      return s !== "" ? s : null;
    }
  return null;
}
function ye(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && Cn(t.html, e) || Cn(t.html, "id") : null : null;
}
function Ut() {
  const t = /* @__PURE__ */ new Map();
  return {
    add: function(e, n) {
      const i = t.get(e);
      i === void 0 ? t.set(e, n) : Array.isArray(i) ? i.push(n) : t.set(e, [1, i, n]);
    },
    take: function(e) {
      const n = t.get(e);
      if (n === void 0) return;
      if (!Array.isArray(n))
        return t.delete(e), n;
      const i = n[n[0]++];
      return n[0] >= n.length && t.delete(e), i;
    }
  };
}
function Aa(t, e, n, i, l, h) {
  const a = Ut();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const c = r.nodeType === 1 ? r.getAttribute(Tn) : null;
    c !== null && a.add(c, r);
  }
  const s = [], o = [];
  for (let r = 0; r < e.length; r++) {
    const c = e[r], m = String(i(c));
    s.push(m);
    let p = a.take(m);
    if (!p) {
      const d = ge(n, h);
      if (!d || (un(d, c), p = d.firstElementChild, !p)) continue;
      p.setAttribute(Tn, m);
    }
    l(p, c, r), o.push(p);
  }
  gt(t, o), _e(h || "ashlar-core", n, s, t, "renderList");
}
function hn(t, e) {
  const n = {}, i = t.querySelectorAll("[" + e + "]");
  for (let l = 0; l < i.length; l++)
    n[i[l].getAttribute(e)] = i[l].textContent, i[l].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = un, window.Ashlar.fill = at, window.Ashlar.ashlarFill = wa, window.Ashlar.renderList = Aa);
function G(t, e, n) {
  const i = t.getAttribute(e);
  return i === null ? n : i;
}
function Kt(t, e, n) {
  const i = parseInt(t.getAttribute(e), 10);
  return isNaN(i) ? n : i;
}
function Tt(t, e, n = !1) {
  const i = t.getAttribute(e);
  if (i === null) return !!n;
  const l = i.trim().toLowerCase();
  return !(l === "false" || l === "0");
}
function fn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const qe = /* @__PURE__ */ new Map();
function dr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (qe.has(n)) return qe.get(n);
  const i = new Set(t || []), l = function(h, a) {
    const s = h.getAttribute(a);
    return s !== null && i.has(s) ? s : e;
  };
  return qe.set(n, l), l;
}
function ur(t, e, n) {
  const i = parseFloat(t.getAttribute(e));
  return isNaN(i) ? n : i;
}
function pn(t, e, n) {
  const i = t.getAttribute(e);
  if (!i) return n;
  try {
    return JSON.parse(i);
  } catch {
    return n;
  }
}
function hr(t, e, n, i, l) {
  if (!t || e === null) return !0;
  const h = i || "ashlar-component", a = t.type;
  if (a === "trigger" || a === "marker" || a === "string" || a === "list" || !a || e === "" && t.fallback !== void 0)
    return !0;
  const s = (o) => {
    l ? console.warn(o, l) : console.warn(o);
  };
  if (a === "boolean") {
    const o = e.trim().toLowerCase();
    return o !== "" && o !== "true" && o !== "false" && o !== "1" && o !== "0" ? (s(`[${h}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (a === "enum") {
    const o = t.values || [];
    return o.includes(e) ? !0 : (s(`[${h}] Invalid value "${e}" for attribute "${n}". Allowed: ${o.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (a === "integer") {
    if (!/^-?\d+$/.test(e))
      return s(`[${h}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const o = parseInt(e, 10);
    return t.min !== void 0 && o < t.min ? (s(`[${h}] Value ${o} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && o > t.max ? (s(`[${h}] Value ${o} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (a === "float")
    return isNaN(Number(e)) ? (s(`[${h}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (a === "json")
    try {
      return JSON.parse(e), !0;
    } catch (o) {
      return s(`[${h}] Invalid JSON for attribute "${n}": ${o.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function Q(t, e, n) {
  for (const i in n) {
    const [l, h, a] = n[i];
    Object.defineProperty(t, i, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return l(e, h, a);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function X(t) {
  const e = {};
  for (const n in t) {
    const i = t[n];
    if (!i || !i.prop) continue;
    let l = i.read;
    if (!l && i.type)
      switch (i.type) {
        case "enum":
          l = dr(i.values, i.fallback);
          break;
        case "integer":
          l = Kt;
          break;
        case "float":
          l = ur;
          break;
        case "boolean":
          l = Tt;
          break;
        case "list":
          l = fn;
          break;
        case "json":
          l = pn;
          break;
        case "string":
        default:
          l = G;
          break;
      }
    l || (l = G), e[i.prop] = [l, n, i.fallback];
  }
  return e;
}
function Ea(t) {
  const e = {};
  for (const n in t) {
    const i = t[n];
    i && i.effect && (e[n] = i.effect);
  }
  return Object.keys(e).length ? e : null;
}
function Sa(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = Q, window.Ashlar.attrSpec = X, window.Ashlar.attrStr = G, window.Ashlar.attrInt = Kt, window.Ashlar.attrBool = Tt, window.Ashlar.attrList = fn, window.Ashlar.attrEnum = dr, window.Ashlar.attrFloat = ur, window.Ashlar.attrJson = pn);
const Ie = 100, Ke = /* @__PURE__ */ new Map();
let ze = !1;
function Ta() {
  Ke.clear(), ze = !1;
}
function fr() {
  return tr() ? {} : null;
}
function pr(t, e, n, i) {
  let l = Ke.get(e);
  l || Ke.set(e, l = /* @__PURE__ */ new Map());
  let h = l.get(n);
  h || l.set(n, h = { count: 0, round: null }), h.round !== t && (h.round = t, ze || (ze = !0, setTimeout(Ta, 0)), ++h.count === Ie && console.warn(
    n ? "[ashlar-core] " + i + ': the effect for "' + n + '" ran ' + Ie + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + Ie + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function be(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function mr(t, e, n, i) {
  if (t.nodeType !== 1) return;
  const h = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", a = { selector: e, attribute: n, ComponentFn: i };
  if (t.matches && t.matches(h) && be(t, a), t.querySelectorAll) {
    const s = t.querySelectorAll(h);
    for (let o = 0; o < s.length; o++)
      be(s[o], a);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function ka() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function Re() {
  if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1), window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue)) {
    const t = window.Ashlar._bootQueue;
    window.Ashlar._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function gr() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function ct(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function mn() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function _r(t) {
  const e = mn(), n = t.observed || [];
  for (let i = 0; i < n.length; i++) {
    const l = n[i];
    e.byAttr.has(l) || e.byAttr.set(l, []), e.byAttr.get(l).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const i in t.attributes) {
      e.byDeclaredAttr.has(i) || e.byDeclaredAttr.set(i, []);
      const l = e.byDeclaredAttr.get(i);
      l.some((h) => h.componentTag === t.componentTag) || l.push({
        spec: t.attributes[i],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const i = Sa(t);
    if (i === null)
      e.reactiveWildcard.push(t);
    else
      for (const l of i)
        e.byReactive.has(l) || e.byReactive.set(l, []), e.byReactive.get(l).push(t);
  }
  t.persist && e.persist.push(t);
}
function Ln(t, e, n, i, l) {
  for (let h = 0; h < t.length; h++) {
    const a = t[h];
    if (!e[a.attribute]) continue;
    const o = a.effects && a.effects[n] || (a.onAttrChange && (!a.declared || a.declared.has(n)) ? a.onAttrChange : null);
    o && (l && pr(l, e, n, a.componentTag), o(e, n, i));
  }
}
function Ca(t, e) {
  const n = t.attributeName, i = n.indexOf("data-ashlar-") === 0, l = mn(), h = l.byAttr.get(n), a = n.indexOf("data-") === 0 ? l.byReactive.get(n) : void 0, s = !!(l.byDeclaredAttr && l.byDeclaredAttr.has(n));
  if (!i && !h && !a && !(s && yt(t.target)))
    return;
  const o = t.target;
  if (t.oldValue === o.getAttribute(n)) return;
  if (s && yt(o)) {
    const c = l.byDeclaredAttr.get(n), m = o.getAttribute(n);
    for (let p = 0; p < c.length; p++)
      hr(c[p].spec, m, n, c[p].componentTag, o);
  }
  if (window.Ashlar._debugSink && (i || h || a) && window.Ashlar._debugSink("attr", n, o, { oldValue: t.oldValue, newValue: o.getAttribute(n) }), a && Ln(a, o, n, t.oldValue, e), i && l.reactiveWildcard.length && Ln(l.reactiveWildcard, o, n, t.oldValue, e), !h) return;
  const r = h.length > 1 ? h.slice() : h;
  for (let c = 0; c < r.length; c++) {
    const m = r[c];
    if (!m._ashlarDisposed) {
      if (m.handler) {
        m.handler(o, n, t.oldValue);
        continue;
      }
      m.onAttributeChange && o[m.attribute] ? m.onAttributeChange(o, n) : (mr(o, m.selector, m.attribute, m.ComponentFn), m.onInit && m.onInit(o));
    }
  }
}
function yr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, pt(function() {
    new MutationObserver(function(e) {
      const n = fr();
      for (let i = 0; i < e.length; i++)
        try {
          Ca(e[i], n);
        } catch (l) {
          console.error("[ashlar-core] mutation handler failed", e[i].target, l);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ashlar-core"));
}
function we() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function ve() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function xn(t, e) {
  if (!document.contains(t))
    if (e.attribute) {
      const n = t[e.attribute];
      if (n && typeof n.destroy == "function")
        try {
          n.destroy();
        } catch (i) {
          console.error("[" + e.attribute + "] destroy failed", t, i);
        }
      delete t[e.attribute];
    } else e.onDestroy && e.onDestroy(t);
}
function br(t) {
  const e = we();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const a = n.nodeType === 1 ? n : n.parentElement;
    if (a && (a.isContentEditable || a.closest && a.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const i = e.slice(), l = ve(), h = l.length ? l.slice() : l;
  if (t.target && h.length)
    for (let a = 0; a < h.length; a++) {
      const s = h[a];
      if (s._ashlarDisposed) continue;
      const o = s.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(o) ? t.target : t.target.closest ? t.target.closest(o) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(o) : null;
      r && s.onSubtreeChange(r, t);
    }
  for (let a = 0; a < t.addedNodes.length; a++) {
    const s = t.addedNodes[a];
    if (s.nodeType !== 1) continue;
    const o = !!(s.firstElementChild || s.children && s.children.length);
    for (let r = 0; r < i.length; r++) {
      const c = i[r];
      if (c._ashlarDisposed) continue;
      const m = c.query;
      if (m && (s.matches && s.matches(m) && (c.ComponentFn && be(s, c), c.onInit && c.onInit(s)), o && s.querySelectorAll)) {
        const p = s.querySelectorAll(m);
        for (let d = 0; d < p.length; d++)
          c.ComponentFn && be(p[d], c), c.onInit && c.onInit(p[d]);
      }
    }
  }
  for (let a = 0; a < t.removedNodes.length; a++) {
    const s = t.removedNodes[a];
    if (s.nodeType !== 1 || document.contains(s)) continue;
    const o = !!(s.firstElementChild || s.children && s.children.length);
    for (let r = 0; r < i.length; r++) {
      const c = i[r];
      if (c._ashlarDisposed) continue;
      const m = c.query;
      if (m && (s.matches && s.matches(m) && xn(s, c), o && s.querySelectorAll)) {
        const p = s.querySelectorAll(m);
        for (let d = 0; d < p.length; d++) xn(p[d], c);
      }
    }
  }
}
function wr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, pt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const i = e[n];
        if (i.type === "childList")
          try {
            br(i);
          } catch (l) {
            console.error("[ashlar-core] lifecycle handler failed", i.target, l);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function vr(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let i = 0; i < n.length; i++) {
    const l = n[i];
    if (l.type === "childList")
      try {
        br(l);
      } catch (h) {
        console.error("[ashlar-core] lifecycle handler failed", l.target, h);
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
function jt(t, e) {
  const n = t ? Array.from(t) : [], i = { observed: n, handler: e };
  _r(i), yr();
  let l = !1;
  return function() {
    if (l) return;
    l = !0, i._ashlarDisposed = !0;
    const a = mn();
    for (let s = 0; s < n.length; s++) {
      const o = n[s], r = a.byAttr.get(o);
      if (r) {
        const c = r.indexOf(i);
        c !== -1 && r.splice(c, 1), r.length || a.byAttr.delete(o);
      }
    }
  };
}
function ke(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = we();
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && ve().push(t)), wr();
  let n = !1;
  return function() {
    if (n) return;
    n = !0, t._ashlarDisposed = !0;
    const l = we(), h = l.indexOf(t);
    h !== -1 && l.splice(h, 1);
    const a = ve(), s = a.indexOf(t);
    s !== -1 && a.splice(s, 1);
  };
}
function z(t, e, n, i, l = {}) {
  const h = l.extraAttributes || [], a = l.onAttributeChange || null, s = l.onSubtreeChange || null, o = l.onInit || null, r = l.onAttrChange || null, c = l.effects || null, m = l.attributes || null, p = m ? Ea(m) : c, d = m ? new Set(Object.keys(m)) : null, f = l.persist || null;
  function _(L) {
    const y = L || document.body;
    if (mr(y, t, e, n), m && an())
      for (const w in m) {
        const E = m[w], v = Array.from(y.querySelectorAll("[" + w + "]"));
        y.matches && y.matches("[" + w + "]") && v.push(y);
        for (let b = 0; b < v.length; b++) {
          const T = v[b];
          yt(T) && hr(E, T.getAttribute(w), w, i, T);
        }
      }
    o && o(y);
  }
  const u = [];
  if (t.indexOf("[") !== -1) {
    const L = /\[([\w-]+)/g;
    let y;
    for (; (y = L.exec(t)) !== null; )
      u.push(y[1]);
  } else
    u.push(t);
  _r({
    selector: t,
    attribute: e,
    componentTag: i,
    attributes: m,
    ComponentFn: n,
    onInit: o,
    observed: u.concat(h),
    onAttributeChange: a,
    onAttrChange: r,
    effects: p,
    declared: d,
    persist: f
  }), yr();
  const g = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, A = l.subtreeQuery || (g ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: o,
    onSubtreeChange: s,
    query: A
  };
  we().push(S), s && A && ve().push(S), wr(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = _, window.Ashlar.registerComponent = z, window.Ashlar.observeLifecycle = ke, window.Ashlar.observeAttributes = jt, window.Ashlar.withoutLifecycle = vr);
  function C() {
    gr() > 0 ? ct(function() {
      _(document.body);
    }) : _(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", C) : C(), _;
}
function Ce(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const i = t[n];
    if (!(i === "" || i == null) && (e = !0, !Number.isFinite(Number(i))))
      return "string";
  }
  return e ? "number" : "string";
}
function Le(t, e, n, i) {
  if (n === "number") {
    const a = parseFloat(t), s = parseFloat(e);
    return (isNaN(a) ? 0 : a) - (isNaN(s) ? 0 : s);
  }
  const l = t != null ? String(t) : "", h = e != null ? String(e) : "";
  return i ? i.compare(l, h) : l < h ? -1 : l > h ? 1 : 0;
}
function Rt(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const l = fr();
      l && pr(l, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Rt);
function Ar(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, i = t.threshold != null ? t.threshold : 25, l = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const h = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, a = typeof t.onChange == "function" ? t.onChange : function() {
  }, s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let c = 0, m = 0, p = t.queryGen ?? 0, d = { sort: null, filters: {}, search: "" }, f = null, _ = 0, u = 0, g = 0, A = !1;
  function S(E) {
    o.set(E, ++_);
  }
  function C() {
    const E = Math.min(u, c), v = Math.min(g, c);
    if (v <= E) return [E, E];
    const b = Math.min(i, Math.floor(Math.max(0, e - (v - E)) / 2)), T = Math.max(0, E - b), k = Math.min(c, v + b);
    return [T, k];
  }
  function L() {
    return !!(d && (d.search || d.filters && Object.keys(d.filters).length));
  }
  function y() {
    const [E, v] = g > u ? C() : [0, Math.min(e, c)], b = Math.max(e, v - E);
    if (s.size <= b) return;
    const T = Array.from(s.keys()).sort(function(x, q) {
      const D = x >= E && x < v, O = q >= E && q < v;
      return D !== O ? D ? 1 : -1 : (o.get(x) || 0) - (o.get(q) || 0);
    });
    let k = 0;
    for (; s.size > b && k < T.length; )
      s.delete(T[k]), o.delete(T[k]), k++;
  }
  function w(E, v) {
    r.add(E), h(d, E, v);
  }
  return {
    get: function(E) {
      return s.get(E);
    },
    has: function(E) {
      return s.has(E);
    },
    peek: function() {
      return s.size ? s.values().next().value : void 0;
    },
    get logicalTotal() {
      return c;
    },
    get grandTotal() {
      return m;
    },
    get queryGen() {
      return p;
    },
    get size() {
      return s.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, v) {
      clearTimeout(f), u = E, g = v;
      for (let D = E; D < v; D++)
        s.has(D) && S(D);
      if (y(), c <= 0) return;
      const [b, T] = C();
      if (T <= b) return;
      const k = Math.floor(b / n), x = Math.floor(Math.max(0, T - 1) / n);
      let q = -1;
      for (let D = k; D <= x; D++) {
        const O = D * n, F = Math.min(n, c - O);
        let P = !1;
        const K = Math.max(O, b), B = Math.min(O + F, T);
        for (let H = K; H < B; H++)
          if (!s.has(H)) {
            P = !0;
            break;
          }
        if (P && !r.has(O)) {
          q = O;
          break;
        }
      }
      q !== -1 && (f = setTimeout(function() {
        w(q, n);
      }, l));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== p) return !1;
      const v = E.offset || 0, b = E.data || [];
      let T = 0;
      for (let k = 0; k < b.length; k++)
        b[k] != null && T++;
      if (T === 0 && E.filtered > 0)
        return r.delete(v), !1;
      A && (s.clear(), o.clear(), A = !1), m = E.total != null ? E.total : m, c = E.filtered != null ? E.filtered : E.data ? E.data.length : c;
      for (let k = 0; k < b.length; k++)
        b[k] != null && (s.set(v + k, b[k]), S(v + k));
      return r.delete(v), y(), a(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (d = E), w(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(E) {
      p++, r.clear(), clearTimeout(f), E && (d = E), A = !0, w(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      p++, r.clear(), clearTimeout(f), A = !0;
      const E = Math.max(0, Math.floor(u / n) * n);
      w(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      p++, clearTimeout(f), s.clear(), o.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let v = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const b = E.windowSize < e;
        e = E.windowSize, b && y(), v = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (i = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (l = E.fetchDebounce), this.ensure(u, g), v && a();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (m = E, L() || (c = E), a());
    }
  };
}
const Ae = 200, Er = 15;
function je(t, e, n, i, l = Er, h = 1) {
  if (i <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const a = Math.ceil(i / h), s = Math.min(a, Math.floor(Math.max(0, t) / n)), o = Math.max(0, s - l), r = Math.min(a, o + Math.ceil(e / n) + 2 * l);
  return {
    start: o * h,
    end: Math.min(i, r * h),
    topPadding: o * n,
    bottomPadding: (a - r) * n
  };
}
function Sr(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const i = getComputedStyle(n);
    if ((i.overflowY === "auto" || i.overflowY === "scroll") && e.push(n), i.position === "fixed") break;
  }
  return e;
}
function Ee(t, e) {
  const n = Sr(t).concat(document.scrollingElement), i = n.map(function(l) {
    return l.scrollTop;
  });
  e(), n.forEach(function(l, h) {
    l.scrollTo({ top: i[h], behavior: "instant" });
  });
}
function Tr({ host: t, body: e, from: n = e, onFrame: i, onResize: l }) {
  let h = [], a = [], s = t.offsetWidth, o = !1, r = null;
  const c = new ResizeObserver(m);
  function m() {
    r === null && (r = requestAnimationFrame(d));
  }
  function p() {
    o = !0, m();
  }
  function d() {
    r = null;
    const u = s;
    s = t.offsetWidth, s && ((o || s !== u) && (o = !1, _(), f(), l()), i());
  }
  function f() {
    h = Sr(n), h.concat(window).forEach(function(u) {
      u.addEventListener("scroll", m, { passive: !0 });
    }), h.concat(t).forEach(function(u) {
      c.observe(u);
    }), a = h.filter(function(u) {
      return u !== t && t.contains(u);
    }).concat(t).map(function(u) {
      return { el: u, value: u.style.overflowAnchor };
    }), a.forEach(function(u) {
      u.el.style.overflowAnchor = "none";
    });
  }
  function _() {
    h.concat(window).forEach(function(u) {
      u.removeEventListener("scroll", m);
    }), c.disconnect(), a.forEach(function(u) {
      u.el.style.overflowAnchor = u.value;
    });
  }
  return f(), window.addEventListener("resize", p, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const u = h.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      u.push({ top: 0, height: window.innerHeight });
      const g = u.reduce(function(S, C) {
        const L = Math.min(S.height, C.height), y = S.top + S.height - L;
        return { top: Math.max(S.top, Math.min(C.top, y)), height: L };
      }), A = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: g.top - A, height: g.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(u) {
      (h.find(function(A) {
        return A.scrollHeight > A.clientHeight;
      }) || window).scrollBy({ top: u, behavior: "instant" });
    },
    destroy: function() {
      _(), window.removeEventListener("resize", p), r !== null && cancelAnimationFrame(r);
    }
  };
}
function kr(t) {
  return (t || "").replace(/^#/, "");
}
function Lt(t) {
  const e = t === void 0 ? location.hash : t, n = {}, i = kr(e);
  if (!i) return n;
  const l = i.split("&");
  for (let h = 0; h < l.length; h++) {
    const a = l[h];
    if (!a) continue;
    const s = a.indexOf(":"), o = s > -1 ? a.slice(0, s) : a, r = s > -1 ? a.slice(s + 1) : "";
    if (o)
      try {
        n[o] = decodeURIComponent(r);
      } catch {
        n[o] = r;
      }
  }
  return n;
}
function ot(t) {
  if (!t) return null;
  const e = Lt();
  return t in e ? e[t] : null;
}
function ht(t, e) {
  if (!t) return;
  const n = Lt();
  e == null ? delete n[t] : n[t] = String(e);
  const l = Object.keys(n).map(function(h) {
    const a = n[h];
    return a === "" ? h : h + ":" + encodeURIComponent(a);
  }).join("&");
  kr(location.hash) !== l && (location.hash = l);
}
function gn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function wt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const i = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return i ? e ? i + "-" + e : i : e || null;
}
function Cr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function We(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Lr(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function Ve(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), i = t.slice(e + 1), l = i ? i.split(",").map(function(h) {
    try {
      return decodeURIComponent(h);
    } catch {
      return h;
    }
  }).filter(Boolean) : [];
  return { key: n, values: l };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = Lt, window.Ashlar.hashGet = ot, window.Ashlar.hashSet = ht, window.Ashlar.hashLinkClick = gn, window.Ashlar.resolveHashNamespace = wt, window.Ashlar.hashSortEncode = Cr, window.Ashlar.hashSortDecode = We, window.Ashlar.hashFilterEncode = Lr, window.Ashlar.hashFilterDecode = Ve);
function La(t) {
  return (t || "").replace(/^\?/, "");
}
function Ge(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, i = La(e);
  if (!i) return n;
  const l = new URLSearchParams(i);
  for (const [h, a] of l.entries())
    n[h] = a;
  return n;
}
function Dt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function xe(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const i = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", i);
}
function xt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const i = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return i ? e ? i + "_" + e : i : e || null;
}
function xr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function $e(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const n = e.sort_field || e.sort_by;
    if (n) {
      const i = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: n, direction: i };
    }
  }
  return null;
}
function qr(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Qe(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = Ge, window.Ashlar.queryGet = Dt, window.Ashlar.querySet = xe, window.Ashlar.resolveQueryParam = xt, window.Ashlar.querySortEncode = xr, window.Ashlar.querySortDecode = $e, window.Ashlar.queryFilterEncode = qr, window.Ashlar.queryFilterDecode = Qe);
function Se(t, e, n, i) {
  const l = typeof i == "number" ? i : 4, h = window.innerWidth, a = window.innerHeight, s = e.width, o = e.height, r = (n || "bottom").split("-"), c = r[0], m = r[1] === "start" || r[1] === "end" ? r[1] : "center", p = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, d = p[c] || p.bottom;
  function f(S) {
    return S === "top" || S === "bottom" ? m === "start" ? t.left : m === "end" ? t.right - s : t.left + (t.width - s) / 2 : m === "start" ? t.top : m === "end" ? t.bottom - o : t.top + (t.height - o) / 2;
  }
  function _(S) {
    let C, L, y = !0;
    return S === "top" ? (C = t.top - l - o, L = f(S), C < 0 && (y = !1)) : S === "bottom" ? (C = t.bottom + l, L = f(S), C + o > a && (y = !1)) : S === "left" ? (C = f(S), L = t.left - l - s, L < 0 && (y = !1)) : (C = f(S), L = t.right + l, L + s > h && (y = !1)), { top: C, left: L, side: S, fits: y };
  }
  let u = null;
  for (let S = 0; S < d.length; S++) {
    const C = _(d[S]);
    if (C.fits) {
      u = C;
      break;
    }
  }
  u || (u = _(d[0]));
  let g = u.top, A = u.left;
  return s >= h ? A = 0 : (A < 0 && (A = 0), A + s > h && (A = h - s)), o >= a ? g = 0 : (g < 0 && (g = 0), g + o > a && (g = a - o)), { top: g, left: A, placement: u.side };
}
function Xe(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, i = e.display, l = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const h = t.offsetWidth, a = t.offsetHeight;
  return e.visibility = n, e.display = i, e.position = l, { width: h, height: a };
}
let Zt = null;
const xa = "ashlar:storage-salt:v1", qn = 32768;
function In(t) {
  let e = "";
  const n = t.byteLength;
  for (let i = 0; i < n; i += qn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(i, Math.min(i + qn, n))
    );
  return btoa(e);
}
function Rn(t) {
  const e = atob(t), n = e.length, i = new Uint8Array(n);
  for (let l = 0; l < n; l++)
    i[l] = e.charCodeAt(l);
  return i;
}
function Ir(t, e) {
  let n = Zt, i = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (i = t, typeof CryptoKey < "u" && i.key instanceof CryptoKey && (n = i.key)), { key: n, options: i };
}
async function qa(t, e = {}) {
  if (!t)
    throw new Error("[ashlar-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", i = new TextEncoder();
  if (n === "sha256") {
    const o = await crypto.subtle.digest("SHA-256", i.encode(t));
    return crypto.subtle.importKey(
      "raw",
      o,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const l = e.salt || xa, h = typeof l == "string" ? i.encode(l) : l, a = e.iterations || 1e5, s = await crypto.subtle.importKey(
    "raw",
    i.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: h,
      iterations: a,
      hash: "SHA-256"
    },
    s,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function Dn(t, e = {}) {
  if (!t) {
    Zt = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    Zt = await qa(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), Zt = null, n;
  }
}
function ce() {
  return Zt;
}
async function Ia(t, e, n) {
  const { key: i } = Ir(e);
  if (t == null)
    return t;
  if (!i)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const l = new TextEncoder(), h = crypto.getRandomValues(new Uint8Array(12)), a = typeof t == "string" ? t : JSON.stringify(t), s = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: h },
      i,
      l.encode(a)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: In(h),
      data: In(new Uint8Array(s))
    };
  } catch (l) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", l), new Error("[ashlar-crypto] Encryption failed: " + (l && l.message ? l.message : String(l)));
  }
}
async function Ra(t, e, n) {
  const { key: i, options: l } = Ir(e), h = l.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!i) {
    if (h)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (h)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const a = new TextDecoder(), s = Rn(t.iv), o = Rn(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: s },
      i,
      o
    ), c = a.decode(r);
    try {
      return JSON.parse(c);
    } catch {
      return c;
    }
  } catch (a) {
    if (h)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", a), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (a && a.message ? a.message : String(a)));
  }
}
function ut() {
  const t = typeof crypto < "u" ? crypto : null;
  if (t && typeof t.randomUUID == "function")
    return t.randomUUID();
  if (!t || typeof t.getRandomValues != "function")
    throw new Error("[ashlar-core/crypto] uuid(): no cryptographically secure random source (crypto.getRandomValues) is available");
  const e = t.getRandomValues(new Uint8Array(16));
  e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
  const n = Array.from(e, (i) => i.toString(16).padStart(2, "0")).join("");
  return n.slice(0, 8) + "-" + n.slice(8, 12) + "-" + n.slice(12, 16) + "-" + n.slice(16, 20) + "-" + n.slice(20);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = ut);
function Rr(t, e = 100, n = 0) {
  const i = parseFloat(String(t)) || 0, l = parseFloat(String(e)) || 100, h = parseFloat(String(n)) || 0, a = Math.max(h, Math.min(i, l)), s = l - h;
  let o = 0;
  return s > 0 && (o = (a - h) / s * 100), o = Math.max(0, Math.min(100, o)), {
    value: i,
    min: h,
    max: l,
    clampedValue: a,
    percentage: o
  };
}
function ee() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function rt(t) {
  if (t == null || t === "") return null;
  if (t instanceof Date)
    return isNaN(t.getTime()) ? null : t;
  const e = Number(t);
  if (!isNaN(e) && e > 0) {
    const n = e < 1e11 ? e * 1e3 : e, i = new Date(n);
    return isNaN(i.getTime()) ? null : i;
  }
  if (typeof t == "string") {
    const n = t.trim();
    if (!n) return null;
    const i = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
    if (i) {
      const h = +i[1], a = +i[2], s = +i[3], o = new Date(h, a - 1, s);
      return o.getFullYear() !== h || o.getMonth() !== a - 1 || o.getDate() !== s ? null : o;
    }
    const l = new Date(n);
    return isNaN(l.getTime()) ? null : l;
  }
  return null;
}
function Nt(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), i = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + i;
}
const _t = {};
function ne(t) {
  const e = t || "default";
  if (!_t[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), i = n.formatToParts(1234.5);
    let l = "", h = ".";
    for (let a = 0; a < i.length; a++)
      i[a].type === "group" && (l = i[a].value), i[a].type === "decimal" && (h = i[a].value);
    _t[e] = { groupSep: l, decimalSep: h, fmt: n };
  }
  return _t[e];
}
function _n(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let i = t.trim();
  return i === "" ? "" : (i = i.replace(/[$€£¥]/g, ""), e && (i = i.split(e).join("")), i = i.replace(/\s/g, ""), n && n !== "." && (i = i.replace(n, ".")), i = i.replace(/[^\d.-]/g, ""), i);
}
function Da(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const i = ne(e), l = _n(n, i.groupSep, i.decimalSep);
  if (l === "" || l === "-") return NaN;
  const h = parseFloat(l);
  return isNaN(h) ? NaN : h;
}
function tt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const i = e || "default", l = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, h = n.userDecimals != null ? n.userDecimals : null;
  if (l !== null) {
    const a = i + "|max:" + l;
    return _t[a] || (_t[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: l
    })), _t[a].format(t);
  }
  if (h !== null && h > 0) {
    const a = i + "|exact:" + h;
    return _t[a] || (_t[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: h,
      maximumFractionDigits: h
    })), _t[a].format(t);
  }
  return ne(e).fmt.format(t);
}
function Xt(t) {
  return String(t || "").trim().toLowerCase();
}
function Je(t) {
  const e = Xt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Oa(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function Dr(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let i = 0; i < e.length; i++)
    if (n.indexOf(e[i]) === -1) return !1;
  return !0;
}
function Ma(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function yn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let i = 0; i < e.length; i++)
    if (String(e[i]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Na(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Fa(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Pa(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Ba(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function i(a, s) {
    s = s || {};
    const o = Na(a), r = Fa(a, s), c = Pa(o, r);
    Ba(r) && e.has(c) && (e.get(c).abort(), e.delete(c));
    const m = new AbortController(), p = s.signal;
    let d = null;
    p && (p.aborted ? m.abort(p.reason) : (d = function() {
      m.abort(p.reason);
    }, p.addEventListener("abort", d, { once: !0 })));
    const f = Object.assign({}, s, { signal: m.signal });
    return e.set(c, m), t(a, f).finally(function() {
      p && d && p.removeEventListener("abort", d), e.get(c) === m && e.delete(c);
    });
  }
  i.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = i;
  function l(a) {
    if (!a.detail || !a.detail.url) return;
    const s = a.target, o = (a.detail.method || (a.detail.body ? "POST" : "GET")).toUpperCase(), r = a.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const c = new AbortController(), m = a.detail.signal;
    let p = null;
    m && (m.aborted ? c.abort(m.reason) : (p = function() {
      c.abort(m.reason);
    }, m.addEventListener("abort", p, { once: !0 }))), r && n.set(r, c);
    const d = { method: o, signal: c.signal };
    a.detail.body !== void 0 && (d.body = a.detail.body), window.fetch(a.detail.url, d).then(function(f) {
      m && p && m.removeEventListener("abort", p), r && n.get(r) === c && n.delete(r), I(s, "ashlar-http:response", {
        ok: f.ok,
        status: f.status,
        response: f
      });
    }).catch(function(f) {
      m && p && m.removeEventListener("abort", p), r && n.get(r) === c && n.delete(r), !(f && f.name === "AbortError") && I(s, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: f
      });
    });
  }
  function h(a) {
    const s = a.detail || {};
    s.all ? window.Ashlar.http.cancelAll() : s.key ? window.Ashlar.http.cancelByKey(s.key) : s.url && window.Ashlar.http.cancel(s.url);
  }
  document.addEventListener("ashlar-http:request", l), document.addEventListener("ashlar-http:cancel", h), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(a) {
      let s = !1;
      return e.forEach(function(o, r) {
        r.endsWith(" " + a) && (o.abort(), e.delete(r), s = !0);
      }), s;
    },
    cancelByKey: function(a) {
      return n.has(a) ? (n.get(a).abort(), n.delete(a), !0) : !1;
    },
    cancelAll: function() {
      e.forEach(function(a) {
        a.abort();
      }), e.clear(), n.forEach(function(a) {
        a.abort();
      }), n.clear();
    },
    get inflight() {
      const a = [];
      return e.forEach(function(s, o) {
        const r = o.indexOf(" ");
        a.push({ method: o.slice(0, r), url: o.slice(r + 1) });
      }), n.forEach(function(s, o) {
        a.push({ key: o });
      }), a;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", l), document.removeEventListener("ashlar-http:cancel", h), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: G, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, i = X(n), l = /* @__PURE__ */ new Map();
  function h(a) {
    if (this.dom = a, Q(this, a, i), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    ka(), this._held = !0;
    const s = this, o = this.url;
    let r = l.get(o);
    return r || (r = fetch(o).then(function(c) {
      if (!c.ok)
        throw new Error("HTTP error! status: " + c.status);
      return c.text();
    }).catch(function(c) {
      throw l.delete(o), c;
    }), l.set(o, r)), r.then(function(c) {
      if (s._destroyed) return;
      const m = document.createElement("template");
      m.innerHTML = c, s.dom.content.appendChild(m.content), I(s.dom, "ashlar-include:loaded", { target: s.dom, url: s.url }), s._held && (s._held = !1, Re());
    }).catch(function(c) {
      s._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + s.url + ":", c), I(s.dom, "ashlar-include:error", { target: s.dom, url: s.url, error: c }), s._held && (s._held = !1, Re()));
    }), this;
  }
  h.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Re()), delete this.dom[e]);
  }, z(t, e, h, "ashlar-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-form", e = "ashlarForm";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-form": { type: "marker", description: "Identifies the form element as an enhanced ashlar-form" },
    "data-ashlar-form-action-edit": { prop: "_actionEdit", type: "string", read: G, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ashlar-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, i = X(n);
  function l(h) {
    this.dom = h, Q(this, h, i), this._baseAction = h.getAttribute("action") || "";
    const a = this;
    function s() {
      const r = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let c = 0; c < r.length; c++)
        r[c].hasAttribute("data-ashlar-initial-value") || r[c].setAttribute("data-ashlar-initial-value", r[c].getAttribute("value") || "");
    }
    function o() {
      const r = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let c = 0; c < r.length; c++)
        r[c].value = r[c].getAttribute("data-ashlar-initial-value") || "";
    }
    return s(), this._onLnFill = function(r) {
      r.target === a.dom && (r.detail ? (s(), a.fill(r.detail), a._applyActionMode(r.detail)) : (a.dom.reset(), o()));
    }, this._onReset = function() {
      a._applyActionMode(null), o();
    }, h.addEventListener("ashlar-fill", this._onLnFill), h.addEventListener("reset", this._onReset), this;
  }
  l.prototype.fill = function(h) {
    const a = ln(this.dom, h);
    for (let s = 0; s < a.length; s++) {
      const o = a[s], r = o.tagName === "SELECT" || o.type === "checkbox" || o.type === "radio";
      o.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, l.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const h = this.dom.elements;
    for (let a = 0; a < h.length; a++) {
      const s = h[a], o = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(o ? "change" : "input", { bubbles: !0 }));
    }
  }, l.prototype._ensureMethodInput = function() {
    let h = this.dom.querySelector('input[name="_method"]');
    return h || (h = document.createElement("input"), h.type = "hidden", h.name = "_method", h.value = "", this.dom.appendChild(h)), h;
  }, l.prototype._applyActionMode = function(h) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const a = h && h.id != null && h.id !== "" ? h.id : null, s = this._ensureMethodInput();
    if (a !== null) {
      const o = this._actionEdit;
      o ? this.dom.setAttribute("action", o.replace(":id", encodeURIComponent(a))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(a)), s.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), s.value = "";
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, z(t, e, l, "ashlar-form", {
    attributes: n
  });
})();
const On = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function Mn(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Ha(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Ua(t, e) {
  const n = [];
  if (t) {
    const i = Object.keys(On);
    for (let l = 0; l < i.length; l++) {
      const h = i[l], a = On[h];
      t[a] && n.push(h);
    }
  }
  if (e) {
    const i = Array.from(e);
    for (let l = 0; l < i.length; l++)
      i[l] && n.indexOf(i[l]) === -1 && n.push(i[l]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", i = "data-ashlar-validate-error", l = "ashlar-validate-valid", h = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function s(o) {
    this.dom = o, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, c = o.tagName, m = o.type, p = c === "SELECT" || m === "checkbox" || m === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(f) {
      const _ = f.detail && f.detail.error;
      if (!_) return;
      r._customErrors.add(_), r._touched = !0;
      const u = r._getErrorItems();
      if (u)
        for (let g = 0; g < u.length; g++)
          u[g].key === _ && u[g].el.classList.remove("hidden");
      o.classList.remove(l), o.classList.add(h), o.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(f) {
      const _ = f.detail && f.detail.error, u = r._getErrorItems();
      if (_) {
        if (r._customErrors.delete(_), u)
          for (let g = 0; g < u.length; g++)
            u[g].key === _ && u[g].el.classList.add("hidden");
      } else {
        if (u)
          for (let g = 0; g < u.length; g++)
            r._customErrors.has(u[g].key) && u[g].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, p || o.addEventListener("input", this._onInput), o.addEventListener("change", this._onChange), o.addEventListener("ashlar-validate:set-custom", this._onSetCustom), o.addEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const d = o.form;
    return d && (d.hasAttribute("novalidate") || d.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(f) {
      r._touched = !0, !r.validate() && f.detail && f.detail.invalidFields && f.detail.invalidFields.push(r.dom);
    }, d.addEventListener("reset", this._onFormReset), d.addEventListener("ashlar-validate:request-validate", this._onValidateRequest), d._ashlarValidateGateBound || (d._ashlarValidateGateBound = !0, d.addEventListener("submit", function(f) {
      const _ = { invalidFields: [] };
      I(d, "ashlar-validate:request-validate", _), _.invalidFields.length > 0 && (f.preventDefault(), _.invalidFields.sort((u, g) => u.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), _.invalidFields[0].focus());
    }))), Ha(o) && (this._touched = !0, this.validate()), this;
  }
  s.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const o = this.dom.closest(":has(> [" + n + "])");
    if (o) {
      const r = o.querySelector("[" + n + "]");
      if (r) {
        const c = r.querySelectorAll("[" + i + "]");
        this._errorItems = [];
        for (let m = 0; m < c.length; m++)
          this._errorItems.push({
            el: c[m],
            key: c[m].getAttribute(i)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, s.prototype.validate = function() {
    const o = this.dom, r = o.validity, c = Mn(r, this._customErrors.size), m = Ua(r, this._customErrors), p = this._getErrorItems();
    if (p)
      for (let _ = 0; _ < p.length; _++) {
        const u = !m.includes(p[_].key);
        p[_].el.classList.contains("hidden") !== u && p[_].el.classList.toggle("hidden", u);
      }
    o.classList.contains(l) !== c && o.classList.toggle(l, c), o.classList.contains(h) === c && o.classList.toggle(h, !c);
    const d = c ? "false" : "true";
    return o.getAttribute("aria-invalid") !== d && o.setAttribute("aria-invalid", d), I(o, c ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: o, field: o.name, errors: m }), c;
  }, s.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(l) && this.dom.classList.remove(l), this.dom.classList.contains(h) && this.dom.classList.remove(h), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const o = this._getErrorItems();
    if (o)
      for (let r = 0; r < o.length; r++)
        o[r].el.classList.contains("hidden") || o[r].el.classList.add("hidden");
  }, Object.defineProperty(s.prototype, "isValid", {
    get: function() {
      return Mn(this.dom.validity, this._customErrors.size);
    }
  }), s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const o = this.dom.form;
    o && (this._onFormReset && o.removeEventListener("reset", this._onFormReset), this._onValidateRequest && o.removeEventListener("ashlar-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(l, h), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, z(t, e, s, "ashlar-validate", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", i = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let l = null;
  const h = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function a(f) {
    return this.dom = f, s(f), this;
  }
  a.prototype.destroy = function() {
    c(this.dom);
  };
  function s(f) {
    const _ = p(f);
    o(_.links), r(_.forms);
  }
  function o(f) {
    for (const _ of f) {
      if (_[e + "Trigger"] || _.hostname && _.hostname !== window.location.hostname) continue;
      const u = _.getAttribute("href");
      if (u && u.includes("#")) continue;
      const g = function(A) {
        if (!nr(A, _)) return;
        const S = A.target.closest(i);
        if (S && S !== _ && _.contains(S)) return;
        A.preventDefault();
        const C = _.getAttribute("href");
        C && m("GET", C, null, _);
      };
      _.addEventListener("click", g), _[e + "Trigger"] = g;
    }
  }
  function r(f) {
    for (const _ of f) {
      if (_[e + "Trigger"]) continue;
      if (_.hasAttribute(n)) {
        _[e + "ScopeWarned"] || (_[e + "ScopeWarned"] = !0, console.warn("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const u = function(g) {
        if (g.defaultPrevented) return;
        g.preventDefault();
        const A = _.method.toUpperCase(), S = _.action, C = new FormData(_);
        for (const L of _.querySelectorAll('button, input[type="submit"]'))
          L.disabled = !0;
        m(A, S, C, _, function() {
          for (const L of _.querySelectorAll('button, input[type="submit"]'))
            L.disabled = !1;
        });
      };
      _.addEventListener("submit", u), _[e + "Trigger"] = u;
    }
  }
  function c(f) {
    if (!f[e]) return;
    const _ = p(f);
    for (const u of _.links)
      u[e + "Trigger"] && (u.removeEventListener("click", u[e + "Trigger"]), delete u[e + "Trigger"]);
    for (const u of _.forms)
      u[e + "Trigger"] && (u.removeEventListener("submit", u[e + "Trigger"]), delete u[e + "Trigger"]);
    delete f[e];
  }
  function m(f, _, u, g, A) {
    if (W(g, "ashlar-ajax:before-start", { method: f, url: _ }).defaultPrevented) return;
    f === "GET" && l && l(), I(g, "ashlar-ajax:start", { method: f, url: _ }), g.classList.add("ashlar-ajax--loading");
    const C = document.createElement("span");
    C.className = "ashlar-ajax-spinner", g.appendChild(C);
    function L() {
      g.classList.remove("ashlar-ajax--loading");
      const T = g.querySelector(".ashlar-ajax-spinner");
      T && T.remove(), A && A();
    }
    let y = _;
    const w = document.querySelector('meta[name="csrf-token"]'), E = w ? w.getAttribute("content") : null;
    u instanceof FormData && E && u.append("_token", E);
    const v = {
      method: f,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (v.headers["X-CSRF-TOKEN"] = E), f === "GET" && u) {
      const T = new URLSearchParams(u);
      y = _ + (_.includes("?") ? "&" : "?") + T.toString();
    } else f !== "GET" && u && (v.body = u);
    let b = null;
    if (f === "GET") {
      const T = new AbortController();
      v.signal = T.signal, b = function() {
        l = null, T.abort(), L(), I(g, "ashlar-ajax:aborted", { method: f, url: y });
      }, l = b;
    }
    fetch(y, v).then(function(T) {
      const k = T.ok, x = T.status;
      return T.text().then(function(q) {
        let D = null, O = null;
        if (q && q.trim())
          try {
            D = JSON.parse(q);
          } catch (F) {
            O = F;
          }
        return { ok: k, status: x, data: D, parseError: O };
      });
    }).then(function(T) {
      b && l === b && (l = null);
      const k = T.status, x = T.data, q = T.parseError;
      if (T.ok && !q) {
        if (x && x.title && (document.title = x.title), x && x.content)
          for (const D in x.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = x.content[D]);
          }
        if (g.tagName === "A") {
          const D = g.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else g.tagName === "FORM" && g.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", y);
        I(g, "ashlar-ajax:success", { method: f, url: y, data: x });
      } else
        I(g, "ashlar-ajax:error", {
          method: f,
          url: y,
          status: k,
          data: x,
          error: q || null
        });
      L(), I(g, "ashlar-ajax:complete", { method: f, url: y });
    }).catch(function(T) {
      T && T.name === "AbortError" || (b && l === b && (l = null), I(g, "ashlar-ajax:error", { method: f, url: y, status: 0, data: null, error: T }), L(), I(g, "ashlar-ajax:complete", { method: f, url: y }));
    });
  }
  function p(f) {
    const _ = { links: [], forms: [] };
    return f.tagName === "A" && f.getAttribute(t) !== "false" ? _.links.push(f) : f.tagName === "FORM" && f.getAttribute(t) !== "false" ? _.forms.push(f) : (_.links = Array.from(f.querySelectorAll('a:not([data-ashlar-ajax="false"])')), _.forms = Array.from(f.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), _;
  }
  const d = z(t, e, a, "ashlar-ajax", {
    attributes: h,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(f, _) {
      if (f.getAttribute(t) !== "false")
        for (const u of _.addedNodes)
          u.nodeType === 1 && s(u);
    }
  });
  d.destroy = c;
})();
function Ka(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: i = null } = {}) {
  const l = n ? !i : !t.some((r) => r.match), h = [], a = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const c = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !c && r.targetEl && h.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || a.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  a.sort((r, c) => r.regionKey === "__primary__" ? -1 : c.regionKey === "__primary__" ? 1 : 0);
  const o = a.find((r) => r.regionKey === "__primary__") || a[0] || null;
  return { notFound: l, clears: h, swaps: a, owner: o };
}
function te(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function za(t, e) {
  const n = te(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const i = (t || "/").replace(/\/+$/, "") || "/";
  return i === n ? "/" : i.startsWith(n + "/") ? i.slice(n.length).replace(/\/+$/, "") || "/" : i;
}
function Or(t, e) {
  const n = te(e);
  if (!n) return t || "/";
  const i = t || "/", l = i.indexOf("#"), h = l !== -1 ? i.slice(0, l) : i, a = l !== -1 ? i.slice(l) : "", s = h.indexOf("?"), o = s !== -1 ? h.slice(0, s) : h, r = s !== -1 ? h.slice(s) : "";
  let c;
  if (o === n)
    c = n + "/";
  else if (o.startsWith(n + "/"))
    c = o;
  else {
    const m = o.startsWith("/") ? o : "/" + o;
    c = m === "/" ? n + "/" : n + m;
  }
  return c + r + a;
}
function Ye() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return te(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return te(n.pathname);
    } catch {
      return te(e.getAttribute("href"));
    }
  return "";
}
const Mr = {
  navigate: function(t) {
    re(t, { historyAction: "push" });
  },
  replace: function(t) {
    re(t, { historyAction: "replace" });
  },
  base: function() {
    return Ye();
  },
  toUrl: function(t) {
    return Or(t, Ye());
  },
  current: function() {
    return Te === null ? null : {
      path: Te,
      fullPath: Pr,
      base: Br,
      params: Hr,
      query: Ur,
      route: Kr,
      regions: Fr
    };
  }
}, bn = "data-ashlar-route", Nr = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = Mr);
function De(t) {
  Gr(t), Vr(t), ft.size > 0 && Wr();
}
const ja = {
  "data-ashlar-route": { effect: De, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: De, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: De, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, ft = /* @__PURE__ */ new Map(), Oe = /* @__PURE__ */ new WeakMap();
let Fr = /* @__PURE__ */ new Map(), Nn = !1, Te = null, Pr = null, Br = "", Hr = {}, Ur = {}, Kr = null, Ze = !1;
function Fn(t, e, n) {
  Ze ? queueMicrotask(function() {
    I(t, e, n);
  }) : I(t, e, n);
}
function wn(t) {
  try {
    const s = new URL(t, window.location.origin);
    t = s.pathname + s.search + s.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, i] = e.split("?");
  const l = {};
  if (i) {
    const s = new URLSearchParams(i);
    for (const [o, r] of s.entries())
      l[o] = r;
  }
  const h = Ye();
  return { path: za(n, h), query: l, base: h };
}
function zr(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, i = e.segments, l = Math.max(n.length, i.length);
  for (let h = 0; h < l; h++) {
    const a = n[h], s = i[h];
    if (a === void 0) return 1;
    if (s === void 0) return -1;
    if (a === "*") return 1;
    if (s === "*") return -1;
    const o = a.startsWith(":"), r = s.startsWith(":");
    if (o && !r) return 1;
    if (!o && r) return -1;
  }
  return 0;
}
function jr(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const i of e) {
    if (i.pattern === "*")
      return {
        route: i,
        params: { wildcard: t }
      };
    const l = i.segments, h = {};
    let a = !0;
    if (!(n.length > l.length && l[l.length - 1] !== "*")) {
      for (let s = 0; s < l.length; s++) {
        const o = l[s], r = n[s];
        if (o === "*") {
          h.wildcard = n.slice(s).join("/");
          break;
        }
        if (r === void 0) {
          a = !1;
          break;
        }
        if (o.startsWith(":"))
          h[o.slice(1)] = decodeURIComponent(r);
        else if (o !== r) {
          a = !1;
          break;
        }
      }
      if (a && (l.indexOf("*") !== -1 || n.length <= l.length))
        return { route: i, params: h };
    }
  }
  return null;
}
function tn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const l = document.getElementById(t);
    return !l && n && console.warn(`[ashlar-router] Explicit target element #${t} not found in DOM`), l;
  }
  const i = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !i && n && console.warn("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), i;
}
function Pn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const l of n)
    for (const h of Object.keys(l))
      if (h.startsWith("ashlar") && l[h] && typeof l[h].destroy == "function")
        try {
          l[h].destroy();
        } catch (a) {
          console.error(`[ashlar-router] Error destroying component ${h} on element:`, l, a);
        }
  const i = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const l of i) {
    const h = l.ashlarPopover;
    if (h && h.trigger && t.contains(h.trigger))
      try {
        h.destroy();
      } catch (a) {
        console.error("[ashlar-router] Error destroying open popover:", a);
      }
  }
}
function re(t, e = {}) {
  const { path: n, query: i, base: l } = wn(t), h = Or(t, l), a = /* @__PURE__ */ new Map();
  for (const [_, u] of ft)
    a.set(_, jr(n, u.sorted));
  const s = a.get("__primary__") || null, o = tn("__primary__", { warn: !!s }), r = ft.has("__primary__"), c = [];
  for (const [_, u] of a) {
    const g = _ === "__primary__" ? o : tn(_, { warn: !1 }), A = !g && !!(s && s.route && s.route.templateNode && s.route.templateNode.content && s.route.templateNode.content.querySelector("#" + CSS.escape(_)));
    !g && !A && u && console.warn(`[ashlar-router] Explicit target element #${_} not found in DOM`), c.push({
      regionKey: _,
      match: u,
      targetEl: g,
      isPending: A,
      hasKeep: !!g && g.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!g && g.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!g && g.children.length > 0,
      mountedTemplate: g && Oe.get(g) || null
    });
  }
  const m = Ka(c, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: r,
    primaryMatch: s
  });
  if (m.notFound) {
    Fn(document.body, "ashlar-router:not-found", { path: n });
    return;
  }
  if (W(o || document.body, "ashlar-router:before-navigate", {
    from: Te,
    to: h,
    path: n,
    params: s ? s.params : {},
    query: i
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", h) : e.historyAction === "replace" && window.history.replaceState(null, "", h);
  const d = function() {
    for (const _ of m.clears)
      Pn(_.targetEl), _.targetEl.replaceChildren(), Oe.delete(_.targetEl);
    for (const _ of m.swaps) {
      if ((_.isPending || !_.targetEl || !document.contains(_.targetEl)) && (_.targetEl = _.regionKey === "__primary__" ? o : document.getElementById(_.regionKey)), !_.targetEl) {
        console.warn(`[ashlar-router] Target element #${_.regionKey} could not be resolved`);
        continue;
      }
      if (_.skipMount || (Pn(_.targetEl), _.targetEl.replaceChildren(_.match.route.templateNode.content.cloneNode(!0))), Oe.set(_.targetEl, _.match.route.templateNode), m.owner && _.regionKey === m.owner.regionKey) {
        if (_.match.route.title) {
          let u = _.match.route.title;
          if (_.match.params)
            for (const [g, A] of Object.entries(_.match.params))
              u = u.replace(new RegExp("\\{\\{\\s*" + g + "\\s*\\}\\}", "g"), A);
          document.title = u;
        }
        if (!e.isHydration) {
          _.targetEl.hasAttribute("tabindex") || _.targetEl.setAttribute("tabindex", "-1");
          const u = _.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          u ? (u.setAttribute("tabindex", "-1"), u.focus()) : _.targetEl.focus(), _.regionKey === "__primary__" && _.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Fn(_.targetEl, "ashlar-router:navigated", {
        path: n,
        fullPath: h,
        base: l,
        params: _.match.params,
        query: i,
        route: _.match.route,
        target: _.targetEl,
        region: _.regionKey,
        isHydration: !!e.isHydration
      });
    }
    Te = n, Pr = h, Br = l, Ur = i, Kr = s ? s.route : null, Hr = s ? s.params : {}, Fr = new Map(
      Array.from(a.entries()).map(([_, u]) => [_, u ? { route: u.route, params: u.params } : null])
    );
  }, f = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !f ? document.startViewTransition(d) : d();
}
function Wa(t) {
  const e = t.target.closest("a");
  if (!e || !nr(t, e)) return;
  const n = e.getAttribute("href"), { path: i } = wn(n);
  for (const l of ft.values())
    if (jr(i, l.sorted)) {
      t.preventDefault(), re(n, { historyAction: "push" });
      return;
    }
}
function Va(t, e) {
  const n = Object.keys(t), i = Object.keys(e);
  if (n.length !== i.length) return !1;
  for (let l = 0; l < n.length; l++) {
    const h = n[l];
    if (t[h] !== e[h]) return !1;
  }
  return !0;
}
function Ga() {
  const t = window.location.pathname + window.location.search, e = Mr.current();
  if (e && e.path != null) {
    const n = wn(t);
    if (e.path === n.path && Va(e.query, n.query))
      return;
  }
  re(t, { historyAction: "skip" });
}
function Wr() {
  Nn || (Nn = !0, pt(function() {
    document.addEventListener("click", Wa), window.addEventListener("popstate", Ga), Ze = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    re(t, { historyAction: "replace", isHydration: !0 }), Ze = !1;
  }, "ashlar-router"));
}
function Vr(t) {
  const e = t.getAttribute(bn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    console.warn(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const i = n || "__primary__";
  ft.has(i) || ft.set(i, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const l = ft.get(i);
  if (l.routes.has(e)) {
    console.warn(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${i}"`);
    return;
  }
  const h = t.getAttribute("data-ashlar-route-title"), a = e.split("/").filter(Boolean), s = {
    pattern: e,
    segments: a,
    target: n,
    title: h,
    templateNode: t
  }, o = tn(i);
  o && o.contains(t) && console.warn(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), l.routes.set(e, s), l.sorted = Array.from(l.routes.values()).sort(zr);
}
function Gr(t) {
  const e = t.getAttribute(bn);
  if (!e) return;
  const i = t.getAttribute("data-ashlar-route-target") || null || "__primary__", l = ft.get(i);
  l && (l.routes.delete(e), l.sorted = Array.from(l.routes.values()).sort(zr), l.routes.size === 0 && ft.delete(i));
}
function $r(t) {
  return this.dom = t, Vr(t), this;
}
$r.prototype.destroy = function() {
  Gr(this.dom), delete this.dom[Nr];
};
z(bn, Nr, $r, "ashlar-router", {
  attributes: ja,
  onInit: function() {
    ft.size > 0 && Wr();
  }
});
(function() {
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", i = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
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
  }, h = /* @__PURE__ */ new Set();
  let a = null;
  function s() {
    a || (a = function(m) {
      if (It(m)) return;
      const p = m.target.closest("[" + n + "]");
      if (!p || sn(p)) return;
      const d = p.getAttribute(n);
      if (!d) return;
      const f = document.getElementById(d);
      !f || !f[e] || (m.preventDefault(), p.hasAttribute("data-ashlar-modal-mode") ? f.setAttribute("data-ashlar-modal-mode", p.getAttribute("data-ashlar-modal-mode")) : f.hasAttribute("data-ashlar-modal-mode") && f.setAttribute("data-ashlar-modal-mode", "new"), f.setAttribute(t, "open"));
    }, document.addEventListener("click", a));
  }
  function o() {
    h.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function r(m) {
    this.dom = m, this.isOpen = m.getAttribute(t) === "open";
    const p = this;
    return this._onRequestOpen = function() {
      p.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      p.dom.setAttribute(t, "close");
    }, this._onCancel = function(d) {
      d.preventDefault(), p.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !p.isOpen || p.dom.getAttribute(t) !== "open" || p.dom.open || (p._isNativeClosing = !0, p.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(d) {
      const f = d.target.closest("[" + i + "]");
      f && p.dom.contains(f) && (d.preventDefault(), p.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), h.add(this), s(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), I(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  r.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, r.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, r.prototype.toggle = function() {
    const m = this.dom.getAttribute(t);
    this.dom.setAttribute(t, m === "open" ? "close" : "open");
  }, r.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), h.delete(this), o(), this.isOpen) {
        const m = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(d) {
            return d !== m;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function c(m) {
    const p = m[e];
    if (!p) return;
    const d = !!p._isNativeClosing;
    p._isNativeClosing = !1;
    const _ = m.getAttribute(t) === "open";
    if (_ === p.isOpen) {
      _ && m.isConnected && !m.open && typeof m.showModal == "function" && m.showModal();
      return;
    }
    if (_) {
      if (W(m, "ashlar-modal:before-open", { modalId: m.id, target: m }).defaultPrevented) {
        m.setAttribute(t, "close");
        return;
      }
      p.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof m.showModal == "function" && m.showModal();
      const g = m.querySelector("[autofocus]");
      if (g && Yt(g))
        g.focus();
      else {
        const A = m.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(A, Yt);
        if (S) S.focus();
        else {
          const C = m.querySelectorAll("a[href], button:not([disabled])"), L = Array.prototype.find.call(C, Yt);
          L && L.focus();
        }
      }
      I(m, "ashlar-modal:open", { modalId: m.id, target: m });
    } else {
      if (!d && W(m, "ashlar-modal:before-close", { modalId: m.id, target: m }).defaultPrevented) {
        m.setAttribute(t, "open");
        return;
      }
      p.isOpen = !1, m.hasAttribute("data-ashlar-modal-mode") && m.setAttribute("data-ashlar-modal-mode", "new"), typeof m.close == "function" && m.open && m.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), I(m, "ashlar-modal:close", { modalId: m.id, target: m });
    }
  }
  z(t, e, r, "ashlar-modal", {
    attributes: l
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
    const m = c.getAttribute("href"), p = Lt(m);
    for (const d in p) {
      const f = document.getElementById(d);
      if (f && f.ashlarModal) {
        if (!gn(r)) return;
        ht(d, p[d]), f.ashlarModal.isOpen || I(f, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function i(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && I(r, "ashlar-modal:request-open", {});
  }
  function l(r) {
    if (!r || !r.id || !location.hash) return;
    const c = Lt(location.hash);
    r.id in c && (r.ashlarModal ? i(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in Lt(location.hash) && i(r);
    }));
  }
  function h() {
    const r = location.hash;
    if (!r) return;
    const c = Lt(r);
    for (const m in c) {
      const p = document.getElementById(m);
      p && l(p);
    }
  }
  function a(r) {
    const c = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let p = 0; p < c.length; p++) {
      const d = c[p];
      r && r.contains(d) || d.querySelector('[data-ashlar-toggle="open"]') && d.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const m = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let p = 0; p < m.length; p++) {
      const d = m[p];
      r && r.contains(d) || d.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function s() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let c = 0; c < r.length; c++) {
      const m = r[c], p = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(m.id) : m.id;
      (m.classList.contains("app-sidebar") || m.parentElement && m.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + p + '"][data-ashlar-toggle-action="close"]')) && m.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", h), document.addEventListener("ashlar-router:navigated", function(r) {
    h(), r && r.detail && !r.detail.isHydration && (a(null), r.detail.region === "__primary__" && s());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    a(r && r.target ? r.target : null);
  }), ke({
    query: "[data-ashlar-modal]",
    onInit: l
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const c = r.target;
    c && c.id && ot(c.id) !== null && ht(c.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const m = (r.detail || {}).data;
    if (m && m.message) {
      const d = m.message;
      I(window, "ashlar-toast:enqueue", {
        type: d.type || "success",
        title: d.title || "",
        message: typeof d == "string" ? d : d.body || ""
      });
    }
    const p = r.target.closest("[data-ashlar-modal]");
    p && p.ashlarModal && (p.id && ot(p.id) !== null && ht(p.id, null), I(p, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const m = (r.detail || {}).data;
    if (m && m.message) {
      const p = m.message;
      I(window, "ashlar-toast:enqueue", {
        type: p.type || "error",
        title: p.title || "",
        message: typeof p == "string" ? p : p.body || ""
      });
    }
  }), document.addEventListener("ashlar-upload:error", function(r) {
    const c = r.detail || {};
    c.message && I(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: c.message
    });
  });
  function o(r) {
    return this.dom = r, this;
  }
  o.prototype.destroy = function() {
    delete this.dom[e];
  }, z(t, e, o, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: h
  });
})();
function $a(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, i = 0;
  for (let l = 0; l < t.length && n > 0; l++)
    i = l + 1, /[0-9]/.test(t[l]) && n--;
  return n > 0 && (i = t.length), i;
}
(function() {
  const t = "data-ashlar-number", e = "ashlarNumber";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(c) {
    const m = c[e];
    m && (m.isTextElement ? m._initTextElement() : isNaN(m.value) || m._displayFormatted(m.value));
  }
  const i = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, l = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), h = /* @__PURE__ */ new Set();
  let a = !1;
  function s() {
    zt(), !a && (a = !0, document.addEventListener("ashlar-core:locale-change", function() {
      h.forEach(function(c) {
        c.isTextElement ? c._formatTextContent() : isNaN(c.value) || c._displayFormatted(c.value);
      });
    }));
  }
  function o(c) {
    if (c[e]) return c[e];
    c[e] = this, this.dom = c;
    const m = this;
    if (h.add(this), s(), c.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(f) {
        f.target === c && (m._animating = !0);
      }, this._onCountDone = function(f) {
        f.target === c && (m._animating = !1, m._formatTextContent());
      }, c.addEventListener("ashlar-count:start", this._onCountStart), c.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const p = document.createElement("input");
    p.type = "hidden", p.name = c.name, c.removeAttribute("name"), c.hasAttribute("data-ashlar-fill-as") && p.setAttribute("data-ashlar-fill-as", c.getAttribute("data-ashlar-fill-as")), c.type = "text", c.setAttribute("inputmode", "decimal"), c.insertAdjacentElement("afterend", p), this._hidden = p, Object.defineProperty(p, "value", {
      get: function() {
        return l.get.call(p);
      },
      set: function(f) {
        if (l.set.call(p, f), f !== "" && !isNaN(parseFloat(f))) {
          const _ = m.dom.getAttribute("data-ashlar-number-decimals");
          m._setDisplayRaw(tt(parseFloat(f), J(m.dom), { maxDecimals: _ }));
        } else
          m._setDisplayRaw("");
        m.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), cn(c, l, {
      get: function() {
        return l.get.call(c);
      },
      set: function(f) {
        if (f === "") {
          m._setDisplayRaw(""), m._setHiddenRaw(""), c.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const _ = typeof f == "number" ? f : parseFloat(String(f));
        if (isNaN(_))
          m._setDisplayRaw(String(f)), m._setHiddenRaw("");
        else {
          m._setHiddenRaw(_);
          const u = c.getAttribute("data-ashlar-number-decimals");
          m._setDisplayRaw(tt(_, J(c), { maxDecimals: u }));
        }
        c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      m._handleInput();
    }, c.addEventListener("input", this._onInput), this._onKeyDown = function(f) {
      if (f.key !== "Backspace") return;
      const _ = c.selectionStart, u = c.selectionEnd;
      if (_ !== u || _ === 0) return;
      const g = ne(J(c)), A = l.get.call(c), S = A[_ - 1];
      if (S === g.groupSep || /\s/.test(S)) {
        f.preventDefault();
        const C = _ - 2 >= 0 ? _ - 2 : 0, L = A.slice(0, C) + A.slice(_);
        l.set.call(c, L), c.setSelectionRange(C, C), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, c.addEventListener("keydown", this._onKeyDown), this._onPaste = function(f) {
      f.preventDefault();
      const _ = (f.clipboardData || window.clipboardData).getData("text"), u = Da(_, J(c));
      m.value = isNaN(u) ? NaN : u;
    }, c.addEventListener("paste", this._onPaste);
    const d = c.value;
    if (d !== "") {
      const f = parseFloat(d);
      if (!isNaN(f)) {
        const _ = c.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(f), this._setDisplayRaw(tt(f, J(c), { maxDecimals: _ })), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return c.form && (this._onFormReset = function() {
      setTimeout(function() {
        const f = c.defaultValue;
        if (f !== "") {
          const _ = parseFloat(f);
          if (!isNaN(_)) {
            const u = c.getAttribute("data-ashlar-number-decimals");
            m._setHiddenRaw(_), m._setDisplayRaw(tt(_, J(c), { maxDecimals: u })), c.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        m._setHiddenRaw(""), m._setDisplayRaw(""), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, c.form.addEventListener("reset", this._onFormReset)), this;
  }
  o.prototype._initTextElement = function() {
    const c = this.dom;
    let m = c.getAttribute("data-ashlar-value"), p = c.getAttribute("data-ashlar-number");
    const d = p !== null && p !== "" && p !== "true", f = this._autoValue && m !== null && m === this._mirrorValue;
    f && (d || c.textContent !== this._formattedText) && (m = null);
    let _ = null;
    const u = c.tagName === "DATA" ? c.getAttribute("value") : null;
    m !== null && m !== "" ? _ = m : u !== null && u !== "" ? _ = u : d ? _ = p : _ = c.textContent.trim();
    const g = parseFloat(_);
    if (isNaN(g))
      this._rawValue = null;
    else {
      if (this._rawValue = g, !c.hasAttribute("data-ashlar-value") || f) {
        const A = String(g);
        this._autoValue = !0, this._mirrorValue = A, c.getAttribute("data-ashlar-value") !== A && c.setAttribute("data-ashlar-value", A);
      }
      this._formatTextContent();
    }
  }, o.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const c = this.dom.getAttribute("data-ashlar-number-decimals"), m = tt(this._rawValue, J(this.dom), { maxDecimals: c });
      this._formattedText = m, this.dom.textContent !== m && (this.dom.textContent = m);
    }
  }, o.prototype._handleInput = function() {
    const c = this.dom, m = l.get.call(c);
    if (m === "") {
      this._setHiddenRaw(""), I(c, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (m === "-") {
      this._setHiddenRaw(""), I(c, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const p = c.selectionStart;
    let d = 0;
    for (let v = 0; v < p; v++)
      /[0-9]/.test(m[v]) && d++;
    const f = J(c), _ = ne(f);
    let u = m, g = _n(m, _.groupSep, _.decimalSep), A = parseFloat(g);
    if (isNaN(A)) {
      this._setHiddenRaw(""), I(c, "ashlar-number:input", { value: NaN, formatted: m });
      return;
    }
    const S = c.getAttribute("data-ashlar-number-decimals"), C = g.indexOf(".");
    if (S !== null && C !== -1) {
      const v = parseInt(S, 10), b = g.slice(C + 1);
      if (v === 0)
        g = g.slice(0, C), u = u.split(_.decimalSep)[0], A = parseFloat(g), this._setDisplayRaw(u);
      else if (b.length > v) {
        g = g.slice(0, C + 1 + v);
        const T = u.split(_.decimalSep);
        u = T[0] + _.decimalSep + T[1].slice(0, v), A = parseFloat(g), this._setDisplayRaw(u);
      }
    }
    const L = c.getAttribute("data-ashlar-number-max");
    if (L !== null && A > parseFloat(L)) {
      const v = parseFloat(L), b = tt(v, f, { maxDecimals: S });
      this._setDisplayRaw(b), this._setHiddenRaw(v), c.setSelectionRange(b.length, b.length), I(c, "ashlar-number:input", { value: v, formatted: b });
      return;
    }
    if (u.endsWith(_.decimalSep) || _.decimalSep !== "." && u.endsWith(".")) {
      this._setHiddenRaw(A), I(c, "ashlar-number:input", { value: A, formatted: u });
      return;
    }
    const y = g.indexOf(".");
    if (y !== -1 && g.slice(y + 1).endsWith("0")) {
      this._setHiddenRaw(A), I(c, "ashlar-number:input", { value: A, formatted: u });
      return;
    }
    let w;
    if (S !== null)
      w = tt(A, f, { maxDecimals: S });
    else {
      const v = y !== -1 ? g.slice(y + 1).length : 0;
      w = tt(A, f, { userDecimals: v });
    }
    this._setDisplayRaw(w);
    const E = $a(w, d);
    c.setSelectionRange(E, E), this._setHiddenRaw(A), I(c, "ashlar-number:input", { value: A, formatted: w });
  }, o.prototype._setHiddenRaw = function(c) {
    this._hidden && l.set.call(this._hidden, String(c));
  }, o.prototype._setDisplayRaw = function(c) {
    this.isTextElement ? this.dom.textContent = String(c) : l.set.call(this.dom, String(c));
  }, o.prototype._displayFormatted = function(c) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const m = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(tt(c, J(this.dom), { maxDecimals: m }));
    }
  }, Object.defineProperty(o.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const c = l.get.call(this._hidden);
      return c === "" ? NaN : parseFloat(c);
    },
    set: function(c) {
      const m = typeof c == "number" ? c : parseFloat(c);
      if (this.isTextElement) {
        isNaN(m) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = m, this.dom.setAttribute("data-ashlar-value", String(m)), this._formatTextContent());
        return;
      }
      if (isNaN(m)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(m);
      const p = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(tt(m, J(this.dom), { maxDecimals: p })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(o.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : l.get.call(this.dom);
    }
  }), o.prototype.destroy = function() {
    this.dom[e] && (h.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(c) {
    const m = c[e];
    !m || !m.isTextElement || m._animating || c.textContent !== m._formattedText && (m._autoValue && c.removeAttribute("data-ashlar-value"), m._initTextElement());
  }
  z(t, e, o, "ashlar-number", {
    attributes: i,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const en = /^(short|medium|long)(\s+datetime)?$/, Qa = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function Xa(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(en) ? Qa[t.trim()] : null;
}
function $t(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (e.length < 6) return null;
  let n, i;
  if (e.indexOf(".") !== -1)
    n = ".", i = e.split(".");
  else if (e.indexOf("/") !== -1)
    n = "/", i = e.split("/");
  else if (e.indexOf("-") !== -1)
    n = "-", i = e.split("-");
  else
    return null;
  if (i.length !== 3) return null;
  const l = [];
  for (let r = 0; r < 3; r++) {
    const c = parseInt(i[r], 10);
    if (isNaN(c)) return null;
    l.push(c);
  }
  let h, a, s;
  n === "." ? (h = l[0], a = l[1], s = l[2]) : n === "/" ? (a = l[0], h = l[1], s = l[2]) : i[0].length === 4 ? (s = l[0], a = l[1], h = l[2]) : (h = l[0], a = l[1], s = l[2]), s < 100 && (s += s < 50 ? 2e3 : 1900);
  const o = new Date(s, a - 1, h);
  return o.getFullYear() !== s || o.getMonth() !== a - 1 || o.getDate() !== h ? null : o;
}
function Me(t, e, n, i) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const l = t.getDate(), h = t.getMonth(), a = t.getFullYear(), s = t.getHours(), o = t.getMinutes();
  let r, c;
  const m = (n || "").toLowerCase().split("-")[0];
  let p = !1;
  try {
    const _ = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    p = !!(i && _ !== m);
  } catch {
    p = !!i;
  }
  if (p && i && i.monthsLong)
    r = i.monthsLong[h];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(h + 1);
    }
  if (p && i && i.monthsShort)
    c = i.monthsShort[h];
  else
    try {
      c = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      c = String(h + 1);
    }
  const d = {
    yyyy: String(a),
    yy: String(a).slice(-2),
    MMMM: r,
    MMM: c,
    MM: String(h + 1).padStart(2, "0"),
    M: String(h + 1),
    dd: String(l).padStart(2, "0"),
    d: String(l),
    HH: String(s).padStart(2, "0"),
    mm: String(o).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(f) {
    return d[f] !== void 0 ? d[f] : f;
  });
}
function de(t, e, n, i) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const l = Xa(e);
  if (l)
    try {
      const h = new Intl.DateTimeFormat(n, l), a = (n || "").toLowerCase().split("-")[0], s = h.resolvedOptions().locale.toLowerCase().split("-")[0];
      return i && s !== a ? Me(t, "dd.MM.yyyy", n, i) : h.format(t);
    } catch {
      return Me(t, "dd.MM.yyyy", n, i);
    }
  return Me(t, e || "dd.MM.yyyy", n, i);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(d) {
    const f = d[e];
    if (f) {
      if (f.isTextElement)
        f._initTextElement();
      else if (f.value) {
        const _ = rt(f.value);
        _ && f._displayFormatted(_);
      }
    }
  }
  const i = {
    "data-ashlar-date": { type: "enum", values: ["short", "medium", "long", "full", "iso"], fallback: "medium", effect: n, description: "Date display style preset or activator" },
    "data-ashlar-date-format": { type: "string", effect: n, description: "Custom Intl.DateTimeFormat pattern or options" },
    "data-ashlar-date-locale": { type: "string", effect: n, description: "BCP 47 language tag override for date formatting" },
    "data-ashlar-value": { type: "string", effect: n, description: "Raw ISO date string or timestamp for non-time elements (td, span)" },
    "data-ashlar-date-dict": { type: "marker", description: "Container for date translation dictionary" },
    "data-ashlar-date-dict-key": { type: "string", description: "Dictionary key for relative time or custom date formatting" },
    "data-ashlar-date-field": { type: "string", description: "Field name mapping for date record binding" },
    "data-ashlar-date-label": { type: "string", description: "Accessible label text for the date input" }
  }, l = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function h(d, f, _) {
    I(d.dom, "ashlar-date:change", {
      value: f,
      formatted: d.dom.value,
      date: _
    }), d.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function a(d, f, _, u) {
    d._setHiddenRaw(f), l.set.call(d._picker, f), d._lastISO = f, u !== void 0 ? (d._isFormatting = !0, d.dom.value = u, d._isFormatting = !1) : _ && d._displayFormatted(_), h(d, f, _);
  }
  function s(d) {
    d._setHiddenRaw(""), l.set.call(d._picker, ""), d._isFormatting = !0, d.dom.value = "", d._isFormatting = !1, d._lastISO = "", h(d, "", null);
  }
  const o = /* @__PURE__ */ new Set();
  let r = !1;
  function c() {
    zt(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      o.forEach(function(d) {
        if (d.isTextElement)
          d._formatTextContent();
        else if (d.value) {
          const f = rt(d.value);
          f && d._displayFormatted(f);
        }
      });
    }));
  }
  function m(d) {
    if (d[e]) return d[e];
    d[e] = this, this.dom = d;
    const f = this;
    if (o.add(this), c(), d.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const _ = d.value, u = d.name, g = d.parentNode;
    if (g) {
      const w = g.querySelectorAll("[data-ashlar-date-dict]");
      for (let E = 0; E < w.length; E++) {
        const v = w[E].getAttribute("data-ashlar-date-dict");
        if (v) {
          const b = hn(w[E], "data-ashlar-date-dict-key");
          b["months-long"] && (b.monthsLong = b["months-long"].split(",").map((T) => T.trim())), b["months-short"] && (b.monthsShort = b["months-short"].split(",").map((T) => T.trim())), or(v, b);
        }
      }
    }
    const A = document.createElement("span");
    A.setAttribute("data-ashlar-date-field", ""), d.parentNode.insertBefore(A, d), A.appendChild(d), this._wrapper = A;
    const S = document.createElement("input");
    S.type = "hidden", S.name = u, d.removeAttribute("name"), d.hasAttribute("data-ashlar-fill-as") && S.setAttribute("data-ashlar-fill-as", d.getAttribute("data-ashlar-fill-as")), d.insertAdjacentElement("afterend", S), this._hidden = S;
    const C = document.createElement("input");
    C.type = "date", C.tabIndex = -1, C.setAttribute("tabindex", "-1"), C.setAttribute("aria-hidden", "true"), C.setAttribute("aria-label", d.getAttribute("data-ashlar-date-label") || "Date picker"), C.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", C), this._picker = C, d.type = "text";
    const L = document.createElement("button");
    L.type = "button", L.setAttribute("aria-label", d.getAttribute("data-ashlar-date-label") || "Open date picker"), L.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', C.insertAdjacentElement("afterend", L), this._btn = L, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return l.get.call(S);
      },
      set: function(w) {
        if (l.set.call(S, w), w && w !== "") {
          const E = rt(w);
          E && a(f, w, E);
        } else w === "" && s(f);
      }
    }), cn(d, l, {
      get: function() {
        return l.get.call(d);
      },
      set: function(w, E) {
        if (f._isFormatting) {
          E(w);
          return;
        }
        if (!w || w === "") {
          E(""), s(f);
          return;
        }
        const v = rt(w) || $t(w);
        if (v) {
          const b = Nt(v), T = d.getAttribute(t) || "", k = J(d), x = Ct(k), q = de(v, T, k, x);
          E(q), a(f, b, v, q);
        } else
          E(String(w)), s(f);
      }
    }), this._onPickerChange = function() {
      const w = C.value;
      if (w) {
        const E = rt(w);
        E && a(f, w, E);
      } else
        s(f);
    }, C.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const w = f.dom.value.trim();
      if (w === "") {
        f._lastISO !== "" && s(f);
        return;
      }
      if (f._lastISO) {
        const v = rt(f._lastISO);
        if (v) {
          const b = f.dom.getAttribute(t) || "", T = J(f.dom), k = Ct(T);
          if (w === de(v, b, T, k)) return;
        }
      }
      const E = $t(w);
      if (E) {
        const v = Nt(E);
        a(f, v, E);
      } else if (f._lastISO) {
        const v = rt(f._lastISO);
        v && f._displayFormatted(v);
      } else
        f.dom.value = "";
    }, d.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      f._openPicker();
    }, L.addEventListener("click", this._onBtnClick);
    const y = d.form;
    if (y && (this._form = y, this._onFormReset = function() {
      setTimeout(function() {
        const w = f.dom.value;
        if (w) {
          const E = rt(w) || $t(w);
          if (E) {
            const v = Nt(E);
            a(f, v, E);
            return;
          }
        }
        s(f);
      }, 0);
    }, y.addEventListener("reset", this._onFormReset)), _ && _ !== "") {
      const w = rt(_);
      w && a(f, _, w);
    }
    return this;
  }
  m.prototype._initTextElement = function() {
    const d = this.dom;
    let f = d.getAttribute("data-ashlar-value");
    const _ = d.getAttribute("data-ashlar-date"), u = d.getAttribute("datetime");
    let g = null;
    u !== null && u !== "" ? g = u : _ !== null && _ !== "" && _ !== "true" && !en.test(_) && (g = _);
    const A = this._autoValue && f !== null && f === this._mirrorValue;
    A && (g !== null || d.textContent !== this._formattedText) && (f = null);
    let S = null;
    d.tagName === "TIME" && u !== null && u !== "" ? S = u : f !== null && f !== "" ? S = f : g !== null ? S = g : S = d.textContent.trim();
    const C = rt(S) || $t(S);
    if (C && !isNaN(C.getTime())) {
      const L = Nt(C);
      this._rawValue = L, d.tagName !== "TIME" && (!d.hasAttribute("data-ashlar-value") || A) && (this._autoValue = !0, this._mirrorValue = L, d.getAttribute("data-ashlar-value") !== L && d.setAttribute("data-ashlar-value", L)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, m.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const d = rt(this._rawValue);
      if (d) {
        let _ = this.dom.getAttribute("data-ashlar-date-format");
        if (!_) {
          const S = this.dom.getAttribute("data-ashlar-date");
          S && en.test(S) && (_ = S);
        }
        const u = J(this.dom), g = Ct(u), A = de(d, _ || "medium", u, g);
        this._formattedText = A, this.dom.textContent !== A && (this.dom.textContent = A);
      }
    }
  }, m.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, m.prototype._setHiddenRaw = function(d) {
    l.set.call(this._hidden, d);
  }, m.prototype._displayFormatted = function(d) {
    const f = this.dom.getAttribute(t) || "", _ = J(this.dom), u = Ct(_);
    this._isFormatting = !0, this.dom.value = de(d, f, _, u), this._isFormatting = !1;
  }, Object.defineProperty(m.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : l.get.call(this._hidden);
    },
    set: function(d) {
      if (this.isTextElement) {
        if (!d || d === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const _ = rt(d) || $t(d);
        if (!_) return;
        const u = Nt(_);
        this._rawValue = u, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", u) : this.dom.setAttribute("data-ashlar-value", u), this._formatTextContent();
        return;
      }
      if (!d || d === "") {
        s(this);
        return;
      }
      const f = rt(d);
      f && a(this, d, f);
    }
  }), Object.defineProperty(m.prototype, "date", {
    get: function() {
      const d = this.value;
      return d ? rt(d) : null;
    },
    set: function(d) {
      if (!d || !(d instanceof Date) || isNaN(d.getTime())) {
        this.value = "";
        return;
      }
      this.value = Nt(d);
    }
  }), Object.defineProperty(m.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), m.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (o.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const d = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", d && (this.dom.value = d), delete this.dom[e];
  };
  function p(d) {
    const f = d[e];
    !f || !f.isTextElement || d.textContent !== f._formattedText && (f._autoValue && d.removeAttribute("data-ashlar-value"), f._initTextElement());
  }
  z(t, e, m, "ashlar-date", {
    attributes: i,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: p
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: a, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: Tt, effect: a, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, i = X(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const s = history.pushState;
    history.pushState = function() {
      s.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    };
    const o = history.replaceState;
    history.replaceState = function() {
      o.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    }, history._ashlarNavPatched = !0;
  }
  function l(s) {
    return this.dom = s, Q(this, s, i), this.activeClass = s.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  l.prototype.update = function() {
    if (!this.activeClass || W(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const o = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, c = h(r), m = [];
    for (const p of o) {
      const d = p.getAttribute("href");
      if (!d || d === "#" || d.startsWith("#") || d.startsWith("javascript:") || d.startsWith("mailto:") || d.startsWith("tel:")) {
        p.classList.remove(this.activeClass), p.removeAttribute("aria-current");
        continue;
      }
      if (p.hostname && p.hostname !== window.location.hostname) {
        p.classList.remove(this.activeClass), p.removeAttribute("aria-current");
        continue;
      }
      const f = h(d), _ = f === c, u = !this.exact && f !== "/" && c.startsWith(f + "/");
      _ || u ? (p.classList.add(this.activeClass), p.setAttribute("aria-current", "page"), m.push(p)) : (p.classList.remove(this.activeClass), p.removeAttribute("aria-current"));
    }
    I(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: m });
  }, l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const s = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    s !== -1 && history._ashlarNavCallbacks.splice(s, 1), delete this.dom[e];
  };
  function h(s) {
    try {
      return new URL(s, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return s.replace(/\/$/, "") || "/";
    }
  }
  function a(s, o) {
    const r = s[e];
    if (r) {
      if (o === t) {
        if (!s.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const c = r.activeClass, m = s.getAttribute(t) || "active";
        if (c !== m) {
          const p = s.querySelectorAll("a");
          for (const d of p)
            c && d.classList.remove(c);
          r.activeClass = m;
        }
      }
      r.update();
    }
  }
  z(t, e, l, "ashlar-nav", {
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
  function e(a, s) {
    const o = a.getAttribute("data-ashlar-persist"), r = o !== null && o !== "" ? o : a.id;
    return r ? a.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + s : "ashlar:" + r + ":" + s : (console.warn('[ashlar-persist] Element requires id or data-ashlar-persist="key"', a), null);
  }
  let n = null;
  function i() {
    if (n !== null) return n;
    try {
      if (typeof localStorage > "u") return n = !1;
      const a = "__ashlar_persist_test__";
      return localStorage.setItem(a, a), localStorage.removeItem(a), n = !0;
    } catch {
      return n = !1;
    }
  }
  const l = /* @__PURE__ */ new Set();
  function h(a, s) {
    const o = window.Ashlar && window.Ashlar._attrRegistry, r = o && o.persist || [];
    let c = null;
    for (let f = 0; f < r.length; f++)
      if (r[f].selector === s) {
        c = r[f];
        break;
      }
    if (!c) return;
    const m = c.persist;
    if (l.has(m.attr) || (l.add(m.attr), jt([m.attr], function(f, _) {
      if (!f.hasAttribute("data-ashlar-persist") || m.hashActive && m.hashActive(f)) return;
      const u = e(f, _);
      if (!u || !i()) return;
      const g = f.getAttribute(_);
      try {
        g === null ? localStorage.removeItem(u) : localStorage.setItem(u, g);
      } catch {
      }
    })), m.hashActive && m.hashActive(a)) return;
    const p = e(a, m.attr);
    if (!p || !i()) return;
    const d = localStorage.getItem(p);
    d !== null && a.setAttribute(m.attr, d);
  }
  fa(h);
})();
function Bn(t, e, n, i) {
  const l = (t || "").toLowerCase().trim();
  if (l) return l;
  if ((e || "").toUpperCase() !== "A") return "";
  const h = n || "";
  if (!h.startsWith("#")) return "";
  const a = h.slice(1);
  if (!a) return "";
  const s = a.split("&"), o = (i || "").toLowerCase().trim();
  if (o)
    for (const m of s) {
      const p = m.indexOf(":");
      if (p > 0 && m.slice(0, p).toLowerCase().trim() === o)
        return m.slice(p + 1).toLowerCase().trim();
    }
  const r = s[s.length - 1] || "", c = r.indexOf(":");
  return (c > 0 ? r.slice(c + 1) : r).toLowerCase().trim();
}
function Hn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (h) => (h.tagName || "").toUpperCase() === "A" && (h.href || "").startsWith("#")
  ), i = n.length > 0 && n.length === t.length, l = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : i && !l ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: i && !!l,
    warning: null
  };
}
function Un(t, e, n) {
  const i = (t || "").toLowerCase().trim();
  return i && Array.isArray(e) && e.includes(i) ? i : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ashlar-tabs", e = "ashlarTabs";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(o) {
    const r = o.getAttribute("data-ashlar-tabs-active");
    o[e] && o[e]._applyActive(r);
  }
  function i(o, r) {
    return (o.getAttribute(r) || o.id || "").toLowerCase().trim();
  }
  const l = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: Tt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: i, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, h = X(l);
  function a(o) {
    return this.dom = o, Q(this, o, h), this.activeKey = null, s.call(this), this;
  }
  function s() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const o = this.tabs.map((m) => ({
      tagName: m.tagName,
      href: m.getAttribute("href")
    })), r = Hn(o, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? console.warn('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && console.warn("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const m of this.tabs) {
      const p = Bn(m.getAttribute("data-ashlar-tab"), m.tagName, m.getAttribute("href"), this.nsKey);
      p ? this.mapTabs[p] = m : console.warn('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', m);
    }
    for (const m of this.panels) {
      const p = (m.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      p && (this.mapPanels[p] = m);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const c = this;
    this._clickHandlers = [];
    for (const m of this.tabs) {
      if (m[e + "Trigger"]) continue;
      const p = function(d) {
        const f = m.tagName === "A";
        if (!f && (d.ctrlKey || d.metaKey || d.button === 1)) return;
        const _ = Bn(m.getAttribute("data-ashlar-tab"), m.tagName, m.getAttribute("href"), c.nsKey);
        _ && (f && !gn(d) || (c.hashEnabled ? ot(c.nsKey) === _ ? c.dom.setAttribute("data-ashlar-tabs-active", _) : ht(c.nsKey, _) : c.dom.setAttribute("data-ashlar-tabs-active", _)));
      };
      m.addEventListener("click", p), m[e + "Trigger"] = p, c._clickHandlers.push({ el: m, handler: p });
    }
    if (this._onRequestSelect = function(m) {
      const p = m.detail && (m.detail.key || m.detail.tab);
      p && c.select(p);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!c.hashEnabled) return;
      const m = ot(c.nsKey);
      c.dom.setAttribute("data-ashlar-tabs-active", m !== null ? m : c.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const m = Un(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", m);
    }
  }
  a.prototype.select = function(o) {
    const r = (o + "").toLowerCase().trim();
    r && (this.hashEnabled ? ot(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : ht(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, a.prototype._applyActive = function(o) {
    var c;
    if (o = Un(o, Object.keys(this.mapPanels), this.defaultKey), o === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && W(this.dom, "ashlar-tabs:before-change", {
      key: o,
      previousKey: r,
      tab: this.mapTabs[o],
      panel: this.mapPanels[o],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && ot(this.nsKey) !== r && ht(this.nsKey, r));
      return;
    }
    this.activeKey = o;
    for (const m in this.mapTabs) {
      const p = this.mapTabs[m];
      m === o ? (p.hasAttribute("data-ashlar-active") || p.setAttribute("data-ashlar-active", ""), p.getAttribute("aria-selected") !== "true" && p.setAttribute("aria-selected", "true")) : (p.hasAttribute("data-ashlar-active") && p.removeAttribute("data-ashlar-active"), p.getAttribute("aria-selected") !== "false" && p.setAttribute("aria-selected", "false"));
    }
    for (const m in this.mapPanels) {
      const p = this.mapPanels[m], d = m === o;
      p.hidden !== !d && (p.hidden = !d), p.classList.contains("hidden") !== !d && p.classList.toggle("hidden", !d);
      const f = d ? "false" : "true";
      p.getAttribute("aria-hidden") !== f && p.setAttribute("aria-hidden", f);
    }
    if (this.autoFocus) {
      const m = (c = this.mapPanels[o]) == null ? void 0 : c.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      m && setTimeout(() => m.focus({ preventScroll: !0 }), 0);
    }
    I(this.dom, "ashlar-tabs:change", {
      key: o,
      previousKey: r,
      tab: this.mapTabs[o],
      panel: this.mapPanels[o],
      target: this.dom
    });
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ashlar-tabs:request-select", this._onRequestSelect);
      for (const { el: o, handler: r } of this._clickHandlers)
        o.removeEventListener("click", r), delete o[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, z(t, e, a, "ashlar-tabs", {
    attributes: l,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(o) {
        const r = Array.from(o.querySelectorAll("[data-ashlar-tab]")).map(function(m) {
          return { tagName: m.tagName, href: m.getAttribute("href") };
        }), c = (o.getAttribute("data-ashlar-tabs-key") || o.id || "").toLowerCase().trim();
        return Hn(r, c).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", i = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-toggle": { effect: p, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, h = /* @__PURE__ */ new Set();
  let a = null;
  function s(d, f) {
    return f === "open" ? "open" : f === "close" || d === "open" ? "close" : "open";
  }
  function o() {
    a || (a = function(d) {
      if (It(d)) return;
      const f = d.target.closest("[" + n + "]");
      if (!f || sn(f)) return;
      const _ = f.getAttribute(n);
      if (!_) return;
      const u = document.getElementById(_);
      if (!u || !u[e]) return;
      d.preventDefault();
      const g = f.getAttribute(i) || "toggle", A = u.getAttribute(t);
      u.setAttribute(t, s(A, g));
    }, document.addEventListener("click", a));
  }
  function r() {
    h.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function c(d, f) {
    if (!d || !d.id) return;
    const _ = document.querySelectorAll(
      "[" + n + '="' + d.id + '"]'
    );
    for (let u = 0; u < _.length; u++)
      _[u].setAttribute("aria-expanded", f ? "true" : "false");
  }
  function m(d) {
    this.dom = d;
    const f = this;
    return this._onRequestOpen = function() {
      f.open();
    }, this._onRequestClose = function() {
      f.close();
    }, this._onRequestToggle = function() {
      f.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = d.getAttribute(t) === "open", this.isOpen && d.classList.add("open"), c(d, this.isOpen), h.add(this), o(), this;
  }
  m.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, m.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, m.prototype.toggle = function() {
    const d = this.dom.getAttribute(t);
    this.dom.setAttribute(t, s(d, "toggle"));
  }, m.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), h.delete(this), delete this.dom[e], r());
  };
  function p(d) {
    const f = d[e];
    if (!f) return;
    const u = d.getAttribute(t) === "open";
    if (u !== f.isOpen)
      if (u) {
        if (W(d, "ashlar-toggle:before-open", { target: d }).defaultPrevented) {
          d.setAttribute(t, "close");
          return;
        }
        f.isOpen = !0, d.classList.add("open"), c(d, !0), I(d, "ashlar-toggle:open", { target: d });
      } else {
        if (W(d, "ashlar-toggle:before-close", { target: d }).defaultPrevented) {
          d.setAttribute(t, "open");
          return;
        }
        f.isOpen = !1, d.classList.remove("open"), c(d, !1), I(d, "ashlar-toggle:close", { target: d });
      }
  }
  z(t, e, m, "ashlar-toggle", {
    attributes: l,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-accordion", e = "ashlarAccordion";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function i(l) {
    return this.dom = l, this._onToggleOpen = function(h) {
      if (!h.detail || !h.detail.target || h.detail.target.closest("[data-ashlar-accordion]") !== l) return;
      const a = l.querySelectorAll("[data-ashlar-toggle]");
      for (const s of a)
        s !== h.detail.target && s.closest("[data-ashlar-accordion]") === l && s.getAttribute("data-ashlar-toggle") === "open" && s.setAttribute("data-ashlar-toggle", "close");
      I(l, "ashlar-accordion:change", { target: h.detail.target });
    }, l.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  i.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, z(t, e, i, "ashlar-accordion", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-dropdown", e = "ashlarDropdown", n = "bottom-end";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ashlar-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: n, description: "Preferred positioning anchor" },
    "data-ashlar-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" }
  }, l = X(i);
  function h(a) {
    this.dom = a, Q(this, a, l), this.toggleEl = a.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = a.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const s = this;
    return this._onRequestOpen = function() {
      s.toggleEl && s.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      s.toggleEl && s.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (s.toggleEl) {
        const o = s.toggleEl.getAttribute("data-ashlar-toggle");
        s.toggleEl.setAttribute("data-ashlar-toggle", o === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(o) {
      const r = s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (o.key === "Escape") {
        r && (o.preventDefault(), o.stopPropagation(), s.toggleEl.setAttribute("data-ashlar-toggle", "close"), s.triggerBtn && s.triggerBtn.focus());
        return;
      }
      if (o.key === "Tab") {
        r && (s.triggerBtn && s.triggerBtn.focus(), s.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const c = s._getMenuItems();
      if (c.length === 0) return;
      if (!r && (o.key === "ArrowDown" || o.key === "ArrowUp")) {
        o.preventDefault(), s.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const p = s._getMenuItems();
          p.length > 0 && s._focusItem(p, o.key === "ArrowDown" ? 0 : p.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const m = c.indexOf(document.activeElement);
      if (o.key === "ArrowDown") {
        o.preventDefault();
        const p = m < c.length - 1 ? m + 1 : 0;
        s._focusItem(c, p);
      } else if (o.key === "ArrowUp") {
        o.preventDefault();
        const p = m > 0 ? m - 1 : c.length - 1;
        s._focusItem(c, p);
      } else o.key === "Home" ? (o.preventDefault(), s._focusItem(c, 0)) : o.key === "End" && (o.preventDefault(), s._focusItem(c, c.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(o) {
      !o.detail || o.detail.target !== s.toggleEl || (s.triggerBtn && s.triggerBtn.setAttribute("aria-expanded", "true"), typeof s.toggleEl.showPopover == "function" && s.toggleEl.showPopover(), s._initMenuAria(), s._reposition(), s._addOutsideClickListener(), s._addScrollRepositionListener(), s._addResizeCloseListener(), I(a, "ashlar-dropdown:open", { target: o.detail.target }));
    }, this._onToggleClose = function(o) {
      !o.detail || o.detail.target !== s.toggleEl || (s.triggerBtn && s.triggerBtn.setAttribute("aria-expanded", "false"), s._removeOutsideClickListener(), s._removeScrollRepositionListener(), s._removeResizeCloseListener(), s.toggleEl.style.top = "", s.toggleEl.style.left = "", s.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof s.toggleEl.hidePopover == "function" && s.toggleEl.matches(":popover-open") && s.toggleEl.hidePopover(), I(a, "ashlar-dropdown:close", { target: o.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose)), this;
  }
  h.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const a = this.toggleEl.querySelectorAll("li");
    for (const o of a)
      o.setAttribute("role", "none");
    const s = this._getMenuItems();
    for (let o = 0; o < s.length; o++)
      s[o].setAttribute("role", "menuitem"), s[o].setAttribute("tabindex", o === 0 ? "0" : "-1");
  }, h.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, h.prototype._focusItem = function(a, s) {
    for (let o = 0; o < a.length; o++)
      a[o].setAttribute("tabindex", o === s ? "0" : "-1");
    a[s] && a[s].focus();
  }, h.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const a = this.triggerBtn.getBoundingClientRect(), s = Xe(this.toggleEl), o = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, c = Se(a, s, r, o), m = c.top + "px", p = c.left + "px";
    this.toggleEl.style.top !== m && (this.toggleEl.style.top = m), this.toggleEl.style.left !== p && (this.toggleEl.style.left = p), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== c.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", c.placement);
  }, h.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const a = this;
    this._boundDocClick = function(s) {
      a.dom.contains(s.target) || a.toggleEl && a.toggleEl.contains(s.target) || a.toggleEl && a.toggleEl.getAttribute("data-ashlar-toggle") === "open" && a.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, a._docClickTimeout = setTimeout(function() {
      a._docClickTimeout = null, document.addEventListener("click", a._boundDocClick);
    }, 0);
  }, h.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, h.prototype._addScrollRepositionListener = function() {
    const a = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      a._scrollRepositionRaf || (a._scrollRepositionRaf = requestAnimationFrame(function() {
        a._scrollRepositionRaf = null, a._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, h.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, h.prototype._addResizeCloseListener = function() {
    const a = this;
    this._boundResizeClose = function() {
      a.toggleEl && a.toggleEl.getAttribute("data-ashlar-toggle") === "open" && a.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, h.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, h.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, z(t, e, h, "ashlar-dropdown", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", i = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: m, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, h = [];
  let a = null;
  function s() {
    a || (a = function(p) {
      if (p.key !== "Escape" || h.length === 0) return;
      h[h.length - 1].close();
    }, document.addEventListener("keydown", a));
  }
  function o() {
    h.length > 0 || a && (document.removeEventListener("keydown", a), a = null);
  }
  function r(p) {
    this.dom = p, this.isOpen = p.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const d = this;
    return this._onRequestOpen = function(f) {
      const _ = f.detail && f.detail.trigger ? f.detail.trigger : null;
      d.open(_);
    }, this._onRequestClose = function() {
      d.close();
    }, this._onRequestToggle = function(f) {
      const _ = f.detail && f.detail.trigger ? f.detail.trigger : null;
      d.toggle(_);
    }, this._onNativeToggle = function(f) {
      f.newState === "closed" && d.isOpen && (d._applyClose(), d.dom.setAttribute(t, "closed"));
    }, p.addEventListener("ashlar-popover:request-open", this._onRequestOpen), p.addEventListener("ashlar-popover:request-close", this._onRequestClose), p.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), p.addEventListener("toggle", this._onNativeToggle), p.hasAttribute("tabindex") || p.setAttribute("tabindex", "-1"), p.hasAttribute("role") || p.setAttribute("role", "dialog"), p.hasAttribute("popover") || p.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  r.prototype.open = function(p) {
    this.isOpen || (this.trigger = p || null, this.dom.setAttribute(t, "open"));
  }, r.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, r.prototype.toggle = function(p) {
    this.isOpen ? this.close() : this.open(p);
  }, r.prototype._applyOpen = function(p) {
    this.isOpen = !0, p && (this.trigger = p), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const d = Xe(this.dom);
    if (this.trigger) {
      const g = this.trigger.getBoundingClientRect(), A = this.dom.getAttribute(i) || "bottom", S = Se(g, d, A, 8);
      this.dom.style.top = S.top + "px", this.dom.style.left = S.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", S.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const f = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), _ = Array.prototype.find.call(f, Yt);
    _ ? _.focus() : this.dom.focus();
    const u = this;
    this._boundDocClick = function(g) {
      u.dom.contains(g.target) || u.trigger && u.trigger.contains(g.target) || u.close();
    }, u._docClickTimeout = setTimeout(function() {
      u._docClickTimeout = null, document.addEventListener("click", u._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!u.trigger || !document.contains(u.dom)) return;
      const g = u.trigger.getBoundingClientRect(), A = Xe(u.dom), S = u.dom.getAttribute(i) || "bottom", C = Se(g, A, S, 8), L = C.top + "px", y = C.left + "px";
      u.dom.style.top !== L && (u.dom.style.top = L), u.dom.style.left !== y && (u.dom.style.left = y), u.dom.getAttribute("data-ashlar-popover-placement") !== C.placement && u.dom.setAttribute("data-ashlar-popover-placement", C.placement);
    }, this._boundReposition = function() {
      u._repositionRaf || (u._repositionRaf = requestAnimationFrame(function() {
        u._repositionRaf = null, u._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), h.push(this), s(), I(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, r.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const p = h.indexOf(this);
    p !== -1 && h.splice(p, 1), o(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, I(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function c(p) {
    this.dom = p;
    const d = p.getAttribute(n);
    return p.setAttribute("aria-haspopup", "dialog"), p.setAttribute("aria-expanded", "false"), p.setAttribute("aria-controls", d), this._onClick = function(f) {
      if (f.ctrlKey || f.metaKey || f.button === 1) return;
      f.preventDefault();
      const _ = document.getElementById(d);
      if (!_) return;
      _[e] && (_[e].trigger = p);
      const u = _.getAttribute(t);
      _.setAttribute(t, u === "open" ? "closed" : "open");
    }, p.addEventListener("click", this._onClick), this;
  }
  c.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function m(p) {
    const d = p[e];
    if (!d) return;
    const _ = p.getAttribute(t) === "open";
    if (_ !== d.isOpen)
      if (_) {
        if (W(p, "ashlar-popover:before-open", {
          popoverId: p.id,
          target: p,
          trigger: d.trigger
        }).defaultPrevented) {
          p.setAttribute(t, "closed");
          return;
        }
        d._applyOpen(d.trigger);
      } else {
        if (W(p, "ashlar-popover:before-close", {
          popoverId: p.id,
          target: p,
          trigger: d.trigger
        }).defaultPrevented) {
          p.setAttribute(t, "open");
          return;
        }
        d._applyClose();
      }
  }
  z(t, e, r, "ashlar-popover", {
    attributes: l
  }), z(n, e + "Trigger", c, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", i = "ashlarTooltipEnhance", l = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[i] !== void 0) return;
  const h = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let a = 0, s = null, o = null, r = null, c = null, m = null, p = null;
  function d() {
    return s && s.parentNode || (s = document.getElementById(l), s || (s = document.createElement("div"), s.id = l, document.body.appendChild(s)), s.hasAttribute("popover") || s.setAttribute("popover", "manual")), s;
  }
  function f() {
    p || (p = function(S) {
      S.key === "Escape" && g();
    }, document.addEventListener("keydown", p));
  }
  function _() {
    p && (document.removeEventListener("keydown", p), p = null);
  }
  function u(S) {
    if (r === S) return;
    g();
    const C = S.getAttribute(e) || S.getAttribute("title");
    if (!C) return;
    d(), typeof s.showPopover == "function" && s.showPopover(), S.hasAttribute("title") && (c = S.getAttribute("title"), S.removeAttribute("title"));
    const L = S.getAttribute("aria-describedby");
    L ? m = L : m = null;
    const y = document.createElement("div");
    y.className = "ashlar-tooltip", y.textContent = C, S[i + "Uid"] || (a += 1, S[i + "Uid"] = "ashlar-tooltip-" + a), y.id = S[i + "Uid"], s.appendChild(y);
    const w = y.offsetWidth, E = y.offsetHeight, v = S.getBoundingClientRect(), b = S.getAttribute(n) || "top", T = Se(v, { width: w, height: E }, b, 6);
    y.style.top = T.top + "px", y.style.left = T.left + "px", y.setAttribute("data-ashlar-tooltip-placement", T.placement), m ? S.setAttribute("aria-describedby", m + " " + y.id) : S.setAttribute("aria-describedby", y.id), o = y, r = S, f();
  }
  function g() {
    if (!o) {
      _();
      return;
    }
    r && (m !== null ? r.setAttribute("aria-describedby", m) : r.removeAttribute("aria-describedby"), m = null, c !== null && r.setAttribute("title", c)), c = null, o.parentNode && o.parentNode.removeChild(o), o = null, r = null, s && typeof s.hidePopover == "function" && s.matches(":popover-open") && s.hidePopover(), _();
  }
  function A(S) {
    return this.dom = S, S.hasAttribute("data-ashlar-tooltip-enhanced") || (S.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      u(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && g();
    }, this._onFocus = function() {
      u(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && g();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  A.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && g(), this._addedEnhancedAttr && S.removeAttribute("data-ashlar-tooltip-enhanced"), delete S[i], delete S[i + "Uid"];
  }, z(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    i,
    A,
    "ashlar-tooltip",
    {
      attributes: h
    }
  );
})();
(function() {
  const t = "data-ashlar-toast", e = "ashlarToast", n = "ashlar-toast-item";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Kt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Kt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, l = X(i);
  function h(u) {
    if (!(!u || !(u instanceof HTMLElement)) && (u.hasAttribute("popover") || u.setAttribute("popover", "manual"), typeof u.showPopover == "function")) {
      if (u.matches(":popover-open"))
        try {
          u.hidePopover();
        } catch {
        }
      try {
        u.showPopover();
      } catch {
      }
    }
  }
  function a(u) {
    if (!u || !(u instanceof HTMLElement)) return;
    if (u.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof u.hidePopover == "function" && u.matches(":popover-open"))
      try {
        u.hidePopover();
      } catch {
      }
  }
  function s(u) {
    this.dom = u, Q(this, u, l);
    const g = Array.from(u.querySelectorAll("[data-ashlar-toast-item]"));
    for (; g.length > this.max; ) u.removeChild(g.shift());
    for (const A of g) d(A, this);
    return g.length > 0 && h(u), this;
  }
  s.prototype.enqueue = function(u) {
    if (!u) return;
    const g = o(u, this.dom);
    if (!g) return;
    const A = Number.isFinite(u.timeout) ? u.timeout : this.timeoutDefault;
    c(this, g), A > 0 && (g._timer = setTimeout(() => m(g), A));
  }, s.prototype.clear = function() {
    for (const u of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      m(u);
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const u of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        m(u);
      a(this.dom), delete this.dom[e];
    }
  };
  function o(u, g) {
    const A = ((u.type || "") + "").trim().toLowerCase(), S = et(g, n, "ashlar-toast");
    if (!S)
      return console.warn('[ashlar-toast] Template "' + n + '" not found'), null;
    at(S, {
      type: A,
      title: u.title,
      message: typeof u.message == "string" ? u.message : void 0
    });
    const C = S.firstElementChild;
    if (!C) return null;
    C.hasAttribute("data-ashlar-toast-item") || C.setAttribute("data-ashlar-toast-item", ""), C.classList.add("ashlar-enter");
    const L = C.querySelector('[data-ashlar-field="message"]');
    L && r(L, u);
    const y = C.querySelector("[data-ashlar-toast-close]");
    return y && y.addEventListener("click", function() {
      m(C);
    }), C;
  }
  function r(u, g) {
    if (Array.isArray(g.message)) {
      const A = document.createElement("ul");
      for (const S of g.message) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      u.appendChild(A);
    }
    if (g.data && g.data.errors) {
      const A = document.createElement("ul");
      for (const S of Object.values(g.data.errors).flat()) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      u.appendChild(A);
    }
  }
  function c(u, g) {
    const A = Array.from(u.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; A.length >= u.max && A.length > 0; ) u.dom.removeChild(A.shift());
    u.dom.appendChild(g), h(u.dom), requestAnimationFrame(() => g.classList.remove("ashlar-enter"));
  }
  function m(u) {
    if (!u || !u.parentNode) return;
    const g = u.parentNode;
    clearTimeout(u._timer), u.classList.remove("ashlar-enter"), u.classList.add("ashlar-out"), setTimeout(() => {
      u.parentNode && (u.parentNode.removeChild(u), a(g));
    }, 200);
  }
  function p(u) {
    let g = u && u.container;
    return typeof g == "string" && (g = document.querySelector(g)), g instanceof HTMLElement || (g = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), g || null;
  }
  function d(u, g) {
    if (u._ashlarToastHydrated) return;
    u._ashlarToastHydrated = !0;
    const A = u.querySelector("[data-ashlar-toast-close]");
    A && A.addEventListener("click", function() {
      m(u);
    });
    const S = +(u.getAttribute("data-ashlar-toast-timeout") ?? g.timeoutDefault);
    S > 0 && (u._timer = setTimeout(function() {
      m(u);
    }, S));
  }
  function f(u) {
    const g = u.detail || {}, A = p(g);
    if (!A) {
      console.warn("[ashlar-toast] No toast container found");
      return;
    }
    (A[e] || (A[e] = new s(A))).enqueue(g);
  }
  function _(u) {
    const g = u && u.detail || {};
    if (g.container) {
      const A = p(g);
      A && (A[e] || (A[e] = new s(A))).clear();
    } else {
      const A = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(A))
        (S[e] || (S[e] = new s(S))).clear();
    }
  }
  pt(function() {
    window.addEventListener("ashlar-toast:enqueue", f), window.addEventListener("ashlar-toast:clear", _), window.addEventListener("ashlar-modal:open", function() {
      const u = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const g of Array.from(u))
        g.querySelectorAll("[data-ashlar-toast-item]").length > 0 && h(g);
    });
  }, "ashlar-toast"), z(t, e, s, "ashlar-toast", {
    attributes: i
  });
})();
function Ja(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function Qr(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function Ya(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = Qr(t.name), i = String(t.type || "").toLowerCase();
  return e.some((l) => {
    if (l.includes("/")) {
      if (l.endsWith("/*")) {
        const h = l.slice(0, -1);
        return i.startsWith(h);
      }
      return i === l;
    }
    return n === l;
  });
}
function Za(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const i = 1024, l = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], h = Math.floor(Math.log(t) / Math.log(i)), a = Math.min(h, l.length - 1), s = t / Math.pow(i, a);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(s) + " " + l[a];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", i = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-upload": { prop: "uploadUrl", read: G, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: G, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Kt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Kt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ashlar-upload-file-field": { prop: "fileFieldName", read: G, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ashlar-upload-ids-field": { prop: "idsFieldName", read: G, type: "string", fallback: i, description: "Form field name for submitting uploaded file IDs" },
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
  }, h = X(l);
  function a(r, c, m) {
    return Za(r, c, m);
  }
  function s() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function o(r) {
    this.dom = r, Q(this, r, h), this.dict = hn(r, "data-ashlar-upload-dict"), this.locale = J(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || console.warn('[ashlar-upload] Missing <input type="file"> in container:', r);
    const c = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = Ja(c), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  o.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const c = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let p = 0; p < c.length; p++) {
      const d = c[p], f = d.getAttribute("data-ashlar-upload-id"), _ = "file-" + ++r.fileIdCounter;
      d.setAttribute("data-ashlar-upload-local-id", _);
      const u = d.querySelector('[data-ashlar-field="name"]'), g = d.querySelector('[data-ashlar-field="sizeText"]'), A = d.getAttribute("data-ashlar-upload-size"), S = A ? parseInt(A, 10) : null;
      r.uploadedFiles.set(_, {
        serverId: f || null,
        name: u ? u.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : g ? g.textContent.trim() : ""
      });
    }
    const m = this.dom.querySelectorAll('input[type="hidden"]');
    for (let p = 0; p < m.length; p++) {
      const d = m[p];
      if (d.name === r.idsFieldName && d.value && !Array.from(r.uploadedFiles.values()).some(function(_) {
        return String(_.serverId) === String(d.value);
      })) {
        const _ = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(_, {
          serverId: d.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, o.prototype._syncHiddenInputs = function() {
    const r = this, c = this.dom.querySelectorAll('input[type="hidden"]');
    for (let m = 0; m < c.length; m++)
      c[m].name === r.idsFieldName && c[m].remove();
    for (const [, m] of this.uploadedFiles)
      if (m.serverId) {
        const p = document.createElement("input");
        p.type = "hidden", p.name = r.idsFieldName, p.value = m.serverId, r.dom.appendChild(p);
      }
  }, o.prototype._bindEvents = function() {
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
      const m = c.target.closest('[data-ashlar-upload-action="remove"]');
      if (!m || !r.list || !r.list.contains(m) || m.disabled) return;
      const p = m.closest("[data-ashlar-upload-item]");
      if (p) {
        const d = p.getAttribute("data-ashlar-upload-local-id");
        d && r.remove(d);
      }
    }, this._onRequestUpload = function(c) {
      c.detail && c.detail.files && r.upload(c.detail.files);
    }, this._onRequestRemove = function(c) {
      if (c.detail) {
        const m = c.detail.localId !== void 0 ? c.detail.localId : c.detail.serverId;
        m !== void 0 && r.remove(m);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, o.prototype.upload = function(r) {
    const c = this, m = Array.from(r);
    for (let p = 0; p < m.length; p++) {
      const d = m[p];
      if (c.maxFiles > 0 && c.uploadedFiles.size >= c.maxFiles) {
        I(c.dom, "ashlar-upload:invalid", {
          file: d,
          reason: "max-files"
        });
        continue;
      }
      if (!Ya(d, c.allowedExts)) {
        I(c.dom, "ashlar-upload:invalid", {
          file: d,
          reason: "accept"
        });
        continue;
      }
      if (c.maxSize > 0 && d.size > c.maxSize) {
        I(c.dom, "ashlar-upload:invalid", {
          file: d,
          reason: "max-size"
        });
        continue;
      }
      W(c.dom, "ashlar-upload:before-upload", { file: d }).defaultPrevented || c._uploadSingleFile(d);
    }
  }, o.prototype._uploadSingleFile = function(r) {
    const c = this, m = "file-" + ++c.fileIdCounter, p = Qr(r.name);
    let d = null;
    if (this.list) {
      const A = et(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (A && (d = A.firstElementChild, d)) {
        d.setAttribute("data-ashlar-upload-item", ""), d.setAttribute("data-ashlar-upload-local-id", m), d.setAttribute("data-ashlar-upload-ext", p), d.setAttribute("data-ashlar-upload-state", "uploading"), at(d, {
          name: r.name,
          sizeText: "0%",
          removeLabel: c.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = d.querySelector('[data-ashlar-upload-action="remove"]');
        S && (S.disabled = !0);
        const C = d.querySelector("[data-ashlar-progress]");
        C && C.setAttribute("data-ashlar-progress", "0"), c.list.appendChild(d);
      }
    }
    const f = new FormData();
    f.append(c.fileFieldName, r);
    const _ = this.dom.querySelectorAll("input, select, textarea");
    for (let A = 0; A < _.length; A++) {
      const S = _[A];
      !S.name || S.name === c.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || f.append(S.name, S.value);
    }
    const u = new XMLHttpRequest();
    c.uploadedFiles.set(m, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: u
    }), u.upload.addEventListener("progress", function(A) {
      if (A.lengthComputable) {
        const S = Math.round(A.loaded / A.total * 100);
        if (d) {
          const C = d.querySelector("[data-ashlar-progress]");
          C && C.setAttribute("data-ashlar-progress", String(S)), at(d, { sizeText: S + "%" });
        }
        I(c.dom, "ashlar-upload:progress", {
          localId: m,
          file: r,
          percent: S,
          loaded: A.loaded,
          total: A.total
        });
      }
    }), u.addEventListener("load", function() {
      const A = c.uploadedFiles.get(m);
      if (A && delete A.xhr, u.status >= 200 && u.status < 300) {
        let S;
        try {
          S = JSON.parse(u.responseText);
        } catch (L) {
          g(c.dict.error || "Error", u.status, L);
          return;
        }
        const C = S.id || S.serverId;
        if (d) {
          d.removeAttribute("data-ashlar-upload-state"), C && d.setAttribute("data-ashlar-upload-id", String(C)), at(d, {
            sizeText: a(S.size || r.size, c.locale, c.dict),
            uploading: !1
          });
          const L = d.querySelector('[data-ashlar-upload-action="remove"]');
          L && (L.disabled = !1);
        }
        A && (A.serverId = C, A.size = S.size || r.size, A.name = S.name || r.name), c._syncHiddenInputs(), I(c.dom, "ashlar-upload:uploaded", {
          localId: m,
          serverId: C,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(u.responseText).message || "";
        } catch {
        }
        g(S, u.status, null);
      }
    }), u.addEventListener("error", function() {
      const A = c.uploadedFiles.get(m);
      A && delete A.xhr, g("", 0, null);
    });
    function g(A, S, C) {
      if (d) {
        d.setAttribute("data-ashlar-upload-state", "error"), at(d, {
          sizeText: c.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const L = d.querySelector('[data-ashlar-upload-action="remove"]');
        L && (L.disabled = !1);
      }
      I(c.dom, "ashlar-upload:error", {
        file: r,
        message: A,
        status: S,
        error: C
      });
    }
    c.uploadUrl ? (u.open("POST", c.uploadUrl), u.setRequestHeader("X-CSRF-TOKEN", s()), u.setRequestHeader("X-Requested-With", "XMLHttpRequest"), u.setRequestHeader("Accept", "application/json"), u.send(f)) : console.warn("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, o.prototype.remove = function(r) {
    const c = this;
    let m = null, p = null;
    if (c.uploadedFiles.has(r))
      m = r, p = c.uploadedFiles.get(r);
    else
      for (const [u, g] of c.uploadedFiles)
        if (String(g.serverId) === String(r)) {
          m = u, p = g;
          break;
        }
    if (!m || !p || W(c.dom, "ashlar-upload:before-remove", {
      localId: m,
      serverId: p.serverId
    }).defaultPrevented) return;
    const f = c.list ? c.list.querySelector('[data-ashlar-upload-local-id="' + m + '"]') : null;
    if (p.xhr && typeof p.xhr.abort == "function" && p.xhr.abort(), !p.serverId) {
      f && f.remove(), c.uploadedFiles.delete(m), c._syncHiddenInputs(), I(c.dom, "ashlar-upload:removed", { localId: m, serverId: null });
      return;
    }
    let _ = null;
    if (c.deleteUrlPattern ? _ = c.deleteUrlPattern.replace("{id}", encodeURIComponent(p.serverId)) : c.uploadUrl && c.uploadUrl.includes("{id}") && (_ = c.uploadUrl.replace("{id}", encodeURIComponent(p.serverId))), !_) {
      f && f.remove(), c.uploadedFiles.delete(m), c._syncHiddenInputs(), I(c.dom, "ashlar-upload:removed", { localId: m, serverId: p.serverId });
      return;
    }
    f && (f.setAttribute("data-ashlar-upload-state", "deleting"), at(f, { deleting: !0 })), fetch(_, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": s(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(u) {
      u.ok ? (f && f.remove(), c.uploadedFiles.delete(m), c._syncHiddenInputs(), I(c.dom, "ashlar-upload:removed", {
        localId: m,
        serverId: p.serverId
      })) : (f && (f.removeAttribute("data-ashlar-upload-state"), at(f, { deleting: !1 })), I(c.dom, "ashlar-upload:error", {
        file: p,
        message: "",
        status: u.status
      }));
    }).catch(function(u) {
      f && (f.removeAttribute("data-ashlar-upload-state"), at(f, { deleting: !1 })), I(c.dom, "ashlar-upload:error", {
        file: p,
        message: "",
        status: 0,
        error: u
      });
    });
  }, o.prototype.clear = function() {
    const r = this;
    if (!W(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, m] of this.uploadedFiles)
        if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), m.serverId) {
          let p = null;
          r.deleteUrlPattern ? p = r.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (p = r.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), p && fetch(p, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": s(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      r.uploadedFiles.clear(), r.list && (r.list.innerHTML = ""), r._syncHiddenInputs(), I(r.dom, "ashlar-upload:cleared", {});
    }
  }, o.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return r.serverId;
    }).filter(Boolean);
  }, o.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return {
        serverId: r.serverId,
        name: r.name,
        size: r.size
      };
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, r] of this.uploadedFiles)
        r.xhr && typeof r.xhr.abort == "function" && r.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, z(t, e, o, "ashlar-upload", {
    attributes: l
  });
})();
function Xr(t, e) {
  if (t.length !== 1) return t;
  const n = t.charCodeAt(0);
  if (n >= 65 && n <= 90) {
    const i = ((n - 65 + e) % 26 + 26) % 26;
    return String.fromCharCode(65 + i);
  }
  if (n >= 97 && n <= 122) {
    const i = ((n - 97 + e) % 26 + 26) % 26;
    return String.fromCharCode(97 + i);
  }
  if (n >= 48 && n <= 57) {
    const i = ((n - 48 + e) % 10 + 10) % 10;
    return String.fromCharCode(48 + i);
  }
  return t;
}
function Jr(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let i = "";
    const l = n.length;
    for (let h = 0; h < l; h++)
      i += String.fromCharCode(n[h]);
    return btoa(i);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Yr(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), i = new Uint8Array(n.length);
      for (let l = 0; l < n.length; l++)
        i[l] = n.charCodeAt(l);
      return new TextDecoder().decode(i);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Zr(t, e) {
  const n = String(e || "ashlar-ashlar");
  let i;
  typeof TextEncoder < "u" ? i = new TextEncoder().encode(n) : typeof Buffer < "u" ? i = Buffer.from(n, "utf-8") : i = [108, 110];
  const l = i.length || 1, h = new Uint8Array(t.length);
  for (let a = 0; a < t.length; a++)
    h[a] = t[a] ^ i[a % l];
  return h;
}
function ta(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let i;
  if (typeof TextEncoder < "u")
    i = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    i = Buffer.from(n, "utf-8");
  else
    return "";
  const l = Zr(i, e);
  let h = "";
  for (let a = 0; a < l.length; a++)
    h += String.fromCharCode(l[a]);
  return typeof btoa < "u" ? btoa(h) : typeof Buffer < "u" ? Buffer.from(l).toString("base64") : "";
}
function ea(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  try {
    const n = String(t).trim();
    let i = "";
    if (typeof atob < "u")
      i = atob(n);
    else if (typeof Buffer < "u")
      i = Buffer.from(n, "base64").toString("binary");
    else
      return t;
    const l = new Uint8Array(i.length);
    for (let a = 0; a < i.length; a++)
      l[a] = i.charCodeAt(a);
    const h = Zr(l, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(h);
    if (typeof Buffer < "u")
      return Buffer.from(h).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function na(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", i = Number(t.shift) || 13, l = t.key || "ashlar-ashlar";
    return { codec: n, shift: i, key: l };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function ti(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = na(e);
  return n.codec === "base64" ? Jr(t) : n.codec === "xor" ? ta(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (i) => Xr(i, n.shift));
}
function Ne(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = na(e);
  return n.codec === "base64" ? Yr(t) : n.codec === "xor" ? ea(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (i) => Xr(i, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(a) {
    const s = a[e];
    s && s.deobfuscate();
  }
  const i = {
    "data-ashlar-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ashlar-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ashlar-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function l(a) {
    return a[e] ? a[e] : (a[e] = this, this.dom = a, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  l.prototype.deobfuscate = function() {
    const a = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && a && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((u) => !this.dom.contains(u.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const u = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(g) {
          return g.parentElement && g.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; u.nextNode(); )
        this._originalTextNodes.push({
          node: u.currentNode,
          raw: u.currentNode.nodeValue
        });
    }
    const o = this.dom.getAttribute(t), r = parseInt(o, 10), c = isNaN(r) ? 13 : r, m = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), p = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let d = "rot";
    m === "xor" || m === "base64" ? d = m : p && (d = "xor");
    const f = p || "ashlar-ashlar", _ = { codec: d, shift: c, key: f };
    if (this._originalTextNodes)
      for (let u = 0; u < this._originalTextNodes.length; u++) {
        const g = this._originalTextNodes[u];
        g.node && g.raw && g.raw.length > 0 && (g.node.nodeValue = Ne(g.raw, _));
      }
    if (a && this._originalHref) {
      const u = Ne(this._originalHref, _);
      this.dom.setAttribute("href", u);
    }
    I(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: d,
      shift: c,
      key: d === "xor" ? f : null
    });
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let a = 0; a < this._originalTextNodes.length; a++) {
          const s = this._originalTextNodes[a];
          s.node && s.raw && (s.node.nodeValue = s.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const h = z(t, e, l, "ashlar-obfuscator", {
    attributes: i
  });
  h.obfuscate = ti, h.deobfuscate = Ne, h.utf8ToBase64 = Jr, h.base64ToUtf8 = Yr, h.xorObfuscate = ta, h.xorDeobfuscate = ea;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function i(s) {
    return s.isContentEditable ? !1 : (s.protocol === "http:" || s.protocol === "https:") && s.hostname !== window.location.hostname;
  }
  function l(s) {
    return ((s.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function h(s) {
    return this.dom = s, this._added = null, this.sync(), this;
  }
  h.prototype.sync = function() {
    const s = i(this.dom);
    s && !this._added ? this._decorate() : !s && this._added && this._restore();
  }, h.prototype._decorate = function() {
    const s = this.dom;
    if (s.getAttribute("data-ashlar-external-link") === "processed") return;
    const o = ["noopener", "noreferrer"].filter((c) => !s.relList.contains(c)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = l(s), this._added = { target: s.getAttribute("target"), rel: o, hint: r }, s.target = "_blank", s.relList.add(...o), s.appendChild(r), s.setAttribute("data-ashlar-external-link", "processed"), I(s, "ashlar-external-links:processed", {
      link: s,
      href: s.href
    });
  }, h.prototype._restore = function() {
    const s = this.dom, o = this._added;
    o && (this._added = null, o.hint.remove(), o.target === null ? s.removeAttribute("target") : s.setAttribute("target", o.target), s.relList.remove(...o.rel), s.relList.length || s.removeAttribute("rel"), s.removeAttribute("data-ashlar-external-link"));
  }, h.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const a = z(t, e, h, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(s) {
      s[e].sync();
    }
  });
  a.process = function(s) {
    const o = s || document.body;
    a(o);
    for (const r of o.querySelectorAll(t)) r[e].sync();
  }, zt(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const s of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      s.textContent = l(s.parentElement);
  }), pt(function() {
    document.body.addEventListener("click", function(s) {
      const o = s.target.closest("a, area");
      o && o.getAttribute("data-ashlar-external-link") === "processed" && I(o, "ashlar-external-links:clicked", {
        link: o,
        href: o.href,
        text: o.textContent || o.title || ""
      });
    });
  }, "ashlar-external-links");
})();
(function() {
  const t = "data-ashlar-link", e = "ashlarLink";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let n = null;
  function i() {
    n = document.createElement("div"), n.className = "ashlar-link-status", document.body.appendChild(n);
  }
  function l(g) {
    n && (n.textContent = g, n.classList.add("ashlar-link-status--visible"));
  }
  function h() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function a(g, A) {
    if (A.target.closest("a, button, input, select, textarea")) return;
    const S = g.querySelector("a");
    if (!S) return;
    const C = S.getAttribute("href");
    if (!C) return;
    if (A.ctrlKey || A.metaKey || A.button === 1) {
      window.open(C, "_blank", "noopener,noreferrer");
      return;
    }
    W(g, "ashlar-link:navigate", { target: g, href: C, link: S }).defaultPrevented || S.click();
  }
  function s(g) {
    const A = g.querySelector("a");
    if (!A) return;
    const S = A.getAttribute("href");
    S && l(S);
  }
  function o() {
    h();
  }
  function r(g) {
    g[e + "Row"] || !g.querySelector("a") || (g[e + "Row"] = !0, g._ashlarLinkClick = function(S) {
      a(g, S);
    }, g._ashlarLinkEnter = function() {
      s(g);
    }, g.addEventListener("click", g._ashlarLinkClick), g.addEventListener("mouseenter", g._ashlarLinkEnter), g.addEventListener("mouseleave", o));
  }
  function c(g) {
    g[e + "Row"] && (g._ashlarLinkClick && g.removeEventListener("click", g._ashlarLinkClick), g._ashlarLinkEnter && g.removeEventListener("mouseenter", g._ashlarLinkEnter), g.removeEventListener("mouseleave", o), delete g._ashlarLinkClick, delete g._ashlarLinkEnter, delete g[e + "Row"]);
  }
  function m(g) {
    if (!g[e + "Init"]) return;
    const A = g.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && g.querySelector("tbody") || g;
      for (const C of S.querySelectorAll("tr"))
        c(C);
    } else
      c(g);
    delete g[e + "Init"];
  }
  function p(g) {
    if (g[e + "Init"]) return;
    g[e + "Init"] = !0;
    const A = g.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && g.querySelector("tbody") || g;
      for (const C of S.querySelectorAll("tr"))
        r(C);
    } else
      r(g);
  }
  function d(g) {
    g.hasAttribute && g.hasAttribute(t) && p(g);
    const A = g.querySelectorAll ? g.querySelectorAll("[" + t + "]") : [];
    for (const S of A)
      p(S);
  }
  function f() {
    pt(function() {
      ke({
        query: "[" + t + "]",
        onInit: function(g) {
          d(g);
        },
        onSubtreeChange: function(g, A) {
          for (let S = 0; S < A.addedNodes.length; S++) {
            const C = A.addedNodes[S];
            if (C.nodeType === 1) {
              if (C.tagName === "TR")
                r(C);
              else if (C.querySelectorAll) {
                const L = C.querySelectorAll("tr");
                for (let y = 0; y < L.length; y++)
                  r(L[y]);
              }
            }
          }
        }
      }), jt([t], function(g) {
        g.hasAttribute && g.hasAttribute(t) ? d(g) : m(g);
      });
    }, "ashlar-link");
  }
  function _(g) {
    d(g);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: _, destroy: m });
  function u() {
    i(), f(), _(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", u) : u();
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
  function i(l) {
    if (l[e]) return l[e];
    if (!(!l || l.tagName !== "A" && l.tagName !== "BUTTON"))
      return l[e] = this, this.dom = l, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  i.prototype._handleClick = function(l) {
    if (this.dom.tagName === "A" && (l.ctrlKey || l.metaKey || l.shiftKey || l.altKey || l.button !== 0))
      return;
    let h = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (h || (h = (this.dom.getAttribute("href") || "").trim()), !h || h === "#")
      return;
    !h.startsWith("#") && !h.startsWith(".") && !h.startsWith("[") && (h = "#" + h);
    let a = null;
    try {
      a = document.querySelector(h);
    } catch {
      const f = h.replace(/^#/, "");
      a = document.getElementById(f);
    }
    if (!a) return;
    l.preventDefault();
    const s = this.dom.getAttribute("data-ashlar-scroll-set");
    if (s) {
      const d = s.indexOf(":");
      if (d !== -1) {
        const f = s.slice(0, d).trim(), _ = s.slice(d + 1).trim();
        try {
          const u = document.querySelector(f);
          u && (u.value = _, u.dispatchEvent(new Event("input", { bubbles: !0 })), u.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (W(this.dom, "ashlar-scroll:before-scroll", {
      target: a,
      link: this.dom,
      href: h
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", c = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (a.scrollIntoView({ behavior: r, block: c }), Tt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", h);
      } catch {
      }
    const p = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (p !== "false" && p !== "0") {
      const d = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), f = isNaN(d) ? 450 : d;
      window.setTimeout(function() {
        let _ = null;
        if (p && p !== "true" && p !== "1")
          try {
            _ = document.querySelector(p);
          } catch {
          }
        _ || (_ = a.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !_ && a.getAttribute("tabindex") !== null && (_ = a), _ && typeof _.focus == "function" && _.focus({ preventScroll: !0 });
      }, f);
    }
    I(this.dom, "ashlar-scroll:scrolled", {
      target: a,
      link: this.dom,
      href: h
    });
  }, i.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, z(t, e, i, "ashlar-scroll", {
    attributes: n
  });
})();
function ei(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function ni(t) {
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
  const i = {
    "data-ashlar-scrollspy": { effect: s, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, l = "0px 0px -60% 0px";
  function h(o) {
    this.dom = o, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = o.getAttribute(t) || "";
    const r = o.querySelectorAll('a[href^="#"]');
    for (let m = 0; m < r.length; m++) {
      const p = ni(r[m].getAttribute("href")), d = p ? document.getElementById(p) : null;
      d && (this._links.has(p) || (this._links.set(p, []), this._sections.push(d), this._geometry.set(p, { inZone: !1, fullyVisible: !1 })), this._links.get(p).push(r[m]));
    }
    if (this._sections.sort(function(m, p) {
      return m.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), a(this, this._committed, !0), !this._sections.length) return this;
    const c = this;
    this._zone = new IntersectionObserver(function(m) {
      for (let p = 0; p < m.length; p++)
        c._geometry.get(m[p].target.id).inZone = m[p].isIntersecting;
      c._update();
    }, { rootMargin: l, threshold: 0 }), this._end = new IntersectionObserver(function(m) {
      for (let p = 0; p < m.length; p++)
        c._geometry.get(m[p].target.id).fullyVisible = m[p].intersectionRatio >= 0.98;
      c._update();
    }, { threshold: [0.98, 1] });
    for (let m = 0; m < this._sections.length; m++) this._zone.observe(this._sections[m]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  h.prototype._update = function() {
    const o = this, r = ei(this._sections.map(function(c) {
      const m = o._geometry.get(c.id);
      return { id: c.id, inZone: m.inZone, fullyVisible: m.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, h.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), a(this, this._committed, !1), delete this.dom[e]);
  };
  function a(o, r, c) {
    const m = r ? o._links.get(r) : null;
    if (m)
      for (let p = 0; p < m.length; p++)
        c ? m[p].setAttribute("aria-current", n) : m[p].removeAttribute("aria-current");
  }
  function s(o) {
    const r = o[e];
    if (!r) return;
    const c = r._committed, m = o.getAttribute(t) || "";
    if (m === c) return;
    if (W(o, "ashlar-scrollspy:before-change", { from: c, to: m }).defaultPrevented) {
      o.setAttribute(t, c);
      return;
    }
    a(r, c, !1), a(r, m, !0), r._committed = m;
    const d = m ? r._links.get(m) : null;
    I(o, "ashlar-scrollspy:change", { from: c, to: m, link: d ? d[0] : null });
  }
  z(t, e, h, "ashlar-scrollspy", {
    attributes: i
  });
})();
function ri(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function ai(t, e, n, i) {
  const h = t != null && String(t).trim() !== "" ? String(t).trim() : _n(String(e || ""), n, i);
  if (!/^-?\d+(\.\d+)?$/.test(h)) return null;
  const a = h.indexOf(".");
  return {
    value: parseFloat(h),
    decimals: a === -1 ? 0 : h.length - a - 1
  };
}
function ii(t, e, n) {
  const i = Math.pow(10, n);
  return Math.round(t * ri(e) * i) / i;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: f, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, i = X(n), l = /* @__PURE__ */ new Set();
  let h = null;
  function a(_) {
    for (let u = 0; u < _.length; u++) {
      const g = _[u];
      if (!g.isIntersecting) continue;
      const A = g.target[e];
      o(A, g.target), A && A._run();
    }
  }
  function s(_) {
    h || (h = new IntersectionObserver(a, { threshold: 0.4 })), l.add(_), h.observe(_.dom);
  }
  function o(_, u) {
    _ && l.delete(_), h && h.unobserve(u), h && l.size === 0 && (h.disconnect(), h = null);
  }
  function r(_) {
    return _.getAttribute(t) === "done" ? "done" : "idle";
  }
  const c = /* @__PURE__ */ new Set();
  let m = !1;
  function p() {
    zt(), !m && (m = !0, document.addEventListener("ashlar-core:locale-change", function() {
      c.forEach(function(_) {
        _._onLocaleChange();
      });
    }));
  }
  function d(_) {
    return this.dom = _, Q(this, _, i), this.isRunning = !1, this._frame = 0, this._authored = _.textContent, this._parsed = this._target(), this._committed = r(_), c.add(this), p(), this._committed === "idle" && this._arm(), this;
  }
  d.prototype._target = function() {
    const _ = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), u = ne(J(this.dom));
    return ai(_, this._authored, u.groupSep, u.decimalSep);
  }, d.prototype._onLocaleChange = function() {
    const _ = this._target() || this._parsed;
    if (!_) return;
    this._parsed = _;
    const u = tt(_.value, J(this.dom), { maxDecimals: _.decimals });
    this._authored = u, this.isRunning || (this.dom.textContent = u);
  }, d.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const _ = this._target();
      _ && (this._parsed = _);
    }
    s(this);
  }, d.prototype._run = function() {
    const _ = this.dom, u = this._target() || this._parsed;
    if (!u) {
      _.setAttribute(t, "done");
      return;
    }
    if (this._parsed = u, W(_, "ashlar-count:before-start", { value: u.value }).defaultPrevented || ee() || !(this.duration > 0)) {
      _.setAttribute(t, "done");
      return;
    }
    const A = this, S = this.duration, C = performance.now();
    this.isRunning = !0, I(_, "ashlar-count:start", { value: u.value });
    function L(y) {
      if (!document.body.contains(_)) {
        A.isRunning = !1, A._frame = 0;
        return;
      }
      const w = (y - C) / S;
      if (w >= 1) {
        A._frame = 0, _.setAttribute(t, "done");
        return;
      }
      _.textContent = tt(ii(u.value, w, u.decimals), J(_), { maxDecimals: u.decimals }), A._frame = requestAnimationFrame(L);
    }
    this._frame = requestAnimationFrame(L);
  }, d.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, d.prototype.destroy = function() {
    this.dom[e] && (c.delete(this), this._stop(), o(this, this.dom), delete this.dom[e]);
  };
  function f(_) {
    const u = _[e];
    if (!u) return;
    const g = r(_);
    if (g === u._committed) return;
    if (u._committed = g, g === "idle") {
      u._arm();
      return;
    }
    o(u, _), u._stop(), _.textContent = u._authored;
    const A = u._target();
    I(_, "ashlar-count:done", { value: A ? A.value : null });
  }
  z(t, e, d, "ashlar-count", {
    attributes: n
  });
})();
function si(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function oi(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: f, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, i = 700, l = "cubic-bezier(0.2, 0.7, 0.2, 1)", h = 90, a = 450, s = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], o = /* @__PURE__ */ new Set();
  let r = null;
  function c(_) {
    let u = 0;
    for (let g = 0; g < _.length; g++) {
      const A = _[g], S = A.target[e];
      if (S) {
        if (S._committed === "auto") {
          const C = A.boundingClientRect, L = si(C.top, C.bottom, window.innerHeight);
          L === "shown" && p(S), S._quiet = L === "shown", A.target.setAttribute(t, L);
          continue;
        }
        A.isIntersecting && (S._delay = oi(u++, h, a), A.target.setAttribute(t, "shown"));
      }
    }
  }
  function m(_) {
    r || (r = new IntersectionObserver(c, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), o.add(_), r.observe(_.dom);
  }
  function p(_) {
    o.delete(_) && (r && r.unobserve(_.dom), r && o.size === 0 && (r.disconnect(), r = null));
  }
  function d(_) {
    this.dom = _, this._animation = null, this._delay = 0, this._quiet = !1;
    const u = _.getAttribute(t);
    return this._committed = u === "idle" || u === "shown" ? u : "auto", ee() && this._committed !== "shown" ? (this._committed = "shown", _.setAttribute(t, "shown"), this) : (this._committed !== "shown" && m(this), this);
  }
  d.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ee()) return;
    const _ = this;
    this._animation = this.dom.animate(s, {
      duration: i,
      delay: this._delay,
      easing: l,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      _._animation = null;
    };
  }, d.prototype.destroy = function() {
    this.dom[e] && (p(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function f(_) {
    const u = _[e];
    if (!u) return;
    const g = _.getAttribute(t) === "idle" ? "idle" : "shown";
    if (g === u._committed) return;
    if (g === "idle") {
      u._animation && u._animation.cancel(), u._animation = null, u._committed = "idle", m(u);
      return;
    }
    if (u._quiet) {
      u._quiet = !1, u._committed = "shown";
      return;
    }
    if (W(_, "ashlar-reveal:before-show", { target: _ }).defaultPrevented) {
      _.setAttribute(t, "idle");
      return;
    }
    p(u), u._committed = "shown", u._play(), u._delay = 0, I(_, "ashlar-reveal:show", { target: _ });
  }
  z(t, e, d, "ashlar-reveal", {
    attributes: n
  });
})();
function li(t, e, n) {
  const i = t.index;
  if (t.phase === "hold")
    return { state: { index: i, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const h = t.chars - 1;
    return h <= 0 ? { state: { index: (i + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: i, chars: h, phase: "erase" }, wait: n.erase };
  }
  const l = t.chars + 1;
  return l >= e[i] ? { state: { index: i, chars: e[i], phase: "hold" }, wait: n.hold } : { state: { index: i, chars: l, phase: "type" }, wait: n.type };
}
function ci(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: s, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, i = X(n), l = 350, h = 300;
  function a(o) {
    this.dom = o, Q(this, o, i), this._items = [];
    for (let c = 0; c < o.children.length; c++)
      o.children[c].tagName === "LI" && this._items.push(o.children[c]);
    if (this._texts = this._items.map(function(c) {
      return c.textContent;
    }), this._lengths = this._texts.map(function(c) {
      return Array.from(c).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || ee(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(c) {
      c.type === "focusout" && o.contains(c.relatedTarget) || (r._held = !1);
    }, o.addEventListener("pointerenter", this._onHold), o.addEventListener("pointerleave", this._onRelease), o.addEventListener("focusin", this._onHold), o.addEventListener("focusout", this._onRelease), this._committed = o.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (o.getAttribute(t) !== "running" && o.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  a.prototype._timing = function() {
    const o = this.speed;
    return { type: o, erase: Math.round(o / 2), hold: this.hold, gap: l };
  }, a.prototype._render = function() {
    const o = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const c = this._items[r];
      r === o.index ? (c.removeAttribute("hidden"), c.textContent = ci(this._texts[r], o.chars)) : (c.setAttribute("hidden", ""), c.textContent = this._texts[r]);
    }
  }, a.prototype._schedule = function(o) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, o);
  }, a.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(h);
      return;
    }
    const o = li(this._state, this._lengths, this._timing());
    this._state = o.state, this._render(), this._schedule(o.wait);
  }, a.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const o = this._state.index;
    this._state = { index: o, chars: this._lengths[o], phase: "hold" }, this._render();
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let o = 0; o < this._items.length; o++)
          this._items[o].removeAttribute("hidden"), this._items[o].textContent = this._texts[o];
      }
      delete this.dom[e];
    }
  };
  function s(o) {
    const r = o[e];
    if (!r || r._inert) return;
    const c = r._committed, m = o.getAttribute(t) === "paused" ? "paused" : "running";
    if (m === c) return;
    const p = m === "paused";
    if ((p ? W(o, "ashlar-typewriter:before-pause", { index: r._state.index }) : W(o, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      o.setAttribute(t, c);
      return;
    }
    r._committed = m, r._complete(), p ? I(o, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), I(o, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  z(t, e, a, "ashlar-typewriter", {
    attributes: n
  });
})();
function di(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-marquee": { effect: h, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function l(a) {
    this.dom = a, this._originals = [];
    for (let o = 0; o < a.children.length; o++)
      a.children[o].tagName === "LI" && this._originals.push(a.children[o]);
    if (this._clones = [], this._inert = !this._originals.length || !a.parentElement || ee(), this._inert) return this;
    this._committed = a.getAttribute(t) === "paused" ? "paused" : "running";
    const s = this;
    return this._resize = new ResizeObserver(function() {
      s._fill();
    }), this._resize.observe(a.parentElement), this;
  }
  l.prototype._fill = function() {
    const a = 1 + this._clones.length / this._originals.length, s = this.dom.scrollWidth / a, o = di(s, this.dom.parentElement.clientWidth);
    for (let r = a; r < o; r++)
      for (let c = 0; c < this._originals.length; c++) {
        const m = this._originals[c].cloneNode(!0);
        m.setAttribute(n, ""), m.setAttribute("aria-hidden", "true"), m.setAttribute("inert", "");
        const p = m.querySelectorAll("[id]");
        for (let d = 0; d < p.length; d++) p[d].removeAttribute("id");
        m.removeAttribute("id"), this.dom.appendChild(m), this._clones.push(m);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let a = 0; a < this._clones.length; a++) this._clones[a].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function h(a) {
    const s = a[e];
    if (!s || s._inert) return;
    const o = s._committed, r = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === o) return;
    const c = r === "paused";
    if ((c ? W(a, "ashlar-marquee:before-pause", { target: a }) : W(a, "ashlar-marquee:before-resume", { target: a })).defaultPrevented) {
      a.setAttribute(t, o);
      return;
    }
    s._committed = r, c ? I(a, "ashlar-marquee:pause", { target: a }) : I(a, "ashlar-marquee:resume", { target: a });
  }
  z(t, e, l, "ashlar-marquee", {
    attributes: i
  });
})();
const Jt = ["Ctrl", "Alt", "Shift", "Meta"], ui = {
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
function ra(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = ui[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function aa(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), i = /* @__PURE__ */ new Set();
  let l = "";
  for (let a = 0; a < n.length; a++) {
    const s = ra(n[a]);
    if (!s) return "";
    if (Jt.indexOf(s) !== -1) {
      i.add(s);
      continue;
    }
    if (l) return "";
    l = s;
  }
  if (!l) return "";
  const h = [];
  for (let a = 0; a < Jt.length; a++)
    i.has(Jt[a]) && h.push(Jt[a]);
  return h.push(l), h.join("+");
}
function hi(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), i = [];
  for (let l = 0; l < n.length; l++) {
    const h = aa(n[l]);
    h && i.indexOf(h) === -1 && i.push(h);
  }
  return i;
}
function fi(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const i = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(i) ? "" : aa(i ? i + "+" + n : n);
}
function pi(t) {
  if (!t) return "";
  const e = ra(t.key);
  if (!e || Jt.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function mi(t) {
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
function gi(t, e, n, i) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const l = String(e.tagName || "").toLowerCase();
  return l === "button" ? i === "Enter" || i === "Space" : l === "a" && e.hasAttribute && e.hasAttribute("href") && i === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", i = "data-ashlar-key-allow-input", l = "data-ashlar-key-modifier", h = "data-ashlar-key-for", a = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(A) {
    const S = A[e];
    if (S) {
      if (!A.hasAttribute(t)) {
        S.destroy();
        return;
      }
      S.sync();
    }
  }
  function o(A) {
    const S = A[a];
    S && !A.hasAttribute(h) && S.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: s, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: s, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: s, description: "Permits shortcut execution even when focused inside an editable input" }
  }, c = {
    "data-ashlar-key-for": { type: "string", effect: o, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, m = /* @__PURE__ */ new Set();
  let p = null;
  function d() {
    p || (p = function(A) {
      if (A.defaultPrevented || A.isComposing || A.repeat) return;
      const S = pi(A);
      if (!S) return;
      const C = pa(A.target), L = document.querySelectorAll("[" + t + "], [" + h + "]");
      let y = null, w = !1, E = !1;
      for (let T = 0; T < L.length; T++) {
        const k = L[T], x = k[e] || k[a];
        if (!x || !x.matches(S) || C && !x.allowsInput()) continue;
        const q = x.resolveTarget(), D = mi(q);
        if (!(!D || !ma(q, D))) {
          if (gi(A, q, D, S)) {
            E = !0;
            continue;
          }
          y ? w = !0 : y = { host: k, target: q, action: D };
        }
      }
      if (E || !y) return;
      w && console.warn('[ashlar-key] Duplicate active shortcut "' + S + '"; first DOM match wins.');
      const v = {
        source: y.host,
        target: y.target,
        action: y.action,
        key: S,
        event: A
      };
      W(y.host, "ashlar-key:before-trigger", v).defaultPrevented || (A.preventDefault(), y.target[y.action](), I(y.host, "ashlar-key:trigger", v));
    }, document.addEventListener("keydown", p));
  }
  function f() {
    m.size > 0 || !p || (document.removeEventListener("keydown", p), p = null);
  }
  function _(A) {
    return this.dom = A, this.shortcuts = [], m.add(this), this.sync(), d(), this;
  }
  _.prototype.sync = function() {
    this.shortcuts = hi(this.dom.getAttribute(t));
  }, _.prototype.matches = function(A) {
    return this.shortcuts.indexOf(A) !== -1;
  }, _.prototype.allowsInput = function() {
    return this.dom.hasAttribute(i);
  }, _.prototype.resolveTarget = function() {
    const A = this.dom.getAttribute(n);
    return A ? g(A, n) : this.dom;
  }, _.prototype.destroy = function() {
    this.dom[e] && (m.delete(this), delete this.dom[e], f());
  };
  function u(A) {
    return this.dom = A, m.add(this), d(), this;
  }
  u.prototype._modifierContext = function() {
    return this.dom.closest("[" + l + "], [data-ashlar-key-map]");
  }, u.prototype.shortcut = function() {
    const A = this._modifierContext(), S = A && (A.getAttribute(l) || A.getAttribute("data-ashlar-key-map")) || "";
    return fi(S, this.dom.textContent);
  }, u.prototype.matches = function(A) {
    return this.shortcut() === A;
  }, u.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(i)) return !0;
    const A = this._modifierContext();
    return !!(A && A.hasAttribute(i));
  }, u.prototype.resolveTarget = function() {
    return g(this.dom.getAttribute(h), h);
  }, u.prototype.destroy = function() {
    this.dom[a] && (m.delete(this), delete this.dom[a], f());
  };
  function g(A, S) {
    if (!A) return null;
    try {
      const C = document.querySelector(A) || document.getElementById(A);
      return C || console.warn("[ashlar-key] Target not found for " + S + ' selector or ID "' + A + '".'), C;
    } catch {
      const L = document.getElementById(A);
      return L || (console.warn("[ashlar-key] Invalid " + S + ' selector "' + A + '".'), null);
    }
  }
  z(t, e, _, "ashlar-key", {
    attributes: r
  }), z(h, a, u, "ashlar-key-for", {
    attributes: c
  });
})();
function _i(t, e, n = 100) {
  if (e != null && e !== "") {
    const i = parseFloat(String(e));
    if (!isNaN(i) && i > 0) return i;
  }
  if (t != null && t !== "") {
    const i = parseFloat(String(t));
    if (!isNaN(i) && i > 0) return i;
  }
  return n;
}
(function() {
  const t = "[data-ashlar-progress]", e = "ashlarProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(a) {
    const s = a[e];
    s && h.call(s);
  }
  const i = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function l(a) {
    return this.dom = a, this._parentObserver = null, h.call(this), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function h() {
    const a = this.dom.getAttribute("data-ashlar-progress"), s = this.dom.parentElement, o = s ? s.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), c = _i(r, o, 100), m = Rr(a, c);
    this.dom.style.width = m.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(m.min)), this.dom.setAttribute("aria-valuemax", String(m.max)), this.dom.setAttribute("aria-valuenow", String(m.clampedValue)), I(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: m.value,
      max: m.max,
      percentage: m.percentage
    });
  }
  z(
    t,
    e,
    l,
    "ashlar-progress",
    {
      attributes: i
    }
  ), jt(["data-ashlar-progress-max"], function(a) {
    const s = a.querySelectorAll ? a.querySelectorAll(t) : [];
    for (let o = 0; o < s.length; o++) {
      const r = s[o][e];
      r && h.call(r);
    }
  });
})();
function yi(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function bi(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const i = Object.keys(e);
  if (i.length === 0) return !0;
  for (let l = 0; l < i.length; l++) {
    const h = e[i[l]];
    let a = "";
    if (h.col !== null && h.col !== void 0 ? a = t[h.col] || "" : h.attr && n && typeof n.getAttribute == "function" && (a = n.getAttribute(h.attr) || ""), !yn(a, h.values))
      return !1;
  }
  return !0;
}
function Kn(t, e, n, i) {
  if (i != null && !isNaN(i))
    return parseInt(i, 10);
  if (e && typeof e.getAttribute == "function") {
    const l = e.getAttribute("data-ashlar-filter-col");
    if (l !== null && !isNaN(parseInt(l, 10)))
      return parseInt(l, 10);
    if (typeof e.closest == "function") {
      const h = e.closest("th");
      if (h && typeof h.cellIndex == "number")
        return h.cellIndex;
      const a = e.closest("[data-ashlar-popover], [id]");
      if (a && a.id) {
        const s = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (s && typeof s.querySelector == "function") {
          const o = s.querySelector('[data-ashlar-popover-for="' + a.id + '"]');
          if (o && typeof o.closest == "function") {
            const r = o.closest("th");
            if (r && typeof r.cellIndex == "number")
              return r.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const l = t.querySelectorAll("thead th, tr:first-child th"), h = String(n).trim().toLowerCase();
    for (let a = 0; a < l.length; a++) {
      const s = l[a], o = s.getAttribute("data-ashlar-table-filter-col") || s.getAttribute("data-ashlar-filter-col") || s.getAttribute("data-ashlar-filter-key") || s.getAttribute("data-ashlar-table-col") || s.getAttribute("data-ashlar-col") || s.getAttribute("data-ashlar-field");
      if (o && o.trim().toLowerCase() === h)
        return typeof s.cellIndex == "number" ? s.cellIndex : a;
    }
    if (e) {
      const a = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, s = a && a.id || e.id || null;
      if (s)
        for (let o = 0; o < l.length; o++) {
          const r = l[o];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + s + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : o;
        }
    }
    for (let a = 0; a < l.length; a++) {
      const s = l[a], r = Array.from(s.childNodes || []).filter((m) => m.nodeType === 3), c = (r.length > 0 ? r.map((m) => m.textContent.trim()).join(" ") : s.textContent || "").trim().toLowerCase();
      if (c && c === h)
        return typeof s.cellIndex == "number" ? s.cellIndex : a;
    }
  }
  return null;
}
function wi(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let i = 0; i < t.length; i++) {
    const l = t[i];
    !e && l.key && (e = l.key), l.checked && !l.isReset && l.value && n.push(l.value);
  }
  return { key: e, values: n };
}
function vi(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function zn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", i = "data-ashlar-filter-value", l = "data-ashlar-filter-hide", h = "data-ashlar-filter-reset", a = "data-ashlar-filter-col", s = "data-ashlar-hash", o = "data-ashlar-query", r = "data-ashlar-filter-values", c = "data-ashlar-filter-target", m = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const p = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: G, fallback: null, effect: L, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: L, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: L, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: L, description: "Encoded active filter values" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" }
  }, d = X(p);
  function f(y) {
    if (!y.hasAttribute(o)) return null;
    const w = y.getAttribute(o);
    if (w && w.trim() !== "") return w.trim();
    const E = y.getAttribute(a);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const v = y.querySelector("[" + n + "]");
    if (v) {
      const b = v.getAttribute(n);
      if (b && b.trim() !== "") return b.trim();
    }
    return xt(y, "filter");
  }
  function _(y) {
    return y.hasAttribute(h) || !y.getAttribute(i);
  }
  function u(y) {
    const w = y.dom.querySelectorAll("[" + n + "]"), E = [];
    for (let b = 0; b < w.length; b++) {
      const T = w[b];
      E.push({
        key: T.getAttribute(n),
        value: T.getAttribute(i) || "",
        checked: T.checked,
        isReset: _(T)
      });
    }
    const v = wi(E);
    return { key: v.key, values: v.values, targetId: y.targetId };
  }
  function g(y, w, E) {
    const v = y.querySelectorAll("[" + n + "]"), b = Array.isArray(E) && E.length > 0;
    for (let T = 0; T < v.length; T++) {
      const k = v[T];
      _(k) ? k.checked = !b : b && k.getAttribute(n) === w && E.indexOf(k.getAttribute(i)) !== -1 ? k.checked = !0 : k.checked = !1;
    }
  }
  function A(y) {
    this.dom = y, Q(this, y, d);
    const w = y.getAttribute(a);
    this.colIndex = w !== null ? parseInt(w, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = wt(y, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = f(y), this.queryEnabled = !!this.queryParam;
    const E = this, v = Rt(function() {
      E._destroyed || E._render();
    });
    this._queueRender = v;
    const b = Rt(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = b;
    function T() {
      if (!E.targetId) return;
      const x = document.getElementById(E.targetId);
      x && !x.hasAttribute(c) && x.setAttribute(c, E.targetId);
    }
    this._ensureTargetMarked = T, T(), ct(function() {
      E._destroyed || T();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const x = ot(E.nsKey), q = Ve(x);
      q && q.key && q.values.length > 0 ? g(E.dom, q.key, q.values) : g(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const x = Dt(E.queryParam), q = Qe(x), D = E.dom.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
      g(E.dom, O, q), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let k = !1;
    if (this.hashEnabled) {
      const x = ot(this.nsKey), q = Ve(x);
      q && q.key && q.values.length > 0 && (g(y, q.key, q.values), ct(function() {
        E._destroyed || E._render();
      }), k = !0);
    } else if (this.queryEnabled) {
      const x = Dt(this.queryParam), q = Qe(x);
      if (q.length > 0) {
        const D = y.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
        g(y, O, q), ct(function() {
          E._destroyed || E._render();
        }), k = !0;
      }
    }
    if (!k) {
      const x = zn(y.getAttribute(r));
      if (x.length > 0) {
        const q = y.querySelector("[" + n + "]"), D = q ? q.getAttribute(n) : null;
        D && (g(y, D, x), ct(function() {
          E._destroyed || E._render();
        }), k = !0);
      }
    }
    if (!k) {
      const x = y.querySelectorAll("[" + n + "]");
      for (let q = 0; q < x.length; q++)
        if (x[q].checked && !_(x[q])) {
          ct(function() {
            E._destroyed || E._render();
          });
          break;
        }
    }
    return this;
  }
  A.prototype._attachHandlers = function() {
    const y = this;
    this._onDomChange = function(w) {
      const E = w.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(n)) return;
      const v = Array.from(y.dom.querySelectorAll("[" + n + "]"));
      if (_(E)) {
        for (let b = 0; b < v.length; b++)
          _(v[b]) || (v[b].checked = !1);
        E.checked = !0, y._queueRender();
        return;
      }
      if (E.checked) {
        for (let T = 0; T < v.length; T++)
          _(v[T]) && (v[T].checked = !1);
        let b = !1;
        for (let T = 0; T < v.length; T++)
          if (_(v[T])) {
            b = !0;
            break;
          }
        if (b) {
          let T = !0;
          for (let k = 0; k < v.length; k++)
            if (!_(v[k]) && !v[k].checked) {
              T = !1;
              break;
            }
          if (T)
            for (let k = 0; k < v.length; k++)
              _(v[k]) ? v[k].checked = !0 : v[k].checked = !1;
        }
      } else {
        let b = !1;
        for (let T = 0; T < v.length; T++)
          if (!_(v[T]) && v[T].checked) {
            b = !0;
            break;
          }
        if (!b)
          for (let T = 0; T < v.length; T++)
            _(v[T]) && (v[T].checked = !0);
      }
      y._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, A.prototype._render = function() {
    const y = this, w = u(this), E = this._lastSnapshot;
    if (!(!E || E.key !== w.key || yi(E.values, w.values))) return;
    w.key === null || w.values.length;
    const b = document.getElementById(y.targetId), T = {
      key: w.key,
      values: w.values.slice(),
      targetId: y.targetId
    };
    I(y.dom, "ashlar-filter:change", T);
    let k = !1;
    b && b !== y.dom && W(b, "ashlar-filter:change", T).defaultPrevented && (k = !0);
    const x = E && E.values.length > 0, q = w.values.length === 0;
    if (x && q) {
      const O = { targetId: y.targetId };
      I(y.dom, "ashlar-filter:reset", O), b && b !== y.dom && I(b, "ashlar-filter:reset", O);
    }
    this._lastSnapshot = { key: w.key, values: w.values.slice() };
    const D = vi(w.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const O = Lr(w.key, w.values);
      ht(this.nsKey, O);
    } else if (this.queryEnabled) {
      const O = qr(w.values), F = this.queryParam || w.key;
      F && xe(F, O);
    }
    this._delegated = k, !k && y._applyDomFilter(b);
  }, A.prototype._applyDomFilter = function(y) {
    const w = y || document.getElementById(this.targetId);
    if (!w) return;
    const E = u(this), v = E.key === null || E.values.length === 0, b = w.tagName === "TABLE" ? w : w.querySelector ? w.querySelector("table") : null;
    if (b)
      this._filterTableRows(E, b);
    else {
      const T = w.children;
      for (let k = 0; k < T.length; k++) {
        const x = T[k], q = v ? null : x.getAttribute("data-" + E.key), D = !v && q !== null && !yn(q, E.values), O = x.hasAttribute(l);
        D && !O ? x.setAttribute(l, "true") : !D && O && x.removeAttribute(l);
      }
    }
  };
  function S(y) {
    if (!y) return "";
    const w = y.querySelector ? y.querySelector("[data-ashlar-value]") : null;
    return bt(w || y);
  }
  function C(y) {
    return !!(!y || typeof y != "object" || y.tagName === "TEMPLATE" || typeof y.hasAttribute == "function" && (y.hasAttribute("data-ashlar-sort-exclude") || y.hasAttribute("data-ashlar-table-empty") || y.hasAttribute("hidden")) || y.classList && y.classList.contains("hidden") || y.style && y.style.display === "none");
  }
  A.prototype._filterTableRows = function(y, w) {
    if (!w) {
      const x = document.getElementById(this.targetId);
      if (!x || (w = x.tagName === "TABLE" ? x : x.querySelector ? x.querySelector("table") : null, !w)) return;
    }
    const E = Kn(w, this.dom, y.key, this.colIndex), v = y.key || this.dom.getAttribute("data-ashlar-filter-key") || (E !== null ? "col" + E : "attr-filter"), b = y.values;
    m.has(w) || m.set(w, {});
    const T = m.get(w);
    v && b.length > 0 ? T[v] = {
      col: E,
      values: b.slice(),
      attr: "data-" + v
    } : v && delete T[v];
    const k = w.tBodies;
    for (let x = 0; x < k.length; x++) {
      const q = k[x].rows;
      for (let D = 0; D < q.length; D++) {
        const O = q[D];
        if (C(O)) continue;
        const F = {};
        for (let B = 0; B < O.cells.length; B++)
          F[B] = S(O.cells[B]);
        const P = !bi(F, T, O), K = O.hasAttribute(l);
        P && !K ? O.setAttribute(l, "true") : !P && K && O.removeAttribute(l);
      }
    }
  }, A.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const y = document.getElementById(this.targetId);
    if (y) {
      const w = y.tagName === "TABLE" ? y : y.querySelector ? y.querySelector("table") : null;
      if (w && m.has(w)) {
        const E = m.get(w), v = Kn(w, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), b = this.dom.getAttribute("data-ashlar-filter-key") || (v !== null ? "col" + v : this.colIndex !== null ? "col" + this.colIndex : null);
        b && E[b] && (delete E[b], this._filterTableRows({ key: null, values: [] }, w)), Object.keys(E).length === 0 && m.delete(w);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && y.removeAttribute(c);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function L(y, w) {
    const E = y[e];
    if (!(!E || E._destroyed))
      if (w === s)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = wt(y, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (w === o)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = f(y), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (w === r) {
        const v = zn(y.getAttribute(r)), b = y.querySelector("[" + n + "]"), T = b ? b.getAttribute(n) : null;
        T && (g(y, T, v), E._render());
      } else w === t && (E.targetId = y.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  z(t, e, A, "ashlar-filter", {
    attributes: p,
    subtreeQuery: "[" + t + "], [" + c + "]",
    onSubtreeChange: function(y, w) {
      if (w.addedNodes.length === 0 && w.removedNodes.length === 0) return;
      let E = null, v = null;
      if (y.hasAttribute(c) ? (v = y, E = y.getAttribute(c) || y.id) : y.hasAttribute(t) && (E = y.getAttribute(t), v = E ? document.getElementById(E) : null), !E || !v) return;
      const b = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let T = 0; T < b.length; T++) {
        const k = b[T][e];
        k && !k._destroyed && !k._delegated && u(k).values.length > 0 && k._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(y) {
        return !!wt(y, "filter") || !!f(y);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", i = "ashlarSearchControl", l = "data-ashlar-search-items", h = "data-ashlar-search-fields", a = "data-ashlar-search-exclude", s = "data-ashlar-search-hide", o = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-search": { type: "string", effect: L, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: L, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: L, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, m = X(c);
  function p(y) {
    const w = wt(y, "search");
    if (w) return w;
    if (y.id) {
      const E = document.querySelector("[" + n + '="' + y.id + '"]');
      if (E) {
        const v = wt(E, "search");
        if (v) return v;
      }
    }
    return null;
  }
  function d(y) {
    const w = xt(y, "search");
    if (w) return w;
    if (y.id) {
      const E = document.querySelector("[" + n + '="' + y.id + '"]');
      if (E) {
        const v = xt(E, "search");
        if (v) return v;
      }
    }
    return null;
  }
  function f(y) {
    return y.matches("input, textarea") ? y : y.querySelector("input, textarea");
  }
  function _(y, w) {
    const E = y.childNodes;
    for (let v = 0; v < E.length; v++) {
      const b = E[v];
      if (b.nodeType === 3) {
        w.push(b.nodeValue);
        continue;
      }
      b.nodeType === 1 && (b.hasAttribute(a) || _(b, w));
    }
  }
  function u(y) {
    if (y._ashlarSearchText !== void 0) return y._ashlarSearchText;
    const w = [];
    _(y, w);
    const E = Ma(w);
    return y._ashlarSearchText = E, E;
  }
  function g(y, w) {
    if (!y.id) return;
    const E = document.querySelectorAll("[" + n + '="' + y.id + '"]');
    for (const v of E) {
      const b = f(v);
      b && b.value !== w && (b.value = w);
    }
  }
  function A(y) {
    this.dom = y, this.term = y.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const w = this;
    return this.nsKey = p(y), this.hashEnabled = !!this.nsKey, this.queryParam = d(y), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Rt(function() {
      !w._destroyed && !w._delegated && w._applyDomFilter();
    }), this._onHashChange = function() {
      if (w._destroyed || !w.hashEnabled) return;
      const E = ot(w.nsKey), v = w.dom.getAttribute(t) || "";
      E !== null && E !== v ? w.dom.setAttribute(t, E) : E === null && v !== "" && w.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (w._destroyed || !w.queryEnabled) return;
      const E = Dt(w.queryParam) || "", v = w.dom.getAttribute(t) || "";
      E !== v && w.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), ct(function() {
      if (!w._destroyed) {
        if (w.hashEnabled) {
          const E = ot(w.nsKey);
          if (E !== null && E !== w.term) {
            w.term = E, w.dom.setAttribute(t, E), g(w.dom, E), w._apply();
            return;
          }
        } else if (w.queryEnabled) {
          const E = Dt(w.queryParam);
          if (E !== null && E !== w.term) {
            w.term = E, w.dom.setAttribute(t, E), g(w.dom, E), w._apply();
            return;
          }
        }
        Xt(w.term) && (g(w.dom, w.term), w._apply());
      }
    }), this;
  }
  A.prototype._apply = function() {
    const y = this.dom, w = Xt(this.term), E = Je(w);
    this.hashEnabled ? ht(this.nsKey, this.term ? this.term : null) : this.queryEnabled && xe(this.queryParam, this.term ? this.term : null);
    const v = Oa(y.getAttribute(h)), b = W(y, "ashlar-search:change", {
      term: w,
      tokens: E,
      targetId: y.id,
      fields: v
    });
    this._delegated = b.defaultPrevented, !b.defaultPrevented && this._applyDomFilter(E);
  }, A.prototype._applyDomFilter = function(y) {
    const w = this.dom, E = y !== void 0 ? y : Je(Xt(this.term)), v = w.getAttribute(l), b = v ? w.querySelectorAll(v) : w.children;
    for (let T = 0; T < b.length; T++) {
      const k = b[T];
      if (k.hasAttribute(a)) {
        k.hasAttribute(s) && k.removeAttribute(s);
        continue;
      }
      const x = E.length > 0 && !Dr(u(k), E), q = k.hasAttribute(s);
      x && !q ? k.setAttribute(s, "true") : !x && q && k.removeAttribute(s);
    }
  }, A.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(y) {
    if (this.dom = y, Q(this, y, m), this.input = f(y), this._attachHandler(), this.input && this.input.value.trim()) {
      const w = this;
      ct(function() {
        const E = document.getElementById(w.targetId);
        E && ((E.getAttribute(t) || "").trim() || w._write(w.input.value));
      });
    }
    return this;
  }
  S.prototype._write = function(y) {
    const w = document.getElementById(this.targetId);
    w && w.getAttribute(t) !== y && w.setAttribute(t, y);
  }, S.prototype._attachHandler = function() {
    if (!this.input) return;
    const y = this;
    this._onInput = function() {
      y._write(y.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, S.prototype.destroy = function() {
    this.dom[i] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[i]);
  };
  function C(y) {
    const w = y.getAttribute("data-ashlar-search-clear-for");
    if (w) {
      const k = document.getElementById(w), x = document.querySelector("[" + n + '="' + w + '"]'), q = x ? f(x) : null;
      return { target: k, input: q };
    }
    const E = y.closest("[" + t + "]");
    if (E) {
      const k = E.id ? document.querySelector("[" + n + '="' + E.id + '"]') : null, x = k ? f(k) : null;
      return { target: E, input: x };
    }
    const v = y.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (v) {
      const k = v.getAttribute("data-ashlar-table-source") || v.getAttribute("data-ashlar-list-source"), x = k ? document.getElementById(k) : null;
      if (x && x.hasAttribute(t)) {
        const q = document.querySelector("[" + n + '="' + k + '"]'), D = q ? f(q) : null;
        return { target: x, input: D };
      }
    }
    const b = y.closest("[" + n + "]");
    if (b) {
      const k = b.getAttribute(n), x = k ? document.getElementById(k) : null, q = f(b);
      return { target: x, input: q };
    }
    const T = y.parentElement;
    if (T) {
      const k = T.querySelector("[" + n + "]");
      if (k) {
        const x = k.getAttribute(n), q = x ? document.getElementById(x) : null, D = f(k);
        return { target: q, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(y) {
    const w = y.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!w) return;
    const E = C(w);
    !E.target && !E.input || (y.preventDefault(), E.input && (E.input.value = "", E.input.focus()), E.target && E.target.setAttribute(t, ""));
  });
  function L(y, w) {
    const E = y[e];
    if (!E || E._destroyed) return;
    if (w === o) {
      E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = p(y), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      return;
    }
    if (w === r) {
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = d(y), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const v = y.getAttribute(t) || "";
    v !== E.term && (E.term = v, g(y, v), E._apply());
  }
  z(t, e, A, "ashlar-search", {
    attributes: c,
    onSubtreeChange: function(y, w) {
      const E = w.target;
      E && E._ashlarSearchText !== void 0 && delete E._ashlarSearchText, E && E.parentElement && E.parentElement._ashlarSearchText !== void 0 && delete E.parentElement._ashlarSearchText;
      const v = y[e];
      if (v && !v._destroyed && !v._delegated && Xt(v.term) && (w.addedNodes.length > 0 || w.removedNodes.length > 0)) {
        for (let b = 0; b < w.addedNodes.length; b++) {
          const T = w.addedNodes[b];
          T._ashlarSearchText !== void 0 && delete T._ashlarSearchText;
        }
        v._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(y) {
        return !!p(y) || !!d(y);
      }
    }
  }), z(n, i, S, "ashlar-search-control");
})();
function St(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Ai(t) {
  const e = St(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function Ei(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function Si(t, e, n, i) {
  const l = St(t);
  if (l === "none") return () => 0;
  const h = l === "desc" ? -1 : 1, a = typeof i == "function" ? i : (s) => s;
  return function(s, o) {
    const r = a(s), c = a(o);
    return Le(r, c, e, n) * h;
  };
}
function Fe(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Ti(t, e) {
  if (!t || typeof t != "object" || t.nodeType !== 1) return [];
  const n = e || (typeof t.getAttribute == "function" ? t.getAttribute("data-ashlar-sort-items") : null) || null;
  if (n && typeof t.querySelectorAll == "function")
    return Array.from(t.querySelectorAll(n));
  if (t.tagName === "TABLE") {
    const i = t.tBodies && t.tBodies.length ? t.tBodies[0] : typeof t.querySelector == "function" ? t.querySelector("tbody") : null;
    if (i)
      return Array.from(i.children || []);
    if (typeof t.querySelectorAll == "function")
      return Array.from(t.querySelectorAll("tbody tr, tr"));
  }
  return Array.from(t.children || []);
}
(function() {
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", i = "data-ashlar-sort-state", l = "data-ashlar-sort-dir", h = "data-ashlar-hash", a = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(f, _) {
    return f.getAttribute(_) || null;
  }
  const o = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: s, effect: d, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: s, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: d, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: d, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: d, description: "URL query parameter name for sort state persistence" }
  }, r = X(o), c = /* @__PURE__ */ new WeakMap();
  function m(f, _, u) {
    if (_) {
      const g = f.querySelector('[data-ashlar-field="' + _ + '"]');
      return g ? bt(g) : "";
    }
    return u != null && f.cells && f.cells[u] ? bt(f.cells[u]) : bt(f);
  }
  function p(f) {
    this.dom = f, Q(this, f, r);
    const _ = f.closest("th");
    this.column = !this.field && _ ? _.cellIndex : null, this._state = St(f.getAttribute(i)), f.hasAttribute(i) || f.setAttribute(i, this._state), this._destroyed = !1, this.nsKey = wt(f, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = xt(f, "sort"), this.queryEnabled = !!this.queryParam;
    const u = this;
    this._onClick = function(A) {
      const S = A.target.closest("[" + l + "]");
      if (!S) return;
      const C = St(S.getAttribute(l));
      u._apply(C);
    }, f.addEventListener("click", this._onClick), this._onSortChange = function(A) {
      if (u._destroyed || !A.detail) return;
      const S = u._resolveTarget();
      if (!(S && (A.target === S || S.contains(A.target)) || A.detail.targetId && A.detail.targetId === u.targetId)) return;
      if (Ei(
        { field: u.field, column: u.column },
        { field: A.detail.field, column: A.detail.column }
      )) {
        const y = St(A.detail.direction);
        y && f.getAttribute(i) !== y && (u._state = y, f.setAttribute(i, y), u._updateAriaSort(y));
        return;
      }
      f.getAttribute(i) !== "none" && (u._state = "none", f.setAttribute(i, "none"), u._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (u._destroyed || !u.hashEnabled) return;
      const A = ot(u.nsKey), S = We(A);
      if (S)
        u.field !== null && S.fieldOrColumn === u.field || u.column !== null && String(u.column) === S.fieldOrColumn ? u._state !== S.direction && u._apply(S.direction, !0) : u._state !== "none" && (u._state = "none", f.setAttribute(i, "none"), u._updateAriaSort("none"));
      else if (u._state !== "none") {
        u._state = "none", f.setAttribute(i, "none"), u._updateAriaSort("none");
        const C = u._resolveTarget();
        C && (W(C, "ashlar-sort:change", {
          field: u.field,
          column: u.column,
          direction: "none",
          targetId: u.targetId
        }).defaultPrevented || u._defaultSort(C, "none"));
      }
    }, this._onPopState = function() {
      if (u._destroyed || !u.queryEnabled) return;
      const A = Dt(u.queryParam), S = Ge(), C = $e(A, S);
      if (C)
        u.field !== null && C.fieldOrColumn === u.field || u.column !== null && String(u.column) === C.fieldOrColumn ? u._state !== C.direction && u._apply(C.direction, !0) : u._state !== "none" && (u._state = "none", f.setAttribute(i, "none"), u._updateAriaSort("none"));
      else if (u._state !== "none") {
        u._state = "none", f.setAttribute(i, "none"), u._updateAriaSort("none");
        const L = u._resolveTarget();
        L && (W(L, "ashlar-sort:change", {
          field: u.field,
          column: u.column,
          direction: "none",
          targetId: u.targetId
        }).defaultPrevented || u._defaultSort(L, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let g = !1;
    if (this.hashEnabled) {
      const A = ot(this.nsKey), S = We(A);
      S && ((u.field !== null && S.fieldOrColumn === u.field || u.column !== null && String(u.column) === S.fieldOrColumn) && ct(function() {
        u._destroyed || u._apply(S.direction, !0);
      }), g = !0);
    } else if (this.queryEnabled) {
      const A = Dt(this.queryParam), S = Ge(), C = $e(A, S);
      C && ((u.field !== null && C.fieldOrColumn === u.field || u.column !== null && String(u.column) === C.fieldOrColumn) && ct(function() {
        u._destroyed || u._apply(C.direction, !0);
      }), g = !0);
    }
    if (!g) {
      const A = St(f.getAttribute(i));
      A && A !== "none" && ct(function() {
        u._destroyed || u._apply(A, !0);
      });
    }
    return this;
  }
  p.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, p.prototype._updateAriaSort = function(f) {
    const _ = this.dom.closest("th");
    _ && _.setAttribute("aria-sort", Ai(f));
  }, p.prototype._apply = function(f, _) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const C = this.dom.closest("th");
      C && C.cellIndex !== void 0 && (this.column = C.cellIndex);
    }
    const u = St(f);
    this._state = u, this.dom.getAttribute(i) !== u && this.dom.setAttribute(i, u), this._updateAriaSort(u);
    const g = this._resolveTarget();
    if (!g) return;
    const A = {
      field: this.field,
      column: this.column,
      direction: u,
      targetId: this.targetId
    };
    if (!_) {
      if (this.hashEnabled) {
        const C = Cr(this.field !== null ? this.field : this.column, u);
        ht(this.nsKey, C);
      } else if (this.queryEnabled) {
        const C = xr(this.field !== null ? this.field : this.column, u);
        xe(this.queryParam, C);
      }
    }
    W(g, "ashlar-sort:change", A).defaultPrevented || this._defaultSort(g, u);
  }, p.prototype._defaultSort = function(f, _) {
    const u = Ti(f, this.itemsSelector);
    if (!u.length) return;
    const g = u[0].parentNode, A = u.filter(function(C) {
      return !Fe(C);
    });
    if (!A.length) return;
    c.has(f) || c.set(f, A.slice());
    let S;
    if (_ === "none") {
      const C = c.get(f) || A;
      c.delete(f), S = C.filter(function(L) {
        return L.parentNode === g && !Fe(L);
      });
    } else {
      const C = this.field, L = this.column, y = A.map(function(b) {
        return { el: b, val: m(b, C, L) };
      }), w = Ce(y.map(function(b) {
        return b.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(J(this.dom), { sensitivity: "base", numeric: !0 }) : null, v = Si(_, w, E, function(b) {
        return b.val;
      });
      y.sort(v), S = y.map(function(b) {
        return b.el;
      });
    }
    vr(function() {
      const C = document.createDocumentFragment();
      let L = 0;
      for (let y = 0; y < u.length; y++) {
        const w = u[y];
        Fe(w) ? C.appendChild(w) : L < S.length && C.appendChild(S[L++]);
      }
      g.appendChild(C);
    });
  }, p.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function d(f, _) {
    const u = f[e];
    if (!(!u || u._destroyed))
      if (_ === n) {
        const g = f.closest("th");
        u.column = !u.field && g ? g.cellIndex : null;
      } else if (_ === i) {
        const g = St(f.getAttribute(i));
        g !== u._state && u._apply(g);
      } else _ === h ? (u.hashEnabled && u._onHashChange && window.removeEventListener("hashchange", u._onHashChange), u.nsKey = wt(f, "sort"), u.hashEnabled = !!u.nsKey, u.hashEnabled && window.addEventListener("hashchange", u._onHashChange)) : _ === a && (u.queryEnabled && u._onPopState && window.removeEventListener("popstate", u._onPopState), u.queryParam = xt(f, "sort"), u.queryEnabled = !!u.queryParam, u.queryEnabled && window.addEventListener("popstate", u._onPopState));
  }
  z(t, e, p, "ashlar-sort", {
    attributes: o,
    persist: {
      attr: i,
      hashActive: function(f) {
        return !!wt(f, "sort") || !!xt(f, "sort");
      }
    }
  });
})();
function ki(t, e) {
  const n = Array.isArray(t) ? t.length : 0, i = e instanceof Set ? e : new Set(e || []);
  let l = 0;
  if (Array.isArray(t))
    for (let s = 0; s < t.length; s++)
      i.has(t[s]) && l++;
  else
    l = i.size;
  const h = n > 0 && l === n, a = l > 0 && l < n;
  return { totalCount: n, selectedCount: l, isAllSelected: h, isIndeterminate: a };
}
function jn(t, e, n) {
  const i = new Set(t);
  return e == null || ((n !== void 0 ? n : !i.has(e)) ? i.add(e) : i.delete(e)), i;
}
function Pe(t, e, n) {
  const i = new Set(t);
  if (!Array.isArray(e)) return i;
  if (n)
    for (let l = 0; l < e.length; l++)
      e[l] != null && i.add(e[l]);
  else
    for (let l = 0; l < e.length; l++)
      i.delete(e[l]);
  return i;
}
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(v) {
    var b;
    (b = v[e]) == null || b._syncSource();
  }
  function s(v) {
    const b = v[e];
    b && (b._selectable ? b._enableSelection() : b._disableSelection());
  }
  function o(v) {
    const b = v[e];
    if (!b || !b.isDataDriven || v.getAttribute("data-ashlar-table-source") !== b._boundSource) return;
    const T = v.hasAttribute("data-ashlar-table-window");
    T && !b._windowed ? (clearTimeout(b._initialRequestTimer), b._queryGen++, b._data = [], b._filteredData = [], b._hasInitialSeed = !1, b._enterWindowedMode(), b._kickWindowInitial()) : !T && b._windowed ? (clearTimeout(b._initialRequestTimer), b._exitWindowedMode()) : T && b._cache.configure({ windowSize: b._windowSize });
  }
  function r(v) {
    const b = v[e];
    !b || !b._windowed || b._cache.configure({ pageSize: b._windowPage });
  }
  function c(v) {
    const b = v[e];
    !b || !b._windowed || b._cache.configure({ threshold: b._windowThreshold });
  }
  function m(v) {
    const b = v[e];
    !b || !b._windowed || !(b._declaredTotal >= 0) || b._cache.setGrandTotal(b._declaredTotal);
  }
  const p = {
    "data-ashlar-table": { prop: "name", type: "string", read: G, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: G, fallback: "", effect: a, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: Tt, effect: s, description: "Enables row selection check controls" },
    "data-ashlar-table-sticky": { type: "boolean", fallback: !0, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
    "data-ashlar-table-row": { type: "marker", description: "Table row template element" },
    "data-ashlar-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ashlar-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ashlar-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ashlar-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ashlar-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ashlar-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ashlar-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ashlar-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: o, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ashlar-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Rows requested per page in windowed mode" },
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: c, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: m, description: "Declared unfiltered grand total for a windowed table" }
  }, d = X(p), f = /* @__PURE__ */ Object.create(null);
  function _(v) {
    if (typeof Intl > "u") return null;
    const b = J(v) || "";
    return f[b] ?? (f[b] = new Intl.Collator(b || void 0, { sensitivity: "base" }));
  }
  function u(v, b) {
    if (!v) return;
    if (b == null || isNaN(b)) {
      v.removeAttribute("data-ashlar-value"), "value" in v && v.tagName === "DATA" && (v.value = ""), v.ashlarNumber ? v.ashlarNumber.value = NaN : v.textContent = "";
      return;
    }
    const T = String(b);
    v.setAttribute("data-ashlar-value", T), "value" in v && v.tagName === "DATA" && (v.value = T), v.ashlarNumber ? v.ashlarNumber.value = b : v.textContent = T;
  }
  function g(v, b, T) {
    if (T === null) {
      if (!v.hasAttribute(b)) return;
      v.removeAttribute(b);
    } else {
      if (v.getAttribute(b) === T) return;
      v.setAttribute(b, T);
    }
    b === "value" && "value" in v && (v.value = T === null ? "" : T);
  }
  function A(v) {
    return v.id == null ? null : String(v.id);
  }
  function S(v) {
    const b = [];
    for (let T = v.firstElementChild; T; T = T.nextElementSibling)
      T._ashlarBindings && T._ashlarRecord && b.push(T);
    return b;
  }
  function C(v) {
    const b = Ut();
    for (let T = 0; T < v.length; T++) {
      const k = v[T];
      k.style.display !== "none" && b.add(A(k._ashlarRecord), k);
    }
    return b;
  }
  function L(v) {
    const b = Ut(), T = /* @__PURE__ */ new Map();
    for (let k = v.firstElementChild; k; k = k.nextElementSibling)
      k._ashlarHtml !== void 0 && (k._ashlarHtmlKey !== null ? b.add(k._ashlarHtmlKey, k) : k._ashlarRecord && T.set(k._ashlarRecord, k));
    return { keyed: b, unkeyed: T };
  }
  function y(v) {
    const b = document.createElement("tbody");
    return b.innerHTML = v.html, b.firstElementChild;
  }
  function w(v) {
    const b = document.createElement("tr");
    b.className = "ashlar-table__spacer", b.setAttribute("aria-hidden", "true");
    const T = document.createElement("td");
    return T.setAttribute("colspan", v), T.style.padding = "0", T.style.border = "none", b.appendChild(T), b;
  }
  function E(v) {
    this.dom = v, this._authoredVisibility = /* @__PURE__ */ new Map(), Q(this, v, d), this.table = v.querySelector("table"), this.tbody = v.querySelector("[data-ashlar-table-body]") || v.querySelector("tbody"), this.thead = v.querySelector("thead");
    const b = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = b ? Array.from(b.querySelectorAll("th")) : [], this._totalSpan = v.querySelector("[data-ashlar-table-total]"), this._filteredSpan = v.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._loadingIndicator = v.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && st(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = v.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const T = this;
    return this._onSetSearch = function(k) {
      const x = (k.detail && k.detail.query != null ? k.detail.query : k.detail && k.detail.term != null ? k.detail.term : "").trim();
      if (T.isDataDriven)
        T.currentSearch = x, I(v, "ashlar-table:search", {
          table: T.name,
          query: T.currentSearch
        }), T._requestData();
      else {
        const q = x.toLowerCase();
        if (q === T._searchTerm) return;
        T._searchTerm = q, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), I(v, "ashlar-table:filter", {
          term: T._searchTerm,
          matched: T._filteredData.length,
          total: T._data.length
        });
      }
    }, v.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(k) {
      k.preventDefault(), T._onSetSearch(k);
    }, v.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      T.isDataDriven ? (T.currentFilters = {}, T.currentSearch = "", I(v, "ashlar-table:clear-filters", { table: T.name }), T._requestData()) : (T._searchTerm = "", T._columnFilters = {}, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), I(v, "ashlar-table:filter", {
        term: "",
        matched: T._filteredData.length,
        total: T._data.length
      }));
    }, v.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      T._selectableActive && (T.selectedIds = Pe(T.selectedIds, Array.from(T.selectedIds), !1), T.selectedCount = 0, T._restoreSelection(), T._updateFooter(), I(v, "ashlar-table:select", { table: T.name, selectedIds: T.selectedIds, count: 0 }));
    }, v.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(v) {
    const b = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(k) {
      const x = k.detail || {};
      if (T.getAttribute("data-ashlar-table-source") !== b._boundSource || Bt(b, x)) return;
      const q = x.data || [], D = x.total != null ? x.total : q.length;
      if (b._hasInitialSeed && !b.isLoaded && q.length === 0 && D === 0)
        return;
      const O = typeof x.search == "string" ? x.search : b.currentSearch;
      if (b._windowed) {
        b._cache.ingest(x) && (b._resultSearch = O, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), b._loadingIndicator && st(b._authoredVisibility, b._loadingIndicator, !0));
        return;
      }
      b._resultSearch = O, b._data = q, b._lastTotal = D, b._lastFiltered = x.filtered != null ? x.filtered : b._data.length, b.totalCount = b._lastTotal, b.visibleCount = b._lastFiltered, b.isLoaded = !0, b._initialLoaded = !0, b._hasInitialSeed = !1, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), b._loadingIndicator && st(b._authoredVisibility, b._loadingIndicator, !0), b._vStart = -1, b._vEnd = -1, b._applyFilterAndSort(), b._render(), b._updateFooter(), I(T, "ashlar-table:rendered", {
        table: b.name,
        total: b.totalCount,
        visible: b.visibleCount
      });
    }, T.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(k) {
      if (T.getAttribute("data-ashlar-table-source") !== b._boundSource || Bt(b, k.detail)) return;
      const x = !!(k.detail && k.detail.loading);
      x && b._windowed && b._initialLoaded || (T.classList.toggle("ashlar-table--loading", x), T.setAttribute("aria-busy", x ? "true" : "false"), x && !b._initialLoaded && (b.isLoaded = !1, b._showLoadingState()), b._loadingIndicator && st(b._authoredVisibility, b._loadingIndicator, !(x && b._initialLoaded)));
    }, T.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      b._windowed && b._cache.revalidate();
    }, T.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(k) {
      T.getAttribute("data-ashlar-table-source") !== b._boundSource || Bt(b, k.detail) || b._windowed && b._cache.release(k.detail && k.detail.offset);
    }, T.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      b._windowed && b._requestData();
    }, T.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(k) {
      !k.detail || k.detail.field == null || (k.preventDefault(), b.currentSort = k.detail.direction === "none" ? null : { field: k.detail.field, direction: k.detail.direction }, b._requestData());
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(k) {
      if (k.target.closest("[data-ashlar-table-row-select]") || k.target.closest("[data-ashlar-table-row-action]") || k.target.closest("a") || k.target.closest("button") || k.ctrlKey || k.metaKey || k.button === 1) return;
      const x = k.target.closest("[data-ashlar-table-row]");
      if (!x) return;
      const q = x.getAttribute("data-ashlar-table-row-id"), D = x._ashlarRecord || {};
      I(T, "ashlar-table:row-click", {
        table: b.name,
        id: q,
        record: D
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(k) {
      const x = k.target.closest("[data-ashlar-table-row-action]");
      if (!x) return;
      const q = x.closest("[data-ashlar-table-row]");
      if (!q) return;
      const D = x.getAttribute("data-ashlar-table-row-action"), O = q.getAttribute("data-ashlar-table-row-id"), F = q._ashlarRecord || {};
      I(T, "ashlar-table:row-action", {
        table: b.name,
        id: O,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), v && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), T.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!b.dom[e] || !document.contains(b.dom) || T.getAttribute("data-ashlar-table-source") !== b._boundSource)) {
        if (b._windowed) {
          b._kickWindowInitial();
          return;
        }
        I(T, "ashlar-table:request-data", {
          queryGen: b._queryGen,
          table: b.name,
          sort: b.currentSort,
          filters: b.currentFilters,
          search: b.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      b.tbody.rows.length > 0 && (b._emptyTbodyObserver.disconnect(), b._emptyTbodyObserver = null, b._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(k) {
      if (!k.detail || k.detail.column == null && k.detail.field == null) return;
      k.preventDefault();
      const x = k.detail.direction === "none" ? null : k.detail.direction;
      let q = k.detail.column;
      if (q == null && k.detail.field != null) {
        for (let D = 0; D < b.ths.length; D++)
          if (b.ths[D].getAttribute("data-ashlar-table-col") === k.detail.field) {
            q = D;
            break;
          }
      }
      b._sortCol = x === null || q == null ? -1 : q, b._sortDir = x, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), I(T, "ashlar-table:sorted", {
        column: q,
        direction: k.detail.direction,
        matched: b._filteredData.length,
        total: b._data.length
      });
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(k) {
      if (k.preventDefault(), !k.detail) return;
      const x = k.detail.key, q = k.detail.values || [];
      if (x) {
        if (q.length === 0)
          delete b._columnFilters[x];
        else {
          const D = [];
          for (let O = 0; O < q.length; O++)
            D.push(q[O].toLowerCase());
          b._columnFilters[x] = D;
        }
        b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), I(T, "ashlar-table:filter", {
          term: b._searchTerm,
          matched: b._filteredData.length,
          total: b._data.length
        });
      }
    }, T.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype._syncSource = function() {
    const v = this.dom.getAttribute("data-ashlar-table-source");
    v !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(b) {
      return b.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = v, this.isDataDriven = v !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), st(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && gt(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, E.prototype._parseRows = function() {
    const v = this.tbody.rows, b = this.ths;
    this._data = [], v.length > 0 && (this._rowHeight = v[0].offsetHeight || 40), this._lockColumnWidths();
    for (let T = 0; T < v.length; T++) {
      const k = v[T], x = [], q = [], D = [];
      for (let K = 0; K < k.cells.length; K++) {
        const B = k.cells[K], H = B.textContent.trim();
        x[K] = bt(B), q[K] = H.toLowerCase(), B.querySelector("[data-ashlar-table-row-action]") || D.push(H.toLowerCase());
      }
      let O = null;
      if (this.isDataDriven) {
        O = {};
        const K = k.getAttribute("data-ashlar-table-row-id");
        K != null && (O.id = K);
        for (let B = 0; B < b.length; B++) {
          const H = b[B].getAttribute("data-ashlar-table-col");
          if (H) {
            const $ = B;
            if ($ < k.cells.length) {
              const Y = k.cells[$];
              O[H] = bt(Y);
            }
          }
        }
      }
      const F = {};
      for (let K = 0; K < k.attributes.length; K++) {
        const B = k.attributes[K];
        if (B.name.startsWith("data-") && !B.name.startsWith("data-ashlar-")) {
          const H = B.name.slice(5);
          H && (F[H] = B.value.toLowerCase());
        }
      }
      const P = {
        values: x,
        rawTexts: q,
        attrs: F,
        searchText: D.join(" "),
        id: this.isDataDriven && O ? O.id : void 0,
        ...O,
        el: k,
        html: k.outerHTML
      };
      k._ashlarRecord = P, this._data.push(P);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), I(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const v = this._data || [], b = this._searchTerm, T = b ? b.split(/\s+/).filter(Boolean) : [], k = this._columnFilters || {}, x = Object.keys(k), q = x.length > 0, D = {};
    if (q)
      for (let O = 0; O < x.length; O++) {
        const F = x[O];
        let P = -1;
        for (let K = 0; K < this.ths.length; K++) {
          const B = this.ths[K];
          if ((B.getAttribute("data-ashlar-table-filter-col") || B.getAttribute("data-ashlar-filter-col") || B.getAttribute("data-ashlar-filter-key") || B.getAttribute("data-ashlar-table-col")) === F) {
            P = K;
            break;
          }
        }
        D[F] = P;
      }
    if (T.length === 0 && !q ? this._filteredData = v.slice() : this._filteredData = v.filter(function(O) {
      if (T.length > 0) {
        for (let F = 0; F < T.length; F++)
          if (!O.searchText || O.searchText.indexOf(T[F]) === -1) return !1;
      }
      if (q)
        for (let F = 0; F < x.length; F++) {
          const P = x[F], K = k[P];
          if (!K || K.length === 0) continue;
          const B = D[P];
          let H = !1;
          if (B !== -1) {
            const $ = O.rawTexts && O.rawTexts[B] != null ? O.rawTexts[B] : "", Y = O.values && O.values[B] != null ? String(O.values[B]).toLowerCase() : "";
            (K.indexOf($) !== -1 || K.indexOf(Y) !== -1) && (H = !0);
          }
          if (!H && O.attrs && O.attrs[P] !== void 0 && K.indexOf(O.attrs[P]) !== -1 && (H = !0), !H) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = _(this.dom), K = this._filteredData.map(function(H) {
        return H.values ? H.values[O] : void 0;
      }), B = Ce(K);
      this._filteredData.sort(function(H, $) {
        const Y = H.values ? H.values[O] : void 0, nt = $.values ? $.values[O] : void 0;
        return Le(Y, nt, B, P) * F;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, E.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const v = this.table.querySelector(":scope > colgroup");
    if (v) {
      this._colgroup = v;
      return;
    }
    if (getComputedStyle(this.table).tableLayout === "fixed" || this.ths.length && !this.ths[0].offsetWidth) return;
    const b = this.dom ? this.dom.clientWidth : 0, T = this.ths.map(function(D) {
      return D.offsetWidth;
    }), k = T.reduce(function(D, O) {
      return D + O;
    }, 0), x = b > 0 && k > 0 && k <= b + 1, q = document.createElement("colgroup");
    this.ths.forEach(function(D, O) {
      const F = document.createElement("col");
      F.style.width = x ? (T[O] / k * 100).toFixed(3) + "%" : T[O] + "px", q.appendChild(F);
    }), this.table.insertBefore(q, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = q, this._colgroupOwned = !0;
  }, E.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const v = this._lastTotal, b = this.visibleCount;
        if (v === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || b === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > Ae ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > Ae ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this, b = this.table && this.table.parentElement || this.tbody, T = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || T.length > 0 && !T[0].html && !T[0].el) {
      const k = this._rowsFor(T);
      Ee(b, function() {
        gt(v.tbody, k);
      }), this._selectable && this._updateSelectAll();
    } else {
      const k = [];
      for (let x = 0; x < T.length; x++) {
        const q = T[x].el || y(T[x]);
        q && (T[x].el = q, q._ashlarRecord = T[x], k.push(q));
      }
      Ee(b, function() {
        gt(v.tbody, k);
      }), this._selectable && this._restoreSelection();
    }
  }, E.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const v = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let b = null;
        this.isDataDriven && this._data.length > 0 && (b = this._buildRow(this._data[0])), b && this.tbody && (this.tbody.appendChild(b), this._rowHeight = b.offsetHeight || 40, b.remove());
      }
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = Tr({
      host: this.dom,
      body: this.tbody,
      from: this.table.parentElement,
      onFrame: function() {
        v._windowed ? v._renderWindowed() : v._renderVirtual();
      },
      // A lock deferred while the header row had no box happens here, before the re-measure.
      onResize: function() {
        v._lockColumnWidths(), v._vResized = !0;
      }
    });
  }, E.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null);
  }, E.prototype._compileRowBindings = function(v) {
    const b = [], T = Array.from(v.querySelectorAll("[data-ashlar-table-cell-attr]"));
    v.hasAttribute("data-ashlar-table-cell-attr") && T.push(v);
    for (let k = 0; k < T.length; k++) {
      const x = T[k].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let q = 0; q < x.length; q++) {
        const D = x[q].trim().split(":");
        if (D.length !== 2) continue;
        const O = D[1].trim(), F = T[k].getAttribute(O);
        b.push({ el: T[k], field: D[0].trim(), attr: O, base: F, last: F });
      }
    }
    return v._ashlarBindings = { tokens: cr(v), cellAttrs: b }, v._ashlarBindings;
  }, E.prototype._hasRowTemplate = function() {
    const v = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(v + ", template[data-ashlar-table-row]") || document.querySelector(v));
  }, E.prototype._cloneRow = function() {
    let v = et(this.dom, this.name + "-row", "ashlar-table");
    if (!v) {
      const T = this.dom.querySelector("template[data-ashlar-table-row]");
      T && (v = document.importNode(T.content, !0));
    }
    const b = v ? v.querySelector("[data-ashlar-table-row]") || v.firstElementChild : null;
    return b && this._compileRowBindings(b), b;
  }, E.prototype._createTemplateRow = function() {
    const v = this._cloneRow();
    return !v && yt(this.dom) && console.warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), v;
  }, E.prototype._updateRow = function(v, b) {
    b && (v._ashlarBindings || this._compileRowBindings(v), this._bindRow(v, b));
  }, E.prototype._bindRow = function(v, b) {
    v._ashlarRecord = b;
    const T = v._ashlarBindings;
    if (T) {
      Ue(T.tokens, b);
      for (let x = 0; x < T.cellAttrs.length; x++) {
        const q = T.cellAttrs[x], D = b[q.field], O = D == null ? q.base : String(D);
        O !== q.last && (q.last = O, g(q.el, q.attr, O));
      }
      if (T.tokens.texts.length === 0 && T.tokens.attrs.length === 0) {
        T.columns ?? (T.columns = this.ths.flatMap(function(x, q) {
          const D = x.getAttribute("data-ashlar-table-col"), O = v.cells[q];
          return D && O ? [{ field: D, cell: O, initial: Array.from(O.childNodes, function(F) {
            return F.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const x of T.columns) {
          const q = b[x.field], D = q == null ? null : String(q);
          D !== x.last && (x.last = D, D !== null ? x.cell.textContent = D : x.cell.replaceChildren(...x.initial.map(function(O) {
            return O.cloneNode(!0);
          })));
        }
      }
    }
    const k = b.id == null ? null : String(b.id);
    if (g(v, "data-ashlar-table-row-id", k), this._selectable) {
      const x = k !== null && this.selectedIds.has(k);
      v.classList.toggle("ashlar-row-selected", x);
      const q = v.querySelector("[data-ashlar-table-row-select]");
      q && q.checked !== x && (q.checked = x);
    }
  }, E.prototype._ensureSpacers = function(v) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(v) && (this._topTd.setAttribute("colspan", v), this._bottomTd.setAttribute("colspan", v));
      return;
    }
    this._topSpacer = w(v), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = w(v), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(v, b) {
    this._topTd.style.height = v > 0 ? v + "px" : "0px", this._topSpacer.style.display = v > 0 ? "" : "none", this._bottomTd.style.height = b > 0 ? b + "px" : "0px", this._bottomSpacer.style.display = b > 0 ? "" : "none";
  }, E.prototype._growPool = function(v) {
    for (; this._rowPool.length < v; ) {
      const b = this._createTemplateRow();
      if (!b) break;
      this._rowPool.push(b), this.tbody.insertBefore(b, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(v, b, T) {
    const k = Math.min(T, v.length - b), x = S(this.tbody), q = C(x), D = [], O = [], F = /* @__PURE__ */ new Set();
    for (let H = 0; H < k; H++) {
      const $ = A(v[b + H]);
      D.push($);
      const Y = q.take($);
      Y && F.add(Y), O.push(Y);
    }
    _e("ashlar-table", this.name, D, this.tbody);
    const P = x.filter(function(H) {
      return !F.has(H);
    });
    let K = 0;
    const B = [];
    for (let H = 0; H < k; H++) {
      const $ = O[H] || P[K++] || this._createTemplateRow();
      if (!$) break;
      B.push($);
    }
    this._rowPool = B, gt(this.tbody, [this._topSpacer].concat(B, [this._bottomSpacer]));
  }, E.prototype._showServerRows = function(v) {
    const b = new Map(this._rowPool.map(function(T) {
      return [T._ashlarRecord, T];
    }));
    this._rowPool = v.map(function(T) {
      const k = T.el || b.get(T) || y(T);
      return k && (T.el = k, k._ashlarRecord = T), k;
    }).filter(Boolean), gt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(v) {
    const b = this._rowPool, T = Math.abs(v);
    if (!(T === 0 || T >= b.length))
      if (v > 0) {
        const k = b.splice(0, T);
        for (let x = 0; x < T; x++) this.tbody.insertBefore(k[x], this._bottomSpacer);
        b.push(...k);
      } else {
        const k = b.splice(b.length - T, T), x = b[0];
        for (let q = 0; q < T; q++) this.tbody.insertBefore(k[q], x);
        b.unshift(...k);
      }
  }, E.prototype._renderVirtual = function() {
    const v = this._filteredData, b = v.length;
    if (!this._rowHeight || !b) return;
    const T = this._scroll.metrics();
    let k = T.offset;
    if (this._vResized) {
      this._vResized = !1;
      const Y = this._vEnd - this._vStart, nt = this._rowPool && this._rowPool[Y - 1], mt = nt ? (nt.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / Y : 0;
      mt && mt !== this._rowHeight && (this._rowHeight = mt, this._vStart = -1, this._vTop > 0 && (k = this._vTop * mt));
    }
    const x = this._rowHeight;
    this._vTop = k / x;
    const q = je(k, T.height, x, b), D = q.start, O = q.end;
    if (D === this._vStart && O === this._vEnd) return;
    const F = this._vStart, P = F >= 0;
    this._vStart = D, this._vEnd = O;
    const K = this.ths.length || 1, B = O - D;
    this._ensureSpacers(K), this._rowPool || (this._rowPool = []);
    const H = this._hasInitialSeed, $ = !H && !this._hasRowTemplate();
    if (H)
      this._showServerRows(v.slice(D, O)), this._setSpacers(q.topPadding, q.bottomPadding);
    else if ($)
      this._setSpacers(q.topPadding, q.bottomPadding), this._rowPool = this._rowsFor(v.slice(D, O), K), gt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      P ? (this._growPool(B), this._shiftRowPool(D - F)) : this._assignPool(v, D, B), this._setSpacers(q.topPadding, q.bottomPadding);
      for (let Y = 0; Y < this._rowPool.length; Y++) {
        const nt = this._rowPool[Y], mt = D + Y;
        if (Y < B && mt < b) {
          nt.style.display && (nt.style.display = "");
          const Wt = v[mt];
          if (P && nt._ashlarRecord === Wt) continue;
          this._updateRow(nt, Wt);
        } else nt.style.display !== "none" && (nt.style.display = "none");
      }
    }
    this._selectable && (H ? this._restoreSelection() : this._updateSelectAll()), k !== T.offset && this._scroll.scrollBy(k - T.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let b = null, T = et(this.dom, this.name + "-loading", "ashlar-table") || et(this.dom, "table-loading", "ashlar-table");
    if (!T) {
      const k = this.dom.querySelector("template[data-ashlar-table-loading]");
      k && (T = document.importNode(k.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        b = T;
      else {
        const k = document.createElement("td");
        k.setAttribute("colspan", String(v)), k.appendChild(T);
        const x = document.createElement("tr");
        x.appendChild(k), b = x;
      }
    b ? (b.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(b)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let b = null, T = null;
    if (this.isDataDriven) {
      const k = this._lastTotal != null ? this._lastTotal : this._data.length, q = this.visibleCount === 0 && k > 0, D = q ? this.name + "-empty-filtered" : this.name + "-empty";
      if (T = et(this.dom, D, "ashlar-table") || et(this.dom, q ? "table-empty-filtered" : "table-empty", "ashlar-table"), !T) {
        const O = this.dom.querySelector("template[data-ashlar-table-empty]");
        if (O) {
          const F = q ? "search" : "initial", P = O.content.querySelector('[data-ashlar-table-empty-when="' + F + '"]') || O.content.firstElementChild;
          P && (T = document.importNode(P, !0));
        }
      }
    } else if (T = et(this.dom, this.name + "-empty", "ashlar-table") || et(this.dom, "table-empty", "ashlar-table"), !T) {
      const k = this.dom.querySelector("template[data-ashlar-table-empty]");
      k && (T = document.importNode(k.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        b = T;
      else {
        const k = document.createElement("td");
        k.setAttribute("colspan", String(v)), k.appendChild(T);
        const x = document.createElement("tr");
        x.appendChild(k), b = x;
      }
    b ? (b.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(b)) : this.tbody.replaceChildren(), I(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._markHtmlRow = function(v, b) {
    if (v._ashlarRecord = b, b.id != null && g(v, "data-ashlar-table-row-id", String(b.id)), this._selectable) {
      const T = v.getAttribute("data-ashlar-table-row-id"), k = T !== null && this.selectedIds.has(T);
      v.classList.toggle("ashlar-row-selected", k);
      const x = v.querySelector("[data-ashlar-table-row-select]");
      x && x.checked !== k && (x.checked = k);
    }
  }, E.prototype._buildRow = function(v) {
    if (this._hasRowTemplate()) {
      const b = this._cloneRow();
      if (b)
        return this._bindRow(b, v), b;
    }
    if (v && v.html) {
      const b = y(v);
      return b && (b._ashlarHtml = v.html, b._ashlarHtmlKey = ye(v, "data-ashlar-table-row-id"), this._markHtmlRow(b, v)), b;
    }
    return yt(this.dom) && console.warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, E.prototype._rowsFor = function(v, b) {
    const T = this._hasRowTemplate(), k = T ? C(S(this.tbody)) : null, x = T ? null : L(this.tbody), q = [], D = [];
    let O = !1;
    for (let F = 0; F < v.length; F++) {
      const P = v[F];
      if (P === null) {
        D.push(this._buildPlaceholderRow(b));
        continue;
      }
      if (T) {
        const K = A(P);
        q.push(K);
        let B = k.take(K);
        B ? this._bindRow(B, P) : B = this._buildRow(P), B && D.push(B);
      } else if (P && P.html) {
        const K = ye(P, "data-ashlar-table-row-id");
        q.push(K);
        let B = null;
        if (K !== null) {
          const H = x.keyed.take(K);
          H && H._ashlarHtml === P.html && (B = H);
        } else {
          const H = x.unkeyed.get(P);
          H && H._ashlarHtml === P.html && (x.unkeyed.delete(P), B = H);
        }
        B || (B = y(P), B && (B._ashlarHtml = P.html, B._ashlarHtmlKey = K)), B && (this._markHtmlRow(B, P), D.push(B));
      } else O || (O = !0, yt(this.dom) && console.warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return _e("ashlar-table", this.name, q, this.tbody), D;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    er(this, "ashlar-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const v = this, b = this.dom;
    this._onCacheChange = function() {
      v._cache !== T || b.getAttribute("data-ashlar-table-source") !== v._boundSource || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._initialLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), I(b, "ashlar-table:rendered", {
        table: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = Rt(this._onCacheChange);
    const T = this._cache = Ar({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(k, x, q) {
        b.getAttribute("data-ashlar-table-source") === v._boundSource && I(b, "ashlar-table:request-data", {
          table: v.name,
          sort: k.sort,
          filters: k.filters,
          search: k.search,
          offset: x,
          limit: q,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && st(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, E.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const v = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: v, filtered: v });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, E.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Ht(this._authoredVisibility, this._selectAllCheckbox);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const v = this._cache.peek(), b = v ? this._buildRow(v) : null;
    if (!b || !this.tbody) return 0;
    this.tbody.appendChild(b);
    const T = b.offsetHeight || 40;
    return b.remove(), T;
  }, E.prototype._buildPlaceholderRow = function(v) {
    const b = document.createElement("tr");
    b.className = "ashlar-table__placeholder", b.setAttribute("aria-hidden", "true"), b.style.height = this._rowHeight + "px";
    const T = document.createElement("td");
    return T.setAttribute("colspan", v), b.appendChild(T), b;
  }, E.prototype._renderWindowed = function() {
    const v = this._cache;
    if (this.isLoaded && v.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const D = this._measureWindowedRow();
      D && D !== this._rowHeight && (this._rowHeight = D, this._vStart = -1);
    }
    const b = v.logicalTotal;
    if (!this._rowHeight || !b) return;
    const T = this._scroll.metrics(), k = je(T.offset, T.height, this._rowHeight, b);
    if (k.start === this._vStart && k.end === this._vEnd) return;
    this._vStart = k.start, this._vEnd = k.end;
    const x = this.ths.length || 1, q = [];
    for (let D = k.start; D < k.end; D++) q.push(v.has(D) ? v.get(D) : null);
    this._ensureSpacers(x), this._setSpacers(k.topPadding, k.bottomPadding), gt(this.tbody, [this._topSpacer].concat(this._rowsFor(q, x), [this._bottomSpacer])), this._lockColumnWidths(), v.ensure(k.start, k.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-table-row]"), b = [];
    for (let k = 0; k < v.length; k++) {
      const x = v[k].getAttribute("data-ashlar-table-row-id");
      x != null && b.push(x);
    }
    const T = ki(b, this.selectedIds);
    this._selectAllCheckbox.checked = T.isAllSelected, this._selectAllCheckbox.indeterminate = T.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let b = 0; b < v.length; b++) {
      const T = v[b].getAttribute("data-ashlar-table-row-id"), k = T != null && this.selectedIds.has(T);
      v[b].classList.toggle("ashlar-row-selected", k);
      const x = v[b].querySelector("[data-ashlar-table-row-select]");
      x && (x.checked = k);
    }
    this._updateSelectAll();
  }, Object.defineProperty(E.prototype, "selectedCount", {
    get: function() {
      return this.selectedIds.size;
    },
    set: function() {
    }
  }), E.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const v = this;
    if (this._onSelectionChange = function(b) {
      const T = b.target.closest("[data-ashlar-table-row-select]");
      if (!T) return;
      const k = T.closest("[data-ashlar-table-row]");
      if (!k) return;
      const x = k.getAttribute("data-ashlar-table-row-id");
      if (x == null) {
        T.checked = !1;
        return;
      }
      v.selectedIds = jn(v.selectedIds, x, T.checked), k.classList.toggle("ashlar-row-selected", T.checked), v.selectedCount = v.selectedIds.size, v._updateSelectAll(), v._updateFooter(), I(v.dom, "ashlar-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const b = document.createElement("input");
      b.type = "checkbox";
      const T = v.dom.querySelector('[data-ashlar-table-dict="select-all"]'), k = v.dom.getAttribute("data-ashlar-table-select-all-label") || (T ? T.textContent.trim() : null) || "Select all";
      b.setAttribute("aria-label", k), this._selectAllCheckbox.appendChild(b), this._selectAllCheckbox = b, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const b = v._selectAllCheckbox.checked, T = v.tbody ? v.tbody.querySelectorAll("[data-ashlar-table-row]") : [], k = [];
      for (let x = 0; x < T.length; x++) {
        const q = T[x].getAttribute("data-ashlar-table-row-id"), D = T[x].querySelector("[data-ashlar-table-row-select]");
        q != null && (k.push(q), T[x].classList.toggle("ashlar-row-selected", b), D && (D.checked = b));
      }
      v.selectedIds = Pe(v.selectedIds, k, b), v.selectedCount = v.selectedIds.size, I(v.dom, "ashlar-table:select-all", {
        table: v.name,
        selected: b
      }), I(v.dom, "ashlar-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && st(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const b = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let T = 0; T < b.length; T++) {
        const k = b[T].querySelector("[data-ashlar-table-row-select]"), x = b[T].getAttribute("data-ashlar-table-row-id");
        k && k.checked && x != null && (v.selectedIds = jn(v.selectedIds, x, !0), b[T].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Ht(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = Pe(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const v = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let b = 0; b < v.length; b++) {
          v[b].classList.remove("ashlar-row-selected");
          const T = v[b].querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      for (let v = 0; v < this._data.length; v++) {
        const b = this._data[v] && this._data[v].el;
        if (b) {
          b.classList.remove("ashlar-row-selected");
          const T = b.querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, E.prototype._updateFooter = function() {
    let v = 0, b = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, b = this.visibleCount) : (v = this._data.length, b = this._filteredData.length);
    const T = b < v;
    if (this._totalSpan && u(this._totalSpan, v), this._filteredSpan && u(this._filteredSpan, T ? b : null), this._filteredWrap && st(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const k = this.selectedIds ? this.selectedIds.size : 0;
      u(this._selectedSpan, k > 0 ? k : null), this._selectedWrap && st(this._authoredVisibility, this._selectedWrap, k === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const b of Array.from(this._authoredVisibility.keys())) Ht(this._authoredVisibility, b);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, E, "ashlar-table", {
    attributes: p
  });
})();
(function() {
  const t = "data-ashlar-table-coordinator", e = "ashlarTableCoordinator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(m) {
    if (m.key !== "/" || m.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const p = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!p) return;
    const d = p.tagName === "INPUT" || p.tagName === "TEXTAREA" ? p : p.querySelector('input[type="search"], input[type="text"], input');
    d && (m.preventDefault(), d.focus());
  });
  function i(m) {
    return !(m.hasAttribute("data-ashlar-search-hide") || m.hasAttribute("data-ashlar-filter-hide") || m.hidden || m.classList && m.classList.contains("hidden") || m.style && m.style.display === "none");
  }
  function l(m) {
    if (m._emptyEl) return m._emptyEl;
    const p = m.dom.querySelector("template[data-ashlar-table-empty]");
    if (!p) return null;
    const d = p.content.firstElementChild;
    if (!d) return null;
    const f = document.importNode(d, !0);
    f.setAttribute("data-ashlar-table-empty", ""), f.classList.add("hidden"), f.hidden = !0;
    const _ = m.dom.querySelector("table");
    return _ ? ((_.closest(".table-container") || _).insertAdjacentElement("afterend", f), m._emptyEl = f, f) : null;
  }
  function h(m) {
    const p = m.dom.querySelector("table");
    if (!p || p.hasAttribute("data-ashlar-table") || p.parentElement && p.parentElement.hasAttribute("data-ashlar-table") || !m.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = l(m);
    if (!f) return;
    const _ = p.querySelectorAll("tbody tr");
    let u = !1;
    for (let A = 0; A < _.length; A++) {
      const S = _[A];
      if (!S.hasAttribute("data-ashlar-table-empty") && i(S)) {
        u = !0;
        break;
      }
    }
    _.length > 0 && !u ? (f.classList.remove("hidden"), f.hidden = !1) : (f.classList.add("hidden"), f.hidden = !0);
  }
  function a(m) {
    const p = m.dom.querySelector("table");
    if (!p || p.hasAttribute("data-ashlar-table") || p.parentElement && p.parentElement.hasAttribute("data-ashlar-table") || !m.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = p.querySelector("tbody") || p, _ = new MutationObserver(function() {
      h(m);
    });
    _.observe(f, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), m._emptyObserver = _, h(m);
  }
  function s(m) {
    return this.dom = m, this._emptyEl = null, this._emptyObserver = null, c(this), a(this), this;
  }
  function o(m, p) {
    const d = p ? '[data-ashlar-search-for="' + p + '"]' : "[data-ashlar-search-for]", f = m.querySelector(d) || document.querySelector(d);
    return f ? f.tagName === "INPUT" || f.tagName === "TEXTAREA" ? f : f.querySelector("input, textarea") : null;
  }
  function r(m, p) {
    if (p) {
      const f = m.querySelectorAll('[data-ashlar-filter="' + p + '"]');
      if (f.length > 0) return f;
      const _ = document.querySelectorAll('[data-ashlar-filter="' + p + '"]');
      if (_.length > 0) return _;
    }
    const d = m.querySelectorAll("[data-ashlar-filter]");
    return d.length > 0 ? d : document.querySelectorAll("[data-ashlar-filter]");
  }
  function c(m) {
    const p = m.dom;
    function d(f) {
      const _ = f.target;
      if (_ && _.hasAttribute && (_.hasAttribute("data-ashlar-table") || _.tagName === "TABLE")) return _;
      const u = f.detail && f.detail.targetId || _ && _.id;
      if (!u) return null;
      const g = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(u) : u.replace(/(["\\])/g, "\\$1");
      return p.querySelector('[data-ashlar-table-source="' + g + '"]') || p.querySelector('[data-ashlar-table="' + g + '"]') || (p.id === u ? p : null) || document.getElementById(u);
    }
    m._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ashlar-table never sets this class itself.
      filter: function(f) {
        if (!f.detail) return;
        const _ = d(f);
        if (!_) return;
        const u = f.detail.key, g = f.detail.values || [], A = _.querySelectorAll("th");
        for (let S = 0; S < A.length; S++)
          if ((A[S].getAttribute("data-ashlar-table-filter-col") || A[S].getAttribute("data-ashlar-filter-col") || A[S].getAttribute("data-ashlar-filter-key") || A[S].getAttribute("data-ashlar-field")) === u) {
            const L = A[S].querySelector("[data-ashlar-table-col-filter]");
            L && L.classList.toggle("ashlar-filter-active", g.length > 0);
            break;
          }
        h(m);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(f) {
        const _ = f.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!_) return;
        const u = _.closest("[data-ashlar-table], table") || p.querySelector("[data-ashlar-table], table");
        if (!u) return;
        const g = u.ashlarTable && u.ashlarTable.name || u.id, A = u.querySelectorAll("th");
        for (let w = 0; w < A.length; w++) {
          const E = A[w].querySelector("[data-ashlar-table-col-filter]");
          E && E.classList.remove("ashlar-filter-active");
        }
        const S = u.getAttribute("data-ashlar-table-source") || u.id, C = S ? document.getElementById(S) || p.querySelector('[data-ashlar-data-coordinator="' + S + '"]') : null;
        if (C && C.hasAttribute("data-ashlar-search"))
          C.setAttribute("data-ashlar-search", "");
        else {
          const w = o(p, S);
          w && w.value !== "" && (w.value = "", w.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const L = C && C.hasAttribute("data-ashlar-data-coordinator") ? C : C && C.closest ? C.closest("[data-ashlar-data-coordinator]") : null;
        L && L.getAttribute("data-ashlar-data-coordinator-search") && L.setAttribute("data-ashlar-data-coordinator-search", "");
        const y = r(p, S);
        for (let w = 0; w < y.length; w++) {
          const E = y[w].querySelector("[data-ashlar-filter-reset]");
          if (!E) continue;
          const v = y[w].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!E.checked || v) && (E.checked = !0, E.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        u.ashlarTable && !u.hasAttribute("data-ashlar-table-source") && I(u, "ashlar-table:request-clear-filters", { table: g }), h(m);
      }
    }, p.addEventListener("ashlar-filter:change", m._handlers.filter), p.addEventListener("click", m._handlers.clear);
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, z(t, e, s, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(y) {
    var w;
    (w = y[e]) == null || w._syncSource();
  }
  function s(y) {
    const w = y[e];
    w && (w._selectable ? w._enableSelection() : w._disableSelection());
  }
  function o(y) {
    const w = y[e];
    if (!w || !w.isDataDriven || y.getAttribute("data-ashlar-list-source") !== w._boundSource) return;
    const E = y.hasAttribute("data-ashlar-list-window");
    E && !w._windowed ? (w._queryGen++, w._data = [], w._filteredData = [], w._hasInitialSeed = !1, w._enterWindowedMode(), w._kickWindowInitial()) : !E && w._windowed ? w._exitWindowedMode() : E && w._windowed && w._cache.configure({ windowSize: w._windowSize });
  }
  function r(y) {
    const w = y[e];
    !w || !w.isDataDriven || !w._windowed || !w._cache || w._cache.configure({ pageSize: w._windowPage });
  }
  function c(y) {
    const w = y[e];
    !w || !w.isDataDriven || !w._windowed || !w._cache || w._cache.configure({ threshold: w._windowThreshold });
  }
  function m(y) {
    const w = y[e];
    !w || !w.isDataDriven || !w._windowed || !w._cache || !(w._declaredTotal >= 0) || w._cache.setGrandTotal(w._declaredTotal);
  }
  const p = {
    "data-ashlar-list": { prop: "name", type: "string", read: G, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: G, fallback: "", effect: a, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: Tt, effect: s, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: o, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: c, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: m, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, d = X(p);
  function f(y, w) {
    if (y == null || isNaN(y)) return "";
    try {
      return new Intl.NumberFormat(J(w)).format(y);
    } catch {
      return String(y);
    }
  }
  function _(y) {
    if (!y) return 0;
    const w = getComputedStyle(y), E = parseFloat(w.marginTop) || 0, v = parseFloat(w.marginBottom) || 0;
    return y.offsetHeight + E + v;
  }
  function u(y) {
    return Array.from(y.children).filter((w) => w.tagName === "TEMPLATE");
  }
  function g(y) {
    return Array.from(y.children).filter((w) => w.tagName !== "TEMPLATE" && !w.classList.contains("ashlar-list__spacer"));
  }
  function A(y) {
    return y.id == null ? null : String(y.id);
  }
  function S(y, w) {
    let E = null;
    for (const v in w)
      (!(v in y) || y[v] !== w[v]) && (E || (E = {}), E[v] = w[v]);
    for (const v in y)
      if (!(v in w) || w[v] === void 0 && y[v] !== void 0) return !1;
    return E;
  }
  function C(y, w) {
    if (!y || !w || typeof w != "object") return !1;
    for (const E in w)
      if (E !== "html" && w[E] != null != (y[E] != null))
        return !1;
    for (const E in y)
      if (E !== "html" && w[E] != null != (y[E] != null))
        return !1;
    return !0;
  }
  function L(y) {
    this.dom = y, this._authoredVisibility = /* @__PURE__ */ new Map(), Q(this, y, d), this.tbody = y.querySelector("[data-ashlar-list-body]") || y, this._boundSource = y.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = y.querySelector("[data-ashlar-list-total]"), this._filteredSpan = y.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== y ? this._filteredSpan.parentElement : null), this._selectedSpan = y.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== y ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const w = this;
    return this._onSetSearch = function(E) {
      const v = (E.detail && E.detail.query != null ? E.detail.query : E.detail && E.detail.term != null ? E.detail.term : "").trim();
      if (w.isDataDriven)
        w.currentSearch = v, I(y, "ashlar-list:search", {
          list: w.name,
          query: w.currentSearch
        }), w._requestData();
      else {
        const b = v.toLowerCase();
        if (b === w._searchTerm) return;
        w._searchTerm = b, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), I(y, "ashlar-list:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, y.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(E) {
      E.preventDefault(), w._onSetSearch(E);
    }, y.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      w.isDataDriven ? (w.currentFilters = {}, w.currentSearch = "", I(y, "ashlar-list:clear-filters", { list: w.name }), w._requestData()) : (w._searchTerm = "", w._filters = {}, w._sortField = null, w._sortDir = null, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), I(y, "ashlar-list:filter", {
        term: "",
        matched: w._filteredData.length,
        total: w._data.length
      }));
    }, y.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      w._selectableActive && (w.selectedIds.clear(), w._restoreSelection(), w._updateFooter(), I(y, "ashlar-list:select", { list: w.name, selectedIds: w.selectedIds, count: 0 }));
    }, y.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = g(this.tbody)), this._bindSourceMode(!0), this;
  }
  L.prototype._bindSourceMode = function(y) {
    const w = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(v) {
      const b = v.detail || {};
      if (E.getAttribute("data-ashlar-list-source") !== w._boundSource || Bt(w, b)) return;
      const T = b.data || [], k = b.total != null ? b.total : T.length;
      if (w._hasInitialSeed && !w.isLoaded && T.length === 0 && k === 0)
        return;
      const x = typeof b.search == "string" ? b.search : w.currentSearch;
      if (w._windowed) {
        w._cache.ingest(b) && (w._resultSearch = x, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"));
        return;
      }
      w._resultSearch = x, w._data = T, w._lastTotal = k, w._lastFiltered = b.filtered != null ? b.filtered : w._data.length, w.totalCount = w._lastTotal, w.visibleCount = w._lastFiltered, w.isLoaded = !0, w._initialLoaded = !0, w._hasInitialSeed = !1, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"), w._vStart = -1, w._vEnd = -1, w._applyFilterAndSort(), w._render(), w._updateFooter(), I(E, "ashlar-list:rendered", {
        list: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      });
    }, E.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(v) {
      if (E.getAttribute("data-ashlar-list-source") !== w._boundSource || Bt(w, v.detail)) return;
      const b = !!(v.detail && v.detail.loading);
      b && w._windowed && w._initialLoaded || (E.classList.toggle("ashlar-list--loading", b), E.setAttribute("aria-busy", b ? "true" : "false"), b && !w._initialLoaded && (w.isLoaded = !1));
    }, E.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(v) {
      E.getAttribute("data-ashlar-list-source") !== w._boundSource || Bt(w, v.detail) || !w._windowed || !w._cache || w._cache.release(v.detail && v.detail.offset);
    }, E.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !w._windowed || !w._cache || w._cache.revalidate();
    }, E.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !w._windowed || !w._cache || w._requestData();
    }, E.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(v) {
      !v.detail || v.detail.field == null || (v.preventDefault(), w.currentSort = v.detail.direction === "none" ? null : { field: v.detail.field, direction: v.detail.direction }, w._requestData());
    }, E.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(v) {
      if (v.target.closest("[data-ashlar-item-select]") || v.target.closest("[data-ashlar-item-action]") || v.target.closest("a") || v.target.closest("button") || v.ctrlKey || v.metaKey || v.button === 1) return;
      const b = v.target.closest("[data-ashlar-item]");
      if (!b) return;
      const T = b.getAttribute("data-ashlar-item-id"), k = b._ashlarRecord || {};
      I(E, "ashlar-list:item-click", {
        list: w.name,
        id: T,
        record: k
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(v) {
      const b = v.target.closest("[data-ashlar-item-action]");
      if (!b) return;
      const T = b.closest("[data-ashlar-item]");
      if (!T) return;
      const k = b.getAttribute("data-ashlar-item-action"), x = T.getAttribute("data-ashlar-item-id"), q = T._ashlarRecord || {};
      I(E, "ashlar-list:item-action", {
        list: w.name,
        id: x,
        action: k,
        record: q
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), y && g(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : I(E, "ashlar-list:request-data", {
      queryGen: w._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, g(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      g(w.tbody).length > 0 && (w._emptyObserver.disconnect(), w._emptyObserver = null, w._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(v) {
      if (v.preventDefault(), !v.detail) return;
      const b = v.detail.key, T = v.detail.values || [];
      if (b) {
        if (T.length === 0)
          delete w._filters[b];
        else {
          const k = [];
          for (let x = 0; x < T.length; x++)
            k.push(T[x].toLowerCase());
          w._filters[b] = k;
        }
        w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), I(E, "ashlar-list:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, E.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(v) {
      if (!v.detail || v.detail.field == null) return;
      v.preventDefault();
      const b = v.detail.direction === "none" ? null : v.detail.direction;
      w._sortField = b === null ? null : v.detail.field, w._sortDir = b, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), I(E, "ashlar-list:sorted", {
        field: w._sortField,
        direction: v.detail && v.detail.direction,
        matched: w._filteredData.length,
        total: w._data.length
      });
    }, E.addEventListener("ashlar-sort:change", this._onSort));
  }, L.prototype._syncSource = function() {
    const y = this.dom.getAttribute("data-ashlar-list-source");
    y !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(w) {
      return w.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = y, this.isDataDriven = y !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, L.prototype._parseChildren = function() {
    const y = g(this.tbody);
    this._data = [], y.length > 0 && (this._itemHeight = _(y[0]) || 50);
    for (let w = 0; w < y.length; w++) {
      const E = y[w], v = E.getAttribute("data-ashlar-item-id") || E.getAttribute("id"), b = E.textContent.trim().toLowerCase();
      let T = null;
      if (this.isDataDriven) {
        T = {}, v != null && (T.id = v);
        const D = E.querySelectorAll("[data-ashlar-list-field]");
        for (let O = 0; O < D.length; O++) {
          const F = D[O], P = F.getAttribute("data-ashlar-list-field");
          P && (T[P] = bt(F));
        }
      }
      const k = {}, x = E.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let D = 0; D < x.length; D++) {
        const O = x[D], F = O.getAttribute("data-ashlar-list-field") || O.getAttribute("data-ashlar-field");
        F && (k[F] = bt(O));
      }
      for (let D = 0; D < E.attributes.length; D++) {
        const O = E.attributes[D];
        if (O.name.startsWith("data-") && !O.name.startsWith("data-ashlar-")) {
          const F = O.name.slice(5);
          F && (k[F] = O.value);
        }
      }
      const q = {
        id: v,
        searchText: b,
        fields: k,
        ...T || {},
        el: E,
        html: E.outerHTML
      };
      E._ashlarRecord = q, this._data.push(q);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), I(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, L.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const y = this._searchTerm, w = y ? y.split(/\s+/).filter(Boolean) : [], E = this._filters || {}, v = Object.keys(E).length > 0;
      if (w.length === 0 && !v ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(b) {
        if (w.length > 0 && !w.every(function(k) {
          return b.searchText && b.searchText.indexOf(k) !== -1;
        }))
          return !1;
        if (v)
          for (const T in E) {
            const k = E[T];
            if (k && k.length > 0) {
              const x = b.fields && b.fields[T] !== void 0 ? b.fields[T] : b[T] !== void 0 ? b[T] : null, q = x != null ? String(x).toLowerCase() : "";
              if (k.indexOf(q) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const b = this._sortField, T = this._sortDir === "desc" ? -1 : 1, k = typeof Intl < "u" ? new Intl.Collator(J(this.dom), { sensitivity: "base" }) : null, x = this._filteredData.map(function(D) {
          return D.fields && D.fields[b] !== void 0 ? D.fields[b] : D[b];
        }), q = Ce(x);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[b] !== void 0 ? D.fields[b] : D[b], P = O.fields && O.fields[b] !== void 0 ? O.fields[b] : O[b];
          return Le(F, P, q, k) * T;
        });
      }
    }
  }, L.prototype._render = function() {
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
        this._filteredData.length > Ae ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const y = this._filteredData.length;
        y === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : y > Ae ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, L.prototype._renderAll = function() {
    const y = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const w = this._itemsFor(this._filteredData);
      Ee(this.tbody, function() {
        y._mount(w, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const w = this._filteredData, E = [];
      for (let v = 0; v < w.length; v++) {
        const b = w[v].el || this._parseHtmlItem(w[v].html);
        b && (w[v].el = b, b._ashlarRecord = w[v], E.push(b));
      }
      Ee(this.tbody, function() {
        y._mount(E, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, L.prototype._spacer = function(y, w) {
    if (w <= 0) return null;
    let E = this[y];
    return E || (E = this[y] = document.createElement(this.isUl ? "li" : "div"), E.className = "ashlar-list__spacer", E.setAttribute("aria-hidden", "true")), E.style.height = w + "px", E;
  }, L.prototype._mount = function(y, w, E) {
    const v = u(this.tbody), b = this._spacer("_spacerTop", w), T = this._spacer("_spacerBottom", E);
    b && v.push(b);
    for (let k = 0; k < y.length; k++) v.push(y[k]);
    T && v.push(T), gt(this.tbody, v);
  }, L.prototype._readGridLayout = function() {
    const y = getComputedStyle(this.tbody), w = y.gridTemplateColumns;
    let E = 1;
    if (w && w !== "none") {
      const b = w.trim().split(/\s+/).filter(Boolean);
      b.length > 0 && (E = b.length);
    }
    const v = parseFloat(y.rowGap);
    return { columns: E, rowGap: isNaN(v) ? 0 : v };
  }, L.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let y = this.tbody.querySelector("[data-ashlar-item]");
      if (y) {
        this._itemHeight = _(y) || 50;
        return;
      }
      const w = this._windowed ? this._cache.peek() : this._data[0];
      w ? y = this._buildItem(w) : this._windowed && (y = this._buildPlaceholderItem()), y && (this._mount([y], 0, 0), this._itemHeight = _(y) || 50, this._mount([], 0, 0));
    } else {
      const y = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      y && (this._itemHeight = _(y) || 50);
    }
  }, L.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const y = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = Tr({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        y._windowed ? y._renderWindowed() : y._renderVirtual();
      },
      onResize: function() {
        y._itemHeight = 0, y._measureItemHeight(), y._vStart = -1, y._vEnd = -1;
      }
    });
  }, L.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, L.prototype._nextWindow = function(y) {
    const w = this._scroll.metrics(), E = this._readGridLayout(), v = je(w.offset, w.height, this._itemHeight + E.rowGap, y, Er, E.columns);
    return v.start === this._vStart && v.end === this._vEnd ? null : (this._vStart = v.start, this._vEnd = v.end, v);
  }, L.prototype._renderVirtual = function() {
    const y = this._filteredData;
    if (!this._itemHeight || !y.length) return;
    const w = this._nextWindow(y.length);
    if (w)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(y.slice(w.start, w.end)), w.topPadding, w.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const E = [];
        for (let v = w.start; v < w.end; v++) {
          const b = y[v].el || this._parseHtmlItem(y[v].html);
          b && (y[v].el = b, b._ashlarRecord = y[v], E.push(b));
        }
        this._mount(E, w.topPadding, w.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, L.prototype._buildPlaceholderItem = function() {
    const y = document.createElement(this.isUl ? "li" : "div");
    return y.className = "ashlar-list__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._itemHeight + "px", y;
  }, L.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const y = this._nextWindow(this._cache.logicalTotal);
    if (!y) return;
    const w = [];
    for (let E = y.start; E < y.end; E++) w.push(this._cache.has(E) ? this._cache.get(E) : null);
    this._mount(this._itemsFor(w), y.topPadding, y.bottomPadding), this._cache.ensure(y.start, y.end);
  }, L.prototype._showEmptyState = function() {
    let y = null;
    if (this.isDataDriven) {
      const w = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount === 0 && w > 0, b = v ? this.name + "-empty-filtered" : this.name + "-empty";
      if (y = et(this.dom, b, "ashlar-list"), !y) {
        const T = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (T) {
          const k = v ? "search" : "initial", x = T.content.querySelector(`[data-ashlar-empty-when="${k}"]`) || T.content.firstElementChild;
          x && (y = document.importNode(x, !0));
        }
      }
    } else {
      const w = this.dom.querySelector(`template[${n}]`);
      if (w) {
        const E = w.content.firstElementChild;
        E && (y = document.importNode(E, !0));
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
    I(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, L.prototype._hasRowTemplate = function() {
    const y = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(y + ", template[data-ashlar-item]") || document.querySelector(y));
  }, L.prototype._parseHtmlItem = function(y) {
    if (!y) return null;
    const w = document.createElement(this.isUl ? "ul" : "div");
    return w.innerHTML = y, w.firstElementChild;
  }, L.prototype._itemsFor = function(y) {
    const w = this._hasRowTemplate(), E = Ut(), v = Ut(), b = /* @__PURE__ */ new Map(), T = Ut();
    for (let q = this.tbody.firstElementChild; q; q = q.nextElementSibling)
      q._ashlarTokens ? E.add(A(q._ashlarSeen), q) : q._ashlarHtml !== void 0 ? q._ashlarHtmlKey !== null ? v.add(q._ashlarHtmlKey, q) : q._ashlarRecord && b.set(q._ashlarRecord, q) : q._ashlarGenerated && T.add(A(q._ashlarSeen), q);
    const k = [], x = [];
    for (let q = 0; q < y.length; q++) {
      const D = y[q];
      if (D === null) {
        x.push(this._buildPlaceholderItem());
        continue;
      }
      if (w) {
        const O = A(D);
        k.push(O);
        const F = E.take(O), P = F && this._reuseItem(F, D) || this._buildTemplateItem(D);
        P && x.push(P);
      } else if (D && D.html) {
        const O = ye(D, "data-ashlar-item-id");
        k.push(O);
        let F = null;
        if (O !== null) {
          const P = v.take(O);
          P && P._ashlarHtml === D.html && (F = P);
        } else {
          const P = b.get(D);
          P && P._ashlarHtml === D.html && (b.delete(D), F = P);
        }
        F || (F = this._parseHtmlItem(D.html), F && (F._ashlarHtml = D.html, F._ashlarHtmlKey = O)), F && (this._markHtmlItem(F, D), x.push(F));
      } else {
        const O = A(D);
        k.push(O);
        const F = T.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && x.push(P);
      }
    }
    return _e("ashlar-list", this.name, k, this.tbody), x;
  }, L.prototype._reuseItem = function(y, w) {
    const E = S(y._ashlarSeen, w);
    return E === !1 ? null : (E !== null && (Ue(y._ashlarTokens, w), at(y, E)), this._markItem(y, w), y);
  }, L.prototype._reuseGeneratedItem = function(y, w) {
    if (!C(y._ashlarSeen, w)) return null;
    const E = S(y._ashlarSeen, w);
    return E === !1 ? null : (E !== null && at(y, E), this._markItem(y, w), y);
  }, L.prototype._buildTemplateItem = function(y) {
    let w = et(this.dom, this.name + "-row", "ashlar-list");
    if (!w) {
      const v = this.dom.querySelector("template[data-ashlar-item]");
      v && (w = document.importNode(v.content, !0));
    }
    const E = w ? w.querySelector("[data-ashlar-item]") || w.firstElementChild : null;
    return E ? (E._ashlarTokens = cr(E), Ue(E._ashlarTokens, y), at(E, y), this._markItem(E, y), E) : null;
  }, L.prototype._buildGeneratedItem = function(y) {
    const w = document.createElement(this.isUl ? "li" : "div");
    if (w.setAttribute("data-ashlar-item", ""), w._ashlarGenerated = !0, y && typeof y == "object") {
      for (const E in y)
        if (E !== "html" && y[E] != null) {
          const v = document.createElement("span");
          v.setAttribute("data-ashlar-field", E), v.textContent = String(y[E]), w.appendChild(v);
        }
    }
    return this._markItem(w, y), w;
  }, L.prototype._buildItem = function(y) {
    if (this._hasRowTemplate()) {
      const w = this._buildTemplateItem(y);
      if (w) return w;
    }
    if (y && y.html) {
      const w = this._parseHtmlItem(y.html);
      return w && (w._ashlarHtml = y.html, w._ashlarHtmlKey = ye(y, "data-ashlar-item-id"), this._markHtmlItem(w, y)), w;
    }
    return this._buildGeneratedItem(y);
  }, L.prototype._markItem = function(y, w) {
    y._ashlarRecord = w, (y._ashlarTokens || y._ashlarGenerated) && (y._ashlarSeen = Object.assign({}, w));
    const E = A(w);
    if (E === null ? y.removeAttribute("data-ashlar-item-id") : y.getAttribute("data-ashlar-item-id") !== E && y.setAttribute("data-ashlar-item-id", E), this._selectable) {
      const v = E !== null && this.selectedIds.has(E);
      y.classList.toggle("ashlar-item-selected", v);
      const b = y.querySelector("[data-ashlar-item-select]");
      b && b.checked !== v && (b.checked = v);
    }
  }, L.prototype._markHtmlItem = function(y, w) {
    if (y._ashlarRecord = w, w.id != null) {
      const E = String(w.id);
      y.getAttribute("data-ashlar-item-id") !== E && y.setAttribute("data-ashlar-item-id", E);
    }
    if (this._selectable) {
      const E = y.getAttribute("data-ashlar-item-id"), v = E !== null && this.selectedIds.has(E);
      y.classList.toggle("ashlar-item-selected", v);
      const b = y.querySelector("[data-ashlar-item-select]");
      b && b.checked !== v && (b.checked = v);
    }
  }, L.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let w = 0; w < y.length; w++) {
      const E = y[w].getAttribute("data-ashlar-item-id"), v = E != null && this.selectedIds.has(String(E));
      y[w].classList.toggle("ashlar-item-selected", v);
      const b = y[w].querySelector("[data-ashlar-item-select]");
      b && (b.checked = v);
    }
    this._updateSelectAll();
  }, L.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const y = this;
    this._onSelectionChange = function(w) {
      const E = w.target.closest("[data-ashlar-item-select]");
      if (!E) return;
      const v = E.closest("[data-ashlar-item]");
      if (!v) return;
      const b = v.getAttribute("data-ashlar-item-id");
      if (b == null) {
        E.checked = !1;
        return;
      }
      E.checked ? (y.selectedIds.add(String(b)), v.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(b)), v.classList.remove("ashlar-item-selected")), y._updateSelectAll(), y._updateFooter(), I(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const w = y._selectAllCheckbox.checked, E = y.tbody.querySelectorAll("[data-ashlar-item]");
      for (let v = 0; v < E.length; v++) {
        const b = E[v], T = b.getAttribute("data-ashlar-item-id"), k = b.querySelector("[data-ashlar-item-select]");
        T != null && (w ? (y.selectedIds.add(String(T)), b.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(T)), b.classList.remove("ashlar-item-selected")), k && (k.checked = w));
      }
      I(y.dom, "ashlar-list:select-all", { list: y.name, selected: w }), I(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      }), y._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && st(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, L.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Ht(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const y = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let w = 0; w < y.length; w++) {
          y[w].classList.remove("ashlar-item-selected");
          const E = y[w].querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      for (let y = 0; y < this._data.length; y++) {
        const w = this._data[y] && this._data[y].el;
        if (w) {
          w.classList.remove("ashlar-item-selected");
          const E = w.querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, L.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    let w = !0, E = !1;
    for (let v = 0; v < y.length; v++) {
      const b = y[v].getAttribute("data-ashlar-item-id");
      if (b != null && (E = !0, !this.selectedIds.has(b))) {
        w = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = E && w;
  }, L.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    er(this, "ashlar-list:request-data", "list");
  }, L.prototype._enterWindowedMode = function() {
    const y = this, w = this.dom;
    this._onCacheChange = function() {
      y._cache !== E || w.getAttribute("data-ashlar-list-source") !== y._boundSource || (y.totalCount = y._cache.grandTotal, y.visibleCount = y._cache.logicalTotal, y._lastTotal = y._cache.grandTotal, y.isLoaded = !0, y._initialLoaded = !0, y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), I(w, "ashlar-list:rendered", {
        list: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      }));
    }, this._renderBatch = Rt(this._onCacheChange);
    const E = this._cache = Ar({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(v, b, T) {
        w.getAttribute("data-ashlar-list-source") === y._boundSource && I(w, "ashlar-list:request-data", {
          list: y.name,
          sort: v.sort,
          filters: v.filters,
          search: v.search,
          offset: b,
          limit: T,
          queryGen: y._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && st(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, L.prototype._kickWindowInitial = function() {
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
  }, L.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Ht(this._authoredVisibility, this._selectAllCheckbox);
  }, L.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, L.prototype._updateFooter = function() {
    let y = 0, w = 0;
    this.isDataDriven ? (y = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount) : (y = this._data.length, w = this._filteredData.length);
    const E = w < y;
    if (this._totalSpan && (this._totalSpan.textContent = f(y, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? f(w, this.dom) : ""), this._filteredWrap && st(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const v = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = v > 0 ? f(v, this.dom) : "", this._selectedWrap && st(this._authoredVisibility, this._selectedWrap, v === 0);
    }
  }, L.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, L.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const y = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), y && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const w of Array.from(this._authoredVisibility.keys())) Ht(this._authoredVisibility, w);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, L, "ashlar-list", {
    attributes: p
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(p) {
    const d = p[e];
    d && m.call(d);
  }
  const i = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, l = "http://www.w3.org/2000/svg", h = 36, a = 16, s = 2 * Math.PI * a;
  function o(p) {
    return this.dom = p, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, c.call(this), m.call(this), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(p, d) {
    const f = document.createElementNS(l, p);
    for (const [_, u] of Object.entries(d))
      f.setAttribute(_, u);
    return f;
  }
  function c() {
    this.svg = r("svg", {
      viewBox: "0 0 " + h + " " + h,
      width: h,
      height: h
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: h / 2,
      cy: h / 2,
      r: a,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: h / 2,
      cy: h / 2,
      r: a,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": s,
      "stroke-dashoffset": s,
      transform: "rotate(-90 " + h / 2 + " " + h / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function m() {
    const p = this.dom.getAttribute("data-ashlar-circular-progress"), d = this.dom.getAttribute("data-ashlar-circular-progress-max"), f = Rr(p, d || 100), _ = s - f.percentage / 100 * s;
    this.progressCircle.setAttribute("stroke-dashoffset", _);
    const u = this.dom.getAttribute("data-ashlar-circular-progress-label"), g = u !== null ? u : Math.round(f.percentage) + "%";
    this.labelEl.textContent = g, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(f.min)), this.dom.setAttribute("aria-valuemax", String(f.max)), this.dom.setAttribute("aria-valuenow", String(f.clampedValue)), this.dom.setAttribute("aria-valuetext", g), I(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: f.value,
      max: f.max,
      percentage: f.percentage
    });
  }
  z(t, e, o, "ashlar-circular-progress", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-sortable": { effect: h, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function l(a) {
    this.dom = a, this.isEnabled = a.getAttribute(t) !== "disabled", this._dragging = null, a.setAttribute("aria-roledescription", "sortable list");
    const s = this;
    return this._onPointerDown = function(o) {
      s.isEnabled && s._handlePointerDown(o);
    }, a.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(o) {
      const r = o.target.closest("[" + n + "]");
      !r || !a.contains(r) || (o.preventDefault(), o.stopPropagation());
    }, a.addEventListener("click", this._onHandleClick, !0), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, l.prototype._handlePointerDown = function(a) {
    let s = a.target.closest("[" + n + "]"), o;
    if (s) {
      for (o = s; o && o.parentElement !== this.dom; )
        o = o.parentElement;
      if (!o || o.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (o = a.target; o && o.parentElement !== this.dom; )
        o = o.parentElement;
      if (!o || o.parentElement !== this.dom) return;
      s = o;
    }
    const c = Array.from(this.dom.children).indexOf(o);
    if (W(this.dom, "ashlar-sortable:before-drag", {
      item: o,
      index: c
    }).defaultPrevented) return;
    a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation(), s.setPointerCapture(a.pointerId), this._dragging = o, o.classList.add("ashlar-sortable--dragging"), o.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), I(this.dom, "ashlar-sortable:drag-start", {
      item: o,
      index: c
    });
    const p = this;
    let d = null, f = null;
    const _ = function(g) {
      f = g, !d && (d = requestAnimationFrame(function() {
        d = null, f && p._handlePointerMove(f);
      }));
    }, u = function(g) {
      d && (cancelAnimationFrame(d), d = null), p._handlePointerEnd(g), s.removeEventListener("pointermove", _), s.removeEventListener("pointerup", u), s.removeEventListener("pointercancel", u);
    };
    s.addEventListener("pointermove", _), s.addEventListener("pointerup", u), s.addEventListener("pointercancel", u);
  }, l.prototype._handlePointerMove = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const s = Array.from(this.dom.children), o = this._dragging;
    let r = null, c = null;
    for (let m = 0; m < s.length; m++) {
      const p = s[m];
      if (p === o) continue;
      const d = p.getBoundingClientRect(), f = d.top + d.height / 2;
      if (a.clientY >= d.top && a.clientY < f) {
        r = p, c = "before";
        break;
      } else if (a.clientY >= f && a.clientY <= d.bottom) {
        r = p, c = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === c)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = c;
      for (let m = 0; m < s.length; m++) {
        const p = s[m];
        p !== r && (p.classList.contains("ashlar-sortable--drop-before") && p.classList.remove("ashlar-sortable--drop-before"), p.classList.contains("ashlar-sortable--drop-after") && p.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const m = c === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", p = c === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(p) && r.classList.remove(p), r.classList.contains(m) || r.classList.add(m);
      }
    }
  }, l.prototype._handlePointerEnd = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const s = this._dragging, o = Array.from(this.dom.children), r = o.indexOf(s);
    let c = null, m = null;
    for (const p of o) {
      if (p.classList.contains("ashlar-sortable--drop-before")) {
        c = p, m = "before";
        break;
      }
      if (p.classList.contains("ashlar-sortable--drop-after")) {
        c = p, m = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const p of o)
      p.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (s.classList.remove("ashlar-sortable--dragging"), s.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), c && c !== s) {
      m === "before" ? this.dom.insertBefore(s, c) : this.dom.insertBefore(s, c.nextElementSibling);
      const d = Array.from(this.dom.children).indexOf(s);
      I(this.dom, "ashlar-sortable:reordered", {
        item: s,
        oldIndex: r,
        newIndex: d
      });
    }
    this._dragging = null;
  };
  function h(a) {
    const s = a[e];
    if (!s) return;
    const o = a.getAttribute(t) !== "disabled";
    o !== s.isEnabled && (s.isEnabled = o, I(a, o ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: a }));
  }
  z(t, e, l, "ashlar-sortable", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", i = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: s, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: o, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function h(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = a(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const c of [this.available, this.selected])
      for (const m of c.children)
        this._initial.push(m);
    return this.sync(), this._form = r.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  h.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, h.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, h.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, h.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let m = 0; m < r.length; m++)
      this._initial.includes(r[m]) || this._initial.push(r[m]);
    let c = 0;
    for (let m = 0; m < this._initial.length; m++) {
      const p = this._initial[m];
      if (!p.isConnected) continue;
      const d = p.querySelector('input[type="checkbox"]');
      if (!d) continue;
      let f;
      d.checked ? this.max === null || c < this.max ? (f = this.selected, c++) : (d.checked = !1, f = this.available) : f = this.available, f.appendChild(p);
    }
  }, h.prototype._onFormReset = function(r) {
    const c = this;
    setTimeout(function() {
      c._destroyed || r.defaultPrevented || c.sync();
    }, 0);
  }, h.prototype._onChange = function(r) {
    const c = r.target.closest('input[type="checkbox"]');
    if (!c) return;
    const m = c.closest("li");
    if (!m) return;
    const p = m.parentElement;
    if (p !== this.available && p !== this.selected) return;
    if (!this.isEnabled) {
      c.checked = !c.checked;
      return;
    }
    const d = c.checked ? this.selected : this.available;
    if (p === d) return;
    if (d === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      c.checked = !c.checked, I(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: m,
        checkbox: c,
        count: this.selected.children.length
      });
      return;
    }
    const f = { item: m, from: p, to: d, checkbox: c };
    if (W(this.dom, "ashlar-picklist:before-move", f).defaultPrevented) {
      c.checked = !c.checked;
      return;
    }
    const _ = document.activeElement === c;
    d.appendChild(m), _ && c.focus(), I(this.dom, "ashlar-picklist:move", f);
  };
  function a(r) {
    const c = r.getAttribute(i);
    if (c === null || c === "") return null;
    const m = parseInt(c, 10);
    return isNaN(m) || m < 0 ? null : m;
  }
  function s(r) {
    const c = r[e];
    if (!c) return;
    const m = r.getAttribute(t) !== "disabled";
    m !== c.isEnabled && (c.isEnabled = m, I(r, m ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function o(r) {
    const c = r[e];
    c && (c.max = a(r));
  }
  z(t, e, h, "ashlar-picklist", {
    attributes: l
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", i = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function h(m, p, d) {
    return m.getAttribute(p) || d;
  }
  function a(m, p, d) {
    const f = parseFloat(m.getAttribute(p));
    return isNaN(f) || f <= 0 ? d : f;
  }
  function s(m) {
    const p = document.createElement("span");
    return p.setAttribute(i, ""), p.setAttribute("role", "alert"), p.textContent = m, p;
  }
  const o = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: h, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: a, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (m, p) => m.getAttribute(p) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = X(o);
  function c(m) {
    this.dom = m, Q(this, m, r), this.revertTimer = null, this._submitted = !1, this.idleEl = m.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = m.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : m.textContent.trim();
    const p = this;
    return this._onClick = function(d) {
      if (!It(d))
        if (!p.confirming)
          d.preventDefault(), d.stopImmediatePropagation(), p._enterConfirm();
        else {
          if (p._submitted) return;
          p._submitted = !0, p._reset();
        }
    }, m.addEventListener("click", this._onClick), this;
  }
  c.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const m = this.activeEl ? this.activeEl.textContent.trim() : "";
      m && (this.dom.setAttribute("aria-label", m), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const m = this.dom.querySelector("svg.ashlar-icon use");
      m && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = m.getAttribute("href"), m.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(s(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), I(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, c.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const m = this, p = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      m._reset();
    }, p);
  }, c.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const m = this.dom.querySelector("svg.ashlar-icon use");
      m && this.originalIconHref && m.setAttribute("href", this.originalIconHref);
      const p = this.dom.querySelector("[" + i + "]");
      p && p.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, z(t, e, c, "ashlar-confirm", {
    attributes: o
  });
})();
function Wn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function ue(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function Ci(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let i = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(i) && i < n && (i = n), { min: n, max: i };
}
function Vn(t, e) {
  return t < e;
}
function Gn(t, e) {
  return t > e;
}
function Li(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const l = /\[(\d+)\]/g;
    for (let h = 0; h < t.length; h++) {
      const a = t[h];
      if (typeof a != "string") continue;
      l.lastIndex = 0;
      let s;
      for (; (s = l.exec(a)) !== null; ) {
        const o = parseInt(s[1], 10);
        o > n && (n = o);
      }
    }
  }
  const i = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, i) : i;
}
function xi(t) {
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
function qi(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let i = e.length - 1; i >= 0; i--) {
    const l = e[i].slice(1, -1);
    if (l !== "" && !/^\d+$/.test(l))
      return l;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Ii(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const i = "[" + e + "]", l = t.indexOf(i);
  return l === -1 ? t : t.slice(0, l) + "[" + n + "]" + t.slice(l + i.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", i = "data-ashlar-repeater-item", l = "data-ashlar-repeater-add", h = "data-ashlar-repeater-add-for", a = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const s = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: m, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: m, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, o = X(s), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function c(p) {
    this.dom = p, Q(this, p, o), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const d = this;
    return this._onClick = function(f) {
      if (It(f)) return;
      const _ = f.target.closest("[" + l + "]");
      if (_ && d._ownsElement(_)) {
        if (_.disabled) return;
        f.preventDefault(), d.add(null, { focus: !0 });
        return;
      }
      const u = f.target.closest("[" + a + "]");
      if (u && d._ownsElement(u)) {
        if (u.disabled) return;
        f.preventDefault();
        const g = d._resolveItemFromDescendant(u);
        g && d.remove(g, { focusNeighbor: !0 });
      }
    }, p.addEventListener("click", this._onClick), this._onRequestAdd = function(f) {
      if (f.target !== d.dom) return;
      const _ = f.detail || {};
      d.add(_.values !== void 0 ? _.values : null, {
        focus: !!_.focus
      });
    }, this._onRequestRemove = function(f) {
      if (f.target !== d.dom || !f.detail) return;
      const _ = f.detail.item !== void 0 ? f.detail.item : f.detail.index;
      _ != null && d.remove(_, { focusNeighbor: !!f.detail.focusNeighbor });
    }, p.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), p.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(f) {
      f.target === d.listEl && (d.reindex && d._reindexItems(), d._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(f) {
      if (f.target === d.dom) {
        d._handleFill(f.detail);
        return;
      }
      d._form && f.target === d._form && !d.dom.hasAttribute("data-ashlar-fillable") && d._handleFill(f.detail);
    }, p.addEventListener("ashlar-fill", this._onFill), this._form = p.closest("form"), this._form && this._form !== p && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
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
  }), c.prototype._ownsElement = function(p) {
    return !!p && p.closest("[" + t + "]") === this.dom;
  }, c.prototype._getBounds = function() {
    return Ci(this._minRaw, this._maxRaw);
  }, c.prototype._resolveList = function() {
    const p = this.dom.querySelectorAll("[" + n + "]");
    for (let d = 0; d < p.length; d++)
      if (this._ownsElement(p[d])) return p[d];
    return this.dom;
  }, c.prototype._getItems = function() {
    const p = this.listEl.children, d = [], f = this.listEl === this.dom;
    for (let _ = 0; _ < p.length; _++) {
      const u = p[_];
      u.tagName !== "TEMPLATE" && (f && !u.hasAttribute(i) || d.push(u));
    }
    return d;
  }, c.prototype._resolveItemFromDescendant = function(p) {
    let d = p;
    for (; d && d.parentElement !== this.listEl; )
      d = d.parentElement;
    return !d || d.parentElement !== this.listEl || d.tagName === "TEMPLATE" || this.listEl === this.dom && !d.hasAttribute(i) ? null : d;
  }, c.prototype._detectInitialNextIndex = function() {
    const p = this._getItems(), d = [];
    for (let f = 0; f < p.length; f++) {
      const _ = p[f];
      _.hasAttribute(i) || _.setAttribute(i, "");
      const u = _.querySelectorAll("[name]");
      for (let g = 0; g < u.length; g++) {
        const A = u[g].getAttribute("name");
        A && d.push(A);
      }
      this._itemIndices.set(_, f);
    }
    return Li(d, p.length);
  }, c.prototype._cloneRow = function() {
    const p = this.templateName;
    if (p) {
      const f = this.dom.querySelectorAll('template[data-ashlar-template="' + p + '"]');
      for (let _ = 0; _ < f.length; _++)
        if (this._ownsElement(f[_]))
          return f[_].content.cloneNode(!0);
      return et(this.dom, p, "ashlar-repeater");
    }
    const d = this.dom.querySelectorAll("template");
    for (let f = 0; f < d.length; f++)
      if (this._ownsElement(d[f]))
        return d[f].content.cloneNode(!0);
    return an() && console.warn("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, c.prototype._applyTokens = function(p, d) {
    const f = Array.from(p.querySelectorAll("*"));
    f.unshift(p);
    for (let _ = 0; _ < f.length; _++) {
      const u = f[_], g = u.attributes;
      let A = null;
      for (let S = 0; S < g.length; S++) {
        const C = g[S];
        Wn(C.value) && (A || (A = /* @__PURE__ */ new Map()), A.set(C.name, C.value), u.setAttribute(C.name, ue(C.value, d)));
      }
      A && this._attrTemplates.set(u, A), u.id && (!A || !A.has("id")) && document.getElementById(u.id) && u.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const _ = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      for (; _.nextNode(); ) {
        const u = _.currentNode;
        Wn(u.textContent) && (this._textTemplates.set(u, u.textContent), u.textContent = ue(u.textContent, d));
      }
    }
    this._itemIndices.set(p, d);
  }, c.prototype._populateRow = function(p, d) {
    if (d == null) return;
    const f = p.querySelectorAll("input, textarea, select");
    if (typeof d != "object") {
      for (let _ = 0; _ < f.length; _++) {
        const u = f[_];
        if (!(u.type === "hidden" || u.type === "button" || u.type === "submit" || u.type === "file")) {
          u.type === "checkbox" ? u.checked = me(d) : u.value = String(d);
          break;
        }
      }
      return;
    }
    for (let _ = 0; _ < f.length; _++) {
      const u = f[_];
      if (u.type === "button" || u.type === "submit" || u.type === "file") continue;
      const g = u.getAttribute("data-ashlar-fill-as");
      let A = null;
      if (g && g in d)
        A = g;
      else if (u.name && u.name in d)
        A = u.name;
      else if (u.name) {
        const C = qi(u.name);
        C && C in d && (A = C);
      }
      if (A === null) continue;
      const S = d[A];
      if (u.type === "checkbox")
        Array.isArray(S) ? u.checked = S.indexOf(u.value) !== -1 : u.checked = me(S);
      else if (u.type === "radio")
        u.checked = u.value === String(S);
      else if (u.type === "select-multiple" && Array.isArray(S))
        for (let C = 0; C < u.options.length; C++)
          u.options[C].selected = S.indexOf(u.options[C].value) !== -1;
      else
        u.value = S == null ? "" : String(S), u.tagName === "SELECT" && S != null && u.setAttribute("data-ashlar-value", String(S));
    }
    at(p, d);
  }, c.prototype._reindexItems = function() {
    const p = this._getItems();
    for (let d = 0; d < p.length; d++) {
      const f = p[d], _ = this._itemIndices.has(f) ? this._itemIndices.get(f) : d, u = Array.from(f.querySelectorAll("*"));
      u.unshift(f);
      for (let g = 0; g < u.length; g++) {
        const A = u[g], S = this._attrTemplates.get(A);
        if (S)
          S.forEach(function(C, L) {
            A.setAttribute(L, ue(C, d));
          });
        else if (_ !== d) {
          const C = A.getAttribute("name");
          C && C.indexOf("[" + _ + "]") !== -1 && A.setAttribute("name", Ii(C, _, d));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const g = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        for (; g.nextNode(); ) {
          const A = g.currentNode, S = this._textTemplates.get(A);
          S !== void 0 && (A.textContent = ue(S, d));
        }
      }
      this._itemIndices.set(f, d);
    }
    this._nextIndex = p.length, I(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: p.length
    });
  }, c.prototype._getAddTriggers = function() {
    const p = [], d = this.dom.querySelectorAll("[" + l + "]");
    for (let f = 0; f < d.length; f++)
      this._ownsElement(d[f]) && p.push(d[f]);
    if (this.dom.id) {
      const f = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, _ = document.querySelectorAll("[" + h + '="' + f + '"]');
      for (let u = 0; u < _.length; u++)
        p.push(_[u]);
    }
    return p;
  }, c.prototype._snapshotTrigger = function(p) {
    this._triggerSnapshots.has(p) || this._triggerSnapshots.set(p, {
      disabled: p.disabled,
      ariaDisabled: p.getAttribute("aria-disabled")
    });
  }, c.prototype._restoreTrigger = function(p) {
    const d = this._triggerSnapshots.get(p);
    d && (p.disabled = d.disabled, d.ariaDisabled !== null ? p.setAttribute("aria-disabled", d.ariaDisabled) : p.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(p));
  }, c.prototype._syncControls = function() {
    const p = this._getBounds(), d = this._getItems(), f = d.length, _ = Vn(f, p.max), u = Gn(f, p.min), g = this._getAddTriggers();
    for (let A = 0; A < g.length; A++) {
      const S = g[A];
      this._snapshotTrigger(S), S.disabled = !_, _ ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let A = 0; A < d.length; A++) {
      const S = d[A].querySelectorAll("[" + a + "]");
      for (let C = 0; C < S.length; C++) {
        const L = S[C];
        this._ownsElement(L) && (this._snapshotTrigger(L), L.disabled = !u, u ? L.removeAttribute("aria-disabled") : L.setAttribute("aria-disabled", "true"));
      }
    }
  }, c.prototype._ensureMin = function() {
    const p = this._getBounds();
    let d = p.min;
    for (; this._getItems().length < p.min && d-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, c.prototype._handleFill = function(p) {
    if (p == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const d = this.templateName;
    if (!d || !(d in p)) return;
    const f = xi(p[d]);
    if (f === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const _ = this._getBounds(), u = Math.min(f.length, _.max);
    for (let g = 0; g < u; g++)
      this.add(f[g], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, c.prototype._focusFirstControl = function(p) {
    if (!p) return;
    const d = p.querySelector(r);
    d && typeof d.focus == "function" && d.focus();
  }, c.prototype._focusAfterRemove = function(p) {
    const d = this._getItems();
    if (d.length > 0) {
      const _ = d[Math.min(p, d.length - 1)], u = _.querySelector(r) || _.querySelector("[" + a + "]:not(:disabled)");
      if (u && typeof u.focus == "function") {
        u.focus();
        return;
      }
    }
    const f = this._getAddTriggers();
    for (let _ = 0; _ < f.length; _++)
      if (!f[_].disabled && typeof f[_].focus == "function") {
        f[_].focus();
        return;
      }
  }, c.prototype.add = function(p, d) {
    if (this._destroyed) return null;
    const f = d || {}, _ = this._getBounds(), u = this._getItems().length;
    if (!Vn(u, _.max))
      return I(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: _.max,
        count: u
      }), null;
    const g = this.reindex ? u : this._nextIndex;
    if (!f._silent && W(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: g,
      count: u
    }).defaultPrevented)
      return null;
    const A = this._cloneRow();
    if (!A) return null;
    const S = A.firstElementChild;
    return S ? (S.hasAttribute(i) || S.setAttribute(i, ""), this._applyTokens(S, g), this._populateRow(S, p), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, g + 1), this._syncControls(), f.focus && this._focusFirstControl(S), f._silent || I(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: S,
      index: g,
      count: this._getItems().length
    }), S) : null;
  }, c.prototype.remove = function(p, d) {
    if (this._destroyed) return !1;
    const f = d || {}, _ = this._getBounds(), u = this._getItems();
    let g = null, A = -1;
    if (typeof p == "number" ? (A = p, g = u[A] || null) : (g = p, A = u.indexOf(g)), !g || A === -1) return !1;
    if (!f.force && !Gn(u.length, _.min))
      return I(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: _.min,
        count: u.length
      }), !1;
    const S = this._itemIndices.has(g) ? this._itemIndices.get(g) : A;
    if (!f._silent && W(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: g,
      index: S,
      count: u.length
    }).defaultPrevented)
      return !1;
    const C = !!(document.activeElement && g.contains(document.activeElement));
    return g.parentNode && g.parentNode.removeChild(g), this.reindex && !f._skipReindex && this._reindexItems(), this._syncControls(), f.focusNeighbor && C && this._focusAfterRemove(A), f._silent || I(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: g,
      index: S,
      count: this._getItems().length
    }), !0;
  }, c.prototype.clear = function(p) {
    if (this._destroyed) return;
    const d = p || {}, f = this._getItems();
    for (let _ = f.length - 1; _ >= 0 && this.remove(f[_], {
      force: !!d.force,
      _silent: !!d._silent,
      _skipReindex: !0
    }); _--)
      ;
    this.reindex && !d._silent && this._reindexItems(), this._syncControls();
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const p of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(p);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function m(p) {
    const d = p[e];
    d && (d._ensureMin(), d._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(p) {
    if (It(p)) return;
    const d = p.target.closest("[" + h + "]");
    if (!d || d.disabled) return;
    const f = d.getAttribute(h);
    if (!f) return;
    const _ = document.getElementById(f);
    _ && (p.preventDefault(), I(_, "ashlar-repeater:request-add", { focus: !0 }));
  }), z(t, e, c, "ashlar-repeater", {
    attributes: s
  });
})();
function Ri(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Di(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Oi(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function $n(t, e = {}) {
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
function Be(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const l = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (l) return l;
    } catch {
    }
  return t;
}
function Mi(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const i = e instanceof Set ? e : new Set(e || []), l = (n || "").toLowerCase().trim(), h = [];
  for (const [a, s] of Object.entries(t)) {
    const o = a.toLowerCase().trim();
    !i.has(a) && !i.has(o) && (!l || o !== l) && h.push([a, s]);
  }
  return h;
}
function Ni(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const i = n.replace(/\]/g, "").split("[").filter(Boolean);
    let l = t;
    for (let s = 0; s < i.length; s++) {
      if (l == null || typeof l != "object") {
        l = void 0;
        break;
      }
      l = l[i[s]];
    }
    if (l && typeof l == "object" && l[e] !== void 0 && l[e] !== null)
      return String(l[e]);
    const h = `${n}[${e}]`;
    if (t[h] !== void 0 && t[h] !== null)
      return String(t[h]);
    const a = `${n}.${e}`;
    return t[a] !== void 0 && t[a] !== null ? String(t[a]) : "";
  }
  return t[e] !== void 0 && t[e] !== null ? String(t[e]) : "";
}
(function() {
  const t = "data-ashlar-translations", e = "ashlarTranslations";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-translations": { type: "marker", description: "Mounts multi-language translation coordinator on form container" },
    "data-ashlar-translations-default": { prop: "defaultLang", read: G, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ashlar-translations-placeholder": { prop: "placeholderLabel", read: G, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ashlar-translations-remove-label": { prop: "removeLabel", read: G, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: pn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, i = X(n);
  function l(h) {
    this.dom = h, Q(this, h, i), this.dict = hn(h, "data-ashlar-translations-dict"), this.locale = J(h), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = h.querySelector("[data-ashlar-translations-active]"), this.menuEl = h.querySelector("[data-ashlar-translations-menu]") || h.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = $n(this._localesRaw, {}), this._applyDefaultLang();
    const a = this;
    return this.menuEl && (this._boundMenuClick = function(s) {
      if (It(s)) return;
      const o = s.target.closest("button[data-ashlar-translations-lang]");
      if (!o || !a.menuEl.contains(o)) return;
      s.preventDefault(), s.stopPropagation();
      const r = o.getAttribute("data-ashlar-translations-lang");
      a.menuEl.getAttribute("data-ashlar-toggle") === "open" && a.menuEl.setAttribute("data-ashlar-toggle", "close"), r && a.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(s) {
      if (It(s)) return;
      const o = s.target.closest("button");
      if (!o || !a.badgesEl.contains(o)) return;
      const r = o.closest("[data-ashlar-translations-lang]"), c = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      c && (s.preventDefault(), s.stopPropagation(), a.removeLanguage(c));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(s) {
      s.detail && s.detail.lang && a.addLanguage(s.detail.lang, s.detail.values);
    }, this._onRequestRemove = function(s) {
      s.detail && s.detail.lang && a.removeLanguage(s.detail.lang);
    }, h.addEventListener("ashlar-translations:request-add", this._onRequestAdd), h.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(s) {
      if (s.target !== a.dom || (a._clearLanguages(), !s.detail)) return;
      const o = $n(s.detail.trans);
      for (const r of Object.keys(o))
        a.addLanguage(r, o[r]);
    }, h.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  l.prototype._applyDefaultLangToWrapper = function(h) {
    if (!this.defaultLang || !h) return;
    const a = h.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const s of a)
      s.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(s);
  }, l.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const h = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const a of h)
      this._applyDefaultLangToWrapper(a);
  }, l.prototype._cloneForWrapper = function(h, a, s) {
    if (!h || !a || h.querySelector('[data-ashlar-translatable-lang="' + a + '"]')) return;
    const o = h.getAttribute("data-ashlar-translatable"), r = h.getAttribute("data-ashlar-translations-prefix") || "", c = h.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || h.querySelector("input, textarea, select");
    if (!c) return;
    const m = Be(a, this.locales, this.locale), p = this.dict && this.dict.placeholder || this.placeholderLabel, d = Di(p, m), f = c.cloneNode(c.tagName === "SELECT");
    f.name = Ri(o, a, r), f.value = s ? Ni(s, o, r) : "", f.removeAttribute("id"), "placeholder" in f && (f.placeholder = d), f.setAttribute("aria-label", d), f.setAttribute("data-ashlar-translatable-lang", a);
    const _ = h.querySelectorAll("[data-ashlar-translatable-lang]"), u = _.length > 0 ? _[_.length - 1] : c;
    u.parentNode.insertBefore(f, u.nextSibling), this._clonedFields.add(f);
  }, l.prototype._syncWrapper = function(h) {
    if (h) {
      this._applyDefaultLangToWrapper(h);
      for (const a of this.activeLanguages)
        this._cloneForWrapper(h, a, null);
    }
  }, l.prototype._onSubtreeChange = function(h) {
    if (!(!h || !h.addedNodes || !h.addedNodes.length))
      for (let a = 0; a < h.addedNodes.length; a++) {
        const s = h.addedNodes[a];
        if (s.nodeType === 1 && (s.matches && s.matches("[data-ashlar-translatable]") && this._syncWrapper(s), s.querySelectorAll)) {
          const o = s.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < o.length; r++)
            this._syncWrapper(o[r]);
        }
      }
  }, l.prototype._detectExisting = function() {
    const h = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const a of h) {
      const s = a.getAttribute("data-ashlar-translatable-lang");
      s && s !== this.defaultLang && this.activeLanguages.add(s);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, l.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const h = Mi(this.locales, this.activeLanguages, this.defaultLang);
    for (let s = 0; s < h.length; s++) {
      const [o, r] = h[s], c = et(this.dom, "ashlar-translations-menu-item") || ge("ashlar-translations-menu-item", "ashlar-translations");
      if (!c) return;
      const m = c.querySelector("[data-ashlar-translations-lang]");
      m && (m.setAttribute("data-ashlar-translations-lang", o), m.textContent = r, this.menuEl.appendChild(c));
    }
    const a = this.dom.querySelector("[data-ashlar-translations-add]");
    a && (this._triggerHiddenSnapshots.has(a) || this._triggerHiddenSnapshots.set(a, a.hidden), a.hidden = h.length === 0);
  }, l.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const h = this, a = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(s) {
      const o = et(h.dom, "ashlar-translations-badge") || ge("ashlar-translations-badge", "ashlar-translations");
      if (!o) return;
      const r = o.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", s);
      const c = Be(s, h.locales, h.locale), m = r.querySelector("span");
      m && (m.textContent = c);
      const p = r.querySelector("button");
      p && p.setAttribute("aria-label", Oi(a, c)), h.badgesEl.appendChild(o);
    });
  }, l.prototype._removeLanguageFields = function(h) {
    const a = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + h + '"]');
    for (const s of a)
      this._clonedFields.delete(s), s.parentNode.removeChild(s);
    this.activeLanguages.delete(h);
  }, l.prototype._clearLanguages = function() {
    for (const h of Array.from(this.activeLanguages))
      this._removeLanguageFields(h);
    this._updateDropdown(), this._updateBadges();
  }, l.prototype.addLanguage = function(h, a) {
    if (!h || h === this.defaultLang || this.activeLanguages.has(h)) return;
    const s = Be(h, this.locales, this.locale);
    if (W(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: h,
      langName: s
    }).defaultPrevented) return;
    this.activeLanguages.add(h), a = a || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const c of r)
      this._cloneForWrapper(c, h, a);
    this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: h,
      langName: s
    });
  }, l.prototype.sync = function() {
    const h = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const a of h)
      this._syncWrapper(a);
  }, l.prototype.removeLanguage = function(h) {
    !h || h === this.defaultLang || !this.activeLanguages.has(h) || W(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: h
    }).defaultPrevented || (this._removeLanguageFields(h), this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: h
    }));
  }, l.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, l.prototype.hasLanguage = function(h) {
    return this.activeLanguages.has(h);
  }, l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const a of this._clonedFields)
      a.parentNode && a.parentNode.removeChild(a);
    this._clonedFields.clear();
    for (const a of this._flaggedOriginals)
      a.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const h = this.dom.querySelector("[data-ashlar-translations-add]");
    h && this._triggerHiddenSnapshots.has(h) && (h.hidden = this._triggerHiddenSnapshots.get(h), this._triggerHiddenSnapshots.delete(h)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, z(t, e, l, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(h, a) {
      h[e] && h[e]._onSubtreeChange(a);
    }
  });
})();
const Fi = "ashlar-autosave:", Pi = 1e3;
function Bi(t, e) {
  return e ? Fi + (t || "") + ":" + e : null;
}
function Hi(t, e = Pi) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", i = "data-ashlar-autosave-debounce-input", l = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const h = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function a(o) {
    const r = o.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function s(o) {
    const c = o.getAttribute(t) || o.id, m = Bi(window.location.pathname, c);
    if (!m) {
      console.warn("ashlar-autosave: form needs an id or data-ashlar-autosave value", o);
      return;
    }
    this.dom = o, this.key = m;
    let p = null;
    function d() {
      const g = on(o, { exclude: l });
      try {
        localStorage.setItem(m, JSON.stringify(g));
      } catch {
        return;
      }
      I(o, "ashlar-autosave:saved", { target: o, data: g });
    }
    function f() {
      let g;
      try {
        g = localStorage.getItem(m);
      } catch {
        return;
      }
      if (!g) return;
      let A;
      try {
        A = JSON.parse(g);
      } catch {
        return;
      }
      if (W(o, "ashlar-autosave:before-restore", { target: o, data: A }).defaultPrevented) return;
      const C = ln(o, A);
      for (let L = 0; L < C.length; L++)
        C[L].dispatchEvent(new Event("input", { bubbles: !0 })), C[L].dispatchEvent(new Event("change", { bubbles: !0 }));
      I(o, "ashlar-autosave:restored", { target: o, data: A });
    }
    function _() {
      try {
        localStorage.removeItem(m);
      } catch {
        return;
      }
      I(o, "ashlar-autosave:cleared", { target: o });
    }
    this._onFocusout = function(g) {
      const A = g.target;
      a(A) && A.name && !A.matches(l) && d();
    }, this._onChange = function(g) {
      const A = g.target;
      a(A) && A.name && !A.matches(l) && d();
    }, this._onSubmit = function() {
      _();
    }, this._onReset = function() {
      _();
    }, this._onClearClick = function(g) {
      g.target.closest("[" + n + "]") && _();
    }, o.addEventListener("focusout", this._onFocusout), o.addEventListener("change", this._onChange), o.addEventListener("submit", this._onSubmit), o.addEventListener("reset", this._onReset), o.addEventListener("click", this._onClearClick);
    const u = Hi(o.getAttribute(i));
    return u > 0 && (this._onInput = function(g) {
      const A = g.target;
      !a(A) || !A.name || A.matches(l) || (p !== null && clearTimeout(p), p = setTimeout(d, u));
    }, o.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return p;
    }, f(), this;
  }
  s.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const o = this._getInputTimer();
        o !== null && clearTimeout(o);
      }
      delete this.dom[e];
    }
  }, z(t, e, s, "ashlar-autosave", {
    attributes: h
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
  }, i = {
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
  }, l = {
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
  }, h = /^(?:https?:|mailto:|\/|#)/i;
  function a(L) {
    return h.test(String(L ?? "").replace(/[\u0000-\u0020\u007f]/g, ""));
  }
  const s = {
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough"
  }, o = {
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
  function m(L) {
    return !!(s[L] || o[L] || r[L] || L === "link");
  }
  function p(L) {
    this.dom = L;
    const y = this;
    if (this._textarea = L.querySelector("textarea"), !this._textarea)
      return console.warn("[ashlar-editor] No <textarea> found inside", L), this;
    const w = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), w && this._surface.setAttribute("data-ashlar-placeholder", w);
    const E = this._textarea.id;
    if (E) {
      const k = L.querySelector('label[for="' + E + '"]');
      k && (k.id || (k.id = E + "-label"), this._surface.setAttribute("aria-labelledby", k.id));
    }
    this._surface.id = E ? E + "-surface" : "ashlar-editor-surface-" + ++c;
    const v = this._textarea.value.trim();
    v && this._setSurfaceHTML(v) && this._syncToTextarea();
    const b = L.querySelector('[role="toolbar"]');
    if (b && b.nextSibling ? L.insertBefore(this._surface, b.nextSibling) : L.appendChild(this._surface), b) {
      b.setAttribute("aria-controls", this._surface.id);
      const k = b.querySelectorAll("[data-ashlar-editor-action]");
      for (let x = 0; x < k.length; x++) {
        const q = k[x].getAttribute("data-ashlar-editor-action");
        m(q) && k[x].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      y._syncToTextarea(), I(y.dom, "ashlar-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      });
    }, this._onMousedownToolbar = function(k) {
      k.target.closest("[data-ashlar-editor-action]") && k.preventDefault();
    }, this._onClickToolbar = function(k) {
      const x = k.target.closest("[data-ashlar-editor-action]");
      if (!x) return;
      const q = x.getAttribute("data-ashlar-editor-action");
      y._execAction(q);
    }, this._onPaste = function(k) {
      _(y, k);
    }, this._onKeydown = function(k) {
      S(y, k);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      y._rafSelection || (y._rafSelection = requestAnimationFrame(function() {
        y._rafSelection = null, document.contains(y._surface) && y._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      y._listeningSelection || (y._listeningSelection = !0, document.addEventListener("selectionchange", y._onSelectionChange));
    }, this._detachSelection = function() {
      y._listeningSelection && (y._listeningSelection = !1, document.removeEventListener("selectionchange", y._onSelectionChange)), y._rafSelection && (cancelAnimationFrame(y._rafSelection), y._rafSelection = null);
    }, this._onFocus = function() {
      y._attachSelection(), y._updateActiveStates(), I(y.dom, "ashlar-editor:focus", { target: y.dom });
    }, this._onBlur = function() {
      y._detachSelection(), y._syncToTextarea(), I(y.dom, "ashlar-editor:blur", { target: y.dom });
    }, this._onTextareaInput = function() {
      const k = y._surface.innerHTML;
      y._setSurfaceHTML(y._textarea.value) && y._syncToTextarea(), y._surface.innerHTML !== k && I(y.dom, "ashlar-editor:changed", {
        html: y._surface.innerHTML,
        target: y.dom
      });
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), b && (b.addEventListener("mousedown", this._onMousedownToolbar), b.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(k) {
      const x = k.detail && k.detail.html;
      x !== void 0 && (y._setSurfaceHTML(x), y._syncToTextarea(), I(y.dom, "ashlar-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      }));
    }, L.addEventListener("ashlar-editor:set-content", this._onSetContent);
    const T = this._textarea.form;
    return T && (this._onFormReset = function() {
      setTimeout(function() {
        y._setSurfaceHTML(y._textarea.value) && y._syncToTextarea(), I(L, "ashlar-editor:changed", {
          html: y._surface.innerHTML,
          target: L
        });
      }, 0);
    }, T.addEventListener("reset", this._onFormReset)), this;
  }
  p.prototype._setSurfaceHTML = function(L) {
    const y = [], w = g(L == null ? "" : String(L), y);
    return this._surface.innerHTML !== w && (this._surface.innerHTML = w), y.length && yt(this.dom) && console.warn("[ashlar-editor] Sanitizer removed: " + y.join(", "), this.dom), y.length > 0;
  }, p.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, p.prototype._execAction = function(L) {
    if (!(!L || W(this.dom, "ashlar-editor:before-change", {
      action: L,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), s[L])
        document.execCommand(s[L], !1, null);
      else if (o[L]) {
        const w = o[L], E = d(this._surface);
        E && E.toLowerCase() === w ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + w + ">");
      } else r[L] ? document.execCommand(r[L], !1, null) : L === "link" ? C(this) : L === "unlink" ? document.execCommand("unlink", !1, null) : L === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, p.prototype._updateActiveStates = function() {
    const L = this.dom.querySelector('[role="toolbar"]');
    if (!L) return;
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return;
    const w = y.anchorNode;
    if (!w || !this._surface.contains(w)) return;
    const E = L.querySelectorAll("[data-ashlar-editor-action]");
    for (let v = 0; v < E.length; v++) {
      const b = E[v], T = b.getAttribute("data-ashlar-editor-action");
      let k = !1;
      if (s[T])
        try {
          k = document.queryCommandState(s[T]);
        } catch {
        }
      else if (o[T]) {
        const x = d(this._surface);
        k = x && x.toLowerCase() === o[T];
      } else if (r[T])
        try {
          k = document.queryCommandState(r[T]);
        } catch {
        }
      else T === "link" && (k = !!f(y.anchorNode, "A", this._surface));
      if (m(T)) {
        const x = String(k);
        b.getAttribute("aria-pressed") !== x && b.setAttribute("aria-pressed", x);
      }
      k ? b.classList.contains("ashlar-editor-active") || b.classList.add("ashlar-editor-active") : b.classList.contains("ashlar-editor-active") && b.classList.remove("ashlar-editor-active");
    }
  }, p.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, p.prototype.setHTML = function(L) {
    this._surface && (this._setSurfaceHTML(L), this._syncToTextarea(), I(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const L = this.dom.querySelector('[role="toolbar"]');
    L && (L.removeEventListener("mousedown", this._onMousedownToolbar), L.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent);
    const y = this._textarea ? this._textarea.form : null;
    if (y && this._onFormReset && y.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const w = this.dom.querySelector(".ashlar-editor__link-popover");
      w && w.remove();
    }
    delete this.dom[e];
  };
  function d(L) {
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return null;
    let w = y.anchorNode;
    if (!w) return null;
    for (; w && w !== L; ) {
      if (w.nodeType === 1) {
        const E = w.tagName;
        if (E === "H2" || E === "H3" || E === "H4" || E === "BLOCKQUOTE" || E === "PRE" || E === "P")
          return E;
      }
      w = w.parentNode;
    }
    return null;
  }
  function f(L, y, w) {
    for (; L && L !== w; ) {
      if (L.nodeType === 1 && L.tagName === y)
        return L;
      L = L.parentNode;
    }
    return null;
  }
  function _(L, y) {
    y.preventDefault();
    let w = "";
    if (y.clipboardData && (w = y.clipboardData.getData("text/html"), !w)) {
      const v = y.clipboardData.getData("text/plain");
      v && (w = v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), w = "<p>" + w + "</p>");
    }
    if (!w) return;
    const E = g(w);
    E && document.execCommand("insertHTML", !1, E);
  }
  function u(L, y) {
    L && L.indexOf(y) === -1 && L.push(y);
  }
  function g(L, y) {
    const w = document.createElement("template");
    return w.innerHTML = L, A(w.content, y), w.innerHTML;
  }
  function A(L, y) {
    const w = Array.from(L.childNodes);
    for (let E = 0; E < w.length; E++) {
      const v = w[E];
      if (v.nodeType === 3) continue;
      if (v.nodeType !== 1) {
        L.removeChild(v);
        continue;
      }
      const b = v.tagName, T = b.toLowerCase();
      if (v.namespaceURI !== "http://www.w3.org/1999/xhtml" || l[b]) {
        u(y, T), L.removeChild(v);
        continue;
      }
      if (i[b]) {
        const k = Array.from(v.attributes);
        for (let x = 0; x < k.length; x++) {
          const q = k[x].name;
          if (b === "A" && q === "href") {
            const D = v.getAttribute("href") || "";
            a(D) || (u(y, "a[href]"), v.removeAttribute("href"));
          } else {
            if (b === "A" && q === "rel" && v.getAttribute("rel") === "noopener noreferrer")
              continue;
            u(y, T + "[" + q + "]"), v.removeAttribute(q);
          }
        }
        b === "A" && v.setAttribute("rel", "noopener noreferrer"), A(v, y);
      } else {
        for (A(v, y), u(y, T); v.firstChild; )
          L.insertBefore(v.firstChild, v);
        L.removeChild(v);
      }
    }
  }
  function S(L, y) {
    if (!(y.ctrlKey || y.metaKey)) return;
    let w = null;
    switch (y.key.toLowerCase()) {
      case "b":
        w = "bold";
        break;
      case "i":
        w = "italic";
        break;
      case "u":
        w = "underline";
        break;
      case "k":
        w = "link";
        break;
    }
    w && (y.preventDefault(), L._execAction(w));
  }
  function C(L) {
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return;
    const w = f(y.anchorNode, "A", L._surface), E = y.getRangeAt(0).cloneRange();
    L._closeLinkPopover && L._closeLinkPopover();
    const v = et(L.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!v) return;
    const b = v.firstElementChild;
    if (!b) return;
    const T = b.querySelector('input[type="url"]'), k = b.querySelector('[data-ashlar-editor-action="confirm-link"]'), x = b.querySelector('[data-ashlar-editor-action="cancel-link"]');
    w && (T.value = w.getAttribute("href") || "");
    const q = L.dom.querySelector('[role="toolbar"]');
    q ? q.after(b) : L.dom.insertBefore(b, L._surface), T.focus();
    function D() {
      const H = window.getSelection();
      H.removeAllRanges(), H.addRange(E);
    }
    function O() {
      document.removeEventListener("mousedown", B), L._closeLinkPopover = null, b.remove();
    }
    function F() {
      const H = T.value.trim();
      if (O(), D(), L._surface.focus(), !(H && !a(H)))
        if (H)
          if (w)
            w.setAttribute("href", H), w.setAttribute("rel", "noopener noreferrer"), L._syncToTextarea(), I(L.dom, "ashlar-editor:changed", {
              html: L._textarea.value,
              target: L.dom
            });
          else {
            document.execCommand("createLink", !1, H);
            const $ = window.getSelection();
            if ($ && $.anchorNode) {
              const Y = f($.anchorNode, "A", L._surface);
              Y && (Y.setAttribute("rel", "noopener noreferrer"), L._syncToTextarea());
            }
          }
        else w && document.execCommand("unlink", !1, null);
    }
    function P() {
      O(), D(), L._surface.focus();
    }
    function K() {
      O();
    }
    function B(H) {
      const $ = L.dom.contains(H.target) && H.target.closest('[data-ashlar-editor-action="link"]');
      !b.contains(H.target) && !$ && K();
    }
    L._closeLinkPopover = O, k.addEventListener("click", F), x.addEventListener("click", P), T.addEventListener("keydown", function(H) {
      H.key === "Enter" ? (H.preventDefault(), F()) : H.key === "Escape" && (H.preventDefault(), P());
    }), document.addEventListener("mousedown", B);
  }
  z(t, e, p, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(i) {
    const l = {}, h = i.dataset;
    for (const a in h) {
      if (!a.startsWith("ashlarFill") || t[a]) continue;
      const s = a.slice(10);
      s && (l[s.charAt(0).toLowerCase() + s.slice(1)] = h[a]);
    }
    return l;
  }
  function n(i, l) {
    const h = window.CSS && CSS.escape ? CSS.escape(l) : l, a = document.querySelectorAll('[data-ashlar-fill-id="' + h + '"]');
    if (a.length === 0) return null;
    for (let s = 0; s < a.length; s++) {
      const o = a[s].getAttribute("data-ashlar-fill-form");
      if (o) {
        const r = document.getElementById(o);
        if (r && i.contains(r)) return a[s];
      }
    }
    return a[0];
  }
  document.addEventListener("click", function(i) {
    if (i.ctrlKey || i.metaKey || i.button === 1) return;
    const l = i.target.closest("[data-ashlar-fill-form]");
    if (!l) return;
    const h = l.getAttribute("data-ashlar-fill-form"), a = document.getElementById(h);
    if (!a) return;
    const s = e(l), o = Object.keys(s).length > 0;
    window.Ashlar.ashlarFill(a, o ? s : null);
  }), document.addEventListener("ashlar-fill:request", function(i) {
    const l = i.detail;
    if (!l) return;
    const h = i.target, a = l.id;
    if (a == null) {
      window.Ashlar.ashlarFill(h, null);
      return;
    }
    const s = n(h, a);
    if (!s) return;
    const o = e(s);
    window.Ashlar.ashlarFill(h, o);
  });
})();
function Ui(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", i = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${i}+`, "g"), n).replace(new RegExp(`^${i}+|${i}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: G, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, i = X(n), l = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function h(a) {
    if (a.tagName !== "INPUT")
      return console.warn("[ashlar-slug] Can only be applied to <input>, got:", a.tagName), this;
    const s = a.form;
    if (!s)
      return console.warn("[ashlar-slug] Slug input is not inside a <form>:", a), this;
    Q(this, a, i);
    const o = s.elements[this.sourceName];
    if (!o)
      return console.warn('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', a), this;
    if (typeof o.addEventListener != "function")
      return console.warn('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', a), this;
    this.dom = a, this.form = s, this.source = o, this._pristine = a.value === "", this._mirroring = !1;
    const r = this;
    return cn(a, l, {
      get: function() {
        return l.get.call(a);
      },
      set: function(c) {
        l.set.call(a, c), r._mirroring || (r._pristine = c === "" || c === null || c === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = r.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        r._pristine = r.dom.value === "";
      }, 0);
    }, o.addEventListener("input", this._onSource), a.addEventListener("input", this._onSlug), s.addEventListener("reset", this._onFormReset), this._pristine && o.value && o.value.trim() !== "" && this._mirror(), this;
  }
  h.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = Ui(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, h.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", l), delete this.dom[e]);
  }, z(t, e, h, "ashlar-slug", {
    attributes: n
  });
})();
function Ki(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), i = t.getTime(), l = Math.floor((i - n) / 1e3), h = Math.abs(l);
  return h < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : h < 60 ? { value: l, unit: "second", isOlderThanMonth: !1 } : h < 3600 ? { value: Math.round(l / 60), unit: "minute", isOlderThanMonth: !1 } : h < 86400 ? { value: Math.round(l / 3600), unit: "hour", isOlderThanMonth: !1 } : h < 604800 ? { value: Math.round(l / 86400), unit: "day", isOlderThanMonth: !1 } : h < 2592e3 ? { value: Math.round(l / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(l / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function he(t, e, n = /* @__PURE__ */ new Date()) {
  switch (t) {
    case "full":
      return { dateStyle: "long", timeStyle: "short" };
    case "date":
      return { dateStyle: "medium" };
    case "time":
      return { timeStyle: "short" };
    case "short":
    default: {
      const i = { month: "short", day: "numeric" };
      return e && e.getFullYear() !== n.getFullYear() && (i.year = "numeric"), i;
    }
  }
}
(function() {
  const t = "data-ashlar-time", e = "ashlarTime";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: w, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: w, description: "BCP 47 language tag override for time formatting" }
  }, i = {}, l = {};
  function h(b) {
    return b.getAttribute("data-ashlar-time-locale") || J(b);
  }
  function a(b, T) {
    const k = (b || "") + "|" + JSON.stringify(T);
    return i[k] || (i[k] = new Intl.DateTimeFormat(b, T)), i[k];
  }
  function s(b) {
    const T = b || "";
    return l[T] || (l[T] = new Intl.RelativeTimeFormat(b, { numeric: "auto", style: "narrow" })), l[T];
  }
  const o = /* @__PURE__ */ new Set();
  let r = null;
  function c() {
    r || (r = setInterval(p, 6e4));
  }
  function m() {
    r && (clearInterval(r), r = null);
  }
  function p() {
    for (const b of o) {
      if (!document.body.contains(b.dom)) {
        o.delete(b);
        continue;
      }
      A(b);
    }
    o.size === 0 && m();
  }
  function d(b, T) {
    const k = Ct(T), x = (T || "").toLowerCase().split("-")[0], q = a(T, he("full", b)), D = q.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && D !== x && k.monthsLong) {
      const O = k.monthsLong[b.getMonth()], F = b.getDate(), P = b.getFullYear(), K = String(b.getHours()).padStart(2, "0"), B = String(b.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${K}:${B}`;
    }
    return q.format(b);
  }
  function f(b, T) {
    const k = he("short", b), x = Ct(T), q = (T || "").toLowerCase().split("-")[0], D = a(T, k), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (x && O !== q && x.monthsShort) {
      const F = x.monthsShort[b.getMonth()], P = b.getDate(), K = k.year ? " " + b.getFullYear() : "";
      return `${P} ${F}${K}`;
    }
    return D.format(b);
  }
  function _(b, T) {
    return a(T, he("date", b)).format(b);
  }
  function u(b, T) {
    return a(T, he("time", b)).format(b);
  }
  function g(b, T) {
    const k = Ki(b);
    return k.isOlderThanMonth ? f(b, T) : s(T).format(k.value, k.unit);
  }
  function A(b) {
    const T = b.dom.getAttribute("datetime");
    if (!T) return;
    const k = rt(T);
    if (!k) return;
    const x = b.dom.getAttribute(t) || "short", q = h(b.dom);
    let D;
    switch (x) {
      case "relative":
        D = g(k, q);
        break;
      case "full":
        D = d(k, q);
        break;
      case "date":
        D = _(k, q);
        break;
      case "time":
        D = u(k, q);
        break;
      default:
        D = f(k, q);
        break;
    }
    b._formattedText = D, b.dom.textContent !== D && (b.dom.textContent = D), x !== "full" && (b.dom.title = d(k, q));
  }
  const S = /* @__PURE__ */ new Set();
  let C = !1;
  function L() {
    zt(), !C && (C = !0, document.addEventListener("ashlar-core:locale-change", function() {
      S.forEach(function(b) {
        A(b);
      });
    }));
  }
  function y(b) {
    return this.dom = b, S.add(this), L(), A(this), b.getAttribute(t) === "relative" && (o.add(this), c()), this;
  }
  y.prototype.render = function() {
    A(this);
  }, y.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), o.delete(this), o.size === 0 && m(), delete this.dom[e];
  };
  function w(b) {
    const T = b[e];
    if (!T) return;
    b.getAttribute(t) === "relative" ? (o.add(T), c()) : (o.delete(T), o.size === 0 && m()), A(T);
  }
  function E(b) {
    b.nodeType === 1 && b.hasAttribute && b.hasAttribute(t) && b[e] && A(b[e]);
  }
  function v(b) {
    const T = b[e];
    T && b.textContent !== T._formattedText && A(T);
  }
  z(t, e, y, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: w,
    onSubtreeChange: v,
    onInit: E
  });
})();
function zi(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: i, direction: l } = e, h = l === "desc", a = t.map((o) => o ? o[i] : void 0), s = Ce(a);
  return [...t].sort((o, r) => {
    const c = o ? o[i] : void 0, m = r ? r[i] : void 0, p = Le(c, m, s, n);
    return h ? -p : p;
  });
}
function ia(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((i) => Array.isArray(e[i]) && e[i].length > 0);
  return n.length ? t.filter((i) => i ? n.every((l) => yn(i[l], e[l])) : !1) : t;
}
function ji(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const i = Je(e);
  return i.length ? t.filter((l) => l ? i.every(
    (h) => n.some((a) => {
      const s = l[a];
      return s != null && Dr(String(s), [h]);
    })
  ) : !1) : t;
}
function Wi(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const i = t.map((h) => h && h[e] != null ? parseFloat(h[e]) : NaN).filter((h) => Number.isFinite(h)), l = i.reduce((h, a) => h + a, 0);
  return n === "sum" ? l : n === "avg" && i.length ? l / i.length : 0;
}
function Vi(t, e = {}, n = [], i) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const l = t.length;
  let h = t;
  e.filters && (h = ia(h, e.filters)), e.search && (h = ji(h, e.search, n));
  const a = h.length;
  if (e.sort && (h = zi(h, e.sort, i)), e.offset || e.limit) {
    const s = e.offset || 0, o = e.limit || h.length;
    h = h.slice(s, s + o);
  }
  return { records: h, total: l, filtered: a };
}
function Gi(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const i = { ...n };
    for (const [l, h] of Object.entries(e))
      if (typeof h == "function")
        try {
          i[l] = h(n);
        } catch {
          i[l] = void 0;
        }
    return i;
  });
}
function $i(t, e, n, i = "_meta") {
  if (!Array.isArray(t) || !t.includes(i)) return !0;
  for (const l of Object.keys(e || {})) {
    if (!t.includes(l)) return !0;
    const h = e[l] && e[l].indexes || [], a = n && n[l] || [];
    if (h.some((s) => !a.includes(s))) return !0;
  }
  return !1;
}
function Qn(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function Qi(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const i = /* @__PURE__ */ new Map();
    for (const l of n) {
      const h = l == null ? void 0 : l.id;
      if (typeof h != "string" && typeof h != "number") return null;
      i.set(h, l);
    }
    return Array.from(i.values()).sort((l, h) => typeof l.id != typeof h.id ? typeof l.id == "number" ? -1 : 1 : l.id < h.id ? -1 : l.id > h.id ? 1 : 0);
  } catch {
    return null;
  }
}
function Xi({ name: t, getIdb: e, getRequiredStores: n, metaStore: i, onBlocked: l, warn: h }) {
  let a = null, s = null;
  function o(c) {
    const m = () => {
      a === c && (a = null, s = null);
    };
    c.onversionchange = () => {
      c.close(), m();
    }, c.onclose = m, a = c;
  }
  function r() {
    if (a) return Promise.resolve(a);
    if (s) return s;
    const c = e();
    if (!c)
      return h("[ashlar-data-store] IndexedDB is not available in this environment"), Promise.resolve(null);
    let m;
    try {
      m = c.open(t);
    } catch {
      return h("[ashlar-data-store] IndexedDB open failed"), Promise.resolve(null);
    }
    const p = new Promise((d) => {
      const f = (g) => {
        s === p && (s = null), h(g), d(null);
      }, _ = n(), u = Object.keys(_);
      m.onerror = () => f("[ashlar-data-store] IndexedDB open failed"), m.onsuccess = (g) => {
        const A = g.target.result, S = Array.from(A.objectStoreNames), C = u.filter((T) => S.includes(T));
        let L = {};
        if (C.length > 0) {
          const T = A.transaction(C, "readonly");
          for (const k of C)
            L[k] = Array.from(T.objectStore(k).indexNames);
        }
        if (!$i(S, _, L, i))
          return o(A), d(A);
        const w = A.version;
        A.close();
        const E = c.open(t, w + 1);
        let v = !1, b = null;
        E.onblocked = () => {
          h("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), l(), b || (b = setTimeout(() => {
            v || (v = !0, f("[ashlar-data-store] Database upgrade timed out while blocked"));
          }, 5e3));
        }, E.onerror = () => {
          v || (b && clearTimeout(b), v = !0, f("[ashlar-data-store] Database upgrade failed"));
        }, E.onupgradeneeded = (T) => {
          const k = T.target.result, x = T.target.transaction;
          k.objectStoreNames.contains(i) || k.createObjectStore(i, { keyPath: "key" });
          for (const q of u)
            if (k.objectStoreNames.contains(q)) {
              const D = x.objectStore(q);
              for (const O of _[q].indexes)
                D.indexNames.contains(O) || D.createIndex(O, O, { unique: !1 });
            } else {
              const D = k.createObjectStore(q, { keyPath: "id" });
              for (const O of _[q].indexes)
                D.createIndex(O, O, { unique: !1 });
            }
        }, E.onsuccess = (T) => {
          if (v) {
            T.target.result && T.target.result.close();
            return;
          }
          b && clearTimeout(b), v = !0;
          const k = T.target.result;
          o(k), d(k);
        };
      };
    });
    return s = p, p;
  }
  return { get: r };
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(R, M, N) {
    const j = R.getAttribute(M);
    if (j === "never" || j === "-1") return -1;
    const U = parseInt(j, 10);
    return isNaN(U) ? N : U;
  }
  const i = {
    "data-ashlar-data-store": { type: "marker", effect: An, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-indexes": { type: "list", effect: An, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: fn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Tt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, l = X(i), h = "ashlar_data_store", a = "_meta", s = "1.0", o = /* @__PURE__ */ Object.create(null);
  function r(R) {
    R && R.name === "QuotaExceededError" && I(document, "ashlar-data-store:quota-exceeded", { error: R });
  }
  function c() {
    const R = {};
    for (const M of document.querySelectorAll(`[${t}]`)) {
      const N = M.id;
      if (N) {
        const j = M.getAttribute("data-ashlar-data-store-indexes") || "";
        R[N] = {
          indexes: j.split(",").map((U) => U.trim()).filter(Boolean)
        };
      }
    }
    return R;
  }
  const m = Xi({
    name: h,
    getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
    getRequiredStores: c,
    metaStore: a,
    onBlocked: () => I(document, "ashlar-data-store:blocked", { db: h }),
    warn: (R) => console.warn(R)
  }), p = () => m.get();
  async function d(R) {
    if (!ce() || !R) return R;
    const M = { ...R }, N = M.id, j = await Ia(M);
    return !j || !j.encrypted ? R : {
      ...j,
      id: N
    };
  }
  async function f(R) {
    return !R || !R.encrypted || !ce() ? R : Ra(R, { silent: !0 });
  }
  const _ = (R, M) => p().then((N) => N ? N.transaction(R, M).objectStore(R) : null);
  function u(R) {
    return new Promise((M, N) => {
      R.onsuccess = () => M(R.result), R.onerror = () => N(R.error);
    });
  }
  const g = (R) => _(R, "readonly").then((M) => M ? u(M.getAll()) : []).then((M) => ce() ? Promise.all(M.map((N) => f(N))) : M), A = (R) => {
    if (typeof R == "string" && R.trim() !== "") {
      const M = Number(R);
      return Number.isFinite(M) && String(M) === R.trim() ? M : void 0;
    }
    if (typeof R == "number" && Number.isFinite(R)) return String(R);
  }, S = (R, M) => _(R, "readonly").then((N) => N ? u(N.get(M)).then((j) => {
    if (j !== void 0) return j;
    const U = A(M);
    return U === void 0 ? null : u(N.get(U));
  }) : null).then((N) => N ? f(N) : null), C = (R) => _(R, "readonly").then((M) => M ? u(M.count()) : 0), L = (R) => _(a, "readonly").then((M) => M ? u(M.get(R)) : null);
  function y(R) {
    if (R._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function w(R, {
    records: M = [],
    ids: N = [],
    resolveIds: j = !1,
    reset: U = !1,
    snapshot: V = !0,
    syncedAt: vt = R.lastSyncedAt,
    total: ie
  } = {}) {
    y(R);
    const Ot = ce() ? await Promise.all(M.map(d)) : M, se = await p();
    if (y(R), !se) throw new Error("IndexedDB is unavailable");
    const At = R._writing = se.transaction(V ? [R._name, a] : R._name, "readwrite"), En = new Promise((dt, Vt) => {
      At.oncomplete = dt, At.onabort = () => Vt(At.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const dt = At.objectStore(R._name);
      U && dt.clear();
      for (const Mt of Ot) dt.put(Mt);
      if (j && N.length) {
        const Mt = await Promise.all(N.map((oe) => u(dt.getKey(oe))));
        N = N.map((oe, ua) => Mt[ua] === void 0 ? A(oe) : oe);
      }
      for (const Mt of N) Mt !== void 0 && dt.delete(Mt);
      const Vt = ie !== void 0 ? ie : await u(dt.count());
      return V && At.objectStore(a).put({
        key: R._name,
        schema_version: s,
        last_synced_at: vt,
        has_cache: !U || vt !== null,
        record_count: Vt
      }), await En, y(R), Vt;
    } catch (dt) {
      try {
        At.abort();
      } catch {
      }
      throw await En.catch(() => {
      }), R._destroyed || r(At.error || dt), At.error || dt;
    } finally {
      R._writing = null;
    }
  }
  function E(R) {
    return this.dom = R, this._name = R.id, this._name || console.warn("[ashlar-data-store] missing id — the store cannot be addressed", R), Q(this, R, l), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), o[this._name] = this, v(this), this.ready = P(this), this;
  }
  function v(R) {
    R._handlers = {
      create: (M) => T(R, "create", M.detail, () => x(R, M.detail)),
      update: (M) => T(R, "update", M.detail, () => q(R, M.detail)),
      delete: (M) => T(R, "delete", M.detail, () => D(R, M.detail)),
      "bulk-delete": (M) => T(R, "bulk-delete", M.detail, () => O(R, M.detail)),
      "force-sync": () => R.forceSync(),
      "apply-query": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records)) return;
        const j = R.applyQuery(N.records, N.meta);
        typeof N.respondWith == "function" && N.respondWith(j);
      },
      "apply-sync": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records) || !Array.isArray(N.deletedIds)) return;
        const j = R.applySync(N.records, N.deletedIds, N.syncedAt, N.meta);
        typeof N.respondWith == "function" && N.respondWith(j);
      },
      "sync-failed": (M) => {
        R.isSyncing = !1, I(R.dom, "ashlar-data-store:sync-error", {
          store: R._name,
          error: M.detail && M.detail.error,
          status: M.detail && M.detail.status
        });
      }
    };
    for (const [M, N] of Object.entries(R._handlers))
      R.dom.addEventListener(`ashlar-data-store:request-${M}`, N);
  }
  function b(R, M) {
    const N = R._mutationChain.then(async () => (y(R), await R.ready, y(R), M()));
    return R._mutationChain = N.then(() => {
    }, () => {
    }), N;
  }
  function T(R, M, N, j) {
    return b(R, async () => {
      if (await R._population, y(R), R.initializationError) throw R.initializationError;
      return j();
    }).catch((U) => {
      R._destroyed || (console.error("[ashlar-data-store] " + M + " failed:", U), I(R.dom, "ashlar-data-store:mutation-error", {
        store: R._name,
        action: M,
        requestId: N && N.requestId,
        error: U
      }));
    });
  }
  async function k(R, M) {
    const N = await w(R, M);
    y(R), R.totalCount = N, R.hasCache = R.isLoaded = R.canServe = !0;
  }
  async function x(R, { tempId: M, data: N = {}, requestId: j } = {}) {
    const U = { ...N, id: M };
    await k(R, { records: [U] }), R._destroyed || I(R.dom, "ashlar-data-store:created", { store: R._name, record: U, tempId: M, requestId: j });
  }
  async function q(R, { id: M, data: N = {}, requestId: j } = {}) {
    const U = await S(R._name, M);
    if (!U) throw new Error(`Record not found: ${M}`);
    const V = { ...U, ...N, id: N.id === void 0 ? U.id : N.id };
    await k(R, { records: [V], ids: V.id !== U.id ? [U.id] : [] }), R._destroyed || I(R.dom, "ashlar-data-store:updated", { store: R._name, record: V, previous: U, requestId: j });
  }
  async function D(R, { id: M, requestId: N } = {}) {
    const j = await S(R._name, M);
    j && await k(R, { ids: [j.id] }), R._destroyed || I(R.dom, "ashlar-data-store:deleted", {
      store: R._name,
      id: j ? j.id : M,
      requestId: N,
      ...!j && { missing: !0 }
    });
  }
  async function O(R, { ids: M = [], requestId: N } = {}) {
    const U = (await Promise.all(M.map((V) => S(R._name, V)))).filter(Boolean).map((V) => V.id);
    U.length && await k(R, { ids: U }), R._destroyed || I(R.dom, "ashlar-data-store:deleted", { store: R._name, ids: U, requestId: N });
  }
  function F(R) {
    let M = null;
    const N = R.dom.getAttribute("data-ashlar-data-store-seed");
    if (N && (M = document.getElementById(N), !M))
      try {
        M = document.querySelector(N);
      } catch {
      }
    return M || (M = R.dom.querySelector('script[type="application/json"]') || R.dom.querySelector("script")), M && M.textContent ? Qi(M.textContent) : null;
  }
  function P(R) {
    const M = F(R);
    return R._seedRecords = M, R._population = Promise.resolve(), M ? (R.lastSyncedAt = Math.floor(Date.now() / 1e3), R.totalCount = M.length, R.hasCache = !0, R.isLoaded = !0, R.canServe = !0, R.isInitialized = !0, R._readyTimer = setTimeout(() => {
      R._destroyed || (I(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "seed" }), R._destroyed || I(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: !0, lastSyncedAt: R.lastSyncedAt, count: R.totalCount, source: "seed" }));
    }, 0), R._population = p().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return w(R, { records: M, reset: !0 });
    }).then(() => {
      R._destroyed || (R._seedRecords = null);
    }), R._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : p().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return L(R._name);
    }).then(async (N) => {
      if (!R._destroyed) {
        if (N && N.schema_version !== s) {
          if (await w(R, { reset: !0 }), R._destroyed) return;
          N = null;
        }
        R.lastSyncedAt = (N == null ? void 0 : N.last_synced_at) || null, R.totalCount = (N == null ? void 0 : N.record_count) || 0, R.hasCache = (N == null ? void 0 : N.has_cache) === !0 || R.totalCount > 0, !(R.hasCache && (R.isLoaded = R.canServe = !0, I(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "cache" }), R._destroyed)) && (R.isInitialized = !0, I(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: R.hasCache, lastSyncedAt: R.lastSyncedAt, count: R.totalCount }));
      }
    }).catch((N) => {
      if (!R._destroyed)
        return R.isInitialized = !0, R.isLoaded = !1, R.canServe = !1, R.hasCache = !1, R.isSyncing = !1, R.initializationError = N, I(R.dom, "ashlar-data-store:initialization-error", { store: R._name, error: N }), { ok: !1, error: N };
    });
  }
  function K(R) {
    R.isSyncing = !0, I(R.dom, "ashlar-data-store:request-remote-sync", { since: R.lastSyncedAt });
  }
  const B = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function H(R, M, N) {
    return Wi(R, M, N);
  }
  function $(R, M) {
    return Gi(M, R.presenters && R.presenters.computed);
  }
  function Y(R, M, N) {
    return Vi(M, N, R._searchFields, B);
  }
  const nt = (R) => R._seedRecords ? Promise.resolve(R._seedRecords) : g(R._name), mt = (R, M) => {
    if (!R._seedRecords) return S(R._name, M);
    const N = A(M), j = R._seedRecords.find((U) => U.id === M) || (N === void 0 ? null : R._seedRecords.find((U) => U.id === N));
    return Promise.resolve(j || null);
  };
  function Wt(R) {
    R._seedRecords = null, R._population = Promise.resolve();
  }
  E.prototype.getAll = function(R = {}) {
    const M = this;
    return nt(M).then((N) => {
      const j = Y(M, N, R);
      return {
        data: $(M, j.records),
        total: j.total,
        filtered: j.filtered
      };
    });
  }, E.prototype.getById = function(R) {
    return mt(this, R).then((M) => M ? $(this, [M])[0] : null);
  }, E.prototype.count = function(R) {
    return !(R && Object.keys(R).length > 0) && !this._seedRecords ? C(this._name) : nt(this).then((N) => ia(N, R).length);
  }, E.prototype.aggregate = function(R, M) {
    return nt(this).then((N) => H(N, R, M));
  }, E.prototype.setPresenters = function(R) {
    this.presenters = R;
  }, Object.defineProperty(E.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), E.prototype.applySync = function(R, M, N, j) {
    j = j || {};
    const U = this;
    return b(U, async () => {
      await U._population;
      const V = await w(U, { records: R, ids: M, resolveIds: !0, syncedAt: N, total: j.total });
      y(U), U.totalCount = V, U.hasCache = !0;
      const vt = !U.isLoaded;
      return U.isLoaded = !0, U.canServe = !0, U.isSyncing = !1, U.lastSyncedAt = N, vt ? (I(U.dom, "ashlar-data-store:loaded", { store: U._name, count: U.totalCount, meta: j }), U._destroyed || I(U.dom, "ashlar-data-store:ready", { store: U._name, count: U.totalCount, source: "server", meta: j })) : I(U.dom, "ashlar-data-store:synced", {
        store: U._name,
        added: R.length,
        deleted: M.length,
        changed: !0,
        meta: j
      }), { ok: !0 };
    }).catch((V) => {
      if (U._destroyed) return Qn(V);
      U.isSyncing = !1;
      const vt = V && V.message ? V.message : String(V);
      return console.error("[ashlar-data-store] applySync failed:", V), I(U.dom, "ashlar-data-store:sync-error", {
        store: U._name,
        error: vt
      }), Qn(V);
    });
  }, E.prototype.applyQuery = function(R, M) {
    M = M || {};
    const N = this;
    return b(N, async () => {
      try {
        await N._population;
      } catch {
        return N._destroyed ? [] : $(N, R);
      }
      const j = await w(N, { records: R, snapshot: !1, total: M.total });
      return y(N), N.totalCount = j, R.length > 0 && (N.canServe = !0), $(N, R);
    }).catch((j) => (N._destroyed || console.error("[ashlar-data-store] applyQuery failed:", j), []));
  }, E.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || K(this);
  }, E.prototype.fullReload = function() {
    const R = this;
    return b(R, async () => {
      await R._population.catch(() => {
      }), await w(R, { reset: !0, syncedAt: null }), Wt(R), R.isLoaded = R.hasCache = R.canServe = !1, R.lastSyncedAt = null, R.totalCount = 0, K(R);
    }).catch((M) => {
      if (!R._destroyed) throw M;
    });
  }, E.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [R, M] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ashlar-data-store:request-${R}`, M);
        this._handlers = null;
      }
      o[this._name] === this && delete o[this._name], delete this.dom[e];
    }
  };
  function ca() {
    const R = Object.values(o);
    for (const U of R) clearTimeout(U._readyTimer);
    const M = R.map((U) => Promise.all([U.ready, U._population.catch(() => {
    }), U._mutationChain])), N = Promise.all(M).then(() => p()).then((U) => {
      if (!U) return !1;
      const V = Array.from(U.objectStoreNames);
      return new Promise((vt, ie) => {
        const Ot = U.transaction(V, "readwrite");
        V.forEach((se) => Ot.objectStore(se).clear()), Ot.oncomplete = () => vt(!0), Ot.onabort = () => ie(Ot.error);
      });
    }).then((U) => {
      U && R.forEach((V) => {
        V._destroyed || (Wt(V), V.isLoaded = !1, V.canServe = !1, V.isInitialized = !0, V.initializationError = null, V.hasCache = !1, V.isSyncing = !1, V.lastSyncedAt = null, V.totalCount = 0);
      });
    }), j = N.catch(() => {
    });
    for (const U of R) U._mutationChain = j;
    return N;
  }
  const da = "data-ashlar-data-store-frozen";
  function An(R, M) {
    R.setAttribute(da, M);
  }
  const ae = z(t, e, E, "ashlar-data-store", {
    attributes: i
  });
  ae.clearAll = ca, ae.init = ae, ae.setStorageKey = Dn, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = Dn);
})();
const Ji = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function kt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const i = String(e);
    return n === 0 ? i.replace(/\/+$/, "") : i.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function Yi(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, Ji);
  if (e && typeof e == "object")
    for (const l in e)
      e[l] !== void 0 && e[l] !== null && e[l] !== "" && (n[l] = e[l]);
  const i = new URLSearchParams();
  return t.search && i.append(n.search, t.search), t.offset != null && i.append(n.offset, t.offset), t.limit != null && i.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (i.append(n.sortField, t.sort.field), i.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((l) => {
    const h = t.filters[l];
    Array.isArray(h) && h.length > 0 && i.append(l, h.join(","));
  }), i.toString();
}
function Zi(t, e, n) {
  let i = kt(t, e);
  return n && (i += (i.indexOf("?") !== -1 ? "&" : "?") + n), i;
}
function Xn(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(d) {
    const f = d[e];
    f && f.refreshConfig();
  }
  function l(d) {
    return d.getAttribute("data-ashlar-api-path") || d.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const h = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: G, type: "string", fallback: "", effect: i, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: l, type: "string", fallback: "", effect: i, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: l, type: "string", fallback: "", effect: i, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: G, type: "json", fallback: null, effect: i, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: i, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: i, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: i, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: i, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: i, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: i, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, a = X(h);
  function s(d) {
    return d.ok ? d.status === 204 ? null : d.json() : d.json().catch(() => null).then((f) => {
      const _ = new Error("HTTP " + d.status + ": " + d.statusText);
      throw _.status = d.status, _.data = f, _;
    });
  }
  const o = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function c(d, f) {
    return !d || f == null ? d || "query" : (o.has(d) || o.set(d, ++r), "page:" + o.get(d) + ":" + f);
  }
  function m(d) {
    return this.dom = d, Q(this, d, a), d[e] = this, d[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, p(this), this;
  }
  m.prototype.refreshConfig = function() {
    const d = this.dom;
    this.credentials = "same-origin", this.headers = ar(this.rawHeaders);
    const f = {}, _ = d.getAttribute("data-ashlar-api-param-offset");
    _ && (f.offset = _);
    const u = d.getAttribute("data-ashlar-api-param-limit");
    u && (f.limit = u);
    const g = d.getAttribute("data-ashlar-api-param-search");
    g && (f.search = g);
    const A = d.getAttribute("data-ashlar-api-param-sort-field");
    A && (f.sortField = A);
    const S = d.getAttribute("data-ashlar-api-param-sort-dir");
    S && (f.sortDir = S), this.paramKeys = f;
    const C = d.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = C !== null ? +C : 200, I(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, m.prototype._reqHeaders = function(d) {
    const f = Object.assign({}, this.headers);
    return !f.Accept && !f.accept && (f.Accept = "application/json"), !f["Content-Type"] && !f["content-type"] && (f["Content-Type"] = "application/json"), d && (f["X-Idempotency-Key"] = d), f;
  }, m.prototype.cancel = function(d) {
    return d && this._inflight.has(d) ? (this._inflight.get(d).abort(), this._inflight.delete(d), !0) : !1;
  }, m.prototype.fetchDelta = function(d, f) {
    const _ = this;
    let u = kt(_.baseUrl, _.path);
    d != null && d !== "" && (u += (u.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(d));
    const g = f || "sync";
    _._inflight.has(g) && _._inflight.get(g).abort();
    const A = new AbortController();
    return _._inflight.set(g, A), window.fetch(u, {
      method: "GET",
      headers: _._reqHeaders(),
      credentials: _.credentials,
      signal: A.signal
    }).then(s).finally(function() {
      _._inflight.get(g) === A && _._inflight.delete(g);
    });
  }, m.prototype.query = function(d, f) {
    const _ = this, u = Yi(d, _.paramKeys), g = Zi(_.baseUrl, _.path, u), A = c(f, d && d.offset);
    _._inflight.has(A) && _._inflight.get(A).abort();
    const S = new AbortController();
    return _._inflight.set(A, S), window.fetch(g, {
      method: "GET",
      headers: _._reqHeaders(),
      credentials: _.credentials,
      signal: S.signal
    }).then(s).finally(function() {
      _._inflight.get(A) === S && _._inflight.delete(A);
    });
  }, m.prototype.create = function(d, f, _) {
    const u = this;
    return window.fetch(kt(u.baseUrl, f || u.path), {
      method: "POST",
      headers: u._reqHeaders(_),
      credentials: u.credentials,
      body: JSON.stringify(d)
    }).then(s);
  }, m.prototype.update = function(d, f, _, u, g) {
    const A = this;
    _ != null && (f = Object.assign({}, f, { expected_version: _ }));
    const S = u ? kt(A.baseUrl, u) : kt(A.baseUrl, A.path, d);
    return window.fetch(S, {
      method: "PUT",
      headers: A._reqHeaders(g),
      credentials: A.credentials,
      body: JSON.stringify(f)
    }).then(s);
  }, m.prototype.delete = function(d, f, _) {
    const u = this;
    return window.fetch(kt(u.baseUrl, f || u.path, d), {
      method: "DELETE",
      headers: u._reqHeaders(_),
      credentials: u.credentials
    }).then(s);
  }, m.prototype.bulkDelete = function(d, f, _) {
    const u = this;
    return window.fetch(kt(u.baseUrl, f || u.path, "bulk-delete"), {
      method: "DELETE",
      headers: u._reqHeaders(_),
      credentials: u.credentials,
      body: JSON.stringify({ ids: d })
    }).then(s);
  };
  function p(d) {
    d._handlers = {
      sync: function(f) {
        const _ = f.detail || {}, u = _.meta && _.meta.targetEl ? _.meta.targetEl : null;
        d.fetchDelta(_.since, u).then(function(g) {
          I(d.dom, "ashlar-api-connector:fetched", { data: g, since: _.since, meta: _.meta || null });
        }).catch(function(g) {
          g && g.name === "AbortError" || I(d.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: g.message,
            status: g.status || 0,
            data: g.data || null,
            since: _.since,
            meta: _.meta || null
          });
        });
      },
      query: function(f) {
        const _ = f.detail || {}, u = _.query || _, g = _.meta && _.meta.targetEl ? _.meta.targetEl : null, A = c(g, u.offset), S = d.queryDebounce;
        function C(y, w, E) {
          d.query(w, E).then(function(v) {
            const b = v || {};
            I(d.dom, "ashlar-api-connector:fetched", {
              data: b.data || (Array.isArray(b) ? b : []),
              total: b.total,
              filtered: b.filtered,
              offset: w.offset,
              queryGen: w.queryGen,
              meta: y.meta || null
            });
          }).catch(function(v) {
            v && v.name === "AbortError" || I(d.dom, "ashlar-api-connector:error", {
              action: "query",
              error: v.message,
              status: v.status || 0,
              data: v.data || null,
              meta: y.meta || null
            });
          });
        }
        if (S === 0) {
          C(_, u, g);
          return;
        }
        d._queryTimers.has(A) && clearTimeout(d._queryTimers.get(A));
        const L = setTimeout(function() {
          d._queryTimers.delete(A), C(_, u, g);
        }, S);
        d._queryTimers.set(A, L);
      },
      cancel: function(f) {
        const _ = f.detail || {}, u = _.meta && _.meta.targetEl ? _.meta.targetEl : _.targetEl || _.key;
        u && d.cancel(u);
      },
      create: function(f) {
        const _ = f.detail || {};
        d.create(_.data, _.url, _.idempotencyKey).then(function(u) {
          const g = Xn(u);
          I(d.dom, "ashlar-api-connector:created", {
            record: g.record,
            tempId: _.tempId,
            message: g.message,
            meta: _.meta || null
          });
        }).catch(function(u) {
          u && u.name === "AbortError" || I(d.dom, "ashlar-api-connector:error", {
            action: "create",
            error: u.message,
            status: u.status || 0,
            data: u.data || null,
            tempId: _.tempId,
            meta: _.meta || null
          });
        });
      },
      update: function(f) {
        const _ = f.detail || {};
        d.update(_.id, _.data, _.expected_version, _.url, _.idempotencyKey).then(function(u) {
          const g = Xn(u);
          I(d.dom, "ashlar-api-connector:updated", {
            record: g.record,
            id: _.id,
            message: g.message,
            meta: _.meta || null
          });
        }).catch(function(u) {
          u && u.name === "AbortError" || I(d.dom, "ashlar-api-connector:error", {
            action: "update",
            error: u.message,
            status: u.status || 0,
            data: u.data || null,
            id: _.id,
            conflictData: u.status === 409 ? u.data : null,
            meta: _.meta || null
          });
        });
      },
      delete: function(f) {
        const _ = f.detail || {};
        d.delete(_.id, _.url, _.idempotencyKey).then(function(u) {
          const g = u && u.message ? u.message : null;
          I(d.dom, "ashlar-api-connector:deleted", {
            response: u,
            id: _.id,
            message: g,
            meta: _.meta || null
          });
        }).catch(function(u) {
          u && u.name === "AbortError" || I(d.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: u.message,
            status: u.status || 0,
            data: u.data || null,
            id: _.id,
            meta: _.meta || null
          });
        });
      },
      bulkDelete: function(f) {
        const _ = f.detail || {};
        d.bulkDelete(_.ids, _.url, _.idempotencyKey).then(function(u) {
          const g = u && u.message ? u.message : null;
          I(d.dom, "ashlar-api-connector:bulk-deleted", {
            response: u,
            ids: _.ids,
            message: g,
            meta: _.meta || null
          });
        }).catch(function(u) {
          u && u.name === "AbortError" || I(d.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: u.message,
            status: u.status || 0,
            data: u.data || null,
            ids: _.ids,
            meta: _.meta || null
          });
        });
      }
    }, d.dom.addEventListener("ashlar-api-connector:request-sync", d._handlers.sync), d.dom.addEventListener("ashlar-api-connector:request-query", d._handlers.query), d.dom.addEventListener("ashlar-api-connector:request-cancel", d._handlers.cancel), d.dom.addEventListener("ashlar-api-connector:request-create", d._handlers.create), d.dom.addEventListener("ashlar-api-connector:request-update", d._handlers.update), d.dom.addEventListener("ashlar-api-connector:request-delete", d._handlers.delete), d.dom.addEventListener("ashlar-api-connector:request-bulk-delete", d._handlers.bulkDelete);
  }
  m.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const d = this;
    d._inflight && (d._inflight.forEach(function(f) {
      f.abort();
    }), d._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(f) {
      f && clearTimeout(f);
    }), this._queryTimers.clear()), this._handlers && (d.dom.removeEventListener("ashlar-api-connector:request-sync", d._handlers.sync), d.dom.removeEventListener("ashlar-api-connector:request-query", d._handlers.query), d.dom.removeEventListener("ashlar-api-connector:request-cancel", d._handlers.cancel), d.dom.removeEventListener("ashlar-api-connector:request-create", d._handlers.create), d.dom.removeEventListener("ashlar-api-connector:request-update", d._handlers.update), d.dom.removeEventListener("ashlar-api-connector:request-delete", d._handlers.delete), d.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", d._handlers.bulkDelete), d._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, m, "ashlar-api-connector", {
    attributes: h
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(f) {
    const _ = f[e];
    _ && _.refreshConfig();
  }
  const l = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: G, type: "string", fallback: "", effect: i, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: G, type: "string", fallback: "", effect: i, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: G, type: "string", fallback: "", effect: i, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: i, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, h = X(l);
  function a(f) {
    const _ = f && f.content !== void 0 ? f.content : f, u = f && f.message ? f.message : null;
    return { content: _, message: u };
  }
  function s(f) {
    return this.dom = f, Q(this, f, h), f[e] = this, f[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, d(this), this;
  }
  s.prototype.refreshConfig = function() {
    const f = this.dom;
    this.credentials = "same-origin";
    const _ = f.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = ar(_, "ashlar-couchdb-connector"), this.auth && console.warn("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), _.toLowerCase().includes("authorization") && console.warn("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), I(f, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function o(f, _, u) {
    const g = Object.assign({}, Gt(f.headers, f.auth), u || {});
    return _ && (g["Idempotency-Key"] = _), g;
  }
  s.prototype.fetchDelta = function(f) {
    const _ = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const u = this._deltaController.signal, g = ["include_docs=true", "feed=normal"];
    f && g.push("since=" + encodeURIComponent(f));
    const A = Et(_.url, _.db, "_changes") + "?" + g.join("&");
    return window.fetch(A, { method: "GET", headers: Gt(_.headers, _.auth), credentials: _.credentials, signal: u }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const C = S.results || [];
      return {
        data: C.filter((L) => !L.deleted && L.doc).map((L) => Object.assign({}, L.doc, { id: L.doc._id })),
        deleted: C.filter((L) => L.deleted).map((L) => L.id),
        synced_at: S.last_seq || f || ""
      };
    }).finally(() => {
      _._deltaController && _._deltaController.signal === u && (_._deltaController = null);
    });
  };
  function r(f, _, u) {
    const g = Object.assign({ _id: _.id }, _);
    return g._id || delete g._id, window.fetch(Et(f.url, f.db), {
      method: "POST",
      headers: o(f, u),
      credentials: f.credentials,
      body: JSON.stringify(g)
    }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const S = a(A), C = S.content;
      return { record: Object.assign({}, g, { id: C.id, _id: C.id, _rev: C.rev }), message: S.message };
    });
  }
  s.prototype.create = function(f, _) {
    return r(this, f, _).then((u) => u.record);
  };
  function c(f, _, u, g) {
    const A = Object.assign({ id: String(_), _id: String(_) }, u), S = A._rev || A.rev;
    return (S ? Promise.resolve(S) : window.fetch(Et(f.url, f.db, null, _), { method: "GET", headers: Gt(f.headers, f.auth), credentials: f.credentials }).then((L) => {
      if (!L.ok) throw new Error("Could not retrieve document for revision mapping");
      return L.json().then((y) => y._rev);
    })).then((L) => {
      const y = Object.assign({}, A, { _rev: L });
      delete y.rev;
      const w = o(f, g, { "If-Match": L });
      return window.fetch(Et(f.url, f.db, null, _), {
        method: "PUT",
        headers: w,
        credentials: f.credentials,
        body: JSON.stringify(y)
      }).then((E) => {
        if (E.ok) return E.json().then((v) => {
          const b = a(v);
          return { record: Object.assign({}, y, { _rev: b.content.rev }), message: b.message };
        });
        if (E.status === 409) return E.json().then((v) => {
          const b = new Error("Conflict");
          throw b.status = 409, b.data = v, b;
        });
        throw new Error("HTTP " + E.status + ": " + E.statusText);
      });
    });
  }
  s.prototype.update = function(f, _, u) {
    return c(this, f, _, u).then((g) => g.record);
  };
  function m(f, _, u, g) {
    return (u ? Promise.resolve(u) : window.fetch(Et(f.url, f.db, null, _), { method: "GET", headers: Gt(f.headers, f.auth), credentials: f.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((C) => C._rev);
    })).then((S) => {
      const C = Et(f.url, f.db, null, _) + "?rev=" + encodeURIComponent(S);
      return window.fetch(C, { method: "DELETE", headers: o(f, g), credentials: f.credentials }).then((L) => {
        if (!L.ok) throw new Error("HTTP " + L.status + ": " + L.statusText);
        return L.json();
      }).then((L) => {
        const y = a(L);
        return { response: y.content, message: y.message };
      });
    });
  }
  s.prototype.delete = function(f, _, u) {
    return m(this, f, _, u).then((g) => g.response);
  };
  function p(f, _, u) {
    return !_ || _.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Et(f.url, f.db, "_all_docs"), {
      method: "POST",
      headers: Gt(f.headers, f.auth),
      credentials: f.credentials,
      body: JSON.stringify({ keys: _ })
    }).then((g) => {
      if (!g.ok) throw new Error("HTTP " + g.status + ": " + g.statusText);
      return g.json();
    }).then((g) => {
      const S = (g.rows || []).filter((C) => !C.error && C.value && C.value.rev).map((C) => ({ _id: C.id, _rev: C.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Et(f.url, f.db, "_bulk_docs"), {
        method: "POST",
        headers: o(f, u),
        credentials: f.credentials,
        body: JSON.stringify({ docs: S })
      }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const L = a(C);
        return { response: { ok: !0, results: L.content, deletedCount: S.length }, message: L.message };
      });
    });
  }
  s.prototype.bulkDelete = function(f, _) {
    return p(this, f, _).then((u) => u.response);
  };
  function d(f) {
    f._handlers = {
      sync: function(_) {
        const u = _.detail || {};
        f.fetchDelta(u.since).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:fetched", { data: g, since: u.since, meta: u.meta || null });
        }).catch(function(g) {
          g && g.name === "AbortError" || I(f.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: g.message,
            status: g.status || 0,
            since: u.since,
            meta: u.meta || null
          });
        });
      },
      create: function(_) {
        const u = _.detail || {};
        r(f, u.data, u.idempotencyKey).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:created", { record: g.record, tempId: u.tempId, message: g.message, meta: u.meta || null });
        }).catch(function(g) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: g.message,
            status: g.status || 0,
            tempId: u.tempId,
            meta: u.meta || null
          });
        });
      },
      update: function(_) {
        const u = _.detail || {}, g = Object.assign({}, u.data);
        u.expected_version !== void 0 && (g._rev = u.expected_version), c(f, u.id, g, u.idempotencyKey).then(function(A) {
          I(f.dom, "ashlar-couchdb-connector:updated", { record: A.record, id: u.id, message: A.message, meta: u.meta || null });
        }).catch(function(A) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: A.message,
            status: A.status || 0,
            id: u.id,
            data: A.status === 409 ? A.data : null,
            conflictData: A.status === 409 ? A.data : null,
            meta: u.meta || null
          });
        });
      },
      delete: function(_) {
        const u = _.detail || {};
        m(f, u.id, u.rev, u.idempotencyKey).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:deleted", { response: g.response, id: u.id, message: g.message, meta: u.meta || null });
        }).catch(function(g) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: g.message,
            status: g.status || 0,
            id: u.id,
            meta: u.meta || null
          });
        });
      },
      bulkDelete: function(_) {
        const u = _.detail || {};
        p(f, u.ids, u.idempotencyKey).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:bulk-deleted", { response: g.response, ids: u.ids, message: g.message, meta: u.meta || null });
        }).catch(function(g) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: g.message,
            status: g.status || 0,
            ids: u.ids,
            meta: u.meta || null
          });
        });
      }
    }, f.dom.addEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.addEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.addEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.addEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete);
  }
  s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const f = this;
    f._deltaController && (f._deltaController.abort(), f._deltaController = null), f._handlers && (f.dom.removeEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.removeEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.removeEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.removeEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete), f._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, s, "ashlar-couchdb-connector", {
    attributes: l
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = 1e3, l = 3e4;
  function h(p) {
    const d = p[e];
    d && (d.command === "connect" ? d._open() : d._disconnect());
  }
  function a(p) {
    const d = p[e];
    !d || d.command !== "connect" || (d._drop("url-changed"), d._open());
  }
  const s = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: h, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: G, type: "string", fallback: "", effect: a, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, o = X(s), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function c(p, d) {
    return p === "sync" ? { since: d.since } : p === "query" ? { query: d.query || {} } : p === "create" ? { data: d.data, idempotencyKey: d.idempotencyKey } : p === "update" ? { id: d.id, data: d.data, expected_version: d.expected_version, idempotencyKey: d.idempotencyKey } : p === "delete" ? { id: d.id, idempotencyKey: d.idempotencyKey } : { ids: d.ids, idempotencyKey: d.idempotencyKey };
  }
  function m(p) {
    this.dom = p, Q(this, p, o), p[e] = this, p[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const d = this;
    this._onRequest = function(f) {
      d._request(r[f.type], f.detail || {});
    };
    for (const f in r) p.addEventListener(f, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  m.prototype._open = function() {
    if (this._socket || this._timer) return;
    const p = this, d = this.url;
    this._attempt++, this._status = "connecting", I(this.dom, "ashlar-websocket-connector:connecting", { url: d, attempt: this._attempt });
    let f;
    try {
      f = new WebSocket(d);
    } catch (_) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, _.message), this._held = [], I(this.dom, "ashlar-websocket-connector:disconnected", { url: d, code: 0, reason: _.message, willReconnect: !1 });
      return;
    }
    this._socket = f, f.onopen = function() {
      p._status = "connected", p._attempt = 0, I(p.dom, "ashlar-websocket-connector:connected", { url: d });
      const _ = p._held;
      p._held = [];
      for (let u = 0; u < _.length; u++) p._send(_[u]);
    }, f.onmessage = function(_) {
      p._receive(_.data);
    }, f.onclose = function(_) {
      p._socket = null, p._status = "disconnected", p._failPending("connection closed");
      const u = p.command === "connect";
      I(p.dom, "ashlar-websocket-connector:disconnected", { url: d, code: _.code, reason: _.reason, willReconnect: u }), u && p._scheduleReconnect();
    };
  }, m.prototype._scheduleReconnect = function() {
    const p = this, d = Math.min(i * Math.pow(2, Math.max(0, this._attempt - 1)), l);
    this._timer = setTimeout(function() {
      p._timer = null, p._open();
    }, d);
  }, m.prototype._drop = function(p) {
    const d = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, p), this._socket = null), d && (this._status = "disconnected", this._failPending("connection closed"), I(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: p, willReconnect: !1 }));
  }, m.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, m.prototype._request = function(p, d) {
    const f = { ref: String(++this._seq), type: p, detail: d };
    this._status === "connected" ? this._send(f) : this.command === "connect" ? this._held.push(f) : this._fail(f, 0, "disconnected", null);
  }, m.prototype._send = function(p) {
    this._pending.set(p.ref, p), this._socket.send(JSON.stringify(Object.assign({ ref: p.ref, type: p.type }, c(p.type, p.detail))));
  }, m.prototype._receive = function(p) {
    let d;
    try {
      d = JSON.parse(p);
    } catch {
      console.warn("[ashlar-websocket-connector] Ignored a frame that is not JSON:", p);
      return;
    }
    if (d.ref !== void 0) {
      const f = this._pending.get(String(d.ref));
      if (!f) return;
      this._pending.delete(f.ref), d.ok ? this._resolve(f, d.content, d.message || null) : this._fail(f, d.status || 0, d.error, d.data);
      return;
    }
    d.type === "changes" && I(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: d.data || [], deleted: d.deleted || [], synced_at: d.synced_at },
      since: null,
      meta: null
    });
  }, m.prototype._resolve = function(p, d, f) {
    const _ = p.detail, u = _.meta || null, g = this.dom;
    if (p.type === "sync")
      I(g, "ashlar-websocket-connector:fetched", { data: d, since: _.since, meta: u });
    else if (p.type === "query") {
      const A = _.query || {}, S = d || {};
      I(g, "ashlar-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: A.offset,
        queryGen: A.queryGen,
        meta: u
      });
    } else p.type === "create" ? I(g, "ashlar-websocket-connector:created", { record: d, tempId: _.tempId, message: f, meta: u }) : p.type === "update" ? I(g, "ashlar-websocket-connector:updated", { record: d, id: _.id, message: f, meta: u }) : p.type === "delete" ? I(g, "ashlar-websocket-connector:deleted", { response: d, id: _.id, message: f, meta: u }) : I(g, "ashlar-websocket-connector:bulk-deleted", { response: d, ids: _.ids, message: f, meta: u });
  }, m.prototype._fail = function(p, d, f, _) {
    const u = p.detail;
    I(this.dom, "ashlar-websocket-connector:error", {
      action: p.type,
      error: f,
      status: d,
      data: _ || null,
      conflictData: d === 409 && _ || null,
      since: u.since,
      id: u.id,
      ids: u.ids,
      tempId: u.tempId,
      meta: u.meta || null
    });
  }, m.prototype._failAll = function(p, d) {
    for (let f = 0; f < p.length; f++) this._fail(p[f], 0, d, null);
  }, m.prototype._failPending = function(p) {
    const d = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(d, p);
  }, m.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const p in r) this.dom.removeEventListener(p, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, z(t, e, m, "ashlar-websocket-connector", {
    attributes: s
  });
})();
function ts(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function es(t, e) {
  const n = !t || !!t.initializationError, i = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || i) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function ns(t, e) {
  const n = t || {}, i = e || {}, l = n.filters && typeof n.filters == "object" ? n.filters : {}, h = i.filters && typeof i.filters == "object" ? i.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, l, h),
    search: i.search || n.search || "",
    sort: i.sort || n.sort || null
  };
}
class rs {
  constructor() {
    this._pending = /* @__PURE__ */ new Map();
  }
  wait(e) {
    return new Promise((n, i) => {
      this._pending.set(e, { resolve: n, reject: i });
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
    for (const i of this._pending.values()) i.reject(n);
    this._pending.clear();
  }
  _settle(e, n) {
    const i = e && e.requestId;
    if (!i) return !1;
    const l = this._pending.get(i);
    return l ? (this._pending.delete(i), n ? l.reject(e.error || new Error("Store mutation failed")) : l.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = "data-ashlar-data-coordinator-search", l = "data-ashlar-data-coordinator-filters", h = "data-ashlar-data-coordinator-sort-field", a = "data-ashlar-data-coordinator-sort-direction", s = {
    "data-ashlar-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ashlar-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ashlar-data-coordinator-mapper": { type: "string", effect: _, description: "Name of the registered data mapper transform" },
    "data-ashlar-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: _, description: "Active search query term" },
    "data-ashlar-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: _, description: "Active encoded filter parameters" },
    "data-ashlar-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: _, description: "Sort field name" },
    "data-ashlar-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: _, description: "Sort direction" },
    "data-ashlar-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ashlar-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, o = X(s), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function c(g) {
    const A = g.getAttribute("data-ashlar-data-coordinator-connector");
    if (A) return g.querySelector(A) || document.querySelector(A) || document.getElementById(A);
    const S = g.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (S) return S;
    for (const C of g.querySelectorAll("*")) {
      if (C.ashlarConnector) return C;
      for (const L of C.attributes) if (L.name.startsWith("data-ashlar-") && L.name.endsWith("-connector")) return C;
    }
    return null;
  }
  function m(g) {
    var S;
    if (!g) return "ashlar-connector";
    if ((S = g.ashlarConnector) != null && S.namespace) return g.ashlarConnector.namespace;
    const A = g.getAttribute("data-ashlar-connector");
    if (A && A !== "true") return A.startsWith("ashlar-") ? A : "ashlar-" + A + (A.endsWith("-connector") ? "" : "-connector");
    for (const C of g.attributes) if (C.name.startsWith("data-ashlar-") && C.name.endsWith("-connector")) return C.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function p(g) {
    const A = this;
    return this.dom = g, Q(this, g, o), this._name || console.warn("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", g), g[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new rs(), this._delivering = !1, this._queueQueryRefresh = Rt(() => {
      A._destroyed || A._refreshAll(null, !0);
    }), this.refreshMapper(), d(this), this._checkInitialSync(), this;
  }
  p.prototype._noAutosync = function(g) {
    var A;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((A = g.storeEl) != null && A.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, p.prototype._isStale = function(g) {
    var S, C;
    const A = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((S = g.storeEl) == null ? void 0 : S.getAttribute("data-ashlar-data-store-stale"));
    return A === "never" || A === "-1" ? !1 : !((C = g.store) != null && C.lastSyncedAt) || Date.now() / 1e3 - g.store.lastSyncedAt > (parseInt(A, 10) || 300);
  }, p.prototype._checkInitialSync = function() {
    const g = this, A = this.findChildren();
    A.store && Promise.resolve(A.store.ready).then(() => {
      if (g._destroyed) return;
      const S = g.findChildren();
      S.store && S.connector && !g._noAutosync(S) && !S.store.isSyncing && (!S.store.hasCache || g._isStale(S)) && I(S.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((S) => g._reportError("store-initialize", S, null));
  }, p.prototype.refreshMapper = function() {
    var S, C;
    const g = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, A = g && ((C = (S = window.Ashlar) == null ? void 0 : S.getDataMapper) == null ? void 0 : C.call(S, g)) || null;
    this.mapper = { ingress: (A == null ? void 0 : A.ingress) || ((L) => L), egress: (A == null ? void 0 : A.egress) || ((L) => L) };
  }, p.prototype.findChildren = function() {
    const g = this.dom.querySelector("[data-ashlar-data-store]"), A = c(this.dom), S = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: g, connectorEl: A, queueEl: S, store: (g == null ? void 0 : g.ashlarDataStore) || null, connector: (A == null ? void 0 : A.ashlarConnector) || (A == null ? void 0 : A.ashlarApiConnector) || (A == null ? void 0 : A.ashlarCouchDbConnector) || (A == null ? void 0 : A.ashlarWebsocketConnector) || null, queue: (S == null ? void 0 : S.ashlarApiQueue) || null };
  }, p.prototype._fanOutRemote = function(g, A, S, C) {
    this._destroyed || (this.refreshMapper(), g.queue ? I(g.queueEl, "ashlar-api-queue:request-enqueue", S) : g.connector && I(g.connectorEl, m(g.connectorEl) + ":request-" + A, C));
  }, p.prototype._fanOutCreate = function(g, A, S) {
    const C = "_temp_" + ut(), L = this.mapper.egress(A);
    g.storeEl && I(g.storeEl, "ashlar-data-store:request-create", { tempId: C, data: L }), this._fanOutRemote(g, "create", { chainKey: C, op: "create", targetId: null, payload: L, expectedVersion: null, meta: { tempId: C, action: S } }, { data: L, url: S, meta: { entryId: ut(), queued: !1, op: "create", tempId: C } });
  }, p.prototype._fanOutUpdate = function(g, A, S, C, L) {
    const y = this, w = (E) => {
      if (y._destroyed) return;
      const v = y.mapper.egress(S);
      g.storeEl && I(g.storeEl, "ashlar-data-store:request-update", { id: A, data: v }), y._fanOutRemote(g, "update", { chainKey: A, op: "update", targetId: A, payload: v, expectedVersion: C, meta: { id: A, action: L, snapshot: E } }, { id: A, data: v, expected_version: C, url: L, meta: { entryId: ut(), queued: !1, op: "update", id: A, snapshot: E } });
    };
    g.store && typeof g.store.getById == "function" ? g.store.getById(A).then((E) => w(E ? Object.assign({}, E) : null)).catch(() => w(null)) : w(null);
  }, p.prototype._fanOutDelete = function(g, A) {
    const S = this, C = (L) => {
      S._destroyed || (g.storeEl && I(g.storeEl, "ashlar-data-store:request-delete", { id: A }), S._fanOutRemote(g, "delete", { chainKey: A, op: "delete", targetId: A, payload: null, expectedVersion: null, meta: { id: A, snapshot: L } }, { id: A, meta: { entryId: ut(), queued: !1, op: "delete", id: A, snapshot: L } }));
    };
    g.store && typeof g.store.getById == "function" ? g.store.getById(A).then((L) => C(L ? Object.assign({}, L) : null)).catch(() => C(null)) : C(null);
  }, p.prototype._fanOutBulkDelete = function(g, A) {
    const S = A.join(",");
    g.storeEl && I(g.storeEl, "ashlar-data-store:request-bulk-delete", { ids: A }), this._fanOutRemote(g, "bulk-delete", { chainKey: S, op: "bulk-delete", targetId: null, payload: { ids: A }, expectedVersion: null, meta: { bulkKey: S, ids: A } }, { ids: A, meta: { entryId: ut(), queued: !1, op: "bulk-delete", bulkKey: S } });
  }, p.prototype._requestStoreMutation = function(g, A, S) {
    if (!g.storeEl) return Promise.reject(new Error("Store element not found"));
    const C = ut(), L = this._mutationReceipts.wait(C);
    return I(g.storeEl, "ashlar-data-store:request-" + A, Object.assign({}, S, { requestId: C })), L;
  }, p.prototype._reportError = function(g, A, S) {
    this._destroyed || I(this.dom, "ashlar-data-coordinator:error", { operation: g, error: A, meta: S || null });
  }, p.prototype._owns = function(g) {
    var S;
    const A = this._name || ((S = this.findChildren().storeEl) == null ? void 0 : S.id);
    return !!g && g === A;
  }, p.prototype._currentQuery = function() {
    const g = this.dom.getAttribute(h), A = this.dom.getAttribute(a), S = new URLSearchParams(this.dom.getAttribute(l) || ""), C = {};
    for (const L of new Set(S.keys())) C[L] = S.getAll(L);
    return { search: this.dom.getAttribute(i) || "", filters: C, sort: g && A ? { field: g, direction: A } : null };
  }, p.prototype._refreshAll = function(g, A) {
    for (const [S, C, L] of r)
      for (const y of this.dom.ownerDocument.querySelectorAll(S))
        if (this._owns(y.getAttribute(C))) {
          if ((L === "table" || L === "list") && y.hasAttribute(L === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            I(y, "ashlar-" + L + (A ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(y, L, null, g);
        }
  }, p.prototype._deliverWrites = function() {
    var A;
    if (this._delivering) return;
    this._delivering = !0;
    const g = this;
    Promise.resolve((A = this.findChildren().store) == null ? void 0 : A.settled).then(() => {
      g._delivering = !1, g._destroyed || g._refreshAll(null, !1);
    });
  }, p.prototype._currentRead = function(g) {
    if (this._destroyed || !g.targetEl) return !1;
    const A = this._boundQueries.get(g.targetEl);
    return A && !this._owns(g.targetEl.getAttribute(A.attr)) ? !1 : g.requestId != null ? (A == null ? void 0 : A.requestId) === g.requestId : g.queryGen == null || (A == null ? void 0 : A.queryGen) == null || A.queryGen === g.queryGen;
  }, p.prototype._deliverRows = function(g, A, S, C) {
    const { targetEl: L, kind: y, offset: w, queryGen: E } = g;
    if (this._currentRead(g) && (w == null && I(L, "ashlar-" + y + ":set-loading", { loading: !1, queryGen: E }), this._currentRead(g))) {
      const v = { data: A, total: S, filtered: C, offset: w, queryGen: E };
      (y === "list" || y === "table") && typeof g.search == "string" && (v.search = g.search), I(L, "ashlar-" + y + ":set-data", v);
    }
  }, p.prototype._serveElement = function(g, A, S, C) {
    const L = this.findChildren(), y = L.store, w = this._boundQueries.get(g), E = S || w || {}, v = S ? S.queryGen : void 0, T = E.offset != null && (w == null ? void 0 : w.offset) != null && v === w.queryGen ? w.requestId : ut(), k = r.find(([, , F]) => F === A)[1];
    this._boundQueries.set(g, { ...E, queryGen: v, attr: k, requestId: T });
    const x = ns(E, this._currentQuery()), q = { targetEl: g, kind: A, offset: E.offset, limit: E.limit, queryGen: v, requestId: T };
    (A === "list" || A === "table") && (q.search = x.search);
    const D = () => this._currentRead(q), O = this;
    return Promise.resolve(y == null ? void 0 : y.ready).then(() => {
      if (!D()) return;
      const F = es(y, L.connector);
      if (A === "table" || A === "list" || A === "chart") {
        if (F === "remote") {
          I(g, "ashlar-" + A + ":set-loading", { loading: !0, queryGen: q.queryGen }), D() && I(L.connectorEl, m(L.connectorEl) + ":request-query", { query: x, meta: q });
          return;
        }
        return F !== "store" ? I(g, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: q.queryGen }) : y.getAll(x).then((P) => O._deliverRows(q, P.data, (C == null ? void 0 : C.total) ?? P.total, (C == null ? void 0 : C.filtered) ?? P.filtered));
      }
      if (A === "options") {
        if (F === "remote") return I(L.connectorEl, m(L.connectorEl) + ":request-query", { query: {}, meta: q });
        if (F === "store") return y.getAll({}).then((P) => D() && I(g, "ashlar-options:set-data", { data: P.data }));
      }
      if (A === "stat") {
        let P = S == null ? void 0 : S.filters;
        if (!P) {
          const K = g.getAttribute("data-ashlar-stat-filter");
          if (K != null && K.includes(":")) {
            const B = K.split(":");
            P = { [B[0].trim()]: [B.slice(1).join(":").trim()] };
          }
        }
        if (F === "remote") return I(L.connectorEl, m(L.connectorEl) + ":request-query", { query: { filters: P }, meta: q });
        if (F === "store") return y.count(P).then((K) => D() && I(g, "ashlar-stat:set-count", { count: K }));
      }
    }).catch((F) => {
      D() && (f(q), O._reportError(A + "-query", F, { targetEl: g, kind: A }));
    });
  };
  function d(g) {
    const A = g._unsubs = [], S = (x, q, D) => {
      x.addEventListener(q, D), A.push(() => x.removeEventListener(q, D));
    };
    S(g.dom, "ashlar-data-store:request-remote-sync", (x) => {
      var D;
      g.refreshMapper();
      const q = g.findChildren();
      q.store && q.connector && I(q.connectorEl, m(q.connectorEl) + ":request-sync", { since: (D = x.detail) == null ? void 0 : D.since, meta: { op: "sync" } });
    });
    const C = (x) => typeof x == "string" || Number.isFinite(x), L = (x) => x && typeof x == "object" && !Array.isArray(x);
    S(g.dom, "ashlar-data-coordinator:request-create", ({ detail: x }) => {
      L(x == null ? void 0 : x.data) && g._fanOutCreate(g.findChildren(), x.data, x.action);
    }), S(g.dom, "ashlar-data-coordinator:request-update", ({ detail: x }) => {
      C(x == null ? void 0 : x.id) && L(x.data) && g._fanOutUpdate(g.findChildren(), x.id, x.data, x.expected_version, x.action);
    }), S(g.dom, "ashlar-data-coordinator:request-delete", ({ detail: x }) => {
      C(x == null ? void 0 : x.id) && g._fanOutDelete(g.findChildren(), x.id);
    }), S(g.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: x }) => {
      Array.isArray(x == null ? void 0 : x.ids) && x.ids.length && x.ids.every(C) && g._fanOutBulkDelete(g.findChildren(), x.ids);
    }), S(g.dom, "ashlar-api-queue:send", (x) => g._onQueueSend(x.detail || {})), S(g.dom, "ashlar-api-queue:failed", (x) => {
      var q;
      return g._reportError("queue-failed", ((q = x == null ? void 0 : x.detail) == null ? void 0 : q.error) || new Error("Queue failed"), (x == null ? void 0 : x.detail) || null);
    }), S(g.dom, "ashlar-data-store:initialized", (x) => {
      var D;
      const q = g.findChildren();
      q.store && !q.store.initializationError && q.connector && !g._noAutosync(q) && !q.store.isSyncing && (!((D = x.detail) != null && D.hasCache) || g._isStale(q)) && I(q.storeEl, "ashlar-data-store:request-force-sync");
    });
    const y = () => {
      const x = g.findChildren();
      x.store && !x.store.initializationError && x.connector && !g._noAutosync(x) && x.store.isInitialized && !x.store.isSyncing && I(x.storeEl, "ashlar-data-store:request-force-sync");
    };
    S(g.dom, "ashlar-websocket-connector:connected", y), S(document, "submit", (x) => g._onFormSubmit(x));
    const w = (x, q, D) => {
      var O;
      g._owns(x.target.getAttribute(D)) && g._serveElement(x.target, q, q === "stat" ? { filters: ((O = x.detail) == null ? void 0 : O.filters) || null } : q === "options" ? null : ts(x.detail || {}), null);
    };
    S(document, "ashlar-table:request-data", (x) => w(x, "table", "data-ashlar-table-source")), S(document, "ashlar-list:request-data", (x) => w(x, "list", "data-ashlar-list-source")), S(document, "ashlar-chart:request-data", (x) => w(x, "chart", "data-ashlar-chart-source")), S(document, "ashlar-options:request-data", (x) => w(x, "options", "data-ashlar-options")), S(document, "ashlar-stat:request-count", (x) => w(x, "stat", "data-ashlar-stat"));
    const E = (x) => {
      g._mutationReceipts.resolve(x.detail), g._refreshAll(null, !1);
    }, v = (x) => {
      g._mutationReceipts.resolve(x.detail), g._deliverWrites();
    };
    S(g.dom, "ashlar-data-store:ready", E), S(g.dom, "ashlar-data-store:created", v), S(g.dom, "ashlar-data-store:updated", v), S(g.dom, "ashlar-data-store:deleted", v), S(g.dom, "ashlar-data-store:mutation-error", (x) => g._mutationReceipts.reject(x.detail)), S(g.dom, "ashlar-data-store:synced", (x) => {
      var q;
      (q = x.detail) != null && q.changed && g._refreshAll(x.detail.meta, !1);
    }), S(g.dom, "ashlar-search:change", (x) => {
      var D;
      x.preventDefault();
      const q = ((D = x.detail) == null ? void 0 : D.term) != null ? x.detail.term : "";
      q !== (g.dom.getAttribute(i) || "") && g.dom.setAttribute(i, q);
    }), S(g.dom, "ashlar-filter:change", (x) => {
      var B;
      x.preventDefault();
      const q = (B = x.detail) == null ? void 0 : B.key;
      if (!q) return;
      const D = (x.detail.values || []).slice(), O = g._currentQuery().filters, F = O[q];
      if (F ? F.length === D.length && F.every((H, $) => H === D[$]) : !D.length) return;
      D.length ? O[q] = D : delete O[q];
      const P = new URLSearchParams();
      Object.keys(O).forEach((H) => O[H].forEach(($) => P.append(H, $)));
      const K = P.toString();
      K ? g.dom.setAttribute(l, K) : g.dom.removeAttribute(l);
    }), S(g.dom, "ashlar-sort:change", (x) => {
      var P, K;
      x.preventDefault();
      const q = (P = x.detail) == null ? void 0 : P.field, D = (K = x.detail) == null ? void 0 : K.direction, O = q && D && D !== "none" ? { field: q, direction: D } : null, F = g._currentQuery().sort;
      !F && !O || F && O && F.field === O.field && F.direction === O.direction || (O ? (g.dom.setAttribute(h, O.field), g.dom.setAttribute(a, O.direction)) : (g.dom.removeAttribute(h), g.dom.removeAttribute(a)));
    });
    const b = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), T = g.findChildren().connectorEl;
    if (T) {
      const x = m(T);
      b.add(x), S(g.dom, x + ":connected", y);
    }
    const k = () => {
      const x = g.findChildren().store;
      (!x || x.initializationError) && g._refreshAll(null, !1);
    };
    b.forEach((x) => {
      S(g.dom, x + ":fetched", (q) => g._reconcileServerFetch(q.detail).catch((D) => {
        var F;
        const O = (F = q.detail) == null ? void 0 : F.meta;
        if (O != null && O.kind) {
          if (!g._currentRead(O)) return;
          f(O);
        }
        g._reportError("connector-fetch", D, O);
      })), S(g.dom, x + ":created", (q) => g._reconcileServerMutation("create", q.detail)), S(g.dom, x + ":updated", (q) => g._reconcileServerMutation("update", q.detail)), S(g.dom, x + ":deleted", (q) => g._reconcileServerMutation("ack", q.detail)), S(g.dom, x + ":bulk-deleted", (q) => g._reconcileServerMutation("ack", q.detail)), S(g.dom, x + ":created", k), S(g.dom, x + ":updated", k), S(g.dom, x + ":deleted", k), S(g.dom, x + ":bulk-deleted", k), S(g.dom, x + ":error", (q) => g._reconcileServerMutation("error", q.detail));
    });
  }
  p.prototype._onQueueSend = function(g) {
    this.refreshMapper();
    const A = this.findChildren();
    if (!A.connector || !A.queue) return;
    const S = g.meta || {}, C = m(A.connectorEl), L = g.idempotencyKey || g.entryId, y = {
      create: () => I(A.connectorEl, C + ":request-create", { data: g.payload, url: S.action || null, idempotencyKey: L, meta: { entryId: g.entryId, queued: !0, op: "create", tempId: S.tempId } }),
      update: () => I(A.connectorEl, C + ":request-update", { id: g.targetId, data: g.payload, expected_version: g.expectedVersion, url: S.action || null, idempotencyKey: L, meta: { entryId: g.entryId, queued: !0, op: "update", id: g.targetId } }),
      delete: () => I(A.connectorEl, C + ":request-delete", { id: g.targetId, idempotencyKey: L, meta: { entryId: g.entryId, queued: !0, op: "delete", id: g.targetId } }),
      "bulk-delete": () => {
        var w;
        return I(A.connectorEl, C + ":request-bulk-delete", { ids: ((w = g.payload) == null ? void 0 : w.ids) || [], idempotencyKey: L, meta: { entryId: g.entryId, queued: !0, op: "bulk-delete", bulkKey: S.bulkKey } });
      }
    };
    y[g.op] && y[g.op]();
  }, p.prototype._onFormSubmit = function(g) {
    const A = g.target;
    if (g.defaultPrevented) return;
    const S = A.hasAttribute(n) ? A.getAttribute(n) : null;
    if (S === null || (S ? !this._owns(S) : A.closest("[" + t + "]") !== this.dom)) return;
    const C = rr(A);
    if (C !== "POST" && C !== "PUT" && C !== "PATCH") return;
    g.preventDefault();
    const L = on(A);
    delete L._method, delete L._token;
    const y = L.id, w = L.expected_version, E = A.getAttribute("action") || "", v = this.findChildren();
    delete L.id, delete L.expected_version, C === "POST" ? this._fanOutCreate(v, L, E) : this._fanOutUpdate(v, y, L, w, E);
  };
  function f({ targetEl: g, kind: A, offset: S, queryGen: C }) {
    A !== "table" && A !== "list" && A !== "chart" || (S != null && I(g, "ashlar-" + A + ":page-failed", { offset: S, queryGen: C }), I(g, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: C }));
  }
  p.prototype._reconcileServerFetch = async function(g) {
    if (!g) return;
    const A = g.meta || {}, S = this.findChildren(), C = g.data;
    if (A.kind && !this._currentRead(A)) return;
    this.refreshMapper();
    const L = Array.isArray(C) ? C : (C == null ? void 0 : C.data) || [];
    if (!Array.isArray(L)) return;
    const y = Array.isArray(C == null ? void 0 : C.deleted) ? C.deleted : [], w = Array.isArray(C) ? Math.floor(Date.now() / 1e3) : (C == null ? void 0 : C.synced_at) ?? (C == null ? void 0 : C.since) ?? Math.floor(Date.now() / 1e3), E = L.map((q) => this.mapper.ingress(q)), v = !S.store || S.store.initializationError;
    if (v && !A.kind) return;
    if (!A.kind) return I(S.storeEl, "ashlar-data-store:request-apply-sync", {
      records: E,
      deletedIds: y,
      syncedAt: w,
      meta: { total: g.total, filtered: g.filtered }
    });
    const { targetEl: b, kind: T } = A;
    let k = E;
    v || I(S.storeEl, "ashlar-data-store:request-apply-query", {
      records: E,
      meta: { total: g.total },
      respondWith: (q) => {
        k = q;
      }
    });
    const x = await k;
    if (this._currentRead(A))
      if (T === "table" || T === "list" || T === "chart")
        this._deliverRows({ ...A, offset: g.offset ?? A.offset }, x, g.total ?? x.length, g.filtered ?? x.length);
      else if (T === "options") {
        const q = v ? x : (await S.store.getAll({})).data;
        this._currentRead(A) && I(b, "ashlar-options:set-data", { data: q });
      } else T === "stat" && I(b, "ashlar-stat:set-count", { count: g.filtered ?? g.total ?? E.length });
  }, p.prototype._reconcileServerMutation = function(g, A) {
    var L;
    if (!A) return;
    const S = this.findChildren(), C = A.meta || {};
    if (g === "create") {
      if (!A.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), C);
      const y = this.mapper.ingress(A.record);
      (S.storeEl ? this._requestStoreMutation(S, "update", { id: C.tempId, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:resolve-create", { entryId: C.entryId, oldKey: C.tempId, newId: y.id });
      }).catch((w) => this._reportError("create-reconcile", w, C));
    } else if (g === "update") {
      const y = A.record ? this.mapper.ingress(A.record) : null;
      (S.storeEl && y ? this._requestStoreMutation(S, "update", { id: C.id, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
      }).catch((w) => this._reportError("update-reconcile", w, C));
    } else if (g === "ack")
      C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
    else if (g === "error") {
      const y = A.status || ((L = A.error) == null ? void 0 : L.status) || 0;
      if (C.kind)
        return this._currentRead(C) ? (f(C), this._reportError("connector-error", A.error || A, C)) : void 0;
      C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:nack", { entryId: C.entryId, reason: y === 401 || y === 419 ? "auth" : y === 0 || y >= 500 ? "retry" : "drop" }), S.storeEl && (I(S.storeEl, "ashlar-data-store:request-sync-failed", { error: A.error || A, status: y }), C.queued || (C.op === "update" && C.snapshot ? I(S.storeEl, "ashlar-data-store:request-update", { id: C.id, data: C.snapshot }) : C.op === "create" && C.tempId ? I(S.storeEl, "ashlar-data-store:request-delete", { id: C.tempId }) : C.op === "delete" && C.snapshot && I(S.storeEl, "ashlar-data-store:request-create", { tempId: C.id, data: C.snapshot }))), this._reportError("connector-error", A.error || A, C);
    }
  }, p.prototype.destroy = function() {
    var g;
    if (this.dom[e]) {
      for (this._destroyed = !0; (g = this._unsubs) != null && g.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function _(g, A) {
    const S = g[e];
    if (S) {
      if (A === "data-ashlar-data-coordinator-mapper") S.refreshMapper();
      else if (A === i || A === l || A === h || A === a) {
        if (A === i) {
          const C = g.getAttribute(i) || "";
          g.hasAttribute("data-ashlar-search") && g.getAttribute("data-ashlar-search") !== C && g.setAttribute("data-ashlar-search", C);
        }
        S._queueQueryRefresh();
      }
    }
  }
  const u = z(t, e, p, "ashlar-data-coordinator", {
    attributes: s
  });
  u.init = u;
})();
const as = "ashlar_api_queue", is = 2, Z = "outbox", it = "_queue_meta";
function lt(t, e) {
  return t.error || new Error(e);
}
function Ft(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function Jn(t) {
  return "seq:" + t;
}
function fe(t) {
  return "paused:" + t;
}
function Yn(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function ss(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function os(t, e, n, i) {
  const l = /* @__PURE__ */ new Map(), h = [], a = [];
  for (const s of t || [])
    l.has(s.chainKey) || l.set(s.chainKey, []), l.get(s.chainKey).push(s);
  return l.forEach((s, o) => {
    s.sort((c, m) => c.seq - m.seq);
    const r = s[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > i) {
        a.push({ chainKey: o, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > i) {
        a.push({ chainKey: o, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = i + n, r.updatedAt = i, h.push(r);
    }
  }), { entries: h, wakeups: a };
}
function ls(t, e, n, i, l) {
  const h = [], a = [];
  for (const s of t || []) {
    if (s.entryId === e) {
      a.push(s.entryId);
      continue;
    }
    s.chainKey === n && (s.chainKey = i, s.targetId === n && (s.targetId = i), s.meta && s.meta.id === n && (s.meta.id = i), s.meta && typeof s.meta.action == "string" && (s.meta.action = ss(s.meta.action, n, i)), s.updatedAt = l, h.push(s));
  }
  return { changed: h, deleted: a };
}
class cs {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || as, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const i = this.indexedDB.open(this.dbName, is);
      i.onupgradeneeded = (l) => {
        const h = l.target.result;
        let a;
        h.objectStoreNames.contains(Z) ? a = l.target.transaction.objectStore(Z) : a = h.createObjectStore(Z, { keyPath: "entryId" }), a.indexNames.contains("by_scope_chain") || a.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), a.indexNames.contains("by_scope_seq") || a.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), h.objectStoreNames.contains(it) || h.createObjectStore(it, { keyPath: "key" });
      }, i.onerror = () => n(lt(i, "Queue database open failed")), i.onsuccess = (l) => {
        this._db = l.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const i = this.indexedDB.deleteDatabase(this.dbName);
      i.onsuccess = () => e(), i.onerror = () => n(lt(i, "Queue database delete failed")), i.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((i, l) => {
      const a = n.transaction(Z, "readonly").objectStore(Z).index("by_scope_seq").getAll(Ft(this.keyRange, e));
      a.onsuccess = () => i(a.result || []), a.onerror = () => l(lt(a, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((i) => i ? new Promise((l, h) => {
      const a = i.transaction([it, Z], "readwrite"), s = a.objectStore(it), o = a.objectStore(Z), r = Jn(e);
      let c = null;
      const m = (d) => {
        const f = d + 1;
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
        }, s.put({ key: r, value: f }), o.put(c);
      }, p = s.get(r);
      p.onerror = () => h(lt(p, "Queue sequence read failed")), p.onsuccess = () => {
        const d = p.result;
        if (d && typeof d.value == "number") {
          m(d.value);
          return;
        }
        const f = o.index("by_scope_seq").getAll(Ft(this.keyRange, e));
        f.onerror = () => h(lt(f, "Queue sequence migration failed")), f.onsuccess = () => {
          const _ = (f.result || []).reduce((u, g) => Math.max(u, g.seq || 0), 0);
          m(_);
        };
      }, a.oncomplete = () => l(c), a.onerror = () => h(a.error || new Error("Queue enqueue transaction failed")), a.onabort = () => h(a.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, i) {
    return this.open().then((l) => l ? new Promise((h, a) => {
      const s = l.transaction(Z, "readwrite"), o = s.objectStore(Z), r = o.index("by_scope_seq").getAll(Ft(this.keyRange, e)), c = this.now();
      let m = { entries: [], wakeups: [] };
      r.onerror = () => a(lt(r, "Queue claim read failed")), r.onsuccess = () => {
        m = os(r.result || [], n, i, c);
        for (const p of m.entries) o.put(p);
      }, s.oncomplete = () => h(m), s.onerror = () => a(s.error || new Error("Queue claim transaction failed")), s.onabort = () => a(s.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (i, l) => (l.delete(i.entryId), { status: "acked", entry: i }));
  }
  nack(e, n, i, l) {
    l = l || {};
    const h = l.maxAttempts || 8, a = l.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((s) => s ? new Promise((o, r) => {
      const c = s.transaction([Z, it], "readwrite"), m = c.objectStore(Z), p = c.objectStore(it), d = m.get(n);
      let f = null;
      d.onerror = () => r(lt(d, "Queue nack read failed")), d.onsuccess = () => {
        const _ = d.result;
        if (!(!_ || _.scope !== e)) {
          if (i === "drop") {
            m.delete(_.entryId), f = { status: "dropped", entry: _ };
            return;
          }
          if (Yn(_), _.updatedAt = this.now(), i === "auth") {
            _.status = "pending", m.put(_), p.put({ key: fe(e), value: "auth" }), f = { status: "auth", entry: _ };
            return;
          }
          if (i === "retry") {
            if (_.attempts = (_.attempts || 0) + 1, _.attempts >= h) {
              _.status = "failed", _.nextAttemptAt = 0, m.put(_), f = { status: "failed", entry: _ };
              return;
            }
            const u = a[Math.min(_.attempts - 1, a.length - 1)];
            _.status = "pending", _.nextAttemptAt = this.now() + u, m.put(_), f = { status: "retry", entry: _, delay: u };
          }
        }
      }, c.oncomplete = () => o(f), c.onerror = () => r(c.error || new Error("Queue nack transaction failed")), c.onabort = () => r(c.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, i) {
    return this._remapTransaction(e, null, n, i);
  }
  resolveCreate(e, n, i, l) {
    return this._remapTransaction(e, n, i, l);
  }
  _remapTransaction(e, n, i, l) {
    return this.open().then((h) => h ? new Promise((a, s) => {
      const o = h.transaction(Z, "readwrite"), r = o.objectStore(Z), c = r.index("by_scope_seq").getAll(Ft(this.keyRange, e));
      let m = { changed: [], deleted: [] };
      c.onerror = () => s(lt(c, "Queue remap read failed")), c.onsuccess = () => {
        m = ls(c.result || [], n, i, l, this.now());
        for (const p of m.deleted) r.delete(p);
        for (const p of m.changed) r.put(p);
      }, o.oncomplete = () => a(m.changed), o.onerror = () => s(o.error || new Error("Queue remap transaction failed")), o.onabort = () => s(o.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((i, l) => {
      const h = n.transaction(Z, "readwrite"), a = h.objectStore(Z), s = a.index("by_scope_seq").getAll(Ft(this.keyRange, e));
      let o = 0;
      s.onerror = () => l(lt(s, "Queue failed-entry read failed")), s.onsuccess = () => {
        for (const r of s.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), Yn(r), a.put(r), o++);
      }, h.oncomplete = () => i(o), h.onerror = () => l(h.error || new Error("Queue failed-entry reset failed")), h.onabort = () => l(h.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((i, l) => {
      const a = n.transaction(it, "readonly").objectStore(it).get(fe(e));
      a.onsuccess = () => {
        const s = a.result ? a.result.value : !1;
        i(s || !1);
      }, a.onerror = () => l(lt(a, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((i) => {
      if (i)
        return new Promise((l, h) => {
          const a = i.transaction(it, "readwrite"), s = typeof n == "string" ? n : n ? "manual" : !1;
          a.objectStore(it).put({ key: fe(e), value: s }), a.oncomplete = () => l(), a.onerror = () => h(a.error || new Error("Queue pause-state write failed")), a.onabort = () => h(a.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((i, l) => {
          const h = n.transaction([Z, it], "readwrite"), s = h.objectStore(Z).index("by_scope_seq").openCursor(Ft(this.keyRange, e));
          s.onsuccess = (o) => {
            const r = o.target.result;
            r && (r.delete(), r.continue());
          }, s.onerror = () => l(lt(s, "Queue clear failed")), h.objectStore(it).delete(Jn(e)), h.objectStore(it).delete(fe(e)), h.oncomplete = () => i(), h.onerror = () => l(h.error || new Error("Queue clear transaction failed")), h.onabort = () => l(h.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, i) {
    return this.open().then((l) => l ? new Promise((h, a) => {
      const s = l.transaction(Z, "readwrite"), o = s.objectStore(Z), r = o.get(n);
      let c = null;
      r.onerror = () => a(lt(r, "Queue entry read failed")), r.onsuccess = () => {
        const m = r.result;
        !m || m.scope !== e || (c = i(m, o));
      }, s.oncomplete = () => h(c), s.onerror = () => a(s.error || new Error("Queue entry transaction failed")), s.onabort = () => a(s.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], i = 8, l = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function h(r) {
    const c = r[e];
    c && c._drain();
  }
  const a = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: h, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, s = new cs({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: ut
  });
  function o(r) {
    this.dom = r, r[e] = this;
    const c = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (c ? c.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = ut(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const m = this;
    return s.open().then((p) => p ? s.getPaused(m.scope) : (console.warn("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((p) => {
      if (m._paused = !!p, m._paused) {
        const d = typeof p == "string" ? p : "auth";
        I(m.dom, "ashlar-api-queue:paused", { reason: d, restored: !0 });
      }
      return m._emitPendingCount();
    }).then(() => m._drain()).catch((p) => {
      console.error("[ashlar-api-queue] Initialization failed:", p), I(m.dom, "ashlar-api-queue:error", { operation: "initialize", error: p });
    }), this;
  }
  o.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, o.prototype._emitPendingCount = function() {
    const r = this;
    return s.allForScope(r.scope).then((c) => (I(r.dom, "ashlar-api-queue:pending-count", { count: c.length, scope: r.scope }), c.length === 0 && I(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), c));
  }, o.prototype._clearTimer = function(r) {
    const c = this._timers.get(r);
    c && (clearTimeout(c), this._timers.delete(r));
  }, o.prototype._scheduleTimer = function(r, c) {
    const m = Math.max(0, c), p = this._timers.get(r);
    p && clearTimeout(p);
    const d = this, f = setTimeout(() => {
      d._timers.delete(r), d._drain();
    }, m);
    this._timers.set(r, f);
  }, o.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = s.claimReady(r.scope, r._workerId, l).then((c) => {
      for (const m of c.wakeups)
        r._scheduleTimer(m.chainKey, m.at - Date.now());
      for (const m of c.entries)
        r._clearTimer(m.chainKey), I(r.dom, "ashlar-api-queue:send", {
          entryId: m.entryId,
          chainKey: m.chainKey,
          op: m.op,
          targetId: m.targetId,
          payload: m.payload,
          expectedVersion: m.expectedVersion,
          idempotencyKey: m.entryId,
          meta: m.meta
        });
    }).catch((c) => {
      console.error("[ashlar-api-queue] Drain failed:", c), I(r.dom, "ashlar-api-queue:error", { operation: "drain", error: c });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, o.prototype._onEnqueue = function(r) {
    const c = this;
    return s.enqueue(c.scope, r.detail || {}).then((m) => {
      if (m)
        return c._emitPendingCount().then((p) => (I(c.dom, "ashlar-api-queue:enqueued", {
          entryId: m.entryId,
          chainKey: m.chainKey,
          count: p.length
        }), c._drain()));
    }).catch((m) => {
      I(c.dom, "ashlar-api-queue:error", { operation: "enqueue", error: m });
    });
  }, o.prototype._onAck = function(r) {
    const c = this, m = r.detail || {};
    return s.ack(c.scope, m.entryId).then(() => c._emitPendingCount()).then(() => c._drain()).catch((p) => {
      I(c.dom, "ashlar-api-queue:error", { operation: "ack", entryId: m.entryId, error: p });
    });
  }, o.prototype._onNack = function(r) {
    const c = this, m = r.detail || {};
    return s.nack(c.scope, m.entryId, m.reason, {
      maxAttempts: i,
      backoff: n
    }).then((p) => {
      if (p)
        return p.status === "failed" ? I(c.dom, "ashlar-api-queue:failed", {
          entryId: p.entry.entryId,
          chainKey: p.entry.chainKey,
          attempts: p.entry.attempts
        }) : p.status === "retry" ? c._scheduleTimer(p.entry.chainKey, p.delay) : p.status === "auth" && (c._paused = !0, I(c.dom, "ashlar-api-queue:paused", { reason: "auth" }), I(c.dom, "ashlar-api-queue:auth-required", {
          entryId: p.entry.entryId,
          chainKey: p.entry.chainKey
        })), c._emitPendingCount().then(() => {
          if (p.status === "dropped") return c._drain();
        });
    }).catch((p) => {
      I(c.dom, "ashlar-api-queue:error", { operation: "nack", entryId: m.entryId, error: p });
    });
  }, o.prototype._onRemap = function(r) {
    const c = this, m = r.detail || {};
    return s.remap(c.scope, m.oldKey, m.newId).catch((p) => {
      I(c.dom, "ashlar-api-queue:error", { operation: "remap", error: p });
    });
  }, o.prototype._onResolveCreate = function(r) {
    const c = this, m = r.detail || {};
    return s.resolveCreate(c.scope, m.entryId, m.oldKey, m.newId).then(() => c._emitPendingCount()).then(() => c._drain()).catch((p) => {
      I(c.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: m.entryId,
        error: p
      });
    });
  }, o.prototype._onResume = function() {
    const r = this;
    return s.setPaused(r.scope, !1).then(() => (r._paused = !1, I(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((c) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "resume", error: c });
    });
  }, o.prototype._onPause = function() {
    const r = this;
    return s.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, I(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((c) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "pause", error: c });
    });
  }, o.prototype._onDrain = function() {
    const r = this;
    return s.resetFailed(r.scope).then(() => {
      const c = r._drainPromise;
      return c ? c.then(() => r._drain()) : r._drain();
    }).catch((c) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: c });
    });
  }, o.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((c) => clearTimeout(c)), r._timers.clear(), s.clear(r.scope).then(() => {
      r._paused = !1, I(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), I(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((c) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "clear", error: c });
    });
  }, o.prototype._bindEvents = function() {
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
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((c) => clearTimeout(c)), r._timers.clear(), delete r.dom[e];
  }, z(t, e, o, "ashlar-api-queue", {
    attributes: a
  });
})();
function sa(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Pt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function ds(t, e, n) {
  const i = sa(t);
  return i === null || i < 0 ? 0 : Math.min(i, Math.min(e, n) / 2);
}
function us(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function hs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function fs(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, i = e.xField || "label", l = e.yField || "value", h = e.includeZero !== !1, a = ds(e.padding, n.width, n.height), s = Array.isArray(t) ? t : [], o = [];
  for (let C = 0; C < s.length; C++) {
    const L = s[C] || {}, y = sa(L[l]);
    y !== null && o.push({
      record: L,
      sourceIndex: C,
      label: L[i] == null ? String(C + 1) : String(L[i]),
      value: y
    });
  }
  if (o.length === 0)
    return {
      points: [],
      linePoints: "",
      areaPoints: "",
      count: 0,
      min: null,
      max: null,
      domainMin: 0,
      domainMax: 1,
      baselineY: n.y + n.height - a
    };
  let r = o[0].value, c = o[0].value;
  for (let C = 1; C < o.length; C++)
    o[C].value < r && (r = o[C].value), o[C].value > c && (c = o[C].value);
  let m = r, p = c;
  h && (m = Math.min(0, m), p = Math.max(0, p)), m === p && (p === 0 ? p = 1 : p > 0 ? m = 0 : p = 0);
  const d = Math.max(1, n.width - a * 2), f = Math.max(1, n.height - a * 2), _ = p - m, u = n.y + n.height - a - (0 - m) / _ * f, g = [];
  for (let C = 0; C < o.length; C++) {
    const L = o[C], y = o.length === 1 ? 0.5 : C / (o.length - 1), w = n.x + a + y * d, E = n.y + n.height - a - (L.value - m) / _ * f;
    g.push({
      record: L.record,
      sourceIndex: L.sourceIndex,
      label: L.label,
      value: L.value,
      x: w,
      y: E,
      pointString: Pt(w) + "," + Pt(E)
    });
  }
  const A = g.map((C) => C.pointString).join(" ");
  let S = "";
  if (g.length > 0) {
    const C = g[0], L = g[g.length - 1], y = Pt(C.x) + "," + Pt(u), w = Pt(L.x) + "," + Pt(u);
    S = y + " " + A + " " + w;
  }
  return {
    points: g,
    linePoints: A,
    areaPoints: S,
    count: g.length,
    min: r,
    max: c,
    domainMin: m,
    domainMax: p,
    baselineY: u
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(r) {
    const c = r[e];
    c && c.requestData();
  }
  function l(r) {
    const c = r[e];
    c && c._render();
  }
  const h = {
    "data-ashlar-chart": { prop: "name", type: "string", read: G, fallback: "", effect: l, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: i, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: i, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: l, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: l, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: l, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: l, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: l, description: "Forces Y axis scale to start at zero" }
  }, a = X(h);
  function s(r, c) {
    r && (r.textContent = c);
  }
  function o(r) {
    this.dom = r, Q(this, r, a), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const c = this;
    return this._onSetData = function(m) {
      const p = m.detail || {};
      c._data = Array.isArray(p.data) ? p.data : [], c.isLoaded = !0, c._setLoading(!1), c._render();
    }, this._onSetLoading = function(m) {
      c._setLoading(!!(m.detail && m.detail.loading));
    }, this._onRefresh = function() {
      c.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  o.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), c = r === null ? NaN : Number(r), m = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(c) && c >= 0 ? c : 16,
      type: m === "area" || m === "polygon" ? "area" : "line",
      viewBox: this.plot && us(this.plot.getAttribute("viewBox")) || n
    };
  }, o.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, o.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const c = this.name + "-label", m = '[data-ashlar-template="' + c + '"]';
    if (!this.dom.querySelector(m) && !document.querySelector(m)) return;
    const p = et(this.dom, c, "ashlar-chart");
    if (!p) return;
    const d = J(this.dom);
    for (const f of r.points) {
      const _ = p.cloneNode(!0);
      un(_, {
        label: f.label,
        value: tt(f.value, d)
      }), this.labels.appendChild(_);
    }
  }, o.prototype._render = function() {
    const r = this._readOptions(), c = fs(this._data, r);
    this.model = c, this.line && (this.line.setAttribute("points", c.linePoints), this.line.toggleAttribute("hidden", c.count === 0)), this.area && (this.area.setAttribute("points", c.areaPoints), this.area.toggleAttribute("hidden", c.count === 0 || r.type !== "area"));
    const m = c.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", m), this.empty && this.empty.toggleAttribute("hidden", !m);
    const p = J(this.dom);
    s(this.minimum, tt(c.min, p)), s(this.maximum, tt(c.max, p)), s(this.count, tt(c.count, p)), this._renderLabels(c), I(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: c.count,
      min: c.min,
      max: c.max
    });
  }, o.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, I(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: hs(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, z(t, e, o, "ashlar-chart", {
    attributes: h
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: G, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: G, fallback: "name", description: "Field name used for option visible label text" }
  }, i = X(n);
  function l(h) {
    this.dom = h, Q(this, h, i);
    const a = this;
    return this._onSetData = function(s) {
      s.detail && a._rebuild(s.detail.data || []);
    }, h.addEventListener("ashlar-options:set-data", this._onSetData), I(h, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  l.prototype._rebuild = function(h) {
    const a = this.dom, s = this._valueField, o = this._labelField, r = a.getAttribute("data-ashlar-value") || a.value, c = a.querySelectorAll("option");
    for (let p = c.length - 1; p >= 0; p--)
      c[p].value !== "" && a.removeChild(c[p]);
    for (let p = 0; p < h.length; p++) {
      const d = h[p], f = document.createElement("option");
      f.value = String(d[s]), f.textContent = d[o] != null ? d[o] : "", a.appendChild(f);
    }
    const m = a.options;
    for (let p = 0; p < m.length; p++)
      if (m[p].value === String(r)) {
        a.value = String(r);
        break;
      }
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, z(t, e, l, "ashlar-options", {
    attributes: n
  });
})();
function ps(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), i = t.slice(e + 1).trim();
  if (!n) return null;
  const l = {};
  return l[n] = [i], l;
}
function ms(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: G, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, i = X(n);
  function l(h) {
    return this.dom = h, Q(this, h, i), this._onSetCount = function(a) {
      h.textContent = ms(a.detail && a.detail.count), h.classList.remove("is-loading");
    }, h.addEventListener("ashlar-stat:set-count", this._onSetCount), I(h, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: ps(this._filterRaw)
    }), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, z(t, e, l, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", i = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set();
  let h = null;
  const a = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), s = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), o = "ashlar_icon:", r = "ashlar_icon:v", c = "1";
  function m() {
    try {
      if (localStorage.getItem(r) !== c) {
        for (let A = localStorage.length - 1; A >= 0; A--) {
          const S = localStorage.key(A);
          S && S.indexOf(o) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, c);
      }
    } catch {
    }
  }
  m();
  function p() {
    return h || (h = document.getElementById(t), h || (h = document.createElementNS("http://www.w3.org/2000/svg", "svg"), h.id = t, h.setAttribute("hidden", ""), h.setAttribute("aria-hidden", "true"), h.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(h, document.body.firstChild))), h;
  }
  function d(A) {
    return A.indexOf(n) === 0 ? s + "/" + A.slice(n.length) + ".svg" : a + "/" + A.slice(e.length) + ".svg";
  }
  function f(A, S) {
    const C = S.match(/viewBox="([^"]+)"/), L = C ? C[1] : "0 0 24 24", y = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), w = y ? y[1].trim() : "", E = S.match(/<svg([^>]*)>/i), v = E ? E[1] : "", b = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    b.id = A, b.setAttribute("viewBox", L), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(T) {
      const k = v.match(new RegExp(T + '="([^"]*)"'));
      k && b.setAttribute(T, k[1]);
    }), b.innerHTML = w, p().querySelector("defs").appendChild(b);
  }
  function _(A) {
    if (i.has(A) || l.has(A)) return;
    if (A.indexOf(n) === 0 && !s) {
      console.warn("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", A);
      return;
    }
    const S = A.slice(1);
    try {
      const L = localStorage.getItem(o + S);
      if (L) {
        f(S, L), i.add(A);
        return;
      }
    } catch {
    }
    l.add(A);
    const C = d(A);
    fetch(C).then(function(L) {
      if (!L.ok) throw new Error(L.status);
      return L.text();
    }).then(function(L) {
      f(S, L), i.add(A), l.delete(A);
      try {
        localStorage.setItem(o + S, L);
      } catch {
      }
    }).catch(function(L) {
      console.error("[ashlar-icon] Fetch failed for:", S, L), l.delete(A);
    });
  }
  function u(A) {
    const S = 'use[href^="' + e + '"], use[href^="' + n + '"]', C = A.querySelectorAll ? A.querySelectorAll(S) : [];
    if (A.matches && A.matches(S)) {
      const L = A.getAttribute("href");
      L && _(L);
    }
    Array.prototype.forEach.call(C, function(L) {
      const y = L.getAttribute("href");
      y && _(y);
    });
  }
  function g() {
    u(document), pt(function() {
      ke({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(A) {
          u(A);
        }
      }), jt(["href"], function(A) {
        if ((A.tagName ? A.tagName.toLowerCase() : "") === "use") {
          const C = A.getAttribute("href");
          C && (C.indexOf(e) === 0 || C.indexOf(n) === 0) && _(C);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", g) : g();
})();
const vn = /* @__PURE__ */ new Set([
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
  "data-ashlar-filter-reset",
  "data-ashlar-filter-search",
  "data-ashlar-filter-target",
  "data-ashlar-filter-value",
  "data-ashlar-filter-values",
  "data-ashlar-fluid",
  "data-ashlar-form",
  "data-ashlar-form-action-edit",
  "data-ashlar-form-action-method",
  "data-ashlar-hash",
  "data-ashlar-include",
  "data-ashlar-initial-value",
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
function gs(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let i = 0; i <= e.length; i++) n[i] = [i];
  for (let i = 0; i <= t.length; i++) n[0][i] = i;
  for (let i = 1; i <= e.length; i++)
    for (let l = 1; l <= t.length; l++)
      e.charAt(i - 1) === t.charAt(l - 1) ? n[i][l] = n[i - 1][l - 1] : n[i][l] = Math.min(
        n[i - 1][l - 1] + 1,
        n[i][l - 1] + 1,
        n[i - 1][l] + 1
      );
  return n[e.length][t.length];
}
function _s(t, e = vn) {
  if (e.has(t)) return null;
  let n = null, i = 1 / 0;
  const l = Math.max(3, Math.floor(t.length * 0.4));
  for (const h of e) {
    if (Math.abs(t.length - h.length) > 3 || Math.abs(t.length - h.length) >= i) continue;
    const a = gs(t, h);
    a < i && (i = a, n = h);
  }
  return i <= l ? n : null;
}
function oa(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function ys(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const i = [], l = [n, ...n.querySelectorAll("*")];
  for (let h = 0; h < l.length; h++) {
    const a = l[h];
    if (a.attributes)
      for (let s = 0; s < a.attributes.length; s++) {
        const o = a.attributes[s];
        if (o.name.startsWith("data-ashlar-") && o.name.endsWith("-for")) {
          const r = (o.value || "").trim();
          if (!r) {
            i.push({
              type: "id-empty",
              element: a,
              attribute: o.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${a.tagName.toLowerCase()} ${o.name}="">.`
            });
            continue;
          }
          e.getElementById(r) || e.querySelector("#" + oa(r)) || i.push({
            type: "id-unresolved",
            element: a,
            attribute: o.name,
            targetId: r,
            message: `[ashlar-debug] Unresolved ID reference: <${a.tagName.toLowerCase()} ${o.name}="${r}"> targets "#${r}", but no element with id="${r}" exists in the document.`
          });
        }
      }
  }
  return i;
}
function bs(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const i = [], l = [n, ...n.querySelectorAll("*")];
  for (let h = 0; h < l.length; h++) {
    const a = l[h];
    if (a.attributes)
      for (let s = 0; s < a.attributes.length; s++) {
        const o = a.attributes[s];
        if (o.name.startsWith("data-ashlar-") && (o.name.endsWith("-source") || o.name.endsWith("-store")) && o.name !== "data-ashlar-data-store") {
          const c = (o.value || "").trim();
          if (!c) {
            i.push({
              type: "store-empty",
              element: a,
              attribute: o.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${a.tagName.toLowerCase()} ${o.name}="">.`
            });
            continue;
          }
          const m = oa(c), p = e.querySelector(`[data-ashlar-data-store="${m}"], [data-ashlar-store="${m}"]`), d = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(c);
          !p && !d && i.push({
            type: "store-unresolved",
            element: a,
            attribute: o.name,
            storeName: c,
            message: `[ashlar-debug] Unresolved store reference: <${a.tagName.toLowerCase()} ${o.name}="${c}"> targets store "${c}", but no [data-ashlar-data-store="${c}"] exists in the document.`
          });
        }
      }
  }
  return i;
}
function ws(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], i = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && i.unshift(e);
  const l = /* @__PURE__ */ new Map();
  for (let h = 0; h < i.length; h++) {
    const a = i[h], s = (a.getAttribute("data-ashlar-data-store") || "").trim();
    s && (l.has(s) || l.set(s, []), l.get(s).push(a));
  }
  for (const [h, a] of l.entries())
    a.length > 1 && n.push({
      type: "store-duplicate",
      storeName: h,
      elements: a,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${h}". Store names must be unique across the document.`
    });
  return n;
}
function vs(t = typeof document < "u" ? document : null, e = vn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const i = [], l = [n, ...n.querySelectorAll("*")];
  for (let h = 0; h < l.length; h++) {
    const a = l[h];
    if (a.attributes)
      for (let s = 0; s < a.attributes.length; s++) {
        const o = a.attributes[s];
        if (!o.name.startsWith("data-ashlar-") || e.has(o.name)) continue;
        const r = _s(o.name, e);
        i.push({
          type: "attribute-unknown",
          element: a,
          attribute: o.name,
          suggestion: r,
          message: `[ashlar-debug] Unknown attribute "${o.name}" on <${a.tagName.toLowerCase()}>.${r ? ` Did you mean "${r}"?` : ""}`
        });
      }
  }
  return i;
}
function nn(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || vn, i = ys(t), l = bs(t), h = ws(t), a = vs(t, n), s = [
    ...i,
    ...l,
    ...h,
    ...a
  ];
  if (!e.silent)
    for (let o = 0; o < s.length; o++)
      console.warn(s[o].message);
  return {
    idIssues: i,
    storeIssues: l,
    uniquenessIssues: h,
    spellingIssues: a,
    total: s.length
  };
}
let He = null;
function pe(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !an()) return;
  clearTimeout(He);
  const i = () => {
    He = setTimeout(() => {
      He = null;
      const l = nn(t);
      n && n(l);
    }, e);
  };
  if (gr() > 0) return ct(i);
  i();
}
function As(t, e, n, i) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", i), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", i.oldValue, "→", i.newValue), console.groupEnd());
}
let qt = [];
function Es() {
  qt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && qt.push(document.body);
}
function la(t) {
  if (t === window || t === document)
    return qt.indexOf(document.body) !== -1;
  for (let e = 0; e < qt.length; e++)
    if (qt[e].contains(t)) return !0;
  return !1;
}
function Ss(t, e, n, i) {
  la(n) && As(t, e, n, i);
}
function rn() {
  Es(), ha(qt.length > 0 ? Ss : null, qt.length > 0 ? la : null);
}
function Zn() {
  rn();
}
function Ts() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, pt(function() {
    rn(), jt(["data-ashlar-debug"], rn);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  Ts();
  function i(h) {
    return this.dom = h, pe(h), Zn(), this;
  }
  i.prototype.verify = function(h, a) {
    return nn(h || (this.dom ? this.dom.ownerDocument || this.dom : document), a);
  }, i.prototype.destroy = function() {
    delete this.dom[e], Zn();
  };
  const l = z(t, e, i, "ashlar-debug", {
    attributes: n,
    onInit: (h) => pe(h),
    onSubtreeChange: (h) => pe(h)
  });
  l.verify = function(h, a) {
    return nn(h || document, a);
  }, l.schedule = function(h, a, s) {
    return pe(h || document, a, s);
  };
})();
