function ee() {
  if (typeof window > "u") return !1;
  if (window.lnDebug === !0 || window.lnCore && window.lnCore._debugSink) return !0;
  if (typeof document < "u") {
    if (document.documentElement && document.documentElement.hasAttribute("data-ln-debug")) return !0;
    if (document.body)
      return document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null;
  }
  return !1;
}
function Ve(t) {
  if (typeof window > "u") return !1;
  if (window.lnDebug === !0) return !0;
  if (window.lnCore && window.lnCore._debugIsContained)
    return t ? window.lnCore._debugIsContained(t) : window.lnCore._debugSink !== null;
  if (t && t.closest) {
    const e = t.closest("[data-ln-debug]");
    return !(!e || typeof document < "u" && e === document.documentElement);
  }
  return typeof document < "u" && document.body ? document.body.hasAttribute("data-ln-debug") : !1;
}
if (typeof window < "u" && (window.lnCore = window.lnCore || {}, !window.lnCore._warnBound)) {
  window.lnCore._warnBound = !0;
  const t = console.warn;
  console.warn = function(...e) {
    if (typeof e[0] == "string" && (e[0].startsWith("[ln-") || e[0].startsWith("[lnCore"))) {
      let l = null;
      for (let p = 1; p < e.length; p++)
        if (e[p] && e[p].nodeType === 1) {
          l = e[p];
          break;
        }
      if (!Ve(l))
        return;
    }
    t.apply(console, e);
  };
}
function Zi(t, e) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = t, window.lnCore._debugIsContained = e || null;
}
function tr(t) {
  window.lnCore = window.lnCore || {}, window.lnCore._persistSink = t;
}
function x(t, e, n) {
  const l = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, l), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: l
  }));
}
function z(t, e, n) {
  const l = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, l);
  const p = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: l
  });
  return t.dispatchEvent(p), p;
}
function Un(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter();
  const l = {
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  l[n] = t.name, x(t.dom, e, l);
}
function gt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      gt(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function Gt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function xt(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function er(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function $e(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function nr(t, e) {
  return !t || !document.contains(t) || $e(t) || e && typeof t[e] != "function" ? !1 : Gt(t);
}
function zn(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  return !(!n || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || n.startsWith("mailto:") || n.startsWith("tel:") || n === "#" || n.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function yt(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ln-value") ? t.getAttribute("data-ln-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function Kn(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function Ge(t, e) {
  const n = !!(e && e.typed), l = e && e.exclude, p = {}, f = t.elements, a = {};
  if (n)
    for (let c = 0; c < f.length; c++) {
      const s = f[c];
      s.name && s.type === "checkbox" && !s.disabled && (a[s.name] = (a[s.name] || 0) + 1);
    }
  for (let c = 0; c < f.length; c++) {
    const s = f[c];
    if (!(!s.name || s.disabled || s.type === "file" || s.type === "submit" || s.type === "button") && !(l && s.matches && s.matches(l)))
      if (s.type === "checkbox")
        n && a[s.name] === 1 ? p[s.name] = s.checked : (p[s.name] || (p[s.name] = []), s.checked && p[s.name].push(s.value));
      else if (s.type === "radio")
        s.checked && (p[s.name] = s.value);
      else if (s.type === "select-multiple") {
        p[s.name] = [];
        for (let o = 0; o < s.options.length; o++)
          s.options[o].selected && p[s.name].push(s.options[o].value);
      } else if (n && s.type === "hidden")
        p[s.name] = s.value;
      else if (n && (s.type === "number" || s.type === "range")) {
        const o = Number(s.value);
        p[s.name] = s.value === "" || isNaN(o) ? null : o;
      } else
        p[s.name] = s.value;
  }
  return p;
}
function fe(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function Qe(t, e) {
  const n = t.elements, l = [], p = {};
  for (let f = 0; f < n.length; f++) {
    const a = n[f];
    a.name && a.type === "checkbox" && (p[a.name] = (p[a.name] || 0) + 1);
  }
  for (let f = 0; f < n.length; f++) {
    const a = n[f];
    if (a.type === "file" || a.type === "submit" || a.type === "button") continue;
    const c = a.getAttribute("data-ln-fill-as") || a.name;
    if (!c || !(c in e)) continue;
    const s = e[c];
    if (a.type === "checkbox") {
      if (Array.isArray(s))
        a.checked = s.indexOf(a.value) !== -1;
      else if (p[a.name] > 1) {
        const o = String(s).split(",").map(function(m) {
          return m.trim();
        });
        a.checked = o.indexOf(a.value) !== -1;
      } else
        a.checked = fe(s);
      l.push(a);
    } else if (a.type === "radio")
      a.checked = a.value === String(s), l.push(a);
    else if (a.type === "select-multiple") {
      if (Array.isArray(s))
        for (let o = 0; o < a.options.length; o++)
          a.options[o].selected = s.indexOf(a.options[o].value) !== -1;
      l.push(a);
    } else
      a.value = s, a.tagName === "SELECT" && s != null && a.setAttribute("data-ln-value", s), l.push(a);
  }
  return l;
}
function Xe(t, e, { get: n, set: l }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(p) {
      l ? l.call(this, p, (f) => e.set.call(this, f)) : e.set.call(this, p);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = fe, window.lnCore.populateForm = Qe, window.lnCore.serializeForm = Ge, window.lnCore.resolveFormMethod = Kn);
function wt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Kt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function jn(t, e = "ln-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const Wn = {};
function ir(t, e) {
  Wn[t] = e;
}
function rr(t) {
  return Wn[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = ir, window.lnCore.getDataMapper = rr);
function tt(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Ut() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, gt(function() {
    new MutationObserver(function() {
      x(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const Vn = {};
function $n(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  Vn[n] = e;
}
function Tt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return Vn[e] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = $n, window.lnCore.getLocaleFallback = Tt, window.lnCore.ensureLocaleObserver = Ut);
function or(t) {
  const e = t.length, n = new Int32Array(e), l = [];
  for (let a = 0; a < e; a++) {
    const c = t[a];
    let s = 0, o = l.length;
    for (; s < o; ) {
      const m = s + o >> 1;
      t[l[m]] < c ? s = m + 1 : o = m;
    }
    n[a] = s > 0 ? l[s - 1] : -1, l[s] = a;
  }
  const p = new Array(l.length);
  let f = l.length ? l[l.length - 1] : -1;
  for (let a = l.length - 1; a >= 0; a--)
    p[a] = t[f], f = n[f];
  return p;
}
function sr(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function ar(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (let _ = 0; _ < e.length; _++) n.set(e[_], _);
  const l = [];
  let p = !0, f = !1;
  for (let _ = t.firstChild; _; _ = _.nextSibling) {
    const b = n.get(_);
    if (b === void 0) {
      f = !0;
      continue;
    }
    l.length && b < l[l.length - 1] && (p = !1), l.push(b);
  }
  if (f)
    if (!l.length)
      t.textContent = "";
    else
      for (let _ = t.firstChild; _; ) {
        const b = _.nextSibling;
        n.has(_) || t.removeChild(_), _ = b;
      }
  const a = new Uint8Array(e.length), c = p ? l : or(l);
  for (let _ = 0; _ < c.length; _++) a[c[_]] = 1;
  let s = null, o = null, m = null;
  for (let _ = e.length - 1; _ >= 0; _--) {
    const b = e[_];
    if (b.parentNode !== t) {
      o || (o = document.createDocumentFragment()), o.insertBefore(b, o.firstChild), m = b;
      continue;
    }
    o && (t.insertBefore(o, s), o = null, s = m), !a[_] && b.nextSibling !== s && sr(t, b, s), s = b;
  }
  o && t.insertBefore(o, s);
}
const se = /* @__PURE__ */ new Map();
function he(t, e) {
  let n = se.has(t) ? se.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ln-template") !== t) && (n = document.querySelector('[data-ln-template="' + t + '"]'), n ? se.set(t, new WeakRef(n)) : se.delete(t)), n ? n.content.cloneNode(!0) : (console.warn("[" + (e || "ln-core") + '] Template "' + t + '" not found'), null);
}
function it(t, e, n) {
  if (t) {
    const l = t.querySelector('[data-ln-template="' + e + '"]');
    if (l) return l.content.cloneNode(!0);
  }
  return he(e, n);
}
const Ye = "[data-ln-fillable], [data-ln-render-key]";
function Wt(t, e) {
  const n = e.parentElement, l = n ? n.closest(Ye) : null;
  return l !== null && l !== t && t.contains(l);
}
function Gn(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function dt(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(Ye) !== null, l = t.querySelectorAll("[data-ln-field]");
  for (let c = 0; c < l.length; c++) {
    const s = l[c], o = e[s.getAttribute("data-ln-field")];
    o === void 0 || n && Wt(t, s) || Gn(s, o);
  }
  const p = t.querySelectorAll("[data-ln-attr]");
  for (let c = 0; c < p.length; c++) {
    const s = p[c];
    if (n && Wt(t, s)) continue;
    const o = s.getAttribute("data-ln-attr").split(",");
    for (let m = 0; m < o.length; m++) {
      const _ = o[m].trim().split(":");
      if (_.length !== 2) continue;
      const b = _[0].trim(), g = e[_[1].trim()];
      if (g !== void 0)
        if (g === null)
          s.removeAttribute(b);
        else {
          const d = String(g);
          s.getAttribute(b) !== d && s.setAttribute(b, d);
        }
    }
  }
  const f = t.querySelectorAll("[data-ln-show]");
  for (let c = 0; c < f.length; c++) {
    const s = f[c], o = s.getAttribute("data-ln-show");
    o in e && !(n && Wt(t, s)) && s.classList.toggle("hidden", !e[o]);
  }
  const a = t.querySelectorAll("[data-ln-class]");
  for (let c = 0; c < a.length; c++) {
    const s = a[c];
    if (n && Wt(t, s)) continue;
    const o = s.getAttribute("data-ln-class").split(",");
    for (let m = 0; m < o.length; m++) {
      const _ = o[m].trim().split(":");
      if (_.length !== 2) continue;
      const b = _[0].trim(), g = _[1].trim();
      g in e && s.classList.toggle(b, !!e[g]);
    }
  }
  return t;
}
function lr(t, e) {
  t.matches && t.matches("[data-ln-form], [data-ln-fillable]") && (window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ln-form], [data-ln-fillable]");
  for (let l = 0; l < n.length; l++)
    window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", n[l], e ?? null), n[l].dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._fillBound || (window.lnCore._fillBound = !0, document.addEventListener("ln-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ln-fillable]")))
    if (t.detail)
      dt(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(Ye) !== null, l = e.querySelectorAll("[data-ln-field]");
      for (let p = 0; p < l.length; p++)
        n && Wt(e, l[p]) || Gn(l[p], null);
    }
})));
function ne(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const f = n.currentNode;
    f.textContent.indexOf("{{") !== -1 && (f.textContent = f.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(a, c) {
        return e[c] != null ? e[c] : "";
      }
    ));
  }
  const l = function(f, a) {
    return e[a] != null ? e[a] : "";
  }, p = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && p.push(t);
  for (let f = 0; f < p.length; f++) {
    const a = p[f], c = a.attributes;
    for (let s = 0; s < c.length; s++) {
      const o = c[s];
      o.value.indexOf("{{") !== -1 && a.setAttribute(o.name, o.value.replace(/\{\{\s*(\w+)\s*\}\}/g, l));
    }
  }
  return t;
}
const Re = "data-ln-render-key";
function cr(t, e) {
  const n = t.get(e);
  if (n === void 0) return;
  if (!Array.isArray(n))
    return t.delete(e), n;
  const l = n.shift();
  return n.length || t.delete(e), l;
}
function dr(t, e, n, l) {
  const p = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
  for (let a = 0; a < e.length; a++) {
    const c = e[a].getAttribute(Re);
    p.has(c) ? f.add(c) : p.add(c);
  }
  f.size && console.warn(
    "[" + (l || "ln-core") + '] renderList "' + n + '": duplicate keys ' + Array.from(f).map(function(a) {
      return JSON.stringify(a);
    }).join(", "),
    t
  );
}
function ur(t, e, n, l, p, f) {
  const a = /* @__PURE__ */ new Map();
  for (let s = t.firstChild; s; s = s.nextSibling) {
    const o = s.nodeType === 1 ? s.getAttribute(Re) : null;
    if (o === null) continue;
    const m = a.get(o);
    m === void 0 ? a.set(o, s) : Array.isArray(m) ? m.push(s) : a.set(o, [m, s]);
  }
  const c = [];
  for (let s = 0; s < e.length; s++) {
    const o = e[s], m = String(l(o));
    let _ = cr(a, m);
    if (!_) {
      const b = he(n, f);
      if (!b || (ne(b, o), _ = b.firstElementChild, !_)) continue;
      _.setAttribute(Re, m);
    }
    p(_, o, s), c.push(_);
  }
  ar(t, c), ee() && dr(t, c, n, f);
}
function Je(t, e) {
  const n = {}, l = t.querySelectorAll("[" + e + "]");
  for (let p = 0; p < l.length; p++)
    n[l[p].getAttribute(e)] = l[p].textContent, l[p].remove();
  return n;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = ne, window.lnCore.fill = dt, window.lnCore.lnFill = lr, window.lnCore.renderList = ur);
function V(t, e, n) {
  const l = t.getAttribute(e);
  return l === null ? n : l;
}
function Bt(t, e, n) {
  const l = parseInt(t.getAttribute(e), 10);
  return isNaN(l) ? n : l;
}
function Et(t, e, n = !1) {
  const l = t.getAttribute(e);
  if (l === null) return !!n;
  const p = l.trim().toLowerCase();
  return !(p === "false" || p === "0");
}
function Ze(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Ee = /* @__PURE__ */ new Map();
function Qn(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Ee.has(n)) return Ee.get(n);
  const l = new Set(t || []), p = function(f, a) {
    const c = f.getAttribute(a);
    return c !== null && l.has(c) ? c : e;
  };
  return Ee.set(n, p), p;
}
function Xn(t, e, n) {
  const l = parseFloat(t.getAttribute(e));
  return isNaN(l) ? n : l;
}
function tn(t, e, n) {
  const l = t.getAttribute(e);
  if (!l) return n;
  try {
    return JSON.parse(l);
  } catch {
    return n;
  }
}
function Yn(t, e, n, l, p) {
  if (!t || e === null) return !0;
  const f = l || "ln-component", a = t.type;
  if (a === "trigger" || a === "marker" || a === "string" || a === "list" || !a || e === "" && t.fallback !== void 0)
    return !0;
  const c = (s) => {
    p ? console.warn(s, p) : console.warn(s);
  };
  if (a === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (c(`[${f}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (a === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (c(`[${f}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (a === "integer") {
    if (!/^-?\d+$/.test(e))
      return c(`[${f}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (c(`[${f}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (c(`[${f}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (a === "float")
    return isNaN(Number(e)) ? (c(`[${f}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (a === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return c(`[${f}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function X(t, e, n) {
  for (const l in n) {
    const [p, f, a] = n[l];
    Object.defineProperty(t, l, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return p(e, f, a);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function Y(t) {
  const e = {};
  for (const n in t) {
    const l = t[n];
    if (!l || !l.prop) continue;
    let p = l.read;
    if (!p && l.type)
      switch (l.type) {
        case "enum":
          p = Qn(l.values, l.fallback);
          break;
        case "integer":
          p = Bt;
          break;
        case "float":
          p = Xn;
          break;
        case "boolean":
          p = Et;
          break;
        case "list":
          p = Ze;
          break;
        case "json":
          p = tn;
          break;
        case "string":
        default:
          p = V;
          break;
      }
    p || (p = V), e[l.prop] = [p, n, l.fallback];
  }
  return e;
}
function fr(t) {
  const e = {};
  for (const n in t) {
    const l = t[n];
    l && l.effect && (e[n] = l.effect);
  }
  return Object.keys(e).length ? e : null;
}
function hr(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = X, window.lnCore.attrSpec = Y, window.lnCore.attrStr = V, window.lnCore.attrInt = Bt, window.lnCore.attrBool = Et, window.lnCore.attrList = Ze, window.lnCore.attrEnum = Qn, window.lnCore.attrFloat = Xn, window.lnCore.attrJson = tn);
function pe(t, e) {
  if (!t[e.attribute]) {
    window.lnCore._persistSink && t.hasAttribute && t.hasAttribute("data-ln-persist") && window.lnCore._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function Jn(t, e, n, l) {
  if (t.nodeType !== 1) return;
  const f = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", a = { selector: e, attribute: n, ComponentFn: l };
  if (t.matches && t.matches(f) && pe(t, a), t.querySelectorAll) {
    const c = t.querySelectorAll(f);
    for (let s = 0; s < c.length; s++)
      pe(c[s], a);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function pr() {
  typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = (window.lnCore._bootHolds || 0) + 1);
}
function Se() {
  if (typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = Math.max(0, (window.lnCore._bootHolds || 0) - 1), window.lnCore._bootHolds === 0 && window.lnCore._bootQueue)) {
    const t = window.lnCore._bootQueue;
    window.lnCore._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function Zn() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function ut(t) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function ti() {
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function ei(t) {
  const e = ti(), n = t.observed || [];
  for (let l = 0; l < n.length; l++) {
    const p = n[l];
    e.byAttr.has(p) || e.byAttr.set(p, []), e.byAttr.get(p).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const l in t.attributes) {
      e.byDeclaredAttr.has(l) || e.byDeclaredAttr.set(l, []);
      const p = e.byDeclaredAttr.get(l);
      p.some((f) => f.componentTag === t.componentTag) || p.push({
        spec: t.attributes[l],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const l = hr(t);
    if (l === null)
      e.reactiveWildcard.push(t);
    else
      for (const p of l)
        e.byReactive.has(p) || e.byReactive.set(p, []), e.byReactive.get(p).push(t);
  }
  t.persist && e.persist.push(t);
}
function pn(t, e, n, l) {
  for (let p = 0; p < t.length; p++) {
    const f = t[p];
    if (!e[f.attribute]) continue;
    const a = f.effects && f.effects[n];
    a ? a(e, n, l) : f.onAttrChange && (!f.declared || f.declared.has(n)) && f.onAttrChange(e, n, l);
  }
}
function mr(t) {
  const e = t.attributeName, n = e.indexOf("data-ln-") === 0, l = ti(), p = l.byAttr.get(e), f = ee() && l.byDeclaredAttr && l.byDeclaredAttr.has(e);
  if (!n && !p && !f)
    return;
  const a = t.target;
  if (t.oldValue !== a.getAttribute(e)) {
    if (f && Ve(a)) {
      const c = l.byDeclaredAttr.get(e), s = a.getAttribute(e);
      for (let o = 0; o < c.length; o++)
        Yn(c[o].spec, s, e, c[o].componentTag, a);
    }
    if (window.lnCore._debugSink && (n || p) && window.lnCore._debugSink("attr", e, a, { oldValue: t.oldValue, newValue: a.getAttribute(e) }), n) {
      const c = l.byReactive.get(e);
      c && pn(c, a, e, t.oldValue), l.reactiveWildcard.length && pn(l.reactiveWildcard, a, e, t.oldValue);
    }
    if (p)
      for (let c = 0; c < p.length; c++) {
        const s = p[c];
        if (s.handler) {
          s.handler(a, e, t.oldValue);
          continue;
        }
        s.onAttributeChange && a[s.attribute] ? s.onAttributeChange(a, e) : (Jn(a, s.selector, s.attribute, s.ComponentFn), s.onInit && s.onInit(a));
      }
  }
}
function ni() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, gt(function() {
    new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++)
        try {
          mr(e[n]);
        } catch (l) {
          console.error("[ln-core] mutation handler failed", e[n].target, l);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ln-core"));
}
function en() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function nn() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function mn(t, e) {
  if (!document.contains(t))
    if (e.attribute) {
      const n = t[e.attribute];
      if (n && typeof n.destroy == "function")
        try {
          n.destroy();
        } catch (l) {
          console.error("[" + e.attribute + "] destroy failed", t, l);
        }
      delete t[e.attribute];
    } else e.onDestroy && e.onDestroy(t);
}
function ii(t) {
  const e = en();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const p = n.nodeType === 1 ? n : n.parentElement;
    if (p && (p.isContentEditable || p.closest && p.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const l = nn();
  if (t.target && l.length)
    for (let p = 0; p < l.length; p++) {
      const f = l[p], a = f.query, c = t.target.nodeType === 1 ? t.target.matches && t.target.matches(a) ? t.target : t.target.closest ? t.target.closest(a) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(a) : null;
      c && f.onSubtreeChange(c, t);
    }
  for (let p = 0; p < t.addedNodes.length; p++) {
    const f = t.addedNodes[p];
    if (f.nodeType !== 1) continue;
    const a = !!(f.firstElementChild || f.children && f.children.length);
    for (let c = 0; c < e.length; c++) {
      const s = e[c], o = s.query;
      if (o && (f.matches && f.matches(o) && (s.ComponentFn && pe(f, s), s.onInit && s.onInit(f)), a && f.querySelectorAll)) {
        const m = f.querySelectorAll(o);
        for (let _ = 0; _ < m.length; _++)
          s.ComponentFn && pe(m[_], s), s.onInit && s.onInit(m[_]);
      }
    }
  }
  for (let p = 0; p < t.removedNodes.length; p++) {
    const f = t.removedNodes[p];
    if (f.nodeType !== 1 || document.contains(f)) continue;
    const a = !!(f.firstElementChild || f.children && f.children.length);
    for (let c = 0; c < e.length; c++) {
      const s = e[c], o = s.query;
      if (o && (f.matches && f.matches(o) && mn(f, s), a && f.querySelectorAll)) {
        const m = f.querySelectorAll(o);
        for (let _ = 0; _ < m.length; _++) mn(m[_], s);
      }
    }
  }
}
function ri() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, gt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const l = e[n];
        if (l.type === "childList")
          try {
            ii(l);
          } catch (p) {
            console.error("[ln-core] lifecycle handler failed", l.target, p);
          }
      }
    });
    window.lnCore._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ln-core"));
}
function oi(t) {
  if (typeof window > "u") return t();
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let l = 0; l < n.length; l++) {
    const p = n[l];
    if (p.type === "childList")
      try {
        ii(p);
      } catch (f) {
        console.error("[ln-core] lifecycle handler failed", p.target, f);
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
function ie(t, e) {
  ei({ observed: t, handler: e }), ni();
}
function rn(t) {
  if (!t || !t.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  en().push(t), t.onSubtreeChange && nn().push(t), ri();
}
function B(t, e, n, l, p = {}) {
  const f = p.extraAttributes || [], a = p.onAttributeChange || null, c = p.onSubtreeChange || null, s = p.onInit || null, o = p.onAttrChange || null, m = p.effects || null, _ = p.attributes || null, b = _ ? fr(_) : m, g = _ ? new Set(Object.keys(_)) : null, d = p.persist || null;
  function r(v) {
    const h = v || document.body;
    if (Jn(h, t, e, n), _ && ee())
      for (const A in _) {
        const S = _[A], C = Array.from(h.querySelectorAll("[" + A + "]"));
        h.matches && h.matches("[" + A + "]") && C.push(h);
        for (let T = 0; T < C.length; T++) {
          const k = C[T];
          Ve(k) && Yn(S, k.getAttribute(A), A, l, k);
        }
      }
    s && s(h);
  }
  const i = [];
  if (t.indexOf("[") !== -1) {
    const v = /\[([\w-]+)/g;
    let h;
    for (; (h = v.exec(t)) !== null; )
      i.push(h[1]);
  } else
    i.push(t);
  ei({
    selector: t,
    attribute: e,
    componentTag: l,
    attributes: _,
    ComponentFn: n,
    onInit: s,
    observed: i.concat(f),
    onAttributeChange: a,
    onAttrChange: o,
    effects: b,
    declared: g,
    persist: d
  }), ni();
  const y = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, w = p.subtreeQuery || (y ? t : "[" + t + "]"), E = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: c,
    query: w
  };
  en().push(E), c && w && nn().push(E), ri(), window[e] = r, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = B, window.lnCore.observeLifecycle = rn, window.lnCore.withoutLifecycle = oi);
  function u() {
    Zn() > 0 ? ut(function() {
      r(document.body);
    }) : r(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", u) : u(), r;
}
function _e(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const l = t[n];
    if (!(l === "" || l == null) && (e = !0, !Number.isFinite(Number(l))))
      return "string";
  }
  return e ? "number" : "string";
}
function be(t, e, n, l) {
  if (n === "number") {
    const a = parseFloat(t), c = parseFloat(e);
    return (isNaN(a) ? 0 : a) - (isNaN(c) ? 0 : c);
  }
  const p = t != null ? String(t) : "", f = e != null ? String(e) : "";
  return l ? l.compare(p, f) : p < f ? -1 : p > f ? 1 : 0;
}
function Ht(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1, t();
    }));
  };
}
function si(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, l = t.threshold != null ? t.threshold : 25, p = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const f = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, a = typeof t.onChange == "function" ? t.onChange : function() {
  }, c = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
  let m = 0, _ = 0, b = 0, g = { sort: null, filters: {}, search: "" }, d = null, r = 0, i = 0, y = !1;
  function w(h) {
    s.set(h, ++r);
  }
  function E() {
    return !!(g && (g.search || g.filters && Object.keys(g.filters).length));
  }
  function u() {
    if (c.size <= e) return;
    const h = Array.from(c.keys()).sort(function(S, C) {
      return (s.get(S) || 0) - (s.get(C) || 0);
    });
    let A = 0;
    for (; c.size > e && A < h.length; )
      c.delete(h[A]), s.delete(h[A]), A++;
  }
  function v(h, A) {
    o.add(h), f(g, h, A);
  }
  return {
    get: function(h) {
      return c.get(h);
    },
    has: function(h) {
      return c.has(h);
    },
    peek: function() {
      return c.size ? c.values().next().value : void 0;
    },
    get logicalTotal() {
      return m;
    },
    get grandTotal() {
      return _;
    },
    get queryGen() {
      return b;
    },
    get size() {
      return c.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(h, A) {
      clearTimeout(d), i = h;
      for (let q = h; q < A; q++)
        c.has(q) && w(q);
      if (m <= 0) return;
      const S = Math.max(0, h - l), C = Math.min(m, A + l), T = Math.floor(S / n), k = Math.floor(Math.max(0, C - 1) / n);
      let I = -1;
      for (let q = T; q <= k; q++) {
        const R = q * n, O = Math.min(n, m - R);
        let F = !1;
        const H = Math.max(R, S), U = Math.min(R + O, C);
        for (let j = H; j < U; j++)
          if (!c.has(j)) {
            F = !0;
            break;
          }
        if (F && !o.has(R)) {
          I = R;
          break;
        }
      }
      I !== -1 && (d = setTimeout(function() {
        v(I, n);
      }, p));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(h) {
      if (h = h || {}, h.queryGen != null && h.queryGen !== b) return !1;
      const A = h.offset || 0, S = h.data || [];
      let C = 0;
      for (let T = 0; T < S.length; T++)
        S[T] != null && C++;
      if (C === 0 && h.filtered > 0)
        return o.delete(A), !1;
      y && (c.clear(), s.clear(), y = !1), _ = h.total != null ? h.total : _, m = h.filtered != null ? h.filtered : h.data ? h.data.length : m;
      for (let T = 0; T < S.length; T++)
        S[T] != null && (c.set(A + T, S[T]), w(A + T));
      return o.delete(A), u(), a(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(h) {
      h && (g = h), v(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ln-table--loading is the refresh affordance).
    invalidate: function(h) {
      b++, o.clear(), clearTimeout(d), h && (g = h), y = !0, v(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      b++, o.clear(), clearTimeout(d), y = !0;
      const h = Math.max(0, Math.floor(i / n) * n);
      v(h, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(h) {
      o.delete(h);
    },
    destroy: function() {
      clearTimeout(d), c.clear(), s.clear(), o.clear();
    },
    configure: function(h) {
      h = h || {};
      let A = !1;
      if (h.windowSize != null && h.windowSize > 0 && h.windowSize !== e) {
        const S = h.windowSize < e;
        e = h.windowSize, S && u(), A = !0;
      }
      h.pageSize != null && h.pageSize > 0 && (n = h.pageSize), h.threshold != null && h.threshold >= 0 && (l = h.threshold), h.fetchDebounce != null && h.fetchDebounce >= 0 && (p = h.fetchDebounce), A && a();
    },
    setGrandTotal: function(h) {
      h == null || isNaN(h) || h < 0 || (_ = h, E() || (m = h), a());
    }
  };
}
function ai(t) {
  return (t || "").replace(/^#/, "");
}
function Yt(t) {
  const e = t === void 0 ? location.hash : t, n = {}, l = ai(e);
  if (!l) return n;
  const p = l.split("&");
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (!a) continue;
    const c = a.indexOf(":"), s = c > -1 ? a.slice(0, c) : a, o = c > -1 ? a.slice(c + 1) : "";
    if (s)
      try {
        n[s] = decodeURIComponent(o);
      } catch {
        n[s] = o;
      }
  }
  return n;
}
function lt(t) {
  if (!t) return null;
  const e = Yt();
  return t in e ? e[t] : null;
}
function pt(t, e) {
  if (!t) return;
  const n = Yt();
  e == null ? delete n[t] : n[t] = String(e);
  const p = Object.keys(n).map(function(f) {
    const a = n[f];
    return a === "" ? f : f + ":" + encodeURIComponent(a);
  }).join("&");
  ai(location.hash) !== p && (location.hash = p);
}
function on(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function vt(t, e) {
  if (!t || !t.hasAttribute("data-ln-hash")) return null;
  const n = t.getAttribute("data-ln-hash");
  if (n && n.trim() !== "") return n.trim();
  const l = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return l ? e ? l + "-" + e : l : e || null;
}
function li(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function De(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function ci(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function Oe(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), l = t.slice(e + 1), p = l ? l.split(",").map(function(f) {
    try {
      return decodeURIComponent(f);
    } catch {
      return f;
    }
  }).filter(Boolean) : [];
  return { key: n, values: p };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = Yt, window.lnCore.hashGet = lt, window.lnCore.hashSet = pt, window.lnCore.hashLinkClick = on, window.lnCore.resolveHashNamespace = vt, window.lnCore.hashSortEncode = li, window.lnCore.hashSortDecode = De, window.lnCore.hashFilterEncode = ci, window.lnCore.hashFilterDecode = Oe);
function gr(t) {
  return (t || "").replace(/^\?/, "");
}
function Ne(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, l = gr(e);
  if (!l) return n;
  const p = new URLSearchParams(l);
  for (const [f, a] of p.entries())
    n[f] = a;
  return n;
}
function It(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function ye(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const l = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", l);
}
function kt(t, e) {
  if (!t || !t.hasAttribute("data-ln-query")) return null;
  const n = t.getAttribute("data-ln-query");
  if (n && n.trim() !== "") return n.trim();
  const l = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return l ? e ? l + "_" + e : l : e || null;
}
function di(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Me(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const n = e.sort_field || e.sort_by;
    if (n) {
      const l = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: n, direction: l };
    }
  }
  return null;
}
function ui(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Fe(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = Ne, window.lnCore.queryGet = It, window.lnCore.querySet = ye, window.lnCore.resolveQueryParam = kt, window.lnCore.querySortEncode = di, window.lnCore.querySortDecode = Me, window.lnCore.queryFilterEncode = ui, window.lnCore.queryFilterDecode = Fe);
function me(t, e, n, l) {
  const p = typeof l == "number" ? l : 4, f = window.innerWidth, a = window.innerHeight, c = e.width, s = e.height, o = (n || "bottom").split("-"), m = o[0], _ = o[1] === "start" || o[1] === "end" ? o[1] : "center", b = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, g = b[m] || b.bottom;
  function d(E) {
    return E === "top" || E === "bottom" ? _ === "start" ? t.left : _ === "end" ? t.right - c : t.left + (t.width - c) / 2 : _ === "start" ? t.top : _ === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function r(E) {
    let u, v, h = !0;
    return E === "top" ? (u = t.top - p - s, v = d(E), u < 0 && (h = !1)) : E === "bottom" ? (u = t.bottom + p, v = d(E), u + s > a && (h = !1)) : E === "left" ? (u = d(E), v = t.left - p - c, v < 0 && (h = !1)) : (u = d(E), v = t.right + p, v + c > f && (h = !1)), { top: u, left: v, side: E, fits: h };
  }
  let i = null;
  for (let E = 0; E < g.length; E++) {
    const u = r(g[E]);
    if (u.fits) {
      i = u;
      break;
    }
  }
  i || (i = r(g[0]));
  let y = i.top, w = i.left;
  return c >= f ? w = 0 : (w < 0 && (w = 0), w + c > f && (w = f - c)), s >= a ? y = 0 : (y < 0 && (y = 0), y + s > a && (y = a - s)), { top: y, left: w, placement: i.side };
}
function Pe(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, l = e.display, p = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const f = t.offsetWidth, a = t.offsetHeight;
  return e.visibility = n, e.display = l, e.position = p, { width: f, height: a };
}
let Qt = null;
const _r = "ln-ashlar:storage-salt:v1", gn = 32768;
function _n(t) {
  let e = "";
  const n = t.byteLength;
  for (let l = 0; l < n; l += gn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(l, Math.min(l + gn, n))
    );
  return btoa(e);
}
function bn(t) {
  const e = atob(t), n = e.length, l = new Uint8Array(n);
  for (let p = 0; p < n; p++)
    l[p] = e.charCodeAt(p);
  return l;
}
function fi(t, e) {
  let n = Qt, l = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (l = t, typeof CryptoKey < "u" && l.key instanceof CryptoKey && (n = l.key)), { key: n, options: l };
}
async function br(t, e = {}) {
  if (!t)
    throw new Error("[ln-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", l = new TextEncoder();
  if (n === "sha256") {
    const s = await crypto.subtle.digest("SHA-256", l.encode(t));
    return crypto.subtle.importKey(
      "raw",
      s,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const p = e.salt || _r, f = typeof p == "string" ? l.encode(p) : p, a = e.iterations || 1e5, c = await crypto.subtle.importKey(
    "raw",
    l.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: f,
      iterations: a,
      hash: "SHA-256"
    },
    c,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function yn(t, e = {}) {
  if (!t) {
    Qt = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    Qt = await br(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ln-core/crypto] Key derivation failed:", n), Qt = null, n;
  }
}
function Nt() {
  return Qt;
}
async function yr(t, e, n) {
  const { key: l } = fi(e);
  if (t == null)
    return t;
  if (!l)
    throw new Error("[ln-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const p = new TextEncoder(), f = crypto.getRandomValues(new Uint8Array(12)), a = typeof t == "string" ? t : JSON.stringify(t), c = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: f },
      l,
      p.encode(a)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: _n(f),
      data: _n(new Uint8Array(c))
    };
  } catch (p) {
    throw console.error("[ln-core/crypto] Encryption failed:", p), new Error("[ln-crypto] Encryption failed: " + (p && p.message ? p.message : String(p)));
  }
}
async function vr(t, e, n) {
  const { key: l, options: p } = fi(e), f = p.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!l) {
    if (f)
      return { ...t, decryptionError: !0 };
    throw new Error("[ln-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (f)
      return { ...t, decryptionError: !0 };
    throw new Error("[ln-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const a = new TextDecoder(), c = bn(t.iv), s = bn(t.data), o = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: c },
      l,
      s
    ), m = a.decode(o);
    try {
      return JSON.parse(m);
    } catch {
      return m;
    }
  } catch (a) {
    if (f)
      return { ...t, decryptionError: !0 };
    throw console.error("[ln-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", a), new Error("[ln-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (a && a.message ? a.message : String(a)));
  }
}
function _t() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = _t);
function hi(t, e = 100, n = 0) {
  const l = parseFloat(String(t)) || 0, p = parseFloat(String(e)) || 100, f = parseFloat(String(n)) || 0, a = Math.max(f, Math.min(l, p)), c = p - f;
  let s = 0;
  return c > 0 && (s = (a - f) / c * 100), s = Math.max(0, Math.min(100, s)), {
    value: l,
    min: f,
    max: p,
    clampedValue: a,
    percentage: s
  };
}
function Jt() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function ot(t) {
  if (t == null || t === "") return null;
  if (t instanceof Date)
    return isNaN(t.getTime()) ? null : t;
  const e = Number(t);
  if (!isNaN(e) && e > 0) {
    const n = e < 1e11 ? e * 1e3 : e, l = new Date(n);
    return isNaN(l.getTime()) ? null : l;
  }
  if (typeof t == "string") {
    const n = t.trim();
    if (!n) return null;
    const l = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
    if (l) {
      const f = +l[1], a = +l[2], c = +l[3], s = new Date(f, a - 1, c);
      return s.getFullYear() !== f || s.getMonth() !== a - 1 || s.getDate() !== c ? null : s;
    }
    const p = new Date(n);
    return isNaN(p.getTime()) ? null : p;
  }
  return null;
}
function Mt(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), l = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + l;
}
const bt = {};
function Zt(t) {
  const e = t || "default";
  if (!bt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), l = n.formatToParts(1234.5);
    let p = "", f = ".";
    for (let a = 0; a < l.length; a++)
      l[a].type === "group" && (p = l[a].value), l[a].type === "decimal" && (f = l[a].value);
    bt[e] = { groupSep: p, decimalSep: f, fmt: n };
  }
  return bt[e];
}
function sn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let l = t.trim();
  return l === "" ? "" : (l = l.replace(/[$€£¥]/g, ""), e && (l = l.split(e).join("")), l = l.replace(/\s/g, ""), n && n !== "." && (l = l.replace(n, ".")), l = l.replace(/[^\d.-]/g, ""), l);
}
function wr(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const l = Zt(e), p = sn(n, l.groupSep, l.decimalSep);
  if (p === "" || p === "-") return NaN;
  const f = parseFloat(p);
  return isNaN(f) ? NaN : f;
}
function rt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const l = e || "default", p = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, f = n.userDecimals != null ? n.userDecimals : null;
  if (p !== null) {
    const a = l + "|max:" + p;
    return bt[a] || (bt[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: p
    })), bt[a].format(t);
  }
  if (f !== null && f > 0) {
    const a = l + "|exact:" + f;
    return bt[a] || (bt[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: f,
      maximumFractionDigits: f
    })), bt[a].format(t);
  }
  return Zt(e).fmt.format(t);
}
function Vt(t) {
  return String(t || "").trim().toLowerCase();
}
function Be(t) {
  const e = Vt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Ar(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function pi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let l = 0; l < e.length; l++)
    if (n.indexOf(e[l]) === -1) return !1;
  return !0;
}
function Er(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function an(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let l = 0; l < e.length; l++)
    if (String(e[l]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Sr(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Cr(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Tr(t, e) {
  return (e || "GET") + " " + (t || "");
}
function kr(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (window.lnHttp) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function l(a, c) {
    c = c || {};
    const s = Sr(a), o = Cr(a, c), m = Tr(s, o);
    kr(o) && e.has(m) && (e.get(m).abort(), e.delete(m));
    const _ = new AbortController(), b = c.signal;
    let g = null;
    b && (b.aborted ? _.abort(b.reason) : (g = function() {
      _.abort(b.reason);
    }, b.addEventListener("abort", g, { once: !0 })));
    const d = Object.assign({}, c, { signal: _.signal });
    return e.set(m, _), t(a, d).finally(function() {
      b && g && b.removeEventListener("abort", g), e.get(m) === _ && e.delete(m);
    });
  }
  l.toString = function() {
    return "function fetch() { [ln-http wrapped] }";
  }, window.fetch = l;
  function p(a) {
    if (!a.detail || !a.detail.url) return;
    const c = a.target, s = (a.detail.method || (a.detail.body ? "POST" : "GET")).toUpperCase(), o = a.detail.key;
    o && n.has(o) && (n.get(o).abort(), n.delete(o));
    const m = new AbortController(), _ = a.detail.signal;
    let b = null;
    _ && (_.aborted ? m.abort(_.reason) : (b = function() {
      m.abort(_.reason);
    }, _.addEventListener("abort", b, { once: !0 }))), o && n.set(o, m);
    const g = { method: s, signal: m.signal };
    a.detail.body !== void 0 && (g.body = a.detail.body), window.fetch(a.detail.url, g).then(function(d) {
      _ && b && _.removeEventListener("abort", b), o && n.get(o) === m && n.delete(o), x(c, "ln-http:response", {
        ok: d.ok,
        status: d.status,
        response: d
      });
    }).catch(function(d) {
      _ && b && _.removeEventListener("abort", b), o && n.get(o) === m && n.delete(o), !(d && d.name === "AbortError") && x(c, "ln-http:error", {
        ok: !1,
        status: 0,
        error: d
      });
    });
  }
  function f(a) {
    const c = a.detail || {};
    c.all ? window.lnHttp.cancelAll() : c.key ? window.lnHttp.cancelByKey(c.key) : c.url && window.lnHttp.cancel(c.url);
  }
  document.addEventListener("ln-http:request", p), document.addEventListener("ln-http:cancel", f), window.lnHttp = {
    cancel: function(a) {
      let c = !1;
      return e.forEach(function(s, o) {
        o.endsWith(" " + a) && (s.abort(), e.delete(o), c = !0);
      }), c;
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
      return e.forEach(function(c, s) {
        const o = s.indexOf(" ");
        a.push({ method: s.slice(0, o), url: s.slice(o + 1) });
      }), n.forEach(function(c, s) {
        a.push({ key: s });
      }), a;
    },
    destroy: function() {
      window.lnHttp.cancelAll(), document.removeEventListener("ln-http:request", p), document.removeEventListener("ln-http:cancel", f), window.fetch = t, delete window.lnHttp;
    }
  };
})();
(function() {
  const t = "template[data-ln-include]", e = "lnInclude";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-include": { prop: "url", read: V, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, l = Y(n), p = /* @__PURE__ */ new Map();
  function f(a) {
    if (this.dom = a, X(this, a, l), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    pr(), this._held = !0;
    const c = this, s = this.url;
    let o = p.get(s);
    return o || (o = fetch(s).then(function(m) {
      if (!m.ok)
        throw new Error("HTTP error! status: " + m.status);
      return m.text();
    }).catch(function(m) {
      throw p.delete(s), m;
    }), p.set(s, o)), o.then(function(m) {
      if (c._destroyed) return;
      const _ = document.createElement("template");
      _.innerHTML = m, c.dom.content.appendChild(_.content), x(c.dom, "ln-include:loaded", { target: c.dom, url: c.url }), c._held && (c._held = !1, Se());
    }).catch(function(m) {
      c._destroyed || (console.error("[ln-include] Failed to fetch template from " + c.url + ":", m), x(c.dom, "ln-include:error", { target: c.dom, url: c.url, error: m }), c._held && (c._held = !1, Se()));
    }), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Se()), delete this.dom[e]);
  }, B(t, e, f, "ln-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-form", e = "lnForm";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-form": { type: "marker", description: "Identifies the form element as an enhanced ln-form" },
    "data-ln-form-action-edit": { prop: "_actionEdit", type: "string", read: V, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ln-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, l = Y(n);
  function p(f) {
    this.dom = f, X(this, f, l), this._baseAction = f.getAttribute("action") || "";
    const a = this;
    function c() {
      const o = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let m = 0; m < o.length; m++)
        o[m].hasAttribute("data-ln-initial-value") || o[m].setAttribute("data-ln-initial-value", o[m].getAttribute("value") || "");
    }
    function s() {
      const o = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let m = 0; m < o.length; m++)
        o[m].value = o[m].getAttribute("data-ln-initial-value") || "";
    }
    return c(), this._onLnFill = function(o) {
      o.target === a.dom && (o.detail ? (c(), a.fill(o.detail), a._applyActionMode(o.detail)) : (a.dom.reset(), s()));
    }, this._onReset = function() {
      a._applyActionMode(null), s();
    }, f.addEventListener("ln-fill", this._onLnFill), f.addEventListener("reset", this._onReset), this;
  }
  p.prototype.fill = function(f) {
    const a = Qe(this.dom, f);
    for (let c = 0; c < a.length; c++) {
      const s = a[c], o = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(o ? "change" : "input", { bubbles: !0 }));
    }
  }, p.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const f = this.dom.elements;
    for (let a = 0; a < f.length; a++) {
      const c = f[a], s = c.tagName === "SELECT" || c.type === "checkbox" || c.type === "radio";
      c.dispatchEvent(new Event(s ? "change" : "input", { bubbles: !0 }));
    }
  }, p.prototype._ensureMethodInput = function() {
    let f = this.dom.querySelector('input[name="_method"]');
    return f || (f = document.createElement("input"), f.type = "hidden", f.name = "_method", f.value = "", this.dom.appendChild(f)), f;
  }, p.prototype._applyActionMode = function(f) {
    if (!this.dom.hasAttribute("data-ln-form-action-edit")) return;
    const a = f && f.id != null && f.id !== "" ? f.id : null, c = this._ensureMethodInput();
    if (a !== null) {
      const s = this._actionEdit;
      s ? this.dom.setAttribute("action", s.replace(":id", encodeURIComponent(a))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(a)), c.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), c.value = "";
  }, p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, B(t, e, p, "ln-form", {
    attributes: n
  });
})();
const vn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function wn(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Lr(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function xr(t, e) {
  const n = [];
  if (t) {
    const l = Object.keys(vn);
    for (let p = 0; p < l.length; p++) {
      const f = l[p], a = vn[f];
      t[a] && n.push(f);
    }
  }
  if (e) {
    const l = Array.from(e);
    for (let p = 0; p < l.length; p++)
      l[p] && n.indexOf(l[p]) === -1 && n.push(l[p]);
  }
  return n;
}
(function() {
  const t = "data-ln-validate", e = "lnValidate", n = "data-ln-validate-errors", l = "data-ln-validate-error", p = "ln-validate-valid", f = "ln-validate-invalid";
  if (window[e] !== void 0) return;
  const a = {
    "data-ln-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ln-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ln-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function c(s) {
    this.dom = s, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const o = this, m = s.tagName, _ = s.type, b = m === "SELECT" || _ === "checkbox" || _ === "radio";
    this._onInput = function() {
      o._touched = !0, o.validate();
    }, this._onChange = function() {
      o._touched = !0, o.validate();
    }, this._onSetCustom = function(d) {
      const r = d.detail && d.detail.error;
      if (!r) return;
      o._customErrors.add(r), o._touched = !0;
      const i = o._getErrorItems();
      if (i)
        for (let y = 0; y < i.length; y++)
          i[y].key === r && i[y].el.classList.remove("hidden");
      s.classList.remove(p), s.classList.add(f), s.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(d) {
      const r = d.detail && d.detail.error, i = o._getErrorItems();
      if (r) {
        if (o._customErrors.delete(r), i)
          for (let y = 0; y < i.length; y++)
            i[y].key === r && i[y].el.classList.add("hidden");
      } else {
        if (i)
          for (let y = 0; y < i.length; y++)
            o._customErrors.has(i[y].key) && i[y].el.classList.add("hidden");
        o._customErrors.clear();
      }
      o._touched && o.validate();
    }, b || s.addEventListener("input", this._onInput), s.addEventListener("change", this._onChange), s.addEventListener("ln-validate:set-custom", this._onSetCustom), s.addEventListener("ln-validate:clear-custom", this._onClearCustom);
    const g = s.form;
    return g && (g.hasAttribute("novalidate") || g.setAttribute("novalidate", ""), this._onFormReset = function() {
      o.reset();
    }, this._onValidateRequest = function(d) {
      o._touched = !0, !o.validate() && d.detail && d.detail.invalidFields && d.detail.invalidFields.push(o.dom);
    }, g.addEventListener("reset", this._onFormReset), g.addEventListener("ln-validate:request-validate", this._onValidateRequest), g._lnValidateGateBound || (g._lnValidateGateBound = !0, g.addEventListener("submit", function(d) {
      const r = { invalidFields: [] };
      x(g, "ln-validate:request-validate", r), r.invalidFields.length > 0 && (d.preventDefault(), r.invalidFields.sort((i, y) => i.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), r.invalidFields[0].focus());
    }))), Lr(s) && (this._touched = !0, this.validate()), this;
  }
  c.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const s = this.dom.closest(":has(> [" + n + "])");
    if (s) {
      const o = s.querySelector("[" + n + "]");
      if (o) {
        const m = o.querySelectorAll("[" + l + "]");
        this._errorItems = [];
        for (let _ = 0; _ < m.length; _++)
          this._errorItems.push({
            el: m[_],
            key: m[_].getAttribute(l)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, c.prototype.validate = function() {
    const s = this.dom, o = s.validity, m = wn(o, this._customErrors.size), _ = xr(o, this._customErrors), b = this._getErrorItems();
    if (b)
      for (let r = 0; r < b.length; r++) {
        const i = !_.includes(b[r].key);
        b[r].el.classList.contains("hidden") !== i && b[r].el.classList.toggle("hidden", i);
      }
    s.classList.contains(p) !== m && s.classList.toggle(p, m), s.classList.contains(f) === m && s.classList.toggle(f, !m);
    const g = m ? "false" : "true";
    return s.getAttribute("aria-invalid") !== g && s.setAttribute("aria-invalid", g), x(s, m ? "ln-validate:valid" : "ln-validate:invalid", { target: s, field: s.name, errors: _ }), m;
  }, c.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(p) && this.dom.classList.remove(p), this.dom.classList.contains(f) && this.dom.classList.remove(f), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const s = this._getErrorItems();
    if (s)
      for (let o = 0; o < s.length; o++)
        s[o].el.classList.contains("hidden") || s[o].el.classList.add("hidden");
  }, Object.defineProperty(c.prototype, "isValid", {
    get: function() {
      return wn(this.dom.validity, this._customErrors.size);
    }
  }), c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ln-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ln-validate:clear-custom", this._onClearCustom);
    const s = this.dom.form;
    s && (this._onFormReset && s.removeEventListener("reset", this._onFormReset), this._onValidateRequest && s.removeEventListener("ln-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(p, f), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, B(t, e, c, "ln-validate", {
    attributes: a
  });
})();
(function() {
  const t = "data-ln-ajax", e = "lnAjax", n = "data-ln-data-coordinator-scope", l = 'button, input, select, textarea, label, summary, [role="button"], [data-ln-sortable-handle]';
  if (window[e] !== void 0) return;
  let p = null;
  const f = {
    "data-ln-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Excludes form from ln-ajax interception to let data coordinator handle submission" }
  };
  function a(d) {
    return this.dom = d, c(d), this;
  }
  a.prototype.destroy = function() {
    m(this.dom);
  };
  function c(d) {
    const r = b(d);
    s(r.links), o(r.forms);
  }
  function s(d) {
    for (const r of d) {
      if (r[e + "Trigger"] || r.hostname && r.hostname !== window.location.hostname) continue;
      const i = r.getAttribute("href");
      if (i && i.includes("#")) continue;
      const y = function(w) {
        if (!zn(w, r)) return;
        const E = w.target.closest(l);
        if (E && E !== r && r.contains(E)) return;
        w.preventDefault();
        const u = r.getAttribute("href");
        u && _("GET", u, null, r);
      };
      r.addEventListener("click", y), r[e + "Trigger"] = y;
    }
  }
  function o(d) {
    for (const r of d) {
      if (r[e + "Trigger"]) continue;
      if (r.hasAttribute(n)) {
        r[e + "ScopeWarned"] || (r[e + "ScopeWarned"] = !0, console.warn("[ln-ajax] Form has data-ln-data-coordinator-scope — the ln-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const i = function(y) {
        if (y.defaultPrevented) return;
        y.preventDefault();
        const w = r.method.toUpperCase(), E = r.action, u = new FormData(r);
        for (const v of r.querySelectorAll('button, input[type="submit"]'))
          v.disabled = !0;
        _(w, E, u, r, function() {
          for (const v of r.querySelectorAll('button, input[type="submit"]'))
            v.disabled = !1;
        });
      };
      r.addEventListener("submit", i), r[e + "Trigger"] = i;
    }
  }
  function m(d) {
    if (!d[e]) return;
    const r = b(d);
    for (const i of r.links)
      i[e + "Trigger"] && (i.removeEventListener("click", i[e + "Trigger"]), delete i[e + "Trigger"]);
    for (const i of r.forms)
      i[e + "Trigger"] && (i.removeEventListener("submit", i[e + "Trigger"]), delete i[e + "Trigger"]);
    delete d[e];
  }
  function _(d, r, i, y, w) {
    if (z(y, "ln-ajax:before-start", { method: d, url: r }).defaultPrevented) return;
    d === "GET" && p && p(), x(y, "ln-ajax:start", { method: d, url: r }), y.classList.add("ln-ajax--loading");
    const u = document.createElement("span");
    u.className = "ln-ajax-spinner", y.appendChild(u);
    function v() {
      y.classList.remove("ln-ajax--loading");
      const k = y.querySelector(".ln-ajax-spinner");
      k && k.remove(), w && w();
    }
    let h = r;
    const A = document.querySelector('meta[name="csrf-token"]'), S = A ? A.getAttribute("content") : null;
    i instanceof FormData && S && i.append("_token", S);
    const C = {
      method: d,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (S && (C.headers["X-CSRF-TOKEN"] = S), d === "GET" && i) {
      const k = new URLSearchParams(i);
      h = r + (r.includes("?") ? "&" : "?") + k.toString();
    } else d !== "GET" && i && (C.body = i);
    let T = null;
    if (d === "GET") {
      const k = new AbortController();
      C.signal = k.signal, T = function() {
        p = null, k.abort(), v(), x(y, "ln-ajax:aborted", { method: d, url: h });
      }, p = T;
    }
    fetch(h, C).then(function(k) {
      const I = k.ok, q = k.status;
      return k.text().then(function(R) {
        let O = null, F = null;
        if (R && R.trim())
          try {
            O = JSON.parse(R);
          } catch (H) {
            F = H;
          }
        return { ok: I, status: q, data: O, parseError: F };
      });
    }).then(function(k) {
      T && p === T && (p = null);
      const I = k.status, q = k.data, R = k.parseError;
      if (k.ok && !R) {
        if (q && q.title && (document.title = q.title), q && q.content)
          for (const O in q.content) {
            const F = document.getElementById(O);
            F && (F.innerHTML = q.content[O]);
          }
        if (y.tagName === "A") {
          const O = y.getAttribute("href");
          O && window.history.pushState({ ajax: !0 }, "", O);
        } else y.tagName === "FORM" && y.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", h);
        x(y, "ln-ajax:success", { method: d, url: h, data: q });
      } else
        x(y, "ln-ajax:error", {
          method: d,
          url: h,
          status: I,
          data: q,
          error: R || null
        });
      v(), x(y, "ln-ajax:complete", { method: d, url: h });
    }).catch(function(k) {
      k && k.name === "AbortError" || (T && p === T && (p = null), x(y, "ln-ajax:error", { method: d, url: h, status: 0, data: null, error: k }), v(), x(y, "ln-ajax:complete", { method: d, url: h }));
    });
  }
  function b(d) {
    const r = { links: [], forms: [] };
    return d.tagName === "A" && d.getAttribute(t) !== "false" ? r.links.push(d) : d.tagName === "FORM" && d.getAttribute(t) !== "false" ? r.forms.push(d) : (r.links = Array.from(d.querySelectorAll('a:not([data-ln-ajax="false"])')), r.forms = Array.from(d.querySelectorAll('form:not([data-ln-ajax="false"])'))), r;
  }
  const g = B(t, e, a, "ln-ajax", {
    attributes: f,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(d, r) {
      if (d.getAttribute(t) !== "false")
        for (const i of r.addedNodes)
          i.nodeType === 1 && c(i);
    }
  });
  g.destroy = m;
})();
function Ir(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: l = null } = {}) {
  const p = n ? !l : !t.some((o) => o.match), f = [], a = [];
  for (const o of t)
    if (!(!o.targetEl && !o.isPending)) {
      if (!o.match) {
        const m = e && o.hasHydrate && o.hasChildren;
        !o.hasKeep && o.hasChildren && !m && o.targetEl && f.push(o);
        continue;
      }
      o.hasKeep && o.mountedTemplate === o.match.route.templateNode || a.push(Object.assign({}, o, {
        skipMount: e && o.hasHydrate && o.hasChildren
      }));
    }
  a.sort((o, m) => o.regionKey === "__primary__" ? -1 : m.regionKey === "__primary__" ? 1 : 0);
  const s = a.find((o) => o.regionKey === "__primary__") || a[0] || null;
  return { notFound: p, clears: f, swaps: a, owner: s };
}
function Xt(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function qr(t, e) {
  const n = Xt(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const l = (t || "/").replace(/\/+$/, "") || "/";
  return l === n ? "/" : l.startsWith(n + "/") ? l.slice(n.length).replace(/\/+$/, "") || "/" : l;
}
function mi(t, e) {
  const n = Xt(e);
  if (!n) return t || "/";
  const l = t || "/", p = l.indexOf("#"), f = p !== -1 ? l.slice(0, p) : l, a = p !== -1 ? l.slice(p) : "", c = f.indexOf("?"), s = c !== -1 ? f.slice(0, c) : f, o = c !== -1 ? f.slice(c) : "";
  let m;
  if (s === n)
    m = n + "/";
  else if (s.startsWith(n + "/"))
    m = s;
  else {
    const _ = s.startsWith("/") ? s : "/" + s;
    m = _ === "/" ? n + "/" : n + _;
  }
  return m + o + a;
}
function He() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ln-outlet]") || document.querySelector("[data-ln-router-base]");
  if (t && t.hasAttribute("data-ln-router-base"))
    return Xt(t.getAttribute("data-ln-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return Xt(n.pathname);
    } catch {
      return Xt(e.getAttribute("href"));
    }
  return "";
}
const gi = {
  navigate: function(t) {
    te(t, { historyAction: "push" });
  },
  replace: function(t) {
    te(t, { historyAction: "replace" });
  },
  base: function() {
    return He();
  },
  toUrl: function(t) {
    return mi(t, He());
  },
  current: function() {
    return ge === null ? null : {
      path: ge,
      fullPath: yi,
      base: vi,
      params: wi,
      query: Ai,
      route: Ei,
      regions: bi
    };
  }
}, ln = "data-ln-route", _i = "lnRoute";
typeof window < "u" && (window.lnRouter = gi);
function Ce(t) {
  Li(t), ki(t), mt.size > 0 && Ti();
}
const Rr = {
  "data-ln-route": { effect: Ce, type: "string", description: "URL path pattern matched by this route template" },
  "data-ln-route-target": { effect: Ce, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ln-route-title": { effect: Ce, type: "string", description: "Document title template set when route is activated" },
  "data-ln-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ln-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ln-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, mt = /* @__PURE__ */ new Map(), Te = /* @__PURE__ */ new WeakMap();
let bi = /* @__PURE__ */ new Map(), An = !1, ge = null, yi = null, vi = "", wi = {}, Ai = {}, Ei = null, Ue = !1;
function En(t, e, n) {
  Ue ? queueMicrotask(function() {
    x(t, e, n);
  }) : x(t, e, n);
}
function cn(t) {
  try {
    const c = new URL(t, window.location.origin);
    t = c.pathname + c.search + c.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, l] = e.split("?");
  const p = {};
  if (l) {
    const c = new URLSearchParams(l);
    for (const [s, o] of c.entries())
      p[s] = o;
  }
  const f = He();
  return { path: qr(n, f), query: p, base: f };
}
function Si(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, l = e.segments, p = Math.max(n.length, l.length);
  for (let f = 0; f < p; f++) {
    const a = n[f], c = l[f];
    if (a === void 0) return 1;
    if (c === void 0) return -1;
    if (a === "*") return 1;
    if (c === "*") return -1;
    const s = a.startsWith(":"), o = c.startsWith(":");
    if (s && !o) return 1;
    if (!s && o) return -1;
  }
  return 0;
}
function Ci(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const l of e) {
    if (l.pattern === "*")
      return {
        route: l,
        params: { wildcard: t }
      };
    const p = l.segments, f = {};
    let a = !0;
    if (!(n.length > p.length && p[p.length - 1] !== "*")) {
      for (let c = 0; c < p.length; c++) {
        const s = p[c], o = n[c];
        if (s === "*") {
          f.wildcard = n.slice(c).join("/");
          break;
        }
        if (o === void 0) {
          a = !1;
          break;
        }
        if (s.startsWith(":"))
          f[s.slice(1)] = decodeURIComponent(o);
        else if (s !== o) {
          a = !1;
          break;
        }
      }
      if (a && (p.indexOf("*") !== -1 || n.length <= p.length))
        return { route: l, params: f };
    }
  }
  return null;
}
function ze(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const p = document.getElementById(t);
    return !p && n && console.warn(`[ln-router] Explicit target element #${t} not found in DOM`), p;
  }
  const l = document.querySelector("[data-ln-outlet]") || document.querySelector("main");
  return !l && n && console.warn("[ln-router] Default outlet (element with [data-ln-outlet] or <main>) not found in DOM"), l;
}
function Sn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const p of n)
    for (const f of Object.keys(p))
      if (f.startsWith("ln") && p[f] && typeof p[f].destroy == "function")
        try {
          p[f].destroy();
        } catch (a) {
          console.error(`[ln-router] Error destroying component ${f} on element:`, p, a);
        }
  const l = document.querySelectorAll('[data-ln-popover="open"]');
  for (const p of l) {
    const f = p.lnPopover;
    if (f && f.trigger && t.contains(f.trigger))
      try {
        f.destroy();
      } catch (a) {
        console.error("[ln-router] Error destroying open popover:", a);
      }
  }
}
function te(t, e = {}) {
  const { path: n, query: l, base: p } = cn(t), f = mi(t, p), a = /* @__PURE__ */ new Map();
  for (const [d, r] of mt)
    a.set(d, Ci(n, r.sorted));
  const c = a.get("__primary__") || null, s = ze("__primary__", { warn: !!c }), o = mt.has("__primary__"), m = [];
  for (const [d, r] of a) {
    const i = d === "__primary__" ? s : ze(d, { warn: !1 }), y = !i && !!(c && c.route && c.route.templateNode && c.route.templateNode.content && c.route.templateNode.content.querySelector("#" + CSS.escape(d)));
    !i && !y && r && console.warn(`[ln-router] Explicit target element #${d} not found in DOM`), m.push({
      regionKey: d,
      match: r,
      targetEl: i,
      isPending: y,
      hasKeep: !!i && i.hasAttribute("data-ln-route-keep"),
      hasHydrate: !!i && i.hasAttribute("data-ln-router-hydrate"),
      hasChildren: !!i && i.children.length > 0,
      mountedTemplate: i && Te.get(i) || null
    });
  }
  const _ = Ir(m, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: o,
    primaryMatch: c
  });
  if (_.notFound) {
    En(document.body, "ln-router:not-found", { path: n });
    return;
  }
  if (z(s || document.body, "ln-router:before-navigate", {
    from: ge,
    to: f,
    path: n,
    params: c ? c.params : {},
    query: l
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", f) : e.historyAction === "replace" && window.history.replaceState(null, "", f);
  const g = function() {
    for (const d of _.clears)
      Sn(d.targetEl), d.targetEl.replaceChildren(), Te.delete(d.targetEl);
    for (const d of _.swaps) {
      if ((d.isPending || !d.targetEl || !document.contains(d.targetEl)) && (d.targetEl = d.regionKey === "__primary__" ? s : document.getElementById(d.regionKey)), !d.targetEl) {
        console.warn(`[ln-router] Target element #${d.regionKey} could not be resolved`);
        continue;
      }
      if (d.skipMount || (Sn(d.targetEl), d.targetEl.replaceChildren(d.match.route.templateNode.content.cloneNode(!0))), Te.set(d.targetEl, d.match.route.templateNode), _.owner && d.regionKey === _.owner.regionKey) {
        if (d.match.route.title) {
          let r = d.match.route.title;
          if (d.match.params)
            for (const [i, y] of Object.entries(d.match.params))
              r = r.replace(new RegExp("\\{\\{\\s*" + i + "\\s*\\}\\}", "g"), y);
          document.title = r;
        }
        if (!e.isHydration) {
          d.targetEl.hasAttribute("tabindex") || d.targetEl.setAttribute("tabindex", "-1");
          const r = d.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          r ? (r.setAttribute("tabindex", "-1"), r.focus()) : d.targetEl.focus(), d.regionKey === "__primary__" && d.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      En(d.targetEl, "ln-router:navigated", {
        path: n,
        fullPath: f,
        base: p,
        params: d.match.params,
        query: l,
        route: d.match.route,
        target: d.targetEl,
        region: d.regionKey
      });
    }
    ge = n, yi = f, vi = p, Ai = l, Ei = c ? c.route : null, wi = c ? c.params : {}, bi = new Map(
      Array.from(a.entries()).map(([d, r]) => [d, r ? { route: r.route, params: r.params } : null])
    );
  };
  document.startViewTransition && !e.isHydration ? document.startViewTransition(g) : g();
}
function Dr(t) {
  const e = t.target.closest("a");
  if (!e || !zn(t, e)) return;
  const n = e.getAttribute("href"), { path: l } = cn(n);
  for (const p of mt.values())
    if (Ci(l, p.sorted)) {
      t.preventDefault(), te(n, { historyAction: "push" });
      return;
    }
}
function Or(t, e) {
  const n = Object.keys(t), l = Object.keys(e);
  if (n.length !== l.length) return !1;
  for (let p = 0; p < n.length; p++) {
    const f = n[p];
    if (t[f] !== e[f]) return !1;
  }
  return !0;
}
function Nr() {
  const t = window.location.pathname + window.location.search, e = gi.current();
  if (e && e.path != null) {
    const n = cn(t);
    if (e.path === n.path && Or(e.query, n.query))
      return;
  }
  te(t, { historyAction: "skip" });
}
function Ti() {
  An || (An = !0, gt(function() {
    document.addEventListener("click", Dr), window.addEventListener("popstate", Nr), Ue = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    te(t, { historyAction: "replace", isHydration: !0 }), Ue = !1;
  }, "ln-router"));
}
function ki(t) {
  const e = t.getAttribute(ln);
  if (!e) return;
  const n = t.getAttribute("data-ln-route-target") || null;
  if (n === "__primary__") {
    console.warn(`[ln-router] "__primary__" is a reserved region key and cannot be used as data-ln-route-target. Route "${e}" rejected.`);
    return;
  }
  const l = n || "__primary__";
  mt.has(l) || mt.set(l, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const p = mt.get(l);
  if (p.routes.has(e)) {
    console.warn(`[ln-router] Duplicate route pattern registered: "${e}" in region "${l}"`);
    return;
  }
  const f = t.getAttribute("data-ln-route-title"), a = e.split("/").filter(Boolean), c = {
    pattern: e,
    segments: a,
    target: n,
    title: f,
    templateNode: t
  }, s = ze(l);
  s && s.contains(t) && console.warn(`[ln-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), p.routes.set(e, c), p.sorted = Array.from(p.routes.values()).sort(Si);
}
function Li(t) {
  const e = t.getAttribute(ln);
  if (!e) return;
  const l = t.getAttribute("data-ln-route-target") || null || "__primary__", p = mt.get(l);
  p && (p.routes.delete(e), p.sorted = Array.from(p.routes.values()).sort(Si), p.routes.size === 0 && mt.delete(l));
}
function xi(t) {
  return this.dom = t, ki(t), this;
}
xi.prototype.destroy = function() {
  Li(this.dom), delete this.dom[_i];
};
B(ln, _i, xi, "ln-router", {
  attributes: Rr,
  onInit: function() {
    mt.size > 0 && Ti();
  }
});
(function() {
  const t = "data-ln-modal", e = "lnModal", n = "data-ln-modal-for", l = "data-ln-modal-close";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: m,
      description: "Control state of the modal dialog"
    },
    "data-ln-modal-for": {
      type: "string",
      description: "Target modal ID to open on trigger click"
    },
    "data-ln-modal-mode": {
      type: "enum",
      values: ["new", "edit"],
      fallback: "new",
      description: "Operational mode of the modal (new vs edit)"
    },
    "data-ln-modal-close": {
      type: "trigger",
      description: "Click dismiss trigger inside the modal"
    }
  }, f = /* @__PURE__ */ new Set();
  let a = null;
  function c() {
    a || (a = function(_) {
      if (xt(_)) return;
      const b = _.target.closest("[" + n + "]");
      if (!b || $e(b)) return;
      const g = b.getAttribute(n);
      if (!g) return;
      const d = document.getElementById(g);
      !d || !d[e] || (_.preventDefault(), b.hasAttribute("data-ln-modal-mode") ? d.setAttribute("data-ln-modal-mode", b.getAttribute("data-ln-modal-mode")) : d.hasAttribute("data-ln-modal-mode") && d.setAttribute("data-ln-modal-mode", "new"), d.setAttribute(t, "open"));
    }, document.addEventListener("click", a));
  }
  function s() {
    f.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function o(_) {
    this.dom = _, this.isOpen = _.getAttribute(t) === "open";
    const b = this;
    return this._onRequestOpen = function() {
      b.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      b.dom.setAttribute(t, "close");
    }, this._onCancel = function(g) {
      g.preventDefault(), b.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !b.isOpen || b.dom.getAttribute(t) !== "open" || b.dom.open || (b._isNativeClosing = !0, b.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(g) {
      const d = g.target.closest("[" + l + "]");
      d && b.dom.contains(d) && (g.preventDefault(), b.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ln-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), f.add(this), c(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ln-modal-open"), x(this.dom, "ln-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  o.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, o.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, o.prototype.toggle = function() {
    const _ = this.dom.getAttribute(t);
    this.dom.setAttribute(t, _ === "open" ? "close" : "open");
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), f.delete(this), s(), this.isOpen) {
        const _ = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(g) {
            return g !== _;
          }
        ) || document.body.classList.remove("ln-modal-open");
      }
      delete this.dom[e];
    }
  };
  function m(_) {
    const b = _[e];
    if (!b) return;
    const g = !!b._isNativeClosing;
    b._isNativeClosing = !1;
    const r = _.getAttribute(t) === "open";
    if (r === b.isOpen) {
      r && _.isConnected && !_.open && typeof _.showModal == "function" && _.showModal();
      return;
    }
    if (r) {
      if (z(_, "ln-modal:before-open", { modalId: _.id, target: _ }).defaultPrevented) {
        _.setAttribute(t, "close");
        return;
      }
      b.isOpen = !0, document.body.classList.add("ln-modal-open"), typeof _.showModal == "function" && _.showModal();
      const y = _.querySelector("[autofocus]");
      if (y && Gt(y))
        y.focus();
      else {
        const w = _.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), E = Array.prototype.find.call(w, Gt);
        if (E) E.focus();
        else {
          const u = _.querySelectorAll("a[href], button:not([disabled])"), v = Array.prototype.find.call(u, Gt);
          v && v.focus();
        }
      }
      x(_, "ln-modal:open", { modalId: _.id, target: _ });
    } else {
      if (!g && z(_, "ln-modal:before-close", { modalId: _.id, target: _ }).defaultPrevented) {
        _.setAttribute(t, "open");
        return;
      }
      b.isOpen = !1, _.hasAttribute("data-ln-modal-mode") && _.setAttribute("data-ln-modal-mode", "new"), typeof _.close == "function" && _.open && _.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ln-modal-open"), x(_, "ln-modal:close", { modalId: _.id, target: _ });
    }
  }
  B(t, e, o, "ln-modal", {
    attributes: p
  });
})();
(function() {
  const t = "data-ln-ui-coordinator", e = "lnUiCoordinator";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-ui-coordinator": {
      type: "marker",
      description: "Mounts UI coordinator mediating global hash-routing, modals, and toasts"
    }
  };
  document.addEventListener("click", function(f) {
    if (f.ctrlKey || f.metaKey || f.button === 1) return;
    const a = f.target.closest('a[href^="#"]');
    if (!a) return;
    const c = a.getAttribute("href"), s = Yt(c);
    for (const o in s) {
      const m = document.getElementById(o);
      if (m && m.lnModal) {
        if (!on(f)) return;
        pt(o, s[o]), m.lnModal.isOpen || x(m, "ln-modal:request-open", {});
        return;
      }
    }
  });
  function l() {
    const f = location.hash;
    if (!f) return;
    const a = Yt(f);
    for (const c in a) {
      const s = document.getElementById(c);
      s && s.lnModal && !s.lnModal.isOpen && x(s, "ln-modal:request-open", {});
    }
  }
  window.addEventListener("hashchange", l), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", l) : l(), document.addEventListener("ln-modal:close", function(f) {
    const a = f.target;
    a && a.id && lt(a.id) !== null && pt(a.id, null);
  }), document.addEventListener("ln-ajax:success", function(f) {
    const c = (f.detail || {}).data;
    if (c && c.message) {
      const o = c.message;
      x(window, "ln-toast:enqueue", {
        type: o.type || "success",
        title: o.title || "",
        message: typeof o == "string" ? o : o.body || ""
      });
    }
    const s = f.target.closest("[data-ln-modal]");
    s && s.lnModal && (s.id && lt(s.id) !== null && pt(s.id, null), x(s, "ln-modal:request-close", {}));
  }), document.addEventListener("ln-ajax:error", function(f) {
    const c = (f.detail || {}).data;
    if (c && c.message) {
      const s = c.message;
      x(window, "ln-toast:enqueue", {
        type: s.type || "error",
        title: s.title || "",
        message: typeof s == "string" ? s : s.body || ""
      });
    }
  }), document.addEventListener("ln-upload:error", function(f) {
    const a = f.detail || {};
    a.message && x(window, "ln-toast:enqueue", {
      type: "error",
      title: "",
      message: a.message
    });
  });
  function p(f) {
    return this.dom = f, this;
  }
  p.prototype.destroy = function() {
    delete this.dom[e];
  }, B(t, e, p, "ln-ui-coordinator", {
    attributes: n
  });
})();
function Mr(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, l = 0;
  for (let p = 0; p < t.length && n > 0; p++)
    l = p + 1, /[0-9]/.test(t[p]) && n--;
  return n > 0 && (l = t.length), l;
}
(function() {
  const t = "data-ln-number", e = "lnNumber";
  if (window[e] !== void 0) return;
  function n(m) {
    const _ = m[e];
    _ && (_.isTextElement ? _._initTextElement() : isNaN(_.value) || _._displayFormatted(_.value));
  }
  const l = {
    "data-ln-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ln-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ln-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ln-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ln-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), f = /* @__PURE__ */ new Set();
  let a = !1;
  function c() {
    Ut(), !a && (a = !0, document.addEventListener("ln-core:locale-change", function() {
      f.forEach(function(m) {
        m.isTextElement ? m._formatTextContent() : isNaN(m.value) || m._displayFormatted(m.value);
      });
    }));
  }
  function s(m) {
    if (m[e]) return m[e];
    m[e] = this, this.dom = m;
    const _ = this;
    if (f.add(this), c(), m.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(d) {
        d.target === m && (_._animating = !0);
      }, this._onCountDone = function(d) {
        d.target === m && (_._animating = !1, _._formatTextContent());
      }, m.addEventListener("ln-count:start", this._onCountStart), m.addEventListener("ln-count:done", this._onCountDone), this._initTextElement(), this;
    const b = document.createElement("input");
    b.type = "hidden", b.name = m.name, m.removeAttribute("name"), m.hasAttribute("data-ln-fill-as") && b.setAttribute("data-ln-fill-as", m.getAttribute("data-ln-fill-as")), m.type = "text", m.setAttribute("inputmode", "decimal"), m.insertAdjacentElement("afterend", b), this._hidden = b, Object.defineProperty(b, "value", {
      get: function() {
        return p.get.call(b);
      },
      set: function(d) {
        if (p.set.call(b, d), d !== "" && !isNaN(parseFloat(d))) {
          const r = _.dom.getAttribute("data-ln-number-decimals");
          _._setDisplayRaw(rt(parseFloat(d), tt(_.dom), { maxDecimals: r }));
        } else
          _._setDisplayRaw("");
        _.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), Xe(m, p, {
      get: function() {
        return p.get.call(m);
      },
      set: function(d) {
        if (d === "") {
          _._setDisplayRaw(""), _._setHiddenRaw(""), m.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const r = typeof d == "number" ? d : parseFloat(String(d));
        if (isNaN(r))
          _._setDisplayRaw(String(d)), _._setHiddenRaw("");
        else {
          _._setHiddenRaw(r);
          const i = m.getAttribute("data-ln-number-decimals");
          _._setDisplayRaw(rt(r, tt(m), { maxDecimals: i }));
        }
        m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      _._handleInput();
    }, m.addEventListener("input", this._onInput), this._onKeyDown = function(d) {
      if (d.key !== "Backspace") return;
      const r = m.selectionStart, i = m.selectionEnd;
      if (r !== i || r === 0) return;
      const y = Zt(tt(m)), w = p.get.call(m), E = w[r - 1];
      if (E === y.groupSep || /\s/.test(E)) {
        d.preventDefault();
        const u = r - 2 >= 0 ? r - 2 : 0, v = w.slice(0, u) + w.slice(r);
        p.set.call(m, v), m.setSelectionRange(u, u), m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, m.addEventListener("keydown", this._onKeyDown), this._onPaste = function(d) {
      d.preventDefault();
      const r = (d.clipboardData || window.clipboardData).getData("text"), i = wr(r, tt(m));
      _.value = isNaN(i) ? NaN : i;
    }, m.addEventListener("paste", this._onPaste);
    const g = m.value;
    if (g !== "") {
      const d = parseFloat(g);
      if (!isNaN(d)) {
        const r = m.getAttribute("data-ln-number-decimals");
        this._setHiddenRaw(d), this._setDisplayRaw(rt(d, tt(m), { maxDecimals: r })), m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return m.form && (this._onFormReset = function() {
      setTimeout(function() {
        const d = m.defaultValue;
        if (d !== "") {
          const r = parseFloat(d);
          if (!isNaN(r)) {
            const i = m.getAttribute("data-ln-number-decimals");
            _._setHiddenRaw(r), _._setDisplayRaw(rt(r, tt(m), { maxDecimals: i })), m.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        _._setHiddenRaw(""), _._setDisplayRaw(""), m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, m.form.addEventListener("reset", this._onFormReset)), this;
  }
  s.prototype._initTextElement = function() {
    const m = this.dom;
    let _ = m.getAttribute("data-ln-value"), b = m.getAttribute("data-ln-number");
    const g = b !== null && b !== "" && b !== "true", d = this._autoValue && _ !== null && _ === this._mirrorValue;
    d && (g || m.textContent !== this._formattedText) && (_ = null);
    let r = null;
    const i = m.tagName === "DATA" ? m.getAttribute("value") : null;
    _ !== null && _ !== "" ? r = _ : i !== null && i !== "" ? r = i : g ? r = b : r = m.textContent.trim();
    const y = parseFloat(r);
    if (isNaN(y))
      this._rawValue = null;
    else {
      if (this._rawValue = y, !m.hasAttribute("data-ln-value") || d) {
        const w = String(y);
        this._autoValue = !0, this._mirrorValue = w, m.getAttribute("data-ln-value") !== w && m.setAttribute("data-ln-value", w);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const m = this.dom.getAttribute("data-ln-number-decimals"), _ = rt(this._rawValue, tt(this.dom), { maxDecimals: m });
      this._formattedText = _, this.dom.textContent !== _ && (this.dom.textContent = _);
    }
  }, s.prototype._handleInput = function() {
    const m = this.dom, _ = p.get.call(m);
    if (_ === "") {
      this._setHiddenRaw(""), x(m, "ln-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (_ === "-") {
      this._setHiddenRaw(""), x(m, "ln-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const b = m.selectionStart;
    let g = 0;
    for (let C = 0; C < b; C++)
      /[0-9]/.test(_[C]) && g++;
    const d = tt(m), r = Zt(d);
    let i = _, y = sn(_, r.groupSep, r.decimalSep), w = parseFloat(y);
    if (isNaN(w)) {
      this._setHiddenRaw(""), x(m, "ln-number:input", { value: NaN, formatted: _ });
      return;
    }
    const E = m.getAttribute("data-ln-number-decimals"), u = y.indexOf(".");
    if (E !== null && u !== -1) {
      const C = parseInt(E, 10), T = y.slice(u + 1);
      if (C === 0)
        y = y.slice(0, u), i = i.split(r.decimalSep)[0], w = parseFloat(y), this._setDisplayRaw(i);
      else if (T.length > C) {
        y = y.slice(0, u + 1 + C);
        const k = i.split(r.decimalSep);
        i = k[0] + r.decimalSep + k[1].slice(0, C), w = parseFloat(y), this._setDisplayRaw(i);
      }
    }
    const v = m.getAttribute("data-ln-number-max");
    if (v !== null && w > parseFloat(v)) {
      const C = parseFloat(v), T = rt(C, d, { maxDecimals: E });
      this._setDisplayRaw(T), this._setHiddenRaw(C), m.setSelectionRange(T.length, T.length), x(m, "ln-number:input", { value: C, formatted: T });
      return;
    }
    if (i.endsWith(r.decimalSep) || r.decimalSep !== "." && i.endsWith(".")) {
      this._setHiddenRaw(w), x(m, "ln-number:input", { value: w, formatted: i });
      return;
    }
    const h = y.indexOf(".");
    if (h !== -1 && y.slice(h + 1).endsWith("0")) {
      this._setHiddenRaw(w), x(m, "ln-number:input", { value: w, formatted: i });
      return;
    }
    let A;
    if (E !== null)
      A = rt(w, d, { maxDecimals: E });
    else {
      const C = h !== -1 ? y.slice(h + 1).length : 0;
      A = rt(w, d, { userDecimals: C });
    }
    this._setDisplayRaw(A);
    const S = Mr(A, g);
    m.setSelectionRange(S, S), this._setHiddenRaw(w), x(m, "ln-number:input", { value: w, formatted: A });
  }, s.prototype._setHiddenRaw = function(m) {
    this._hidden && p.set.call(this._hidden, String(m));
  }, s.prototype._setDisplayRaw = function(m) {
    this.isTextElement ? this.dom.textContent = String(m) : p.set.call(this.dom, String(m));
  }, s.prototype._displayFormatted = function(m) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const _ = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(rt(m, tt(this.dom), { maxDecimals: _ }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const m = p.get.call(this._hidden);
      return m === "" ? NaN : parseFloat(m);
    },
    set: function(m) {
      const _ = typeof m == "number" ? m : parseFloat(m);
      if (this.isTextElement) {
        isNaN(_) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = _, this.dom.setAttribute("data-ln-value", String(_)), this._formatTextContent());
        return;
      }
      if (isNaN(_)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(_);
      const b = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(rt(_, tt(this.dom), { maxDecimals: b })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(s.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : p.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    this.dom[e] && (f.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ln-count:start", this._onCountStart), this.dom.removeEventListener("ln-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function o(m) {
    const _ = m[e];
    !_ || !_.isTextElement || _._animating || m.textContent !== _._formattedText && (_._autoValue && m.removeAttribute("data-ln-value"), _._initTextElement());
  }
  B(t, e, s, "ln-number", {
    attributes: l,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: o
  });
})();
const Ke = /^(short|medium|long)(\s+datetime)?$/, Fr = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function Pr(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(Ke) ? Fr[t.trim()] : null;
}
function jt(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (e.length < 6) return null;
  let n, l;
  if (e.indexOf(".") !== -1)
    n = ".", l = e.split(".");
  else if (e.indexOf("/") !== -1)
    n = "/", l = e.split("/");
  else if (e.indexOf("-") !== -1)
    n = "-", l = e.split("-");
  else
    return null;
  if (l.length !== 3) return null;
  const p = [];
  for (let o = 0; o < 3; o++) {
    const m = parseInt(l[o], 10);
    if (isNaN(m)) return null;
    p.push(m);
  }
  let f, a, c;
  n === "." ? (f = p[0], a = p[1], c = p[2]) : n === "/" ? (a = p[0], f = p[1], c = p[2]) : l[0].length === 4 ? (c = p[0], a = p[1], f = p[2]) : (f = p[0], a = p[1], c = p[2]), c < 100 && (c += c < 50 ? 2e3 : 1900);
  const s = new Date(c, a - 1, f);
  return s.getFullYear() !== c || s.getMonth() !== a - 1 || s.getDate() !== f ? null : s;
}
function ke(t, e, n, l) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const p = t.getDate(), f = t.getMonth(), a = t.getFullYear(), c = t.getHours(), s = t.getMinutes();
  let o, m;
  const _ = (n || "").toLowerCase().split("-")[0];
  let b = !1;
  try {
    const r = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    b = !!(l && r !== _);
  } catch {
    b = !!l;
  }
  if (b && l && l.monthsLong)
    o = l.monthsLong[f];
  else
    try {
      o = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      o = String(f + 1);
    }
  if (b && l && l.monthsShort)
    m = l.monthsShort[f];
  else
    try {
      m = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      m = String(f + 1);
    }
  const g = {
    yyyy: String(a),
    yy: String(a).slice(-2),
    MMMM: o,
    MMM: m,
    MM: String(f + 1).padStart(2, "0"),
    M: String(f + 1),
    dd: String(p).padStart(2, "0"),
    d: String(p),
    HH: String(c).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(d) {
    return g[d] !== void 0 ? g[d] : d;
  });
}
function ae(t, e, n, l) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const p = Pr(e);
  if (p)
    try {
      const f = new Intl.DateTimeFormat(n, p), a = (n || "").toLowerCase().split("-")[0], c = f.resolvedOptions().locale.toLowerCase().split("-")[0];
      return l && c !== a ? ke(t, "dd.MM.yyyy", n, l) : f.format(t);
    } catch {
      return ke(t, "dd.MM.yyyy", n, l);
    }
  return ke(t, e || "dd.MM.yyyy", n, l);
}
(function() {
  const t = "data-ln-date", e = "lnDate";
  if (window[e] !== void 0) return;
  function n(g) {
    const d = g[e];
    if (d) {
      if (d.isTextElement)
        d._initTextElement();
      else if (d.value) {
        const r = ot(d.value);
        r && d._displayFormatted(r);
      }
    }
  }
  const l = {
    "data-ln-date": { type: "enum", values: ["short", "medium", "long", "full", "iso"], fallback: "medium", effect: n, description: "Date display style preset or activator" },
    "data-ln-date-format": { type: "string", effect: n, description: "Custom Intl.DateTimeFormat pattern or options" },
    "data-ln-date-locale": { type: "string", effect: n, description: "BCP 47 language tag override for date formatting" },
    "data-ln-value": { type: "string", effect: n, description: "Raw ISO date string or timestamp for non-time elements (td, span)" },
    "data-ln-date-dict": { type: "marker", description: "Container for date translation dictionary" },
    "data-ln-date-dict-key": { type: "string", description: "Dictionary key for relative time or custom date formatting" },
    "data-ln-date-field": { type: "string", description: "Field name mapping for date record binding" },
    "data-ln-date-label": { type: "string", description: "Accessible label text for the date input" }
  }, p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function f(g, d, r) {
    x(g.dom, "ln-date:change", {
      value: d,
      formatted: g.dom.value,
      date: r
    }), g.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function a(g, d, r, i) {
    g._setHiddenRaw(d), p.set.call(g._picker, d), g._lastISO = d, i !== void 0 ? (g._isFormatting = !0, g.dom.value = i, g._isFormatting = !1) : r && g._displayFormatted(r), f(g, d, r);
  }
  function c(g) {
    g._setHiddenRaw(""), p.set.call(g._picker, ""), g._isFormatting = !0, g.dom.value = "", g._isFormatting = !1, g._lastISO = "", f(g, "", null);
  }
  const s = /* @__PURE__ */ new Set();
  let o = !1;
  function m() {
    Ut(), !o && (o = !0, document.addEventListener("ln-core:locale-change", function() {
      s.forEach(function(g) {
        if (g.isTextElement)
          g._formatTextContent();
        else if (g.value) {
          const d = ot(g.value);
          d && g._displayFormatted(d);
        }
      });
    }));
  }
  function _(g) {
    if (g[e]) return g[e];
    g[e] = this, this.dom = g;
    const d = this;
    if (s.add(this), m(), g.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const r = g.value, i = g.name, y = g.parentNode;
    if (y) {
      const A = y.querySelectorAll("[data-ln-date-dict]");
      for (let S = 0; S < A.length; S++) {
        const C = A[S].getAttribute("data-ln-date-dict");
        if (C) {
          const T = Je(A[S], "data-ln-date-dict-key");
          T["months-long"] && (T.monthsLong = T["months-long"].split(",").map((k) => k.trim())), T["months-short"] && (T.monthsShort = T["months-short"].split(",").map((k) => k.trim())), $n(C, T);
        }
      }
    }
    const w = document.createElement("span");
    w.setAttribute("data-ln-date-field", ""), g.parentNode.insertBefore(w, g), w.appendChild(g), this._wrapper = w;
    const E = document.createElement("input");
    E.type = "hidden", E.name = i, g.removeAttribute("name"), g.hasAttribute("data-ln-fill-as") && E.setAttribute("data-ln-fill-as", g.getAttribute("data-ln-fill-as")), g.insertAdjacentElement("afterend", E), this._hidden = E;
    const u = document.createElement("input");
    u.type = "date", u.tabIndex = -1, u.setAttribute("tabindex", "-1"), u.setAttribute("aria-hidden", "true"), u.setAttribute("aria-label", g.getAttribute("data-ln-date-label") || "Date picker"), u.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", E.insertAdjacentElement("afterend", u), this._picker = u, g.type = "text";
    const v = document.createElement("button");
    v.type = "button", v.setAttribute("aria-label", g.getAttribute("data-ln-date-label") || "Open date picker"), v.innerHTML = '<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-calendar"></use></svg>', u.insertAdjacentElement("afterend", v), this._btn = v, this._lastISO = "", Object.defineProperty(E, "value", {
      get: function() {
        return p.get.call(E);
      },
      set: function(A) {
        if (p.set.call(E, A), A && A !== "") {
          const S = ot(A);
          S && a(d, A, S);
        } else A === "" && c(d);
      }
    }), Xe(g, p, {
      get: function() {
        return p.get.call(g);
      },
      set: function(A, S) {
        if (d._isFormatting) {
          S(A);
          return;
        }
        if (!A || A === "") {
          S(""), c(d);
          return;
        }
        const C = ot(A) || jt(A);
        if (C) {
          const T = Mt(C), k = g.getAttribute(t) || "", I = tt(g), q = Tt(I), R = ae(C, k, I, q);
          S(R), a(d, T, C, R);
        } else
          S(String(A)), c(d);
      }
    }), this._onPickerChange = function() {
      const A = u.value;
      if (A) {
        const S = ot(A);
        S && a(d, A, S);
      } else
        c(d);
    }, u.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const A = d.dom.value.trim();
      if (A === "") {
        d._lastISO !== "" && c(d);
        return;
      }
      if (d._lastISO) {
        const C = ot(d._lastISO);
        if (C) {
          const T = d.dom.getAttribute(t) || "", k = tt(d.dom), I = Tt(k);
          if (A === ae(C, T, k, I)) return;
        }
      }
      const S = jt(A);
      if (S) {
        const C = Mt(S);
        a(d, C, S);
      } else if (d._lastISO) {
        const C = ot(d._lastISO);
        C && d._displayFormatted(C);
      } else
        d.dom.value = "";
    }, g.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      d._openPicker();
    }, v.addEventListener("click", this._onBtnClick);
    const h = g.form;
    if (h && (this._form = h, this._onFormReset = function() {
      setTimeout(function() {
        const A = d.dom.value;
        if (A) {
          const S = ot(A) || jt(A);
          if (S) {
            const C = Mt(S);
            a(d, C, S);
            return;
          }
        }
        c(d);
      }, 0);
    }, h.addEventListener("reset", this._onFormReset)), r && r !== "") {
      const A = ot(r);
      A && a(d, r, A);
    }
    return this;
  }
  _.prototype._initTextElement = function() {
    const g = this.dom;
    let d = g.getAttribute("data-ln-value");
    const r = g.getAttribute("data-ln-date"), i = g.getAttribute("datetime");
    let y = null;
    i !== null && i !== "" ? y = i : r !== null && r !== "" && r !== "true" && !Ke.test(r) && (y = r);
    const w = this._autoValue && d !== null && d === this._mirrorValue;
    w && (y !== null || g.textContent !== this._formattedText) && (d = null);
    let E = null;
    g.tagName === "TIME" && i !== null && i !== "" ? E = i : d !== null && d !== "" ? E = d : y !== null ? E = y : E = g.textContent.trim();
    const u = ot(E) || jt(E);
    if (u && !isNaN(u.getTime())) {
      const v = Mt(u);
      this._rawValue = v, g.tagName !== "TIME" && (!g.hasAttribute("data-ln-value") || w) && (this._autoValue = !0, this._mirrorValue = v, g.getAttribute("data-ln-value") !== v && g.setAttribute("data-ln-value", v)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, _.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const g = ot(this._rawValue);
      if (g) {
        let r = this.dom.getAttribute("data-ln-date-format");
        if (!r) {
          const E = this.dom.getAttribute("data-ln-date");
          E && Ke.test(E) && (r = E);
        }
        const i = tt(this.dom), y = Tt(i), w = ae(g, r || "medium", i, y);
        this._formattedText = w, this.dom.textContent !== w && (this.dom.textContent = w);
      }
    }
  }, _.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, _.prototype._setHiddenRaw = function(g) {
    p.set.call(this._hidden, g);
  }, _.prototype._displayFormatted = function(g) {
    const d = this.dom.getAttribute(t) || "", r = tt(this.dom), i = Tt(r);
    this._isFormatting = !0, this.dom.value = ae(g, d, r, i), this._isFormatting = !1;
  }, Object.defineProperty(_.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : p.get.call(this._hidden);
    },
    set: function(g) {
      if (this.isTextElement) {
        if (!g || g === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ln-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const r = ot(g) || jt(g);
        if (!r) return;
        const i = Mt(r);
        this._rawValue = i, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", i) : this.dom.setAttribute("data-ln-value", i), this._formatTextContent();
        return;
      }
      if (!g || g === "") {
        c(this);
        return;
      }
      const d = ot(g);
      d && a(this, g, d);
    }
  }), Object.defineProperty(_.prototype, "date", {
    get: function() {
      const g = this.value;
      return g ? ot(g) : null;
    },
    set: function(g) {
      if (!g || !(g instanceof Date) || isNaN(g.getTime())) {
        this.value = "";
        return;
      }
      this.value = Mt(g);
    }
  }), Object.defineProperty(_.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (s.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const g = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", g && (this.dom.value = g), delete this.dom[e];
  };
  function b(g) {
    const d = g[e];
    !d || !d.isTextElement || g.textContent !== d._formattedText && (d._autoValue && g.removeAttribute("data-ln-value"), d._initTextElement());
  }
  B(t, e, _, "ln-date", {
    attributes: l,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: b
  });
})();
(function() {
  const t = "data-ln-nav", e = "lnNav";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-nav": { effect: a, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ln-nav-exact": { prop: "exact", read: Et, effect: a, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, l = Y(n);
  if (history._lnNavCallbacks = history._lnNavCallbacks || [], !history._lnNavPatched) {
    const c = history.pushState;
    history.pushState = function() {
      c.apply(history, arguments);
      for (const o of history._lnNavCallbacks)
        o();
    };
    const s = history.replaceState;
    history.replaceState = function() {
      s.apply(history, arguments);
      for (const o of history._lnNavCallbacks)
        o();
    }, history._lnNavPatched = !0;
  }
  function p(c) {
    return this.dom = c, X(this, c, l), this.activeClass = c.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._lnNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  p.prototype.update = function() {
    if (!this.activeClass || z(this.dom, "ln-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), o = window.location.pathname, m = f(o), _ = [];
    for (const b of s) {
      const g = b.getAttribute("href");
      if (!g || g === "#" || g.startsWith("#") || g.startsWith("javascript:") || g.startsWith("mailto:") || g.startsWith("tel:")) {
        b.classList.remove(this.activeClass), b.removeAttribute("aria-current");
        continue;
      }
      if (b.hostname && b.hostname !== window.location.hostname) {
        b.classList.remove(this.activeClass), b.removeAttribute("aria-current");
        continue;
      }
      const d = f(g), r = d === m, i = !this.exact && d !== "/" && m.startsWith(d + "/");
      r || i ? (b.classList.add(this.activeClass), b.setAttribute("aria-current", "page"), _.push(b)) : (b.classList.remove(this.activeClass), b.removeAttribute("aria-current"));
    }
    x(this.dom, "ln-nav:update", { target: this.dom, activeLinks: _ });
  }, p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const c = history._lnNavCallbacks.indexOf(this.updateHandler);
    c !== -1 && history._lnNavCallbacks.splice(c, 1), delete this.dom[e];
  };
  function f(c) {
    try {
      return new URL(c, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return c.replace(/\/$/, "") || "/";
    }
  }
  function a(c, s) {
    const o = c[e];
    if (o) {
      if (s === t) {
        if (!c.hasAttribute(t)) {
          o.destroy();
          return;
        }
        const m = o.activeClass, _ = c.getAttribute(t) || "active";
        if (m !== _) {
          const b = c.querySelectorAll("a");
          for (const g of b)
            m && g.classList.remove(m);
          o.activeClass = _;
        }
      }
      o.update();
    }
  }
  B(t, e, p, "ln-nav", {
    attributes: n,
    onSubtreeChange: function(c) {
      c[e] && c[e].update();
    }
  });
})();
(function() {
  if (window.lnCore && window.lnCore._persistBound) return;
  window.lnCore = window.lnCore || {}, window.lnCore._persistBound = !0;
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(a, c) {
    const s = a.getAttribute("data-ln-persist"), o = s !== null && s !== "" ? s : a.id;
    return o ? a.getAttribute("data-ln-persist-scope") === "page" ? "ln:" + o + ":" + t() + ":" + c : "ln:" + o + ":" + c : (console.warn('[ln-persist] Element requires id or data-ln-persist="key"', a), null);
  }
  let n = null;
  function l() {
    if (n !== null) return n;
    try {
      if (typeof localStorage > "u") return n = !1;
      const a = "__ln_persist_test__";
      return localStorage.setItem(a, a), localStorage.removeItem(a), n = !0;
    } catch {
      return n = !1;
    }
  }
  const p = /* @__PURE__ */ new Set();
  function f(a, c) {
    const s = window.lnCore && window.lnCore._attrRegistry, o = s && s.persist || [];
    let m = null;
    for (let d = 0; d < o.length; d++)
      if (o[d].selector === c) {
        m = o[d];
        break;
      }
    if (!m) return;
    const _ = m.persist;
    if (p.has(_.attr) || (p.add(_.attr), ie([_.attr], function(d, r) {
      if (!d.hasAttribute("data-ln-persist") || _.hashActive && _.hashActive(d)) return;
      const i = e(d, r);
      if (!i || !l()) return;
      const y = d.getAttribute(r);
      try {
        y === null ? localStorage.removeItem(i) : localStorage.setItem(i, y);
      } catch {
      }
    })), _.hashActive && _.hashActive(a)) return;
    const b = e(a, _.attr);
    if (!b || !l()) return;
    const g = localStorage.getItem(b);
    g !== null && a.setAttribute(_.attr, g);
  }
  tr(f);
})();
function Cn(t, e, n, l) {
  const p = (t || "").toLowerCase().trim();
  if (p) return p;
  if ((e || "").toUpperCase() !== "A") return "";
  const f = n || "";
  if (!f.startsWith("#")) return "";
  const a = f.slice(1);
  if (!a) return "";
  const c = a.split("&"), s = (l || "").toLowerCase().trim();
  if (s)
    for (const _ of c) {
      const b = _.indexOf(":");
      if (b > 0 && _.slice(0, b).toLowerCase().trim() === s)
        return _.slice(b + 1).toLowerCase().trim();
    }
  const o = c[c.length - 1] || "", m = o.indexOf(":");
  return (m > 0 ? o.slice(m + 1) : o).toLowerCase().trim();
}
function Tn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (f) => (f.tagName || "").toUpperCase() === "A" && (f.href || "").startsWith("#")
  ), l = n.length > 0 && n.length === t.length, p = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : l && !p ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: l && !!p,
    warning: null
  };
}
function kn(t, e, n) {
  const l = (t || "").toLowerCase().trim();
  return l && Array.isArray(e) && e.includes(l) ? l : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ln-tabs", e = "lnTabs";
  if (window[e] !== void 0 && window[e] !== null) return;
  function n(s) {
    const o = s.getAttribute("data-ln-tabs-active");
    s[e] && s[e]._applyActive(o);
  }
  function l(s, o) {
    return (s.getAttribute(o) || s.id || "").toLowerCase().trim();
  }
  const p = {
    "data-ln-tabs": { type: "marker", description: "Mounts lnTabs component instance on tabs container" },
    "data-ln-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ln-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ln-tabs-focus": { prop: "autoFocus", read: Et, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ln-tabs-key": { prop: "nsKey", read: l, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ln-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ln-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" }
  }, f = Y(p);
  function a(s) {
    return this.dom = s, X(this, s, f), this.activeKey = null, c.call(this), this;
  }
  function c() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ln-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ln-panel]"));
    const s = this.tabs.map((_) => ({
      tagName: _.tagName,
      href: _.getAttribute("href")
    })), o = Tn(s, this.nsKey);
    this.hashEnabled = o.hashEnabled, o.warning === "mixed" ? console.warn('[ln-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : o.warning === "missing-namespace" && console.warn("[ln-tabs] Anchor triggers need a hash namespace — add id or data-ln-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const _ of this.tabs) {
      const b = Cn(_.getAttribute("data-ln-tab"), _.tagName, _.getAttribute("href"), this.nsKey);
      b ? this.mapTabs[b] = _ : console.warn('[ln-tabs] Trigger has no resolvable key — needs `data-ln-tab="key"` or `<a href="#…">`.', _);
    }
    for (const _ of this.panels) {
      const b = (_.getAttribute("data-ln-panel") || "").toLowerCase().trim();
      b && (this.mapPanels[b] = _);
    }
    this.defaultKey = (this.dom.getAttribute("data-ln-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const m = this;
    this._clickHandlers = [];
    for (const _ of this.tabs) {
      if (_[e + "Trigger"]) continue;
      const b = function(g) {
        const d = _.tagName === "A";
        if (!d && (g.ctrlKey || g.metaKey || g.button === 1)) return;
        const r = Cn(_.getAttribute("data-ln-tab"), _.tagName, _.getAttribute("href"), m.nsKey);
        r && (d && !on(g) || (m.hashEnabled ? lt(m.nsKey) === r ? m.dom.setAttribute("data-ln-tabs-active", r) : pt(m.nsKey, r) : m.dom.setAttribute("data-ln-tabs-active", r)));
      };
      _.addEventListener("click", b), _[e + "Trigger"] = b, m._clickHandlers.push({ el: _, handler: b });
    }
    if (this._onRequestSelect = function(_) {
      const b = _.detail && (_.detail.key || _.detail.tab);
      b && m.select(b);
    }, this.dom.addEventListener("ln-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!m.hashEnabled) return;
      const _ = lt(m.nsKey);
      m.dom.setAttribute("data-ln-tabs-active", _ !== null ? _ : m.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const _ = kn(this.dom.getAttribute("data-ln-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ln-tabs-active", _);
    }
  }
  a.prototype.select = function(s) {
    const o = (s + "").toLowerCase().trim();
    o && (this.hashEnabled ? lt(this.nsKey) === o ? this.dom.setAttribute("data-ln-tabs-active", o) : pt(this.nsKey, o) : this.dom.setAttribute("data-ln-tabs-active", o));
  }, a.prototype._applyActive = function(s) {
    var m;
    if (s = kn(s, Object.keys(this.mapPanels), this.defaultKey), s === this.activeKey) return;
    const o = this.activeKey;
    if (o !== null && z(this.dom, "ln-tabs:before-change", {
      key: s,
      previousKey: o,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    }).defaultPrevented) {
      o in this.mapPanels && (this.dom.setAttribute("data-ln-tabs-active", o), this.hashEnabled && lt(this.nsKey) !== o && pt(this.nsKey, o));
      return;
    }
    this.activeKey = s;
    for (const _ in this.mapTabs) {
      const b = this.mapTabs[_];
      _ === s ? (b.hasAttribute("data-active") || b.setAttribute("data-active", ""), b.getAttribute("aria-selected") !== "true" && b.setAttribute("aria-selected", "true")) : (b.hasAttribute("data-active") && b.removeAttribute("data-active"), b.getAttribute("aria-selected") !== "false" && b.setAttribute("aria-selected", "false"));
    }
    for (const _ in this.mapPanels) {
      const b = this.mapPanels[_], g = _ === s;
      b.hidden !== !g && (b.hidden = !g), b.classList.contains("hidden") !== !g && b.classList.toggle("hidden", !g);
      const d = g ? "false" : "true";
      b.getAttribute("aria-hidden") !== d && b.setAttribute("aria-hidden", d);
    }
    if (this.autoFocus) {
      const _ = (m = this.mapPanels[s]) == null ? void 0 : m.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      _ && setTimeout(() => _.focus({ preventScroll: !0 }), 0);
    }
    x(this.dom, "ln-tabs:change", {
      key: s,
      previousKey: o,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    });
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ln-tabs:request-select", this._onRequestSelect);
      for (const { el: s, handler: o } of this._clickHandlers)
        s.removeEventListener("click", o), delete s[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, B(t, e, a, "ln-tabs", {
    attributes: p,
    persist: {
      attr: "data-ln-tabs-active",
      hashActive: function(s) {
        const o = Array.from(s.querySelectorAll("[data-ln-tab]")).map(function(_) {
          return { tagName: _.tagName, href: _.getAttribute("href") };
        }), m = (s.getAttribute("data-ln-tabs-key") || s.id || "").toLowerCase().trim();
        return Tn(o, m).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ln-toggle", e = "lnToggle", n = "data-ln-toggle-for", l = "data-ln-toggle-action";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-toggle": { effect: b, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ln-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ln-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, f = /* @__PURE__ */ new Set();
  let a = null;
  function c(g, d) {
    return d === "open" ? "open" : d === "close" || g === "open" ? "close" : "open";
  }
  function s() {
    a || (a = function(g) {
      if (xt(g)) return;
      const d = g.target.closest("[" + n + "]");
      if (!d || $e(d)) return;
      const r = d.getAttribute(n);
      if (!r) return;
      const i = document.getElementById(r);
      if (!i || !i[e]) return;
      g.preventDefault();
      const y = d.getAttribute(l) || "toggle", w = i.getAttribute(t);
      i.setAttribute(t, c(w, y));
    }, document.addEventListener("click", a));
  }
  function o() {
    f.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function m(g, d) {
    if (!g || !g.id) return;
    const r = document.querySelectorAll(
      "[" + n + '="' + g.id + '"]'
    );
    for (let i = 0; i < r.length; i++)
      r[i].setAttribute("aria-expanded", d ? "true" : "false");
  }
  function _(g) {
    this.dom = g;
    const d = this;
    return this._onRequestOpen = function() {
      d.open();
    }, this._onRequestClose = function() {
      d.close();
    }, this._onRequestToggle = function() {
      d.toggle();
    }, this.dom.addEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ln-toggle:request-toggle", this._onRequestToggle), this.isOpen = g.getAttribute(t) === "open", this.isOpen && g.classList.add("open"), m(g, this.isOpen), f.add(this), s(), this;
  }
  _.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, _.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, _.prototype.toggle = function() {
    const g = this.dom.getAttribute(t);
    this.dom.setAttribute(t, c(g, "toggle"));
  }, _.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ln-toggle:request-toggle", this._onRequestToggle), f.delete(this), delete this.dom[e], o());
  };
  function b(g) {
    const d = g[e];
    if (!d) return;
    const i = g.getAttribute(t) === "open";
    if (i !== d.isOpen)
      if (i) {
        if (z(g, "ln-toggle:before-open", { target: g }).defaultPrevented) {
          g.setAttribute(t, "close");
          return;
        }
        d.isOpen = !0, g.classList.add("open"), m(g, !0), x(g, "ln-toggle:open", { target: g });
      } else {
        if (z(g, "ln-toggle:before-close", { target: g }).defaultPrevented) {
          g.setAttribute(t, "open");
          return;
        }
        d.isOpen = !1, g.classList.remove("open"), m(g, !1), x(g, "ln-toggle:close", { target: g });
      }
  }
  B(t, e, _, "ln-toggle", {
    attributes: p,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ln-accordion", e = "lnAccordion";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function l(p) {
    return this.dom = p, this._onToggleOpen = function(f) {
      if (!f.detail || !f.detail.target || f.detail.target.closest("[data-ln-accordion]") !== p) return;
      const a = p.querySelectorAll("[data-ln-toggle]");
      for (const c of a)
        c !== f.detail.target && c.closest("[data-ln-accordion]") === p && c.getAttribute("data-ln-toggle") === "open" && c.setAttribute("data-ln-toggle", "close");
      x(p, "ln-accordion:change", { target: f.detail.target });
    }, p.addEventListener("ln-toggle:open", this._onToggleOpen), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, B(t, e, l, "ln-accordion", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-dropdown", e = "lnDropdown", n = "bottom-end";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ln-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: n, description: "Preferred positioning anchor" },
    "data-ln-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ln-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" }
  }, p = Y(l);
  function f(a) {
    this.dom = a, X(this, a, p), this.toggleEl = a.querySelector("[data-ln-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ln-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = a.querySelector("[data-ln-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const c = this;
    return this._onRequestOpen = function() {
      c.toggleEl && c.toggleEl.setAttribute("data-ln-toggle", "open");
    }, this._onRequestClose = function() {
      c.toggleEl && c.toggleEl.setAttribute("data-ln-toggle", "close");
    }, this._onRequestToggle = function() {
      if (c.toggleEl) {
        const s = c.toggleEl.getAttribute("data-ln-toggle");
        c.toggleEl.setAttribute("data-ln-toggle", s === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(s) {
      const o = c.toggleEl && c.toggleEl.getAttribute("data-ln-toggle") === "open";
      if (s.key === "Escape") {
        o && (s.preventDefault(), s.stopPropagation(), c.toggleEl.setAttribute("data-ln-toggle", "close"), c.triggerBtn && c.triggerBtn.focus());
        return;
      }
      if (s.key === "Tab") {
        o && (c.triggerBtn && c.triggerBtn.focus(), c.toggleEl.setAttribute("data-ln-toggle", "close"));
        return;
      }
      const m = c._getMenuItems();
      if (m.length === 0) return;
      if (!o && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        s.preventDefault(), c.toggleEl.setAttribute("data-ln-toggle", "open"), setTimeout(function() {
          const b = c._getMenuItems();
          b.length > 0 && c._focusItem(b, s.key === "ArrowDown" ? 0 : b.length - 1);
        }, 0);
        return;
      }
      if (!o) return;
      const _ = m.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const b = _ < m.length - 1 ? _ + 1 : 0;
        c._focusItem(m, b);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const b = _ > 0 ? _ - 1 : m.length - 1;
        c._focusItem(m, b);
      } else s.key === "Home" ? (s.preventDefault(), c._focusItem(m, 0)) : s.key === "End" && (s.preventDefault(), c._focusItem(m, m.length - 1));
    }, this.dom.addEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== c.toggleEl || (c.triggerBtn && c.triggerBtn.setAttribute("aria-expanded", "true"), typeof c.toggleEl.showPopover == "function" && c.toggleEl.showPopover(), c._initMenuAria(), c._reposition(), c._addOutsideClickListener(), c._addScrollRepositionListener(), c._addResizeCloseListener(), x(a, "ln-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      !s.detail || s.detail.target !== c.toggleEl || (c.triggerBtn && c.triggerBtn.setAttribute("aria-expanded", "false"), c._removeOutsideClickListener(), c._removeScrollRepositionListener(), c._removeResizeCloseListener(), c.toggleEl.style.top = "", c.toggleEl.style.left = "", c.toggleEl.removeAttribute("data-ln-dropdown-placement"), typeof c.toggleEl.hidePopover == "function" && c.toggleEl.matches(":popover-open") && c.toggleEl.hidePopover(), x(a, "ln-dropdown:close", { target: s.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ln-toggle:close", this._onToggleClose)), this;
  }
  f.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const a = this.toggleEl.querySelectorAll("li");
    for (const s of a)
      s.setAttribute("role", "none");
    const c = this._getMenuItems();
    for (let s = 0; s < c.length; s++)
      c[s].setAttribute("role", "menuitem"), c[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, f.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, f.prototype._focusItem = function(a, c) {
    for (let s = 0; s < a.length; s++)
      a[s].setAttribute("tabindex", s === c ? "0" : "-1");
    a[c] && a[c].focus();
  }, f.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const a = this.triggerBtn.getBoundingClientRect(), c = Pe(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, o = this.position || n, m = me(a, c, o, s), _ = m.top + "px", b = m.left + "px";
    this.toggleEl.style.top !== _ && (this.toggleEl.style.top = _), this.toggleEl.style.left !== b && (this.toggleEl.style.left = b), this.toggleEl.getAttribute("data-ln-dropdown-placement") !== m.placement && this.toggleEl.setAttribute("data-ln-dropdown-placement", m.placement);
  }, f.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const a = this;
    this._boundDocClick = function(c) {
      a.dom.contains(c.target) || a.toggleEl && a.toggleEl.contains(c.target) || a.toggleEl && a.toggleEl.getAttribute("data-ln-toggle") === "open" && a.toggleEl.setAttribute("data-ln-toggle", "close");
    }, a._docClickTimeout = setTimeout(function() {
      a._docClickTimeout = null, document.addEventListener("click", a._boundDocClick);
    }, 0);
  }, f.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, f.prototype._addScrollRepositionListener = function() {
    const a = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      a._scrollRepositionRaf || (a._scrollRepositionRaf = requestAnimationFrame(function() {
        a._scrollRepositionRaf = null, a._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, f.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, f.prototype._addResizeCloseListener = function() {
    const a = this;
    this._boundResizeClose = function() {
      a.toggleEl && a.toggleEl.getAttribute("data-ln-toggle") === "open" && a.toggleEl.setAttribute("data-ln-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, f.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ln-dropdown-placement"), this.toggleEl.removeEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ln-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, B(t, e, f, "ln-dropdown", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-popover", e = "lnPopover", n = "data-ln-popover-for", l = "data-ln-popover-position";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: _, description: "Control state of the popover" },
    "data-ln-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ln-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ln-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, f = [];
  let a = null;
  function c() {
    a || (a = function(b) {
      if (b.key !== "Escape" || f.length === 0) return;
      f[f.length - 1].close();
    }, document.addEventListener("keydown", a));
  }
  function s() {
    f.length > 0 || a && (document.removeEventListener("keydown", a), a = null);
  }
  function o(b) {
    this.dom = b, this.isOpen = b.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const g = this;
    return this._onRequestOpen = function(d) {
      const r = d.detail && d.detail.trigger ? d.detail.trigger : null;
      g.open(r);
    }, this._onRequestClose = function() {
      g.close();
    }, this._onRequestToggle = function(d) {
      const r = d.detail && d.detail.trigger ? d.detail.trigger : null;
      g.toggle(r);
    }, this._onNativeToggle = function(d) {
      d.newState === "closed" && g.isOpen && (g._applyClose(), g.dom.setAttribute(t, "closed"));
    }, b.addEventListener("ln-popover:request-open", this._onRequestOpen), b.addEventListener("ln-popover:request-close", this._onRequestClose), b.addEventListener("ln-popover:request-toggle", this._onRequestToggle), b.addEventListener("toggle", this._onNativeToggle), b.hasAttribute("tabindex") || b.setAttribute("tabindex", "-1"), b.hasAttribute("role") || b.setAttribute("role", "dialog"), b.hasAttribute("popover") || b.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  o.prototype.open = function(b) {
    this.isOpen || (this.trigger = b || null, this.dom.setAttribute(t, "open"));
  }, o.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, o.prototype.toggle = function(b) {
    this.isOpen ? this.close() : this.open(b);
  }, o.prototype._applyOpen = function(b) {
    this.isOpen = !0, b && (this.trigger = b), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const g = Pe(this.dom);
    if (this.trigger) {
      const y = this.trigger.getBoundingClientRect(), w = this.dom.getAttribute(l) || "bottom", E = me(y, g, w, 8);
      this.dom.style.top = E.top + "px", this.dom.style.left = E.left + "px", this.dom.setAttribute("data-ln-popover-placement", E.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const d = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), r = Array.prototype.find.call(d, Gt);
    r ? r.focus() : this.dom.focus();
    const i = this;
    this._boundDocClick = function(y) {
      i.dom.contains(y.target) || i.trigger && i.trigger.contains(y.target) || i.close();
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!i.trigger || !document.contains(i.dom)) return;
      const y = i.trigger.getBoundingClientRect(), w = Pe(i.dom), E = i.dom.getAttribute(l) || "bottom", u = me(y, w, E, 8), v = u.top + "px", h = u.left + "px";
      i.dom.style.top !== v && (i.dom.style.top = v), i.dom.style.left !== h && (i.dom.style.left = h), i.dom.getAttribute("data-ln-popover-placement") !== u.placement && i.dom.setAttribute("data-ln-popover-placement", u.placement);
    }, this._boundReposition = function() {
      i._repositionRaf || (i._repositionRaf = requestAnimationFrame(function() {
        i._repositionRaf = null, i._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), f.push(this), c(), x(this.dom, "ln-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, o.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ln-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const b = f.indexOf(this);
    b !== -1 && f.splice(b, 1), s(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, x(this.dom, "ln-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ln-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function m(b) {
    this.dom = b;
    const g = b.getAttribute(n);
    return b.setAttribute("aria-haspopup", "dialog"), b.setAttribute("aria-expanded", "false"), b.setAttribute("aria-controls", g), this._onClick = function(d) {
      if (d.ctrlKey || d.metaKey || d.button === 1) return;
      d.preventDefault();
      const r = document.getElementById(g);
      if (!r) return;
      r[e] && (r[e].trigger = b);
      const i = r.getAttribute(t);
      r.setAttribute(t, i === "open" ? "closed" : "open");
    }, b.addEventListener("click", this._onClick), this;
  }
  m.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function _(b) {
    const g = b[e];
    if (!g) return;
    const r = b.getAttribute(t) === "open";
    if (r !== g.isOpen)
      if (r) {
        if (z(b, "ln-popover:before-open", {
          popoverId: b.id,
          target: b,
          trigger: g.trigger
        }).defaultPrevented) {
          b.setAttribute(t, "closed");
          return;
        }
        g._applyOpen(g.trigger);
      } else {
        if (z(b, "ln-popover:before-close", {
          popoverId: b.id,
          target: b,
          trigger: g.trigger
        }).defaultPrevented) {
          b.setAttribute(t, "open");
          return;
        }
        g._applyClose();
      }
  }
  B(t, e, o, "ln-popover", {
    attributes: p
  }), B(n, e + "Trigger", m, "ln-popover-trigger");
})();
(function() {
  const t = "data-ln-tooltip-enhance", e = "data-ln-tooltip", n = "data-ln-tooltip-position", l = "lnTooltipEnhance", p = "ln-tooltip-portal";
  if (window[l] !== void 0) return;
  const f = {
    "data-ln-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ln-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ln-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ln-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ln-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let a = 0, c = null, s = null, o = null, m = null, _ = null, b = null;
  function g() {
    return c && c.parentNode || (c = document.getElementById(p), c || (c = document.createElement("div"), c.id = p, document.body.appendChild(c)), c.hasAttribute("popover") || c.setAttribute("popover", "manual")), c;
  }
  function d() {
    b || (b = function(E) {
      E.key === "Escape" && y();
    }, document.addEventListener("keydown", b));
  }
  function r() {
    b && (document.removeEventListener("keydown", b), b = null);
  }
  function i(E) {
    if (o === E) return;
    y();
    const u = E.getAttribute(e) || E.getAttribute("title");
    if (!u) return;
    g(), typeof c.showPopover == "function" && c.showPopover(), E.hasAttribute("title") && (m = E.getAttribute("title"), E.removeAttribute("title"));
    const v = E.getAttribute("aria-describedby");
    v ? _ = v : _ = null;
    const h = document.createElement("div");
    h.className = "ln-tooltip", h.textContent = u, E[l + "Uid"] || (a += 1, E[l + "Uid"] = "ln-tooltip-" + a), h.id = E[l + "Uid"], c.appendChild(h);
    const A = h.offsetWidth, S = h.offsetHeight, C = E.getBoundingClientRect(), T = E.getAttribute(n) || "top", k = me(C, { width: A, height: S }, T, 6);
    h.style.top = k.top + "px", h.style.left = k.left + "px", h.setAttribute("data-ln-tooltip-placement", k.placement), _ ? E.setAttribute("aria-describedby", _ + " " + h.id) : E.setAttribute("aria-describedby", h.id), s = h, o = E, d();
  }
  function y() {
    if (!s) {
      r();
      return;
    }
    o && (_ !== null ? o.setAttribute("aria-describedby", _) : o.removeAttribute("aria-describedby"), _ = null, m !== null && o.setAttribute("title", m)), m = null, s.parentNode && s.parentNode.removeChild(s), s = null, o = null, c && typeof c.hidePopover == "function" && c.matches(":popover-open") && c.hidePopover(), r();
  }
  function w(E) {
    return this.dom = E, E.hasAttribute("data-ln-tooltip-enhanced") || (E.setAttribute("data-ln-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      i(E);
    }, this._onLeave = function() {
      o === E && !E.contains(document.activeElement) && y();
    }, this._onFocus = function() {
      i(E);
    }, this._onBlur = function() {
      o === E && !E.matches(":hover") && y();
    }, E.addEventListener("mouseenter", this._onEnter), E.addEventListener("mouseleave", this._onLeave), E.addEventListener("focus", this._onFocus, !0), E.addEventListener("blur", this._onBlur, !0), this;
  }
  w.prototype.destroy = function() {
    const E = this.dom;
    E.removeEventListener("mouseenter", this._onEnter), E.removeEventListener("mouseleave", this._onLeave), E.removeEventListener("focus", this._onFocus, !0), E.removeEventListener("blur", this._onBlur, !0), o === E && y(), this._addedEnhancedAttr && E.removeAttribute("data-ln-tooltip-enhanced"), delete E[l], delete E[l + "Uid"];
  }, B(
    "[" + t + "], [data-ln-tooltip-enhanced], [" + e + "][title]",
    l,
    w,
    "ln-tooltip",
    {
      attributes: f
    }
  );
})();
(function() {
  const t = "data-ln-toast", e = "lnToast", n = "ln-toast-item";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ln-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Bt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ln-toast-max": { prop: "max", type: "integer", read: Bt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ln-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ln-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, p = Y(l);
  function f(i) {
    if (!(!i || !(i instanceof HTMLElement)) && (i.hasAttribute("popover") || i.setAttribute("popover", "manual"), typeof i.showPopover == "function")) {
      if (i.matches(":popover-open"))
        try {
          i.hidePopover();
        } catch {
        }
      try {
        i.showPopover();
      } catch {
      }
    }
  }
  function a(i) {
    if (!i || !(i instanceof HTMLElement)) return;
    if (i.querySelectorAll("[data-ln-toast-item]").length === 0 && typeof i.hidePopover == "function" && i.matches(":popover-open"))
      try {
        i.hidePopover();
      } catch {
      }
  }
  function c(i) {
    this.dom = i, X(this, i, p);
    const y = Array.from(i.querySelectorAll("[data-ln-toast-item]"));
    for (; y.length > this.max; ) i.removeChild(y.shift());
    for (const w of y) g(w, this);
    return y.length > 0 && f(i), this;
  }
  c.prototype.enqueue = function(i) {
    if (!i) return;
    const y = s(i, this.dom);
    if (!y) return;
    const w = Number.isFinite(i.timeout) ? i.timeout : this.timeoutDefault;
    m(this, y), w > 0 && (y._timer = setTimeout(() => _(y), w));
  }, c.prototype.clear = function() {
    for (const i of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
      _(i);
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const i of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
        _(i);
      a(this.dom), delete this.dom[e];
    }
  };
  function s(i, y) {
    const w = ((i.type || "") + "").trim().toLowerCase(), E = it(y, n, "ln-toast");
    if (!E)
      return console.warn('[ln-toast] Template "' + n + '" not found'), null;
    dt(E, {
      type: w,
      title: i.title,
      message: typeof i.message == "string" ? i.message : void 0
    });
    const u = E.firstElementChild;
    if (!u) return null;
    u.hasAttribute("data-ln-toast-item") || u.setAttribute("data-ln-toast-item", ""), u.classList.add("ln-enter");
    const v = u.querySelector('[data-ln-field="message"]');
    v && o(v, i);
    const h = u.querySelector("[data-ln-toast-close]");
    return h && h.addEventListener("click", function() {
      _(u);
    }), u;
  }
  function o(i, y) {
    if (Array.isArray(y.message)) {
      const w = document.createElement("ul");
      for (const E of y.message) {
        const u = document.createElement("li");
        u.textContent = E, w.appendChild(u);
      }
      i.appendChild(w);
    }
    if (y.data && y.data.errors) {
      const w = document.createElement("ul");
      for (const E of Object.values(y.data.errors).flat()) {
        const u = document.createElement("li");
        u.textContent = E, w.appendChild(u);
      }
      i.appendChild(w);
    }
  }
  function m(i, y) {
    const w = Array.from(i.dom.querySelectorAll("[data-ln-toast-item]"));
    for (; w.length >= i.max && w.length > 0; ) i.dom.removeChild(w.shift());
    i.dom.appendChild(y), f(i.dom), requestAnimationFrame(() => y.classList.remove("ln-enter"));
  }
  function _(i) {
    if (!i || !i.parentNode) return;
    const y = i.parentNode;
    clearTimeout(i._timer), i.classList.remove("ln-enter"), i.classList.add("ln-out"), setTimeout(() => {
      i.parentNode && (i.parentNode.removeChild(i), a(y));
    }, 200);
  }
  function b(i) {
    let y = i && i.container;
    return typeof y == "string" && (y = document.querySelector(y)), y instanceof HTMLElement || (y = document.querySelector("[" + t + "]") || document.getElementById("ln-toast-container")), y || null;
  }
  function g(i, y) {
    if (i._lnToastHydrated) return;
    i._lnToastHydrated = !0;
    const w = i.querySelector("[data-ln-toast-close]");
    w && w.addEventListener("click", function() {
      _(i);
    });
    const E = +(i.getAttribute("data-ln-toast-timeout") ?? y.timeoutDefault);
    E > 0 && (i._timer = setTimeout(function() {
      _(i);
    }, E));
  }
  function d(i) {
    const y = i.detail || {}, w = b(y);
    if (!w) {
      console.warn("[ln-toast] No toast container found");
      return;
    }
    (w[e] || (w[e] = new c(w))).enqueue(y);
  }
  function r(i) {
    const y = i && i.detail || {};
    if (y.container) {
      const w = b(y);
      w && (w[e] || (w[e] = new c(w))).clear();
    } else {
      const w = document.querySelectorAll("[" + t + "]");
      for (const E of Array.from(w))
        (E[e] || (E[e] = new c(E))).clear();
    }
  }
  gt(function() {
    window.addEventListener("ln-toast:enqueue", d), window.addEventListener("ln-toast:clear", r), window.addEventListener("ln-modal:open", function() {
      const i = document.querySelectorAll("[" + t + "], #ln-toast-container");
      for (const y of Array.from(i))
        y.querySelectorAll("[data-ln-toast-item]").length > 0 && f(y);
    });
  }, "ln-toast"), B(t, e, c, "ln-toast", {
    attributes: l
  });
})();
function Br(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function Ii(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function Hr(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = Ii(t.name), l = String(t.type || "").toLowerCase();
  return e.some((p) => {
    if (p.includes("/")) {
      if (p.endsWith("/*")) {
        const f = p.slice(0, -1);
        return l.startsWith(f);
      }
      return l === p;
    }
    return n === p;
  });
}
function Ur(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const l = 1024, p = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], f = Math.floor(Math.log(t) / Math.log(l)), a = Math.min(f, p.length - 1), c = t / Math.pow(l, a);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(c) + " " + p[a];
}
(function() {
  const t = "data-ln-upload", e = "lnUpload", n = "file", l = "file_ids[]";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-upload": { prop: "uploadUrl", read: V, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ln-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ln-upload-delete": { prop: "deleteUrlPattern", read: V, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ln-upload-max-size": { prop: "maxSize", read: Bt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ln-upload-max-files": { prop: "maxFiles", read: Bt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ln-upload-file-field": { prop: "fileFieldName", read: V, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ln-upload-ids-field": { prop: "idsFieldName", read: V, type: "string", fallback: l, description: "Form field name for submitting uploaded file IDs" },
    "data-ln-upload-dict": { type: "string", description: "Dictionary key prefix mapping for translatable upload messages" },
    "data-ln-upload-zone": { type: "marker", description: "Designates container as dropzone for drag-and-drop file uploads" },
    "data-ln-upload-list": { type: "marker", description: "Container element holding rendered upload items" },
    "data-ln-upload-item": { type: "marker", description: "Container element for an individual file upload item" },
    "data-ln-upload-action": { type: "enum", values: ["remove", "retry"], description: "Action button within upload item" },
    "data-ln-upload-state": { type: "enum", values: ["ready", "dragover", "pending", "uploading", "success", "error"], description: "Runtime status of dropzone or individual upload item" },
    "data-ln-upload-id": { type: "string", description: "Server-assigned file identifier for completed upload" },
    "data-ln-upload-local-id": { type: "string", description: "Client-generated unique ID for tracking file item in DOM" },
    "data-ln-upload-size": { type: "integer", min: 0, description: "File size in bytes" },
    "data-ln-upload-ext": { type: "string", description: "Normalized file extension" }
  }, f = Y(p);
  function a(o, m, _) {
    return Ur(o, m, _);
  }
  function c() {
    const o = document.querySelector('meta[name="csrf-token"]');
    return o ? o.getAttribute("content") : "";
  }
  function s(o) {
    this.dom = o, X(this, o, f), this.dict = Je(o, "data-ln-upload-dict"), this.locale = tt(o), this.zone = o.querySelector("[data-ln-upload-zone]") || o, this.list = o.querySelector("[data-ln-upload-list]"), this.input = o.querySelector('input[type="file"]'), this.input || console.warn('[ln-upload] Missing <input type="file"> in container:', o);
    const m = o.getAttribute("data-ln-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = Br(m), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const o = this;
    if (!this.list) return;
    const m = this.list.querySelectorAll("[data-ln-upload-item]");
    for (let b = 0; b < m.length; b++) {
      const g = m[b], d = g.getAttribute("data-ln-upload-id"), r = "file-" + ++o.fileIdCounter;
      g.setAttribute("data-ln-upload-local-id", r);
      const i = g.querySelector('[data-ln-field="name"]'), y = g.querySelector('[data-ln-field="sizeText"]'), w = g.getAttribute("data-ln-upload-size"), E = w ? parseInt(w, 10) : null;
      o.uploadedFiles.set(r, {
        serverId: d || null,
        name: i ? i.textContent.trim() : "",
        size: E !== null && !isNaN(E) ? E : y ? y.textContent.trim() : ""
      });
    }
    const _ = this.dom.querySelectorAll('input[type="hidden"]');
    for (let b = 0; b < _.length; b++) {
      const g = _[b];
      if (g.name === o.idsFieldName && g.value && !Array.from(o.uploadedFiles.values()).some(function(r) {
        return String(r.serverId) === String(g.value);
      })) {
        const r = "file-" + ++o.fileIdCounter;
        o.uploadedFiles.set(r, {
          serverId: g.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const o = this, m = this.dom.querySelectorAll('input[type="hidden"]');
    for (let _ = 0; _ < m.length; _++)
      m[_].name === o.idsFieldName && m[_].remove();
    for (const [, _] of this.uploadedFiles)
      if (_.serverId) {
        const b = document.createElement("input");
        b.type = "hidden", b.name = o.idsFieldName, b.value = _.serverId, o.dom.appendChild(b);
      }
  }, s.prototype._bindEvents = function() {
    const o = this;
    this._onZoneClick = function(m) {
      o.zone === o.dom && m.target.closest("[data-ln-upload-list], [data-ln-upload-action], input, button, a") || o.input && m.target !== o.input && o.input.click();
    }, this._onInputChange = function() {
      o.input && o.input.files && (o.upload(o.input.files), o.input.value = "");
    }, this._onDragEnter = function(m) {
      m.preventDefault(), m.stopPropagation(), o._dragDepth++, o.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragOver = function(m) {
      m.preventDefault(), m.stopPropagation(), o.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragLeave = function(m) {
      m.preventDefault(), m.stopPropagation(), o._dragDepth--, o._dragDepth <= 0 && (o._dragDepth = 0, o.zone.removeAttribute("data-ln-upload-state"));
    }, this._onDrop = function(m) {
      m.preventDefault(), m.stopPropagation(), o._dragDepth = 0, o.zone.removeAttribute("data-ln-upload-state"), m.dataTransfer && m.dataTransfer.files && o.upload(m.dataTransfer.files);
    }, this._onListClick = function(m) {
      const _ = m.target.closest('[data-ln-upload-action="remove"]');
      if (!_ || !o.list || !o.list.contains(_) || _.disabled) return;
      const b = _.closest("[data-ln-upload-item]");
      if (b) {
        const g = b.getAttribute("data-ln-upload-local-id");
        g && o.remove(g);
      }
    }, this._onRequestUpload = function(m) {
      m.detail && m.detail.files && o.upload(m.detail.files);
    }, this._onRequestRemove = function(m) {
      if (m.detail) {
        const _ = m.detail.localId !== void 0 ? m.detail.localId : m.detail.serverId;
        _ !== void 0 && o.remove(_);
      }
    }, this._onRequestClear = function() {
      o.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ln-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(o) {
    const m = this, _ = Array.from(o);
    for (let b = 0; b < _.length; b++) {
      const g = _[b];
      if (m.maxFiles > 0 && m.uploadedFiles.size >= m.maxFiles) {
        x(m.dom, "ln-upload:invalid", {
          file: g,
          reason: "max-files"
        });
        continue;
      }
      if (!Hr(g, m.allowedExts)) {
        x(m.dom, "ln-upload:invalid", {
          file: g,
          reason: "accept"
        });
        continue;
      }
      if (m.maxSize > 0 && g.size > m.maxSize) {
        x(m.dom, "ln-upload:invalid", {
          file: g,
          reason: "max-size"
        });
        continue;
      }
      z(m.dom, "ln-upload:before-upload", { file: g }).defaultPrevented || m._uploadSingleFile(g);
    }
  }, s.prototype._uploadSingleFile = function(o) {
    const m = this, _ = "file-" + ++m.fileIdCounter, b = Ii(o.name);
    let g = null;
    if (this.list) {
      const w = it(this.dom, "ln-upload-item", "ln-upload");
      if (w && (g = w.firstElementChild, g)) {
        g.setAttribute("data-ln-upload-item", ""), g.setAttribute("data-ln-upload-local-id", _), g.setAttribute("data-ln-upload-ext", b), g.setAttribute("data-ln-upload-state", "uploading"), dt(g, {
          name: o.name,
          sizeText: "0%",
          removeLabel: m.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const E = g.querySelector('[data-ln-upload-action="remove"]');
        E && (E.disabled = !0);
        const u = g.querySelector("[data-ln-progress]");
        u && u.setAttribute("data-ln-progress", "0"), m.list.appendChild(g);
      }
    }
    const d = new FormData();
    d.append(m.fileFieldName, o);
    const r = this.dom.querySelectorAll("input, select, textarea");
    for (let w = 0; w < r.length; w++) {
      const E = r[w];
      !E.name || E.name === m.idsFieldName || E.type === "file" || (E.type === "checkbox" || E.type === "radio") && !E.checked || d.append(E.name, E.value);
    }
    const i = new XMLHttpRequest();
    m.uploadedFiles.set(_, {
      serverId: null,
      name: o.name,
      size: o.size,
      xhr: i
    }), i.upload.addEventListener("progress", function(w) {
      if (w.lengthComputable) {
        const E = Math.round(w.loaded / w.total * 100);
        if (g) {
          const u = g.querySelector("[data-ln-progress]");
          u && u.setAttribute("data-ln-progress", String(E)), dt(g, { sizeText: E + "%" });
        }
        x(m.dom, "ln-upload:progress", {
          localId: _,
          file: o,
          percent: E,
          loaded: w.loaded,
          total: w.total
        });
      }
    }), i.addEventListener("load", function() {
      const w = m.uploadedFiles.get(_);
      if (w && delete w.xhr, i.status >= 200 && i.status < 300) {
        let E;
        try {
          E = JSON.parse(i.responseText);
        } catch (v) {
          y(m.dict.error || "Error", i.status, v);
          return;
        }
        const u = E.id || E.serverId;
        if (g) {
          g.removeAttribute("data-ln-upload-state"), u && g.setAttribute("data-ln-upload-id", String(u)), dt(g, {
            sizeText: a(E.size || o.size, m.locale, m.dict),
            uploading: !1
          });
          const v = g.querySelector('[data-ln-upload-action="remove"]');
          v && (v.disabled = !1);
        }
        w && (w.serverId = u, w.size = E.size || o.size, w.name = E.name || o.name), m._syncHiddenInputs(), x(m.dom, "ln-upload:uploaded", {
          localId: _,
          serverId: u,
          name: E.name || o.name,
          size: E.size || o.size,
          response: E
        });
      } else {
        let E = "";
        try {
          E = JSON.parse(i.responseText).message || "";
        } catch {
        }
        y(E, i.status, null);
      }
    }), i.addEventListener("error", function() {
      const w = m.uploadedFiles.get(_);
      w && delete w.xhr, y("", 0, null);
    });
    function y(w, E, u) {
      if (g) {
        g.setAttribute("data-ln-upload-state", "error"), dt(g, {
          sizeText: m.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const v = g.querySelector('[data-ln-upload-action="remove"]');
        v && (v.disabled = !1);
      }
      x(m.dom, "ln-upload:error", {
        file: o,
        message: w,
        status: E,
        error: u
      });
    }
    m.uploadUrl ? (i.open("POST", m.uploadUrl), i.setRequestHeader("X-CSRF-TOKEN", c()), i.setRequestHeader("X-Requested-With", "XMLHttpRequest"), i.setRequestHeader("Accept", "application/json"), i.send(d)) : console.warn("[ln-upload] No upload URL configured (missing data-ln-upload)");
  }, s.prototype.remove = function(o) {
    const m = this;
    let _ = null, b = null;
    if (m.uploadedFiles.has(o))
      _ = o, b = m.uploadedFiles.get(o);
    else
      for (const [i, y] of m.uploadedFiles)
        if (String(y.serverId) === String(o)) {
          _ = i, b = y;
          break;
        }
    if (!_ || !b || z(m.dom, "ln-upload:before-remove", {
      localId: _,
      serverId: b.serverId
    }).defaultPrevented) return;
    const d = m.list ? m.list.querySelector('[data-ln-upload-local-id="' + _ + '"]') : null;
    if (b.xhr && typeof b.xhr.abort == "function" && b.xhr.abort(), !b.serverId) {
      d && d.remove(), m.uploadedFiles.delete(_), m._syncHiddenInputs(), x(m.dom, "ln-upload:removed", { localId: _, serverId: null });
      return;
    }
    let r = null;
    if (m.deleteUrlPattern ? r = m.deleteUrlPattern.replace("{id}", encodeURIComponent(b.serverId)) : m.uploadUrl && m.uploadUrl.includes("{id}") && (r = m.uploadUrl.replace("{id}", encodeURIComponent(b.serverId))), !r) {
      d && d.remove(), m.uploadedFiles.delete(_), m._syncHiddenInputs(), x(m.dom, "ln-upload:removed", { localId: _, serverId: b.serverId });
      return;
    }
    d && (d.setAttribute("data-ln-upload-state", "deleting"), dt(d, { deleting: !0 })), fetch(r, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": c(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(i) {
      i.ok ? (d && d.remove(), m.uploadedFiles.delete(_), m._syncHiddenInputs(), x(m.dom, "ln-upload:removed", {
        localId: _,
        serverId: b.serverId
      })) : (d && (d.removeAttribute("data-ln-upload-state"), dt(d, { deleting: !1 })), x(m.dom, "ln-upload:error", {
        file: b,
        message: "",
        status: i.status
      }));
    }).catch(function(i) {
      d && (d.removeAttribute("data-ln-upload-state"), dt(d, { deleting: !1 })), x(m.dom, "ln-upload:error", {
        file: b,
        message: "",
        status: 0,
        error: i
      });
    });
  }, s.prototype.clear = function() {
    const o = this;
    if (!z(o.dom, "ln-upload:before-clear", {}).defaultPrevented) {
      for (const [, _] of this.uploadedFiles)
        if (_.xhr && typeof _.xhr.abort == "function" && _.xhr.abort(), _.serverId) {
          let b = null;
          o.deleteUrlPattern ? b = o.deleteUrlPattern.replace("{id}", encodeURIComponent(_.serverId)) : o.uploadUrl && o.uploadUrl.includes("{id}") && (b = o.uploadUrl.replace("{id}", encodeURIComponent(_.serverId))), b && fetch(b, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": c(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      o.uploadedFiles.clear(), o.list && (o.list.innerHTML = ""), o._syncHiddenInputs(), x(o.dom, "ln-upload:cleared", {});
    }
  }, s.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(o) {
      return o.serverId;
    }).filter(Boolean);
  }, s.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(o) {
      return {
        serverId: o.serverId,
        name: o.name,
        size: o.size
      };
    });
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, o] of this.uploadedFiles)
        o.xhr && typeof o.xhr.abort == "function" && o.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, B(t, e, s, "ln-upload", {
    attributes: p
  });
})();
function qi(t, e) {
  if (t.length !== 1) return t;
  const n = t.charCodeAt(0);
  if (n >= 65 && n <= 90) {
    const l = ((n - 65 + e) % 26 + 26) % 26;
    return String.fromCharCode(65 + l);
  }
  if (n >= 97 && n <= 122) {
    const l = ((n - 97 + e) % 26 + 26) % 26;
    return String.fromCharCode(97 + l);
  }
  if (n >= 48 && n <= 57) {
    const l = ((n - 48 + e) % 10 + 10) % 10;
    return String.fromCharCode(48 + l);
  }
  return t;
}
function Ri(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let l = "";
    const p = n.length;
    for (let f = 0; f < p; f++)
      l += String.fromCharCode(n[f]);
    return btoa(l);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Di(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), l = new Uint8Array(n.length);
      for (let p = 0; p < n.length; p++)
        l[p] = n.charCodeAt(p);
      return new TextDecoder().decode(l);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Oi(t, e) {
  const n = String(e || "ln-ashlar");
  let l;
  typeof TextEncoder < "u" ? l = new TextEncoder().encode(n) : typeof Buffer < "u" ? l = Buffer.from(n, "utf-8") : l = [108, 110];
  const p = l.length || 1, f = new Uint8Array(t.length);
  for (let a = 0; a < t.length; a++)
    f[a] = t[a] ^ l[a % p];
  return f;
}
function Ni(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let l;
  if (typeof TextEncoder < "u")
    l = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    l = Buffer.from(n, "utf-8");
  else
    return "";
  const p = Oi(l, e);
  let f = "";
  for (let a = 0; a < p.length; a++)
    f += String.fromCharCode(p[a]);
  return typeof btoa < "u" ? btoa(f) : typeof Buffer < "u" ? Buffer.from(p).toString("base64") : "";
}
function Mi(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  try {
    const n = String(t).trim();
    let l = "";
    if (typeof atob < "u")
      l = atob(n);
    else if (typeof Buffer < "u")
      l = Buffer.from(n, "base64").toString("binary");
    else
      return t;
    const p = new Uint8Array(l.length);
    for (let a = 0; a < l.length; a++)
      p[a] = l.charCodeAt(a);
    const f = Oi(p, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(f);
    if (typeof Buffer < "u")
      return Buffer.from(f).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Fi(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ln-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", l = Number(t.shift) || 13, p = t.key || "ln-ashlar";
    return { codec: n, shift: l, key: p };
  }
  return { codec: "rot", shift: 13, key: "ln-ashlar" };
}
function zr(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Fi(e);
  return n.codec === "base64" ? Ri(t) : n.codec === "xor" ? Ni(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (l) => qi(l, n.shift));
}
function Le(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Fi(e);
  return n.codec === "base64" ? Di(t) : n.codec === "xor" ? Mi(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (l) => qi(l, -n.shift));
}
(function() {
  const t = "data-ln-obfuscator", e = "lnObfuscator";
  if (window[e] !== void 0) return;
  function n(a) {
    const c = a[e];
    c && c.deobfuscate();
  }
  const l = {
    "data-ln-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ln-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ln-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function p(a) {
    return a[e] ? a[e] : (a[e] = this, this.dom = a, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  p.prototype.deobfuscate = function() {
    const a = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && a && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((i) => !this.dom.contains(i.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const i = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(y) {
          return y.parentElement && y.parentElement.hasAttribute("data-ln-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; i.nextNode(); )
        this._originalTextNodes.push({
          node: i.currentNode,
          raw: i.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), o = parseInt(s, 10), m = isNaN(o) ? 13 : o, _ = (this.dom.getAttribute("data-ln-obfuscator-codec") || "").toLowerCase().trim(), b = this.dom.getAttribute("data-ln-obfuscator-key");
    let g = "rot";
    _ === "xor" || _ === "base64" ? g = _ : b && (g = "xor");
    const d = b || "ln-ashlar", r = { codec: g, shift: m, key: d };
    if (this._originalTextNodes)
      for (let i = 0; i < this._originalTextNodes.length; i++) {
        const y = this._originalTextNodes[i];
        y.node && y.raw && y.raw.length > 0 && (y.node.nodeValue = Le(y.raw, r));
      }
    if (a && this._originalHref) {
      const i = Le(this._originalHref, r);
      this.dom.setAttribute("href", i);
    }
    x(this.dom, "ln-obfuscator:deobfuscated", {
      target: this.dom,
      codec: g,
      shift: m,
      key: g === "xor" ? d : null
    });
  }, p.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let a = 0; a < this._originalTextNodes.length; a++) {
          const c = this._originalTextNodes[a];
          c.node && c.raw && (c.node.nodeValue = c.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const f = B(t, e, p, "ln-obfuscator", {
    attributes: l
  });
  f.obfuscate = zr, f.deobfuscate = Le, f.utf8ToBase64 = Ri, f.base64ToUtf8 = Di, f.xorObfuscate = Ni, f.xorDeobfuscate = Mi;
})();
(function() {
  const t = "a[href], area[href]", e = "lnExternalLinks";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ln-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ln-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function l(c) {
    return c.isContentEditable ? !1 : (c.protocol === "http:" || c.protocol === "https:") && c.hostname !== window.location.hostname;
  }
  function p(c) {
    return ((c.closest("[data-ln-external-links-label]") || document.documentElement).getAttribute("data-ln-external-links-label") || "").trim() || n["data-ln-external-links-label"].fallback;
  }
  function f(c) {
    return this.dom = c, this._added = null, this.sync(), this;
  }
  f.prototype.sync = function() {
    const c = l(this.dom);
    c && !this._added ? this._decorate() : !c && this._added && this._restore();
  }, f.prototype._decorate = function() {
    const c = this.dom;
    if (c.getAttribute("data-ln-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((m) => !c.relList.contains(m)), o = document.createElement("span");
    o.setAttribute("data-ln-external-links-hint", ""), o.textContent = p(c), this._added = { target: c.getAttribute("target"), rel: s, hint: o }, c.target = "_blank", c.relList.add(...s), c.appendChild(o), c.setAttribute("data-ln-external-link", "processed"), x(c, "ln-external-links:processed", {
      link: c,
      href: c.href
    });
  }, f.prototype._restore = function() {
    const c = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? c.removeAttribute("target") : c.setAttribute("target", s.target), c.relList.remove(...s.rel), c.relList.length || c.removeAttribute("rel"), c.removeAttribute("data-ln-external-link"));
  }, f.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const a = B(t, e, f, "ln-external-links", {
    attributes: n,
    onAttributeChange: function(c) {
      c[e].sync();
    }
  });
  a.process = function(c) {
    const s = c || document.body;
    a(s);
    for (const o of s.querySelectorAll(t)) o[e].sync();
  }, Ut(), document.addEventListener("ln-core:locale-change", function() {
    for (const c of document.querySelectorAll("[data-ln-external-links-hint]"))
      c.textContent = p(c.parentElement);
  }), gt(function() {
    document.body.addEventListener("click", function(c) {
      const s = c.target.closest("a, area");
      s && s.getAttribute("data-ln-external-link") === "processed" && x(s, "ln-external-links:clicked", {
        link: s,
        href: s.href,
        text: s.textContent || s.title || ""
      });
    });
  }, "ln-external-links");
})();
(function() {
  const t = "data-ln-link", e = "lnLink";
  if (window[e] !== void 0) return;
  let n = null;
  function l() {
    n = document.createElement("div"), n.className = "ln-link-status", document.body.appendChild(n);
  }
  function p(y) {
    n && (n.textContent = y, n.classList.add("ln-link-status--visible"));
  }
  function f() {
    n && n.classList.remove("ln-link-status--visible");
  }
  function a(y, w) {
    if (w.target.closest("a, button, input, select, textarea")) return;
    const E = y.querySelector("a");
    if (!E) return;
    const u = E.getAttribute("href");
    if (!u) return;
    if (w.ctrlKey || w.metaKey || w.button === 1) {
      window.open(u, "_blank", "noopener,noreferrer");
      return;
    }
    z(y, "ln-link:navigate", { target: y, href: u, link: E }).defaultPrevented || E.click();
  }
  function c(y) {
    const w = y.querySelector("a");
    if (!w) return;
    const E = w.getAttribute("href");
    E && p(E);
  }
  function s() {
    f();
  }
  function o(y) {
    y[e + "Row"] || !y.querySelector("a") || (y[e + "Row"] = !0, y._lnLinkClick = function(E) {
      a(y, E);
    }, y._lnLinkEnter = function() {
      c(y);
    }, y.addEventListener("click", y._lnLinkClick), y.addEventListener("mouseenter", y._lnLinkEnter), y.addEventListener("mouseleave", s));
  }
  function m(y) {
    y[e + "Row"] && (y._lnLinkClick && y.removeEventListener("click", y._lnLinkClick), y._lnLinkEnter && y.removeEventListener("mouseenter", y._lnLinkEnter), y.removeEventListener("mouseleave", s), delete y._lnLinkClick, delete y._lnLinkEnter, delete y[e + "Row"]);
  }
  function _(y) {
    if (!y[e + "Init"]) return;
    const w = y.tagName;
    if (w === "TABLE" || w === "TBODY") {
      const E = w === "TABLE" && y.querySelector("tbody") || y;
      for (const u of E.querySelectorAll("tr"))
        m(u);
    } else
      m(y);
    delete y[e + "Init"];
  }
  function b(y) {
    if (y[e + "Init"]) return;
    y[e + "Init"] = !0;
    const w = y.tagName;
    if (w === "TABLE" || w === "TBODY") {
      const E = w === "TABLE" && y.querySelector("tbody") || y;
      for (const u of E.querySelectorAll("tr"))
        o(u);
    } else
      o(y);
  }
  function g(y) {
    y.hasAttribute && y.hasAttribute(t) && b(y);
    const w = y.querySelectorAll ? y.querySelectorAll("[" + t + "]") : [];
    for (const E of w)
      b(E);
  }
  function d() {
    gt(function() {
      rn({
        query: "[" + t + "]",
        onInit: function(y) {
          g(y);
        },
        onSubtreeChange: function(y, w) {
          for (let E = 0; E < w.addedNodes.length; E++) {
            const u = w.addedNodes[E];
            if (u.nodeType === 1) {
              if (u.tagName === "TR")
                o(u);
              else if (u.querySelectorAll) {
                const v = u.querySelectorAll("tr");
                for (let h = 0; h < v.length; h++)
                  o(v[h]);
              }
            }
          }
        }
      }), ie([t], function(y) {
        y.hasAttribute && y.hasAttribute(t) ? g(y) : _(y);
      });
    }, "ln-link");
  }
  function r(y) {
    g(y);
  }
  window[e] = { init: r, destroy: _ };
  function i() {
    l(), d(), r(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", i) : i();
})();
(function() {
  const t = "data-ln-scroll", e = "lnScroll";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-scroll": { effect: null, type: "string", description: "Target element ID or CSS selector to scroll into view" },
    "data-ln-scroll-behavior": { effect: null, type: "enum", values: ["smooth", "auto"], fallback: "smooth", description: "Scroll animation behavior transition" },
    "data-ln-scroll-block": { effect: null, type: "enum", values: ["start", "center", "end", "nearest"], fallback: "start", description: "Vertical alignment positioning of scrolled target" },
    "data-ln-scroll-set": { effect: null, type: "string", description: "Optional state attribute assignment on target after scroll (e.g. data-ln-toggle=open)" },
    "data-ln-scroll-focus": { effect: null, type: "string", description: 'CSS selector of element to focus after scroll, or "false" to disable' },
    "data-ln-scroll-delay": { effect: null, type: "integer", fallback: 450, min: 0, description: "Delay in milliseconds before shifting keyboard focus" },
    "data-ln-scroll-update-hash": { effect: null, type: "boolean", fallback: !1, description: "Whether to update URL hash with target ID" }
  };
  function l(p) {
    if (p[e]) return p[e];
    if (!(!p || p.tagName !== "A" && p.tagName !== "BUTTON"))
      return p[e] = this, this.dom = p, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  l.prototype._handleClick = function(p) {
    if (this.dom.tagName === "A" && (p.ctrlKey || p.metaKey || p.shiftKey || p.altKey || p.button !== 0))
      return;
    let f = (this.dom.getAttribute("data-ln-scroll") || "").trim();
    if (f || (f = (this.dom.getAttribute("href") || "").trim()), !f || f === "#")
      return;
    !f.startsWith("#") && !f.startsWith(".") && !f.startsWith("[") && (f = "#" + f);
    let a = null;
    try {
      a = document.querySelector(f);
    } catch {
      const d = f.replace(/^#/, "");
      a = document.getElementById(d);
    }
    if (!a) return;
    p.preventDefault();
    const c = this.dom.getAttribute("data-ln-scroll-set");
    if (c) {
      const g = c.indexOf(":");
      if (g !== -1) {
        const d = c.slice(0, g).trim(), r = c.slice(g + 1).trim();
        try {
          const i = document.querySelector(d);
          i && (i.value = r, i.dispatchEvent(new Event("input", { bubbles: !0 })), i.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (z(this.dom, "ln-scroll:before-scroll", {
      target: a,
      link: this.dom,
      href: f
    }).defaultPrevented) return;
    const o = this.dom.getAttribute("data-ln-scroll-behavior") || "smooth", m = this.dom.getAttribute("data-ln-scroll-block") || "start";
    if (a.scrollIntoView({ behavior: o, block: m }), Et(this.dom, "data-ln-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", f);
      } catch {
      }
    const b = this.dom.getAttribute("data-ln-scroll-focus");
    if (b !== "false" && b !== "0") {
      const g = parseInt(this.dom.getAttribute("data-ln-scroll-delay"), 10), d = isNaN(g) ? 450 : g;
      window.setTimeout(function() {
        let r = null;
        if (b && b !== "true" && b !== "1")
          try {
            r = document.querySelector(b);
          } catch {
          }
        r || (r = a.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !r && a.getAttribute("tabindex") !== null && (r = a), r && typeof r.focus == "function" && r.focus({ preventScroll: !0 });
      }, d);
    }
    x(this.dom, "ln-scroll:scrolled", {
      target: a,
      link: this.dom,
      href: f
    });
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, B(t, e, l, "ln-scroll", {
    attributes: n
  });
})();
function Kr(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function jr(t) {
  if (!t || t.charAt(0) !== "#" || t.length < 2) return "";
  try {
    return decodeURIComponent(t.slice(1));
  } catch {
    return t.slice(1);
  }
}
(function() {
  const t = "data-ln-scrollspy", e = "lnScrollspy", n = "location";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-scrollspy": { effect: c, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, p = "0px 0px -60% 0px";
  function f(s) {
    this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const o = s.querySelectorAll('a[href^="#"]');
    for (let _ = 0; _ < o.length; _++) {
      const b = jr(o[_].getAttribute("href")), g = b ? document.getElementById(b) : null;
      g && (this._links.has(b) || (this._links.set(b, []), this._sections.push(g), this._geometry.set(b, { inZone: !1, fullyVisible: !1 })), this._links.get(b).push(o[_]));
    }
    if (this._sections.sort(function(_, b) {
      return _.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), a(this, this._committed, !0), !this._sections.length) return this;
    const m = this;
    this._zone = new IntersectionObserver(function(_) {
      for (let b = 0; b < _.length; b++)
        m._geometry.get(_[b].target.id).inZone = _[b].isIntersecting;
      m._update();
    }, { rootMargin: p, threshold: 0 }), this._end = new IntersectionObserver(function(_) {
      for (let b = 0; b < _.length; b++)
        m._geometry.get(_[b].target.id).fullyVisible = _[b].intersectionRatio >= 0.98;
      m._update();
    }, { threshold: [0.98, 1] });
    for (let _ = 0; _ < this._sections.length; _++) this._zone.observe(this._sections[_]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  f.prototype._update = function() {
    const s = this, o = Kr(this._sections.map(function(m) {
      const _ = s._geometry.get(m.id);
      return { id: m.id, inZone: _.inZone, fullyVisible: _.fullyVisible };
    }));
    o !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, o);
  }, f.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), a(this, this._committed, !1), delete this.dom[e]);
  };
  function a(s, o, m) {
    const _ = o ? s._links.get(o) : null;
    if (_)
      for (let b = 0; b < _.length; b++)
        m ? _[b].setAttribute("aria-current", n) : _[b].removeAttribute("aria-current");
  }
  function c(s) {
    const o = s[e];
    if (!o) return;
    const m = o._committed, _ = s.getAttribute(t) || "";
    if (_ === m) return;
    if (z(s, "ln-scrollspy:before-change", { from: m, to: _ }).defaultPrevented) {
      s.setAttribute(t, m);
      return;
    }
    a(o, m, !1), a(o, _, !0), o._committed = _;
    const g = _ ? o._links.get(_) : null;
    x(s, "ln-scrollspy:change", { from: m, to: _, link: g ? g[0] : null });
  }
  B(t, e, f, "ln-scrollspy", {
    attributes: l
  });
})();
function Wr(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function Vr(t, e, n, l) {
  const f = t != null && String(t).trim() !== "" ? String(t).trim() : sn(String(e || ""), n, l);
  if (!/^-?\d+(\.\d+)?$/.test(f)) return null;
  const a = f.indexOf(".");
  return {
    value: parseFloat(f),
    decimals: a === -1 ? 0 : f.length - a - 1
  };
}
function $r(t, e, n) {
  const l = Math.pow(10, n);
  return Math.round(t * Wr(e) * l) / l;
}
(function() {
  const t = "data-ln-count", e = "lnCount";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-count": { effect: d, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ln-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, l = Y(n), p = /* @__PURE__ */ new Set();
  let f = null;
  function a(r) {
    for (let i = 0; i < r.length; i++) {
      const y = r[i];
      if (!y.isIntersecting) continue;
      const w = y.target[e];
      s(w, y.target), w && w._run();
    }
  }
  function c(r) {
    f || (f = new IntersectionObserver(a, { threshold: 0.4 })), p.add(r), f.observe(r.dom);
  }
  function s(r, i) {
    r && p.delete(r), f && f.unobserve(i), f && p.size === 0 && (f.disconnect(), f = null);
  }
  function o(r) {
    return r.getAttribute(t) === "done" ? "done" : "idle";
  }
  const m = /* @__PURE__ */ new Set();
  let _ = !1;
  function b() {
    Ut(), !_ && (_ = !0, document.addEventListener("ln-core:locale-change", function() {
      m.forEach(function(r) {
        r._onLocaleChange();
      });
    }));
  }
  function g(r) {
    return this.dom = r, X(this, r, l), this.isRunning = !1, this._frame = 0, this._authored = r.textContent, this._parsed = this._target(), this._committed = o(r), m.add(this), b(), this._committed === "idle" && this._arm(), this;
  }
  g.prototype._target = function() {
    const r = this.dom.getAttribute("value") || this.dom.getAttribute("data-ln-value"), i = Zt(tt(this.dom));
    return Vr(r, this._authored, i.groupSep, i.decimalSep);
  }, g.prototype._onLocaleChange = function() {
    const r = this._target() || this._parsed;
    if (!r) return;
    this._parsed = r;
    const i = rt(r.value, tt(this.dom), { maxDecimals: r.decimals });
    this._authored = i, this.isRunning || (this.dom.textContent = i);
  }, g.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const r = this._target();
      r && (this._parsed = r);
    }
    c(this);
  }, g.prototype._run = function() {
    const r = this.dom, i = this._target() || this._parsed;
    if (!i) {
      r.setAttribute(t, "done");
      return;
    }
    if (this._parsed = i, z(r, "ln-count:before-start", { value: i.value }).defaultPrevented || Jt() || !(this.duration > 0)) {
      r.setAttribute(t, "done");
      return;
    }
    const w = this, E = this.duration, u = performance.now();
    this.isRunning = !0, x(r, "ln-count:start", { value: i.value });
    function v(h) {
      if (!document.body.contains(r)) {
        w.isRunning = !1, w._frame = 0;
        return;
      }
      const A = (h - u) / E;
      if (A >= 1) {
        w._frame = 0, r.setAttribute(t, "done");
        return;
      }
      r.textContent = rt($r(i.value, A, i.decimals), tt(r), { maxDecimals: i.decimals }), w._frame = requestAnimationFrame(v);
    }
    this._frame = requestAnimationFrame(v);
  }, g.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, g.prototype.destroy = function() {
    this.dom[e] && (m.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function d(r) {
    const i = r[e];
    if (!i) return;
    const y = o(r);
    if (y === i._committed) return;
    if (i._committed = y, y === "idle") {
      i._arm();
      return;
    }
    s(i, r), i._stop(), r.textContent = i._authored;
    const w = i._target();
    x(r, "ln-count:done", { value: w ? w.value : null });
  }
  B(t, e, g, "ln-count", {
    attributes: n
  });
})();
function Gr(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function Qr(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ln-reveal", e = "lnReveal";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-reveal": { effect: d, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, l = 700, p = "cubic-bezier(0.2, 0.7, 0.2, 1)", f = 90, a = 450, c = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let o = null;
  function m(r) {
    let i = 0;
    for (let y = 0; y < r.length; y++) {
      const w = r[y], E = w.target[e];
      if (E) {
        if (E._committed === "auto") {
          const u = w.boundingClientRect, v = Gr(u.top, u.bottom, window.innerHeight);
          v === "shown" && b(E), E._quiet = v === "shown", w.target.setAttribute(t, v);
          continue;
        }
        w.isIntersecting && (E._delay = Qr(i++, f, a), w.target.setAttribute(t, "shown"));
      }
    }
  }
  function _(r) {
    o || (o = new IntersectionObserver(m, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(r), o.observe(r.dom);
  }
  function b(r) {
    s.delete(r) && (o && o.unobserve(r.dom), o && s.size === 0 && (o.disconnect(), o = null));
  }
  function g(r) {
    this.dom = r, this._animation = null, this._delay = 0, this._quiet = !1;
    const i = r.getAttribute(t);
    return this._committed = i === "idle" || i === "shown" ? i : "auto", Jt() && this._committed !== "shown" ? (this._committed = "shown", r.setAttribute(t, "shown"), this) : (this._committed !== "shown" && _(this), this);
  }
  g.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || Jt()) return;
    const r = this;
    this._animation = this.dom.animate(c, {
      duration: l,
      delay: this._delay,
      easing: p,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      r._animation = null;
    };
  }, g.prototype.destroy = function() {
    this.dom[e] && (b(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function d(r) {
    const i = r[e];
    if (!i) return;
    const y = r.getAttribute(t) === "idle" ? "idle" : "shown";
    if (y === i._committed) return;
    if (y === "idle") {
      i._animation && i._animation.cancel(), i._animation = null, i._committed = "idle", _(i);
      return;
    }
    if (i._quiet) {
      i._quiet = !1, i._committed = "shown";
      return;
    }
    if (z(r, "ln-reveal:before-show", { target: r }).defaultPrevented) {
      r.setAttribute(t, "idle");
      return;
    }
    b(i), i._committed = "shown", i._play(), i._delay = 0, x(r, "ln-reveal:show", { target: r });
  }
  B(t, e, g, "ln-reveal", {
    attributes: n
  });
})();
function Xr(t, e, n) {
  const l = t.index;
  if (t.phase === "hold")
    return { state: { index: l, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const f = t.chars - 1;
    return f <= 0 ? { state: { index: (l + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: l, chars: f, phase: "erase" }, wait: n.erase };
  }
  const p = t.chars + 1;
  return p >= e[l] ? { state: { index: l, chars: e[l], phase: "hold" }, wait: n.hold } : { state: { index: l, chars: p, phase: "type" }, wait: n.type };
}
function Yr(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ln-typewriter", e = "lnTypewriter";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-typewriter": { effect: c, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ln-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ln-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, l = Y(n), p = 350, f = 300;
  function a(s) {
    this.dom = s, X(this, s, l), this._items = [];
    for (let m = 0; m < s.children.length; m++)
      s.children[m].tagName === "LI" && this._items.push(s.children[m]);
    if (this._texts = this._items.map(function(m) {
      return m.textContent;
    }), this._lengths = this._texts.map(function(m) {
      return Array.from(m).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || Jt(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const o = this;
    return this._onHold = function() {
      o._held = !0;
    }, this._onRelease = function(m) {
      m.type === "focusout" && s.contains(m.relatedTarget) || (o._held = !1);
    }, s.addEventListener("pointerenter", this._onHold), s.addEventListener("pointerleave", this._onRelease), s.addEventListener("focusin", this._onHold), s.addEventListener("focusout", this._onRelease), this._committed = s.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (s.getAttribute(t) !== "running" && s.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  a.prototype._timing = function() {
    const s = this.speed;
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: p };
  }, a.prototype._render = function() {
    const s = this._state;
    for (let o = 0; o < this._items.length; o++) {
      const m = this._items[o];
      o === s.index ? (m.removeAttribute("hidden"), m.textContent = Yr(this._texts[o], s.chars)) : (m.setAttribute("hidden", ""), m.textContent = this._texts[o]);
    }
  }, a.prototype._schedule = function(s) {
    const o = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      o._tick();
    }, s);
  }, a.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(f);
      return;
    }
    const s = Xr(this._state, this._lengths, this._timing());
    this._state = s.state, this._render(), this._schedule(s.wait);
  }, a.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const s = this._state.index;
    this._state = { index: s, chars: this._lengths[s], phase: "hold" }, this._render();
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let s = 0; s < this._items.length; s++)
          this._items[s].removeAttribute("hidden"), this._items[s].textContent = this._texts[s];
      }
      delete this.dom[e];
    }
  };
  function c(s) {
    const o = s[e];
    if (!o || o._inert) return;
    const m = o._committed, _ = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (_ === m) return;
    const b = _ === "paused";
    if ((b ? z(s, "ln-typewriter:before-pause", { index: o._state.index }) : z(s, "ln-typewriter:before-resume", { index: o._state.index })).defaultPrevented) {
      s.setAttribute(t, m);
      return;
    }
    o._committed = _, o._complete(), b ? x(s, "ln-typewriter:pause", { index: o._state.index }) : (o._schedule(o.hold), x(s, "ln-typewriter:resume", { index: o._state.index }));
  }
  B(t, e, a, "ln-typewriter", {
    attributes: n
  });
})();
function Jr(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ln-marquee", e = "lnMarquee", n = "data-ln-marquee-clone";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-marquee": { effect: f, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function p(a) {
    this.dom = a, this._originals = [];
    for (let s = 0; s < a.children.length; s++)
      a.children[s].tagName === "LI" && this._originals.push(a.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !a.parentElement || Jt(), this._inert) return this;
    this._committed = a.getAttribute(t) === "paused" ? "paused" : "running";
    const c = this;
    return this._resize = new ResizeObserver(function() {
      c._fill();
    }), this._resize.observe(a.parentElement), this;
  }
  p.prototype._fill = function() {
    const a = 1 + this._clones.length / this._originals.length, c = this.dom.scrollWidth / a, s = Jr(c, this.dom.parentElement.clientWidth);
    for (let o = a; o < s; o++)
      for (let m = 0; m < this._originals.length; m++) {
        const _ = this._originals[m].cloneNode(!0);
        _.setAttribute(n, ""), _.setAttribute("aria-hidden", "true"), _.setAttribute("inert", "");
        const b = _.querySelectorAll("[id]");
        for (let g = 0; g < b.length; g++) b[g].removeAttribute("id");
        _.removeAttribute("id"), this.dom.appendChild(_), this._clones.push(_);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, p.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let a = 0; a < this._clones.length; a++) this._clones[a].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function f(a) {
    const c = a[e];
    if (!c || c._inert) return;
    const s = c._committed, o = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (o === s) return;
    const m = o === "paused";
    if ((m ? z(a, "ln-marquee:before-pause", { target: a }) : z(a, "ln-marquee:before-resume", { target: a })).defaultPrevented) {
      a.setAttribute(t, s);
      return;
    }
    c._committed = o, m ? x(a, "ln-marquee:pause", { target: a }) : x(a, "ln-marquee:resume", { target: a });
  }
  B(t, e, p, "ln-marquee", {
    attributes: l
  });
})();
const $t = ["Ctrl", "Alt", "Shift", "Meta"], Zr = {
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
function Pi(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = Zr[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function Bi(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), l = /* @__PURE__ */ new Set();
  let p = "";
  for (let a = 0; a < n.length; a++) {
    const c = Pi(n[a]);
    if (!c) return "";
    if ($t.indexOf(c) !== -1) {
      l.add(c);
      continue;
    }
    if (p) return "";
    p = c;
  }
  if (!p) return "";
  const f = [];
  for (let a = 0; a < $t.length; a++)
    l.has($t[a]) && f.push($t[a]);
  return f.push(p), f.join("+");
}
function to(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), l = [];
  for (let p = 0; p < n.length; p++) {
    const f = Bi(n[p]);
    f && l.indexOf(f) === -1 && l.push(f);
  }
  return l;
}
function eo(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const l = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(l) ? "" : Bi(l ? l + "+" + n : n);
}
function no(t) {
  if (!t) return "";
  const e = Pi(t.key);
  if (!e || $t.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function io(t) {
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
function ro(t, e, n, l) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const p = String(e.tagName || "").toLowerCase();
  return p === "button" ? l === "Enter" || l === "Space" : p === "a" && e.hasAttribute && e.hasAttribute("href") && l === "Enter";
}
(function() {
  const t = "data-ln-key", e = "lnKey", n = "data-ln-key-target", l = "data-ln-key-allow-input", p = "data-ln-key-modifier", f = "data-ln-key-for", a = "lnKeyFor";
  if (window[e] !== void 0) return;
  function c(w) {
    const E = w[e];
    if (E) {
      if (!w.hasAttribute(t)) {
        E.destroy();
        return;
      }
      E.sync();
    }
  }
  function s(w) {
    const E = w[a];
    E && !w.hasAttribute(f) && E.destroy();
  }
  const o = {
    "data-ln-key": { type: "string", effect: c, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ln-key-target": { type: "string", effect: c, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ln-key-allow-input": { type: "boolean", effect: c, description: "Permits shortcut execution even when focused inside an editable input" }
  }, m = {
    "data-ln-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ln-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ln-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, _ = /* @__PURE__ */ new Set();
  let b = null;
  function g() {
    b || (b = function(w) {
      if (w.defaultPrevented || w.isComposing || w.repeat) return;
      const E = no(w);
      if (!E) return;
      const u = er(w.target), v = document.querySelectorAll("[" + t + "], [" + f + "]");
      let h = null, A = !1, S = !1;
      for (let k = 0; k < v.length; k++) {
        const I = v[k], q = I[e] || I[a];
        if (!q || !q.matches(E) || u && !q.allowsInput()) continue;
        const R = q.resolveTarget(), O = io(R);
        if (!(!O || !nr(R, O))) {
          if (ro(w, R, O, E)) {
            S = !0;
            continue;
          }
          h ? A = !0 : h = { host: I, target: R, action: O };
        }
      }
      if (S || !h) return;
      A && console.warn('[ln-key] Duplicate active shortcut "' + E + '"; first DOM match wins.');
      const C = {
        source: h.host,
        target: h.target,
        action: h.action,
        key: E,
        event: w
      };
      z(h.host, "ln-key:before-trigger", C).defaultPrevented || (w.preventDefault(), h.target[h.action](), x(h.host, "ln-key:trigger", C));
    }, document.addEventListener("keydown", b));
  }
  function d() {
    _.size > 0 || !b || (document.removeEventListener("keydown", b), b = null);
  }
  function r(w) {
    return this.dom = w, this.shortcuts = [], _.add(this), this.sync(), g(), this;
  }
  r.prototype.sync = function() {
    this.shortcuts = to(this.dom.getAttribute(t));
  }, r.prototype.matches = function(w) {
    return this.shortcuts.indexOf(w) !== -1;
  }, r.prototype.allowsInput = function() {
    return this.dom.hasAttribute(l);
  }, r.prototype.resolveTarget = function() {
    const w = this.dom.getAttribute(n);
    return w ? y(w, n) : this.dom;
  }, r.prototype.destroy = function() {
    this.dom[e] && (_.delete(this), delete this.dom[e], d());
  };
  function i(w) {
    return this.dom = w, _.add(this), g(), this;
  }
  i.prototype._modifierContext = function() {
    return this.dom.closest("[" + p + "], [data-ln-key-map]");
  }, i.prototype.shortcut = function() {
    const w = this._modifierContext(), E = w && (w.getAttribute(p) || w.getAttribute("data-ln-key-map")) || "";
    return eo(E, this.dom.textContent);
  }, i.prototype.matches = function(w) {
    return this.shortcut() === w;
  }, i.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(l)) return !0;
    const w = this._modifierContext();
    return !!(w && w.hasAttribute(l));
  }, i.prototype.resolveTarget = function() {
    return y(this.dom.getAttribute(f), f);
  }, i.prototype.destroy = function() {
    this.dom[a] && (_.delete(this), delete this.dom[a], d());
  };
  function y(w, E) {
    if (!w) return null;
    try {
      const u = document.querySelector(w) || document.getElementById(w);
      return u || console.warn("[ln-key] Target not found for " + E + ' selector or ID "' + w + '".'), u;
    } catch {
      const v = document.getElementById(w);
      return v || (console.warn("[ln-key] Invalid " + E + ' selector "' + w + '".'), null);
    }
  }
  B(t, e, r, "ln-key", {
    attributes: o
  }), B(f, a, i, "ln-key-for", {
    attributes: m
  });
})();
function oo(t, e, n = 100) {
  if (e != null && e !== "") {
    const l = parseFloat(String(e));
    if (!isNaN(l) && l > 0) return l;
  }
  if (t != null && t !== "") {
    const l = parseFloat(String(t));
    if (!isNaN(l) && l > 0) return l;
  }
  return n;
}
(function() {
  const t = "[data-ln-progress]", e = "lnProgress";
  if (window[e] !== void 0) return;
  function n(a) {
    const c = a[e];
    c && f.call(c);
  }
  const l = {
    "data-ln-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ln-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function p(a) {
    return this.dom = a, this._parentObserver = null, f.call(this), this;
  }
  p.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function f() {
    const a = this.dom.getAttribute("data-ln-progress"), c = this.dom.parentElement, s = c ? c.getAttribute("data-ln-progress-max") : null, o = this.dom.getAttribute("data-ln-progress-max"), m = oo(o, s, 100), _ = hi(a, m);
    this.dom.style.width = _.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(_.min)), this.dom.setAttribute("aria-valuemax", String(_.max)), this.dom.setAttribute("aria-valuenow", String(_.clampedValue)), x(this.dom, "ln-progress:change", {
      target: this.dom,
      value: _.value,
      max: _.max,
      percentage: _.percentage
    });
  }
  B(
    t,
    e,
    p,
    "ln-progress",
    {
      attributes: l
    }
  ), ie(["data-ln-progress-max"], function(a) {
    const c = a.querySelectorAll ? a.querySelectorAll(t) : [];
    for (let s = 0; s < c.length; s++) {
      const o = c[s][e];
      o && f.call(o);
    }
  });
})();
function so(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function ao(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const l = Object.keys(e);
  if (l.length === 0) return !0;
  for (let p = 0; p < l.length; p++) {
    const f = e[l[p]];
    let a = "";
    if (f.col !== null && f.col !== void 0 ? a = t[f.col] || "" : f.attr && n && typeof n.getAttribute == "function" && (a = n.getAttribute(f.attr) || ""), !an(a, f.values))
      return !1;
  }
  return !0;
}
function Ln(t, e, n, l) {
  if (l != null && !isNaN(l))
    return parseInt(l, 10);
  if (e && typeof e.getAttribute == "function") {
    const p = e.getAttribute("data-ln-filter-col");
    if (p !== null && !isNaN(parseInt(p, 10)))
      return parseInt(p, 10);
    if (typeof e.closest == "function") {
      const f = e.closest("th");
      if (f && typeof f.cellIndex == "number")
        return f.cellIndex;
      const a = e.closest("[data-ln-popover], [id]");
      if (a && a.id) {
        const c = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (c && typeof c.querySelector == "function") {
          const s = c.querySelector('[data-ln-popover-for="' + a.id + '"]');
          if (s && typeof s.closest == "function") {
            const o = s.closest("th");
            if (o && typeof o.cellIndex == "number")
              return o.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const p = t.querySelectorAll("thead th, tr:first-child th"), f = String(n).trim().toLowerCase();
    for (let a = 0; a < p.length; a++) {
      const c = p[a], s = c.getAttribute("data-ln-table-filter-col") || c.getAttribute("data-ln-filter-col") || c.getAttribute("data-ln-filter-key") || c.getAttribute("data-ln-table-col") || c.getAttribute("data-ln-col") || c.getAttribute("data-ln-field");
      if (s && s.trim().toLowerCase() === f)
        return typeof c.cellIndex == "number" ? c.cellIndex : a;
    }
    if (e) {
      const a = e.closest ? e.closest("[data-ln-popover], [id]") : null, c = a && a.id || e.id || null;
      if (c)
        for (let s = 0; s < p.length; s++) {
          const o = p[s];
          if (typeof o.querySelector == "function" && o.querySelector('[data-ln-popover-for="' + c + '"]'))
            return typeof o.cellIndex == "number" ? o.cellIndex : s;
        }
    }
    for (let a = 0; a < p.length; a++) {
      const c = p[a], o = Array.from(c.childNodes || []).filter((_) => _.nodeType === 3), m = (o.length > 0 ? o.map((_) => _.textContent.trim()).join(" ") : c.textContent || "").trim().toLowerCase();
      if (m && m === f)
        return typeof c.cellIndex == "number" ? c.cellIndex : a;
    }
  }
  return null;
}
function lo(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let l = 0; l < t.length; l++) {
    const p = t[l];
    !e && p.key && (e = p.key), p.checked && !p.isReset && p.value && n.push(p.value);
  }
  return { key: e, values: n };
}
function co(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function xn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ln-filter", e = "lnFilter", n = "data-ln-filter-key", l = "data-ln-filter-value", p = "data-ln-filter-hide", f = "data-ln-filter-reset", a = "data-ln-filter-col", c = "data-ln-hash", s = "data-ln-query", o = "data-ln-filter-values", m = "data-ln-filter-target", _ = /* @__PURE__ */ new WeakMap();
  if (window[e] !== void 0) return;
  const b = {
    "data-ln-filter": { prop: "targetId", type: "string", read: V, fallback: null, effect: v, description: "Target table or list element ID to filter" },
    "data-ln-hash": { type: "string", effect: v, description: "URL hash routing key for filter state persistence" },
    "data-ln-query": { type: "string", effect: v, description: "URL query parameter name for filter state synchronization" },
    "data-ln-filter-values": { type: "string", effect: v, description: "Encoded active filter values" },
    "data-ln-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ln-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ln-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ln-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ln-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-filter-target": { type: "marker", description: "Marker on target container or table observed by ln-filter" }
  }, g = Y(b);
  function d(h) {
    if (!h.hasAttribute(s)) return null;
    const A = h.getAttribute(s);
    if (A && A.trim() !== "") return A.trim();
    const S = h.getAttribute(a);
    if (S && isNaN(parseInt(S, 10))) return S.trim();
    const C = h.querySelector("[" + n + "]");
    if (C) {
      const T = C.getAttribute(n);
      if (T && T.trim() !== "") return T.trim();
    }
    return kt(h, "filter");
  }
  function r(h) {
    return h.hasAttribute(f) || !h.getAttribute(l);
  }
  function i(h) {
    const A = h.dom.querySelectorAll("[" + n + "]"), S = [];
    for (let T = 0; T < A.length; T++) {
      const k = A[T];
      S.push({
        key: k.getAttribute(n),
        value: k.getAttribute(l) || "",
        checked: k.checked,
        isReset: r(k)
      });
    }
    const C = lo(S);
    return { key: C.key, values: C.values, targetId: h.targetId };
  }
  function y(h, A, S) {
    const C = h.querySelectorAll("[" + n + "]"), T = Array.isArray(S) && S.length > 0;
    for (let k = 0; k < C.length; k++) {
      const I = C[k];
      r(I) ? I.checked = !T : T && I.getAttribute(n) === A && S.indexOf(I.getAttribute(l)) !== -1 ? I.checked = !0 : I.checked = !1;
    }
  }
  function w(h) {
    this.dom = h, X(this, h, g);
    const A = h.getAttribute(a);
    this.colIndex = A !== null ? parseInt(A, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = vt(h, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = d(h), this.queryEnabled = !!this.queryParam;
    const S = this, C = Ht(function() {
      S._destroyed || S._render();
    });
    this._queueRender = C;
    const T = Ht(function() {
      !S._destroyed && !S._delegated && S._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = T;
    function k() {
      if (!S.targetId) return;
      const q = document.getElementById(S.targetId);
      q && !q.hasAttribute(m) && q.setAttribute(m, S.targetId);
    }
    this._ensureTargetMarked = k, k(), ut(function() {
      S._destroyed || k();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (S._destroyed || !S.hashEnabled) return;
      const q = lt(S.nsKey), R = Oe(q);
      R && R.key && R.values.length > 0 ? y(S.dom, R.key, R.values) : y(S.dom, null, []), S._render();
    }, this._onPopState = function() {
      if (S._destroyed || !S.queryEnabled) return;
      const q = It(S.queryParam), R = Fe(q), O = S.dom.querySelector("[" + n + "]"), F = O ? O.getAttribute(n) : S.queryParam;
      y(S.dom, F, R), S._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let I = !1;
    if (this.hashEnabled) {
      const q = lt(this.nsKey), R = Oe(q);
      R && R.key && R.values.length > 0 && (y(h, R.key, R.values), ut(function() {
        S._destroyed || S._render();
      }), I = !0);
    } else if (this.queryEnabled) {
      const q = It(this.queryParam), R = Fe(q);
      if (R.length > 0) {
        const O = h.querySelector("[" + n + "]"), F = O ? O.getAttribute(n) : S.queryParam;
        y(h, F, R), ut(function() {
          S._destroyed || S._render();
        }), I = !0;
      }
    }
    if (!I) {
      const q = xn(h.getAttribute(o));
      if (q.length > 0) {
        const R = h.querySelector("[" + n + "]"), O = R ? R.getAttribute(n) : null;
        O && (y(h, O, q), ut(function() {
          S._destroyed || S._render();
        }), I = !0);
      }
    }
    if (!I) {
      const q = h.querySelectorAll("[" + n + "]");
      for (let R = 0; R < q.length; R++)
        if (q[R].checked && !r(q[R])) {
          ut(function() {
            S._destroyed || S._render();
          });
          break;
        }
    }
    return this;
  }
  w.prototype._attachHandlers = function() {
    const h = this;
    this._onDomChange = function(A) {
      const S = A.target;
      if (!S || !S.hasAttribute || !S.hasAttribute(n)) return;
      const C = Array.from(h.dom.querySelectorAll("[" + n + "]"));
      if (r(S)) {
        for (let T = 0; T < C.length; T++)
          r(C[T]) || (C[T].checked = !1);
        S.checked = !0, h._queueRender();
        return;
      }
      if (S.checked) {
        for (let k = 0; k < C.length; k++)
          r(C[k]) && (C[k].checked = !1);
        let T = !1;
        for (let k = 0; k < C.length; k++)
          if (r(C[k])) {
            T = !0;
            break;
          }
        if (T) {
          let k = !0;
          for (let I = 0; I < C.length; I++)
            if (!r(C[I]) && !C[I].checked) {
              k = !1;
              break;
            }
          if (k)
            for (let I = 0; I < C.length; I++)
              r(C[I]) ? C[I].checked = !0 : C[I].checked = !1;
        }
      } else {
        let T = !1;
        for (let k = 0; k < C.length; k++)
          if (!r(C[k]) && C[k].checked) {
            T = !0;
            break;
          }
        if (!T)
          for (let k = 0; k < C.length; k++)
            r(C[k]) && (C[k].checked = !0);
      }
      h._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, w.prototype._render = function() {
    const h = this, A = i(this), S = this._lastSnapshot;
    if (!(!S || S.key !== A.key || so(S.values, A.values))) return;
    A.key === null || A.values.length;
    const T = document.getElementById(h.targetId), k = {
      key: A.key,
      values: A.values.slice(),
      targetId: h.targetId
    };
    x(h.dom, "ln-filter:change", k);
    let I = !1;
    T && T !== h.dom && z(T, "ln-filter:change", k).defaultPrevented && (I = !0);
    const q = S && S.values.length > 0, R = A.values.length === 0;
    if (q && R) {
      const F = { targetId: h.targetId };
      x(h.dom, "ln-filter:reset", F), T && T !== h.dom && x(T, "ln-filter:reset", F);
    }
    this._lastSnapshot = { key: A.key, values: A.values.slice() };
    const O = co(A.values);
    if (O ? this.dom.setAttribute(o, O) : this.dom.removeAttribute(o), this.hashEnabled) {
      const F = ci(A.key, A.values);
      pt(this.nsKey, F);
    } else if (this.queryEnabled) {
      const F = ui(A.values), H = this.queryParam || A.key;
      H && ye(H, F);
    }
    this._delegated = I, !I && h._applyDomFilter(T);
  }, w.prototype._applyDomFilter = function(h) {
    const A = h || document.getElementById(this.targetId);
    if (!A) return;
    const S = i(this), C = S.key === null || S.values.length === 0, T = A.tagName === "TABLE" ? A : A.querySelector ? A.querySelector("table") : null;
    if (T)
      this._filterTableRows(S, T);
    else {
      const k = A.children;
      for (let I = 0; I < k.length; I++) {
        const q = k[I], R = C ? null : q.getAttribute("data-" + S.key), O = !C && R !== null && !an(R, S.values), F = q.hasAttribute(p);
        O && !F ? q.setAttribute(p, "true") : !O && F && q.removeAttribute(p);
      }
    }
  };
  function E(h) {
    if (!h) return "";
    const A = h.querySelector ? h.querySelector("[data-ln-value]") : null;
    return yt(A || h);
  }
  function u(h) {
    return !!(!h || typeof h != "object" || h.tagName === "TEMPLATE" || typeof h.hasAttribute == "function" && (h.hasAttribute("data-ln-sort-exclude") || h.hasAttribute("data-ln-table-empty") || h.hasAttribute("hidden")) || h.classList && h.classList.contains("hidden") || h.style && h.style.display === "none");
  }
  w.prototype._filterTableRows = function(h, A) {
    if (!A) {
      const q = document.getElementById(this.targetId);
      if (!q || (A = q.tagName === "TABLE" ? q : q.querySelector ? q.querySelector("table") : null, !A)) return;
    }
    const S = Ln(A, this.dom, h.key, this.colIndex), C = h.key || this.dom.getAttribute("data-ln-filter-key") || (S !== null ? "col" + S : "attr-filter"), T = h.values;
    _.has(A) || _.set(A, {});
    const k = _.get(A);
    C && T.length > 0 ? k[C] = {
      col: S,
      values: T.slice(),
      attr: "data-" + C
    } : C && delete k[C];
    const I = A.tBodies;
    for (let q = 0; q < I.length; q++) {
      const R = I[q].rows;
      for (let O = 0; O < R.length; O++) {
        const F = R[O];
        if (u(F)) continue;
        const H = {};
        for (let $ = 0; $ < F.cells.length; $++)
          H[$] = E(F.cells[$]);
        const U = !ao(H, k, F), j = F.hasAttribute(p);
        U && !j ? F.setAttribute(p, "true") : !U && j && F.removeAttribute(p);
      }
    }
  }, w.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const h = document.getElementById(this.targetId);
    if (h) {
      const A = h.tagName === "TABLE" ? h : h.querySelector ? h.querySelector("table") : null;
      if (A && _.has(A)) {
        const S = _.get(A), C = Ln(A, this.dom, this.dom.getAttribute("data-ln-filter-key"), this.colIndex), T = this.dom.getAttribute("data-ln-filter-key") || (C !== null ? "col" + C : this.colIndex !== null ? "col" + this.colIndex : null);
        T && S[T] && (delete S[T], this._filterTableRows({ key: null, values: [] }, A)), Object.keys(S).length === 0 && _.delete(A);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && h.removeAttribute(m);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function v(h, A) {
    const S = h[e];
    if (!(!S || S._destroyed))
      if (A === c)
        S.hashEnabled && S._onHashChange && window.removeEventListener("hashchange", S._onHashChange), S.nsKey = vt(h, "filter"), S.hashEnabled = !!S.nsKey, S.hashEnabled && window.addEventListener("hashchange", S._onHashChange);
      else if (A === s)
        S.queryEnabled && S._onPopState && window.removeEventListener("popstate", S._onPopState), S.queryParam = d(h), S.queryEnabled = !!S.queryParam, S.queryEnabled && window.addEventListener("popstate", S._onPopState);
      else if (A === o) {
        const C = xn(h.getAttribute(o)), T = h.querySelector("[" + n + "]"), k = T ? T.getAttribute(n) : null;
        k && (y(h, k, C), S._render());
      } else A === t && (S.targetId = h.getAttribute(t) || null, S._ensureTargetMarked(), S._render());
  }
  B(t, e, w, "ln-filter", {
    attributes: b,
    subtreeQuery: "[" + t + "], [" + m + "]",
    onSubtreeChange: function(h, A) {
      if (A.addedNodes.length === 0 && A.removedNodes.length === 0) return;
      let S = null, C = null;
      if (h.hasAttribute(m) ? (C = h, S = h.getAttribute(m) || h.id) : h.hasAttribute(t) && (S = h.getAttribute(t), C = S ? document.getElementById(S) : null), !S || !C) return;
      const T = document.querySelectorAll("[" + t + '="' + S + '"]');
      for (let k = 0; k < T.length; k++) {
        const I = T[k][e];
        I && !I._destroyed && !I._delegated && i(I).values.length > 0 && I._queueDomFilter();
      }
    },
    persist: {
      attr: o,
      hashActive: function(h) {
        return !!vt(h, "filter") || !!d(h);
      }
    }
  });
})();
(function() {
  const t = "data-ln-search", e = "lnSearch", n = "data-ln-search-for", l = "lnSearchControl", p = "data-ln-search-items", f = "data-ln-search-fields", a = "data-ln-search-exclude", c = "data-ln-search-hide", s = "data-ln-hash", o = "data-ln-query";
  if (window[e] !== void 0) return;
  const m = {
    "data-ln-search": { type: "string", effect: v, description: "Active search query term on target element or container" },
    "data-ln-hash": { type: "string", effect: v, description: "URL hash routing key for search state persistence" },
    "data-ln-query": { type: "string", effect: v, description: "URL query parameter name for search query state synchronization" },
    "data-ln-search-for": { prop: "targetId", type: "string", read: V, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ln-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ln-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ln-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ln-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, _ = Y(m);
  function b(h) {
    const A = vt(h, "search");
    if (A) return A;
    if (h.id) {
      const S = document.querySelector("[" + n + '="' + h.id + '"]');
      if (S) {
        const C = vt(S, "search");
        if (C) return C;
      }
    }
    return null;
  }
  function g(h) {
    const A = kt(h, "search");
    if (A) return A;
    if (h.id) {
      const S = document.querySelector("[" + n + '="' + h.id + '"]');
      if (S) {
        const C = kt(S, "search");
        if (C) return C;
      }
    }
    return null;
  }
  function d(h) {
    return h.matches("input, textarea") ? h : h.querySelector("input, textarea");
  }
  function r(h, A) {
    const S = h.childNodes;
    for (let C = 0; C < S.length; C++) {
      const T = S[C];
      if (T.nodeType === 3) {
        A.push(T.nodeValue);
        continue;
      }
      T.nodeType === 1 && (T.hasAttribute(a) || r(T, A));
    }
  }
  function i(h) {
    if (h._lnSearchText !== void 0) return h._lnSearchText;
    const A = [];
    r(h, A);
    const S = Er(A);
    return h._lnSearchText = S, S;
  }
  function y(h, A) {
    if (!h.id) return;
    const S = document.querySelectorAll("[" + n + '="' + h.id + '"]');
    for (const C of S) {
      const T = d(C);
      T && T.value !== A && (T.value = A);
    }
  }
  function w(h) {
    this.dom = h, this.term = h.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const A = this;
    return this.nsKey = b(h), this.hashEnabled = !!this.nsKey, this.queryParam = g(h), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ht(function() {
      !A._destroyed && !A._delegated && A._applyDomFilter();
    }), this._onHashChange = function() {
      if (A._destroyed || !A.hashEnabled) return;
      const S = lt(A.nsKey), C = A.dom.getAttribute(t) || "";
      S !== null && S !== C ? A.dom.setAttribute(t, S) : S === null && C !== "" && A.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (A._destroyed || !A.queryEnabled) return;
      const S = It(A.queryParam) || "", C = A.dom.getAttribute(t) || "";
      S !== C && A.dom.setAttribute(t, S);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), ut(function() {
      if (!A._destroyed) {
        if (A.hashEnabled) {
          const S = lt(A.nsKey);
          if (S !== null && S !== A.term) {
            A.term = S, A.dom.setAttribute(t, S), y(A.dom, S), A._apply();
            return;
          }
        } else if (A.queryEnabled) {
          const S = It(A.queryParam);
          if (S !== null && S !== A.term) {
            A.term = S, A.dom.setAttribute(t, S), y(A.dom, S), A._apply();
            return;
          }
        }
        Vt(A.term) && (y(A.dom, A.term), A._apply());
      }
    }), this;
  }
  w.prototype._apply = function() {
    const h = this.dom, A = Vt(this.term), S = Be(A);
    this.hashEnabled ? pt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && ye(this.queryParam, this.term ? this.term : null);
    const C = Ar(h.getAttribute(f)), T = z(h, "ln-search:change", {
      term: A,
      tokens: S,
      targetId: h.id,
      fields: C
    });
    this._delegated = T.defaultPrevented, !T.defaultPrevented && this._applyDomFilter(S);
  }, w.prototype._applyDomFilter = function(h) {
    const A = this.dom, S = h !== void 0 ? h : Be(Vt(this.term)), C = A.getAttribute(p), T = C ? A.querySelectorAll(C) : A.children;
    for (let k = 0; k < T.length; k++) {
      const I = T[k];
      if (I.hasAttribute(a)) {
        I.hasAttribute(c) && I.removeAttribute(c);
        continue;
      }
      const q = S.length > 0 && !pi(i(I), S), R = I.hasAttribute(c);
      q && !R ? I.setAttribute(c, "true") : !q && R && I.removeAttribute(c);
    }
  }, w.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function E(h) {
    if (this.dom = h, X(this, h, _), this.input = d(h), this._attachHandler(), this.input && this.input.value.trim()) {
      const A = this;
      ut(function() {
        const S = document.getElementById(A.targetId);
        S && ((S.getAttribute(t) || "").trim() || A._write(A.input.value));
      });
    }
    return this;
  }
  E.prototype._write = function(h) {
    const A = document.getElementById(this.targetId);
    A && A.getAttribute(t) !== h && A.setAttribute(t, h);
  }, E.prototype._attachHandler = function() {
    if (!this.input) return;
    const h = this;
    this._onInput = function() {
      h._write(h.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, E.prototype.destroy = function() {
    this.dom[l] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[l]);
  };
  function u(h) {
    const A = h.getAttribute("data-ln-search-clear-for");
    if (A) {
      const I = document.getElementById(A), q = document.querySelector("[" + n + '="' + A + '"]'), R = q ? d(q) : null;
      return { target: I, input: R };
    }
    const S = h.closest("[" + t + "]");
    if (S) {
      const I = S.id ? document.querySelector("[" + n + '="' + S.id + '"]') : null, q = I ? d(I) : null;
      return { target: S, input: q };
    }
    const C = h.closest("[data-ln-table-source], [data-ln-list-source]");
    if (C) {
      const I = C.getAttribute("data-ln-table-source") || C.getAttribute("data-ln-list-source"), q = I ? document.getElementById(I) : null;
      if (q && q.hasAttribute(t)) {
        const R = document.querySelector("[" + n + '="' + I + '"]'), O = R ? d(R) : null;
        return { target: q, input: O };
      }
    }
    const T = h.closest("[" + n + "]");
    if (T) {
      const I = T.getAttribute(n), q = I ? document.getElementById(I) : null, R = d(T);
      return { target: q, input: R };
    }
    const k = h.parentElement;
    if (k) {
      const I = k.querySelector("[" + n + "]");
      if (I) {
        const q = I.getAttribute(n), R = q ? document.getElementById(q) : null, O = d(I);
        return { target: R, input: O };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(h) {
    const A = h.target.closest("[data-ln-search-clear], [data-ln-search-clear-for]");
    if (!A) return;
    const S = u(A);
    !S.target && !S.input || (h.preventDefault(), S.input && (S.input.value = "", S.input.focus()), S.target && S.target.setAttribute(t, ""));
  });
  function v(h, A) {
    const S = h[e];
    if (!S || S._destroyed) return;
    if (A === s) {
      S._onHashChange && window.removeEventListener("hashchange", S._onHashChange), S.nsKey = b(h), S.hashEnabled = !!S.nsKey, S.hashEnabled && window.addEventListener("hashchange", S._onHashChange);
      return;
    }
    if (A === o) {
      S._onPopState && window.removeEventListener("popstate", S._onPopState), S.queryParam = g(h), S.queryEnabled = !!S.queryParam, S.queryEnabled && window.addEventListener("popstate", S._onPopState);
      return;
    }
    const C = h.getAttribute(t) || "";
    C !== S.term && (S.term = C, y(h, C), S._apply());
  }
  B(t, e, w, "ln-search", {
    attributes: m,
    onSubtreeChange: function(h, A) {
      const S = A.target;
      S && S._lnSearchText !== void 0 && delete S._lnSearchText, S && S.parentElement && S.parentElement._lnSearchText !== void 0 && delete S.parentElement._lnSearchText;
      const C = h[e];
      if (C && !C._destroyed && !C._delegated && Vt(C.term) && (A.addedNodes.length > 0 || A.removedNodes.length > 0)) {
        for (let T = 0; T < A.addedNodes.length; T++) {
          const k = A.addedNodes[T];
          k._lnSearchText !== void 0 && delete k._lnSearchText;
        }
        C._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(h) {
        return !!b(h) || !!g(h);
      }
    }
  }), B(n, l, E, "ln-search-control");
})();
function At(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function uo(t) {
  const e = At(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function fo(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function ho(t, e, n, l) {
  const p = At(t);
  if (p === "none") return () => 0;
  const f = p === "desc" ? -1 : 1, a = typeof l == "function" ? l : (c) => c;
  return function(c, s) {
    const o = a(c), m = a(s);
    return be(o, m, e, n) * f;
  };
}
function xe(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ln-sort-exclude") || t.hasAttribute("data-ln-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function po(t, e) {
  if (!t || typeof t != "object" || t.nodeType !== 1) return [];
  const n = e || (typeof t.getAttribute == "function" ? t.getAttribute("data-ln-sort-items") : null) || null;
  if (n && typeof t.querySelectorAll == "function")
    return Array.from(t.querySelectorAll(n));
  if (t.tagName === "TABLE") {
    const l = t.tBodies && t.tBodies.length ? t.tBodies[0] : typeof t.querySelector == "function" ? t.querySelector("tbody") : null;
    if (l)
      return Array.from(l.children || []);
    if (typeof t.querySelectorAll == "function")
      return Array.from(t.querySelectorAll("tbody tr, tr"));
  }
  return Array.from(t.children || []);
}
(function() {
  const t = "data-ln-sort", e = "lnSort", n = "data-ln-sort-field", l = "data-ln-sort-state", p = "data-ln-sort-dir", f = "data-ln-hash", a = "data-ln-query";
  if (window[e] !== void 0) return;
  function c(d, r) {
    return d.getAttribute(r) || null;
  }
  const s = {
    "data-ln-sort": { prop: "targetId", type: "string", read: V, fallback: null, description: "Target table or list element ID to sort" },
    "data-ln-sort-field": { prop: "field", type: "string", read: c, effect: g, description: "Field name or column key to sort by" },
    "data-ln-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ln-sort-items": { prop: "itemsSelector", type: "string", read: c, description: "CSS selector matching sortable child items" },
    "data-ln-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: g, description: "Active sort state applied to column or control" },
    "data-ln-hash": { type: "string", effect: g, description: "URL hash routing key for sort state persistence" },
    "data-ln-query": { type: "string", effect: g, description: "URL query parameter name for sort state persistence" }
  }, o = Y(s), m = /* @__PURE__ */ new WeakMap();
  function _(d, r, i) {
    if (r) {
      const y = d.querySelector('[data-ln-field="' + r + '"]');
      return y ? yt(y) : "";
    }
    return i != null && d.cells && d.cells[i] ? yt(d.cells[i]) : yt(d);
  }
  function b(d) {
    this.dom = d, X(this, d, o);
    const r = d.closest("th");
    this.column = !this.field && r ? r.cellIndex : null, this._state = At(d.getAttribute(l)), d.hasAttribute(l) || d.setAttribute(l, this._state), this._destroyed = !1, this.nsKey = vt(d, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = kt(d, "sort"), this.queryEnabled = !!this.queryParam;
    const i = this;
    this._onClick = function(w) {
      const E = w.target.closest("[" + p + "]");
      if (!E) return;
      const u = At(E.getAttribute(p));
      i._apply(u);
    }, d.addEventListener("click", this._onClick), this._onSortChange = function(w) {
      if (i._destroyed || !w.detail) return;
      const E = i._resolveTarget();
      if (!(E && (w.target === E || E.contains(w.target)) || w.detail.targetId && w.detail.targetId === i.targetId)) return;
      if (fo(
        { field: i.field, column: i.column },
        { field: w.detail.field, column: w.detail.column }
      )) {
        const h = At(w.detail.direction);
        h && d.getAttribute(l) !== h && (i._state = h, d.setAttribute(l, h), i._updateAriaSort(h));
        return;
      }
      d.getAttribute(l) !== "none" && (i._state = "none", d.setAttribute(l, "none"), i._updateAriaSort("none"));
    }, document.addEventListener("ln-sort:change", this._onSortChange), this._onHashChange = function() {
      if (i._destroyed || !i.hashEnabled) return;
      const w = lt(i.nsKey), E = De(w);
      if (E)
        i.field !== null && E.fieldOrColumn === i.field || i.column !== null && String(i.column) === E.fieldOrColumn ? i._state !== E.direction && i._apply(E.direction, !0) : i._state !== "none" && (i._state = "none", d.setAttribute(l, "none"), i._updateAriaSort("none"));
      else if (i._state !== "none") {
        i._state = "none", d.setAttribute(l, "none"), i._updateAriaSort("none");
        const u = i._resolveTarget();
        u && (z(u, "ln-sort:change", {
          field: i.field,
          column: i.column,
          direction: "none",
          targetId: i.targetId
        }).defaultPrevented || i._defaultSort(u, "none"));
      }
    }, this._onPopState = function() {
      if (i._destroyed || !i.queryEnabled) return;
      const w = It(i.queryParam), E = Ne(), u = Me(w, E);
      if (u)
        i.field !== null && u.fieldOrColumn === i.field || i.column !== null && String(i.column) === u.fieldOrColumn ? i._state !== u.direction && i._apply(u.direction, !0) : i._state !== "none" && (i._state = "none", d.setAttribute(l, "none"), i._updateAriaSort("none"));
      else if (i._state !== "none") {
        i._state = "none", d.setAttribute(l, "none"), i._updateAriaSort("none");
        const v = i._resolveTarget();
        v && (z(v, "ln-sort:change", {
          field: i.field,
          column: i.column,
          direction: "none",
          targetId: i.targetId
        }).defaultPrevented || i._defaultSort(v, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let y = !1;
    if (this.hashEnabled) {
      const w = lt(this.nsKey), E = De(w);
      E && ((i.field !== null && E.fieldOrColumn === i.field || i.column !== null && String(i.column) === E.fieldOrColumn) && ut(function() {
        i._destroyed || i._apply(E.direction, !0);
      }), y = !0);
    } else if (this.queryEnabled) {
      const w = It(this.queryParam), E = Ne(), u = Me(w, E);
      u && ((i.field !== null && u.fieldOrColumn === i.field || i.column !== null && String(i.column) === u.fieldOrColumn) && ut(function() {
        i._destroyed || i._apply(u.direction, !0);
      }), y = !0);
    }
    if (!y) {
      const w = At(d.getAttribute(l));
      w && w !== "none" && ut(function() {
        i._destroyed || i._apply(w, !0);
      });
    }
    return this;
  }
  b.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, b.prototype._updateAriaSort = function(d) {
    const r = this.dom.closest("th");
    r && r.setAttribute("aria-sort", uo(d));
  }, b.prototype._apply = function(d, r) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const u = this.dom.closest("th");
      u && u.cellIndex !== void 0 && (this.column = u.cellIndex);
    }
    const i = At(d);
    this._state = i, this.dom.getAttribute(l) !== i && this.dom.setAttribute(l, i), this._updateAriaSort(i);
    const y = this._resolveTarget();
    if (!y) return;
    const w = {
      field: this.field,
      column: this.column,
      direction: i,
      targetId: this.targetId
    };
    if (!r) {
      if (this.hashEnabled) {
        const u = li(this.field !== null ? this.field : this.column, i);
        pt(this.nsKey, u);
      } else if (this.queryEnabled) {
        const u = di(this.field !== null ? this.field : this.column, i);
        ye(this.queryParam, u);
      }
    }
    z(y, "ln-sort:change", w).defaultPrevented || this._defaultSort(y, i);
  }, b.prototype._defaultSort = function(d, r) {
    const i = po(d, this.itemsSelector);
    if (!i.length) return;
    const y = i[0].parentNode, w = i.filter(function(u) {
      return !xe(u);
    });
    if (!w.length) return;
    m.has(d) || m.set(d, w.slice());
    let E;
    if (r === "none") {
      const u = m.get(d) || w;
      m.delete(d), E = u.filter(function(v) {
        return v.parentNode === y && !xe(v);
      });
    } else {
      const u = this.field, v = this.column, h = w.map(function(T) {
        return { el: T, val: _(T, u, v) };
      }), A = _e(h.map(function(T) {
        return T.val;
      })), S = typeof Intl < "u" ? new Intl.Collator(tt(this.dom), { sensitivity: "base", numeric: !0 }) : null, C = ho(r, A, S, function(T) {
        return T.val;
      });
      h.sort(C), E = h.map(function(T) {
        return T.el;
      });
    }
    oi(function() {
      const u = document.createDocumentFragment();
      let v = 0;
      for (let h = 0; h < i.length; h++) {
        const A = i[h];
        xe(A) ? u.appendChild(A) : v < E.length && u.appendChild(E[v++]);
      }
      y.appendChild(u);
    });
  }, b.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ln-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function g(d, r) {
    const i = d[e];
    if (!(!i || i._destroyed))
      if (r === n) {
        const y = d.closest("th");
        i.column = !i.field && y ? y.cellIndex : null;
      } else if (r === l) {
        const y = At(d.getAttribute(l));
        y !== i._state && i._apply(y);
      } else r === f ? (i.hashEnabled && i._onHashChange && window.removeEventListener("hashchange", i._onHashChange), i.nsKey = vt(d, "sort"), i.hashEnabled = !!i.nsKey, i.hashEnabled && window.addEventListener("hashchange", i._onHashChange)) : r === a && (i.queryEnabled && i._onPopState && window.removeEventListener("popstate", i._onPopState), i.queryParam = kt(d, "sort"), i.queryEnabled = !!i.queryParam, i.queryEnabled && window.addEventListener("popstate", i._onPopState));
  }
  B(t, e, b, "ln-sort", {
    attributes: s,
    persist: {
      attr: l,
      hashActive: function(d) {
        return !!vt(d, "sort") || !!kt(d, "sort");
      }
    }
  });
})();
function In(t, e, n, l, p = 15) {
  if (l <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const f = Math.max(0, t || 0), a = Math.max(0, e || 0), c = Math.floor(f / n), s = Math.ceil(a / n), o = Math.max(0, c - p), m = Math.min(l, c + s + p), _ = o * n, b = Math.max(0, (l - m) * n);
  return { start: o, end: m, topPadding: _, bottomPadding: b };
}
function mo(t, e) {
  const n = Array.isArray(t) ? t.length : 0, l = e instanceof Set ? e : new Set(e || []);
  let p = 0;
  if (Array.isArray(t))
    for (let c = 0; c < t.length; c++)
      l.has(t[c]) && p++;
  else
    p = l.size;
  const f = n > 0 && p === n, a = p > 0 && p < n;
  return { totalCount: n, selectedCount: p, isAllSelected: f, isIndeterminate: a };
}
function qn(t, e, n) {
  const l = new Set(t);
  return e == null || ((n !== void 0 ? n : !l.has(e)) ? l.add(e) : l.delete(e)), l;
}
function Rn(t, e, n) {
  const l = new Set(t);
  if (!Array.isArray(e)) return l;
  if (n)
    for (let p = 0; p < e.length; p++)
      e[p] != null && l.add(e[p]);
  else
    for (let p = 0; p < e.length; p++)
      l.delete(e[p]);
  return l;
}
(function() {
  const t = "data-ln-table", e = "lnTable";
  if (window[e] !== void 0) return;
  function s(u) {
    const v = u[e];
    if (!v || !v.isDataDriven) return;
    const h = u.hasAttribute("data-ln-table-window");
    h && !v._windowed ? (v._enterWindowedMode(), v._kickWindowInitial()) : !h && v._windowed ? v._exitWindowedMode() : h && v._cache.configure({ windowSize: v._windowSize });
  }
  function o(u) {
    const v = u[e];
    !v || !v._windowed || v._cache.configure({ pageSize: v._windowPage });
  }
  function m(u) {
    const v = u[e];
    !v || !v._windowed || v._cache.configure({ threshold: v._windowThreshold });
  }
  function _(u) {
    const v = u[e];
    !v || !v._windowed || !(v._declaredTotal >= 0) || v._cache.setGrandTotal(v._declaredTotal);
  }
  const b = {
    "data-ln-table": { prop: "name", type: "string", read: V, fallback: "", description: "Table instance name or identifier" },
    "data-ln-table-source": { prop: "source", type: "string", read: V, fallback: "", description: "Source store or coordinator addressing" },
    "data-ln-table-selectable": { prop: "_selectable", type: "boolean", read: Et, description: "Enables row selection check controls" },
    "data-ln-table-row": { type: "marker", description: "Table row template element" },
    "data-ln-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ln-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ln-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ln-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ln-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ln-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ln-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ln-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ln-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: o, description: "Rows requested per page in windowed mode" },
    "data-ln-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: m, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ln-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: _, description: "Declared unfiltered grand total for a windowed table" }
  }, g = Y(b), d = typeof Intl < "u" ? new Intl.Collator(document.documentElement.lang || void 0, { sensitivity: "base" }) : null;
  function r(u, v) {
    if (!u) return;
    if (v == null || isNaN(v)) {
      u.removeAttribute("data-ln-value"), "value" in u && u.tagName === "DATA" && (u.value = ""), u.lnNumber ? u.lnNumber.value = NaN : u.textContent = "";
      return;
    }
    const h = String(v);
    u.setAttribute("data-ln-value", h), "value" in u && u.tagName === "DATA" && (u.value = h), u.lnNumber ? u.lnNumber.value = v : u.textContent = h;
  }
  function i(u, v, h) {
    u.getAttribute(v) !== h && u.setAttribute(v, h);
  }
  function y(u, v) {
    u.textContent !== v && (u.textContent = v);
  }
  function w(u, v) {
    let h = v ? v.parentElement : u;
    for (; h && h !== document.body && h !== document.documentElement; ) {
      const S = getComputedStyle(h).overflowY;
      if (S === "auto" || S === "scroll") return h;
      h = h.parentElement;
    }
    return null;
  }
  function E(u) {
    this.dom = u, X(this, u, g), this.table = u.querySelector("table"), this.tbody = u.querySelector("[data-ln-table-body]") || u.querySelector("tbody"), this.thead = u.querySelector("thead");
    const v = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = v ? Array.from(v.querySelectorAll("th")) : [], this._totalSpan = u.querySelector("[data-ln-table-total]"), this._filteredSpan = u.querySelector("[data-ln-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== u ? this._filteredSpan.parentElement : null), this._selectedSpan = u.querySelector("[data-ln-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== u ? this._selectedSpan.parentElement : null), this._loadingIndicator = u.querySelector("[data-ln-table-loading]"), this._loadingIndicator && this._loadingIndicator.classList.add("hidden"), this.isDataDriven = u.hasAttribute("data-ln-table-source"), this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._rafId = null, this._scrollHandler = null, this._resizeHandler = null, this._vResized = !1, this._vTop = 0, this._scrollContainer = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const h = this;
    return this._onSetSearch = function(A) {
      const S = (A.detail && A.detail.query != null ? A.detail.query : A.detail && A.detail.term != null ? A.detail.term : "").trim();
      if (h.isDataDriven)
        h.currentSearch = S, x(u, "ln-table:search", {
          table: h.name,
          query: h.currentSearch
        }), h._requestData();
      else {
        const C = S.toLowerCase();
        if (C === h._searchTerm) return;
        h._searchTerm = C, h._applyFilterAndSort(), h._vStart = -1, h._vEnd = -1, h._render(), h._updateFooter(), x(u, "ln-table:filter", {
          term: h._searchTerm,
          matched: h._filteredData.length,
          total: h._data.length
        });
      }
    }, u.addEventListener("ln-table:set-search", this._onSetSearch), this._onSearchChange = function(A) {
      A.preventDefault(), h._onSetSearch(A);
    }, u.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      h.isDataDriven ? (h.currentFilters = {}, h.currentSearch = "", x(u, "ln-table:clear-filters", { table: h.name }), h._requestData()) : (h._searchTerm = "", h._columnFilters = {}, h._applyFilterAndSort(), h._vStart = -1, h._vEnd = -1, h._render(), h._updateFooter(), x(u, "ln-table:filter", {
        term: "",
        matched: h._filteredData.length,
        total: h._data.length
      }));
    }, u.addEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, u.hasAttribute("data-ln-table-window") && this._enterWindowedMode(), this._onSetData = function(A) {
      const S = A.detail || {}, C = S.data || [], T = S.total != null ? S.total : C.length;
      if (!(h._hasInitialSeed && !h.isLoaded && C.length === 0 && T === 0)) {
        if (h._windowed) {
          h._cache.ingest(S) && (u.classList.remove("ln-table--loading"), u.setAttribute("aria-busy", "false"), h._loadingIndicator && h._loadingIndicator.classList.add("hidden"));
          return;
        }
        h._data = C, h._lastTotal = T, h._lastFiltered = S.filtered != null ? S.filtered : h._data.length, h.totalCount = h._lastTotal, h.visibleCount = h._lastFiltered, h.isLoaded = !0, h._initialLoaded = !0, h._hasInitialSeed = !1, u.classList.remove("ln-table--loading"), u.setAttribute("aria-busy", "false"), h._loadingIndicator && h._loadingIndicator.classList.add("hidden"), h._vStart = -1, h._vEnd = -1, h._applyFilterAndSort(), h._render(), h._updateFooter(), x(u, "ln-table:rendered", {
          table: h.name,
          total: h.totalCount,
          visible: h.visibleCount
        });
      }
    }, u.addEventListener("ln-table:set-data", this._onSetData), this._onSetLoading = function(A) {
      const S = !!(A.detail && A.detail.loading);
      S && h._windowed && h._initialLoaded || (u.classList.toggle("ln-table--loading", S), u.setAttribute("aria-busy", S ? "true" : "false"), S && !h._initialLoaded && (h.isLoaded = !1, h._showLoadingState()), h._loadingIndicator && h._loadingIndicator.classList.toggle("hidden", !(S && h._initialLoaded)));
    }, u.addEventListener("ln-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      h._windowed && h._cache.revalidate();
    }, u.addEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(A) {
      h._windowed && h._cache.release(A.detail && A.detail.offset);
    }, u.addEventListener("ln-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      h._windowed && h._requestData();
    }, u.addEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(A) {
      !A.detail || A.detail.field == null || (A.preventDefault(), h.currentSort = A.detail.direction === "none" ? null : { field: A.detail.field, direction: A.detail.direction }, h._requestData());
    }, u.addEventListener("ln-sort:change", this._onSort), this._onRowClick = function(A) {
      if (A.target.closest("[data-ln-table-row-select]") || A.target.closest("[data-ln-table-row-action]") || A.target.closest("a") || A.target.closest("button") || A.ctrlKey || A.metaKey || A.button === 1) return;
      const S = A.target.closest("[data-ln-table-row]");
      if (!S) return;
      const C = S.getAttribute("data-ln-table-row-id"), T = S._lnRecord || {};
      x(u, "ln-table:row-click", {
        table: h.name,
        id: C,
        record: T
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(A) {
      const S = A.target.closest("[data-ln-table-row-action]");
      if (!S) return;
      const C = S.closest("[data-ln-table-row]");
      if (!C) return;
      const T = S.getAttribute("data-ln-table-row-action"), k = C.getAttribute("data-ln-table-row-id"), I = C._lnRecord || {};
      x(u, "ln-table:row-action", {
        table: h.name,
        id: k,
        action: T,
        record: I
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), u.setAttribute("aria-busy", "true")), setTimeout(function() {
      if (!(!h.dom || !document.contains(h.dom))) {
        if (h._windowed) {
          h._kickWindowInitial();
          return;
        }
        x(u, "ln-table:request-data", {
          table: h.name,
          sort: h.currentSort,
          filters: h.currentFilters,
          search: h.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      h.tbody.rows.length > 0 && (h._emptyTbodyObserver.disconnect(), h._emptyTbodyObserver = null, h._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(A) {
      if (!A.detail || A.detail.column == null && A.detail.field == null) return;
      A.preventDefault();
      const S = A.detail.direction === "none" ? null : A.detail.direction;
      let C = A.detail.column;
      if (C == null && A.detail.field != null) {
        for (let T = 0; T < h.ths.length; T++)
          if (h.ths[T].getAttribute("data-ln-table-col") === A.detail.field) {
            C = T;
            break;
          }
      }
      h._sortCol = S === null || C == null ? -1 : C, h._sortDir = S, h._applyFilterAndSort(), h._vStart = -1, h._vEnd = -1, h._render(), x(u, "ln-table:sorted", {
        column: C,
        direction: A.detail.direction,
        matched: h._filteredData.length,
        total: h._data.length
      });
    }, u.addEventListener("ln-sort:change", this._onSort), this._onFilterChange = function(A) {
      if (A.preventDefault(), !A.detail) return;
      const S = A.detail.key, C = A.detail.values || [];
      if (S) {
        if (C.length === 0)
          delete h._columnFilters[S];
        else {
          const T = [];
          for (let k = 0; k < C.length; k++)
            T.push(C[k].toLowerCase());
          h._columnFilters[S] = T;
        }
        h._applyFilterAndSort(), h._vStart = -1, h._vEnd = -1, h._render(), h._updateFooter(), x(u, "ln-table:filter", {
          term: h._searchTerm,
          matched: h._filteredData.length,
          total: h._data.length
        });
      }
    }, u.addEventListener("ln-filter:change", this._onFilterChange)), this;
  }
  E.prototype._parseRows = function() {
    const u = this.tbody.rows, v = this.ths;
    this._data = [], u.length > 0 && (this._rowHeight = u[0].offsetHeight || 40), this._lockColumnWidths();
    for (let h = 0; h < u.length; h++) {
      const A = u[h], S = [], C = [], T = [];
      for (let q = 0; q < A.cells.length; q++) {
        const R = A.cells[q], O = R.textContent.trim();
        S[q] = yt(R), C[q] = O.toLowerCase(), R.querySelector("[data-ln-table-row-action]") || T.push(O.toLowerCase());
      }
      let k = null;
      if (this.isDataDriven) {
        k = {};
        const q = A.getAttribute("data-ln-table-row-id");
        q != null && (k.id = q);
        for (let R = 0; R < v.length; R++) {
          const O = v[R].getAttribute("data-ln-table-col");
          if (O) {
            const F = R;
            if (F < A.cells.length) {
              const H = A.cells[F];
              k[O] = yt(H);
            }
          }
        }
      }
      const I = {};
      for (let q = 0; q < A.attributes.length; q++) {
        const R = A.attributes[q];
        if (R.name.startsWith("data-") && !R.name.startsWith("data-ln-")) {
          const O = R.name.slice(5);
          O && (I[O] = R.value.toLowerCase());
        }
      }
      this._data.push({
        values: S,
        rawTexts: C,
        attrs: I,
        html: A.outerHTML,
        searchText: T.join(" "),
        id: this.isDataDriven && k ? k.id : void 0,
        ...k
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), x(this.dom, "ln-table:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const u = this._data || [], v = this._searchTerm, h = v ? v.split(/\s+/).filter(Boolean) : [], A = this._columnFilters || {}, S = Object.keys(A), C = S.length > 0, T = {};
    if (C)
      for (let k = 0; k < S.length; k++) {
        const I = S[k];
        let q = -1;
        for (let R = 0; R < this.ths.length; R++) {
          const O = this.ths[R];
          if ((O.getAttribute("data-ln-table-filter-col") || O.getAttribute("data-ln-filter-col") || O.getAttribute("data-ln-filter-key") || O.getAttribute("data-ln-table-col")) === I) {
            q = R;
            break;
          }
        }
        T[I] = q;
      }
    if (h.length === 0 && !C ? this._filteredData = u.slice() : this._filteredData = u.filter(function(k) {
      if (h.length > 0) {
        for (let I = 0; I < h.length; I++)
          if (!k.searchText || k.searchText.indexOf(h[I]) === -1) return !1;
      }
      if (C)
        for (let I = 0; I < S.length; I++) {
          const q = S[I], R = A[q];
          if (!R || R.length === 0) continue;
          const O = T[q];
          let F = !1;
          if (O !== -1) {
            const H = k.rawTexts && k.rawTexts[O] != null ? k.rawTexts[O] : "", U = k.values && k.values[O] != null ? String(k.values[O]).toLowerCase() : "";
            (R.indexOf(H) !== -1 || R.indexOf(U) !== -1) && (F = !0);
          }
          if (!F && k.attrs && k.attrs[q] !== void 0 && R.indexOf(k.attrs[q]) !== -1 && (F = !0), !F) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const k = this._sortCol, I = this._sortDir === "desc" ? -1 : 1, q = this._filteredData.map(function(O) {
        return O.values ? O.values[k] : void 0;
      }), R = _e(q);
      this._filteredData.sort(function(O, F) {
        const H = O.values ? O.values[k] : void 0, U = F.values ? F.values[k] : void 0;
        return be(H, U, R, d) * I;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, E.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const u = this.table.querySelector(":scope > colgroup");
    if (u) {
      this._colgroup = u;
      return;
    }
    if (getComputedStyle(this.table).tableLayout === "fixed" || this.ths.length && !this.ths[0].offsetWidth) return;
    const v = this.dom ? this.dom.clientWidth : 0, h = this.ths.map(function(T) {
      return T.offsetWidth;
    }), A = h.reduce(function(T, k) {
      return T + k;
    }, 0), S = v > 0 && A > 0 && A <= v + 1, C = document.createElement("colgroup");
    this.ths.forEach(function(T, k) {
      const I = document.createElement("col");
      I.style.width = S ? (h[k] / A * 100).toFixed(3) + "%" : h[k] + "px", C.appendChild(I);
    }), this.table.insertBefore(C, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = C, this._colgroupOwned = !0;
  }, E.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const u = this._lastTotal, v = this.visibleCount;
        if (u === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || v === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const u = this._filteredData.length;
        u === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : u > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const u = this._filteredData;
    if (this.isDataDriven || u.length > 0 && !u[0].html) {
      const v = document.createDocumentFragment();
      for (let h = 0; h < u.length; h++) {
        const A = this._buildRow(u[h]);
        if (!A) break;
        v.appendChild(A);
      }
      this.tbody.replaceChildren(v), this._selectable && this._updateSelectAll();
    } else {
      const v = [];
      for (let h = 0; h < u.length; h++) v.push(u[h].html);
      this.tbody.innerHTML = v.join(""), this._selectable && this._restoreSelection();
    }
  }, E.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const u = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let h = null;
        this.isDataDriven && this._data.length > 0 && (h = this._buildRow(this._data[0])), h && this.tbody && (this.tbody.appendChild(h), this._rowHeight = h.offsetHeight || 40, h.remove());
      }
    this._scrollContainer = w(this.dom, this.table);
    const v = this._scrollContainer || window;
    this.dom && (this.dom.style.overflowAnchor = "none"), this.table && (this.table.style.overflowAnchor = "none"), this.tbody && (this.tbody.style.overflowAnchor = "none"), this._scrollContainer && (this._scrollContainer.style.overflowAnchor = "none"), this._scrollHandler = function() {
      u._rafId || (u._rafId = requestAnimationFrame(function() {
        u._rafId = null, u._windowed ? u._renderWindowed() : u._renderVirtual();
      }));
    }, this._resizeHandler = function() {
      const h = w(u.dom, u.table);
      h !== u._scrollContainer && ((u._scrollContainer || window).removeEventListener("scroll", u._scrollHandler), u._scrollContainer && (u._scrollContainer.style.overflowAnchor = ""), u._scrollContainer = h, u._scrollContainer && (u._scrollContainer.style.overflowAnchor = "none"), (u._scrollContainer || window).addEventListener("scroll", u._scrollHandler, { passive: !0 })), u._lockColumnWidths(), u._vResized = !0, u._scrollHandler();
    }, v.addEventListener("scroll", this._scrollHandler, { passive: !0 }), window.addEventListener("resize", this._resizeHandler, { passive: !0 });
  }, E.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scrollHandler && ((this._scrollContainer || window).removeEventListener("scroll", this._scrollHandler), window.removeEventListener("resize", this._resizeHandler), this._scrollHandler = null, this._resizeHandler = null), this.dom && (this.dom.style.overflowAnchor = ""), this.table && (this.table.style.overflowAnchor = ""), this.tbody && (this.tbody.style.overflowAnchor = ""), this._scrollContainer && (this._scrollContainer.style.overflowAnchor = ""), this._scrollContainer = null, this._rafId && (cancelAnimationFrame(this._rafId), this._rafId = null), this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null);
  }, E.prototype._compileRowBindings = function(u) {
    const v = {
      textNodes: [],
      attrs: [],
      cellAttrs: []
    }, h = document.createTreeWalker(u, NodeFilter.SHOW_TEXT);
    for (; h.nextNode(); ) {
      const S = h.currentNode;
      if (S.textContent.indexOf("{{") !== -1) {
        const C = S.parentElement;
        v.textNodes.push({
          node: S,
          raw: S.textContent,
          el: C,
          isLeaf: !!(C && C.children.length === 0)
        });
      }
    }
    const A = Array.from(u.querySelectorAll("*"));
    u.nodeType === 1 && A.push(u);
    for (let S = 0; S < A.length; S++) {
      const C = A[S];
      if (C.hasAttribute("data-ln-table-cell-attr")) {
        const k = C.getAttribute("data-ln-table-cell-attr").split(",");
        for (let I = 0; I < k.length; I++) {
          const q = k[I].trim().split(":");
          q.length === 2 && v.cellAttrs.push({
            el: C,
            field: q[0].trim(),
            attr: q[1].trim()
          });
        }
      }
      const T = C.attributes;
      for (let k = 0; k < T.length; k++) {
        const I = T[k];
        I.value.indexOf("{{") !== -1 && v.attrs.push({
          el: C,
          name: I.name,
          raw: I.value
        });
      }
    }
    return u._lnBindings = v, v;
  }, E.prototype._createTemplateRow = function() {
    let u = it(this.dom, this.name + "-row", "ln-table");
    if (!u) {
      const h = this.dom.querySelector("template[data-ln-table-row]");
      h && (u = document.importNode(h.content, !0));
    }
    let v = u ? u.querySelector("[data-ln-table-row]") || u.firstElementChild : null;
    return v ? (this._compileRowBindings(v), v) : ((window.lnDebug || typeof document < "u" && document.body && document.body.hasAttribute("data-ln-debug")) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`), null);
  }, E.prototype._updateRow = function(u, v) {
    if (!v) return;
    u._lnRecord = v, v.id != null && i(u, "data-ln-table-row-id", String(v.id));
    const h = u._lnBindings || this._compileRowBindings(u), A = h.textNodes;
    for (let T = 0; T < A.length; T++) {
      const k = A[T], I = k.raw.replace(
        /\{\{\s*(\w+)\s*\}\}/g,
        function(q, R) {
          return v[R] !== void 0 && v[R] !== null ? v[R] : "";
        }
      );
      k.isLeaf && k.el ? y(k.el, I) : k.node && k.node.parentNode ? y(k.node, I) : k.el && y(k.el, I);
    }
    const S = h.attrs;
    for (let T = 0; T < S.length; T++) {
      const k = S[T];
      i(
        k.el,
        k.name,
        k.raw.replace(
          /\{\{\s*(\w+)\s*\}\}/g,
          function(I, q) {
            return v[q] !== void 0 && v[q] !== null ? v[q] : "";
          }
        )
      );
    }
    const C = h.cellAttrs;
    for (let T = 0; T < C.length; T++) {
      const k = C[T], I = v[k.field];
      I != null && i(k.el, k.attr, String(I));
    }
    if (h.textNodes.length === 0 && h.attrs.length === 0 && this.ths.length > 0)
      for (let T = 0; T < this.ths.length; T++) {
        const k = this.ths[T].getAttribute("data-ln-table-col");
        k && T < u.cells.length && v[k] != null && y(u.cells[T], String(v[k]));
      }
    if (this._selectable) {
      const T = v.id != null ? String(v.id) : null, k = T != null && this.selectedIds.has(T);
      u.classList.toggle("ln-row-selected", k);
      const I = u.querySelector("[data-ln-table-row-select]");
      I && (I.checked = k);
    }
  }, E.prototype._ensureRowPool = function(u, v) {
    for (this._rowPool ? this._topTd && this._topTd.getAttribute("colspan") !== String(v) && (this._topTd.setAttribute("colspan", v), this._bottomTd.setAttribute("colspan", v)) : (this._rowPool = [], this._topSpacer = document.createElement("tr"), this._topSpacer.className = "ln-table__spacer", this._topSpacer.setAttribute("aria-hidden", "true"), this._topSpacer.style.overflowAnchor = "none", this._topTd = document.createElement("td"), this._topTd.setAttribute("colspan", v), this._topTd.style.padding = "0", this._topTd.style.border = "none", this._topTd.style.overflowAnchor = "none", this._topSpacer.appendChild(this._topTd), this._bottomSpacer = document.createElement("tr"), this._bottomSpacer.className = "ln-table__spacer", this._bottomSpacer.setAttribute("aria-hidden", "true"), this._bottomSpacer.style.overflowAnchor = "none", this._bottomTd = document.createElement("td"), this._bottomTd.setAttribute("colspan", v), this._bottomTd.style.padding = "0", this._bottomTd.style.border = "none", this._bottomTd.style.overflowAnchor = "none", this._bottomSpacer.appendChild(this._bottomTd), this.tbody.replaceChildren(this._topSpacer, this._bottomSpacer)); this._rowPool.length < u; ) {
      const h = this._createTemplateRow();
      if (!h) break;
      this._rowPool.push(h), this.tbody.insertBefore(h, this._bottomSpacer);
    }
  }, E.prototype._shiftRowPool = function(u) {
    const v = this._rowPool, h = Math.abs(u);
    if (!(h === 0 || h >= v.length))
      if (u > 0) {
        const A = v.splice(0, h);
        for (let S = 0; S < h; S++) this.tbody.insertBefore(A[S], this._bottomSpacer);
        v.push(...A);
      } else {
        const A = v.splice(v.length - h, h), S = v[0];
        for (let C = 0; C < h; C++) this.tbody.insertBefore(A[C], S);
        v.unshift(...A);
      }
  }, E.prototype._scrollMetrics = function() {
    const u = this.thead ? this.thead.offsetHeight : 0, v = this._scrollContainer, h = this.table.getBoundingClientRect();
    if (v) {
      const C = v.getBoundingClientRect(), T = h.top - C.top + v.scrollTop + u;
      return { scrollIntoData: v.scrollTop - T, viewportH: v.clientHeight };
    }
    const S = h.top + window.scrollY + u;
    return { scrollIntoData: window.scrollY - S, viewportH: window.innerHeight };
  }, E.prototype._renderVirtual = function() {
    const u = this._filteredData, v = u.length;
    if (!this._rowHeight || !v) return;
    const h = this._scrollContainer, A = this._scrollMetrics(), S = A.scrollIntoData, C = A.viewportH;
    let T = S;
    if (this._vResized) {
      this._vResized = !1;
      const j = this._vEnd - this._vStart, $ = this._rowPool && this._rowPool[j - 1], et = $ ? ($.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / j : 0;
      et && et !== this._rowHeight && (this._rowHeight = et, this._vStart = -1, this._vTop > 0 && (T = this._vTop * et));
    }
    const k = this._rowHeight;
    this._vTop = T / k;
    const I = In(T, C, k, v, 15), q = I.start, R = I.end;
    if (q === this._vStart && R === this._vEnd) return;
    const O = this._vStart, F = O >= 0;
    this._vStart = q, this._vEnd = R;
    const H = this.ths.length || 1, U = R - q;
    this._ensureRowPool(U, H), F && this._shiftRowPool(q - O), I.topPadding > 0 ? (this._topTd.style.height = I.topPadding + "px", this._topSpacer.style.display = "") : (this._topTd.style.height = "0px", this._topSpacer.style.display = "none"), I.bottomPadding > 0 ? (this._bottomTd.style.height = I.bottomPadding + "px", this._bottomSpacer.style.display = "") : (this._bottomTd.style.height = "0px", this._bottomSpacer.style.display = "none");
    for (let j = 0; j < this._rowPool.length; j++) {
      const $ = this._rowPool[j], et = q + j;
      if (j < U && et < v) {
        $.style.display && ($.style.display = "");
        const Z = u[et];
        if (F && $._lnRecord === Z) continue;
        if (Z && Z.html) {
          const G = document.createElement("tbody");
          G.innerHTML = Z.html;
          const W = G.firstElementChild;
          W && ($.innerHTML = W.innerHTML, $.className = W.className, $._lnRecord = Z, Z.id != null && $.setAttribute("data-ln-table-row-id", Z.id));
        } else
          this._updateRow($, Z);
      } else $.style.display !== "none" && ($.style.display = "none");
    }
    this._selectable && this._updateSelectAll(), T !== S && (h ? h.scrollTop += T - S : window.scrollTo(window.scrollX, window.scrollY + T - S));
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const u = this.ths.length || 1;
    let v = null, h = it(this.dom, this.name + "-loading", "ln-table") || it(this.dom, "table-loading", "ln-table");
    if (!h) {
      const A = this.dom.querySelector("template[data-ln-table-loading]");
      A && (h = document.importNode(A.content, !0));
    }
    if (h)
      if (h.tagName === "TR")
        v = h;
      else {
        const A = document.createElement("td");
        A.setAttribute("colspan", String(u)), A.appendChild(h);
        const S = document.createElement("tr");
        S.appendChild(A), v = S;
      }
    v ? (v.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(v)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const u = this.ths.length || 1;
    let v = null, h = null;
    if (this.isDataDriven) {
      const A = this._lastTotal != null ? this._lastTotal : this._data.length, C = this.visibleCount === 0 && A > 0, T = C ? this.name + "-empty-filtered" : this.name + "-empty";
      if (h = it(this.dom, T, "ln-table") || it(this.dom, C ? "table-empty-filtered" : "table-empty", "ln-table"), !h) {
        const k = this.dom.querySelector("template[data-ln-table-empty]");
        if (k) {
          const I = C ? "search" : "initial", q = k.content.querySelector('[data-ln-table-empty-when="' + I + '"]') || k.content.firstElementChild;
          q && (h = document.importNode(q, !0));
        }
      }
    } else if (h = it(this.dom, this.name + "-empty", "ln-table") || it(this.dom, "table-empty", "ln-table"), !h) {
      const A = this.dom.querySelector("template[data-ln-table-empty]");
      A && (h = document.importNode(A.content, !0));
    }
    if (h)
      if (h.tagName === "TR")
        v = h;
      else {
        const A = document.createElement("td");
        A.setAttribute("colspan", String(u)), A.appendChild(h);
        const S = document.createElement("tr");
        S.appendChild(A), v = S;
      }
    v ? (v.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(v)) : this.tbody.replaceChildren(), x(this.dom, "ln-table:empty", {
      term: this.isDataDriven ? this.currentSearch || "" : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._fillRow = function(u, v) {
    ne(u, v);
    const h = u.querySelectorAll("[data-ln-table-cell-attr]");
    for (let A = 0; A < h.length; A++) {
      const S = h[A], C = S.getAttribute("data-ln-table-cell-attr").split(",");
      for (let T = 0; T < C.length; T++) {
        const k = C[T].trim().split(":");
        if (k.length !== 2) continue;
        const I = k[0].trim(), q = k[1].trim();
        v[I] != null && S.setAttribute(q, v[I]);
      }
    }
  }, E.prototype._buildRow = function(u) {
    let v = it(this.dom, this.name + "-row", "ln-table");
    if (!v) {
      const A = this.dom.querySelector("template[data-ln-table-row]");
      A && (v = document.importNode(A.content, !0));
    }
    let h = v ? v.querySelector("[data-ln-table-row]") || v.firstElementChild : null;
    if (h)
      this._fillRow(h, u);
    else if (u && u.html) {
      const A = document.createElement("tbody");
      A.innerHTML = u.html, h = A.firstElementChild;
    } else
      return (window.lnDebug || typeof document < "u" && document.body && document.body.hasAttribute("data-ln-debug")) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`), null;
    if (h._lnRecord = u, u.id != null && h.setAttribute("data-ln-table-row-id", u.id), this._selectable && u.id != null && this.selectedIds.has(String(u.id))) {
      h.classList.add("ln-row-selected");
      const A = h.querySelector("[data-ln-table-row-select]");
      A && (A.checked = !0);
    }
    return h;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Un(this, "ln-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const u = this, v = this.dom;
    this._onCacheChange = function() {
      !u._windowed || !u._cache || (u.totalCount = u._cache.grandTotal, u.visibleCount = u._cache.logicalTotal, u._lastTotal = u._cache.grandTotal, u.isLoaded = !0, u._initialLoaded = !0, u._vStart = -1, u._vEnd = -1, u._render(), u._updateFooter(), x(v, "ln-table:rendered", {
        table: u.name,
        total: u.totalCount,
        visible: u.visibleCount
      }));
    }, this._renderBatch = Ht(this._onCacheChange), this._cache = si({
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(h, A, S) {
        x(v, "ln-table:request-data", {
          table: u.name,
          sort: h.sort,
          filters: h.filters,
          search: h.search,
          offset: A,
          limit: S,
          queryGen: u._cache.queryGen
        });
      },
      onChange: this._renderBatch
    }), this._windowed = !0, this._selectAllCheckbox && (this._selectAllCheckbox.hidden = !0);
  }, E.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const u = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: u, filtered: u });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, E.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && this._cache.destroy(), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && (this._selectAllCheckbox.hidden = !1);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const u = this._cache.peek(), v = u ? this._buildRow(u) : null;
    if (!v || !this.tbody) return 0;
    this.tbody.appendChild(v);
    const h = v.offsetHeight || 40;
    return v.remove(), h;
  }, E.prototype._buildPlaceholderRow = function(u) {
    const v = document.createElement("tr");
    v.className = "ln-table__placeholder", v.setAttribute("aria-hidden", "true"), v.style.height = this._rowHeight + "px";
    const h = document.createElement("td");
    return h.setAttribute("colspan", u), v.appendChild(h), v;
  }, E.prototype._buildSpacerRow = function(u, v) {
    const h = document.createElement("tr");
    h.className = "ln-table__spacer", h.setAttribute("aria-hidden", "true");
    const A = document.createElement("td");
    return A.setAttribute("colspan", u), A.style.height = v + "px", h.appendChild(A), h;
  }, E.prototype._renderWindowed = function() {
    const u = this._cache;
    if (this.isLoaded && u.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const T = this._measureWindowedRow();
      T && T !== this._rowHeight && (this._rowHeight = T, this._vStart = -1);
    }
    const v = u.logicalTotal;
    if (!this._rowHeight || !v) return;
    const h = this._scrollMetrics(), A = In(h.scrollIntoData, h.viewportH, this._rowHeight, v, 15);
    if (A.start === this._vStart && A.end === this._vEnd) return;
    this._vStart = A.start, this._vEnd = A.end;
    const S = this.ths.length || 1, C = document.createDocumentFragment();
    A.topPadding > 0 && C.appendChild(this._buildSpacerRow(S, A.topPadding));
    for (let T = A.start; T < A.end; T++) {
      const k = u.has(T) ? this._buildRow(u.get(T)) : this._buildPlaceholderRow(S);
      k && C.appendChild(k);
    }
    A.bottomPadding > 0 && C.appendChild(this._buildSpacerRow(S, A.bottomPadding)), this.tbody.replaceChildren(C), this._lockColumnWidths(), u.ensure(A.start, A.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const u = this.tbody.querySelectorAll("[data-ln-table-row]"), v = [];
    for (let A = 0; A < u.length; A++) {
      const S = u[A].getAttribute("data-ln-table-row-id");
      S != null && v.push(S);
    }
    const h = mo(v, this.selectedIds);
    this._selectAllCheckbox.checked = h.isAllSelected, this._selectAllCheckbox.indeterminate = h.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const u = this.tbody.querySelectorAll("[data-ln-table-row]");
    for (let v = 0; v < u.length; v++) {
      const h = u[v].getAttribute("data-ln-table-row-id"), A = h != null && this.selectedIds.has(h);
      u[v].classList.toggle("ln-row-selected", A);
      const S = u[v].querySelector("[data-ln-table-row-select]");
      S && (S.checked = A);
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
    const u = this;
    if (this._onSelectionChange = function(v) {
      const h = v.target.closest("[data-ln-table-row-select]");
      if (!h) return;
      const A = h.closest("[data-ln-table-row]");
      if (!A) return;
      const S = A.getAttribute("data-ln-table-row-id");
      S != null && (u.selectedIds = qn(u.selectedIds, S, h.checked), A.classList.toggle("ln-row-selected", h.checked), u.selectedCount = u.selectedIds.size, u._updateSelectAll(), u._updateFooter(), x(u.dom, "ln-table:select", {
        table: u.name,
        selectedIds: u.selectedIds,
        count: u.selectedCount
      }));
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector('[data-ln-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ln-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const v = document.createElement("input");
      v.type = "checkbox";
      const h = u.dom.querySelector('[data-ln-table-dict="select-all"]'), A = u.dom.getAttribute("data-ln-table-select-all-label") || (h ? h.textContent.trim() : null) || "Select all";
      v.setAttribute("aria-label", A), this._selectAllCheckbox.appendChild(v), this._selectAllCheckbox = v;
    }
    if (this._selectAllCheckbox && (this._onSelectAll = function() {
      const v = u._selectAllCheckbox.checked, h = u.tbody ? u.tbody.querySelectorAll("[data-ln-table-row]") : [], A = [];
      for (let S = 0; S < h.length; S++) {
        const C = h[S].getAttribute("data-ln-table-row-id"), T = h[S].querySelector("[data-ln-table-row-select]");
        C != null && (A.push(C), h[S].classList.toggle("ln-row-selected", v), T && (T.checked = v));
      }
      u.selectedIds = Rn(u.selectedIds, A, v), u.selectedCount = u.selectedIds.size, x(u.dom, "ln-table:select-all", {
        table: u.name,
        selected: v
      }), x(u.dom, "ln-table:select", {
        table: u.name,
        selectedIds: u.selectedIds,
        count: u.selectedCount
      }), u._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll)), this.tbody) {
      const v = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let h = 0; h < v.length; h++) {
        const A = v[h].querySelector("[data-ln-table-row-select]"), S = v[h].getAttribute("data-ln-table-row-id");
        A && A.checked && S != null && (u.selectedIds = qn(u.selectedIds, S, !0), v[h].classList.add("ln-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (!this._selectableActive) return;
    this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll);
    const u = this.dom.querySelector("[data-ln-table-col-select]");
    if (u) {
      const v = u.querySelector('input[type="checkbox"]');
      v && v.remove();
    }
    if (this._selectAllCheckbox = null, this.selectedIds = Rn(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
      const v = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let h = 0; h < v.length; h++) {
        v[h].classList.remove("ln-row-selected");
        const A = v[h].querySelector("[data-ln-table-row-select]");
        A && (A.checked = !1);
      }
    }
    this._updateFooter();
  }, E.prototype._updateFooter = function() {
    let u = 0, v = 0;
    this.isDataDriven ? (u = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount) : (u = this._data.length, v = this._filteredData.length);
    const h = v < u;
    if (this._totalSpan && r(this._totalSpan, u), this._filteredSpan && r(this._filteredSpan, h ? v : null), this._filteredWrap && this._filteredWrap.classList.toggle("hidden", !h), this._selectedSpan) {
      const A = this.selectedIds ? this.selectedIds.size : 0;
      r(this._selectedSpan, A > 0 ? A : null), this._selectedWrap && this._selectedWrap.classList.toggle("hidden", A === 0);
    }
  }, E.prototype.destroy = function() {
    this.dom[e] && (this._disableVirtualScroll(), this.dom.removeEventListener("ln-table:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this.isDataDriven ? (this.dom.removeEventListener("ln-table:set-data", this._onSetData), this.dom.removeEventListener("ln-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ln-sort:change", this._onSort), this.dom.removeEventListener("ln-filter:change", this._onFilterChange)), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null, this._data = [], this._filteredData = [], delete this.dom[e]);
  }, B(t, e, E, "ln-table", {
    attributes: b
  });
})();
(function() {
  const t = "data-ln-table-coordinator", e = "lnTableCoordinator";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(_) {
    if (_.key !== "/" || _.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const b = document.querySelector("[" + t + "] [data-ln-search-for]") || document.querySelector("[data-ln-search-for]");
    if (!b) return;
    const g = b.tagName === "INPUT" || b.tagName === "TEXTAREA" ? b : b.querySelector('input[type="search"], input[type="text"], input');
    g && (_.preventDefault(), g.focus());
  });
  function l(_) {
    return !(_.hasAttribute("data-ln-search-hide") || _.hasAttribute("data-ln-filter-hide") || _.hidden || _.classList && _.classList.contains("hidden") || _.style && _.style.display === "none");
  }
  function p(_) {
    if (_._emptyEl) return _._emptyEl;
    const b = _.dom.querySelector("template[data-ln-table-empty]");
    if (!b) return null;
    const g = b.content.firstElementChild;
    if (!g) return null;
    const d = document.importNode(g, !0);
    d.setAttribute("data-ln-table-empty", ""), d.classList.add("hidden"), d.hidden = !0;
    const r = _.dom.querySelector("table");
    return r ? ((r.closest(".table-container") || r).insertAdjacentElement("afterend", d), _._emptyEl = d, d) : null;
  }
  function f(_) {
    const b = _.dom.querySelector("table");
    if (!b || b.hasAttribute("data-ln-table") || b.parentElement && b.parentElement.hasAttribute("data-ln-table") || !_.dom.querySelector("template[data-ln-table-empty]")) return;
    const d = p(_);
    if (!d) return;
    const r = b.querySelectorAll("tbody tr");
    let i = !1;
    for (let w = 0; w < r.length; w++) {
      const E = r[w];
      if (!E.hasAttribute("data-ln-table-empty") && l(E)) {
        i = !0;
        break;
      }
    }
    r.length > 0 && !i ? (d.classList.remove("hidden"), d.hidden = !1) : (d.classList.add("hidden"), d.hidden = !0);
  }
  function a(_) {
    const b = _.dom.querySelector("table");
    if (!b || b.hasAttribute("data-ln-table") || b.parentElement && b.parentElement.hasAttribute("data-ln-table") || !_.dom.querySelector("template[data-ln-table-empty]")) return;
    const d = b.querySelector("tbody") || b, r = new MutationObserver(function() {
      f(_);
    });
    r.observe(d, {
      attributes: !0,
      attributeFilter: ["data-ln-search-hide", "data-ln-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), _._emptyObserver = r, f(_);
  }
  function c(_) {
    return this.dom = _, this._emptyEl = null, this._emptyObserver = null, m(this), a(this), this;
  }
  function s(_, b) {
    const g = b ? '[data-ln-search-for="' + b + '"]' : "[data-ln-search-for]", d = _.querySelector(g) || document.querySelector(g);
    return d ? d.tagName === "INPUT" || d.tagName === "TEXTAREA" ? d : d.querySelector("input, textarea") : null;
  }
  function o(_, b) {
    if (b) {
      const d = _.querySelectorAll('[data-ln-filter="' + b + '"]');
      if (d.length > 0) return d;
      const r = document.querySelectorAll('[data-ln-filter="' + b + '"]');
      if (r.length > 0) return r;
    }
    const g = _.querySelectorAll("[data-ln-filter]");
    return g.length > 0 ? g : document.querySelectorAll("[data-ln-filter]");
  }
  function m(_) {
    const b = _.dom;
    function g(d) {
      const r = d.target;
      if (r && r.hasAttribute && (r.hasAttribute("data-ln-table") || r.tagName === "TABLE")) return r;
      const i = d.detail && d.detail.targetId || r && r.id;
      if (!i) return null;
      const y = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(i) : i.replace(/(["\\])/g, "\\$1");
      return b.querySelector('[data-ln-table-source="' + y + '"]') || b.querySelector('[data-ln-table="' + y + '"]') || (b.id === i ? b : null) || document.getElementById(i);
    }
    _._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ln-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ln-table never sets this class itself.
      filter: function(d) {
        if (!d.detail) return;
        const r = g(d);
        if (!r) return;
        const i = d.detail.key, y = d.detail.values || [], w = r.querySelectorAll("th");
        for (let E = 0; E < w.length; E++)
          if ((w[E].getAttribute("data-ln-table-filter-col") || w[E].getAttribute("data-ln-filter-col") || w[E].getAttribute("data-ln-filter-key") || w[E].getAttribute("data-ln-field")) === i) {
            const v = w[E].querySelector("[data-ln-table-col-filter]");
            v && v.classList.toggle("ln-filter-active", y.length > 0);
            break;
          }
        f(_);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(d) {
        const r = d.target.closest("[data-ln-table-clear], [data-ln-table-clear-all]");
        if (!r) return;
        const i = r.closest("[data-ln-table], table") || b.querySelector("[data-ln-table], table");
        if (!i) return;
        const y = i.lnTable && i.lnTable.name || i.id, w = i.querySelectorAll("th");
        for (let A = 0; A < w.length; A++) {
          const S = w[A].querySelector("[data-ln-table-col-filter]");
          S && S.classList.remove("ln-filter-active");
        }
        const E = i.getAttribute("data-ln-table-source") || i.id, u = E ? document.getElementById(E) || b.querySelector('[data-ln-data-coordinator="' + E + '"]') : null;
        if (u && u.hasAttribute("data-ln-search"))
          u.setAttribute("data-ln-search", "");
        else {
          const A = s(b, E);
          A && A.value !== "" && (A.value = "", A.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const v = u && u.hasAttribute("data-ln-data-coordinator") ? u : u && u.closest ? u.closest("[data-ln-data-coordinator]") : null;
        v && v.getAttribute("data-ln-data-coordinator-search") && v.setAttribute("data-ln-data-coordinator-search", "");
        const h = o(b, E);
        for (let A = 0; A < h.length; A++) {
          const S = h[A].querySelector("[data-ln-filter-reset]");
          if (!S) continue;
          const C = h[A].querySelectorAll("input:not([data-ln-filter-reset]):checked").length > 0;
          (!S.checked || C) && (S.checked = !0, S.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        i.lnTable && !i.hasAttribute("data-ln-table-source") && x(i, "ln-table:request-clear-filters", { table: y }), f(_);
      }
    }, b.addEventListener("ln-filter:change", _._handlers.filter), b.addEventListener("click", _._handlers.clear);
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ln-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, B(t, e, c, "ln-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-list", e = "lnList", n = "data-ln-list-empty";
  if (window[e] !== void 0) return;
  function s(u) {
    const v = u[e];
    if (!v || !v.isDataDriven) return;
    const h = u.hasAttribute("data-ln-list-window");
    h && !v._windowed ? (v._enterWindowedMode(), v._kickWindowInitial()) : !h && v._windowed ? v._exitWindowedMode() : h && v._windowed && v._cache.configure({ windowSize: v._windowSize });
  }
  function o(u) {
    const v = u[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ pageSize: v._windowPage });
  }
  function m(u) {
    const v = u[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ threshold: v._windowThreshold });
  }
  function _(u) {
    const v = u[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || !(v._declaredTotal >= 0) || v._cache.setGrandTotal(v._declaredTotal);
  }
  const b = {
    "data-ln-list": { prop: "name", type: "string", read: V, fallback: "", description: "List instance name or identifier" },
    "data-ln-list-source": { prop: "source", type: "string", read: V, fallback: "", description: "Source store or coordinator addressing" },
    "data-ln-list-selectable": { prop: "_selectable", type: "boolean", read: Et, description: "Enables item selection controls" },
    "data-ln-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ln-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: o, description: "Virtual scrolling slice page size" },
    "data-ln-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: m, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ln-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: _, description: "Total item count override for virtual scrollbar calculation" },
    "data-ln-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ln-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, g = Y(b);
  function d(u, v) {
    if (u == null || isNaN(u)) return "";
    try {
      return new Intl.NumberFormat(tt(v)).format(u);
    } catch {
      return String(u);
    }
  }
  function r(u) {
    let v = u;
    for (; v && v !== document.body && v !== document.documentElement; ) {
      const A = getComputedStyle(v).overflowY;
      if (A === "auto" || A === "scroll") return v;
      v = v.parentElement;
    }
    return null;
  }
  function i(u) {
    const v = u._scrollContainer || r(u.dom);
    return {
      container: v,
      top: v ? v.scrollTop : window.scrollY
    };
  }
  function y(u) {
    u.container ? u.container.scrollTop = u.top : window.scrollTo(window.scrollX, u.top);
  }
  function w(u) {
    if (!u) return 0;
    const v = getComputedStyle(u), h = parseFloat(v.marginTop) || 0, A = parseFloat(v.marginBottom) || 0;
    return u.offsetHeight + h + A;
  }
  function E(u) {
    this.dom = u, X(this, u, g), this.tbody = u.querySelector("[data-ln-list-body]") || u, this.isDataDriven = u.hasAttribute("data-ln-list-source"), this._totalSpan = u.querySelector("[data-ln-list-total]"), this._filteredSpan = u.querySelector("[data-ln-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== u ? this._filteredSpan.parentElement : null), this._selectedSpan = u.querySelector("[data-ln-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== u ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._rafId = null, this._scrollHandler = null, this._resizeHandler = null, this._scrollContainer = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const v = this;
    return this._onSetSearch = function(h) {
      const A = (h.detail && h.detail.query != null ? h.detail.query : h.detail && h.detail.term != null ? h.detail.term : "").trim();
      if (v.isDataDriven)
        v.currentSearch = A, x(u, "ln-list:search", {
          list: v.name,
          query: v.currentSearch
        }), v._requestData();
      else {
        const S = A.toLowerCase();
        if (S === v._searchTerm) return;
        v._searchTerm = S, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), x(u, "ln-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, u.addEventListener("ln-list:set-search", this._onSetSearch), this._onSearchChange = function(h) {
      h.preventDefault(), v._onSetSearch(h);
    }, u.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      v.isDataDriven ? (v.currentFilters = {}, v.currentSearch = "", x(u, "ln-list:clear-filters", { list: v.name }), v._requestData()) : (v._searchTerm = "", v._filters = {}, v._sortField = null, v._sortDir = null, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), x(u, "ln-list:filter", {
        term: "",
        matched: v._filteredData.length,
        total: v._data.length
      }));
    }, u.addEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven ? (this.isLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, u.hasAttribute("data-ln-list-window") && this._enterWindowedMode(), this._onSetData = function(h) {
      const A = h.detail || {}, S = A.data || [], C = A.total != null ? A.total : S.length;
      if (!(v._hasInitialSeed && !v.isLoaded && S.length === 0 && C === 0)) {
        if (v._windowed) {
          v._cache.ingest(A) && u.classList.remove("ln-list--loading");
          return;
        }
        v._data = S, v._lastTotal = C, v._lastFiltered = A.filtered != null ? A.filtered : v._data.length, v.totalCount = v._lastTotal, v.visibleCount = v._lastFiltered, v.isLoaded = !0, v._hasInitialSeed = !1, u.classList.remove("ln-list--loading"), v._vStart = -1, v._vEnd = -1, v._applyFilterAndSort(), v._render(), v._updateFooter(), x(u, "ln-list:rendered", {
          list: v.name,
          total: v.totalCount,
          visible: v.visibleCount
        });
      }
    }, u.addEventListener("ln-list:set-data", this._onSetData), this._onSetLoading = function(h) {
      const A = h.detail && h.detail.loading;
      u.classList.toggle("ln-list--loading", !!A), A && (v.isLoaded = !1);
    }, u.addEventListener("ln-list:set-loading", this._onSetLoading), this._onPageFailed = function(h) {
      !v._windowed || !v._cache || v._cache.release(h.detail && h.detail.offset);
    }, u.addEventListener("ln-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !v._windowed || !v._cache || v._cache.revalidate();
    }, u.addEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !v._windowed || !v._cache || v._requestData();
    }, u.addEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(h) {
      !h.detail || h.detail.field == null || (h.preventDefault(), v.currentSort = h.detail.direction === "none" ? null : { field: h.detail.field, direction: h.detail.direction }, v._requestData());
    }, u.addEventListener("ln-sort:change", this._onSort), this._onItemClick = function(h) {
      if (h.target.closest("[data-ln-item-select]") || h.target.closest("[data-ln-item-action]") || h.target.closest("a") || h.target.closest("button") || h.ctrlKey || h.metaKey || h.button === 1) return;
      const A = h.target.closest("[data-ln-item]");
      if (!A) return;
      const S = A.getAttribute("data-ln-item-id"), C = A._lnRecord || {};
      x(u, "ln-list:item-click", {
        list: v.name,
        id: S,
        record: C
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(h) {
      const A = h.target.closest("[data-ln-item-action]");
      if (!A) return;
      const S = A.closest("[data-ln-item]");
      if (!S) return;
      const C = A.getAttribute("data-ln-item-action"), T = S.getAttribute("data-ln-item-id"), k = S._lnRecord || {};
      x(u, "ln-list:item-action", {
        list: v.name,
        id: T,
        action: C,
        record: k
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), this.tbody && this.tbody.children.length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : x(u, "ln-list:request-data", {
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, this.tbody && this.tbody.children.length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      v.tbody.children.length > 0 && (v._emptyObserver.disconnect(), v._emptyObserver = null, v._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(h) {
      if (h.preventDefault(), !h.detail) return;
      const A = h.detail.key, S = h.detail.values || [];
      if (A) {
        if (S.length === 0)
          delete v._filters[A];
        else {
          const C = [];
          for (let T = 0; T < S.length; T++)
            C.push(S[T].toLowerCase());
          v._filters[A] = C;
        }
        v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), x(u, "ln-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, u.addEventListener("ln-filter:change", this._onFilterChange), this._onSort = function(h) {
      if (!h.detail || h.detail.field == null) return;
      h.preventDefault();
      const A = h.detail.direction === "none" ? null : h.detail.direction;
      v._sortField = A === null ? null : h.detail.field, v._sortDir = A, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), x(u, "ln-list:sorted", {
        field: v._sortField,
        direction: h.detail && h.detail.direction,
        matched: v._filteredData.length,
        total: v._data.length
      });
    }, u.addEventListener("ln-sort:change", this._onSort)), this;
  }
  E.prototype._parseChildren = function() {
    const u = Array.from(this.tbody.children).filter((v) => !v.classList.contains("ln-list__spacer"));
    this._data = [], u.length > 0 && (this._itemHeight = w(u[0]) || 50);
    for (let v = 0; v < u.length; v++) {
      const h = u[v], A = h.getAttribute("data-ln-item-id") || h.getAttribute("id"), S = h.textContent.trim().toLowerCase();
      let C = null;
      if (this.isDataDriven) {
        C = {}, A != null && (C.id = A);
        const I = h.querySelectorAll("[data-ln-list-field]");
        for (let q = 0; q < I.length; q++) {
          const R = I[q], O = R.getAttribute("data-ln-list-field");
          O && (C[O] = yt(R));
        }
      }
      const T = {}, k = h.querySelectorAll("[data-ln-list-field], [data-ln-field]");
      for (let I = 0; I < k.length; I++) {
        const q = k[I], R = q.getAttribute("data-ln-list-field") || q.getAttribute("data-ln-field");
        R && (T[R] = yt(q));
      }
      for (let I = 0; I < h.attributes.length; I++) {
        const q = h.attributes[I];
        if (q.name.startsWith("data-") && !q.name.startsWith("data-ln-")) {
          const R = q.name.slice(5);
          R && (T[R] = q.value);
        }
      }
      this._data.push({
        html: h.outerHTML,
        id: A,
        searchText: S,
        fields: T,
        ...C || {}
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), x(this.dom, "ln-list:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const u = this._searchTerm, v = u ? u.split(/\s+/).filter(Boolean) : [], h = this._filters || {}, A = Object.keys(h).length > 0;
      if (v.length === 0 && !A ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(S) {
        if (v.length > 0 && !v.every(function(T) {
          return S.searchText && S.searchText.indexOf(T) !== -1;
        }))
          return !1;
        if (A)
          for (const C in h) {
            const T = h[C];
            if (T && T.length > 0) {
              const k = S.fields && S.fields[C] !== void 0 ? S.fields[C] : S[C] !== void 0 ? S[C] : null, I = k != null ? String(k).toLowerCase() : "";
              if (T.indexOf(I) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const S = this._sortField, C = this._sortDir === "desc" ? -1 : 1, T = typeof Intl < "u" ? new Intl.Collator(tt(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(q) {
          return q.fields && q.fields[S] !== void 0 ? q.fields[S] : q[S];
        }), I = _e(k);
        this._filteredData.sort(function(q, R) {
          const O = q.fields && q.fields[S] !== void 0 ? q.fields[S] : q[S], F = R.fields && R.fields[S] !== void 0 ? R.fields[S] : R[S];
          return be(O, F, I, T) * C;
        });
      }
    }
  }, E.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const u = this._lastTotal, v = this.visibleCount;
        if (u === 0 || this._filteredData.length === 0 || v === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const u = this._filteredData.length;
        u === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : u > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, E.prototype._renderAll = function() {
    if (this.isDataDriven) {
      const u = this._filteredData, v = document.createDocumentFragment();
      for (let A = 0; A < u.length; A++) {
        const S = this._buildItem(u[A]);
        S && v.appendChild(S);
      }
      const h = i(this);
      this.tbody.replaceChildren(v), y(h), this._selectable && this._updateSelectAll();
    } else {
      const u = [], v = this._filteredData;
      for (let A = 0; A < v.length; A++) u.push(v[A].html);
      const h = i(this);
      this.tbody.innerHTML = u.join(""), y(h), this._selectable && this._restoreSelection();
    }
  }, E.prototype._readGridLayout = function() {
    const u = getComputedStyle(this.tbody), v = u.gridTemplateColumns;
    let h = 1;
    if (v && v !== "none") {
      const S = v.trim().split(/\s+/).filter(Boolean);
      S.length > 0 && (h = S.length);
    }
    const A = parseFloat(u.rowGap);
    return { columns: h, rowGap: isNaN(A) ? 0 : A };
  }, E.prototype._measureItemHeight = function() {
    if (this._windowed) {
      const u = this._cache.peek(), v = u ? this._buildItem(u) : this._buildPlaceholderItem();
      v && (this.tbody.textContent = "", this.tbody.appendChild(v), this._itemHeight = w(v) || 50, this.tbody.textContent = "");
    } else if (this.isDataDriven) {
      if (this._data.length > 0) {
        const u = this._buildItem(this._data[0]);
        u && (this.tbody.textContent = "", this.tbody.appendChild(u), this._itemHeight = w(u) || 50, this.tbody.textContent = "");
      }
    } else {
      const u = this.tbody.children;
      u.length > 0 && (this._itemHeight = w(u[0]) || 50);
    }
  }, E.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const u = this;
    this._itemHeight || this._measureItemHeight(), this._scrollContainer = r(this.dom);
    const v = this._scrollContainer || window;
    this._scrollHandler = function() {
      u._rafId || (u._rafId = requestAnimationFrame(function() {
        u._rafId = null, u._windowed ? u._renderWindowed() : u._renderVirtual();
      }));
    }, this._resizeRafId = null, this._resizeHandler = function() {
      u._resizeRafId || (u._resizeRafId = requestAnimationFrame(function() {
        u._resizeRafId = null, u._itemHeight = 0, u._measureItemHeight(), u._vStart = -1, u._vEnd = -1, u._windowed ? u._renderWindowed() : u._renderVirtual();
      }));
    }, v.addEventListener("scroll", this._scrollHandler, { passive: !0 }), window.addEventListener("resize", this._resizeHandler, { passive: !0 });
  }, E.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scrollHandler && ((this._scrollContainer || window).removeEventListener("scroll", this._scrollHandler), this._scrollHandler = null), this._resizeHandler && (window.removeEventListener("resize", this._resizeHandler), this._resizeHandler = null), this._resizeRafId && (cancelAnimationFrame(this._resizeRafId), this._resizeRafId = null), this._scrollContainer = null, this._rafId && (cancelAnimationFrame(this._rafId), this._rafId = null), this._vStart = -1, this._vEnd = -1);
  }, E.prototype._renderVirtual = function() {
    const u = this._filteredData, v = u.length, h = this._itemHeight;
    if (!h || !v) return;
    const A = this._scrollContainer;
    let S, C;
    if (A) {
      const Z = this.tbody.getBoundingClientRect(), G = A.getBoundingClientRect(), W = A === this.tbody ? 0 : Z.top - G.top + A.scrollTop;
      S = A.scrollTop - W, C = A.clientHeight;
    } else {
      const G = this.tbody.getBoundingClientRect().top + window.scrollY;
      S = window.scrollY - G, C = window.innerHeight;
    }
    const T = this._readGridLayout(), k = T.columns, I = T.rowGap, q = h + I, R = Math.ceil(v / k);
    let O = Math.max(0, Math.floor(S / q) - 15);
    O = Math.min(O, R);
    const F = Math.ceil(C / q) + 30, H = Math.min(O + F, R), U = Math.min(O * k, v), j = Math.min(H * k, v);
    if (U === this._vStart && j === this._vEnd) return;
    this._vStart = U, this._vEnd = j;
    const $ = O * q, et = (R - H) * q;
    if (this.isDataDriven) {
      const Z = document.createDocumentFragment();
      if ($ > 0) {
        const W = document.createElement(this.isUl ? "li" : "div");
        W.className = "ln-list__spacer", W.setAttribute("aria-hidden", "true"), W.style.height = $ + "px", Z.appendChild(W);
      }
      for (let W = U; W < j; W++) {
        const St = this._buildItem(u[W]);
        St && Z.appendChild(St);
      }
      if (et > 0) {
        const W = document.createElement(this.isUl ? "li" : "div");
        W.className = "ln-list__spacer", W.setAttribute("aria-hidden", "true"), W.style.height = et + "px", Z.appendChild(W);
      }
      const G = i(this);
      this.tbody.replaceChildren(Z), y(G), this._selectable && this._updateSelectAll();
    } else {
      let Z = "";
      $ > 0 && (Z += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${$}px"></${this.isUl ? "li" : "div"}>`);
      for (let W = U; W < j; W++)
        Z += u[W].html;
      et > 0 && (Z += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${et}px"></${this.isUl ? "li" : "div"}>`);
      const G = i(this);
      this.tbody.innerHTML = Z, y(G), this._selectable && this._restoreSelection();
    }
  }, E.prototype._buildPlaceholderItem = function() {
    const u = document.createElement(this.isUl ? "li" : "div");
    return u.className = "ln-list__placeholder", u.setAttribute("aria-hidden", "true"), u.style.height = this._itemHeight + "px", u;
  }, E.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    this._virtual || this._enableVirtualScroll();
    const u = this._itemHeight;
    if (!u) return;
    const v = this._scrollContainer;
    let h, A;
    if (v) {
      const G = this.tbody.getBoundingClientRect(), W = v.getBoundingClientRect(), St = v === this.tbody ? 0 : G.top - W.top + v.scrollTop;
      h = v.scrollTop - St, A = v.clientHeight;
    } else {
      const W = this.tbody.getBoundingClientRect().top + window.scrollY;
      h = window.scrollY - W, A = window.innerHeight;
    }
    const S = this._readGridLayout(), C = S.columns, T = S.rowGap, k = u + T, I = this._cache.logicalTotal, q = Math.ceil(I / C);
    let R = Math.max(0, Math.floor(h / k) - 15);
    R = Math.min(R, q);
    const O = Math.ceil(A / k) + 30, F = Math.min(R + O, q), H = Math.min(R * C, I), U = Math.min(F * C, I), j = R * k, $ = (q - F) * k, et = document.createDocumentFragment();
    if (j > 0) {
      const G = document.createElement(this.isUl ? "li" : "div");
      G.className = "ln-list__spacer", G.setAttribute("aria-hidden", "true"), G.style.height = j + "px", et.appendChild(G);
    }
    for (let G = H; G < U; G++)
      if (this._cache.has(G)) {
        const W = this._buildItem(this._cache.get(G));
        W && et.appendChild(W);
      } else
        et.appendChild(this._buildPlaceholderItem());
    if ($ > 0) {
      const G = document.createElement(this.isUl ? "li" : "div");
      G.className = "ln-list__spacer", G.setAttribute("aria-hidden", "true"), G.style.height = $ + "px", et.appendChild(G);
    }
    const Z = i(this);
    this.tbody.replaceChildren(et), y(Z), this._vStart = H, this._vEnd = U, this._cache.ensure(H, U);
  }, E.prototype._showEmptyState = function() {
    let u = null;
    if (this.isDataDriven) {
      const v = this._lastTotal != null ? this._lastTotal : this._data.length, A = this.visibleCount === 0 && v > 0, S = A ? this.name + "-empty-filtered" : this.name + "-empty";
      if (u = it(this.dom, S, "ln-list"), !u) {
        const C = this.dom.querySelector("template[data-ln-empty], template[data-ln-list-empty]");
        if (C) {
          const T = A ? "search" : "initial", k = C.content.querySelector(`[data-ln-empty-when="${T}"]`) || C.content.firstElementChild;
          k && (u = document.importNode(k, !0));
        }
      }
    } else {
      const v = this.dom.querySelector(`template[${n}]`);
      if (v) {
        const h = v.content.firstElementChild;
        h && (u = document.importNode(h, !0));
      }
    }
    if (u)
      if (u.tagName === "LI" || u.tagName === "TR")
        this.tbody.replaceChildren(u);
      else {
        const v = document.createElement(this.isUl ? "li" : "div");
        v.appendChild(u), this.tbody.replaceChildren(v);
      }
    else
      this.tbody.replaceChildren();
    x(this.dom, "ln-list:empty", {
      term: this.isDataDriven ? this.currentSearch || "" : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._buildItem = function(u) {
    let v = it(this.dom, this.name + "-row", "ln-list");
    if (!v) {
      const A = this.dom.querySelector("template[data-ln-item]");
      A && (v = document.importNode(A.content, !0));
    }
    let h = v ? v.querySelector("[data-ln-item]") || v.firstElementChild : null;
    if (h)
      ne(h, u), dt(h, u);
    else if (u && u.html) {
      const A = document.createElement(this.isUl ? "ul" : "div");
      A.innerHTML = u.html, h = A.firstElementChild;
    } else if (h = document.createElement(this.isUl ? "li" : "div"), h.setAttribute("data-ln-item", ""), u && typeof u == "object") {
      for (const A in u)
        if (A !== "html" && u[A] != null) {
          const S = document.createElement("span");
          S.setAttribute("data-ln-field", A), S.textContent = String(u[A]), h.appendChild(S);
        }
    }
    if (h._lnRecord = u, u && u.id != null && (h.setAttribute("data-ln-item-id", u.id), this._selectable && this.selectedIds.has(String(u.id)))) {
      h.classList.add("ln-item-selected");
      const A = h.querySelector("[data-ln-item-select]");
      A && (A.checked = !0);
    }
    return h;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const u = this.tbody.querySelectorAll("[data-ln-item]");
    for (let v = 0; v < u.length; v++) {
      const h = u[v].getAttribute("data-ln-item-id"), A = h != null && this.selectedIds.has(String(h));
      u[v].classList.toggle("ln-item-selected", A);
      const S = u[v].querySelector("[data-ln-item-select]");
      S && (S.checked = A);
    }
    this._updateSelectAll();
  }, E.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const u = this;
    this._onSelectionChange = function(v) {
      const h = v.target.closest("[data-ln-item-select]");
      if (!h) return;
      const A = h.closest("[data-ln-item]");
      if (!A) return;
      const S = A.getAttribute("data-ln-item-id");
      S != null && (h.checked ? (u.selectedIds.add(String(S)), A.classList.add("ln-item-selected")) : (u.selectedIds.delete(String(S)), A.classList.remove("ln-item-selected")), u._updateSelectAll(), u._updateFooter(), x(u.dom, "ln-list:select", {
        list: u.name,
        selectedIds: u.selectedIds,
        count: u.selectedIds.size
      }));
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ln-list-select-all]"), this._selectAllCheckbox && (this._onSelectAll = function() {
      const v = u._selectAllCheckbox.checked, h = u.tbody.querySelectorAll("[data-ln-item]");
      for (let A = 0; A < h.length; A++) {
        const S = h[A], C = S.getAttribute("data-ln-item-id"), T = S.querySelector("[data-ln-item-select]");
        C != null && (v ? (u.selectedIds.add(String(C)), S.classList.add("ln-item-selected")) : (u.selectedIds.delete(String(C)), S.classList.remove("ln-item-selected")), T && (T.checked = v));
      }
      x(u.dom, "ln-list:select-all", { list: u.name, selected: v }), x(u.dom, "ln-list:select", {
        list: u.name,
        selectedIds: u.selectedIds,
        count: u.selectedIds.size
      }), u._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll));
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const u = this.tbody.querySelectorAll("[data-ln-item]");
    let v = u.length > 0;
    for (let h = 0; h < u.length; h++) {
      const A = u[h].getAttribute("data-ln-item-id");
      if (A != null && !this.selectedIds.has(String(A))) {
        v = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = v;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-list--loading"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Un(this, "ln-list:request-data", "list");
  }, E.prototype._enterWindowedMode = function() {
    const u = this, v = this.dom, h = parseInt(v.getAttribute("data-ln-list-window"), 10), A = parseInt(v.getAttribute("data-ln-list-window-page"), 10), S = parseInt(v.getAttribute("data-ln-list-window-threshold"), 10);
    this._onCacheChange = function() {
      !u._windowed || !u._cache || (u.totalCount = u._cache.grandTotal, u.visibleCount = u._cache.logicalTotal, u._lastTotal = u._cache.grandTotal, u.isLoaded = !0, u._vStart = -1, u._vEnd = -1, u._render(), u._updateFooter(), x(v, "ln-list:rendered", {
        list: u.name,
        total: u.totalCount,
        visible: u.visibleCount
      }));
    }, this._renderBatch = Ht(this._onCacheChange), this._cache = si({
      windowSize: h > 0 ? h : 1e3,
      pageSize: A > 0 ? A : 200,
      threshold: S >= 0 ? S : 25,
      fetchDebounce: 120,
      requestPage: function(C, T, k) {
        x(v, "ln-list:request-data", {
          list: u.name,
          sort: C.sort,
          filters: C.filters,
          search: C.search,
          offset: T,
          limit: k,
          queryGen: u._cache.queryGen
        });
      },
      onChange: this._renderBatch
    }), this._windowed = !0, this._selectable && this._selectAllCheckbox && this._selectAllCheckbox.classList.add("hidden");
  }, E.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const u = parseInt(this.dom.getAttribute("data-ln-list-count"), 10), v = u > 0 ? u : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: v,
        filtered: v
      });
    } else
      this.dom.classList.add("ln-list--loading"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, E.prototype._exitWindowedMode = function() {
    this._disableVirtualScroll(), this._cache && this._cache.destroy(), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && this._selectAllCheckbox.classList.remove("hidden"), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ln-list--loading"), this._requestData();
  }, E.prototype._updateFooter = function() {
    let u = 0, v = 0;
    this.isDataDriven ? (u = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount) : (u = this._data.length, v = this._filteredData.length);
    const h = v < u;
    if (this._totalSpan && (this._totalSpan.textContent = d(u, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = h ? d(v, this.dom) : ""), this._filteredWrap && this._filteredWrap.classList.toggle("hidden", !h), this._selectedSpan) {
      const A = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = A > 0 ? d(A, this.dom) : "", this._selectedWrap && this._selectedWrap.classList.toggle("hidden", A === 0);
    }
  }, E.prototype.destroy = function() {
    this.dom[e] && (this._disableVirtualScroll(), this.dom.removeEventListener("ln-list:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this.isDataDriven ? (this._cache && this._cache.destroy(), this.dom.removeEventListener("ln-list:set-data", this._onSetData), this.dom.removeEventListener("ln-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ln-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ln-sort:change", this._onSort)), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._data = [], this._filteredData = [], delete this.dom[e]);
  }, B(t, e, E, "ln-list", {
    attributes: b
  });
})();
(function() {
  const t = "data-ln-circular-progress", e = "lnCircularProgress";
  if (window[e] !== void 0) return;
  function n(b) {
    const g = b[e];
    g && _.call(g);
  }
  const l = {
    "data-ln-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ln-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ln-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, p = "http://www.w3.org/2000/svg", f = 36, a = 16, c = 2 * Math.PI * a;
  function s(b) {
    return this.dom = b, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, m.call(this), _.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function o(b, g) {
    const d = document.createElementNS(p, b);
    for (const [r, i] of Object.entries(g))
      d.setAttribute(r, i);
    return d;
  }
  function m() {
    this.svg = o("svg", {
      viewBox: "0 0 " + f + " " + f,
      width: f,
      height: f
    }), this.svg.classList.add("ln-circular-progress__svg"), this.trackCircle = o("circle", {
      cx: f / 2,
      cy: f / 2,
      r: a,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ln-circular-progress__track"), this.progressCircle = o("circle", {
      cx: f / 2,
      cy: f / 2,
      r: a,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": c,
      "stroke-dashoffset": c,
      transform: "rotate(-90 " + f / 2 + " " + f / 2 + ")"
    }), this.progressCircle.classList.add("ln-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ln-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function _() {
    const b = this.dom.getAttribute("data-ln-circular-progress"), g = this.dom.getAttribute("data-ln-circular-progress-max"), d = hi(b, g || 100), r = c - d.percentage / 100 * c;
    this.progressCircle.setAttribute("stroke-dashoffset", r);
    const i = this.dom.getAttribute("data-ln-circular-progress-label"), y = i !== null ? i : Math.round(d.percentage) + "%";
    this.labelEl.textContent = y, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(d.min)), this.dom.setAttribute("aria-valuemax", String(d.max)), this.dom.setAttribute("aria-valuenow", String(d.clampedValue)), this.dom.setAttribute("aria-valuetext", y), x(this.dom, "ln-circular-progress:change", {
      target: this.dom,
      value: d.value,
      max: d.max,
      percentage: d.percentage
    });
  }
  B(t, e, s, "ln-circular-progress", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-sortable", e = "lnSortable", n = "data-ln-sortable-handle";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-sortable": { effect: f, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ln-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function p(a) {
    this.dom = a, this.isEnabled = a.getAttribute(t) !== "disabled", this._dragging = null, a.setAttribute("aria-roledescription", "sortable list");
    const c = this;
    return this._onPointerDown = function(s) {
      c.isEnabled && c._handlePointerDown(s);
    }, a.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(s) {
      const o = s.target.closest("[" + n + "]");
      !o || !a.contains(o) || (s.preventDefault(), s.stopPropagation());
    }, a.addEventListener("click", this._onHandleClick, !0), this;
  }
  p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, p.prototype._handlePointerDown = function(a) {
    let c = a.target.closest("[" + n + "]"), s;
    if (c) {
      for (s = c; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (s = a.target; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
      c = s;
    }
    const m = Array.from(this.dom.children).indexOf(s);
    if (z(this.dom, "ln-sortable:before-drag", {
      item: s,
      index: m
    }).defaultPrevented) return;
    a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation(), c.setPointerCapture(a.pointerId), this._dragging = s, s.classList.add("ln-sortable--dragging"), s.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ln-sortable--active"), x(this.dom, "ln-sortable:drag-start", {
      item: s,
      index: m
    });
    const b = this;
    let g = null, d = null;
    const r = function(y) {
      d = y, !g && (g = requestAnimationFrame(function() {
        g = null, d && b._handlePointerMove(d);
      }));
    }, i = function(y) {
      g && (cancelAnimationFrame(g), g = null), b._handlePointerEnd(y), c.removeEventListener("pointermove", r), c.removeEventListener("pointerup", i), c.removeEventListener("pointercancel", i);
    };
    c.addEventListener("pointermove", r), c.addEventListener("pointerup", i), c.addEventListener("pointercancel", i);
  }, p.prototype._handlePointerMove = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const c = Array.from(this.dom.children), s = this._dragging;
    let o = null, m = null;
    for (let _ = 0; _ < c.length; _++) {
      const b = c[_];
      if (b === s) continue;
      const g = b.getBoundingClientRect(), d = g.top + g.height / 2;
      if (a.clientY >= g.top && a.clientY < d) {
        o = b, m = "before";
        break;
      } else if (a.clientY >= d && a.clientY <= g.bottom) {
        o = b, m = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === o && this._lastDropPos === m)) {
      this._lastDropTarget && this._lastDropTarget !== o && this._lastDropTarget.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after"), this._lastDropTarget = o, this._lastDropPos = m;
      for (let _ = 0; _ < c.length; _++) {
        const b = c[_];
        b !== o && (b.classList.contains("ln-sortable--drop-before") && b.classList.remove("ln-sortable--drop-before"), b.classList.contains("ln-sortable--drop-after") && b.classList.remove("ln-sortable--drop-after"));
      }
      if (o) {
        const _ = m === "before" ? "ln-sortable--drop-before" : "ln-sortable--drop-after", b = m === "before" ? "ln-sortable--drop-after" : "ln-sortable--drop-before";
        o.classList.contains(b) && o.classList.remove(b), o.classList.contains(_) || o.classList.add(_);
      }
    }
  }, p.prototype._handlePointerEnd = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const c = this._dragging, s = Array.from(this.dom.children), o = s.indexOf(c);
    let m = null, _ = null;
    for (const b of s) {
      if (b.classList.contains("ln-sortable--drop-before")) {
        m = b, _ = "before";
        break;
      }
      if (b.classList.contains("ln-sortable--drop-after")) {
        m = b, _ = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const b of s)
      b.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after");
    if (c.classList.remove("ln-sortable--dragging"), c.removeAttribute("aria-grabbed"), this.dom.classList.remove("ln-sortable--active"), m && m !== c) {
      _ === "before" ? this.dom.insertBefore(c, m) : this.dom.insertBefore(c, m.nextElementSibling);
      const g = Array.from(this.dom.children).indexOf(c);
      x(this.dom, "ln-sortable:reordered", {
        item: c,
        oldIndex: o,
        newIndex: g
      });
    }
    this._dragging = null;
  };
  function f(a) {
    const c = a[e];
    if (!c) return;
    const s = a.getAttribute(t) !== "disabled";
    s !== c.isEnabled && (c.isEnabled = s, x(a, s ? "ln-sortable:enabled" : "ln-sortable:disabled", { target: a }));
  }
  B(t, e, p, "ln-sortable", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-picklist", e = "lnPicklist", n = "data-ln-picklist-list", l = "data-ln-picklist-max";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: c, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ln-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ln-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function f(o) {
    if (this.dom = o, this.isEnabled = o.getAttribute(t) !== "disabled", this.max = a(o), this.available = o.querySelector("[" + n + '="available"]'), this.selected = o.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ln-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', o), this;
    this._onChange = this._onChange.bind(this), o.addEventListener("change", this._onChange), this._initial = [];
    for (const m of [this.available, this.selected])
      for (const _ of m.children)
        this._initial.push(_);
    return this.sync(), this._form = o.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, f.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, f.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, f.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const o = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let _ = 0; _ < o.length; _++)
      this._initial.includes(o[_]) || this._initial.push(o[_]);
    let m = 0;
    for (let _ = 0; _ < this._initial.length; _++) {
      const b = this._initial[_];
      if (!b.isConnected) continue;
      const g = b.querySelector('input[type="checkbox"]');
      if (!g) continue;
      let d;
      g.checked ? this.max === null || m < this.max ? (d = this.selected, m++) : (g.checked = !1, d = this.available) : d = this.available, d.appendChild(b);
    }
  }, f.prototype._onFormReset = function(o) {
    const m = this;
    setTimeout(function() {
      m._destroyed || o.defaultPrevented || m.sync();
    }, 0);
  }, f.prototype._onChange = function(o) {
    const m = o.target.closest('input[type="checkbox"]');
    if (!m) return;
    const _ = m.closest("li");
    if (!_) return;
    const b = _.parentElement;
    if (b !== this.available && b !== this.selected) return;
    if (!this.isEnabled) {
      m.checked = !m.checked;
      return;
    }
    const g = m.checked ? this.selected : this.available;
    if (b === g) return;
    if (g === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      m.checked = !m.checked, x(this.dom, "ln-picklist:max-reached", {
        max: this.max,
        item: _,
        checkbox: m,
        count: this.selected.children.length
      });
      return;
    }
    const d = { item: _, from: b, to: g, checkbox: m };
    if (z(this.dom, "ln-picklist:before-move", d).defaultPrevented) {
      m.checked = !m.checked;
      return;
    }
    const r = document.activeElement === m;
    g.appendChild(_), r && m.focus(), x(this.dom, "ln-picklist:move", d);
  };
  function a(o) {
    const m = o.getAttribute(l);
    if (m === null || m === "") return null;
    const _ = parseInt(m, 10);
    return isNaN(_) || _ < 0 ? null : _;
  }
  function c(o) {
    const m = o[e];
    if (!m) return;
    const _ = o.getAttribute(t) !== "disabled";
    _ !== m.isEnabled && (m.isEnabled = _, x(o, _ ? "ln-picklist:enabled" : "ln-picklist:disabled", { target: o }));
  }
  function s(o) {
    const m = o[e];
    m && (m.max = a(o));
  }
  B(t, e, f, "ln-picklist", {
    attributes: p
  });
})();
(function() {
  const t = "data-ln-confirm", e = "lnConfirm", n = "data-ln-confirm-state", l = "data-ln-confirm-announcer";
  if (window[e] !== void 0) return;
  function f(_, b, g) {
    return _.getAttribute(b) || g;
  }
  function a(_, b, g) {
    const d = parseFloat(_.getAttribute(b));
    return isNaN(d) || d <= 0 ? g : d;
  }
  function c(_) {
    const b = document.createElement("span");
    return b.setAttribute(l, ""), b.setAttribute("role", "alert"), b.textContent = _, b;
  }
  const s = {
    "data-ln-confirm": { prop: "confirmText", type: "string", read: f, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ln-confirm-timeout": { prop: "timeout", type: "float", read: a, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ln-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (_, b) => _.getAttribute(b) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, o = Y(s);
  function m(_) {
    this.dom = _, X(this, _, o), this.revertTimer = null, this._submitted = !1, this.idleEl = _.querySelector("[data-ln-confirm-idle]"), this.activeEl = _.querySelector("[data-ln-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : _.textContent.trim();
    const b = this;
    return this._onClick = function(g) {
      if (!xt(g))
        if (!b.confirming)
          g.preventDefault(), g.stopImmediatePropagation(), b._enterConfirm();
        else {
          if (b._submitted) return;
          b._submitted = !0, b._reset();
        }
    }, _.addEventListener("click", this._onClick), this;
  }
  m.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const _ = this.activeEl ? this.activeEl.textContent.trim() : "";
      _ && (this.dom.setAttribute("aria-label", _), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const _ = this.dom.querySelector("svg.ln-icon use");
      _ && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = _.getAttribute("href"), _.setAttribute("href", "#ln-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(c(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), x(this.dom, "ln-confirm:waiting", { target: this.dom });
  }, m.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const _ = this, b = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      _._reset();
    }, b);
  }, m.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const _ = this.dom.querySelector("svg.ln-icon use");
      _ && this.originalIconHref && _.setAttribute("href", this.originalIconHref);
      const b = this.dom.querySelector("[" + l + "]");
      b && b.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, m.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, B(t, e, m, "ln-confirm", {
    attributes: s
  });
})();
function Dn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function le(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function go(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let l = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(l) && l < n && (l = n), { min: n, max: l };
}
function On(t, e) {
  return t < e;
}
function Nn(t, e) {
  return t > e;
}
function _o(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const p = /\[(\d+)\]/g;
    for (let f = 0; f < t.length; f++) {
      const a = t[f];
      if (typeof a != "string") continue;
      p.lastIndex = 0;
      let c;
      for (; (c = p.exec(a)) !== null; ) {
        const s = parseInt(c[1], 10);
        s > n && (n = s);
      }
    }
  }
  const l = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, l) : l;
}
function bo(t) {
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
function yo(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let l = e.length - 1; l >= 0; l--) {
    const p = e[l].slice(1, -1);
    if (p !== "" && !/^\d+$/.test(p))
      return p;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function vo(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const l = "[" + e + "]", p = t.indexOf(l);
  return p === -1 ? t : t.slice(0, p) + "[" + n + "]" + t.slice(p + l.length);
}
(function() {
  const t = "data-ln-repeater", e = "lnRepeater", n = "data-ln-repeater-list", l = "data-ln-repeater-item", p = "data-ln-repeater-add", f = "data-ln-repeater-add-for", a = "data-ln-repeater-remove";
  if (window[e] !== void 0) return;
  const c = {
    "data-ln-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ln-fill array field key" },
    "data-ln-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: _, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ln-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: _, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ln-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ln-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ln-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ln-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ln-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ln-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, s = Y(c), o = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function m(b) {
    this.dom = b, X(this, b, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const g = this;
    return this._onClick = function(d) {
      if (xt(d)) return;
      const r = d.target.closest("[" + p + "]");
      if (r && g._ownsElement(r)) {
        if (r.disabled) return;
        d.preventDefault(), g.add(null, { focus: !0 });
        return;
      }
      const i = d.target.closest("[" + a + "]");
      if (i && g._ownsElement(i)) {
        if (i.disabled) return;
        d.preventDefault();
        const y = g._resolveItemFromDescendant(i);
        y && g.remove(y, { focusNeighbor: !0 });
      }
    }, b.addEventListener("click", this._onClick), this._onRequestAdd = function(d) {
      if (d.target !== g.dom) return;
      const r = d.detail || {};
      g.add(r.values !== void 0 ? r.values : null, {
        focus: !!r.focus
      });
    }, this._onRequestRemove = function(d) {
      if (d.target !== g.dom || !d.detail) return;
      const r = d.detail.item !== void 0 ? d.detail.item : d.detail.index;
      r != null && g.remove(r, { focusNeighbor: !!d.detail.focusNeighbor });
    }, b.addEventListener("ln-repeater:request-add", this._onRequestAdd), b.addEventListener("ln-repeater:request-remove", this._onRequestRemove), this._onReordered = function(d) {
      d.target === g.listEl && (g.reindex && g._reindexItems(), g._syncControls());
    }, this.listEl.addEventListener("ln-sortable:reordered", this._onReordered), this._onFill = function(d) {
      if (d.target === g.dom) {
        g._handleFill(d.detail);
        return;
      }
      g._form && d.target === g._form && !g.dom.hasAttribute("data-ln-fillable") && g._handleFill(d.detail);
    }, b.addEventListener("ln-fill", this._onFill), this._form = b.closest("form"), this._form && this._form !== b && this._form.addEventListener("ln-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(m.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(m.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), m.prototype._ownsElement = function(b) {
    return !!b && b.closest("[" + t + "]") === this.dom;
  }, m.prototype._getBounds = function() {
    return go(this._minRaw, this._maxRaw);
  }, m.prototype._resolveList = function() {
    const b = this.dom.querySelectorAll("[" + n + "]");
    for (let g = 0; g < b.length; g++)
      if (this._ownsElement(b[g])) return b[g];
    return this.dom;
  }, m.prototype._getItems = function() {
    const b = this.listEl.children, g = [], d = this.listEl === this.dom;
    for (let r = 0; r < b.length; r++) {
      const i = b[r];
      i.tagName !== "TEMPLATE" && (d && !i.hasAttribute(l) || g.push(i));
    }
    return g;
  }, m.prototype._resolveItemFromDescendant = function(b) {
    let g = b;
    for (; g && g.parentElement !== this.listEl; )
      g = g.parentElement;
    return !g || g.parentElement !== this.listEl || g.tagName === "TEMPLATE" || this.listEl === this.dom && !g.hasAttribute(l) ? null : g;
  }, m.prototype._detectInitialNextIndex = function() {
    const b = this._getItems(), g = [];
    for (let d = 0; d < b.length; d++) {
      const r = b[d];
      r.hasAttribute(l) || r.setAttribute(l, "");
      const i = r.querySelectorAll("[name]");
      for (let y = 0; y < i.length; y++) {
        const w = i[y].getAttribute("name");
        w && g.push(w);
      }
      this._itemIndices.set(r, d);
    }
    return _o(g, b.length);
  }, m.prototype._cloneRow = function() {
    const b = this.templateName;
    if (b) {
      const d = this.dom.querySelectorAll('template[data-ln-template="' + b + '"]');
      for (let r = 0; r < d.length; r++)
        if (this._ownsElement(d[r]))
          return d[r].content.cloneNode(!0);
      return it(this.dom, b, "ln-repeater");
    }
    const g = this.dom.querySelectorAll("template");
    for (let d = 0; d < g.length; d++)
      if (this._ownsElement(g[d]))
        return g[d].content.cloneNode(!0);
    return ee() && console.warn("[ln-repeater] No <template> found for repeater", this.dom), null;
  }, m.prototype._applyTokens = function(b, g) {
    const d = Array.from(b.querySelectorAll("*"));
    d.unshift(b);
    for (let r = 0; r < d.length; r++) {
      const i = d[r], y = i.attributes;
      let w = null;
      for (let E = 0; E < y.length; E++) {
        const u = y[E];
        Dn(u.value) && (w || (w = /* @__PURE__ */ new Map()), w.set(u.name, u.value), i.setAttribute(u.name, le(u.value, g)));
      }
      w && this._attrTemplates.set(i, w), i.id && (!w || !w.has("id")) && document.getElementById(i.id) && i.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const r = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      for (; r.nextNode(); ) {
        const i = r.currentNode;
        Dn(i.textContent) && (this._textTemplates.set(i, i.textContent), i.textContent = le(i.textContent, g));
      }
    }
    this._itemIndices.set(b, g);
  }, m.prototype._populateRow = function(b, g) {
    if (g == null) return;
    const d = b.querySelectorAll("input, textarea, select");
    if (typeof g != "object") {
      for (let r = 0; r < d.length; r++) {
        const i = d[r];
        if (!(i.type === "hidden" || i.type === "button" || i.type === "submit" || i.type === "file")) {
          i.type === "checkbox" ? i.checked = fe(g) : i.value = String(g);
          break;
        }
      }
      return;
    }
    for (let r = 0; r < d.length; r++) {
      const i = d[r];
      if (i.type === "button" || i.type === "submit" || i.type === "file") continue;
      const y = i.getAttribute("data-ln-fill-as");
      let w = null;
      if (y && y in g)
        w = y;
      else if (i.name && i.name in g)
        w = i.name;
      else if (i.name) {
        const u = yo(i.name);
        u && u in g && (w = u);
      }
      if (w === null) continue;
      const E = g[w];
      if (i.type === "checkbox")
        Array.isArray(E) ? i.checked = E.indexOf(i.value) !== -1 : i.checked = fe(E);
      else if (i.type === "radio")
        i.checked = i.value === String(E);
      else if (i.type === "select-multiple" && Array.isArray(E))
        for (let u = 0; u < i.options.length; u++)
          i.options[u].selected = E.indexOf(i.options[u].value) !== -1;
      else
        i.value = E == null ? "" : String(E), i.tagName === "SELECT" && E != null && i.setAttribute("data-ln-value", String(E));
    }
    dt(b, g);
  }, m.prototype._reindexItems = function() {
    const b = this._getItems();
    for (let g = 0; g < b.length; g++) {
      const d = b[g], r = this._itemIndices.has(d) ? this._itemIndices.get(d) : g, i = Array.from(d.querySelectorAll("*"));
      i.unshift(d);
      for (let y = 0; y < i.length; y++) {
        const w = i[y], E = this._attrTemplates.get(w);
        if (E)
          E.forEach(function(u, v) {
            w.setAttribute(v, le(u, g));
          });
        else if (r !== g) {
          const u = w.getAttribute("name");
          u && u.indexOf("[" + r + "]") !== -1 && w.setAttribute("name", vo(u, r, g));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const y = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
        for (; y.nextNode(); ) {
          const w = y.currentNode, E = this._textTemplates.get(w);
          E !== void 0 && (w.textContent = le(E, g));
        }
      }
      this._itemIndices.set(d, g);
    }
    this._nextIndex = b.length, x(this.dom, "ln-repeater:reindexed", {
      target: this.dom,
      count: b.length
    });
  }, m.prototype._getAddTriggers = function() {
    const b = [], g = this.dom.querySelectorAll("[" + p + "]");
    for (let d = 0; d < g.length; d++)
      this._ownsElement(g[d]) && b.push(g[d]);
    if (this.dom.id) {
      const d = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, r = document.querySelectorAll("[" + f + '="' + d + '"]');
      for (let i = 0; i < r.length; i++)
        b.push(r[i]);
    }
    return b;
  }, m.prototype._snapshotTrigger = function(b) {
    this._triggerSnapshots.has(b) || this._triggerSnapshots.set(b, {
      disabled: b.disabled,
      ariaDisabled: b.getAttribute("aria-disabled")
    });
  }, m.prototype._restoreTrigger = function(b) {
    const g = this._triggerSnapshots.get(b);
    g && (b.disabled = g.disabled, g.ariaDisabled !== null ? b.setAttribute("aria-disabled", g.ariaDisabled) : b.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(b));
  }, m.prototype._syncControls = function() {
    const b = this._getBounds(), g = this._getItems(), d = g.length, r = On(d, b.max), i = Nn(d, b.min), y = this._getAddTriggers();
    for (let w = 0; w < y.length; w++) {
      const E = y[w];
      this._snapshotTrigger(E), E.disabled = !r, r ? E.removeAttribute("aria-disabled") : E.setAttribute("aria-disabled", "true");
    }
    for (let w = 0; w < g.length; w++) {
      const E = g[w].querySelectorAll("[" + a + "]");
      for (let u = 0; u < E.length; u++) {
        const v = E[u];
        this._ownsElement(v) && (this._snapshotTrigger(v), v.disabled = !i, i ? v.removeAttribute("aria-disabled") : v.setAttribute("aria-disabled", "true"));
      }
    }
  }, m.prototype._ensureMin = function() {
    const b = this._getBounds();
    let g = b.min;
    for (; this._getItems().length < b.min && g-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, m.prototype._handleFill = function(b) {
    if (b == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const g = this.templateName;
    if (!g || !(g in b)) return;
    const d = bo(b[g]);
    if (d === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const r = this._getBounds(), i = Math.min(d.length, r.max);
    for (let y = 0; y < i; y++)
      this.add(d[y], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, m.prototype._focusFirstControl = function(b) {
    if (!b) return;
    const g = b.querySelector(o);
    g && typeof g.focus == "function" && g.focus();
  }, m.prototype._focusAfterRemove = function(b) {
    const g = this._getItems();
    if (g.length > 0) {
      const r = g[Math.min(b, g.length - 1)], i = r.querySelector(o) || r.querySelector("[" + a + "]:not(:disabled)");
      if (i && typeof i.focus == "function") {
        i.focus();
        return;
      }
    }
    const d = this._getAddTriggers();
    for (let r = 0; r < d.length; r++)
      if (!d[r].disabled && typeof d[r].focus == "function") {
        d[r].focus();
        return;
      }
  }, m.prototype.add = function(b, g) {
    if (this._destroyed) return null;
    const d = g || {}, r = this._getBounds(), i = this._getItems().length;
    if (!On(i, r.max))
      return x(this.dom, "ln-repeater:max-reached", {
        target: this.dom,
        max: r.max,
        count: i
      }), null;
    const y = this.reindex ? i : this._nextIndex;
    if (!d._silent && z(this.dom, "ln-repeater:before-add", {
      target: this.dom,
      index: y,
      count: i
    }).defaultPrevented)
      return null;
    const w = this._cloneRow();
    if (!w) return null;
    const E = w.firstElementChild;
    return E ? (E.hasAttribute(l) || E.setAttribute(l, ""), this._applyTokens(E, y), this._populateRow(E, b), this.listEl.appendChild(E), this._nextIndex = Math.max(this._nextIndex + 1, y + 1), this._syncControls(), d.focus && this._focusFirstControl(E), d._silent || x(this.dom, "ln-repeater:added", {
      target: this.dom,
      item: E,
      index: y,
      count: this._getItems().length
    }), E) : null;
  }, m.prototype.remove = function(b, g) {
    if (this._destroyed) return !1;
    const d = g || {}, r = this._getBounds(), i = this._getItems();
    let y = null, w = -1;
    if (typeof b == "number" ? (w = b, y = i[w] || null) : (y = b, w = i.indexOf(y)), !y || w === -1) return !1;
    if (!d.force && !Nn(i.length, r.min))
      return x(this.dom, "ln-repeater:min-reached", {
        target: this.dom,
        min: r.min,
        count: i.length
      }), !1;
    const E = this._itemIndices.has(y) ? this._itemIndices.get(y) : w;
    if (!d._silent && z(this.dom, "ln-repeater:before-remove", {
      target: this.dom,
      item: y,
      index: E,
      count: i.length
    }).defaultPrevented)
      return !1;
    const u = !!(document.activeElement && y.contains(document.activeElement));
    return y.parentNode && y.parentNode.removeChild(y), this.reindex && !d._skipReindex && this._reindexItems(), this._syncControls(), d.focusNeighbor && u && this._focusAfterRemove(w), d._silent || x(this.dom, "ln-repeater:removed", {
      target: this.dom,
      item: y,
      index: E,
      count: this._getItems().length
    }), !0;
  }, m.prototype.clear = function(b) {
    if (this._destroyed) return;
    const g = b || {}, d = this._getItems();
    for (let r = d.length - 1; r >= 0 && this.remove(d[r], {
      force: !!g.force,
      _silent: !!g._silent,
      _skipReindex: !0
    }); r--)
      ;
    this.reindex && !g._silent && this._reindexItems(), this._syncControls();
  }, m.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ln-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.listEl.removeEventListener("ln-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ln-fill", this._onFill);
      for (const b of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(b);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function _(b) {
    const g = b[e];
    g && (g._ensureMin(), g._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(b) {
    if (xt(b)) return;
    const g = b.target.closest("[" + f + "]");
    if (!g || g.disabled) return;
    const d = g.getAttribute(f);
    if (!d) return;
    const r = document.getElementById(d);
    r && (b.preventDefault(), x(r, "ln-repeater:request-add", { focus: !0 }));
  }), B(t, e, m, "ln-repeater", {
    attributes: c
  });
})();
function wo(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Ao(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Eo(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function Mn(t, e = {}) {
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
function Ie(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const p = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (p) return p;
    } catch {
    }
  return t;
}
function So(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const l = e instanceof Set ? e : new Set(e || []), p = (n || "").toLowerCase().trim(), f = [];
  for (const [a, c] of Object.entries(t)) {
    const s = a.toLowerCase().trim();
    !l.has(a) && !l.has(s) && (!p || s !== p) && f.push([a, c]);
  }
  return f;
}
function Co(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const l = n.replace(/\]/g, "").split("[").filter(Boolean);
    let p = t;
    for (let c = 0; c < l.length; c++) {
      if (p == null || typeof p != "object") {
        p = void 0;
        break;
      }
      p = p[l[c]];
    }
    if (p && typeof p == "object" && p[e] !== void 0 && p[e] !== null)
      return String(p[e]);
    const f = `${n}[${e}]`;
    if (t[f] !== void 0 && t[f] !== null)
      return String(t[f]);
    const a = `${n}.${e}`;
    return t[a] !== void 0 && t[a] !== null ? String(t[a]) : "";
  }
  return t[e] !== void 0 && t[e] !== null ? String(t[e]) : "";
}
(function() {
  const t = "data-ln-translations", e = "lnTranslations";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-translations": { type: "marker", description: "Mounts multi-language translation coordinator on form container" },
    "data-ln-translations-default": { prop: "defaultLang", read: V, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ln-translations-placeholder": { prop: "placeholderLabel", read: V, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ln-translations-remove-label": { prop: "removeLabel", read: V, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ln-translations-locales": { prop: "_localesRaw", read: tn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ln-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ln-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ln-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ln-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ln-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ln-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ln-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ln-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, l = Y(n);
  function p(f) {
    this.dom = f, X(this, f, l), this.dict = Je(f, "data-ln-translations-dict"), this.locale = tt(f), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = f.querySelector("[data-ln-translations-active]"), this.menuEl = f.querySelector("[data-ln-translations-menu]") || f.querySelector("[data-ln-dropdown] > [data-ln-toggle]"), this.locales = Mn(this._localesRaw, {}), this._applyDefaultLang();
    const a = this;
    return this.menuEl && (this._boundMenuClick = function(c) {
      if (xt(c)) return;
      const s = c.target.closest("button[data-ln-translations-lang]");
      if (!s || !a.menuEl.contains(s)) return;
      c.preventDefault(), c.stopPropagation();
      const o = s.getAttribute("data-ln-translations-lang");
      a.menuEl.getAttribute("data-ln-toggle") === "open" && a.menuEl.setAttribute("data-ln-toggle", "close"), o && a.addLanguage(o);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(c) {
      if (xt(c)) return;
      const s = c.target.closest("button");
      if (!s || !a.badgesEl.contains(s)) return;
      const o = s.closest("[data-ln-translations-lang]"), m = o ? o.getAttribute("data-ln-translations-lang") : null;
      m && (c.preventDefault(), c.stopPropagation(), a.removeLanguage(m));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(c) {
      c.detail && c.detail.lang && a.addLanguage(c.detail.lang, c.detail.values);
    }, this._onRequestRemove = function(c) {
      c.detail && c.detail.lang && a.removeLanguage(c.detail.lang);
    }, f.addEventListener("ln-translations:request-add", this._onRequestAdd), f.addEventListener("ln-translations:request-remove", this._onRequestRemove), this._onFill = function(c) {
      if (c.target !== a.dom || (a._clearLanguages(), !c.detail)) return;
      const s = Mn(c.detail.trans);
      for (const o of Object.keys(s))
        a.addLanguage(o, s[o]);
    }, f.addEventListener("ln-fill", this._onFill), this._detectExisting(), this;
  }
  p.prototype._applyDefaultLangToWrapper = function(f) {
    if (!this.defaultLang || !f) return;
    const a = f.querySelectorAll("input:not([data-ln-translatable-lang]), textarea:not([data-ln-translatable-lang]), select:not([data-ln-translatable-lang])");
    for (const c of a)
      c.setAttribute("data-ln-translatable-lang", this.defaultLang), this._flaggedOriginals.add(c);
  }, p.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const f = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const a of f)
      this._applyDefaultLangToWrapper(a);
  }, p.prototype._cloneForWrapper = function(f, a, c) {
    if (!f || !a || f.querySelector('[data-ln-translatable-lang="' + a + '"]')) return;
    const s = f.getAttribute("data-ln-translatable"), o = f.getAttribute("data-ln-translations-prefix") || "", m = f.querySelector('[data-ln-translatable-lang="' + this.defaultLang + '"]') || f.querySelector("input, textarea, select");
    if (!m) return;
    const _ = Ie(a, this.locales, this.locale), b = this.dict && this.dict.placeholder || this.placeholderLabel, g = Ao(b, _), d = m.cloneNode(m.tagName === "SELECT");
    d.name = wo(s, a, o), d.value = c ? Co(c, s, o) : "", d.removeAttribute("id"), "placeholder" in d && (d.placeholder = g), d.setAttribute("aria-label", g), d.setAttribute("data-ln-translatable-lang", a);
    const r = f.querySelectorAll("[data-ln-translatable-lang]"), i = r.length > 0 ? r[r.length - 1] : m;
    i.parentNode.insertBefore(d, i.nextSibling), this._clonedFields.add(d);
  }, p.prototype._syncWrapper = function(f) {
    if (f) {
      this._applyDefaultLangToWrapper(f);
      for (const a of this.activeLanguages)
        this._cloneForWrapper(f, a, null);
    }
  }, p.prototype._onSubtreeChange = function(f) {
    if (!(!f || !f.addedNodes || !f.addedNodes.length))
      for (let a = 0; a < f.addedNodes.length; a++) {
        const c = f.addedNodes[a];
        if (c.nodeType === 1 && (c.matches && c.matches("[data-ln-translatable]") && this._syncWrapper(c), c.querySelectorAll)) {
          const s = c.querySelectorAll("[data-ln-translatable]");
          for (let o = 0; o < s.length; o++)
            this._syncWrapper(s[o]);
        }
      }
  }, p.prototype._detectExisting = function() {
    const f = this.dom.querySelectorAll("[data-ln-translatable-lang]");
    for (const a of f) {
      const c = a.getAttribute("data-ln-translatable-lang");
      c && c !== this.defaultLang && this.activeLanguages.add(c);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, p.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const f = So(this.locales, this.activeLanguages, this.defaultLang);
    for (let c = 0; c < f.length; c++) {
      const [s, o] = f[c], m = it(this.dom, "ln-translations-menu-item") || he("ln-translations-menu-item", "ln-translations");
      if (!m) return;
      const _ = m.querySelector("[data-ln-translations-lang]");
      _ && (_.setAttribute("data-ln-translations-lang", s), _.textContent = o, this.menuEl.appendChild(m));
    }
    const a = this.dom.querySelector("[data-ln-translations-add]");
    a && (this._triggerHiddenSnapshots.has(a) || this._triggerHiddenSnapshots.set(a, a.hidden), a.hidden = f.length === 0);
  }, p.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const f = this, a = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(c) {
      const s = it(f.dom, "ln-translations-badge") || he("ln-translations-badge", "ln-translations");
      if (!s) return;
      const o = s.querySelector("[data-ln-translations-lang]");
      if (!o) return;
      o.setAttribute("data-ln-translations-lang", c);
      const m = Ie(c, f.locales, f.locale), _ = o.querySelector("span");
      _ && (_.textContent = m);
      const b = o.querySelector("button");
      b && b.setAttribute("aria-label", Eo(a, m)), f.badgesEl.appendChild(s);
    });
  }, p.prototype._removeLanguageFields = function(f) {
    const a = this.dom.querySelectorAll('[data-ln-translatable-lang="' + f + '"]');
    for (const c of a)
      this._clonedFields.delete(c), c.parentNode.removeChild(c);
    this.activeLanguages.delete(f);
  }, p.prototype._clearLanguages = function() {
    for (const f of Array.from(this.activeLanguages))
      this._removeLanguageFields(f);
    this._updateDropdown(), this._updateBadges();
  }, p.prototype.addLanguage = function(f, a) {
    if (!f || f === this.defaultLang || this.activeLanguages.has(f)) return;
    const c = Ie(f, this.locales, this.locale);
    if (z(this.dom, "ln-translations:before-add", {
      target: this.dom,
      lang: f,
      langName: c
    }).defaultPrevented) return;
    this.activeLanguages.add(f), a = a || {};
    const o = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const m of o)
      this._cloneForWrapper(m, f, a);
    this._updateDropdown(), this._updateBadges(), x(this.dom, "ln-translations:added", {
      target: this.dom,
      lang: f,
      langName: c
    });
  }, p.prototype.sync = function() {
    const f = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const a of f)
      this._syncWrapper(a);
  }, p.prototype.removeLanguage = function(f) {
    !f || f === this.defaultLang || !this.activeLanguages.has(f) || z(this.dom, "ln-translations:before-remove", {
      target: this.dom,
      lang: f
    }).defaultPrevented || (this._removeLanguageFields(f), this._updateDropdown(), this._updateBadges(), x(this.dom, "ln-translations:removed", {
      target: this.dom,
      lang: f
    }));
  }, p.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, p.prototype.hasLanguage = function(f) {
    return this.activeLanguages.has(f);
  }, p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const a of this._clonedFields)
      a.parentNode && a.parentNode.removeChild(a);
    this._clonedFields.clear();
    for (const a of this._flaggedOriginals)
      a.removeAttribute("data-ln-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const f = this.dom.querySelector("[data-ln-translations-add]");
    f && this._triggerHiddenSnapshots.has(f) && (f.hidden = this._triggerHiddenSnapshots.get(f), this._triggerHiddenSnapshots.delete(f)), this.dom.removeEventListener("ln-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, B(t, e, p, "ln-translations", {
    attributes: n,
    onSubtreeChange: function(f, a) {
      f[e] && f[e]._onSubtreeChange(a);
    }
  });
})();
const To = "ln-autosave:", ko = 1e3;
function Lo(t, e) {
  return e ? To + (t || "") + ":" + e : null;
}
function xo(t, e = ko) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ln-autosave", e = "lnAutosave", n = "data-ln-autosave-clear", l = "data-ln-autosave-debounce-input", p = '[data-ln-autosave-exclude], input[type="password"]';
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ln-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ln-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ln-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function a(s) {
    const o = s.tagName;
    return o === "INPUT" || o === "TEXTAREA" || o === "SELECT";
  }
  function c(s) {
    const m = s.getAttribute(t) || s.id, _ = Lo(window.location.pathname, m);
    if (!_) {
      console.warn("ln-autosave: form needs an id or data-ln-autosave value", s);
      return;
    }
    this.dom = s, this.key = _;
    let b = null;
    function g() {
      const y = Ge(s, { exclude: p });
      try {
        localStorage.setItem(_, JSON.stringify(y));
      } catch {
        return;
      }
      x(s, "ln-autosave:saved", { target: s, data: y });
    }
    function d() {
      let y;
      try {
        y = localStorage.getItem(_);
      } catch {
        return;
      }
      if (!y) return;
      let w;
      try {
        w = JSON.parse(y);
      } catch {
        return;
      }
      if (z(s, "ln-autosave:before-restore", { target: s, data: w }).defaultPrevented) return;
      const u = Qe(s, w);
      for (let v = 0; v < u.length; v++)
        u[v].dispatchEvent(new Event("input", { bubbles: !0 })), u[v].dispatchEvent(new Event("change", { bubbles: !0 }));
      x(s, "ln-autosave:restored", { target: s, data: w });
    }
    function r() {
      try {
        localStorage.removeItem(_);
      } catch {
        return;
      }
      x(s, "ln-autosave:cleared", { target: s });
    }
    this._onFocusout = function(y) {
      const w = y.target;
      a(w) && w.name && !w.matches(p) && g();
    }, this._onChange = function(y) {
      const w = y.target;
      a(w) && w.name && !w.matches(p) && g();
    }, this._onSubmit = function() {
      r();
    }, this._onReset = function() {
      r();
    }, this._onClearClick = function(y) {
      y.target.closest("[" + n + "]") && r();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const i = xo(s.getAttribute(l));
    return i > 0 && (this._onInput = function(y) {
      const w = y.target;
      !a(w) || !w.name || w.matches(p) || (b !== null && clearTimeout(b), b = setTimeout(g, i));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return b;
    }, d(), this;
  }
  c.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const s = this._getInputTimer();
        s !== null && clearTimeout(s);
      }
      delete this.dom[e];
    }
  }, B(t, e, c, "ln-autosave", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-editor", e = "lnEditor";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-editor": { type: "marker", description: "Mounts rich text editor instance on container" },
    "data-ln-editor-action": { type: "enum", values: ["bold", "italic", "underline", "strikethrough", "heading-2", "heading-3", "heading-4", "blockquote", "code", "paragraph", "ordered-list", "unordered-list", "link", "unlink", "clear", "confirm-link", "cancel-link"], description: "Rich text toolbar formatting action" },
    "data-ln-editor-source": { type: "string", description: "Selector or ID of backing textarea synchronized with editor content" }
  }, l = {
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
  }, p = {
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough"
  }, f = {
    "heading-2": "h2",
    "heading-3": "h3",
    "heading-4": "h4",
    blockquote: "blockquote",
    code: "pre",
    paragraph: "p"
  }, a = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let c = 0;
  function s(y) {
    return !!(p[y] || f[y] || a[y] || y === "link");
  }
  function o(y) {
    this.dom = y;
    const w = this;
    if (this._textarea = y.querySelector("textarea"), !this._textarea)
      return console.warn("[ln-editor] No <textarea> found inside", y), this;
    const E = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ln-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ln-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), E && this._surface.setAttribute("data-placeholder", E);
    const u = this._textarea.id;
    if (u) {
      const S = y.querySelector('label[for="' + u + '"]');
      S && (S.id || (S.id = u + "-label"), this._surface.setAttribute("aria-labelledby", S.id));
    }
    this._surface.id = u ? u + "-surface" : "ln-editor-surface-" + ++c;
    const v = this._textarea.value.trim();
    v && (this._surface.innerHTML = v);
    const h = y.querySelector('[role="toolbar"]');
    if (h && h.nextSibling ? y.insertBefore(this._surface, h.nextSibling) : y.appendChild(this._surface), h) {
      h.setAttribute("aria-controls", this._surface.id);
      const S = h.querySelectorAll("[data-ln-editor-action]");
      for (let C = 0; C < S.length; C++) {
        const T = S[C].getAttribute("data-ln-editor-action");
        s(T) && S[C].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      w._syncToTextarea(), x(w.dom, "ln-editor:changed", {
        html: w._textarea.value,
        target: w.dom
      });
    }, this._onMousedownToolbar = function(S) {
      S.target.closest("[data-ln-editor-action]") && S.preventDefault();
    }, this._onClickToolbar = function(S) {
      const C = S.target.closest("[data-ln-editor-action]");
      if (!C) return;
      const T = C.getAttribute("data-ln-editor-action");
      w._execAction(T);
    }, this._onPaste = function(S) {
      b(w, S);
    }, this._onKeydown = function(S) {
      r(w, S);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      w._rafSelection || (w._rafSelection = requestAnimationFrame(function() {
        w._rafSelection = null, document.contains(w._surface) && w._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      w._listeningSelection || (w._listeningSelection = !0, document.addEventListener("selectionchange", w._onSelectionChange));
    }, this._detachSelection = function() {
      w._listeningSelection && (w._listeningSelection = !1, document.removeEventListener("selectionchange", w._onSelectionChange)), w._rafSelection && (cancelAnimationFrame(w._rafSelection), w._rafSelection = null);
    }, this._onFocus = function() {
      w._attachSelection(), w._updateActiveStates(), x(w.dom, "ln-editor:focus", { target: w.dom });
    }, this._onBlur = function() {
      w._detachSelection(), w._syncToTextarea(), x(w.dom, "ln-editor:blur", { target: w.dom });
    }, this._onTextareaInput = function() {
      w._surface.innerHTML !== w._textarea.value && (w._surface.innerHTML = w._textarea.value, x(w.dom, "ln-editor:changed", {
        html: w._textarea.value,
        target: w.dom
      }));
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), h && (h.addEventListener("mousedown", this._onMousedownToolbar), h.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(S) {
      const C = S.detail && S.detail.html;
      C !== void 0 && (w._surface.innerHTML = C, w._syncToTextarea(), x(w.dom, "ln-editor:changed", {
        html: w._textarea.value,
        target: w.dom
      }));
    }, y.addEventListener("ln-editor:set-content", this._onSetContent);
    const A = this._textarea.form;
    return A && (this._onFormReset = function() {
      setTimeout(function() {
        w._surface.innerHTML = w._textarea.value, x(y, "ln-editor:changed", {
          html: w._textarea.value,
          target: y
        });
      }, 0);
    }, A.addEventListener("reset", this._onFormReset)), this;
  }
  o.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, o.prototype._execAction = function(y) {
    if (!(!y || z(this.dom, "ln-editor:before-change", {
      action: y,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), p[y])
        document.execCommand(p[y], !1, null);
      else if (f[y]) {
        const E = f[y], u = m(this._surface);
        u && u.toLowerCase() === E ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + E + ">");
      } else a[y] ? document.execCommand(a[y], !1, null) : y === "link" ? i(this) : y === "unlink" ? document.execCommand("unlink", !1, null) : y === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, o.prototype._updateActiveStates = function() {
    const y = this.dom.querySelector('[role="toolbar"]');
    if (!y) return;
    const w = window.getSelection();
    if (!w || w.rangeCount === 0) return;
    const E = w.anchorNode;
    if (!E || !this._surface.contains(E)) return;
    const u = y.querySelectorAll("[data-ln-editor-action]");
    for (let v = 0; v < u.length; v++) {
      const h = u[v], A = h.getAttribute("data-ln-editor-action");
      let S = !1;
      if (p[A])
        try {
          S = document.queryCommandState(p[A]);
        } catch {
        }
      else if (f[A]) {
        const C = m(this._surface);
        S = C && C.toLowerCase() === f[A];
      } else if (a[A])
        try {
          S = document.queryCommandState(a[A]);
        } catch {
        }
      else A === "link" && (S = !!_(w.anchorNode, "A", this._surface));
      if (s(A)) {
        const C = String(S);
        h.getAttribute("aria-pressed") !== C && h.setAttribute("aria-pressed", C);
      }
      S ? h.classList.contains("ln-editor-active") || h.classList.add("ln-editor-active") : h.classList.contains("ln-editor-active") && h.classList.remove("ln-editor-active");
    }
  }, o.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, o.prototype.setHTML = function(y) {
    this._surface && (this._surface.innerHTML = y, this._syncToTextarea(), x(this.dom, "ln-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const y = this.dom.querySelector('[role="toolbar"]');
    y && (y.removeEventListener("mousedown", this._onMousedownToolbar), y.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ln-editor:set-content", this._onSetContent);
    const w = this._textarea ? this._textarea.form : null;
    if (w && this._onFormReset && w.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ln-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const E = this.dom.querySelector(".ln-editor__link-popover");
      E && E.remove();
    }
    delete this.dom[e];
  };
  function m(y) {
    const w = window.getSelection();
    if (!w || w.rangeCount === 0) return null;
    let E = w.anchorNode;
    if (!E) return null;
    for (; E && E !== y; ) {
      if (E.nodeType === 1) {
        const u = E.tagName;
        if (u === "H2" || u === "H3" || u === "H4" || u === "BLOCKQUOTE" || u === "PRE" || u === "P")
          return u;
      }
      E = E.parentNode;
    }
    return null;
  }
  function _(y, w, E) {
    for (; y && y !== E; ) {
      if (y.nodeType === 1 && y.tagName === w)
        return y;
      y = y.parentNode;
    }
    return null;
  }
  function b(y, w) {
    w.preventDefault();
    let E = "";
    if (w.clipboardData && (E = w.clipboardData.getData("text/html"), !E)) {
      const v = w.clipboardData.getData("text/plain");
      v && (E = v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), E = "<p>" + E + "</p>");
    }
    if (!E) return;
    const u = g(E);
    u && document.execCommand("insertHTML", !1, u);
  }
  function g(y) {
    const w = document.createElement("div");
    return w.innerHTML = y, d(w), w.innerHTML;
  }
  function d(y) {
    const w = Array.from(y.childNodes);
    for (let E = 0; E < w.length; E++) {
      const u = w[E];
      if (u.nodeType !== 3) {
        if (u.nodeType !== 1) {
          y.removeChild(u);
          continue;
        }
        if (l[u.tagName]) {
          const v = Array.from(u.attributes);
          for (let h = 0; h < v.length; h++) {
            const A = v[h].name;
            if (u.tagName === "A" && A === "href") {
              const S = u.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(S) || u.removeAttribute("href");
            } else
              u.removeAttribute(A);
          }
          u.tagName === "A" && u.setAttribute("rel", "noopener noreferrer"), d(u);
        } else {
          for (; u.firstChild; )
            y.insertBefore(u.firstChild, u);
          y.removeChild(u);
        }
      }
    }
  }
  function r(y, w) {
    if (!(w.ctrlKey || w.metaKey)) return;
    let E = null;
    switch (w.key.toLowerCase()) {
      case "b":
        E = "bold";
        break;
      case "i":
        E = "italic";
        break;
      case "u":
        E = "underline";
        break;
      case "k":
        E = "link";
        break;
    }
    E && (w.preventDefault(), y._execAction(E));
  }
  function i(y) {
    const w = window.getSelection();
    if (!w || w.rangeCount === 0) return;
    const E = _(w.anchorNode, "A", y._surface), u = w.getRangeAt(0).cloneRange();
    y._closeLinkPopover && y._closeLinkPopover();
    const v = it(y.dom, "ln-editor-link-popover", "ln-editor");
    if (!v) return;
    const h = v.firstElementChild;
    if (!h) return;
    const A = h.querySelector('input[type="url"]'), S = h.querySelector('[data-ln-editor-action="confirm-link"]'), C = h.querySelector('[data-ln-editor-action="cancel-link"]');
    E && (A.value = E.getAttribute("href") || "");
    const T = y.dom.querySelector('[role="toolbar"]');
    T ? T.after(h) : y.dom.insertBefore(h, y._surface), A.focus();
    function k() {
      const H = window.getSelection();
      H.removeAllRanges(), H.addRange(u);
    }
    function I() {
      document.removeEventListener("mousedown", F), y._closeLinkPopover = null, h.remove();
    }
    function q() {
      const H = A.value.trim();
      if (I(), k(), y._surface.focus(), H)
        if (E)
          E.setAttribute("href", H), E.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea(), x(y.dom, "ln-editor:changed", {
            html: y._textarea.value,
            target: y.dom
          });
        else {
          document.execCommand("createLink", !1, H);
          const U = window.getSelection();
          if (U && U.anchorNode) {
            const j = _(U.anchorNode, "A", y._surface);
            j && (j.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea());
          }
        }
      else E && document.execCommand("unlink", !1, null);
    }
    function R() {
      I(), k(), y._surface.focus();
    }
    function O() {
      I();
    }
    function F(H) {
      const U = y.dom.contains(H.target) && H.target.closest('[data-ln-editor-action="link"]');
      !h.contains(H.target) && !U && O();
    }
    y._closeLinkPopover = I, S.addEventListener("click", q), C.addEventListener("click", R), A.addEventListener("keydown", function(H) {
      H.key === "Enter" ? (H.preventDefault(), q()) : H.key === "Escape" && (H.preventDefault(), R());
    }), document.addEventListener("mousedown", F);
  }
  B(t, e, o, "ln-editor", {
    attributes: n
  });
})();
(function() {
  const t = "lnFill";
  if (window[t] !== void 0) return;
  const e = { lnFillForm: !0, lnFillStore: !0 };
  function n(p) {
    const f = {}, a = p.dataset;
    for (const c in a) {
      if (!c.startsWith("lnFill") || e[c]) continue;
      const s = c.slice(6);
      s && (f[s.charAt(0).toLowerCase() + s.slice(1)] = a[c]);
    }
    return f;
  }
  function l(p, f) {
    const a = window.CSS && CSS.escape ? CSS.escape(f) : f, c = document.querySelectorAll('[data-ln-fill-id="' + a + '"]');
    if (c.length === 0) return null;
    for (let s = 0; s < c.length; s++) {
      const o = c[s].getAttribute("data-ln-fill-form");
      if (o) {
        const m = document.getElementById(o);
        if (m && p.contains(m)) return c[s];
      }
    }
    return c[0];
  }
  document.addEventListener("click", function(p) {
    if (p.ctrlKey || p.metaKey || p.button === 1) return;
    const f = p.target.closest("[data-ln-fill-form]");
    if (!f) return;
    const a = f.getAttribute("data-ln-fill-form"), c = document.getElementById(a);
    if (!c) return;
    const s = n(f), o = Object.keys(s).length > 0;
    window.lnCore.lnFill(c, o ? s : null);
  }), document.addEventListener("ln-fill:request", function(p) {
    const f = p.detail;
    if (!f) return;
    const a = p.target, c = f.id;
    if (c == null) {
      window.lnCore.lnFill(a, null);
      return;
    }
    const s = l(a, c);
    if (!s) return;
    const o = n(s);
    window.lnCore.lnFill(a, o);
  }), window[t] = !0;
})();
function Io(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", l = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${l}+`, "g"), n).replace(new RegExp(`^${l}+|${l}+$`, "g"), "");
}
(function() {
  const t = "data-ln-slug-from", e = "lnSlug";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-slug-from": { prop: "sourceName", type: "string", read: V, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, l = Y(n), p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function f(a) {
    if (a.tagName !== "INPUT")
      return console.warn("[ln-slug] Can only be applied to <input>, got:", a.tagName), this;
    const c = a.form;
    if (!c)
      return console.warn("[ln-slug] Slug input is not inside a <form>:", a), this;
    X(this, a, l);
    const s = c.elements[this.sourceName];
    if (!s)
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" not found in form:', a), this;
    if (typeof s.addEventListener != "function")
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', a), this;
    this.dom = a, this.form = c, this.source = s, this._pristine = a.value === "", this._mirroring = !1;
    const o = this;
    return Xe(a, p, {
      get: function() {
        return p.get.call(a);
      },
      set: function(m) {
        p.set.call(a, m), o._mirroring || (o._pristine = m === "" || m === null || m === void 0);
      }
    }), this._onSource = function() {
      o._pristine && o._mirror();
    }, this._onSlug = function() {
      o._mirroring || (o._pristine = o.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        o._pristine = o.dom.value === "";
      }, 0);
    }, s.addEventListener("input", this._onSource), a.addEventListener("input", this._onSlug), c.addEventListener("reset", this._onFormReset), this._pristine && s.value && s.value.trim() !== "" && this._mirror(), this;
  }
  f.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = Io(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", p), delete this.dom[e]);
  }, B(t, e, f, "ln-slug", {
    attributes: n
  });
})();
function qo(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), l = t.getTime(), p = Math.floor((l - n) / 1e3), f = Math.abs(p);
  return f < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : f < 60 ? { value: p, unit: "second", isOlderThanMonth: !1 } : f < 3600 ? { value: Math.round(p / 60), unit: "minute", isOlderThanMonth: !1 } : f < 86400 ? { value: Math.round(p / 3600), unit: "hour", isOlderThanMonth: !1 } : f < 604800 ? { value: Math.round(p / 86400), unit: "day", isOlderThanMonth: !1 } : f < 2592e3 ? { value: Math.round(p / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(p / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function ce(t, e, n = /* @__PURE__ */ new Date()) {
  switch (t) {
    case "full":
      return { dateStyle: "long", timeStyle: "short" };
    case "date":
      return { dateStyle: "medium" };
    case "time":
      return { timeStyle: "short" };
    case "short":
    default: {
      const l = { month: "short", day: "numeric" };
      return e && e.getFullYear() !== n.getFullYear() && (l.year = "numeric"), l;
    }
  }
}
(function() {
  const t = "data-ln-time", e = "lnTime";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: A, description: "Time format style preset or activator" },
    "data-ln-time-locale": { type: "string", effect: A, description: "BCP 47 language tag override for time formatting" }
  }, l = {}, p = {};
  function f(T) {
    return T.getAttribute("data-ln-time-locale") || tt(T);
  }
  function a(T, k) {
    const I = (T || "") + "|" + JSON.stringify(k);
    return l[I] || (l[I] = new Intl.DateTimeFormat(T, k)), l[I];
  }
  function c(T) {
    const k = T || "";
    return p[k] || (p[k] = new Intl.RelativeTimeFormat(T, { numeric: "auto", style: "narrow" })), p[k];
  }
  const s = /* @__PURE__ */ new Set();
  let o = null;
  function m() {
    o || (o = setInterval(b, 6e4));
  }
  function _() {
    o && (clearInterval(o), o = null);
  }
  function b() {
    for (const T of s) {
      if (!document.body.contains(T.dom)) {
        s.delete(T);
        continue;
      }
      w(T);
    }
    s.size === 0 && _();
  }
  function g(T, k) {
    const I = Tt(k), q = (k || "").toLowerCase().split("-")[0], R = a(k, ce("full", T)), O = R.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (I && O !== q && I.monthsLong) {
      const F = I.monthsLong[T.getMonth()], H = T.getDate(), U = T.getFullYear(), j = String(T.getHours()).padStart(2, "0"), $ = String(T.getMinutes()).padStart(2, "0");
      return `${H} ${F} ${U}, ${j}:${$}`;
    }
    return R.format(T);
  }
  function d(T, k) {
    const I = ce("short", T), q = Tt(k), R = (k || "").toLowerCase().split("-")[0], O = a(k, I), F = O.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (q && F !== R && q.monthsShort) {
      const H = q.monthsShort[T.getMonth()], U = T.getDate(), j = I.year ? " " + T.getFullYear() : "";
      return `${U} ${H}${j}`;
    }
    return O.format(T);
  }
  function r(T, k) {
    return a(k, ce("date", T)).format(T);
  }
  function i(T, k) {
    return a(k, ce("time", T)).format(T);
  }
  function y(T, k) {
    const I = qo(T);
    return I.isOlderThanMonth ? d(T, k) : c(k).format(I.value, I.unit);
  }
  function w(T) {
    const k = T.dom.getAttribute("datetime");
    if (!k) return;
    const I = ot(k);
    if (!I) return;
    const q = T.dom.getAttribute(t) || "short", R = f(T.dom);
    let O;
    switch (q) {
      case "relative":
        O = y(I, R);
        break;
      case "full":
        O = g(I, R);
        break;
      case "date":
        O = r(I, R);
        break;
      case "time":
        O = i(I, R);
        break;
      default:
        O = d(I, R);
        break;
    }
    T._formattedText = O, T.dom.textContent !== O && (T.dom.textContent = O), q !== "full" && (T.dom.title = g(I, R));
  }
  const E = /* @__PURE__ */ new Set();
  let u = !1;
  function v() {
    Ut(), !u && (u = !0, document.addEventListener("ln-core:locale-change", function() {
      E.forEach(function(T) {
        w(T);
      });
    }));
  }
  function h(T) {
    return this.dom = T, E.add(this), v(), w(this), T.getAttribute(t) === "relative" && (s.add(this), m()), this;
  }
  h.prototype.render = function() {
    w(this);
  }, h.prototype.destroy = function() {
    E.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && _(), delete this.dom[e];
  };
  function A(T) {
    const k = T[e];
    if (!k) return;
    T.getAttribute(t) === "relative" ? (s.add(k), m()) : (s.delete(k), s.size === 0 && _()), w(k);
  }
  function S(T) {
    T.nodeType === 1 && T.hasAttribute && T.hasAttribute(t) && T[e] && w(T[e]);
  }
  function C(T) {
    const k = T[e];
    k && T.textContent !== k._formattedText && w(k);
  }
  B(t, e, h, "ln-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: A,
    onSubtreeChange: C,
    onInit: S
  });
})();
function Ro(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: l, direction: p } = e, f = p === "desc", a = t.map((s) => s ? s[l] : void 0), c = _e(a);
  return [...t].sort((s, o) => {
    const m = s ? s[l] : void 0, _ = o ? o[l] : void 0, b = be(m, _, c, n);
    return f ? -b : b;
  });
}
function Hi(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((l) => Array.isArray(e[l]) && e[l].length > 0);
  return n.length ? t.filter((l) => l ? n.every((p) => an(l[p], e[p])) : !1) : t;
}
function Do(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const l = Be(e);
  return l.length ? t.filter((p) => p ? l.every(
    (f) => n.some((a) => {
      const c = p[a];
      return c != null && pi(String(c), [f]);
    })
  ) : !1) : t;
}
function Oo(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const l = t.map((f) => f && f[e] != null ? parseFloat(f[e]) : NaN).filter((f) => Number.isFinite(f)), p = l.reduce((f, a) => f + a, 0);
  return n === "sum" ? p : n === "avg" && l.length ? p / l.length : 0;
}
function No(t, e = {}, n = [], l) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const p = t.length;
  let f = t;
  e.filters && (f = Hi(f, e.filters)), e.search && (f = Do(f, e.search, n));
  const a = f.length;
  if (e.sort && (f = Ro(f, e.sort, l)), e.offset || e.limit) {
    const c = e.offset || 0, s = e.limit || f.length;
    f = f.slice(c, c + s);
  }
  return { records: f, total: p, filtered: a };
}
function Mo(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const l = { ...n };
    for (const [p, f] of Object.entries(e))
      if (typeof f == "function")
        try {
          l[p] = f(n);
        } catch {
          l[p] = void 0;
        }
    return l;
  });
}
function Fo(t, e, n, l = "_meta") {
  if (!Array.isArray(t) || !t.includes(l)) return !0;
  for (const p of Object.keys(e || {})) {
    if (!t.includes(p)) return !0;
    const f = e[p] && e[p].indexes || [], a = n && n[p] || [];
    if (f.some((c) => !a.includes(c))) return !0;
  }
  return !1;
}
function Po(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function Bo(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    return Array.isArray(n) ? n : null;
  } catch {
    return null;
  }
}
(function() {
  const t = "data-ln-data-store", e = "lnDataStore";
  if (window[e] !== void 0) return;
  function n(L, D, N) {
    const P = L.getAttribute(D);
    if (P === "never" || P === "-1") return -1;
    const M = parseInt(P, 10);
    return isNaN(M) ? N : M;
  }
  const l = {
    "data-ln-data-store": { type: "marker", effect: hn, description: "Identifies the element as a data-store definition container" },
    "data-ln-data-store-indexes": { type: "list", effect: hn, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ln-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ln-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ln-data-store-search-fields": { prop: "_searchFields", type: "list", read: Ze, description: "Record fields to index for client-side search" },
    "data-ln-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Et, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ln-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, p = Y(l), f = "ln_app_cache", a = "_meta", c = "1.0";
  let s = null, o = null;
  const m = {};
  function _(L) {
    L && L.name === "QuotaExceededError" && x(document, "ln-data-store:quota-exceeded", { error: L });
  }
  function b() {
    const L = {};
    for (const D of document.querySelectorAll(`[${t}]`)) {
      const N = D.id;
      if (N) {
        const P = D.getAttribute("data-ln-data-store-indexes") || "";
        L[N] = {
          indexes: P.split(",").map((M) => M.trim()).filter(Boolean)
        };
      }
    }
    return L;
  }
  function g() {
    return o || (o = new Promise((L) => {
      if (typeof indexedDB > "u")
        return console.warn("[ln-data-store] IndexedDB is not available in this environment"), L(null);
      const D = b(), N = Object.keys(D), P = indexedDB.open(f);
      P.onerror = () => {
        console.warn("[ln-data-store] IndexedDB open failed"), L(null);
      }, P.onsuccess = (M) => {
        const K = M.target.result, Q = Array.from(K.objectStoreNames), J = N.filter((ht) => Q.includes(ht));
        let st = {};
        if (J.length > 0) {
          const ht = K.transaction(J, "readonly");
          for (const ft of J)
            st[ft] = Array.from(ht.objectStore(ft).indexNames);
        }
        if (!Fo(Q, D, st, a))
          return d(K), s = K, L(K);
        const Yi = K.version;
        K.close();
        const re = indexedDB.open(f, Yi + 1);
        let Rt = !1, Dt = null;
        re.onblocked = () => {
          console.warn("[ln-data-store] Database upgrade blocked — waiting for other tabs to close connection"), x(document, "ln-data-store:blocked", { db: f }), Dt || (Dt = setTimeout(() => {
            Rt || (console.warn("[ln-data-store] Database upgrade timed out while blocked"), Rt = !0, o = null, L(null));
          }, 5e3));
        }, re.onerror = () => {
          Rt || (Dt && clearTimeout(Dt), Rt = !0, o = null, console.warn("[ln-data-store] Database upgrade failed"), L(null));
        }, re.onupgradeneeded = (ht) => {
          const ft = ht.target.result, Ji = ht.target.transaction;
          ft.objectStoreNames.contains(a) || ft.createObjectStore(a, { keyPath: "key" });
          for (const zt of N)
            if (ft.objectStoreNames.contains(zt)) {
              const oe = Ji.objectStore(zt);
              for (const Ot of D[zt].indexes)
                oe.indexNames.contains(Ot) || oe.createIndex(Ot, Ot, { unique: !1 });
            } else {
              const oe = ft.createObjectStore(zt, { keyPath: "id" });
              for (const Ot of D[zt].indexes)
                oe.createIndex(Ot, Ot, { unique: !1 });
            }
        }, re.onsuccess = (ht) => {
          if (Rt) {
            ht.target.result && ht.target.result.close();
            return;
          }
          Dt && clearTimeout(Dt), Rt = !0;
          const ft = ht.target.result;
          d(ft), s = ft, L(ft);
        };
      };
    }), o);
  }
  function d(L) {
    L.onversionchange = () => {
      L.close(), s = null, o = null;
    };
  }
  function r() {
    return s ? Promise.resolve(s) : (o = null, g());
  }
  async function i(L) {
    if (!Nt() || !L) return L;
    const D = { ...L }, N = D.id, P = await yr(D);
    return !P || !P.encrypted ? L : {
      ...P,
      id: N
    };
  }
  async function y(L) {
    return !L || !L.encrypted || !Nt() ? L : vr(L, { silent: !0 });
  }
  const w = (L, D) => r().then((N) => N ? N.transaction(L, D).objectStore(L) : null);
  function E(L) {
    return new Promise((D, N) => {
      L.onsuccess = () => D(L.result), L.onerror = () => {
        _(L.error), N(L.error);
      };
    });
  }
  const u = (L) => w(L, "readonly").then((D) => D ? E(D.getAll()) : []).then((D) => Nt() ? Promise.all(D.map((N) => y(N))) : D), v = (L) => {
    if (typeof L == "string" && L.trim() !== "" && !isNaN(Number(L))) return Number(L);
    if (typeof L == "number") return String(L);
  }, h = (L, D) => w(L, "readonly").then((N) => N ? E(N.get(D)).then((P) => {
    if (P !== void 0) return P;
    const M = v(D);
    return M === void 0 ? null : E(N.get(M));
  }) : null).then((N) => N ? y(N) : null), A = (L, D) => (Nt() ? i(D) : Promise.resolve(D)).then((P) => w(L, "readwrite").then((M) => M ? E(M.put(P)) : null)), S = (L, D) => w(L, "readwrite").then((N) => N ? E(N.delete(D)).then(() => {
    if (typeof D == "string" && D.trim() !== "" && !isNaN(Number(D)))
      return E(N.delete(Number(D)));
    if (typeof D == "number")
      return E(N.delete(String(D)));
  }) : null), C = (L) => w(L, "readwrite").then((D) => D ? E(D.clear()) : null), T = (L) => w(L, "readonly").then((D) => D ? E(D.count()) : 0), k = (L) => w(a, "readonly").then((D) => D ? E(D.get(L)) : null), I = (L, D) => w(a, "readwrite").then((N) => {
    if (N)
      return D.key = L, E(N.put(D));
  });
  function q(L) {
    return this.dom = L, this._name = L.id, this._name || console.warn("[ln-data-store] missing id — the store cannot be addressed", L), X(this, L, p), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._mutationChain = Promise.resolve(), m[this._name] = this, R(this), this.ready = G(this), this;
  }
  function R(L) {
    L._handlers = {
      create: (D) => O(L, "create", D.detail, () => H(L, D.detail)),
      update: (D) => O(L, "update", D.detail, () => U(L, D.detail)),
      delete: (D) => O(L, "delete", D.detail, () => j(L, D.detail)),
      "bulk-delete": (D) => O(L, "bulk-delete", D.detail, () => $(L, D.detail)),
      "sync-failed": (D) => {
        L.isSyncing = !1, x(L.dom, "ln-data-store:sync-error", {
          store: L._name,
          error: D.detail && D.detail.error,
          status: D.detail && D.detail.status
        });
      }
    };
    for (const [D, N] of Object.entries(L._handlers))
      L.dom.addEventListener(`ln-data-store:request-${D}`, N);
  }
  function O(L, D, N, P) {
    const M = N && N.requestId;
    return L._mutationChain = L._mutationChain.then(() => L.ready).then(() => L._population).then(() => {
      if (L.initializationError) throw L.initializationError;
      return P();
    }).catch((K) => et(L, D, M, K)), L._mutationChain;
  }
  function F(L) {
    return T(L._name).then((D) => (L.totalCount = D, L.hasCache = !0, L.isLoaded = !0, L.canServe = !0, I(L._name, {
      schema_version: c,
      last_synced_at: L.lastSyncedAt,
      has_cache: !0,
      record_count: L.totalCount
    })));
  }
  function H(L, { tempId: D, data: N = {}, requestId: P } = {}) {
    const M = { ...N, id: D };
    return A(L._name, M).then(() => F(L)).then(() => {
      x(L.dom, "ln-data-store:created", { store: L._name, record: M, tempId: D, requestId: P });
    });
  }
  function U(L, { id: D, data: N = {}, requestId: P } = {}) {
    return h(L._name, D).then((M) => {
      if (!M) throw new Error(`Record not found: ${D}`);
      const K = M.id, Q = { ...M, ...N, id: K }, J = N.id, st = J !== void 0 && J !== K;
      return (st ? ji(L._name, K, { ...Q, id: J }) : A(L._name, Q)).then(() => F(L)).then(() => {
        x(L.dom, "ln-data-store:updated", { store: L._name, record: st ? { ...Q, id: J } : Q, previous: M, requestId: P });
      });
    });
  }
  function j(L, { id: D, requestId: N } = {}) {
    return h(L._name, D).then((P) => {
      if (!P) {
        x(L.dom, "ln-data-store:deleted", { store: L._name, id: D, requestId: N, missing: !0 });
        return;
      }
      const M = P.id;
      return S(L._name, M).then(() => F(L)).then(() => {
        x(L.dom, "ln-data-store:deleted", { store: L._name, id: M, requestId: N });
      });
    });
  }
  function $(L, { ids: D = [], requestId: N } = {}) {
    return D.length ? Promise.all(D.map((P) => h(L._name, P))).then((P) => {
      const M = P.filter(Boolean).map((K) => K.id);
      return un(L._name, M).then(() => F(L)).then(() => {
        x(L.dom, "ln-data-store:deleted", { store: L._name, ids: M, requestId: N });
      });
    }) : (x(L.dom, "ln-data-store:deleted", { store: L._name, ids: [], requestId: N }), Promise.resolve());
  }
  function et(L, D, N, P) {
    console.error("[ln-data-store] " + D + " failed:", P), x(L.dom, "ln-data-store:mutation-error", {
      store: L._name,
      action: D,
      requestId: N,
      error: P
    });
  }
  function Z(L) {
    let D = null;
    const N = L.dom.getAttribute("data-ln-data-store-seed");
    if (N && (D = document.getElementById(N), !D))
      try {
        D = document.querySelector(N);
      } catch {
      }
    return D || (D = L.dom.querySelector('script[type="application/json"]') || L.dom.querySelector("script")), D && D.textContent ? Bo(D.textContent) : null;
  }
  function G(L) {
    const D = Z(L);
    return L._seedRecords = D, L._population = Promise.resolve(), D ? (L.lastSyncedAt = Math.floor(Date.now() / 1e3), L.totalCount = D.length, L.hasCache = !0, L.isLoaded = !0, L.canServe = !0, L.isInitialized = !0, setTimeout(() => {
      x(L.dom, "ln-data-store:ready", { store: L._name, count: L.totalCount, source: "seed" }), x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !0, lastSyncedAt: L.lastSyncedAt, count: L.totalCount, source: "seed" });
    }, 0), L._population = W(L, D), L._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : g().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return k(L._name);
    }).then((N) => {
      if (L.initializationError = null, N && N.schema_version === c)
        L.lastSyncedAt = N.last_synced_at || null, L.totalCount = N.record_count || 0, L.hasCache = N.has_cache === !0 || L.totalCount > 0, L.hasCache && (L.isLoaded = !0, L.canServe = !0, x(L.dom, "ln-data-store:ready", { store: L._name, count: L.totalCount, source: "cache" })), L.isInitialized = !0, x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: L.hasCache, lastSyncedAt: L.lastSyncedAt, count: L.totalCount });
      else {
        if (N && N.schema_version !== c)
          return C(L._name).then(() => I(L._name, { schema_version: c, last_synced_at: null, has_cache: !1, record_count: 0 })).then(() => {
            L.isInitialized = !0, L.hasCache = !1, x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !1, lastSyncedAt: null, count: 0 });
          });
        L.isInitialized = !0, L.hasCache = !1, x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !1, lastSyncedAt: null, count: 0 });
      }
    }).catch((N) => (L.isInitialized = !0, L.isLoaded = !1, L.canServe = !1, L.hasCache = !1, L.isSyncing = !1, L.initializationError = N, x(L.dom, "ln-data-store:initialization-error", { store: L._name, error: N }), { ok: !1, error: N }));
  }
  function W(L, D) {
    return g().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return C(L._name).then(() => ve(L._name, D)).then(() => I(L._name, {
        schema_version: c,
        last_synced_at: L.lastSyncedAt,
        has_cache: !0,
        record_count: L.totalCount
      }));
    }).then(() => {
      L._seedRecords = null;
    });
  }
  function St(L) {
    L.isSyncing = !0, x(L.dom, "ln-data-store:request-remote-sync", { since: L.lastSyncedAt });
  }
  function ve(L, D) {
    return r().then((N) => N ? (Nt() ? Promise.all(D.map((M) => i(M))) : Promise.resolve(D)).then((M) => new Promise((K, Q) => {
      const J = N.transaction(L, "readwrite"), st = J.objectStore(L);
      M.forEach((qt) => st.put(qt)), J.oncomplete = () => K(), J.onerror = () => {
        _(J.error), Q(J.error);
      };
    })) : void 0);
  }
  function un(L, D) {
    return r().then((N) => {
      if (N)
        return new Promise((P, M) => {
          const K = N.transaction(L, "readwrite"), Q = K.objectStore(L);
          D.forEach((J) => {
            Q.delete(J), typeof J == "string" && J.trim() !== "" && !isNaN(Number(J)) ? Q.delete(Number(J)) : typeof J == "number" && Q.delete(String(J));
          }), K.oncomplete = () => P(), K.onerror = () => M(K.error);
        });
    });
  }
  function ji(L, D, N) {
    return (Nt() ? i(N) : Promise.resolve(N)).then((M) => r().then((K) => {
      if (K)
        return new Promise((Q, J) => {
          const st = K.transaction(L, "readwrite"), qt = st.objectStore(L);
          qt.put(M), qt.delete(D), st.oncomplete = () => Q(), st.onerror = () => {
            _(st.error), J(st.error);
          };
        });
    }));
  }
  const Wi = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function Vi(L, D, N) {
    return Oo(L, D, N);
  }
  function we(L, D) {
    return Mo(D, L.presenters && L.presenters.computed);
  }
  function $i(L, D, N) {
    return No(D, N, L._searchFields, Wi);
  }
  const Ae = (L) => L._seedRecords ? Promise.resolve(L._seedRecords) : u(L._name), Gi = (L, D) => {
    if (!L._seedRecords) return h(L._name, D);
    const N = v(D), P = L._seedRecords.find((M) => M.id === D) || (N === void 0 ? null : L._seedRecords.find((M) => M.id === N));
    return Promise.resolve(P || null);
  };
  function fn(L) {
    L._seedRecords = null, L._population = Promise.resolve();
  }
  q.prototype.getAll = function(L = {}) {
    const D = this;
    return Ae(D).then((N) => {
      const P = $i(D, N, L);
      return {
        data: we(D, P.records),
        total: P.total,
        filtered: P.filtered
      };
    });
  }, q.prototype.getById = function(L) {
    return Gi(this, L).then((D) => D ? we(this, [D])[0] : null);
  }, q.prototype.count = function(L) {
    return !(L && Object.keys(L).length > 0) && !this._seedRecords ? T(this._name) : Ae(this).then((N) => Hi(N, L).length);
  }, q.prototype.aggregate = function(L, D) {
    return Ae(this).then((N) => Vi(N, L, D));
  }, q.prototype.setPresenters = function(L) {
    this.presenters = L;
  }, Object.defineProperty(q.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), q.prototype.applySync = function(L, D, N, P) {
    P = P || {};
    const M = this;
    let K = M._population.then(() => r()).then((Q) => {
      if (!Q) throw new Error("IndexedDB unavailable");
    });
    return L.length > 0 && (K = K.then(() => ve(M._name, L))), D.length > 0 && (K = K.then(() => un(M._name, D))), K.then(() => T(M._name)).then((Q) => (M.totalCount = P.total !== void 0 ? P.total : Q, M.hasCache = !0, I(M._name, {
      schema_version: c,
      last_synced_at: N,
      has_cache: !0,
      record_count: M.totalCount
    }))).then(() => {
      const Q = !M.isLoaded;
      return M.isLoaded = !0, M.canServe = !0, M.isSyncing = !1, M.lastSyncedAt = N, Q ? (x(M.dom, "ln-data-store:loaded", { store: M._name, count: M.totalCount, meta: P }), x(M.dom, "ln-data-store:ready", { store: M._name, count: M.totalCount, source: "server", meta: P })) : x(M.dom, "ln-data-store:synced", {
        store: M._name,
        added: L.length,
        deleted: D.length,
        changed: !0,
        meta: P
      }), { ok: !0 };
    }).catch((Q) => {
      M.isSyncing = !1;
      const J = Q && Q.message ? Q.message : String(Q);
      return console.error("[ln-data-store] applySync failed:", Q), x(M.dom, "ln-data-store:sync-error", {
        store: M._name,
        error: J
      }), Po(Q);
    });
  }, q.prototype.applyQuery = function(L, D) {
    D = D || {};
    const N = this;
    let P = N._population.catch(() => {
    });
    return L.length > 0 && (P = P.then(() => ve(N._name, L))), P.then(() => T(N._name)).then((M) => (N.totalCount = D.total !== void 0 ? D.total : M, L.length > 0 && (N.canServe = !0), we(N, L))).catch((M) => (console.error("[ln-data-store] applyQuery failed:", M), []));
  }, q.prototype.forceSync = function() {
    this.isSyncing || St(this);
  }, q.prototype.fullReload = function() {
    const L = this;
    return L._population.catch(() => {
    }).then(() => C(L._name)).then(() => I(L._name, {
      schema_version: c,
      last_synced_at: null,
      has_cache: !1,
      record_count: 0
    })).then(() => {
      fn(L), L.isLoaded = !1, L.hasCache = !1, L.lastSyncedAt = null, L.totalCount = 0, St(L);
    });
  }, q.prototype.destroy = function() {
    if (this._handlers) {
      for (const [L, D] of Object.entries(this._handlers))
        this.dom.removeEventListener(`ln-data-store:request-${L}`, D);
      this._handlers = null;
    }
    delete m[this._name], delete this.dom[e];
  };
  function Qi() {
    return Promise.all(Object.values(m).map((L) => L._population.catch(() => {
    }))).then(() => r()).then((L) => {
      if (!L) return;
      const D = Array.from(L.objectStoreNames);
      return new Promise((N, P) => {
        const M = L.transaction(D, "readwrite");
        D.forEach((K) => M.objectStore(K).clear()), M.oncomplete = () => N(), M.onerror = () => P(M.error);
      });
    }).then(() => {
      Object.values(m).forEach((L) => {
        fn(L), L.isLoaded = !1, L.canServe = !1, L.isInitialized = !1, L.initializationError = null, L.hasCache = !1, L.isSyncing = !1, L.lastSyncedAt = null, L.totalCount = 0;
      });
    });
  }
  const Xi = "data-ln-data-store-frozen";
  function hn(L, D) {
    L.setAttribute(Xi, D);
  }
  B(t, e, q, "ln-data-store", {
    attributes: l
  }), window[e].clearAll = Qi, window[e].init = window[e], window[e].setStorageKey = yn, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.setStorageKey = yn);
})();
const Ho = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Ct(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const l = String(e);
    return n === 0 ? l.replace(/\/+$/, "") : l.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function Uo(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, Ho);
  if (e && typeof e == "object")
    for (const p in e)
      e[p] !== void 0 && e[p] !== null && e[p] !== "" && (n[p] = e[p]);
  const l = new URLSearchParams();
  return t.search && l.append(n.search, t.search), t.offset != null && l.append(n.offset, t.offset), t.limit != null && l.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (l.append(n.sortField, t.sort.field), l.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((p) => {
    const f = t.filters[p];
    Array.isArray(f) && f.length > 0 && l.append(p, f.join(","));
  }), l.toString();
}
function zo(t, e, n) {
  let l = Ct(t, e);
  return n && (l += (l.indexOf("?") !== -1 ? "&" : "?") + n), l;
}
function Fn(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ln-api-connector", e = "lnApiConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  function l(g) {
    const d = g[e];
    d && d.refreshConfig();
  }
  function p(g) {
    return g.getAttribute("data-ln-api-path") || g.getAttribute("data-ln-api-endpoint") || "";
  }
  const f = {
    "data-ln-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ln-api-base-url": { prop: "baseUrl", read: V, type: "string", fallback: "", effect: l, description: "Base URL endpoint for API requests" },
    "data-ln-api-path": { prop: "path", read: p, type: "string", fallback: "", effect: l, description: "Resource path appended to base URL" },
    "data-ln-api-endpoint": { read: p, type: "string", fallback: "", effect: l, description: "Alias for data-ln-api-path" },
    "data-ln-api-headers": { prop: "rawHeaders", read: V, type: "json", fallback: null, effect: l, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ln-api-param-offset": { effect: l, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ln-api-param-limit": { effect: l, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ln-api-param-search": { effect: l, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ln-api-param-sort-field": { effect: l, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ln-api-param-sort-dir": { effect: l, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ln-api-connector-query-debounce": { effect: l, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, a = Y(f);
  function c(g) {
    return g.ok ? g.status === 204 ? null : g.json() : g.json().catch(() => null).then((d) => {
      const r = new Error("HTTP " + g.status + ": " + g.statusText);
      throw r.status = g.status, r.data = d, r;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let o = 0;
  function m(g, d) {
    return !g || d == null ? g || "query" : (s.has(g) || s.set(g, ++o), "page:" + s.get(g) + ":" + d);
  }
  function _(g) {
    return this.dom = g, X(this, g, a), g[e] = this, g[n] = this, this.namespace = "ln-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, b(this), this;
  }
  _.prototype.refreshConfig = function() {
    const g = this.dom;
    this.credentials = "same-origin", this.headers = jn(this.rawHeaders);
    const d = {}, r = g.getAttribute("data-ln-api-param-offset");
    r && (d.offset = r);
    const i = g.getAttribute("data-ln-api-param-limit");
    i && (d.limit = i);
    const y = g.getAttribute("data-ln-api-param-search");
    y && (d.search = y);
    const w = g.getAttribute("data-ln-api-param-sort-field");
    w && (d.sortField = w);
    const E = g.getAttribute("data-ln-api-param-sort-dir");
    E && (d.sortDir = E), this.paramKeys = d;
    const u = g.getAttribute("data-ln-api-connector-query-debounce");
    this.queryDebounce = u !== null ? +u : 200, x(this.dom, "ln-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, _.prototype._reqHeaders = function(g) {
    const d = Object.assign({}, this.headers);
    return !d.Accept && !d.accept && (d.Accept = "application/json"), !d["Content-Type"] && !d["content-type"] && (d["Content-Type"] = "application/json"), g && (d["X-Idempotency-Key"] = g), d;
  }, _.prototype.cancel = function(g) {
    return g && this._inflight.has(g) ? (this._inflight.get(g).abort(), this._inflight.delete(g), !0) : !1;
  }, _.prototype.fetchDelta = function(g, d) {
    const r = this;
    let i = Ct(r.baseUrl, r.path);
    g != null && g !== "" && (i += (i.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(g));
    const y = d || "sync";
    r._inflight.has(y) && r._inflight.get(y).abort();
    const w = new AbortController();
    return r._inflight.set(y, w), window.fetch(i, {
      method: "GET",
      headers: r._reqHeaders(),
      credentials: r.credentials,
      signal: w.signal
    }).then(c).finally(function() {
      r._inflight.get(y) === w && r._inflight.delete(y);
    });
  }, _.prototype.query = function(g, d) {
    const r = this, i = Uo(g, r.paramKeys), y = zo(r.baseUrl, r.path, i), w = m(d, g && g.offset);
    r._inflight.has(w) && r._inflight.get(w).abort();
    const E = new AbortController();
    return r._inflight.set(w, E), window.fetch(y, {
      method: "GET",
      headers: r._reqHeaders(),
      credentials: r.credentials,
      signal: E.signal
    }).then(c).finally(function() {
      r._inflight.get(w) === E && r._inflight.delete(w);
    });
  }, _.prototype.create = function(g, d, r) {
    const i = this;
    return window.fetch(Ct(i.baseUrl, d || i.path), {
      method: "POST",
      headers: i._reqHeaders(r),
      credentials: i.credentials,
      body: JSON.stringify(g)
    }).then(c);
  }, _.prototype.update = function(g, d, r, i, y) {
    const w = this;
    r != null && (d = Object.assign({}, d, { expected_version: r }));
    const E = i ? Ct(w.baseUrl, i) : Ct(w.baseUrl, w.path, g);
    return window.fetch(E, {
      method: "PUT",
      headers: w._reqHeaders(y),
      credentials: w.credentials,
      body: JSON.stringify(d)
    }).then(c);
  }, _.prototype.delete = function(g, d, r) {
    const i = this;
    return window.fetch(Ct(i.baseUrl, d || i.path, g), {
      method: "DELETE",
      headers: i._reqHeaders(r),
      credentials: i.credentials
    }).then(c);
  }, _.prototype.bulkDelete = function(g, d, r) {
    const i = this;
    return window.fetch(Ct(i.baseUrl, d || i.path, "bulk-delete"), {
      method: "DELETE",
      headers: i._reqHeaders(r),
      credentials: i.credentials,
      body: JSON.stringify({ ids: g })
    }).then(c);
  };
  function b(g) {
    g._handlers = {
      sync: function(d) {
        const r = d.detail || {}, i = r.meta && r.meta.targetEl ? r.meta.targetEl : null;
        g.fetchDelta(r.since, i).then(function(y) {
          x(g.dom, "ln-api-connector:fetched", { data: y, since: r.since, meta: r.meta || null });
        }).catch(function(y) {
          y && y.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "sync",
            error: y.message,
            status: y.status || 0,
            data: y.data || null,
            since: r.since,
            meta: r.meta || null
          });
        });
      },
      query: function(d) {
        const r = d.detail || {}, i = r.query || r, y = r.meta && r.meta.targetEl ? r.meta.targetEl : null, w = m(y, i.offset), E = g.queryDebounce;
        function u(h, A, S) {
          g.query(A, S).then(function(C) {
            const T = C || {};
            x(g.dom, "ln-api-connector:fetched", {
              data: T.data || (Array.isArray(T) ? T : []),
              total: T.total,
              filtered: T.filtered,
              offset: A.offset,
              queryGen: A.queryGen,
              meta: h.meta || null
            });
          }).catch(function(C) {
            C && C.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
              action: "query",
              error: C.message,
              status: C.status || 0,
              data: C.data || null,
              meta: h.meta || null
            });
          });
        }
        if (E === 0) {
          u(r, i, y);
          return;
        }
        g._queryTimers.has(w) && clearTimeout(g._queryTimers.get(w));
        const v = setTimeout(function() {
          g._queryTimers.delete(w), u(r, i, y);
        }, E);
        g._queryTimers.set(w, v);
      },
      cancel: function(d) {
        const r = d.detail || {}, i = r.meta && r.meta.targetEl ? r.meta.targetEl : r.targetEl || r.key;
        i && g.cancel(i);
      },
      create: function(d) {
        const r = d.detail || {};
        g.create(r.data, r.url, r.idempotencyKey).then(function(i) {
          const y = Fn(i);
          x(g.dom, "ln-api-connector:created", {
            record: y.record,
            tempId: r.tempId,
            message: y.message,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "create",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            tempId: r.tempId,
            meta: r.meta || null
          });
        });
      },
      update: function(d) {
        const r = d.detail || {};
        g.update(r.id, r.data, r.expected_version, r.url, r.idempotencyKey).then(function(i) {
          const y = Fn(i);
          x(g.dom, "ln-api-connector:updated", {
            record: y.record,
            id: r.id,
            message: y.message,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "update",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            id: r.id,
            conflictData: i.status === 409 ? i.data : null,
            meta: r.meta || null
          });
        });
      },
      delete: function(d) {
        const r = d.detail || {};
        g.delete(r.id, r.url, r.idempotencyKey).then(function(i) {
          const y = i && i.message ? i.message : null;
          x(g.dom, "ln-api-connector:deleted", {
            response: i,
            id: r.id,
            message: y,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "delete",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            id: r.id,
            meta: r.meta || null
          });
        });
      },
      bulkDelete: function(d) {
        const r = d.detail || {};
        g.bulkDelete(r.ids, r.url, r.idempotencyKey).then(function(i) {
          const y = i && i.message ? i.message : null;
          x(g.dom, "ln-api-connector:bulk-deleted", {
            response: i,
            ids: r.ids,
            message: y,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "bulk-delete",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            ids: r.ids,
            meta: r.meta || null
          });
        });
      }
    }, g.dom.addEventListener("ln-api-connector:request-sync", g._handlers.sync), g.dom.addEventListener("ln-api-connector:request-query", g._handlers.query), g.dom.addEventListener("ln-api-connector:request-cancel", g._handlers.cancel), g.dom.addEventListener("ln-api-connector:request-create", g._handlers.create), g.dom.addEventListener("ln-api-connector:request-update", g._handlers.update), g.dom.addEventListener("ln-api-connector:request-delete", g._handlers.delete), g.dom.addEventListener("ln-api-connector:request-bulk-delete", g._handlers.bulkDelete);
  }
  _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const g = this;
    g._inflight && (g._inflight.forEach(function(d) {
      d.abort();
    }), g._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(d) {
      d && clearTimeout(d);
    }), this._queryTimers.clear()), this._handlers && (g.dom.removeEventListener("ln-api-connector:request-sync", g._handlers.sync), g.dom.removeEventListener("ln-api-connector:request-query", g._handlers.query), g.dom.removeEventListener("ln-api-connector:request-cancel", g._handlers.cancel), g.dom.removeEventListener("ln-api-connector:request-create", g._handlers.create), g.dom.removeEventListener("ln-api-connector:request-update", g._handlers.update), g.dom.removeEventListener("ln-api-connector:request-delete", g._handlers.delete), g.dom.removeEventListener("ln-api-connector:request-bulk-delete", g._handlers.bulkDelete), g._handlers = null), delete this.dom[e], delete this.dom[n];
  }, B(t, e, _, "ln-api-connector", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-couchdb-connector", e = "lnCouchDbConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  function l(d) {
    const r = d[e];
    r && r.refreshConfig();
  }
  const p = {
    "data-ln-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ln-couchdb-url": { prop: "url", read: V, type: "string", fallback: "", effect: l, description: "CouchDB server base endpoint URL" },
    "data-ln-couchdb-db": { prop: "db", read: V, type: "string", fallback: "", effect: l, description: "Target CouchDB database name" },
    "data-ln-couchdb-auth": { prop: "auth", read: V, type: "string", fallback: "", effect: l, description: "Authentication credentials for CouchDB requests" },
    "data-ln-couchdb-headers": { effect: l, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, f = Y(p);
  function a(d) {
    const r = d && d.content !== void 0 ? d.content : d, i = d && d.message ? d.message : null;
    return { content: r, message: i };
  }
  function c(d) {
    return this.dom = d, X(this, d, f), d[e] = this, d[n] = this, this.namespace = "ln-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, g(this), this;
  }
  c.prototype.refreshConfig = function() {
    const d = this.dom;
    this.credentials = "same-origin";
    const r = d.getAttribute("data-ln-couchdb-headers") || "";
    this.headers = jn(r, "ln-couchdb-connector"), this.auth && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), r.toLowerCase().includes("authorization") && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), x(d, "ln-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(d, r, i) {
    const y = Object.assign({}, Kt(d.headers, d.auth), i || {});
    return r && (y["Idempotency-Key"] = r), y;
  }
  c.prototype.fetchDelta = function(d) {
    const r = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const i = this._deltaController.signal, y = ["include_docs=true", "feed=normal"];
    d && y.push("since=" + encodeURIComponent(d));
    const w = wt(r.url, r.db, "_changes") + "?" + y.join("&");
    return window.fetch(w, { method: "GET", headers: Kt(r.headers, r.auth), credentials: r.credentials, signal: i }).then((E) => {
      if (!E.ok) throw new Error("HTTP " + E.status + ": " + E.statusText);
      return E.json();
    }).then((E) => {
      const u = E.results || [];
      return {
        data: u.filter((v) => !v.deleted && v.doc).map((v) => Object.assign({}, v.doc, { id: v.doc._id })),
        deleted: u.filter((v) => v.deleted).map((v) => v.id),
        synced_at: E.last_seq || d || ""
      };
    }).finally(() => {
      r._deltaController && r._deltaController.signal === i && (r._deltaController = null);
    });
  };
  function o(d, r, i) {
    const y = Object.assign({ _id: r.id }, r);
    return y._id || delete y._id, window.fetch(wt(d.url, d.db), {
      method: "POST",
      headers: s(d, i),
      credentials: d.credentials,
      body: JSON.stringify(y)
    }).then((w) => {
      if (!w.ok) throw new Error("HTTP " + w.status + ": " + w.statusText);
      return w.json();
    }).then((w) => {
      const E = a(w), u = E.content;
      return { record: Object.assign({}, y, { id: u.id, _id: u.id, _rev: u.rev }), message: E.message };
    });
  }
  c.prototype.create = function(d, r) {
    return o(this, d, r).then((i) => i.record);
  };
  function m(d, r, i, y) {
    const w = Object.assign({ id: String(r), _id: String(r) }, i), E = w._rev || w.rev;
    return (E ? Promise.resolve(E) : window.fetch(wt(d.url, d.db, null, r), { method: "GET", headers: Kt(d.headers, d.auth), credentials: d.credentials }).then((v) => {
      if (!v.ok) throw new Error("Could not retrieve document for revision mapping");
      return v.json().then((h) => h._rev);
    })).then((v) => {
      const h = Object.assign({}, w, { _rev: v });
      delete h.rev;
      const A = s(d, y, { "If-Match": v });
      return window.fetch(wt(d.url, d.db, null, r), {
        method: "PUT",
        headers: A,
        credentials: d.credentials,
        body: JSON.stringify(h)
      }).then((S) => {
        if (S.ok) return S.json().then((C) => {
          const T = a(C);
          return { record: Object.assign({}, h, { _rev: T.content.rev }), message: T.message };
        });
        if (S.status === 409) return S.json().then((C) => {
          const T = new Error("Conflict");
          throw T.status = 409, T.data = C, T;
        });
        throw new Error("HTTP " + S.status + ": " + S.statusText);
      });
    });
  }
  c.prototype.update = function(d, r, i) {
    return m(this, d, r, i).then((y) => y.record);
  };
  function _(d, r, i, y) {
    return (i ? Promise.resolve(i) : window.fetch(wt(d.url, d.db, null, r), { method: "GET", headers: Kt(d.headers, d.auth), credentials: d.credentials }).then((E) => {
      if (!E.ok) throw new Error("Could not retrieve document for revision delete");
      return E.json().then((u) => u._rev);
    })).then((E) => {
      const u = wt(d.url, d.db, null, r) + "?rev=" + encodeURIComponent(E);
      return window.fetch(u, { method: "DELETE", headers: s(d, y), credentials: d.credentials }).then((v) => {
        if (!v.ok) throw new Error("HTTP " + v.status + ": " + v.statusText);
        return v.json();
      }).then((v) => {
        const h = a(v);
        return { response: h.content, message: h.message };
      });
    });
  }
  c.prototype.delete = function(d, r, i) {
    return _(this, d, r, i).then((y) => y.response);
  };
  function b(d, r, i) {
    return !r || r.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(wt(d.url, d.db, "_all_docs"), {
      method: "POST",
      headers: Kt(d.headers, d.auth),
      credentials: d.credentials,
      body: JSON.stringify({ keys: r })
    }).then((y) => {
      if (!y.ok) throw new Error("HTTP " + y.status + ": " + y.statusText);
      return y.json();
    }).then((y) => {
      const E = (y.rows || []).filter((u) => !u.error && u.value && u.value.rev).map((u) => ({ _id: u.id, _rev: u.value.rev, _deleted: !0 }));
      return E.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(wt(d.url, d.db, "_bulk_docs"), {
        method: "POST",
        headers: s(d, i),
        credentials: d.credentials,
        body: JSON.stringify({ docs: E })
      }).then((u) => {
        if (!u.ok) throw new Error("HTTP " + u.status + ": " + u.statusText);
        return u.json();
      }).then((u) => {
        const v = a(u);
        return { response: { ok: !0, results: v.content, deletedCount: E.length }, message: v.message };
      });
    });
  }
  c.prototype.bulkDelete = function(d, r) {
    return b(this, d, r).then((i) => i.response);
  };
  function g(d) {
    d._handlers = {
      sync: function(r) {
        const i = r.detail || {};
        d.fetchDelta(i.since).then(function(y) {
          x(d.dom, "ln-couchdb-connector:fetched", { data: y, since: i.since, meta: i.meta || null });
        }).catch(function(y) {
          y && y.name === "AbortError" || x(d.dom, "ln-couchdb-connector:error", {
            action: "sync",
            error: y.message,
            status: y.status || 0,
            since: i.since,
            meta: i.meta || null
          });
        });
      },
      create: function(r) {
        const i = r.detail || {};
        o(d, i.data, i.idempotencyKey).then(function(y) {
          x(d.dom, "ln-couchdb-connector:created", { record: y.record, tempId: i.tempId, message: y.message, meta: i.meta || null });
        }).catch(function(y) {
          x(d.dom, "ln-couchdb-connector:error", {
            action: "create",
            error: y.message,
            status: y.status || 0,
            tempId: i.tempId,
            meta: i.meta || null
          });
        });
      },
      update: function(r) {
        const i = r.detail || {}, y = Object.assign({}, i.data);
        i.expected_version !== void 0 && (y._rev = i.expected_version), m(d, i.id, y, i.idempotencyKey).then(function(w) {
          x(d.dom, "ln-couchdb-connector:updated", { record: w.record, id: i.id, message: w.message, meta: i.meta || null });
        }).catch(function(w) {
          x(d.dom, "ln-couchdb-connector:error", {
            action: "update",
            error: w.message,
            status: w.status || 0,
            id: i.id,
            data: w.status === 409 ? w.data : null,
            conflictData: w.status === 409 ? w.data : null,
            meta: i.meta || null
          });
        });
      },
      delete: function(r) {
        const i = r.detail || {};
        _(d, i.id, i.rev, i.idempotencyKey).then(function(y) {
          x(d.dom, "ln-couchdb-connector:deleted", { response: y.response, id: i.id, message: y.message, meta: i.meta || null });
        }).catch(function(y) {
          x(d.dom, "ln-couchdb-connector:error", {
            action: "delete",
            error: y.message,
            status: y.status || 0,
            id: i.id,
            meta: i.meta || null
          });
        });
      },
      bulkDelete: function(r) {
        const i = r.detail || {};
        b(d, i.ids, i.idempotencyKey).then(function(y) {
          x(d.dom, "ln-couchdb-connector:bulk-deleted", { response: y.response, ids: i.ids, message: y.message, meta: i.meta || null });
        }).catch(function(y) {
          x(d.dom, "ln-couchdb-connector:error", {
            action: "bulk-delete",
            error: y.message,
            status: y.status || 0,
            ids: i.ids,
            meta: i.meta || null
          });
        });
      }
    }, d.dom.addEventListener("ln-couchdb-connector:request-sync", d._handlers.sync), d.dom.addEventListener("ln-couchdb-connector:request-create", d._handlers.create), d.dom.addEventListener("ln-couchdb-connector:request-update", d._handlers.update), d.dom.addEventListener("ln-couchdb-connector:request-delete", d._handlers.delete), d.dom.addEventListener("ln-couchdb-connector:request-bulk-delete", d._handlers.bulkDelete);
  }
  c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const d = this;
    d._deltaController && (d._deltaController.abort(), d._deltaController = null), d._handlers && (d.dom.removeEventListener("ln-couchdb-connector:request-sync", d._handlers.sync), d.dom.removeEventListener("ln-couchdb-connector:request-create", d._handlers.create), d.dom.removeEventListener("ln-couchdb-connector:request-update", d._handlers.update), d.dom.removeEventListener("ln-couchdb-connector:request-delete", d._handlers.delete), d.dom.removeEventListener("ln-couchdb-connector:request-bulk-delete", d._handlers.bulkDelete), d._handlers = null), delete this.dom[e], delete this.dom[n];
  }, B(t, e, c, "ln-couchdb-connector", {
    attributes: p
  });
})();
(function() {
  const t = "data-ln-websocket-connector", e = "lnWebsocketConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  const l = 1e3, p = 3e4;
  function f(b) {
    const g = b[e];
    g && (g.command === "connect" ? g._open() : g._disconnect());
  }
  function a(b) {
    const g = b[e];
    !g || g.command !== "connect" || (g._drop("url-changed"), g._open());
  }
  const c = {
    "data-ln-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: f, description: "Connection command set from outside: connect or disconnect" },
    "data-ln-websocket-connector-url": { prop: "url", read: V, type: "string", fallback: "", effect: a, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = Y(c), o = {
    "ln-websocket-connector:request-sync": "sync",
    "ln-websocket-connector:request-query": "query",
    "ln-websocket-connector:request-create": "create",
    "ln-websocket-connector:request-update": "update",
    "ln-websocket-connector:request-delete": "delete",
    "ln-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function m(b, g) {
    return b === "sync" ? { since: g.since } : b === "query" ? { query: g.query || {} } : b === "create" ? { data: g.data, idempotencyKey: g.idempotencyKey } : b === "update" ? { id: g.id, data: g.data, expected_version: g.expected_version, idempotencyKey: g.idempotencyKey } : b === "delete" ? { id: g.id, idempotencyKey: g.idempotencyKey } : { ids: g.ids, idempotencyKey: g.idempotencyKey };
  }
  function _(b) {
    this.dom = b, X(this, b, s), b[e] = this, b[n] = this, this.namespace = "ln-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const g = this;
    this._onRequest = function(d) {
      g._request(o[d.type], d.detail || {});
    };
    for (const d in o) b.addEventListener(d, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  _.prototype._open = function() {
    if (this._socket || this._timer) return;
    const b = this, g = this.url;
    this._attempt++, this._status = "connecting", x(this.dom, "ln-websocket-connector:connecting", { url: g, attempt: this._attempt });
    let d;
    try {
      d = new WebSocket(g);
    } catch (r) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, r.message), this._held = [], x(this.dom, "ln-websocket-connector:disconnected", { url: g, code: 0, reason: r.message, willReconnect: !1 });
      return;
    }
    this._socket = d, d.onopen = function() {
      b._status = "connected", b._attempt = 0, x(b.dom, "ln-websocket-connector:connected", { url: g });
      const r = b._held;
      b._held = [];
      for (let i = 0; i < r.length; i++) b._send(r[i]);
    }, d.onmessage = function(r) {
      b._receive(r.data);
    }, d.onclose = function(r) {
      b._socket = null, b._status = "disconnected", b._failPending("connection closed");
      const i = b.command === "connect";
      x(b.dom, "ln-websocket-connector:disconnected", { url: g, code: r.code, reason: r.reason, willReconnect: i }), i && b._scheduleReconnect();
    };
  }, _.prototype._scheduleReconnect = function() {
    const b = this, g = Math.min(l * Math.pow(2, Math.max(0, this._attempt - 1)), p);
    this._timer = setTimeout(function() {
      b._timer = null, b._open();
    }, g);
  }, _.prototype._drop = function(b) {
    const g = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, b), this._socket = null), g && (this._status = "disconnected", this._failPending("connection closed"), x(this.dom, "ln-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: b, willReconnect: !1 }));
  }, _.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, _.prototype._request = function(b, g) {
    const d = { ref: String(++this._seq), type: b, detail: g };
    this._status === "connected" ? this._send(d) : this.command === "connect" ? this._held.push(d) : this._fail(d, 0, "disconnected", null);
  }, _.prototype._send = function(b) {
    this._pending.set(b.ref, b), this._socket.send(JSON.stringify(Object.assign({ ref: b.ref, type: b.type }, m(b.type, b.detail))));
  }, _.prototype._receive = function(b) {
    let g;
    try {
      g = JSON.parse(b);
    } catch {
      console.warn("[ln-websocket-connector] Ignored a frame that is not JSON:", b);
      return;
    }
    if (g.ref !== void 0) {
      const d = this._pending.get(String(g.ref));
      if (!d) return;
      this._pending.delete(d.ref), g.ok ? this._resolve(d, g.content, g.message || null) : this._fail(d, g.status || 0, g.error, g.data);
      return;
    }
    g.type === "changes" && x(this.dom, "ln-websocket-connector:fetched", {
      data: { data: g.data || [], deleted: g.deleted || [], synced_at: g.synced_at },
      since: null,
      meta: null
    });
  }, _.prototype._resolve = function(b, g, d) {
    const r = b.detail, i = r.meta || null, y = this.dom;
    if (b.type === "sync")
      x(y, "ln-websocket-connector:fetched", { data: g, since: r.since, meta: i });
    else if (b.type === "query") {
      const w = r.query || {}, E = g || {};
      x(y, "ln-websocket-connector:fetched", {
        data: E.data || [],
        total: E.total,
        filtered: E.filtered,
        offset: w.offset,
        queryGen: w.queryGen,
        meta: i
      });
    } else b.type === "create" ? x(y, "ln-websocket-connector:created", { record: g, tempId: r.tempId, message: d, meta: i }) : b.type === "update" ? x(y, "ln-websocket-connector:updated", { record: g, id: r.id, message: d, meta: i }) : b.type === "delete" ? x(y, "ln-websocket-connector:deleted", { response: g, id: r.id, message: d, meta: i }) : x(y, "ln-websocket-connector:bulk-deleted", { response: g, ids: r.ids, message: d, meta: i });
  }, _.prototype._fail = function(b, g, d, r) {
    const i = b.detail;
    x(this.dom, "ln-websocket-connector:error", {
      action: b.type,
      error: d,
      status: g,
      data: r || null,
      conflictData: g === 409 && r || null,
      since: i.since,
      id: i.id,
      ids: i.ids,
      tempId: i.tempId,
      meta: i.meta || null
    });
  }, _.prototype._failAll = function(b, g) {
    for (let d = 0; d < b.length; d++) this._fail(b[d], 0, g, null);
  }, _.prototype._failPending = function(b) {
    const g = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(g, b);
  }, _.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const b in o) this.dom.removeEventListener(b, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, B(t, e, _, "ln-websocket-connector", {
    attributes: c
  });
})();
function Ko(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function jo(t, e) {
  const n = !t || !!t.initializationError, l = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || l) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function Wo(t, e) {
  const n = t || {}, l = e || {}, p = n.filters && typeof n.filters == "object" ? n.filters : {}, f = l.filters && typeof l.filters == "object" ? l.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, p, f),
    search: l.search || n.search || "",
    sort: l.sort || n.sort || null
  };
}
class Vo {
  constructor() {
    this._pending = /* @__PURE__ */ new Map();
  }
  wait(e) {
    return new Promise((n, l) => {
      this._pending.set(e, { resolve: n, reject: l });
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
    for (const l of this._pending.values()) l.reject(n);
    this._pending.clear();
  }
  _settle(e, n) {
    const l = e && e.requestId;
    if (!l) return !1;
    const p = this._pending.get(l);
    return p ? (this._pending.delete(l), n ? p.reject(e.error || new Error("Store mutation failed")) : p.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ln-data-coordinator", e = "lnDataCoordinator", n = "data-ln-data-coordinator-scope";
  if (window[e] !== void 0) return;
  const l = "data-ln-data-coordinator-search", p = "data-ln-data-coordinator-filters", f = "data-ln-data-coordinator-sort-field", a = "data-ln-data-coordinator-sort-direction", c = {
    "data-ln-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ln-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ln-data-coordinator-mapper": { type: "string", effect: d, description: "Name of the registered data mapper transform" },
    "data-ln-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: d, description: "Active search query term" },
    "data-ln-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: d, description: "Active encoded filter parameters" },
    "data-ln-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: d, description: "Sort field name" },
    "data-ln-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: d, description: "Sort direction" },
    "data-ln-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ln-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, s = Y(c), o = [
    ["[data-ln-table-source]", "data-ln-table-source", "table"],
    ["[data-ln-list-source]", "data-ln-list-source", "list"],
    ["[data-ln-chart-source]", "data-ln-chart-source", "chart"],
    ["[data-ln-options]", "data-ln-options", "options"],
    ["[data-ln-stat]", "data-ln-stat", "stat"]
  ];
  function m(r) {
    const i = r.getAttribute("data-ln-data-coordinator-connector");
    if (i) return r.querySelector(i) || document.querySelector(i) || document.getElementById(i);
    const y = r.querySelector("[data-ln-connector], [data-ln-api-connector], [data-ln-couchdb-connector], [data-ln-websocket-connector]");
    if (y) return y;
    for (const w of r.querySelectorAll("*")) {
      if (w.lnConnector) return w;
      for (const E of w.attributes) if (E.name.startsWith("data-ln-") && E.name.endsWith("-connector")) return w;
    }
    return null;
  }
  function _(r) {
    var y;
    if (!r) return "ln-connector";
    if ((y = r.lnConnector) != null && y.namespace) return r.lnConnector.namespace;
    const i = r.getAttribute("data-ln-connector");
    if (i && i !== "true") return i.startsWith("ln-") ? i : "ln-" + i + (i.endsWith("-connector") ? "" : "-connector");
    for (const w of r.attributes) if (w.name.startsWith("data-ln-") && w.name.endsWith("-connector")) return w.name.replace(/^data-/, "");
    return "ln-connector";
  }
  function b(r) {
    const i = this;
    return this.dom = r, X(this, r, s), this._name || console.warn("[ln-data-coordinator] missing id — the coordinator cannot be addressed", r), r[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._boundDelivered = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new Vo(), this._delivering = !1, this._queueQueryRefresh = Ht(() => {
      i._destroyed || i._refreshAll(null, !0);
    }), this.refreshMapper(), g(this), this._checkInitialSync(), this;
  }
  b.prototype._noAutosync = function(r) {
    var i;
    return this.dom.hasAttribute("data-ln-data-coordinator-no-autosync") || !!((i = r.storeEl) != null && i.hasAttribute("data-ln-data-store-no-autosync"));
  }, b.prototype._isStale = function(r) {
    var y, w;
    const i = this.dom.getAttribute("data-ln-data-coordinator-stale") || ((y = r.storeEl) == null ? void 0 : y.getAttribute("data-ln-data-store-stale"));
    return i === "never" || i === "-1" ? !1 : !((w = r.store) != null && w.lastSyncedAt) || Date.now() / 1e3 - r.store.lastSyncedAt > (parseInt(i, 10) || 300);
  }, b.prototype._checkInitialSync = function() {
    const r = this, i = this.findChildren();
    i.store && Promise.resolve(i.store.ready).then(() => {
      if (r._destroyed) return;
      const y = r.findChildren();
      y.store && y.connector && !r._noAutosync(y) && !y.store.isSyncing && (!y.store.hasCache || r._isStale(y)) && y.store.forceSync();
    }).catch((y) => r._reportError("store-initialize", y, null));
  }, b.prototype.refreshMapper = function() {
    var y, w;
    const r = this.dom.getAttribute("data-ln-data-coordinator-mapper") || this.dom.id, i = r && ((w = (y = window.lnCore) == null ? void 0 : y.getDataMapper) == null ? void 0 : w.call(y, r)) || null;
    this.mapper = { ingress: (i == null ? void 0 : i.ingress) || ((E) => E), egress: (i == null ? void 0 : i.egress) || ((E) => E) };
  }, b.prototype.findChildren = function() {
    const r = this.dom.querySelector("[data-ln-data-store]"), i = m(this.dom), y = this.dom.querySelector("[data-ln-api-queue]");
    return { storeEl: r, connectorEl: i, queueEl: y, store: (r == null ? void 0 : r.lnDataStore) || null, connector: (i == null ? void 0 : i.lnConnector) || (i == null ? void 0 : i.lnApiConnector) || (i == null ? void 0 : i.lnCouchDbConnector) || (i == null ? void 0 : i.lnWebsocketConnector) || null, queue: (y == null ? void 0 : y.lnApiQueue) || null };
  }, b.prototype._fanOutRemote = function(r, i, y, w) {
    this.refreshMapper(), r.queue ? x(r.queueEl, "ln-api-queue:request-enqueue", y) : r.connector && x(r.connectorEl, _(r.connectorEl) + ":request-" + i, w);
  }, b.prototype._fanOutCreate = function(r, i, y) {
    const w = "_temp_" + _t(), E = this.mapper.egress(i);
    r.storeEl && x(r.storeEl, "ln-data-store:request-create", { tempId: w, data: E }), this._fanOutRemote(r, "create", { chainKey: w, op: "create", targetId: null, payload: E, expectedVersion: null, meta: { tempId: w, action: y } }, { data: E, url: y, meta: { entryId: _t(), queued: !1, op: "create", tempId: w } });
  }, b.prototype._fanOutUpdate = function(r, i, y, w, E) {
    const u = this, v = (h) => {
      const A = u.mapper.egress(y);
      r.storeEl && x(r.storeEl, "ln-data-store:request-update", { id: i, data: A }), u._fanOutRemote(r, "update", { chainKey: i, op: "update", targetId: i, payload: A, expectedVersion: w, meta: { id: i, action: E, snapshot: h } }, { id: i, data: A, expected_version: w, url: E, meta: { entryId: _t(), queued: !1, op: "update", id: i, snapshot: h } });
    };
    r.store && typeof r.store.getById == "function" ? r.store.getById(i).then((h) => v(h ? Object.assign({}, h) : null)).catch(() => v(null)) : v(null);
  }, b.prototype._fanOutDelete = function(r, i) {
    const y = this, w = (E) => {
      r.storeEl && x(r.storeEl, "ln-data-store:request-delete", { id: i }), y._fanOutRemote(r, "delete", { chainKey: i, op: "delete", targetId: i, payload: null, expectedVersion: null, meta: { id: i, snapshot: E } }, { id: i, meta: { entryId: _t(), queued: !1, op: "delete", id: i, snapshot: E } });
    };
    r.store && typeof r.store.getById == "function" ? r.store.getById(i).then((E) => w(E ? Object.assign({}, E) : null)).catch(() => w(null)) : w(null);
  }, b.prototype._fanOutBulkDelete = function(r, i) {
    const y = i.join(",");
    r.storeEl && x(r.storeEl, "ln-data-store:request-bulk-delete", { ids: i }), this._fanOutRemote(r, "bulk-delete", { chainKey: y, op: "bulk-delete", targetId: null, payload: { ids: i }, expectedVersion: null, meta: { bulkKey: y, ids: i } }, { ids: i, meta: { entryId: _t(), queued: !1, op: "bulk-delete", bulkKey: y } });
  }, b.prototype._requestStoreMutation = function(r, i, y) {
    if (!r.storeEl) return Promise.reject(new Error("Store element not found"));
    const w = _t(), E = this._mutationReceipts.wait(w);
    return x(r.storeEl, "ln-data-store:request-" + i, Object.assign({}, y, { requestId: w })), E;
  }, b.prototype._reportError = function(r, i, y) {
    this._destroyed || x(this.dom, "ln-data-coordinator:error", { operation: r, error: i, meta: y || null });
  }, b.prototype._owns = function(r) {
    var y;
    const i = this._name || ((y = this.findChildren().storeEl) == null ? void 0 : y.id);
    return !!r && r === i;
  }, b.prototype._currentQuery = function() {
    const r = this.dom.getAttribute(f), i = this.dom.getAttribute(a), y = new URLSearchParams(this.dom.getAttribute(p) || ""), w = {};
    for (const E of new Set(y.keys())) w[E] = y.getAll(E);
    return { search: this.dom.getAttribute(l) || "", filters: w, sort: r && i ? { field: r, direction: i } : null };
  }, b.prototype._refreshAll = function(r, i) {
    for (const [y, w, E] of o)
      for (const u of this.dom.ownerDocument.querySelectorAll(y))
        if (this._owns(u.getAttribute(w))) {
          if ((E === "table" || E === "list") && u.hasAttribute(E === "table" ? "data-ln-table-window" : "data-ln-list-window")) {
            x(u, "ln-" + E + (i ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(u, E, null, r);
        }
  }, b.prototype._deliverWrites = function() {
    var i;
    if (this._delivering) return;
    this._delivering = !0;
    const r = this;
    Promise.resolve((i = this.findChildren().store) == null ? void 0 : i.settled).then(() => {
      r._delivering = !1, r._destroyed || r._refreshAll(null, !1);
    });
  }, b.prototype._serveElement = function(r, i, y, w) {
    const E = this.findChildren(), u = E.store;
    y && this._boundQueries.set(r, y);
    const v = this._boundQueries.get(r) || { sort: null, filters: {}, search: "" }, h = Wo(v, this._currentQuery()), A = this;
    return Promise.resolve(u == null ? void 0 : u.ready).then(() => {
      if (A._destroyed) return;
      const S = jo(u, E.connector);
      if (i === "table" || i === "list" || i === "chart")
        return S === "remote" ? (x(r, "ln-" + i + ":set-loading", { loading: !0 }), x(E.connectorEl, _(E.connectorEl) + ":request-query", { query: h, meta: { targetEl: r, kind: i, offset: h.offset, limit: h.limit, queryGen: v.queryGen } })) : S !== "store" ? x(r, "ln-" + i + ":set-loading", { loading: !1 }) : u.getAll(h).then((C) => {
          A._destroyed || !A._boundDelivered || (x(r, "ln-" + i + ":set-loading", { loading: !1 }), x(r, "ln-" + i + ":set-data", { data: C.data, total: (w == null ? void 0 : w.total) ?? C.total, filtered: (w == null ? void 0 : w.filtered) ?? C.filtered, offset: v.offset, queryGen: v.queryGen }), A._boundDelivered.set(r, !0));
        });
      if (i === "options") {
        if (S === "remote") return x(E.connectorEl, _(E.connectorEl) + ":request-query", { query: {}, meta: { targetEl: r, kind: i } });
        if (S === "store") return u.getAll({}).then((C) => !A._destroyed && x(r, "ln-options:set-data", { data: C.data }));
      }
      if (i === "stat") {
        let C = y == null ? void 0 : y.filters;
        if (!C) {
          const T = r.getAttribute("data-ln-stat-filter");
          if (T != null && T.includes(":")) {
            const k = T.split(":");
            C = { [k[0].trim()]: [k.slice(1).join(":").trim()] };
          }
        }
        if (S === "remote") return x(E.connectorEl, _(E.connectorEl) + ":request-query", { query: { filters: C }, meta: { targetEl: r, kind: i } });
        if (S === "store") return u.count(C).then((T) => !A._destroyed && x(r, "ln-stat:set-count", { count: T }));
      }
    }).catch((S) => {
      A._destroyed || ((i === "table" || i === "list" || i === "chart") && x(r, "ln-" + i + ":set-loading", { loading: !1 }), A._reportError(i + "-query", S, { targetEl: r, kind: i }));
    });
  };
  function g(r) {
    const i = r._unsubs = [], y = (C, T, k) => {
      C.addEventListener(T, k), i.push(() => C.removeEventListener(T, k));
    };
    y(r.dom, "ln-data-store:request-remote-sync", (C) => {
      r.refreshMapper();
      const T = r.findChildren();
      T.store && T.connector && x(T.connectorEl, _(T.connectorEl) + ":request-sync", { since: C.detail.since, meta: { op: "sync" } });
    }), y(r.dom, "ln-data-coordinator:request-create", (C) => r._fanOutCreate(r.findChildren(), C.detail.data || {}, C.detail.action)), y(r.dom, "ln-data-coordinator:request-update", (C) => r._fanOutUpdate(r.findChildren(), C.detail.id, C.detail.data || {}, C.detail.expected_version, C.detail.action)), y(r.dom, "ln-data-coordinator:request-delete", (C) => r._fanOutDelete(r.findChildren(), C.detail.id)), y(r.dom, "ln-data-coordinator:request-bulk-delete", (C) => r._fanOutBulkDelete(r.findChildren(), C.detail.ids || [])), y(r.dom, "ln-api-queue:send", (C) => r._onQueueSend(C.detail || {})), y(r.dom, "ln-api-queue:failed", (C) => {
      var T;
      return r._reportError("queue-failed", ((T = C == null ? void 0 : C.detail) == null ? void 0 : T.error) || new Error("Queue failed"), (C == null ? void 0 : C.detail) || null);
    }), y(r.dom, "ln-data-store:initialized", (C) => {
      var k;
      const T = r.findChildren();
      T.store && !T.store.initializationError && T.connector && !r._noAutosync(T) && !T.store.isSyncing && (!((k = C.detail) != null && k.hasCache) || r._isStale(T)) && T.store.forceSync();
    });
    const w = () => {
      const C = r.findChildren();
      C.store && !C.store.initializationError && C.connector && !r._noAutosync(C) && C.store.isInitialized && !C.store.isSyncing && C.store.forceSync();
    };
    y(r.dom, "ln-websocket-connector:connected", w), y(document, "submit", (C) => r._onFormSubmit(C));
    const E = (C, T, k) => {
      var I;
      r._owns(C.target.getAttribute(k)) && r._serveElement(C.target, T, T === "stat" ? { filters: ((I = C.detail) == null ? void 0 : I.filters) || null } : T === "options" ? null : Ko(C.detail || {}), null);
    };
    y(document, "ln-table:request-data", (C) => E(C, "table", "data-ln-table-source")), y(document, "ln-list:request-data", (C) => E(C, "list", "data-ln-list-source")), y(document, "ln-chart:request-data", (C) => E(C, "chart", "data-ln-chart-source")), y(document, "ln-options:request-data", (C) => E(C, "options", "data-ln-options")), y(document, "ln-stat:request-count", (C) => E(C, "stat", "data-ln-stat"));
    const u = (C) => {
      r._mutationReceipts.resolve(C.detail), r._refreshAll(null, !1);
    }, v = (C) => {
      r._mutationReceipts.resolve(C.detail), r._deliverWrites();
    };
    y(r.dom, "ln-data-store:ready", u), y(r.dom, "ln-data-store:created", v), y(r.dom, "ln-data-store:updated", v), y(r.dom, "ln-data-store:deleted", v), y(r.dom, "ln-data-store:mutation-error", (C) => r._mutationReceipts.reject(C.detail)), y(r.dom, "ln-data-store:synced", (C) => {
      var T;
      (T = C.detail) != null && T.changed && r._refreshAll(C.detail.meta, !1);
    }), y(r.dom, "ln-search:change", (C) => {
      var k;
      C.preventDefault();
      const T = ((k = C.detail) == null ? void 0 : k.term) != null ? C.detail.term : "";
      T !== (r.dom.getAttribute(l) || "") && r.dom.setAttribute(l, T);
    }), y(r.dom, "ln-filter:change", (C) => {
      var F;
      C.preventDefault();
      const T = (F = C.detail) == null ? void 0 : F.key;
      if (!T) return;
      const k = (C.detail.values || []).slice(), I = r._currentQuery().filters, q = I[T];
      if (q ? q.length === k.length && q.every((H, U) => H === k[U]) : !k.length) return;
      k.length ? I[T] = k : delete I[T];
      const R = new URLSearchParams();
      Object.keys(I).forEach((H) => I[H].forEach((U) => R.append(H, U)));
      const O = R.toString();
      O ? r.dom.setAttribute(p, O) : r.dom.removeAttribute(p);
    }), y(r.dom, "ln-sort:change", (C) => {
      var R, O;
      C.preventDefault();
      const T = (R = C.detail) == null ? void 0 : R.field, k = (O = C.detail) == null ? void 0 : O.direction, I = T && k && k !== "none" ? { field: T, direction: k } : null, q = r._currentQuery().sort;
      !q && !I || q && I && q.field === I.field && q.direction === I.direction || (I ? (r.dom.setAttribute(f, I.field), r.dom.setAttribute(a, I.direction)) : (r.dom.removeAttribute(f), r.dom.removeAttribute(a)));
    });
    const h = /* @__PURE__ */ new Set(["ln-api-connector", "ln-couchdb-connector", "ln-websocket-connector", "ln-connector"]), A = r.findChildren().connectorEl;
    if (A) {
      const C = _(A);
      h.add(C), y(r.dom, C + ":connected", w);
    }
    const S = () => {
      const C = r.findChildren().store;
      (!C || C.initializationError) && r._refreshAll(null, !1);
    };
    h.forEach((C) => {
      y(r.dom, C + ":fetched", (T) => r._reconcileServerFetch(T.detail)), y(r.dom, C + ":created", (T) => r._reconcileServerMutation("create", T.detail)), y(r.dom, C + ":updated", (T) => r._reconcileServerMutation("update", T.detail)), y(r.dom, C + ":deleted", (T) => r._reconcileServerMutation("ack", T.detail)), y(r.dom, C + ":bulk-deleted", (T) => r._reconcileServerMutation("ack", T.detail)), y(r.dom, C + ":created", S), y(r.dom, C + ":updated", S), y(r.dom, C + ":deleted", S), y(r.dom, C + ":bulk-deleted", S), y(r.dom, C + ":error", (T) => r._reconcileServerMutation("error", T.detail));
    });
  }
  b.prototype._onQueueSend = function(r) {
    this.refreshMapper();
    const i = this.findChildren();
    if (!i.connector || !i.queue) return;
    const y = r.meta || {}, w = _(i.connectorEl), E = r.idempotencyKey || r.entryId, u = {
      create: () => x(i.connectorEl, w + ":request-create", { data: r.payload, url: y.action || null, idempotencyKey: E, meta: { entryId: r.entryId, queued: !0, op: "create", tempId: y.tempId } }),
      update: () => x(i.connectorEl, w + ":request-update", { id: r.targetId, data: r.payload, expected_version: r.expectedVersion, url: y.action || null, idempotencyKey: E, meta: { entryId: r.entryId, queued: !0, op: "update", id: r.targetId } }),
      delete: () => x(i.connectorEl, w + ":request-delete", { id: r.targetId, idempotencyKey: E, meta: { entryId: r.entryId, queued: !0, op: "delete", id: r.targetId } }),
      "bulk-delete": () => {
        var v;
        return x(i.connectorEl, w + ":request-bulk-delete", { ids: ((v = r.payload) == null ? void 0 : v.ids) || [], idempotencyKey: E, meta: { entryId: r.entryId, queued: !0, op: "bulk-delete", bulkKey: y.bulkKey } });
      }
    };
    u[r.op] && u[r.op]();
  }, b.prototype._onFormSubmit = function(r) {
    const i = r.target;
    if (r.defaultPrevented) return;
    const y = i.hasAttribute(n) ? i.getAttribute(n) : null;
    if (y === null || (y ? !this._owns(y) : i.closest("[" + t + "]") !== this.dom)) return;
    const w = Kn(i);
    if (w !== "POST" && w !== "PUT" && w !== "PATCH") return;
    r.preventDefault();
    const E = Ge(i);
    delete E._method, delete E._token;
    const u = E.id, v = E.expected_version, h = i.getAttribute("action") || "", A = this.findChildren();
    delete E.id, delete E.expected_version, w === "POST" ? this._fanOutCreate(A, E, h) : this._fanOutUpdate(A, u, E, v, h);
  }, b.prototype._reconcileServerFetch = function(r) {
    if (!r) return;
    const i = r.meta || {}, y = this.findChildren(), w = r.data;
    this.refreshMapper();
    const E = Array.isArray(w) ? w : (w == null ? void 0 : w.data) || [], u = Array.isArray(w == null ? void 0 : w.deleted) ? w.deleted : [], v = Array.isArray(w) ? Math.floor(Date.now() / 1e3) : (w == null ? void 0 : w.synced_at) ?? (w == null ? void 0 : w.since) ?? Math.floor(Date.now() / 1e3), h = E.map((S) => this.mapper.ingress(S)), A = !y.store || y.store.initializationError;
    if (!(A && !i.kind)) {
      if (!i.kind) return y.store.applySync(h, u, v, { total: r.total, filtered: r.filtered });
      (A ? Promise.resolve(h) : y.store.applyQuery(h, { total: r.total })).then((S) => {
        const C = i.kind;
        C === "table" || C === "list" || C === "chart" ? (x(i.targetEl, "ln-" + C + ":set-loading", { loading: !1 }), x(i.targetEl, "ln-" + C + ":set-data", { data: S, total: r.total ?? S.length, filtered: r.filtered ?? S.length, offset: r.offset, queryGen: i.queryGen }), this._boundDelivered.set(i.targetEl, !0)) : C === "options" ? A ? x(i.targetEl, "ln-options:set-data", { data: S }) : y.store.getAll({}).then((T) => x(i.targetEl, "ln-options:set-data", { data: T.data })) : C === "stat" && x(i.targetEl, "ln-stat:set-count", { count: r.filtered ?? r.total ?? h.length });
      });
    }
  }, b.prototype._reconcileServerMutation = function(r, i) {
    var E;
    if (!i) return;
    const y = this.findChildren(), w = i.meta || {};
    if (r === "create") {
      if (!i.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), w);
      const u = this.mapper.ingress(i.record);
      (y.storeEl ? this._requestStoreMutation(y, "update", { id: w.tempId, data: u }) : Promise.resolve()).then(() => {
        w.queued && y.queue && x(y.queueEl, "ln-api-queue:resolve-create", { entryId: w.entryId, oldKey: w.tempId, newId: u.id });
      }).catch((v) => this._reportError("create-reconcile", v, w));
    } else if (r === "update") {
      const u = i.record ? this.mapper.ingress(i.record) : null;
      (y.storeEl && u ? this._requestStoreMutation(y, "update", { id: w.id, data: u }) : Promise.resolve()).then(() => {
        w.queued && y.queue && x(y.queueEl, "ln-api-queue:ack", { entryId: w.entryId });
      }).catch((v) => this._reportError("update-reconcile", v, w));
    } else if (r === "ack")
      w.queued && y.queue && x(y.queueEl, "ln-api-queue:ack", { entryId: w.entryId });
    else if (r === "error") {
      const u = i.status || ((E = i.error) == null ? void 0 : E.status) || 0;
      w.kind && w.offset != null && x(w.targetEl, "ln-" + w.kind + ":page-failed", { offset: w.offset }), w.queued && y.queue && x(y.queueEl, "ln-api-queue:nack", { entryId: w.entryId, reason: u === 401 || u === 419 ? "auth" : u === 0 || u >= 500 ? "retry" : "drop" }), y.storeEl && (x(y.storeEl, "ln-data-store:request-sync-failed", { error: i.error || i, status: u }), w.queued || (w.op === "update" && w.snapshot ? x(y.storeEl, "ln-data-store:request-update", { id: w.id, data: w.snapshot }) : w.op === "create" && w.tempId ? x(y.storeEl, "ln-data-store:request-delete", { id: w.tempId }) : w.op === "delete" && w.snapshot && x(y.storeEl, "ln-data-store:request-create", { tempId: w.id, data: w.snapshot }))), this._reportError("connector-error", i.error || i, w);
    }
  }, b.prototype.destroy = function() {
    var r;
    if (this.dom[e]) {
      for (this._destroyed = !0; (r = this._unsubs) != null && r.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._boundDelivered = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function d(r, i) {
    const y = r[e];
    if (y) {
      if (i === "data-ln-data-coordinator-mapper") y.refreshMapper();
      else if (i === l || i === p || i === f || i === a) {
        if (i === l) {
          const w = r.getAttribute(l) || "";
          r.hasAttribute("data-ln-search") && r.getAttribute("data-ln-search") !== w && r.setAttribute("data-ln-search", w);
        }
        y._queueQueryRefresh();
      }
    }
  }
  B(t, e, b, "ln-data-coordinator", {
    attributes: c
  }), window[e].init = window[e];
})();
const $o = "ln_api_queue", Go = 2, nt = "outbox", at = "_queue_meta";
function ct(t, e) {
  return t.error || new Error(e);
}
function Ft(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function Pn(t) {
  return "seq:" + t;
}
function de(t) {
  return "paused:" + t;
}
function Bn(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function Qo(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function Xo(t, e, n, l) {
  const p = /* @__PURE__ */ new Map(), f = [], a = [];
  for (const c of t || [])
    p.has(c.chainKey) || p.set(c.chainKey, []), p.get(c.chainKey).push(c);
  return p.forEach((c, s) => {
    c.sort((m, _) => m.seq - _.seq);
    const o = c[0];
    if (!(!o || o.status === "failed")) {
      if (o.status === "inflight" && (o.leaseUntil || 0) > l) {
        a.push({ chainKey: s, at: o.leaseUntil });
        return;
      }
      if ((o.nextAttemptAt || 0) > l) {
        a.push({ chainKey: s, at: o.nextAttemptAt });
        return;
      }
      o.status = "inflight", o.leaseOwner = e, o.leaseUntil = l + n, o.updatedAt = l, f.push(o);
    }
  }), { entries: f, wakeups: a };
}
function Yo(t, e, n, l, p) {
  const f = [], a = [];
  for (const c of t || []) {
    if (c.entryId === e) {
      a.push(c.entryId);
      continue;
    }
    c.chainKey === n && (c.chainKey = l, c.targetId === n && (c.targetId = l), c.meta && c.meta.id === n && (c.meta.id = l), c.meta && typeof c.meta.action == "string" && (c.meta.action = Qo(c.meta.action, n, l)), c.updatedAt = p, f.push(c));
  }
  return { changed: f, deleted: a };
}
class Jo {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || $o, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const l = this.indexedDB.open(this.dbName, Go);
      l.onupgradeneeded = (p) => {
        const f = p.target.result;
        let a;
        f.objectStoreNames.contains(nt) ? a = p.target.transaction.objectStore(nt) : a = f.createObjectStore(nt, { keyPath: "entryId" }), a.indexNames.contains("by_scope_chain") || a.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), a.indexNames.contains("by_scope_seq") || a.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), f.objectStoreNames.contains(at) || f.createObjectStore(at, { keyPath: "key" });
      }, l.onerror = () => n(ct(l, "Queue database open failed")), l.onsuccess = (p) => {
        this._db = p.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const l = this.indexedDB.deleteDatabase(this.dbName);
      l.onsuccess = () => e(), l.onerror = () => n(ct(l, "Queue database delete failed")), l.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((l, p) => {
      const a = n.transaction(nt, "readonly").objectStore(nt).index("by_scope_seq").getAll(Ft(this.keyRange, e));
      a.onsuccess = () => l(a.result || []), a.onerror = () => p(ct(a, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((l) => l ? new Promise((p, f) => {
      const a = l.transaction([at, nt], "readwrite"), c = a.objectStore(at), s = a.objectStore(nt), o = Pn(e);
      let m = null;
      const _ = (g) => {
        const d = g + 1;
        m = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: d,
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
        }, c.put({ key: o, value: d }), s.put(m);
      }, b = c.get(o);
      b.onerror = () => f(ct(b, "Queue sequence read failed")), b.onsuccess = () => {
        const g = b.result;
        if (g && typeof g.value == "number") {
          _(g.value);
          return;
        }
        const d = s.index("by_scope_seq").getAll(Ft(this.keyRange, e));
        d.onerror = () => f(ct(d, "Queue sequence migration failed")), d.onsuccess = () => {
          const r = (d.result || []).reduce((i, y) => Math.max(i, y.seq || 0), 0);
          _(r);
        };
      }, a.oncomplete = () => p(m), a.onerror = () => f(a.error || new Error("Queue enqueue transaction failed")), a.onabort = () => f(a.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, l) {
    return this.open().then((p) => p ? new Promise((f, a) => {
      const c = p.transaction(nt, "readwrite"), s = c.objectStore(nt), o = s.index("by_scope_seq").getAll(Ft(this.keyRange, e)), m = this.now();
      let _ = { entries: [], wakeups: [] };
      o.onerror = () => a(ct(o, "Queue claim read failed")), o.onsuccess = () => {
        _ = Xo(o.result || [], n, l, m);
        for (const b of _.entries) s.put(b);
      }, c.oncomplete = () => f(_), c.onerror = () => a(c.error || new Error("Queue claim transaction failed")), c.onabort = () => a(c.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (l, p) => (p.delete(l.entryId), { status: "acked", entry: l }));
  }
  nack(e, n, l, p) {
    p = p || {};
    const f = p.maxAttempts || 8, a = p.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((c) => c ? new Promise((s, o) => {
      const m = c.transaction([nt, at], "readwrite"), _ = m.objectStore(nt), b = m.objectStore(at), g = _.get(n);
      let d = null;
      g.onerror = () => o(ct(g, "Queue nack read failed")), g.onsuccess = () => {
        const r = g.result;
        if (!(!r || r.scope !== e)) {
          if (l === "drop") {
            _.delete(r.entryId), d = { status: "dropped", entry: r };
            return;
          }
          if (Bn(r), r.updatedAt = this.now(), l === "auth") {
            r.status = "pending", _.put(r), b.put({ key: de(e), value: "auth" }), d = { status: "auth", entry: r };
            return;
          }
          if (l === "retry") {
            if (r.attempts = (r.attempts || 0) + 1, r.attempts >= f) {
              r.status = "failed", r.nextAttemptAt = 0, _.put(r), d = { status: "failed", entry: r };
              return;
            }
            const i = a[Math.min(r.attempts - 1, a.length - 1)];
            r.status = "pending", r.nextAttemptAt = this.now() + i, _.put(r), d = { status: "retry", entry: r, delay: i };
          }
        }
      }, m.oncomplete = () => s(d), m.onerror = () => o(m.error || new Error("Queue nack transaction failed")), m.onabort = () => o(m.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, l) {
    return this._remapTransaction(e, null, n, l);
  }
  resolveCreate(e, n, l, p) {
    return this._remapTransaction(e, n, l, p);
  }
  _remapTransaction(e, n, l, p) {
    return this.open().then((f) => f ? new Promise((a, c) => {
      const s = f.transaction(nt, "readwrite"), o = s.objectStore(nt), m = o.index("by_scope_seq").getAll(Ft(this.keyRange, e));
      let _ = { changed: [], deleted: [] };
      m.onerror = () => c(ct(m, "Queue remap read failed")), m.onsuccess = () => {
        _ = Yo(m.result || [], n, l, p, this.now());
        for (const b of _.deleted) o.delete(b);
        for (const b of _.changed) o.put(b);
      }, s.oncomplete = () => a(_.changed), s.onerror = () => c(s.error || new Error("Queue remap transaction failed")), s.onabort = () => c(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((l, p) => {
      const f = n.transaction(nt, "readwrite"), a = f.objectStore(nt), c = a.index("by_scope_seq").getAll(Ft(this.keyRange, e));
      let s = 0;
      c.onerror = () => p(ct(c, "Queue failed-entry read failed")), c.onsuccess = () => {
        for (const o of c.result || [])
          o.status === "failed" && (o.status = "pending", o.attempts = 0, o.nextAttemptAt = 0, o.updatedAt = this.now(), Bn(o), a.put(o), s++);
      }, f.oncomplete = () => l(s), f.onerror = () => p(f.error || new Error("Queue failed-entry reset failed")), f.onabort = () => p(f.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((l, p) => {
      const a = n.transaction(at, "readonly").objectStore(at).get(de(e));
      a.onsuccess = () => {
        const c = a.result ? a.result.value : !1;
        l(c || !1);
      }, a.onerror = () => p(ct(a, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((l) => {
      if (l)
        return new Promise((p, f) => {
          const a = l.transaction(at, "readwrite"), c = typeof n == "string" ? n : n ? "manual" : !1;
          a.objectStore(at).put({ key: de(e), value: c }), a.oncomplete = () => p(), a.onerror = () => f(a.error || new Error("Queue pause-state write failed")), a.onabort = () => f(a.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((l, p) => {
          const f = n.transaction([nt, at], "readwrite"), c = f.objectStore(nt).index("by_scope_seq").openCursor(Ft(this.keyRange, e));
          c.onsuccess = (s) => {
            const o = s.target.result;
            o && (o.delete(), o.continue());
          }, c.onerror = () => p(ct(c, "Queue clear failed")), f.objectStore(at).delete(Pn(e)), f.objectStore(at).delete(de(e)), f.oncomplete = () => l(), f.onerror = () => p(f.error || new Error("Queue clear transaction failed")), f.onabort = () => p(f.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, l) {
    return this.open().then((p) => p ? new Promise((f, a) => {
      const c = p.transaction(nt, "readwrite"), s = c.objectStore(nt), o = s.get(n);
      let m = null;
      o.onerror = () => a(ct(o, "Queue entry read failed")), o.onsuccess = () => {
        const _ = o.result;
        !_ || _.scope !== e || (m = l(_, s));
      }, c.oncomplete = () => f(m), c.onerror = () => a(c.error || new Error("Queue entry transaction failed")), c.onabort = () => a(c.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ln-api-queue", e = "lnApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], l = 8, p = 6e4;
  if (window[e] !== void 0) return;
  function f(o) {
    const m = o[e];
    m && m._drain();
  }
  const a = {
    "data-ln-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ln-api-queue-online": { effect: f, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, c = new Jo({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: _t
  });
  function s(o) {
    this.dom = o, o[e] = this;
    const m = o.closest("[data-ln-data-coordinator]");
    this.scope = o.id || (m ? m.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = _t(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const _ = this;
    return c.open().then((b) => b ? c.getPaused(_.scope) : (console.warn("[ln-api-queue] IndexedDB not available — queue disabled"), !1)).then((b) => {
      if (_._paused = !!b, _._paused) {
        const g = typeof b == "string" ? b : "auth";
        x(_.dom, "ln-api-queue:paused", { reason: g, restored: !0 });
      }
      return _._emitPendingCount();
    }).then(() => _._drain()).catch((b) => {
      console.error("[ln-api-queue] Initialization failed:", b), x(_.dom, "ln-api-queue:error", { operation: "initialize", error: b });
    }), this;
  }
  s.prototype._isOnline = function() {
    const o = this.dom.getAttribute("data-ln-api-queue-online");
    return o === "true" ? !0 : o === "false" ? !1 : navigator.onLine;
  }, s.prototype._emitPendingCount = function() {
    const o = this;
    return c.allForScope(o.scope).then((m) => (x(o.dom, "ln-api-queue:pending-count", { count: m.length, scope: o.scope }), m.length === 0 && x(o.dom, "ln-api-queue:drained", { scope: o.scope }), m));
  }, s.prototype._clearTimer = function(o) {
    const m = this._timers.get(o);
    m && (clearTimeout(m), this._timers.delete(o));
  }, s.prototype._scheduleTimer = function(o, m) {
    const _ = Math.max(0, m), b = this._timers.get(o);
    b && clearTimeout(b);
    const g = this, d = setTimeout(() => {
      g._timers.delete(o), g._drain();
    }, _);
    this._timers.set(o, d);
  }, s.prototype._drain = function() {
    const o = this;
    return o._paused || !o._isOnline() ? Promise.resolve() : (o._drainPromise || (o._drainPromise = c.claimReady(o.scope, o._workerId, p).then((m) => {
      for (const _ of m.wakeups)
        o._scheduleTimer(_.chainKey, _.at - Date.now());
      for (const _ of m.entries)
        o._clearTimer(_.chainKey), x(o.dom, "ln-api-queue:send", {
          entryId: _.entryId,
          chainKey: _.chainKey,
          op: _.op,
          targetId: _.targetId,
          payload: _.payload,
          expectedVersion: _.expectedVersion,
          idempotencyKey: _.entryId,
          meta: _.meta
        });
    }).catch((m) => {
      console.error("[ln-api-queue] Drain failed:", m), x(o.dom, "ln-api-queue:error", { operation: "drain", error: m });
    }).finally(() => {
      o._drainPromise = null;
    })), o._drainPromise);
  }, s.prototype._onEnqueue = function(o) {
    const m = this;
    return c.enqueue(m.scope, o.detail || {}).then((_) => {
      if (_)
        return m._emitPendingCount().then((b) => (x(m.dom, "ln-api-queue:enqueued", {
          entryId: _.entryId,
          chainKey: _.chainKey,
          count: b.length
        }), m._drain()));
    }).catch((_) => {
      x(m.dom, "ln-api-queue:error", { operation: "enqueue", error: _ });
    });
  }, s.prototype._onAck = function(o) {
    const m = this, _ = o.detail || {};
    return c.ack(m.scope, _.entryId).then(() => m._emitPendingCount()).then(() => m._drain()).catch((b) => {
      x(m.dom, "ln-api-queue:error", { operation: "ack", entryId: _.entryId, error: b });
    });
  }, s.prototype._onNack = function(o) {
    const m = this, _ = o.detail || {};
    return c.nack(m.scope, _.entryId, _.reason, {
      maxAttempts: l,
      backoff: n
    }).then((b) => {
      if (b)
        return b.status === "failed" ? x(m.dom, "ln-api-queue:failed", {
          entryId: b.entry.entryId,
          chainKey: b.entry.chainKey,
          attempts: b.entry.attempts
        }) : b.status === "retry" ? m._scheduleTimer(b.entry.chainKey, b.delay) : b.status === "auth" && (m._paused = !0, x(m.dom, "ln-api-queue:paused", { reason: "auth" }), x(m.dom, "ln-api-queue:auth-required", {
          entryId: b.entry.entryId,
          chainKey: b.entry.chainKey
        })), m._emitPendingCount().then(() => {
          if (b.status === "dropped") return m._drain();
        });
    }).catch((b) => {
      x(m.dom, "ln-api-queue:error", { operation: "nack", entryId: _.entryId, error: b });
    });
  }, s.prototype._onRemap = function(o) {
    const m = this, _ = o.detail || {};
    return c.remap(m.scope, _.oldKey, _.newId).catch((b) => {
      x(m.dom, "ln-api-queue:error", { operation: "remap", error: b });
    });
  }, s.prototype._onResolveCreate = function(o) {
    const m = this, _ = o.detail || {};
    return c.resolveCreate(m.scope, _.entryId, _.oldKey, _.newId).then(() => m._emitPendingCount()).then(() => m._drain()).catch((b) => {
      x(m.dom, "ln-api-queue:error", {
        operation: "resolve-create",
        entryId: _.entryId,
        error: b
      });
    });
  }, s.prototype._onResume = function() {
    const o = this;
    return c.setPaused(o.scope, !1).then(() => (o._paused = !1, x(o.dom, "ln-api-queue:resumed", {}), o._drain())).catch((m) => {
      x(o.dom, "ln-api-queue:error", { operation: "resume", error: m });
    });
  }, s.prototype._onPause = function() {
    const o = this;
    return c.setPaused(o.scope, "manual").then(() => {
      o._paused = !0, x(o.dom, "ln-api-queue:paused", { reason: "manual" });
    }).catch((m) => {
      x(o.dom, "ln-api-queue:error", { operation: "pause", error: m });
    });
  }, s.prototype._onDrain = function() {
    const o = this;
    return c.resetFailed(o.scope).then(() => {
      const m = o._drainPromise;
      return m ? m.then(() => o._drain()) : o._drain();
    }).catch((m) => {
      x(o.dom, "ln-api-queue:error", { operation: "manual-drain", error: m });
    });
  }, s.prototype._onClear = function() {
    const o = this;
    return o._timers.forEach((m) => clearTimeout(m)), o._timers.clear(), c.clear(o.scope).then(() => {
      o._paused = !1, x(o.dom, "ln-api-queue:pending-count", { count: 0, scope: o.scope }), x(o.dom, "ln-api-queue:drained", { scope: o.scope });
    }).catch((m) => {
      x(o.dom, "ln-api-queue:error", { operation: "clear", error: m });
    });
  }, s.prototype._bindEvents = function() {
    const o = this;
    o._handlers = {
      enqueue: (m) => o._onEnqueue(m),
      ack: (m) => o._onAck(m),
      nack: (m) => o._onNack(m),
      remap: (m) => o._onRemap(m),
      resolveCreate: (m) => o._onResolveCreate(m),
      resume: () => o._onResume(),
      pause: () => o._onPause(),
      drain: () => o._onDrain(),
      clear: () => o._onClear()
    }, o.dom.addEventListener("ln-api-queue:request-enqueue", o._handlers.enqueue), o.dom.addEventListener("ln-api-queue:ack", o._handlers.ack), o.dom.addEventListener("ln-api-queue:nack", o._handlers.nack), o.dom.addEventListener("ln-api-queue:request-remap", o._handlers.remap), o.dom.addEventListener("ln-api-queue:resolve-create", o._handlers.resolveCreate), o.dom.addEventListener("ln-api-queue:request-resume", o._handlers.resume), o.dom.addEventListener("ln-api-queue:request-pause", o._handlers.pause), o.dom.addEventListener("ln-api-queue:request-drain", o._handlers.drain), o.dom.addEventListener("ln-api-queue:request-clear", o._handlers.clear);
  }, s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const o = this;
    o.dom.removeEventListener("ln-api-queue:request-enqueue", o._handlers.enqueue), o.dom.removeEventListener("ln-api-queue:ack", o._handlers.ack), o.dom.removeEventListener("ln-api-queue:nack", o._handlers.nack), o.dom.removeEventListener("ln-api-queue:request-remap", o._handlers.remap), o.dom.removeEventListener("ln-api-queue:resolve-create", o._handlers.resolveCreate), o.dom.removeEventListener("ln-api-queue:request-resume", o._handlers.resume), o.dom.removeEventListener("ln-api-queue:request-pause", o._handlers.pause), o.dom.removeEventListener("ln-api-queue:request-drain", o._handlers.drain), o.dom.removeEventListener("ln-api-queue:request-clear", o._handlers.clear), window.removeEventListener("online", o._onlineHandler), o._timers.forEach((m) => clearTimeout(m)), o._timers.clear(), delete o.dom[e];
  }, B(t, e, s, "ln-api-queue", {
    attributes: a
  });
})();
function Ui(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Pt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function Zo(t, e, n) {
  const l = Ui(t);
  return l === null || l < 0 ? 0 : Math.min(l, Math.min(e, n) / 2);
}
function ts(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function es(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function ns(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, l = e.xField || "label", p = e.yField || "value", f = e.includeZero !== !1, a = Zo(e.padding, n.width, n.height), c = Array.isArray(t) ? t : [], s = [];
  for (let u = 0; u < c.length; u++) {
    const v = c[u] || {}, h = Ui(v[p]);
    h !== null && s.push({
      record: v,
      sourceIndex: u,
      label: v[l] == null ? String(u + 1) : String(v[l]),
      value: h
    });
  }
  if (s.length === 0)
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
  let o = s[0].value, m = s[0].value;
  for (let u = 1; u < s.length; u++)
    s[u].value < o && (o = s[u].value), s[u].value > m && (m = s[u].value);
  let _ = o, b = m;
  f && (_ = Math.min(0, _), b = Math.max(0, b)), _ === b && (b === 0 ? b = 1 : b > 0 ? _ = 0 : b = 0);
  const g = Math.max(1, n.width - a * 2), d = Math.max(1, n.height - a * 2), r = b - _, i = n.y + n.height - a - (0 - _) / r * d, y = [];
  for (let u = 0; u < s.length; u++) {
    const v = s[u], h = s.length === 1 ? 0.5 : u / (s.length - 1), A = n.x + a + h * g, S = n.y + n.height - a - (v.value - _) / r * d;
    y.push({
      record: v.record,
      sourceIndex: v.sourceIndex,
      label: v.label,
      value: v.value,
      x: A,
      y: S,
      pointString: Pt(A) + "," + Pt(S)
    });
  }
  const w = y.map((u) => u.pointString).join(" ");
  let E = "";
  if (y.length > 0) {
    const u = y[0], v = y[y.length - 1], h = Pt(u.x) + "," + Pt(i), A = Pt(v.x) + "," + Pt(i);
    E = h + " " + w + " " + A;
  }
  return {
    points: y,
    linePoints: w,
    areaPoints: E,
    count: y.length,
    min: o,
    max: m,
    domainMin: _,
    domainMax: b,
    baselineY: i
  };
}
(function() {
  const t = "data-ln-chart", e = "lnChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (window[e] !== void 0) return;
  function l(o) {
    const m = o[e];
    m && m.requestData();
  }
  function p(o) {
    const m = o[e];
    m && m._render();
  }
  const f = {
    "data-ln-chart": { prop: "name", type: "string", read: V, fallback: "", effect: p, description: "Chart instance name or identifier" },
    "data-ln-chart-source": { type: "string", effect: l, description: "Source store or coordinator identifier" },
    "data-ln-chart-sort": { type: "string", effect: l, description: "Field name to sort chart series data by" },
    "data-ln-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: p, description: "Visual chart render type" },
    "data-ln-chart-x": { type: "string", effect: p, description: "Field name mapping to X axis" },
    "data-ln-chart-y": { type: "string", effect: p, description: "Field name mapping to Y axis" },
    "data-ln-chart-padding": { type: "integer", fallback: 20, min: 0, effect: p, description: "Internal plot padding in pixels" },
    "data-ln-chart-zero": { type: "boolean", effect: p, description: "Forces Y axis scale to start at zero" }
  }, a = Y(f);
  function c(o, m) {
    o && (o.textContent = m);
  }
  function s(o) {
    this.dom = o, X(this, o, a), this.source = o.getAttribute("data-ln-chart-source") || this.name, this.plot = o.querySelector("[data-ln-chart-plot]"), this.line = o.querySelector("[data-ln-chart-line]"), this.area = o.querySelector("[data-ln-chart-area]"), this.labels = o.querySelector("[data-ln-chart-labels]"), this.empty = o.querySelector("[data-ln-chart-empty]"), this.minimum = o.querySelector("[data-ln-chart-min]"), this.maximum = o.querySelector("[data-ln-chart-max]"), this.count = o.querySelector("[data-ln-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const m = this;
    return this._onSetData = function(_) {
      const b = _.detail || {};
      m._data = Array.isArray(b.data) ? b.data : [], m.isLoaded = !0, m._setLoading(!1), m._render();
    }, this._onSetLoading = function(_) {
      m._setLoading(!!(_.detail && _.detail.loading));
    }, this._onRefresh = function() {
      m.requestData();
    }, o.addEventListener("ln-chart:set-data", this._onSetData), o.addEventListener("ln-chart:set-loading", this._onSetLoading), o.addEventListener("ln-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const o = this.dom.getAttribute("data-ln-chart-padding"), m = o === null ? NaN : Number(o), _ = (this.dom.getAttribute("data-ln-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ln-chart-x") || "label",
      yField: this.dom.getAttribute("data-ln-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ln-chart-zero") !== "false",
      padding: Number.isFinite(m) && m >= 0 ? m : 16,
      type: _ === "area" || _ === "polygon" ? "area" : "line",
      viewBox: this.plot && ts(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(o) {
    this.dom.classList.toggle("ln-chart--loading", o), this.dom.setAttribute("aria-busy", o ? "true" : "false");
  }, s.prototype._renderLabels = function(o) {
    if (!this.labels || (this.labels.replaceChildren(), o.count === 0)) return;
    const m = this.name + "-label", _ = '[data-ln-template="' + m + '"]';
    if (!this.dom.querySelector(_) && !document.querySelector(_)) return;
    const b = it(this.dom, m, "ln-chart");
    if (!b) return;
    const g = tt(this.dom);
    for (const d of o.points) {
      const r = b.cloneNode(!0);
      ne(r, {
        label: d.label,
        value: rt(d.value, g)
      }), this.labels.appendChild(r);
    }
  }, s.prototype._render = function() {
    const o = this._readOptions(), m = ns(this._data, o);
    this.model = m, this.line && (this.line.setAttribute("points", m.linePoints), this.line.toggleAttribute("hidden", m.count === 0)), this.area && (this.area.setAttribute("points", m.areaPoints), this.area.toggleAttribute("hidden", m.count === 0 || o.type !== "area"));
    const _ = m.count === 0;
    this.dom.classList.toggle("ln-chart--empty", _), this.empty && this.empty.toggleAttribute("hidden", !_);
    const b = tt(this.dom);
    c(this.minimum, rt(m.min, b)), c(this.maximum, rt(m.max, b)), c(this.count, rt(m.count, b)), this._renderLabels(m), x(this.dom, "ln-chart:rendered", {
      chart: this.name,
      count: m.count,
      min: m.min,
      max: m.max
    });
  }, s.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ln-chart-source") || this.name, x(this.dom, "ln-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: es(this.dom.getAttribute("data-ln-chart-sort")),
      filters: {},
      search: ""
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-chart:set-data", this._onSetData), this.dom.removeEventListener("ln-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, B(t, e, s, "ln-chart", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-options", e = "lnOptions";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-options": { prop: "_storeName", type: "string", read: V, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ln-options-value": { prop: "_valueField", type: "string", read: V, fallback: "id", description: "Field name used for option value attribute" },
    "data-ln-options-label": { prop: "_labelField", type: "string", read: V, fallback: "name", description: "Field name used for option visible label text" }
  }, l = Y(n);
  function p(f) {
    this.dom = f, X(this, f, l);
    const a = this;
    return this._onSetData = function(c) {
      c.detail && a._rebuild(c.detail.data || []);
    }, f.addEventListener("ln-options:set-data", this._onSetData), x(f, "ln-options:request-data", { options: this._storeName }), this;
  }
  p.prototype._rebuild = function(f) {
    const a = this.dom, c = this._valueField, s = this._labelField, o = a.getAttribute("data-ln-value") || a.value, m = a.querySelectorAll("option");
    for (let b = m.length - 1; b >= 0; b--)
      m[b].value !== "" && a.removeChild(m[b]);
    for (let b = 0; b < f.length; b++) {
      const g = f[b], d = document.createElement("option");
      d.value = String(g[c]), d.textContent = g[s] != null ? g[s] : "", a.appendChild(d);
    }
    const _ = a.options;
    for (let b = 0; b < _.length; b++)
      if (_[b].value === String(o)) {
        a.value = String(o);
        break;
      }
  }, p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-options:set-data", this._onSetData), delete this.dom[e]);
  }, B(t, e, p, "ln-options", {
    attributes: n
  });
})();
function is(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), l = t.slice(e + 1).trim();
  if (!n) return null;
  const p = {};
  return p[n] = [l], p;
}
function rs(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ln-stat", e = "lnStat";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-stat": { prop: "_storeName", type: "string", read: V, fallback: "", description: "Store or entity name to count" },
    "data-ln-stat-filter": { prop: "_filterRaw", type: "string", read: V, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, l = Y(n);
  function p(f) {
    return this.dom = f, X(this, f, l), this._onSetCount = function(a) {
      f.textContent = rs(a.detail && a.detail.count), f.classList.remove("is-loading");
    }, f.addEventListener("ln-stat:set-count", this._onSetCount), x(f, "ln-stat:request-count", {
      stat: this._storeName,
      filters: is(this._filterRaw)
    }), this;
  }
  p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, B(t, e, p, "ln-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ln-icon-sprite", e = "#ln-icon-", n = "#ln-icon-custom-", l = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set();
  let f = null;
  const a = (window.LN_ICON_CDN || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), c = (window.LN_ICON_CUSTOM_CDN || "").replace(/\/$/, ""), s = "lni:", o = "lni:v", m = "1";
  function _() {
    try {
      if (localStorage.getItem(o) !== m) {
        for (let w = localStorage.length - 1; w >= 0; w--) {
          const E = localStorage.key(w);
          E && E.indexOf(s) === 0 && localStorage.removeItem(E);
        }
        localStorage.setItem(o, m);
      }
    } catch {
    }
  }
  _();
  function b() {
    return f || (f = document.getElementById(t), f || (f = document.createElementNS("http://www.w3.org/2000/svg", "svg"), f.id = t, f.setAttribute("hidden", ""), f.setAttribute("aria-hidden", "true"), f.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(f, document.body.firstChild))), f;
  }
  function g(w) {
    return w.indexOf(n) === 0 ? c + "/" + w.slice(n.length) + ".svg" : a + "/" + w.slice(e.length) + ".svg";
  }
  function d(w, E) {
    const u = E.match(/viewBox="([^"]+)"/), v = u ? u[1] : "0 0 24 24", h = E.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), A = h ? h[1].trim() : "", S = E.match(/<svg([^>]*)>/i), C = S ? S[1] : "", T = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    T.id = w, T.setAttribute("viewBox", v), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(k) {
      const I = C.match(new RegExp(k + '="([^"]*)"'));
      I && T.setAttribute(k, I[1]);
    }), T.innerHTML = A, b().querySelector("defs").appendChild(T);
  }
  function r(w) {
    if (l.has(w) || p.has(w)) return;
    if (w.indexOf(n) === 0 && !c) {
      console.warn("[ln-icon] Custom icon requested but no CUSTOM_CDN configured:", w);
      return;
    }
    const E = w.slice(1);
    try {
      const v = localStorage.getItem(s + E);
      if (v) {
        d(E, v), l.add(w);
        return;
      }
    } catch {
    }
    p.add(w);
    const u = g(w);
    fetch(u).then(function(v) {
      if (!v.ok) throw new Error(v.status);
      return v.text();
    }).then(function(v) {
      d(E, v), l.add(w), p.delete(w);
      try {
        localStorage.setItem(s + E, v);
      } catch {
      }
    }).catch(function(v) {
      console.error("[ln-icon] Fetch failed for:", E, v), p.delete(w);
    });
  }
  function i(w) {
    const E = 'use[href^="' + e + '"], use[href^="' + n + '"]', u = w.querySelectorAll ? w.querySelectorAll(E) : [];
    if (w.matches && w.matches(E)) {
      const v = w.getAttribute("href");
      v && r(v);
    }
    Array.prototype.forEach.call(u, function(v) {
      const h = v.getAttribute("href");
      h && r(h);
    });
  }
  function y() {
    i(document), gt(function() {
      rn({
        query: 'use[href^="#ln-icon-"]',
        onInit: function(w) {
          i(w);
        }
      }), ie(["href"], function(w) {
        if ((w.tagName ? w.tagName.toLowerCase() : "") === "use") {
          const u = w.getAttribute("href");
          u && (u.indexOf(e) === 0 || u.indexOf(n) === 0) && r(u);
        }
      });
    }, "ln-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", y) : y();
})();
const dn = /* @__PURE__ */ new Set([
  "data-ln-accordion",
  "data-ln-ajax",
  "data-ln-api-base-url",
  "data-ln-api-connector",
  "data-ln-api-connector-query-debounce",
  "data-ln-api-endpoint",
  "data-ln-api-headers",
  "data-ln-api-param-limit",
  "data-ln-api-param-offset",
  "data-ln-api-param-search",
  "data-ln-api-param-sort-dir",
  "data-ln-api-param-sort-field",
  "data-ln-api-path",
  "data-ln-api-queue",
  "data-ln-api-queue-online",
  "data-ln-attr",
  "data-ln-autoresize",
  "data-ln-autosave",
  "data-ln-autosave-clear",
  "data-ln-autosave-debounce-input",
  "data-ln-autosave-exclude",
  "data-ln-chart",
  "data-ln-chart-area",
  "data-ln-chart-count",
  "data-ln-chart-empty",
  "data-ln-chart-labels",
  "data-ln-chart-line",
  "data-ln-chart-max",
  "data-ln-chart-min",
  "data-ln-chart-padding",
  "data-ln-chart-plot",
  "data-ln-chart-sort",
  "data-ln-chart-source",
  "data-ln-chart-type",
  "data-ln-chart-x",
  "data-ln-chart-y",
  "data-ln-chart-zero",
  "data-ln-circular-progress",
  "data-ln-circular-progress-label",
  "data-ln-circular-progress-max",
  "data-ln-class",
  "data-ln-col",
  "data-ln-confirm",
  "data-ln-confirm-active",
  "data-ln-confirm-announcer",
  "data-ln-confirm-idle",
  "data-ln-confirm-state",
  "data-ln-confirm-timeout",
  "data-ln-connector",
  "data-ln-couchdb-auth",
  "data-ln-couchdb-connector",
  "data-ln-couchdb-db",
  "data-ln-couchdb-headers",
  "data-ln-couchdb-url",
  "data-ln-count",
  "data-ln-count-duration",
  "data-ln-data-coordinator",
  "data-ln-data-coordinator-connector",
  "data-ln-data-coordinator-filters",
  "data-ln-data-coordinator-mapper",
  "data-ln-data-coordinator-no-autosync",
  "data-ln-data-coordinator-scope",
  "data-ln-data-coordinator-search",
  "data-ln-data-coordinator-sort-direction",
  "data-ln-data-coordinator-sort-field",
  "data-ln-data-coordinator-stale",
  "data-ln-data-store",
  "data-ln-data-store-frozen",
  "data-ln-data-store-indexes",
  "data-ln-data-store-no-autosync",
  "data-ln-data-store-no-local-query",
  "data-ln-data-store-search-fields",
  "data-ln-data-store-seed",
  "data-ln-data-store-stale",
  "data-ln-date",
  "data-ln-date-dict",
  "data-ln-date-dict-key",
  "data-ln-date-field",
  "data-ln-date-format",
  "data-ln-date-label",
  "data-ln-date-locale",
  "data-ln-debug",
  "data-ln-dropdown",
  "data-ln-dropdown-menu",
  "data-ln-dropdown-placement",
  "data-ln-dropdown-position",
  "data-ln-editor",
  "data-ln-editor-action",
  "data-ln-editor-source",
  "data-ln-empty",
  "data-ln-empty-state",
  "data-ln-empty-when",
  "data-ln-error",
  "data-ln-external-link",
  "data-ln-external-links-hint",
  "data-ln-external-links-label",
  "data-ln-field",
  "data-ln-fill-as",
  "data-ln-fill-form",
  "data-ln-fill-id",
  "data-ln-fillable",
  "data-ln-filter",
  "data-ln-filter-col",
  "data-ln-filter-hide",
  "data-ln-filter-key",
  "data-ln-filter-options",
  "data-ln-filter-reset",
  "data-ln-filter-search",
  "data-ln-filter-target",
  "data-ln-filter-value",
  "data-ln-filter-values",
  "data-ln-fluid",
  "data-ln-form",
  "data-ln-form-action-edit",
  "data-ln-form-action-method",
  "data-ln-hash",
  "data-ln-include",
  "data-ln-initial-value",
  "data-ln-item",
  "data-ln-item-action",
  "data-ln-item-id",
  "data-ln-item-select",
  "data-ln-key",
  "data-ln-key-allow-input",
  "data-ln-key-for",
  "data-ln-key-map",
  "data-ln-key-modifier",
  "data-ln-key-target",
  "data-ln-link",
  "data-ln-list",
  "data-ln-list-body",
  "data-ln-list-count",
  "data-ln-list-empty",
  "data-ln-list-field",
  "data-ln-list-filtered",
  "data-ln-list-select-all",
  "data-ln-list-selectable",
  "data-ln-list-selected",
  "data-ln-list-source",
  "data-ln-list-total",
  "data-ln-list-window",
  "data-ln-list-window-page",
  "data-ln-list-window-threshold",
  "data-ln-marquee",
  "data-ln-marquee-clone",
  "data-ln-modal",
  "data-ln-modal-close",
  "data-ln-modal-for",
  "data-ln-modal-mode",
  "data-ln-modal-when",
  "data-ln-nav",
  "data-ln-nav-exact",
  "data-ln-number",
  "data-ln-number-decimals",
  "data-ln-number-max",
  "data-ln-number-min",
  "data-ln-obfuscator",
  "data-ln-obfuscator-codec",
  "data-ln-obfuscator-key",
  "data-ln-options",
  "data-ln-options-label",
  "data-ln-options-value",
  "data-ln-outlet",
  "data-ln-panel",
  "data-ln-persist",
  "data-ln-persist-scope",
  "data-ln-picklist",
  "data-ln-picklist-list",
  "data-ln-picklist-max",
  "data-ln-popover",
  "data-ln-popover-for",
  "data-ln-popover-placement",
  "data-ln-popover-position",
  "data-ln-progress",
  "data-ln-progress-max",
  "data-ln-query",
  "data-ln-render-key",
  "data-ln-repeater",
  "data-ln-repeater-add",
  "data-ln-repeater-add-for",
  "data-ln-repeater-item",
  "data-ln-repeater-list",
  "data-ln-repeater-max",
  "data-ln-repeater-min",
  "data-ln-repeater-reindex",
  "data-ln-repeater-remove",
  "data-ln-reveal",
  "data-ln-route",
  "data-ln-route-keep",
  "data-ln-route-target",
  "data-ln-route-title",
  "data-ln-router-base",
  "data-ln-router-hydrate",
  "data-ln-scroll",
  "data-ln-scroll-behavior",
  "data-ln-scroll-block",
  "data-ln-scroll-delay",
  "data-ln-scroll-focus",
  "data-ln-scroll-set",
  "data-ln-scroll-update-hash",
  "data-ln-scrollspy",
  "data-ln-search",
  "data-ln-search-clear",
  "data-ln-search-clear-for",
  "data-ln-search-exclude",
  "data-ln-search-fields",
  "data-ln-search-for",
  "data-ln-search-hide",
  "data-ln-search-items",
  "data-ln-show",
  "data-ln-slug-from",
  "data-ln-sort",
  "data-ln-sort-dir",
  "data-ln-sort-exclude",
  "data-ln-sort-field",
  "data-ln-sort-icon",
  "data-ln-sort-items",
  "data-ln-sort-state",
  "data-ln-sortable",
  "data-ln-sortable-handle",
  "data-ln-stat",
  "data-ln-stat-card",
  "data-ln-stat-filter",
  "data-ln-stat-label",
  "data-ln-stat-trend",
  "data-ln-stat-value",
  "data-ln-step",
  "data-ln-step-label",
  "data-ln-stepper",
  "data-ln-store",
  "data-ln-tab",
  "data-ln-table",
  "data-ln-table-body",
  "data-ln-table-cell-attr",
  "data-ln-table-clear",
  "data-ln-table-clear-all",
  "data-ln-table-col",
  "data-ln-table-col-filter",
  "data-ln-table-col-select",
  "data-ln-table-col-sort",
  "data-ln-table-coordinator",
  "data-ln-table-count",
  "data-ln-table-dict",
  "data-ln-table-empty",
  "data-ln-table-empty-when",
  "data-ln-table-filter-col",
  "data-ln-table-filtered",
  "data-ln-table-loading",
  "data-ln-table-row",
  "data-ln-table-row-action",
  "data-ln-table-row-id",
  "data-ln-table-row-select",
  "data-ln-table-select-all-label",
  "data-ln-table-selectable",
  "data-ln-table-selected",
  "data-ln-table-sort",
  "data-ln-table-source",
  "data-ln-table-total",
  "data-ln-table-window",
  "data-ln-table-window-page",
  "data-ln-table-window-threshold",
  "data-ln-tabs",
  "data-ln-tabs-active",
  "data-ln-tabs-default",
  "data-ln-tabs-focus",
  "data-ln-tabs-key",
  "data-ln-template",
  "data-ln-time",
  "data-ln-time-locale",
  "data-ln-toast",
  "data-ln-toast-close",
  "data-ln-toast-item",
  "data-ln-toast-max",
  "data-ln-toast-timeout",
  "data-ln-toast-when",
  "data-ln-toggle",
  "data-ln-toggle-action",
  "data-ln-toggle-for",
  "data-ln-tooltip",
  "data-ln-tooltip-enhance",
  "data-ln-tooltip-enhanced",
  "data-ln-tooltip-placement",
  "data-ln-tooltip-position",
  "data-ln-translatable",
  "data-ln-translatable-lang",
  "data-ln-translations",
  "data-ln-translations-active",
  "data-ln-translations-add",
  "data-ln-translations-default",
  "data-ln-translations-dict",
  "data-ln-translations-lang",
  "data-ln-translations-locales",
  "data-ln-translations-menu",
  "data-ln-translations-placeholder",
  "data-ln-translations-prefix",
  "data-ln-translations-remove-label",
  "data-ln-typewriter",
  "data-ln-typewriter-hold",
  "data-ln-typewriter-speed",
  "data-ln-ui-coordinator",
  "data-ln-upload",
  "data-ln-upload-accept",
  "data-ln-upload-action",
  "data-ln-upload-delete",
  "data-ln-upload-dict",
  "data-ln-upload-ext",
  "data-ln-upload-file-field",
  "data-ln-upload-id",
  "data-ln-upload-ids-field",
  "data-ln-upload-item",
  "data-ln-upload-list",
  "data-ln-upload-local-id",
  "data-ln-upload-max-files",
  "data-ln-upload-max-size",
  "data-ln-upload-progress",
  "data-ln-upload-size",
  "data-ln-upload-state",
  "data-ln-upload-zone",
  "data-ln-validate",
  "data-ln-validate-error",
  "data-ln-validate-errors",
  "data-ln-value",
  "data-ln-websocket-connector",
  "data-ln-websocket-connector-url"
]);
function os(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let l = 0; l <= e.length; l++) n[l] = [l];
  for (let l = 0; l <= t.length; l++) n[0][l] = l;
  for (let l = 1; l <= e.length; l++)
    for (let p = 1; p <= t.length; p++)
      e.charAt(l - 1) === t.charAt(p - 1) ? n[l][p] = n[l - 1][p - 1] : n[l][p] = Math.min(
        n[l - 1][p - 1] + 1,
        n[l][p - 1] + 1,
        n[l - 1][p] + 1
      );
  return n[e.length][t.length];
}
function ss(t, e = dn) {
  if (e.has(t)) return null;
  let n = null, l = 1 / 0;
  const p = Math.max(3, Math.floor(t.length * 0.4));
  for (const f of e) {
    if (Math.abs(t.length - f.length) > 3 || Math.abs(t.length - f.length) >= l) continue;
    const a = os(t, f);
    a < l && (l = a, n = f);
  }
  return l <= p ? n : null;
}
function zi(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function as(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const l = [], p = [n, ...n.querySelectorAll("*")];
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (a.attributes)
      for (let c = 0; c < a.attributes.length; c++) {
        const s = a.attributes[c];
        if (s.name.startsWith("data-ln-") && s.name.endsWith("-for")) {
          const o = (s.value || "").trim();
          if (!o) {
            l.push({
              type: "id-empty",
              element: a,
              attribute: s.name,
              targetId: "",
              message: `[ln-debug] Empty ID reference in <${a.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          e.getElementById(o) || e.querySelector("#" + zi(o)) || l.push({
            type: "id-unresolved",
            element: a,
            attribute: s.name,
            targetId: o,
            message: `[ln-debug] Unresolved ID reference: <${a.tagName.toLowerCase()} ${s.name}="${o}"> targets "#${o}", but no element with id="${o}" exists in the document.`
          });
        }
      }
  }
  return l;
}
function ls(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const l = [], p = [n, ...n.querySelectorAll("*")];
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (a.attributes)
      for (let c = 0; c < a.attributes.length; c++) {
        const s = a.attributes[c];
        if (s.name.startsWith("data-ln-") && (s.name.endsWith("-source") || s.name.endsWith("-store")) && s.name !== "data-ln-data-store") {
          const m = (s.value || "").trim();
          if (!m) {
            l.push({
              type: "store-empty",
              element: a,
              attribute: s.name,
              storeName: "",
              message: `[ln-debug] Empty store reference in <${a.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          const _ = zi(m), b = e.querySelector(`[data-ln-data-store="${_}"], [data-ln-store="${_}"]`), g = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(m);
          !b && !g && l.push({
            type: "store-unresolved",
            element: a,
            attribute: s.name,
            storeName: m,
            message: `[ln-debug] Unresolved store reference: <${a.tagName.toLowerCase()} ${s.name}="${m}"> targets store "${m}", but no [data-ln-data-store="${m}"] exists in the document.`
          });
        }
      }
  }
  return l;
}
function cs(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], l = Array.from(e.querySelectorAll("[data-ln-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ln-data-store") && l.unshift(e);
  const p = /* @__PURE__ */ new Map();
  for (let f = 0; f < l.length; f++) {
    const a = l[f], c = (a.getAttribute("data-ln-data-store") || "").trim();
    c && (p.has(c) || p.set(c, []), p.get(c).push(a));
  }
  for (const [f, a] of p.entries())
    a.length > 1 && n.push({
      type: "store-duplicate",
      storeName: f,
      elements: a,
      message: `[ln-debug] Duplicate store name: Multiple elements declare data-ln-data-store="${f}". Store names must be unique across the document.`
    });
  return n;
}
function ds(t = typeof document < "u" ? document : null, e = dn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const l = [], p = [n, ...n.querySelectorAll("*")];
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (a.attributes)
      for (let c = 0; c < a.attributes.length; c++) {
        const s = a.attributes[c];
        if (!s.name.startsWith("data-ln-") || e.has(s.name)) continue;
        const o = ss(s.name, e);
        l.push({
          type: "attribute-unknown",
          element: a,
          attribute: s.name,
          suggestion: o,
          message: `[ln-debug] Unknown attribute "${s.name}" on <${a.tagName.toLowerCase()}>.${o ? ` Did you mean "${o}"?` : ""}`
        });
      }
  }
  return l;
}
function je(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || dn, l = as(t), p = ls(t), f = cs(t), a = ds(t, n), c = [
    ...l,
    ...p,
    ...f,
    ...a
  ];
  if (!e.silent)
    for (let s = 0; s < c.length; s++)
      console.warn(c[s].message);
  return {
    idIssues: l,
    storeIssues: p,
    uniquenessIssues: f,
    spellingIssues: a,
    total: c.length
  };
}
let qe = null;
function ue(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !ee()) return;
  clearTimeout(qe);
  const l = () => {
    qe = setTimeout(() => {
      qe = null;
      const p = je(t);
      n && n(p);
    }, e);
  };
  if (Zn() > 0) return ut(l);
  l();
}
function us(t, e, n, l) {
  t === "event" ? (console.groupCollapsed("[ln-debug] event", e), console.log("target", n), console.log("detail", l), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ln-debug] attr", e), console.log("target", n), console.log("old → new", l.oldValue, "→", l.newValue), console.groupEnd());
}
let Lt = [];
function fs() {
  Lt = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && Lt.push(document.body);
}
function Ki(t) {
  if (t === window || t === document)
    return Lt.indexOf(document.body) !== -1;
  for (let e = 0; e < Lt.length; e++)
    if (Lt[e].contains(t)) return !0;
  return !1;
}
function hs(t, e, n, l) {
  Ki(n) && us(t, e, n, l);
}
function We() {
  fs(), Zi(Lt.length > 0 ? hs : null, Lt.length > 0 ? Ki : null);
}
function Hn() {
  We();
}
function ps() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, gt(function() {
    We(), ie(["data-ln-debug"], We);
  }, "ln-debug")));
}
(function() {
  const t = "data-ln-debug", e = "lnDebug";
  if (typeof window < "u" && window[e] !== void 0) return;
  const n = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  ps();
  function l(f) {
    return this.dom = f, ue(f), Hn(), this;
  }
  l.prototype.verify = function(f, a) {
    return je(f || (this.dom ? this.dom.ownerDocument || this.dom : document), a);
  }, l.prototype.destroy = function() {
    delete this.dom[e], Hn();
  };
  const p = B(t, e, l, "ln-debug", {
    attributes: n,
    onInit: (f) => ue(f),
    onSubtreeChange: (f) => ue(f)
  });
  p.verify = function(f, a) {
    return je(f || document, a);
  }, p.schedule = function(f, a, c) {
    return ue(f || document, a, c);
  };
})();
