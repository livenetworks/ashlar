function Qn() {
  return typeof window > "u" ? !1 : window.lnDebug === !0 ? !0 : !!(window.lnCore && window.lnCore._debugSink);
}
function Bt() {
  if (Qn()) return !0;
  if (typeof document < "u") {
    if (document.documentElement && document.documentElement.hasAttribute("data-ln-debug")) return !0;
    if (document.body)
      return document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null;
  }
  return !1;
}
function Je(t) {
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
      let d = null;
      for (let p = 1; p < e.length; p++)
        if (e[p] && e[p].nodeType === 1) {
          d = e[p];
          break;
        }
      if (!Je(d))
        return;
    }
    t.apply(console, e);
  };
}
function mr(t, e) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = t, window.lnCore._debugIsContained = e || null;
}
function gr(t) {
  window.lnCore = window.lnCore || {}, window.lnCore._persistSink = t;
}
function x(t, e, n) {
  const d = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, d), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: d
  }));
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.dispatch = x);
function K(t, e, n) {
  const d = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, d);
  const p = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: d
  });
  return t.dispatchEvent(p), p;
}
function Xn(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter();
  const d = {
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  d[n] = t.name, x(t.dom, e, d);
}
function ht(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      ht(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function $t(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Ct(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function _r(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function Ye(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function br(t, e) {
  return !t || !document.contains(t) || Ye(t) || e && typeof t[e] != "function" ? !1 : $t(t);
}
function Jn(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  return !(!n || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || n.startsWith("mailto:") || n.startsWith("tel:") || n === "#" || n.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function _t(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ln-value") ? t.getAttribute("data-ln-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function Yn(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function Ze(t, e) {
  const n = !!(e && e.typed), d = e && e.exclude, p = {}, f = t.elements, a = {};
  if (n)
    for (let u = 0; u < f.length; u++) {
      const l = f[u];
      l.name && l.type === "checkbox" && !l.disabled && (a[l.name] = (a[l.name] || 0) + 1);
    }
  for (let u = 0; u < f.length; u++) {
    const l = f[u];
    if (!(!l.name || l.disabled || l.type === "file" || l.type === "submit" || l.type === "button") && !(d && l.matches && l.matches(d)))
      if (l.type === "checkbox")
        n && a[l.name] === 1 ? p[l.name] = l.checked : (p[l.name] || (p[l.name] = []), l.checked && p[l.name].push(l.value));
      else if (l.type === "radio")
        l.checked && (p[l.name] = l.value);
      else if (l.type === "select-multiple") {
        p[l.name] = [];
        for (let s = 0; s < l.options.length; s++)
          l.options[s].selected && p[l.name].push(l.options[s].value);
      } else if (n && l.type === "hidden")
        p[l.name] = l.value;
      else if (n && (l.type === "number" || l.type === "range")) {
        const s = Number(l.value);
        p[l.name] = l.value === "" || isNaN(s) ? null : s;
      } else
        p[l.name] = l.value;
  }
  return p;
}
function de(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function tn(t, e) {
  const n = t.elements, d = [], p = {};
  for (let f = 0; f < n.length; f++) {
    const a = n[f];
    a.name && a.type === "checkbox" && (p[a.name] = (p[a.name] || 0) + 1);
  }
  for (let f = 0; f < n.length; f++) {
    const a = n[f];
    if (a.type === "file" || a.type === "submit" || a.type === "button") continue;
    const u = a.getAttribute("data-ln-fill-as") || a.name;
    if (!u || !(u in e)) continue;
    const l = e[u];
    if (a.type === "checkbox") {
      if (Array.isArray(l))
        a.checked = l.indexOf(a.value) !== -1;
      else if (p[a.name] > 1) {
        const s = String(l).split(",").map(function(m) {
          return m.trim();
        });
        a.checked = s.indexOf(a.value) !== -1;
      } else
        a.checked = de(l);
      d.push(a);
    } else if (a.type === "radio")
      a.checked = a.value === String(l), d.push(a);
    else if (a.type === "select-multiple") {
      if (Array.isArray(l))
        for (let s = 0; s < a.options.length; s++)
          a.options[s].selected = l.indexOf(a.options[s].value) !== -1;
      d.push(a);
    } else
      a.value = l, a.tagName === "SELECT" && l != null && a.setAttribute("data-ln-value", l), d.push(a);
  }
  return d;
}
function en(t, e, { get: n, set: d }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(p) {
      d ? d.call(this, p, (f) => e.set.call(this, f)) : e.set.call(this, p);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = de, window.lnCore.populateForm = tn, window.lnCore.serializeForm = Ze, window.lnCore.resolveFormMethod = Yn);
function yt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function zt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function Zn(t, e = "ln-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const ti = {};
function yr(t, e) {
  ti[t] = e;
}
function vr(t) {
  return ti[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = yr, window.lnCore.getDataMapper = vr);
function J(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Ut() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, ht(function() {
    new MutationObserver(function() {
      x(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const ei = {};
function ni(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  ei[n] = e;
}
function Et(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return ei[e] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = ni, window.lnCore.getLocaleFallback = Et, window.lnCore.ensureLocaleObserver = Ut);
function wr(t) {
  const e = t.length, n = new Int32Array(e), d = [];
  for (let a = 0; a < e; a++) {
    const u = t[a];
    let l = 0, s = d.length;
    for (; l < s; ) {
      const m = l + s >> 1;
      t[d[m]] < u ? l = m + 1 : s = m;
    }
    n[a] = l > 0 ? d[l - 1] : -1, d[l] = a;
  }
  const p = new Array(d.length);
  let f = d.length ? d[d.length - 1] : -1;
  for (let a = d.length - 1; a >= 0; a--)
    p[a] = t[f], f = n[f];
  return p;
}
function Ar(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function Pt(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (let _ = 0; _ < e.length; _++) n.set(e[_], _);
  const d = [];
  let p = !0, f = !1;
  for (let _ = t.firstChild; _; _ = _.nextSibling) {
    const b = n.get(_);
    if (b === void 0) {
      f = !0;
      continue;
    }
    d.length && b < d[d.length - 1] && (p = !1), d.push(b);
  }
  if (f)
    if (!d.length)
      t.textContent = "";
    else
      for (let _ = t.firstChild; _; ) {
        const b = _.nextSibling;
        n.has(_) || t.removeChild(_), _ = b;
      }
  const a = new Uint8Array(e.length), u = p ? d : wr(d);
  for (let _ = 0; _ < u.length; _++) a[u[_]] = 1;
  let l = null, s = null, m = null;
  for (let _ = e.length - 1; _ >= 0; _--) {
    const b = e[_];
    if (b.parentNode !== t) {
      s || (s = document.createDocumentFragment()), s.insertBefore(b, s.firstChild), m = b;
      continue;
    }
    s && (t.insertBefore(s, l), s = null, l = m), !a[_] && b.nextSibling !== l && Ar(t, b, l), l = b;
  }
  s && t.insertBefore(s, l);
}
const re = /* @__PURE__ */ new Map();
function ue(t, e) {
  let n = re.has(t) ? re.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ln-template") !== t) && (n = document.querySelector('[data-ln-template="' + t + '"]'), n ? re.set(t, new WeakRef(n)) : re.delete(t)), n ? n.content.cloneNode(!0) : (console.warn("[" + (e || "ln-core") + '] Template "' + t + '" not found'), null);
}
function tt(t, e, n) {
  if (t) {
    const d = t.querySelector('[data-ln-template="' + e + '"]');
    if (d) return d.content.cloneNode(!0);
  }
  return ue(e, n);
}
const nn = "[data-ln-fillable], [data-ln-render-key]";
function jt(t, e) {
  const n = e.parentElement, d = n ? n.closest(nn) : null;
  return d !== null && d !== t && t.contains(d);
}
function ii(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function ot(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(nn) !== null, d = t.querySelectorAll("[data-ln-field]");
  for (let u = 0; u < d.length; u++) {
    const l = d[u], s = e[l.getAttribute("data-ln-field")];
    s === void 0 || n && jt(t, l) || ii(l, s);
  }
  const p = t.querySelectorAll("[data-ln-attr]");
  for (let u = 0; u < p.length; u++) {
    const l = p[u];
    if (n && jt(t, l)) continue;
    const s = l.getAttribute("data-ln-attr").split(",");
    for (let m = 0; m < s.length; m++) {
      const _ = s[m].trim().split(":");
      if (_.length !== 2) continue;
      const b = _[0].trim(), g = e[_[1].trim()];
      if (g !== void 0)
        if (g === null)
          l.hasAttribute(b) && (l.removeAttribute(b), b === "value" && "value" in l && (l.value = ""));
        else {
          const h = String(g);
          l.getAttribute(b) !== h && (l.setAttribute(b, h), b === "value" && "value" in l && (l.value = h));
        }
    }
  }
  const f = t.querySelectorAll("[data-ln-show]");
  for (let u = 0; u < f.length; u++) {
    const l = f[u], s = l.getAttribute("data-ln-show");
    s in e && !(n && jt(t, l)) && l.classList.toggle("hidden", !e[s]);
  }
  const a = t.querySelectorAll("[data-ln-class]");
  for (let u = 0; u < a.length; u++) {
    const l = a[u];
    if (n && jt(t, l)) continue;
    const s = l.getAttribute("data-ln-class").split(",");
    for (let m = 0; m < s.length; m++) {
      const _ = s[m].trim().split(":");
      if (_.length !== 2) continue;
      const b = _[0].trim(), g = _[1].trim();
      g in e && l.classList.toggle(b, !!e[g]);
    }
  }
  return t;
}
function Er(t, e) {
  t.matches && t.matches("[data-ln-form], [data-ln-fillable]") && (window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ln-form], [data-ln-fillable]");
  for (let d = 0; d < n.length; d++)
    window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", n[d], e ?? null), n[d].dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._fillBound || (window.lnCore._fillBound = !0, document.addEventListener("ln-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ln-fillable]")))
    if (t.detail)
      ot(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(nn) !== null, d = e.querySelectorAll("[data-ln-field]");
      for (let p = 0; p < d.length; p++)
        n && jt(e, d[p]) || ii(d[p], null);
    }
})));
function rn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const f = n.currentNode;
    f.textContent.indexOf("{{") !== -1 && (f.textContent = f.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(a, u) {
        return e[u] != null ? e[u] : "";
      }
    ));
  }
  const d = function(f, a) {
    return e[a] != null ? e[a] : "";
  }, p = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && p.push(t);
  for (let f = 0; f < p.length; f++) {
    const a = p[f], u = a.attributes;
    for (let l = 0; l < u.length; l++) {
      const s = u[l];
      s.value.indexOf("{{") !== -1 && a.setAttribute(s.name, s.value.replace(/\{\{\s*(\w+)\s*\}\}/g, d));
    }
  }
  return t;
}
const Sr = /\{\{\s*(\w+)\s*\}\}/g;
function wn(t, e) {
  return t.replace(Sr, function(n, d) {
    const p = e[d];
    return p ?? "";
  });
}
function ri(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const f = n.currentNode;
    if (f.nodeValue.indexOf("{{") === -1) continue;
    const a = f.parentNode;
    e.push({ node: f, el: a.childNodes.length === 1 ? a : null, raw: f.nodeValue, last: f.nodeValue });
  }
  const d = [], p = Array.from(t.querySelectorAll("*"));
  p.push(t);
  for (let f = 0; f < p.length; f++) {
    const a = p[f].attributes;
    for (let u = 0; u < a.length; u++)
      a[u].value.indexOf("{{") !== -1 && d.push({ el: p[f], name: a[u].name, raw: a[u].value, last: a[u].value });
  }
  return { texts: e, attrs: d };
}
function Re(t, e) {
  const n = t.texts;
  for (let p = 0; p < n.length; p++) {
    const f = n[p], a = wn(f.raw, e);
    a !== f.last && (f.last = a, f.el ? f.el.textContent = a : f.node.nodeValue = a);
  }
  const d = t.attrs;
  for (let p = 0; p < d.length; p++) {
    const f = d[p], a = wn(f.raw, e);
    a !== f.last && (f.last = a, f.el.setAttribute(f.name, a), f.name === "value" && "value" in f.el && (f.el.value = a));
  }
}
function De(t, e, n, d) {
  const p = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.length; a++) {
    const u = n[a];
    u !== null && (p.has(u) ? f.add(u) : p.add(u));
  }
  !f.size || !Bt() || console.warn(
    "[" + t + '] "' + e + '": duplicate keys ' + Array.from(f).map(function(a) {
      return JSON.stringify(a);
    }).join(", "),
    d
  );
}
const Oe = "data-ln-render-key";
function Tr(t, e) {
  const n = t.get(e);
  if (n === void 0) return;
  if (!Array.isArray(n))
    return t.delete(e), n;
  const d = n.shift();
  return n.length || t.delete(e), d;
}
function Cr(t, e, n, d) {
  const p = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
  for (let a = 0; a < e.length; a++) {
    const u = e[a].getAttribute(Oe);
    p.has(u) ? f.add(u) : p.add(u);
  }
  f.size && console.warn(
    "[" + (d || "ln-core") + '] renderList "' + n + '": duplicate keys ' + Array.from(f).map(function(a) {
      return JSON.stringify(a);
    }).join(", "),
    t
  );
}
function kr(t, e, n, d, p, f) {
  const a = /* @__PURE__ */ new Map();
  for (let l = t.firstChild; l; l = l.nextSibling) {
    const s = l.nodeType === 1 ? l.getAttribute(Oe) : null;
    if (s === null) continue;
    const m = a.get(s);
    m === void 0 ? a.set(s, l) : Array.isArray(m) ? m.push(l) : a.set(s, [m, l]);
  }
  const u = [];
  for (let l = 0; l < e.length; l++) {
    const s = e[l], m = String(d(s));
    let _ = Tr(a, m);
    if (!_) {
      const b = ue(n, f);
      if (!b || (rn(b, s), _ = b.firstElementChild, !_)) continue;
      _.setAttribute(Oe, m);
    }
    p(_, s, l), u.push(_);
  }
  Pt(t, u), Bt() && Cr(t, u, n, f);
}
function on(t, e) {
  const n = {}, d = t.querySelectorAll("[" + e + "]");
  for (let p = 0; p < d.length; p++)
    n[d[p].getAttribute(e)] = d[p].textContent, d[p].remove();
  return n;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = rn, window.lnCore.fill = ot, window.lnCore.lnFill = Er, window.lnCore.renderList = kr);
function W(t, e, n) {
  const d = t.getAttribute(e);
  return d === null ? n : d;
}
function Ft(t, e, n) {
  const d = parseInt(t.getAttribute(e), 10);
  return isNaN(d) ? n : d;
}
function wt(t, e, n = !1) {
  const d = t.getAttribute(e);
  if (d === null) return !!n;
  const p = d.trim().toLowerCase();
  return !(p === "false" || p === "0");
}
function sn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Ae = /* @__PURE__ */ new Map();
function oi(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Ae.has(n)) return Ae.get(n);
  const d = new Set(t || []), p = function(f, a) {
    const u = f.getAttribute(a);
    return u !== null && d.has(u) ? u : e;
  };
  return Ae.set(n, p), p;
}
function si(t, e, n) {
  const d = parseFloat(t.getAttribute(e));
  return isNaN(d) ? n : d;
}
function an(t, e, n) {
  const d = t.getAttribute(e);
  if (!d) return n;
  try {
    return JSON.parse(d);
  } catch {
    return n;
  }
}
function ai(t, e, n, d, p) {
  if (!t || e === null) return !0;
  const f = d || "ln-component", a = t.type;
  if (a === "trigger" || a === "marker" || a === "string" || a === "list" || !a || e === "" && t.fallback !== void 0)
    return !0;
  const u = (l) => {
    p ? console.warn(l, p) : console.warn(l);
  };
  if (a === "boolean") {
    const l = e.trim().toLowerCase();
    return l !== "" && l !== "true" && l !== "false" && l !== "1" && l !== "0" ? (u(`[${f}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (a === "enum") {
    const l = t.values || [];
    return l.includes(e) ? !0 : (u(`[${f}] Invalid value "${e}" for attribute "${n}". Allowed: ${l.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (a === "integer") {
    if (!/^-?\d+$/.test(e))
      return u(`[${f}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const l = parseInt(e, 10);
    return t.min !== void 0 && l < t.min ? (u(`[${f}] Value ${l} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && l > t.max ? (u(`[${f}] Value ${l} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (a === "float")
    return isNaN(Number(e)) ? (u(`[${f}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (a === "json")
    try {
      return JSON.parse(e), !0;
    } catch (l) {
      return u(`[${f}] Invalid JSON for attribute "${n}": ${l.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function G(t, e, n) {
  for (const d in n) {
    const [p, f, a] = n[d];
    Object.defineProperty(t, d, {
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
function Q(t) {
  const e = {};
  for (const n in t) {
    const d = t[n];
    if (!d || !d.prop) continue;
    let p = d.read;
    if (!p && d.type)
      switch (d.type) {
        case "enum":
          p = oi(d.values, d.fallback);
          break;
        case "integer":
          p = Ft;
          break;
        case "float":
          p = si;
          break;
        case "boolean":
          p = wt;
          break;
        case "list":
          p = sn;
          break;
        case "json":
          p = an;
          break;
        case "string":
        default:
          p = W;
          break;
      }
    p || (p = W), e[d.prop] = [p, n, d.fallback];
  }
  return e;
}
function Lr(t) {
  const e = {};
  for (const n in t) {
    const d = t[n];
    d && d.effect && (e[n] = d.effect);
  }
  return Object.keys(e).length ? e : null;
}
function xr(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = G, window.lnCore.attrSpec = Q, window.lnCore.attrStr = W, window.lnCore.attrInt = Ft, window.lnCore.attrBool = wt, window.lnCore.attrList = sn, window.lnCore.attrEnum = oi, window.lnCore.attrFloat = si, window.lnCore.attrJson = an);
const Ee = 100, Ne = /* @__PURE__ */ new Map();
let Me = !1;
function Ir() {
  Ne.clear(), Me = !1;
}
function li() {
  return Qn() ? {} : null;
}
function ci(t, e, n, d) {
  let p = Ne.get(e);
  p || Ne.set(e, p = /* @__PURE__ */ new Map());
  let f = p.get(n);
  f || p.set(n, f = { count: 0, round: null }), f.round !== t && (f.round = t, Me || (Me = !0, setTimeout(Ir, 0)), ++f.count === Ee && console.warn(
    n ? "[ln-core] " + d + ': the effect for "' + n + '" ran ' + Ee + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ln-core] A render function ran " + Ee + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function fe(t, e) {
  if (!t[e.attribute]) {
    window.lnCore._persistSink && t.hasAttribute && t.hasAttribute("data-ln-persist") && window.lnCore._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function di(t, e, n, d) {
  if (t.nodeType !== 1) return;
  const f = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", a = { selector: e, attribute: n, ComponentFn: d };
  if (t.matches && t.matches(f) && fe(t, a), t.querySelectorAll) {
    const u = t.querySelectorAll(f);
    for (let l = 0; l < u.length; l++)
      fe(u[l], a);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function qr() {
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
function ui() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function lt(t) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function fi() {
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function hi(t) {
  const e = fi(), n = t.observed || [];
  for (let d = 0; d < n.length; d++) {
    const p = n[d];
    e.byAttr.has(p) || e.byAttr.set(p, []), e.byAttr.get(p).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const d in t.attributes) {
      e.byDeclaredAttr.has(d) || e.byDeclaredAttr.set(d, []);
      const p = e.byDeclaredAttr.get(d);
      p.some((f) => f.componentTag === t.componentTag) || p.push({
        spec: t.attributes[d],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const d = xr(t);
    if (d === null)
      e.reactiveWildcard.push(t);
    else
      for (const p of d)
        e.byReactive.has(p) || e.byReactive.set(p, []), e.byReactive.get(p).push(t);
  }
  t.persist && e.persist.push(t);
}
function An(t, e, n, d, p) {
  for (let f = 0; f < t.length; f++) {
    const a = t[f];
    if (!e[a.attribute]) continue;
    const l = a.effects && a.effects[n] || (a.onAttrChange && (!a.declared || a.declared.has(n)) ? a.onAttrChange : null);
    l && (p && ci(p, e, n, a.componentTag), l(e, n, d));
  }
}
function Rr(t, e) {
  const n = t.attributeName, d = n.indexOf("data-ln-") === 0, p = fi(), f = p.byAttr.get(n), a = n.indexOf("data-") === 0 ? p.byReactive.get(n) : void 0, u = Bt() && p.byDeclaredAttr && p.byDeclaredAttr.has(n);
  if (!d && !f && !u && !a)
    return;
  const l = t.target;
  if (t.oldValue !== l.getAttribute(n)) {
    if (u && Je(l)) {
      const s = p.byDeclaredAttr.get(n), m = l.getAttribute(n);
      for (let _ = 0; _ < s.length; _++)
        ai(s[_].spec, m, n, s[_].componentTag, l);
    }
    if (window.lnCore._debugSink && (d || f || a) && window.lnCore._debugSink("attr", n, l, { oldValue: t.oldValue, newValue: l.getAttribute(n) }), a && An(a, l, n, t.oldValue, e), d && p.reactiveWildcard.length && An(p.reactiveWildcard, l, n, t.oldValue, e), !!f)
      for (let s = 0; s < f.length; s++) {
        const m = f[s];
        if (m.handler) {
          m.handler(l, n, t.oldValue);
          continue;
        }
        m.onAttributeChange && l[m.attribute] ? m.onAttributeChange(l, n) : (di(l, m.selector, m.attribute, m.ComponentFn), m.onInit && m.onInit(l));
      }
  }
}
function pi() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, ht(function() {
    new MutationObserver(function(e) {
      const n = li();
      for (let d = 0; d < e.length; d++)
        try {
          Rr(e[d], n);
        } catch (p) {
          console.error("[ln-core] mutation handler failed", e[d].target, p);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ln-core"));
}
function ln() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function cn() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function En(t, e) {
  if (!document.contains(t))
    if (e.attribute) {
      const n = t[e.attribute];
      if (n && typeof n.destroy == "function")
        try {
          n.destroy();
        } catch (d) {
          console.error("[" + e.attribute + "] destroy failed", t, d);
        }
      delete t[e.attribute];
    } else e.onDestroy && e.onDestroy(t);
}
function mi(t) {
  const e = ln();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const p = n.nodeType === 1 ? n : n.parentElement;
    if (p && (p.isContentEditable || p.closest && p.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const d = cn();
  if (t.target && d.length)
    for (let p = 0; p < d.length; p++) {
      const f = d[p], a = f.query, u = t.target.nodeType === 1 ? t.target.matches && t.target.matches(a) ? t.target : t.target.closest ? t.target.closest(a) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(a) : null;
      u && f.onSubtreeChange(u, t);
    }
  for (let p = 0; p < t.addedNodes.length; p++) {
    const f = t.addedNodes[p];
    if (f.nodeType !== 1) continue;
    const a = !!(f.firstElementChild || f.children && f.children.length);
    for (let u = 0; u < e.length; u++) {
      const l = e[u], s = l.query;
      if (s && (f.matches && f.matches(s) && (l.ComponentFn && fe(f, l), l.onInit && l.onInit(f)), a && f.querySelectorAll)) {
        const m = f.querySelectorAll(s);
        for (let _ = 0; _ < m.length; _++)
          l.ComponentFn && fe(m[_], l), l.onInit && l.onInit(m[_]);
      }
    }
  }
  for (let p = 0; p < t.removedNodes.length; p++) {
    const f = t.removedNodes[p];
    if (f.nodeType !== 1 || document.contains(f)) continue;
    const a = !!(f.firstElementChild || f.children && f.children.length);
    for (let u = 0; u < e.length; u++) {
      const l = e[u], s = l.query;
      if (s && (f.matches && f.matches(s) && En(f, l), a && f.querySelectorAll)) {
        const m = f.querySelectorAll(s);
        for (let _ = 0; _ < m.length; _++) En(m[_], l);
      }
    }
  }
}
function gi() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, ht(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const d = e[n];
        if (d.type === "childList")
          try {
            mi(d);
          } catch (p) {
            console.error("[ln-core] lifecycle handler failed", d.target, p);
          }
      }
    });
    window.lnCore._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ln-core"));
}
function _i(t) {
  if (typeof window > "u") return t();
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let d = 0; d < n.length; d++) {
    const p = n[d];
    if (p.type === "childList")
      try {
        mi(p);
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
function te(t, e) {
  hi({ observed: t, handler: e }), pi();
}
function dn(t) {
  if (!t || !t.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  ln().push(t), t.onSubtreeChange && cn().push(t), gi();
}
function U(t, e, n, d, p = {}) {
  const f = p.extraAttributes || [], a = p.onAttributeChange || null, u = p.onSubtreeChange || null, l = p.onInit || null, s = p.onAttrChange || null, m = p.effects || null, _ = p.attributes || null, b = _ ? Lr(_) : m, g = _ ? new Set(Object.keys(_)) : null, h = p.persist || null;
  function o(C) {
    const E = C || document.body;
    if (di(E, t, e, n), _ && Bt())
      for (const v in _) {
        const A = _[v], w = Array.from(E.querySelectorAll("[" + v + "]"));
        E.matches && E.matches("[" + v + "]") && w.push(E);
        for (let S = 0; S < w.length; S++) {
          const k = w[S];
          Je(k) && ai(A, k.getAttribute(v), v, d, k);
        }
      }
    l && l(E);
  }
  const i = [];
  if (t.indexOf("[") !== -1) {
    const C = /\[([\w-]+)/g;
    let E;
    for (; (E = C.exec(t)) !== null; )
      i.push(E[1]);
  } else
    i.push(t);
  hi({
    selector: t,
    attribute: e,
    componentTag: d,
    attributes: _,
    ComponentFn: n,
    onInit: l,
    observed: i.concat(f),
    onAttributeChange: a,
    onAttrChange: s,
    effects: b,
    declared: g,
    persist: h
  }), pi();
  const r = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, c = p.subtreeQuery || (r ? t : "[" + t + "]"), y = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: l,
    onSubtreeChange: u,
    query: c
  };
  ln().push(y), u && c && cn().push(y), gi(), window[e] = o, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = U, window.lnCore.observeLifecycle = dn, window.lnCore.withoutLifecycle = _i);
  function T() {
    ui() > 0 ? lt(function() {
      o(document.body);
    }) : o(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", T) : T(), o;
}
function ge(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const d = t[n];
    if (!(d === "" || d == null) && (e = !0, !Number.isFinite(Number(d))))
      return "string";
  }
  return e ? "number" : "string";
}
function _e(t, e, n, d) {
  if (n === "number") {
    const a = parseFloat(t), u = parseFloat(e);
    return (isNaN(a) ? 0 : a) - (isNaN(u) ? 0 : u);
  }
  const p = t != null ? String(t) : "", f = e != null ? String(e) : "";
  return d ? d.compare(p, f) : p < f ? -1 : p > f ? 1 : 0;
}
function kt(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const p = li();
      p && ci(p, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.createBatcher = kt);
function bi(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, d = t.threshold != null ? t.threshold : 25, p = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const f = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, a = typeof t.onChange == "function" ? t.onChange : function() {
  }, u = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  let m = 0, _ = 0, b = 0, g = { sort: null, filters: {}, search: "" }, h = null, o = 0, i = 0, r = !1;
  function c(E) {
    l.set(E, ++o);
  }
  function y() {
    return !!(g && (g.search || g.filters && Object.keys(g.filters).length));
  }
  function T() {
    if (u.size <= e) return;
    const E = Array.from(u.keys()).sort(function(A, w) {
      return (l.get(A) || 0) - (l.get(w) || 0);
    });
    let v = 0;
    for (; u.size > e && v < E.length; )
      u.delete(E[v]), l.delete(E[v]), v++;
  }
  function C(E, v) {
    s.add(E), f(g, E, v);
  }
  return {
    get: function(E) {
      return u.get(E);
    },
    has: function(E) {
      return u.has(E);
    },
    peek: function() {
      return u.size ? u.values().next().value : void 0;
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
      return u.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, v) {
      clearTimeout(h), i = E;
      for (let q = E; q < v; q++)
        u.has(q) && c(q);
      if (m <= 0) return;
      const A = Math.max(0, E - d), w = Math.min(m, v + d), S = Math.floor(A / n), k = Math.floor(Math.max(0, w - 1) / n);
      let I = -1;
      for (let q = S; q <= k; q++) {
        const R = q * n, N = Math.min(n, m - R);
        let M = !1;
        const F = Math.max(R, A), H = Math.min(R + N, w);
        for (let z = F; z < H; z++)
          if (!u.has(z)) {
            M = !0;
            break;
          }
        if (M && !s.has(R)) {
          I = R;
          break;
        }
      }
      I !== -1 && (h = setTimeout(function() {
        C(I, n);
      }, p));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== b) return !1;
      const v = E.offset || 0, A = E.data || [];
      let w = 0;
      for (let S = 0; S < A.length; S++)
        A[S] != null && w++;
      if (w === 0 && E.filtered > 0)
        return s.delete(v), !1;
      r && (u.clear(), l.clear(), r = !1), _ = E.total != null ? E.total : _, m = E.filtered != null ? E.filtered : E.data ? E.data.length : m;
      for (let S = 0; S < A.length; S++)
        A[S] != null && (u.set(v + S, A[S]), c(v + S));
      return s.delete(v), T(), a(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (g = E), C(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ln-table--loading is the refresh affordance).
    invalidate: function(E) {
      b++, s.clear(), clearTimeout(h), E && (g = E), r = !0, C(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      b++, s.clear(), clearTimeout(h), r = !0;
      const E = Math.max(0, Math.floor(i / n) * n);
      C(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      s.delete(E);
    },
    destroy: function() {
      clearTimeout(h), u.clear(), l.clear(), s.clear();
    },
    configure: function(E) {
      E = E || {};
      let v = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const A = E.windowSize < e;
        e = E.windowSize, A && T(), v = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (d = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (p = E.fetchDebounce), v && a();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (_ = E, y() || (m = E), a());
    }
  };
}
const he = 200, yi = 15;
function Pe(t, e, n, d, p = yi, f = 1) {
  if (d <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const a = Math.ceil(d / f), u = Math.min(a, Math.floor(Math.max(0, t) / n)), l = Math.max(0, u - p), s = Math.min(a, l + Math.ceil(e / n) + 2 * p);
  return {
    start: l * f,
    end: Math.min(d, s * f),
    topPadding: l * n,
    bottomPadding: (a - s) * n
  };
}
function vi(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const d = getComputedStyle(n);
    if ((d.overflowY === "auto" || d.overflowY === "scroll") && e.push(n), d.position === "fixed") break;
  }
  return e;
}
function Sn(t, e) {
  const n = vi(t).concat(document.scrollingElement), d = n.map(function(p) {
    return p.scrollTop;
  });
  e(), n.forEach(function(p, f) {
    p.scrollTo({ top: d[f], behavior: "instant" });
  });
}
function wi({ host: t, body: e, from: n = e, onFrame: d, onResize: p }) {
  let f = [], a = [], u = t.offsetWidth, l = !1, s = null;
  const m = new ResizeObserver(_);
  function _() {
    s === null && (s = requestAnimationFrame(g));
  }
  function b() {
    l = !0, _();
  }
  function g() {
    s = null;
    const i = u;
    u = t.offsetWidth, u && ((l || u !== i) && (l = !1, o(), h(), p()), d());
  }
  function h() {
    f = vi(n), f.concat(window).forEach(function(i) {
      i.addEventListener("scroll", _, { passive: !0 });
    }), f.concat(t).forEach(function(i) {
      m.observe(i);
    }), a = f.filter(function(i) {
      return i !== t && t.contains(i);
    }).concat(t).map(function(i) {
      return { el: i, value: i.style.overflowAnchor };
    }), a.forEach(function(i) {
      i.el.style.overflowAnchor = "none";
    });
  }
  function o() {
    f.concat(window).forEach(function(i) {
      i.removeEventListener("scroll", _);
    }), m.disconnect(), a.forEach(function(i) {
      i.el.style.overflowAnchor = i.value;
    });
  }
  return h(), window.addEventListener("resize", b, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const i = f.map(function(y) {
        return { top: y.getBoundingClientRect().top + y.clientTop, height: y.clientHeight };
      });
      i.push({ top: 0, height: window.innerHeight });
      const r = i.reduce(function(y, T) {
        const C = Math.min(y.height, T.height), E = y.top + y.height - C;
        return { top: Math.max(y.top, Math.min(T.top, E)), height: C };
      }), c = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: r.top - c, height: r.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(i) {
      (f.find(function(c) {
        return c.scrollHeight > c.clientHeight;
      }) || window).scrollBy({ top: i, behavior: "instant" });
    },
    destroy: function() {
      o(), window.removeEventListener("resize", b), s !== null && cancelAnimationFrame(s);
    }
  };
}
function Ai(t) {
  return (t || "").replace(/^#/, "");
}
function Xt(t) {
  const e = t === void 0 ? location.hash : t, n = {}, d = Ai(e);
  if (!d) return n;
  const p = d.split("&");
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (!a) continue;
    const u = a.indexOf(":"), l = u > -1 ? a.slice(0, u) : a, s = u > -1 ? a.slice(u + 1) : "";
    if (l)
      try {
        n[l] = decodeURIComponent(s);
      } catch {
        n[l] = s;
      }
  }
  return n;
}
function st(t) {
  if (!t) return null;
  const e = Xt();
  return t in e ? e[t] : null;
}
function ut(t, e) {
  if (!t) return;
  const n = Xt();
  e == null ? delete n[t] : n[t] = String(e);
  const p = Object.keys(n).map(function(f) {
    const a = n[f];
    return a === "" ? f : f + ":" + encodeURIComponent(a);
  }).join("&");
  Ai(location.hash) !== p && (location.hash = p);
}
function un(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function bt(t, e) {
  if (!t || !t.hasAttribute("data-ln-hash")) return null;
  const n = t.getAttribute("data-ln-hash");
  if (n && n.trim() !== "") return n.trim();
  const d = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return d ? e ? d + "-" + e : d : e || null;
}
function Ei(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Fe(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Si(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function Be(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), d = t.slice(e + 1), p = d ? d.split(",").map(function(f) {
    try {
      return decodeURIComponent(f);
    } catch {
      return f;
    }
  }).filter(Boolean) : [];
  return { key: n, values: p };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = Xt, window.lnCore.hashGet = st, window.lnCore.hashSet = ut, window.lnCore.hashLinkClick = un, window.lnCore.resolveHashNamespace = bt, window.lnCore.hashSortEncode = Ei, window.lnCore.hashSortDecode = Fe, window.lnCore.hashFilterEncode = Si, window.lnCore.hashFilterDecode = Be);
function Dr(t) {
  return (t || "").replace(/^\?/, "");
}
function Ue(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, d = Dr(e);
  if (!d) return n;
  const p = new URLSearchParams(d);
  for (const [f, a] of p.entries())
    n[f] = a;
  return n;
}
function Lt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function be(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const d = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", d);
}
function St(t, e) {
  if (!t || !t.hasAttribute("data-ln-query")) return null;
  const n = t.getAttribute("data-ln-query");
  if (n && n.trim() !== "") return n.trim();
  const d = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return d ? e ? d + "_" + e : d : e || null;
}
function Ti(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function He(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const n = e.sort_field || e.sort_by;
    if (n) {
      const d = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: n, direction: d };
    }
  }
  return null;
}
function Ci(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function ze(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = Ue, window.lnCore.queryGet = Lt, window.lnCore.querySet = be, window.lnCore.resolveQueryParam = St, window.lnCore.querySortEncode = Ti, window.lnCore.querySortDecode = He, window.lnCore.queryFilterEncode = Ci, window.lnCore.queryFilterDecode = ze);
function pe(t, e, n, d) {
  const p = typeof d == "number" ? d : 4, f = window.innerWidth, a = window.innerHeight, u = e.width, l = e.height, s = (n || "bottom").split("-"), m = s[0], _ = s[1] === "start" || s[1] === "end" ? s[1] : "center", b = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, g = b[m] || b.bottom;
  function h(y) {
    return y === "top" || y === "bottom" ? _ === "start" ? t.left : _ === "end" ? t.right - u : t.left + (t.width - u) / 2 : _ === "start" ? t.top : _ === "end" ? t.bottom - l : t.top + (t.height - l) / 2;
  }
  function o(y) {
    let T, C, E = !0;
    return y === "top" ? (T = t.top - p - l, C = h(y), T < 0 && (E = !1)) : y === "bottom" ? (T = t.bottom + p, C = h(y), T + l > a && (E = !1)) : y === "left" ? (T = h(y), C = t.left - p - u, C < 0 && (E = !1)) : (T = h(y), C = t.right + p, C + u > f && (E = !1)), { top: T, left: C, side: y, fits: E };
  }
  let i = null;
  for (let y = 0; y < g.length; y++) {
    const T = o(g[y]);
    if (T.fits) {
      i = T;
      break;
    }
  }
  i || (i = o(g[0]));
  let r = i.top, c = i.left;
  return u >= f ? c = 0 : (c < 0 && (c = 0), c + u > f && (c = f - u)), l >= a ? r = 0 : (r < 0 && (r = 0), r + l > a && (r = a - l)), { top: r, left: c, placement: i.side };
}
function Ke(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, d = e.display, p = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const f = t.offsetWidth, a = t.offsetHeight;
  return e.visibility = n, e.display = d, e.position = p, { width: f, height: a };
}
let Gt = null;
const Or = "ln-ashlar:storage-salt:v1", Tn = 32768;
function Cn(t) {
  let e = "";
  const n = t.byteLength;
  for (let d = 0; d < n; d += Tn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(d, Math.min(d + Tn, n))
    );
  return btoa(e);
}
function kn(t) {
  const e = atob(t), n = e.length, d = new Uint8Array(n);
  for (let p = 0; p < n; p++)
    d[p] = e.charCodeAt(p);
  return d;
}
function ki(t, e) {
  let n = Gt, d = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (d = t, typeof CryptoKey < "u" && d.key instanceof CryptoKey && (n = d.key)), { key: n, options: d };
}
async function Nr(t, e = {}) {
  if (!t)
    throw new Error("[ln-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", d = new TextEncoder();
  if (n === "sha256") {
    const l = await crypto.subtle.digest("SHA-256", d.encode(t));
    return crypto.subtle.importKey(
      "raw",
      l,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const p = e.salt || Or, f = typeof p == "string" ? d.encode(p) : p, a = e.iterations || 1e5, u = await crypto.subtle.importKey(
    "raw",
    d.encode(t),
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
    u,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function Ln(t, e = {}) {
  if (!t) {
    Gt = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    Gt = await Nr(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ln-core/crypto] Key derivation failed:", n), Gt = null, n;
  }
}
function Dt() {
  return Gt;
}
async function Mr(t, e, n) {
  const { key: d } = ki(e);
  if (t == null)
    return t;
  if (!d)
    throw new Error("[ln-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const p = new TextEncoder(), f = crypto.getRandomValues(new Uint8Array(12)), a = typeof t == "string" ? t : JSON.stringify(t), u = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: f },
      d,
      p.encode(a)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Cn(f),
      data: Cn(new Uint8Array(u))
    };
  } catch (p) {
    throw console.error("[ln-core/crypto] Encryption failed:", p), new Error("[ln-crypto] Encryption failed: " + (p && p.message ? p.message : String(p)));
  }
}
async function Pr(t, e, n) {
  const { key: d, options: p } = ki(e), f = p.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!d) {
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
    const a = new TextDecoder(), u = kn(t.iv), l = kn(t.data), s = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: u },
      d,
      l
    ), m = a.decode(s);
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
function mt() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = mt);
function Li(t, e = 100, n = 0) {
  const d = parseFloat(String(t)) || 0, p = parseFloat(String(e)) || 100, f = parseFloat(String(n)) || 0, a = Math.max(f, Math.min(d, p)), u = p - f;
  let l = 0;
  return u > 0 && (l = (a - f) / u * 100), l = Math.max(0, Math.min(100, l)), {
    value: d,
    min: f,
    max: p,
    clampedValue: a,
    percentage: l
  };
}
function Jt() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function nt(t) {
  if (t == null || t === "") return null;
  if (t instanceof Date)
    return isNaN(t.getTime()) ? null : t;
  const e = Number(t);
  if (!isNaN(e) && e > 0) {
    const n = e < 1e11 ? e * 1e3 : e, d = new Date(n);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof t == "string") {
    const n = t.trim();
    if (!n) return null;
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
    if (d) {
      const f = +d[1], a = +d[2], u = +d[3], l = new Date(f, a - 1, u);
      return l.getFullYear() !== f || l.getMonth() !== a - 1 || l.getDate() !== u ? null : l;
    }
    const p = new Date(n);
    return isNaN(p.getTime()) ? null : p;
  }
  return null;
}
function Ot(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), d = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + d;
}
const gt = {};
function Yt(t) {
  const e = t || "default";
  if (!gt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), d = n.formatToParts(1234.5);
    let p = "", f = ".";
    for (let a = 0; a < d.length; a++)
      d[a].type === "group" && (p = d[a].value), d[a].type === "decimal" && (f = d[a].value);
    gt[e] = { groupSep: p, decimalSep: f, fmt: n };
  }
  return gt[e];
}
function fn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let d = t.trim();
  return d === "" ? "" : (d = d.replace(/[$€£¥]/g, ""), e && (d = d.split(e).join("")), d = d.replace(/\s/g, ""), n && n !== "." && (d = d.replace(n, ".")), d = d.replace(/[^\d.-]/g, ""), d);
}
function Fr(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const d = Yt(e), p = fn(n, d.groupSep, d.decimalSep);
  if (p === "" || p === "-") return NaN;
  const f = parseFloat(p);
  return isNaN(f) ? NaN : f;
}
function et(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const d = e || "default", p = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, f = n.userDecimals != null ? n.userDecimals : null;
  if (p !== null) {
    const a = d + "|max:" + p;
    return gt[a] || (gt[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: p
    })), gt[a].format(t);
  }
  if (f !== null && f > 0) {
    const a = d + "|exact:" + f;
    return gt[a] || (gt[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: f,
      maximumFractionDigits: f
    })), gt[a].format(t);
  }
  return Yt(e).fmt.format(t);
}
function Wt(t) {
  return String(t || "").trim().toLowerCase();
}
function je(t) {
  const e = Wt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Br(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function xi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let d = 0; d < e.length; d++)
    if (n.indexOf(e[d]) === -1) return !1;
  return !0;
}
function Ur(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function hn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let d = 0; d < e.length; d++)
    if (String(e[d]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Hr(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function zr(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Kr(t, e) {
  return (e || "GET") + " " + (t || "");
}
function jr(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (window.lnHttp) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function d(a, u) {
    u = u || {};
    const l = Hr(a), s = zr(a, u), m = Kr(l, s);
    jr(s) && e.has(m) && (e.get(m).abort(), e.delete(m));
    const _ = new AbortController(), b = u.signal;
    let g = null;
    b && (b.aborted ? _.abort(b.reason) : (g = function() {
      _.abort(b.reason);
    }, b.addEventListener("abort", g, { once: !0 })));
    const h = Object.assign({}, u, { signal: _.signal });
    return e.set(m, _), t(a, h).finally(function() {
      b && g && b.removeEventListener("abort", g), e.get(m) === _ && e.delete(m);
    });
  }
  d.toString = function() {
    return "function fetch() { [ln-http wrapped] }";
  }, window.fetch = d;
  function p(a) {
    if (!a.detail || !a.detail.url) return;
    const u = a.target, l = (a.detail.method || (a.detail.body ? "POST" : "GET")).toUpperCase(), s = a.detail.key;
    s && n.has(s) && (n.get(s).abort(), n.delete(s));
    const m = new AbortController(), _ = a.detail.signal;
    let b = null;
    _ && (_.aborted ? m.abort(_.reason) : (b = function() {
      m.abort(_.reason);
    }, _.addEventListener("abort", b, { once: !0 }))), s && n.set(s, m);
    const g = { method: l, signal: m.signal };
    a.detail.body !== void 0 && (g.body = a.detail.body), window.fetch(a.detail.url, g).then(function(h) {
      _ && b && _.removeEventListener("abort", b), s && n.get(s) === m && n.delete(s), x(u, "ln-http:response", {
        ok: h.ok,
        status: h.status,
        response: h
      });
    }).catch(function(h) {
      _ && b && _.removeEventListener("abort", b), s && n.get(s) === m && n.delete(s), !(h && h.name === "AbortError") && x(u, "ln-http:error", {
        ok: !1,
        status: 0,
        error: h
      });
    });
  }
  function f(a) {
    const u = a.detail || {};
    u.all ? window.lnHttp.cancelAll() : u.key ? window.lnHttp.cancelByKey(u.key) : u.url && window.lnHttp.cancel(u.url);
  }
  document.addEventListener("ln-http:request", p), document.addEventListener("ln-http:cancel", f), window.lnHttp = {
    cancel: function(a) {
      let u = !1;
      return e.forEach(function(l, s) {
        s.endsWith(" " + a) && (l.abort(), e.delete(s), u = !0);
      }), u;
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
      return e.forEach(function(u, l) {
        const s = l.indexOf(" ");
        a.push({ method: l.slice(0, s), url: l.slice(s + 1) });
      }), n.forEach(function(u, l) {
        a.push({ key: l });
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
    "data-ln-include": { prop: "url", read: W, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, d = Q(n), p = /* @__PURE__ */ new Map();
  function f(a) {
    if (this.dom = a, G(this, a, d), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    qr(), this._held = !0;
    const u = this, l = this.url;
    let s = p.get(l);
    return s || (s = fetch(l).then(function(m) {
      if (!m.ok)
        throw new Error("HTTP error! status: " + m.status);
      return m.text();
    }).catch(function(m) {
      throw p.delete(l), m;
    }), p.set(l, s)), s.then(function(m) {
      if (u._destroyed) return;
      const _ = document.createElement("template");
      _.innerHTML = m, u.dom.content.appendChild(_.content), x(u.dom, "ln-include:loaded", { target: u.dom, url: u.url }), u._held && (u._held = !1, Se());
    }).catch(function(m) {
      u._destroyed || (console.error("[ln-include] Failed to fetch template from " + u.url + ":", m), x(u.dom, "ln-include:error", { target: u.dom, url: u.url, error: m }), u._held && (u._held = !1, Se()));
    }), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Se()), delete this.dom[e]);
  }, U(t, e, f, "ln-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-form", e = "lnForm";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-form": { type: "marker", description: "Identifies the form element as an enhanced ln-form" },
    "data-ln-form-action-edit": { prop: "_actionEdit", type: "string", read: W, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ln-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, d = Q(n);
  function p(f) {
    this.dom = f, G(this, f, d), this._baseAction = f.getAttribute("action") || "";
    const a = this;
    function u() {
      const s = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let m = 0; m < s.length; m++)
        s[m].hasAttribute("data-ln-initial-value") || s[m].setAttribute("data-ln-initial-value", s[m].getAttribute("value") || "");
    }
    function l() {
      const s = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let m = 0; m < s.length; m++)
        s[m].value = s[m].getAttribute("data-ln-initial-value") || "";
    }
    return u(), this._onLnFill = function(s) {
      s.target === a.dom && (s.detail ? (u(), a.fill(s.detail), a._applyActionMode(s.detail)) : (a.dom.reset(), l()));
    }, this._onReset = function() {
      a._applyActionMode(null), l();
    }, f.addEventListener("ln-fill", this._onLnFill), f.addEventListener("reset", this._onReset), this;
  }
  p.prototype.fill = function(f) {
    const a = tn(this.dom, f);
    for (let u = 0; u < a.length; u++) {
      const l = a[u], s = l.tagName === "SELECT" || l.type === "checkbox" || l.type === "radio";
      l.dispatchEvent(new Event(s ? "change" : "input", { bubbles: !0 }));
    }
  }, p.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const f = this.dom.elements;
    for (let a = 0; a < f.length; a++) {
      const u = f[a], l = u.tagName === "SELECT" || u.type === "checkbox" || u.type === "radio";
      u.dispatchEvent(new Event(l ? "change" : "input", { bubbles: !0 }));
    }
  }, p.prototype._ensureMethodInput = function() {
    let f = this.dom.querySelector('input[name="_method"]');
    return f || (f = document.createElement("input"), f.type = "hidden", f.name = "_method", f.value = "", this.dom.appendChild(f)), f;
  }, p.prototype._applyActionMode = function(f) {
    if (!this.dom.hasAttribute("data-ln-form-action-edit")) return;
    const a = f && f.id != null && f.id !== "" ? f.id : null, u = this._ensureMethodInput();
    if (a !== null) {
      const l = this._actionEdit;
      l ? this.dom.setAttribute("action", l.replace(":id", encodeURIComponent(a))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(a)), u.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), u.value = "";
  }, p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, U(t, e, p, "ln-form", {
    attributes: n
  });
})();
const xn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function In(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Wr(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Vr(t, e) {
  const n = [];
  if (t) {
    const d = Object.keys(xn);
    for (let p = 0; p < d.length; p++) {
      const f = d[p], a = xn[f];
      t[a] && n.push(f);
    }
  }
  if (e) {
    const d = Array.from(e);
    for (let p = 0; p < d.length; p++)
      d[p] && n.indexOf(d[p]) === -1 && n.push(d[p]);
  }
  return n;
}
(function() {
  const t = "data-ln-validate", e = "lnValidate", n = "data-ln-validate-errors", d = "data-ln-validate-error", p = "ln-validate-valid", f = "ln-validate-invalid";
  if (window[e] !== void 0) return;
  const a = {
    "data-ln-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ln-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ln-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function u(l) {
    this.dom = l, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const s = this, m = l.tagName, _ = l.type, b = m === "SELECT" || _ === "checkbox" || _ === "radio";
    this._onInput = function() {
      s._touched = !0, s.validate();
    }, this._onChange = function() {
      s._touched = !0, s.validate();
    }, this._onSetCustom = function(h) {
      const o = h.detail && h.detail.error;
      if (!o) return;
      s._customErrors.add(o), s._touched = !0;
      const i = s._getErrorItems();
      if (i)
        for (let r = 0; r < i.length; r++)
          i[r].key === o && i[r].el.classList.remove("hidden");
      l.classList.remove(p), l.classList.add(f), l.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(h) {
      const o = h.detail && h.detail.error, i = s._getErrorItems();
      if (o) {
        if (s._customErrors.delete(o), i)
          for (let r = 0; r < i.length; r++)
            i[r].key === o && i[r].el.classList.add("hidden");
      } else {
        if (i)
          for (let r = 0; r < i.length; r++)
            s._customErrors.has(i[r].key) && i[r].el.classList.add("hidden");
        s._customErrors.clear();
      }
      s._touched && s.validate();
    }, b || l.addEventListener("input", this._onInput), l.addEventListener("change", this._onChange), l.addEventListener("ln-validate:set-custom", this._onSetCustom), l.addEventListener("ln-validate:clear-custom", this._onClearCustom);
    const g = l.form;
    return g && (g.hasAttribute("novalidate") || g.setAttribute("novalidate", ""), this._onFormReset = function() {
      s.reset();
    }, this._onValidateRequest = function(h) {
      s._touched = !0, !s.validate() && h.detail && h.detail.invalidFields && h.detail.invalidFields.push(s.dom);
    }, g.addEventListener("reset", this._onFormReset), g.addEventListener("ln-validate:request-validate", this._onValidateRequest), g._lnValidateGateBound || (g._lnValidateGateBound = !0, g.addEventListener("submit", function(h) {
      const o = { invalidFields: [] };
      x(g, "ln-validate:request-validate", o), o.invalidFields.length > 0 && (h.preventDefault(), o.invalidFields.sort((i, r) => i.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), o.invalidFields[0].focus());
    }))), Wr(l) && (this._touched = !0, this.validate()), this;
  }
  u.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const l = this.dom.closest(":has(> [" + n + "])");
    if (l) {
      const s = l.querySelector("[" + n + "]");
      if (s) {
        const m = s.querySelectorAll("[" + d + "]");
        this._errorItems = [];
        for (let _ = 0; _ < m.length; _++)
          this._errorItems.push({
            el: m[_],
            key: m[_].getAttribute(d)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, u.prototype.validate = function() {
    const l = this.dom, s = l.validity, m = In(s, this._customErrors.size), _ = Vr(s, this._customErrors), b = this._getErrorItems();
    if (b)
      for (let o = 0; o < b.length; o++) {
        const i = !_.includes(b[o].key);
        b[o].el.classList.contains("hidden") !== i && b[o].el.classList.toggle("hidden", i);
      }
    l.classList.contains(p) !== m && l.classList.toggle(p, m), l.classList.contains(f) === m && l.classList.toggle(f, !m);
    const g = m ? "false" : "true";
    return l.getAttribute("aria-invalid") !== g && l.setAttribute("aria-invalid", g), x(l, m ? "ln-validate:valid" : "ln-validate:invalid", { target: l, field: l.name, errors: _ }), m;
  }, u.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(p) && this.dom.classList.remove(p), this.dom.classList.contains(f) && this.dom.classList.remove(f), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const l = this._getErrorItems();
    if (l)
      for (let s = 0; s < l.length; s++)
        l[s].el.classList.contains("hidden") || l[s].el.classList.add("hidden");
  }, Object.defineProperty(u.prototype, "isValid", {
    get: function() {
      return In(this.dom.validity, this._customErrors.size);
    }
  }), u.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ln-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ln-validate:clear-custom", this._onClearCustom);
    const l = this.dom.form;
    l && (this._onFormReset && l.removeEventListener("reset", this._onFormReset), this._onValidateRequest && l.removeEventListener("ln-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(p, f), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, U(t, e, u, "ln-validate", {
    attributes: a
  });
})();
(function() {
  const t = "data-ln-ajax", e = "lnAjax", n = "data-ln-data-coordinator-scope", d = 'button, input, select, textarea, label, summary, [role="button"], [data-ln-sortable-handle]';
  if (window[e] !== void 0) return;
  let p = null;
  const f = {
    "data-ln-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Excludes form from ln-ajax interception to let data coordinator handle submission" }
  };
  function a(h) {
    return this.dom = h, u(h), this;
  }
  a.prototype.destroy = function() {
    m(this.dom);
  };
  function u(h) {
    const o = b(h);
    l(o.links), s(o.forms);
  }
  function l(h) {
    for (const o of h) {
      if (o[e + "Trigger"] || o.hostname && o.hostname !== window.location.hostname) continue;
      const i = o.getAttribute("href");
      if (i && i.includes("#")) continue;
      const r = function(c) {
        if (!Jn(c, o)) return;
        const y = c.target.closest(d);
        if (y && y !== o && o.contains(y)) return;
        c.preventDefault();
        const T = o.getAttribute("href");
        T && _("GET", T, null, o);
      };
      o.addEventListener("click", r), o[e + "Trigger"] = r;
    }
  }
  function s(h) {
    for (const o of h) {
      if (o[e + "Trigger"]) continue;
      if (o.hasAttribute(n)) {
        o[e + "ScopeWarned"] || (o[e + "ScopeWarned"] = !0, console.warn("[ln-ajax] Form has data-ln-data-coordinator-scope — the ln-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const i = function(r) {
        if (r.defaultPrevented) return;
        r.preventDefault();
        const c = o.method.toUpperCase(), y = o.action, T = new FormData(o);
        for (const C of o.querySelectorAll('button, input[type="submit"]'))
          C.disabled = !0;
        _(c, y, T, o, function() {
          for (const C of o.querySelectorAll('button, input[type="submit"]'))
            C.disabled = !1;
        });
      };
      o.addEventListener("submit", i), o[e + "Trigger"] = i;
    }
  }
  function m(h) {
    if (!h[e]) return;
    const o = b(h);
    for (const i of o.links)
      i[e + "Trigger"] && (i.removeEventListener("click", i[e + "Trigger"]), delete i[e + "Trigger"]);
    for (const i of o.forms)
      i[e + "Trigger"] && (i.removeEventListener("submit", i[e + "Trigger"]), delete i[e + "Trigger"]);
    delete h[e];
  }
  function _(h, o, i, r, c) {
    if (K(r, "ln-ajax:before-start", { method: h, url: o }).defaultPrevented) return;
    h === "GET" && p && p(), x(r, "ln-ajax:start", { method: h, url: o }), r.classList.add("ln-ajax--loading");
    const T = document.createElement("span");
    T.className = "ln-ajax-spinner", r.appendChild(T);
    function C() {
      r.classList.remove("ln-ajax--loading");
      const k = r.querySelector(".ln-ajax-spinner");
      k && k.remove(), c && c();
    }
    let E = o;
    const v = document.querySelector('meta[name="csrf-token"]'), A = v ? v.getAttribute("content") : null;
    i instanceof FormData && A && i.append("_token", A);
    const w = {
      method: h,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (A && (w.headers["X-CSRF-TOKEN"] = A), h === "GET" && i) {
      const k = new URLSearchParams(i);
      E = o + (o.includes("?") ? "&" : "?") + k.toString();
    } else h !== "GET" && i && (w.body = i);
    let S = null;
    if (h === "GET") {
      const k = new AbortController();
      w.signal = k.signal, S = function() {
        p = null, k.abort(), C(), x(r, "ln-ajax:aborted", { method: h, url: E });
      }, p = S;
    }
    fetch(E, w).then(function(k) {
      const I = k.ok, q = k.status;
      return k.text().then(function(R) {
        let N = null, M = null;
        if (R && R.trim())
          try {
            N = JSON.parse(R);
          } catch (F) {
            M = F;
          }
        return { ok: I, status: q, data: N, parseError: M };
      });
    }).then(function(k) {
      S && p === S && (p = null);
      const I = k.status, q = k.data, R = k.parseError;
      if (k.ok && !R) {
        if (q && q.title && (document.title = q.title), q && q.content)
          for (const N in q.content) {
            const M = document.getElementById(N);
            M && (M.innerHTML = q.content[N]);
          }
        if (r.tagName === "A") {
          const N = r.getAttribute("href");
          N && window.history.pushState({ ajax: !0 }, "", N);
        } else r.tagName === "FORM" && r.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", E);
        x(r, "ln-ajax:success", { method: h, url: E, data: q });
      } else
        x(r, "ln-ajax:error", {
          method: h,
          url: E,
          status: I,
          data: q,
          error: R || null
        });
      C(), x(r, "ln-ajax:complete", { method: h, url: E });
    }).catch(function(k) {
      k && k.name === "AbortError" || (S && p === S && (p = null), x(r, "ln-ajax:error", { method: h, url: E, status: 0, data: null, error: k }), C(), x(r, "ln-ajax:complete", { method: h, url: E }));
    });
  }
  function b(h) {
    const o = { links: [], forms: [] };
    return h.tagName === "A" && h.getAttribute(t) !== "false" ? o.links.push(h) : h.tagName === "FORM" && h.getAttribute(t) !== "false" ? o.forms.push(h) : (o.links = Array.from(h.querySelectorAll('a:not([data-ln-ajax="false"])')), o.forms = Array.from(h.querySelectorAll('form:not([data-ln-ajax="false"])'))), o;
  }
  const g = U(t, e, a, "ln-ajax", {
    attributes: f,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(h, o) {
      if (h.getAttribute(t) !== "false")
        for (const i of o.addedNodes)
          i.nodeType === 1 && u(i);
    }
  });
  g.destroy = m;
})();
function $r(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: d = null } = {}) {
  const p = n ? !d : !t.some((s) => s.match), f = [], a = [];
  for (const s of t)
    if (!(!s.targetEl && !s.isPending)) {
      if (!s.match) {
        const m = e && s.hasHydrate && s.hasChildren;
        !s.hasKeep && s.hasChildren && !m && s.targetEl && f.push(s);
        continue;
      }
      s.hasKeep && s.mountedTemplate === s.match.route.templateNode || a.push(Object.assign({}, s, {
        skipMount: e && s.hasHydrate && s.hasChildren
      }));
    }
  a.sort((s, m) => s.regionKey === "__primary__" ? -1 : m.regionKey === "__primary__" ? 1 : 0);
  const l = a.find((s) => s.regionKey === "__primary__") || a[0] || null;
  return { notFound: p, clears: f, swaps: a, owner: l };
}
function Qt(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Gr(t, e) {
  const n = Qt(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const d = (t || "/").replace(/\/+$/, "") || "/";
  return d === n ? "/" : d.startsWith(n + "/") ? d.slice(n.length).replace(/\/+$/, "") || "/" : d;
}
function Ii(t, e) {
  const n = Qt(e);
  if (!n) return t || "/";
  const d = t || "/", p = d.indexOf("#"), f = p !== -1 ? d.slice(0, p) : d, a = p !== -1 ? d.slice(p) : "", u = f.indexOf("?"), l = u !== -1 ? f.slice(0, u) : f, s = u !== -1 ? f.slice(u) : "";
  let m;
  if (l === n)
    m = n + "/";
  else if (l.startsWith(n + "/"))
    m = l;
  else {
    const _ = l.startsWith("/") ? l : "/" + l;
    m = _ === "/" ? n + "/" : n + _;
  }
  return m + s + a;
}
function We() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ln-outlet]") || document.querySelector("[data-ln-router-base]");
  if (t && t.hasAttribute("data-ln-router-base"))
    return Qt(t.getAttribute("data-ln-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return Qt(n.pathname);
    } catch {
      return Qt(e.getAttribute("href"));
    }
  return "";
}
const qi = {
  navigate: function(t) {
    Zt(t, { historyAction: "push" });
  },
  replace: function(t) {
    Zt(t, { historyAction: "replace" });
  },
  base: function() {
    return We();
  },
  toUrl: function(t) {
    return Ii(t, We());
  },
  current: function() {
    return me === null ? null : {
      path: me,
      fullPath: Oi,
      base: Ni,
      params: Mi,
      query: Pi,
      route: Fi,
      regions: Di
    };
  }
}, pn = "data-ln-route", Ri = "lnRoute";
typeof window < "u" && (window.lnRouter = qi);
function Te(t) {
  Ki(t), zi(t), ft.size > 0 && Hi();
}
const Qr = {
  "data-ln-route": { effect: Te, type: "string", description: "URL path pattern matched by this route template" },
  "data-ln-route-target": { effect: Te, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ln-route-title": { effect: Te, type: "string", description: "Document title template set when route is activated" },
  "data-ln-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ln-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ln-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, ft = /* @__PURE__ */ new Map(), Ce = /* @__PURE__ */ new WeakMap();
let Di = /* @__PURE__ */ new Map(), qn = !1, me = null, Oi = null, Ni = "", Mi = {}, Pi = {}, Fi = null, Ve = !1;
function Rn(t, e, n) {
  Ve ? queueMicrotask(function() {
    x(t, e, n);
  }) : x(t, e, n);
}
function mn(t) {
  try {
    const u = new URL(t, window.location.origin);
    t = u.pathname + u.search + u.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, d] = e.split("?");
  const p = {};
  if (d) {
    const u = new URLSearchParams(d);
    for (const [l, s] of u.entries())
      p[l] = s;
  }
  const f = We();
  return { path: Gr(n, f), query: p, base: f };
}
function Bi(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, d = e.segments, p = Math.max(n.length, d.length);
  for (let f = 0; f < p; f++) {
    const a = n[f], u = d[f];
    if (a === void 0) return 1;
    if (u === void 0) return -1;
    if (a === "*") return 1;
    if (u === "*") return -1;
    const l = a.startsWith(":"), s = u.startsWith(":");
    if (l && !s) return 1;
    if (!l && s) return -1;
  }
  return 0;
}
function Ui(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const d of e) {
    if (d.pattern === "*")
      return {
        route: d,
        params: { wildcard: t }
      };
    const p = d.segments, f = {};
    let a = !0;
    if (!(n.length > p.length && p[p.length - 1] !== "*")) {
      for (let u = 0; u < p.length; u++) {
        const l = p[u], s = n[u];
        if (l === "*") {
          f.wildcard = n.slice(u).join("/");
          break;
        }
        if (s === void 0) {
          a = !1;
          break;
        }
        if (l.startsWith(":"))
          f[l.slice(1)] = decodeURIComponent(s);
        else if (l !== s) {
          a = !1;
          break;
        }
      }
      if (a && (p.indexOf("*") !== -1 || n.length <= p.length))
        return { route: d, params: f };
    }
  }
  return null;
}
function $e(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const p = document.getElementById(t);
    return !p && n && console.warn(`[ln-router] Explicit target element #${t} not found in DOM`), p;
  }
  const d = document.querySelector("[data-ln-outlet]") || document.querySelector("main");
  return !d && n && console.warn("[ln-router] Default outlet (element with [data-ln-outlet] or <main>) not found in DOM"), d;
}
function Dn(t) {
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
  const d = document.querySelectorAll('[data-ln-popover="open"]');
  for (const p of d) {
    const f = p.lnPopover;
    if (f && f.trigger && t.contains(f.trigger))
      try {
        f.destroy();
      } catch (a) {
        console.error("[ln-router] Error destroying open popover:", a);
      }
  }
}
function Zt(t, e = {}) {
  const { path: n, query: d, base: p } = mn(t), f = Ii(t, p), a = /* @__PURE__ */ new Map();
  for (const [h, o] of ft)
    a.set(h, Ui(n, o.sorted));
  const u = a.get("__primary__") || null, l = $e("__primary__", { warn: !!u }), s = ft.has("__primary__"), m = [];
  for (const [h, o] of a) {
    const i = h === "__primary__" ? l : $e(h, { warn: !1 }), r = !i && !!(u && u.route && u.route.templateNode && u.route.templateNode.content && u.route.templateNode.content.querySelector("#" + CSS.escape(h)));
    !i && !r && o && console.warn(`[ln-router] Explicit target element #${h} not found in DOM`), m.push({
      regionKey: h,
      match: o,
      targetEl: i,
      isPending: r,
      hasKeep: !!i && i.hasAttribute("data-ln-route-keep"),
      hasHydrate: !!i && i.hasAttribute("data-ln-router-hydrate"),
      hasChildren: !!i && i.children.length > 0,
      mountedTemplate: i && Ce.get(i) || null
    });
  }
  const _ = $r(m, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: s,
    primaryMatch: u
  });
  if (_.notFound) {
    Rn(document.body, "ln-router:not-found", { path: n });
    return;
  }
  if (K(l || document.body, "ln-router:before-navigate", {
    from: me,
    to: f,
    path: n,
    params: u ? u.params : {},
    query: d
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", f) : e.historyAction === "replace" && window.history.replaceState(null, "", f);
  const g = function() {
    for (const h of _.clears)
      Dn(h.targetEl), h.targetEl.replaceChildren(), Ce.delete(h.targetEl);
    for (const h of _.swaps) {
      if ((h.isPending || !h.targetEl || !document.contains(h.targetEl)) && (h.targetEl = h.regionKey === "__primary__" ? l : document.getElementById(h.regionKey)), !h.targetEl) {
        console.warn(`[ln-router] Target element #${h.regionKey} could not be resolved`);
        continue;
      }
      if (h.skipMount || (Dn(h.targetEl), h.targetEl.replaceChildren(h.match.route.templateNode.content.cloneNode(!0))), Ce.set(h.targetEl, h.match.route.templateNode), _.owner && h.regionKey === _.owner.regionKey) {
        if (h.match.route.title) {
          let o = h.match.route.title;
          if (h.match.params)
            for (const [i, r] of Object.entries(h.match.params))
              o = o.replace(new RegExp("\\{\\{\\s*" + i + "\\s*\\}\\}", "g"), r);
          document.title = o;
        }
        if (!e.isHydration) {
          h.targetEl.hasAttribute("tabindex") || h.targetEl.setAttribute("tabindex", "-1");
          const o = h.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          o ? (o.setAttribute("tabindex", "-1"), o.focus()) : h.targetEl.focus(), h.regionKey === "__primary__" && h.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Rn(h.targetEl, "ln-router:navigated", {
        path: n,
        fullPath: f,
        base: p,
        params: h.match.params,
        query: d,
        route: h.match.route,
        target: h.targetEl,
        region: h.regionKey
      });
    }
    me = n, Oi = f, Ni = p, Pi = d, Fi = u ? u.route : null, Mi = u ? u.params : {}, Di = new Map(
      Array.from(a.entries()).map(([h, o]) => [h, o ? { route: o.route, params: o.params } : null])
    );
  };
  document.startViewTransition && !e.isHydration ? document.startViewTransition(g) : g();
}
function Xr(t) {
  const e = t.target.closest("a");
  if (!e || !Jn(t, e)) return;
  const n = e.getAttribute("href"), { path: d } = mn(n);
  for (const p of ft.values())
    if (Ui(d, p.sorted)) {
      t.preventDefault(), Zt(n, { historyAction: "push" });
      return;
    }
}
function Jr(t, e) {
  const n = Object.keys(t), d = Object.keys(e);
  if (n.length !== d.length) return !1;
  for (let p = 0; p < n.length; p++) {
    const f = n[p];
    if (t[f] !== e[f]) return !1;
  }
  return !0;
}
function Yr() {
  const t = window.location.pathname + window.location.search, e = qi.current();
  if (e && e.path != null) {
    const n = mn(t);
    if (e.path === n.path && Jr(e.query, n.query))
      return;
  }
  Zt(t, { historyAction: "skip" });
}
function Hi() {
  qn || (qn = !0, ht(function() {
    document.addEventListener("click", Xr), window.addEventListener("popstate", Yr), Ve = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    Zt(t, { historyAction: "replace", isHydration: !0 }), Ve = !1;
  }, "ln-router"));
}
function zi(t) {
  const e = t.getAttribute(pn);
  if (!e) return;
  const n = t.getAttribute("data-ln-route-target") || null;
  if (n === "__primary__") {
    console.warn(`[ln-router] "__primary__" is a reserved region key and cannot be used as data-ln-route-target. Route "${e}" rejected.`);
    return;
  }
  const d = n || "__primary__";
  ft.has(d) || ft.set(d, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const p = ft.get(d);
  if (p.routes.has(e)) {
    console.warn(`[ln-router] Duplicate route pattern registered: "${e}" in region "${d}"`);
    return;
  }
  const f = t.getAttribute("data-ln-route-title"), a = e.split("/").filter(Boolean), u = {
    pattern: e,
    segments: a,
    target: n,
    title: f,
    templateNode: t
  }, l = $e(d);
  l && l.contains(t) && console.warn(`[ln-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), p.routes.set(e, u), p.sorted = Array.from(p.routes.values()).sort(Bi);
}
function Ki(t) {
  const e = t.getAttribute(pn);
  if (!e) return;
  const d = t.getAttribute("data-ln-route-target") || null || "__primary__", p = ft.get(d);
  p && (p.routes.delete(e), p.sorted = Array.from(p.routes.values()).sort(Bi), p.routes.size === 0 && ft.delete(d));
}
function ji(t) {
  return this.dom = t, zi(t), this;
}
ji.prototype.destroy = function() {
  Ki(this.dom), delete this.dom[Ri];
};
U(pn, Ri, ji, "ln-router", {
  attributes: Qr,
  onInit: function() {
    ft.size > 0 && Hi();
  }
});
(function() {
  const t = "data-ln-modal", e = "lnModal", n = "data-ln-modal-for", d = "data-ln-modal-close";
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
  function u() {
    a || (a = function(_) {
      if (Ct(_)) return;
      const b = _.target.closest("[" + n + "]");
      if (!b || Ye(b)) return;
      const g = b.getAttribute(n);
      if (!g) return;
      const h = document.getElementById(g);
      !h || !h[e] || (_.preventDefault(), b.hasAttribute("data-ln-modal-mode") ? h.setAttribute("data-ln-modal-mode", b.getAttribute("data-ln-modal-mode")) : h.hasAttribute("data-ln-modal-mode") && h.setAttribute("data-ln-modal-mode", "new"), h.setAttribute(t, "open"));
    }, document.addEventListener("click", a));
  }
  function l() {
    f.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function s(_) {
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
      const h = g.target.closest("[" + d + "]");
      h && b.dom.contains(h) && (g.preventDefault(), b.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ln-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), f.add(this), u(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ln-modal-open"), x(this.dom, "ln-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  s.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, s.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, s.prototype.toggle = function() {
    const _ = this.dom.getAttribute(t);
    this.dom.setAttribute(t, _ === "open" ? "close" : "open");
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), f.delete(this), l(), this.isOpen) {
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
    const o = _.getAttribute(t) === "open";
    if (o === b.isOpen) {
      o && _.isConnected && !_.open && typeof _.showModal == "function" && _.showModal();
      return;
    }
    if (o) {
      if (K(_, "ln-modal:before-open", { modalId: _.id, target: _ }).defaultPrevented) {
        _.setAttribute(t, "close");
        return;
      }
      b.isOpen = !0, document.body.classList.add("ln-modal-open"), typeof _.showModal == "function" && _.showModal();
      const r = _.querySelector("[autofocus]");
      if (r && $t(r))
        r.focus();
      else {
        const c = _.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), y = Array.prototype.find.call(c, $t);
        if (y) y.focus();
        else {
          const T = _.querySelectorAll("a[href], button:not([disabled])"), C = Array.prototype.find.call(T, $t);
          C && C.focus();
        }
      }
      x(_, "ln-modal:open", { modalId: _.id, target: _ });
    } else {
      if (!g && K(_, "ln-modal:before-close", { modalId: _.id, target: _ }).defaultPrevented) {
        _.setAttribute(t, "open");
        return;
      }
      b.isOpen = !1, _.hasAttribute("data-ln-modal-mode") && _.setAttribute("data-ln-modal-mode", "new"), typeof _.close == "function" && _.open && _.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ln-modal-open"), x(_, "ln-modal:close", { modalId: _.id, target: _ });
    }
  }
  U(t, e, s, "ln-modal", {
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
    const u = a.getAttribute("href"), l = Xt(u);
    for (const s in l) {
      const m = document.getElementById(s);
      if (m && m.lnModal) {
        if (!un(f)) return;
        ut(s, l[s]), m.lnModal.isOpen || x(m, "ln-modal:request-open", {});
        return;
      }
    }
  });
  function d() {
    const f = location.hash;
    if (!f) return;
    const a = Xt(f);
    for (const u in a) {
      const l = document.getElementById(u);
      l && l.lnModal && !l.lnModal.isOpen && x(l, "ln-modal:request-open", {});
    }
  }
  window.addEventListener("hashchange", d), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", d) : d(), document.addEventListener("ln-modal:close", function(f) {
    const a = f.target;
    a && a.id && st(a.id) !== null && ut(a.id, null);
  }), document.addEventListener("ln-ajax:success", function(f) {
    const u = (f.detail || {}).data;
    if (u && u.message) {
      const s = u.message;
      x(window, "ln-toast:enqueue", {
        type: s.type || "success",
        title: s.title || "",
        message: typeof s == "string" ? s : s.body || ""
      });
    }
    const l = f.target.closest("[data-ln-modal]");
    l && l.lnModal && (l.id && st(l.id) !== null && ut(l.id, null), x(l, "ln-modal:request-close", {}));
  }), document.addEventListener("ln-ajax:error", function(f) {
    const u = (f.detail || {}).data;
    if (u && u.message) {
      const l = u.message;
      x(window, "ln-toast:enqueue", {
        type: l.type || "error",
        title: l.title || "",
        message: typeof l == "string" ? l : l.body || ""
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
  }, U(t, e, p, "ln-ui-coordinator", {
    attributes: n
  });
})();
function Zr(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, d = 0;
  for (let p = 0; p < t.length && n > 0; p++)
    d = p + 1, /[0-9]/.test(t[p]) && n--;
  return n > 0 && (d = t.length), d;
}
(function() {
  const t = "data-ln-number", e = "lnNumber";
  if (window[e] !== void 0) return;
  function n(m) {
    const _ = m[e];
    _ && (_.isTextElement ? _._initTextElement() : isNaN(_.value) || _._displayFormatted(_.value));
  }
  const d = {
    "data-ln-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ln-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ln-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ln-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ln-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), f = /* @__PURE__ */ new Set();
  let a = !1;
  function u() {
    Ut(), !a && (a = !0, document.addEventListener("ln-core:locale-change", function() {
      f.forEach(function(m) {
        m.isTextElement ? m._formatTextContent() : isNaN(m.value) || m._displayFormatted(m.value);
      });
    }));
  }
  function l(m) {
    if (m[e]) return m[e];
    m[e] = this, this.dom = m;
    const _ = this;
    if (f.add(this), u(), m.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(h) {
        h.target === m && (_._animating = !0);
      }, this._onCountDone = function(h) {
        h.target === m && (_._animating = !1, _._formatTextContent());
      }, m.addEventListener("ln-count:start", this._onCountStart), m.addEventListener("ln-count:done", this._onCountDone), this._initTextElement(), this;
    const b = document.createElement("input");
    b.type = "hidden", b.name = m.name, m.removeAttribute("name"), m.hasAttribute("data-ln-fill-as") && b.setAttribute("data-ln-fill-as", m.getAttribute("data-ln-fill-as")), m.type = "text", m.setAttribute("inputmode", "decimal"), m.insertAdjacentElement("afterend", b), this._hidden = b, Object.defineProperty(b, "value", {
      get: function() {
        return p.get.call(b);
      },
      set: function(h) {
        if (p.set.call(b, h), h !== "" && !isNaN(parseFloat(h))) {
          const o = _.dom.getAttribute("data-ln-number-decimals");
          _._setDisplayRaw(et(parseFloat(h), J(_.dom), { maxDecimals: o }));
        } else
          _._setDisplayRaw("");
        _.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), en(m, p, {
      get: function() {
        return p.get.call(m);
      },
      set: function(h) {
        if (h === "") {
          _._setDisplayRaw(""), _._setHiddenRaw(""), m.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const o = typeof h == "number" ? h : parseFloat(String(h));
        if (isNaN(o))
          _._setDisplayRaw(String(h)), _._setHiddenRaw("");
        else {
          _._setHiddenRaw(o);
          const i = m.getAttribute("data-ln-number-decimals");
          _._setDisplayRaw(et(o, J(m), { maxDecimals: i }));
        }
        m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      _._handleInput();
    }, m.addEventListener("input", this._onInput), this._onKeyDown = function(h) {
      if (h.key !== "Backspace") return;
      const o = m.selectionStart, i = m.selectionEnd;
      if (o !== i || o === 0) return;
      const r = Yt(J(m)), c = p.get.call(m), y = c[o - 1];
      if (y === r.groupSep || /\s/.test(y)) {
        h.preventDefault();
        const T = o - 2 >= 0 ? o - 2 : 0, C = c.slice(0, T) + c.slice(o);
        p.set.call(m, C), m.setSelectionRange(T, T), m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, m.addEventListener("keydown", this._onKeyDown), this._onPaste = function(h) {
      h.preventDefault();
      const o = (h.clipboardData || window.clipboardData).getData("text"), i = Fr(o, J(m));
      _.value = isNaN(i) ? NaN : i;
    }, m.addEventListener("paste", this._onPaste);
    const g = m.value;
    if (g !== "") {
      const h = parseFloat(g);
      if (!isNaN(h)) {
        const o = m.getAttribute("data-ln-number-decimals");
        this._setHiddenRaw(h), this._setDisplayRaw(et(h, J(m), { maxDecimals: o })), m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return m.form && (this._onFormReset = function() {
      setTimeout(function() {
        const h = m.defaultValue;
        if (h !== "") {
          const o = parseFloat(h);
          if (!isNaN(o)) {
            const i = m.getAttribute("data-ln-number-decimals");
            _._setHiddenRaw(o), _._setDisplayRaw(et(o, J(m), { maxDecimals: i })), m.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        _._setHiddenRaw(""), _._setDisplayRaw(""), m.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, m.form.addEventListener("reset", this._onFormReset)), this;
  }
  l.prototype._initTextElement = function() {
    const m = this.dom;
    let _ = m.getAttribute("data-ln-value"), b = m.getAttribute("data-ln-number");
    const g = b !== null && b !== "" && b !== "true", h = this._autoValue && _ !== null && _ === this._mirrorValue;
    h && (g || m.textContent !== this._formattedText) && (_ = null);
    let o = null;
    const i = m.tagName === "DATA" ? m.getAttribute("value") : null;
    _ !== null && _ !== "" ? o = _ : i !== null && i !== "" ? o = i : g ? o = b : o = m.textContent.trim();
    const r = parseFloat(o);
    if (isNaN(r))
      this._rawValue = null;
    else {
      if (this._rawValue = r, !m.hasAttribute("data-ln-value") || h) {
        const c = String(r);
        this._autoValue = !0, this._mirrorValue = c, m.getAttribute("data-ln-value") !== c && m.setAttribute("data-ln-value", c);
      }
      this._formatTextContent();
    }
  }, l.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const m = this.dom.getAttribute("data-ln-number-decimals"), _ = et(this._rawValue, J(this.dom), { maxDecimals: m });
      this._formattedText = _, this.dom.textContent !== _ && (this.dom.textContent = _);
    }
  }, l.prototype._handleInput = function() {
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
    for (let w = 0; w < b; w++)
      /[0-9]/.test(_[w]) && g++;
    const h = J(m), o = Yt(h);
    let i = _, r = fn(_, o.groupSep, o.decimalSep), c = parseFloat(r);
    if (isNaN(c)) {
      this._setHiddenRaw(""), x(m, "ln-number:input", { value: NaN, formatted: _ });
      return;
    }
    const y = m.getAttribute("data-ln-number-decimals"), T = r.indexOf(".");
    if (y !== null && T !== -1) {
      const w = parseInt(y, 10), S = r.slice(T + 1);
      if (w === 0)
        r = r.slice(0, T), i = i.split(o.decimalSep)[0], c = parseFloat(r), this._setDisplayRaw(i);
      else if (S.length > w) {
        r = r.slice(0, T + 1 + w);
        const k = i.split(o.decimalSep);
        i = k[0] + o.decimalSep + k[1].slice(0, w), c = parseFloat(r), this._setDisplayRaw(i);
      }
    }
    const C = m.getAttribute("data-ln-number-max");
    if (C !== null && c > parseFloat(C)) {
      const w = parseFloat(C), S = et(w, h, { maxDecimals: y });
      this._setDisplayRaw(S), this._setHiddenRaw(w), m.setSelectionRange(S.length, S.length), x(m, "ln-number:input", { value: w, formatted: S });
      return;
    }
    if (i.endsWith(o.decimalSep) || o.decimalSep !== "." && i.endsWith(".")) {
      this._setHiddenRaw(c), x(m, "ln-number:input", { value: c, formatted: i });
      return;
    }
    const E = r.indexOf(".");
    if (E !== -1 && r.slice(E + 1).endsWith("0")) {
      this._setHiddenRaw(c), x(m, "ln-number:input", { value: c, formatted: i });
      return;
    }
    let v;
    if (y !== null)
      v = et(c, h, { maxDecimals: y });
    else {
      const w = E !== -1 ? r.slice(E + 1).length : 0;
      v = et(c, h, { userDecimals: w });
    }
    this._setDisplayRaw(v);
    const A = Zr(v, g);
    m.setSelectionRange(A, A), this._setHiddenRaw(c), x(m, "ln-number:input", { value: c, formatted: v });
  }, l.prototype._setHiddenRaw = function(m) {
    this._hidden && p.set.call(this._hidden, String(m));
  }, l.prototype._setDisplayRaw = function(m) {
    this.isTextElement ? this.dom.textContent = String(m) : p.set.call(this.dom, String(m));
  }, l.prototype._displayFormatted = function(m) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const _ = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(et(m, J(this.dom), { maxDecimals: _ }));
    }
  }, Object.defineProperty(l.prototype, "value", {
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
      this._setDisplayRaw(et(_, J(this.dom), { maxDecimals: b })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(l.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : p.get.call(this.dom);
    }
  }), l.prototype.destroy = function() {
    this.dom[e] && (f.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ln-count:start", this._onCountStart), this.dom.removeEventListener("ln-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function s(m) {
    const _ = m[e];
    !_ || !_.isTextElement || _._animating || m.textContent !== _._formattedText && (_._autoValue && m.removeAttribute("data-ln-value"), _._initTextElement());
  }
  U(t, e, l, "ln-number", {
    attributes: d,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: s
  });
})();
const Ge = /^(short|medium|long)(\s+datetime)?$/, to = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function eo(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(Ge) ? to[t.trim()] : null;
}
function Kt(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (e.length < 6) return null;
  let n, d;
  if (e.indexOf(".") !== -1)
    n = ".", d = e.split(".");
  else if (e.indexOf("/") !== -1)
    n = "/", d = e.split("/");
  else if (e.indexOf("-") !== -1)
    n = "-", d = e.split("-");
  else
    return null;
  if (d.length !== 3) return null;
  const p = [];
  for (let s = 0; s < 3; s++) {
    const m = parseInt(d[s], 10);
    if (isNaN(m)) return null;
    p.push(m);
  }
  let f, a, u;
  n === "." ? (f = p[0], a = p[1], u = p[2]) : n === "/" ? (a = p[0], f = p[1], u = p[2]) : d[0].length === 4 ? (u = p[0], a = p[1], f = p[2]) : (f = p[0], a = p[1], u = p[2]), u < 100 && (u += u < 50 ? 2e3 : 1900);
  const l = new Date(u, a - 1, f);
  return l.getFullYear() !== u || l.getMonth() !== a - 1 || l.getDate() !== f ? null : l;
}
function ke(t, e, n, d) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const p = t.getDate(), f = t.getMonth(), a = t.getFullYear(), u = t.getHours(), l = t.getMinutes();
  let s, m;
  const _ = (n || "").toLowerCase().split("-")[0];
  let b = !1;
  try {
    const o = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    b = !!(d && o !== _);
  } catch {
    b = !!d;
  }
  if (b && d && d.monthsLong)
    s = d.monthsLong[f];
  else
    try {
      s = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      s = String(f + 1);
    }
  if (b && d && d.monthsShort)
    m = d.monthsShort[f];
  else
    try {
      m = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      m = String(f + 1);
    }
  const g = {
    yyyy: String(a),
    yy: String(a).slice(-2),
    MMMM: s,
    MMM: m,
    MM: String(f + 1).padStart(2, "0"),
    M: String(f + 1),
    dd: String(p).padStart(2, "0"),
    d: String(p),
    HH: String(u).padStart(2, "0"),
    mm: String(l).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(h) {
    return g[h] !== void 0 ? g[h] : h;
  });
}
function oe(t, e, n, d) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const p = eo(e);
  if (p)
    try {
      const f = new Intl.DateTimeFormat(n, p), a = (n || "").toLowerCase().split("-")[0], u = f.resolvedOptions().locale.toLowerCase().split("-")[0];
      return d && u !== a ? ke(t, "dd.MM.yyyy", n, d) : f.format(t);
    } catch {
      return ke(t, "dd.MM.yyyy", n, d);
    }
  return ke(t, e || "dd.MM.yyyy", n, d);
}
(function() {
  const t = "data-ln-date", e = "lnDate";
  if (window[e] !== void 0) return;
  function n(g) {
    const h = g[e];
    if (h) {
      if (h.isTextElement)
        h._initTextElement();
      else if (h.value) {
        const o = nt(h.value);
        o && h._displayFormatted(o);
      }
    }
  }
  const d = {
    "data-ln-date": { type: "enum", values: ["short", "medium", "long", "full", "iso"], fallback: "medium", effect: n, description: "Date display style preset or activator" },
    "data-ln-date-format": { type: "string", effect: n, description: "Custom Intl.DateTimeFormat pattern or options" },
    "data-ln-date-locale": { type: "string", effect: n, description: "BCP 47 language tag override for date formatting" },
    "data-ln-value": { type: "string", effect: n, description: "Raw ISO date string or timestamp for non-time elements (td, span)" },
    "data-ln-date-dict": { type: "marker", description: "Container for date translation dictionary" },
    "data-ln-date-dict-key": { type: "string", description: "Dictionary key for relative time or custom date formatting" },
    "data-ln-date-field": { type: "string", description: "Field name mapping for date record binding" },
    "data-ln-date-label": { type: "string", description: "Accessible label text for the date input" }
  }, p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function f(g, h, o) {
    x(g.dom, "ln-date:change", {
      value: h,
      formatted: g.dom.value,
      date: o
    }), g.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function a(g, h, o, i) {
    g._setHiddenRaw(h), p.set.call(g._picker, h), g._lastISO = h, i !== void 0 ? (g._isFormatting = !0, g.dom.value = i, g._isFormatting = !1) : o && g._displayFormatted(o), f(g, h, o);
  }
  function u(g) {
    g._setHiddenRaw(""), p.set.call(g._picker, ""), g._isFormatting = !0, g.dom.value = "", g._isFormatting = !1, g._lastISO = "", f(g, "", null);
  }
  const l = /* @__PURE__ */ new Set();
  let s = !1;
  function m() {
    Ut(), !s && (s = !0, document.addEventListener("ln-core:locale-change", function() {
      l.forEach(function(g) {
        if (g.isTextElement)
          g._formatTextContent();
        else if (g.value) {
          const h = nt(g.value);
          h && g._displayFormatted(h);
        }
      });
    }));
  }
  function _(g) {
    if (g[e]) return g[e];
    g[e] = this, this.dom = g;
    const h = this;
    if (l.add(this), m(), g.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const o = g.value, i = g.name, r = g.parentNode;
    if (r) {
      const v = r.querySelectorAll("[data-ln-date-dict]");
      for (let A = 0; A < v.length; A++) {
        const w = v[A].getAttribute("data-ln-date-dict");
        if (w) {
          const S = on(v[A], "data-ln-date-dict-key");
          S["months-long"] && (S.monthsLong = S["months-long"].split(",").map((k) => k.trim())), S["months-short"] && (S.monthsShort = S["months-short"].split(",").map((k) => k.trim())), ni(w, S);
        }
      }
    }
    const c = document.createElement("span");
    c.setAttribute("data-ln-date-field", ""), g.parentNode.insertBefore(c, g), c.appendChild(g), this._wrapper = c;
    const y = document.createElement("input");
    y.type = "hidden", y.name = i, g.removeAttribute("name"), g.hasAttribute("data-ln-fill-as") && y.setAttribute("data-ln-fill-as", g.getAttribute("data-ln-fill-as")), g.insertAdjacentElement("afterend", y), this._hidden = y;
    const T = document.createElement("input");
    T.type = "date", T.tabIndex = -1, T.setAttribute("tabindex", "-1"), T.setAttribute("aria-hidden", "true"), T.setAttribute("aria-label", g.getAttribute("data-ln-date-label") || "Date picker"), T.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", y.insertAdjacentElement("afterend", T), this._picker = T, g.type = "text";
    const C = document.createElement("button");
    C.type = "button", C.setAttribute("aria-label", g.getAttribute("data-ln-date-label") || "Open date picker"), C.innerHTML = '<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-calendar"></use></svg>', T.insertAdjacentElement("afterend", C), this._btn = C, this._lastISO = "", Object.defineProperty(y, "value", {
      get: function() {
        return p.get.call(y);
      },
      set: function(v) {
        if (p.set.call(y, v), v && v !== "") {
          const A = nt(v);
          A && a(h, v, A);
        } else v === "" && u(h);
      }
    }), en(g, p, {
      get: function() {
        return p.get.call(g);
      },
      set: function(v, A) {
        if (h._isFormatting) {
          A(v);
          return;
        }
        if (!v || v === "") {
          A(""), u(h);
          return;
        }
        const w = nt(v) || Kt(v);
        if (w) {
          const S = Ot(w), k = g.getAttribute(t) || "", I = J(g), q = Et(I), R = oe(w, k, I, q);
          A(R), a(h, S, w, R);
        } else
          A(String(v)), u(h);
      }
    }), this._onPickerChange = function() {
      const v = T.value;
      if (v) {
        const A = nt(v);
        A && a(h, v, A);
      } else
        u(h);
    }, T.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const v = h.dom.value.trim();
      if (v === "") {
        h._lastISO !== "" && u(h);
        return;
      }
      if (h._lastISO) {
        const w = nt(h._lastISO);
        if (w) {
          const S = h.dom.getAttribute(t) || "", k = J(h.dom), I = Et(k);
          if (v === oe(w, S, k, I)) return;
        }
      }
      const A = Kt(v);
      if (A) {
        const w = Ot(A);
        a(h, w, A);
      } else if (h._lastISO) {
        const w = nt(h._lastISO);
        w && h._displayFormatted(w);
      } else
        h.dom.value = "";
    }, g.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      h._openPicker();
    }, C.addEventListener("click", this._onBtnClick);
    const E = g.form;
    if (E && (this._form = E, this._onFormReset = function() {
      setTimeout(function() {
        const v = h.dom.value;
        if (v) {
          const A = nt(v) || Kt(v);
          if (A) {
            const w = Ot(A);
            a(h, w, A);
            return;
          }
        }
        u(h);
      }, 0);
    }, E.addEventListener("reset", this._onFormReset)), o && o !== "") {
      const v = nt(o);
      v && a(h, o, v);
    }
    return this;
  }
  _.prototype._initTextElement = function() {
    const g = this.dom;
    let h = g.getAttribute("data-ln-value");
    const o = g.getAttribute("data-ln-date"), i = g.getAttribute("datetime");
    let r = null;
    i !== null && i !== "" ? r = i : o !== null && o !== "" && o !== "true" && !Ge.test(o) && (r = o);
    const c = this._autoValue && h !== null && h === this._mirrorValue;
    c && (r !== null || g.textContent !== this._formattedText) && (h = null);
    let y = null;
    g.tagName === "TIME" && i !== null && i !== "" ? y = i : h !== null && h !== "" ? y = h : r !== null ? y = r : y = g.textContent.trim();
    const T = nt(y) || Kt(y);
    if (T && !isNaN(T.getTime())) {
      const C = Ot(T);
      this._rawValue = C, g.tagName !== "TIME" && (!g.hasAttribute("data-ln-value") || c) && (this._autoValue = !0, this._mirrorValue = C, g.getAttribute("data-ln-value") !== C && g.setAttribute("data-ln-value", C)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, _.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const g = nt(this._rawValue);
      if (g) {
        let o = this.dom.getAttribute("data-ln-date-format");
        if (!o) {
          const y = this.dom.getAttribute("data-ln-date");
          y && Ge.test(y) && (o = y);
        }
        const i = J(this.dom), r = Et(i), c = oe(g, o || "medium", i, r);
        this._formattedText = c, this.dom.textContent !== c && (this.dom.textContent = c);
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
    const h = this.dom.getAttribute(t) || "", o = J(this.dom), i = Et(o);
    this._isFormatting = !0, this.dom.value = oe(g, h, o, i), this._isFormatting = !1;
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
        const o = nt(g) || Kt(g);
        if (!o) return;
        const i = Ot(o);
        this._rawValue = i, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", i) : this.dom.setAttribute("data-ln-value", i), this._formatTextContent();
        return;
      }
      if (!g || g === "") {
        u(this);
        return;
      }
      const h = nt(g);
      h && a(this, g, h);
    }
  }), Object.defineProperty(_.prototype, "date", {
    get: function() {
      const g = this.value;
      return g ? nt(g) : null;
    },
    set: function(g) {
      if (!g || !(g instanceof Date) || isNaN(g.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ot(g);
    }
  }), Object.defineProperty(_.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (l.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const g = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", g && (this.dom.value = g), delete this.dom[e];
  };
  function b(g) {
    const h = g[e];
    !h || !h.isTextElement || g.textContent !== h._formattedText && (h._autoValue && g.removeAttribute("data-ln-value"), h._initTextElement());
  }
  U(t, e, _, "ln-date", {
    attributes: d,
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
    "data-ln-nav-exact": { prop: "exact", read: wt, effect: a, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, d = Q(n);
  if (history._lnNavCallbacks = history._lnNavCallbacks || [], !history._lnNavPatched) {
    const u = history.pushState;
    history.pushState = function() {
      u.apply(history, arguments);
      for (const s of history._lnNavCallbacks)
        s();
    };
    const l = history.replaceState;
    history.replaceState = function() {
      l.apply(history, arguments);
      for (const s of history._lnNavCallbacks)
        s();
    }, history._lnNavPatched = !0;
  }
  function p(u) {
    return this.dom = u, G(this, u, d), this.activeClass = u.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._lnNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  p.prototype.update = function() {
    if (!this.activeClass || K(this.dom, "ln-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const l = Array.from(this.dom.querySelectorAll("a")), s = window.location.pathname, m = f(s), _ = [];
    for (const b of l) {
      const g = b.getAttribute("href");
      if (!g || g === "#" || g.startsWith("#") || g.startsWith("javascript:") || g.startsWith("mailto:") || g.startsWith("tel:")) {
        b.classList.remove(this.activeClass), b.removeAttribute("aria-current");
        continue;
      }
      if (b.hostname && b.hostname !== window.location.hostname) {
        b.classList.remove(this.activeClass), b.removeAttribute("aria-current");
        continue;
      }
      const h = f(g), o = h === m, i = !this.exact && h !== "/" && m.startsWith(h + "/");
      o || i ? (b.classList.add(this.activeClass), b.setAttribute("aria-current", "page"), _.push(b)) : (b.classList.remove(this.activeClass), b.removeAttribute("aria-current"));
    }
    x(this.dom, "ln-nav:update", { target: this.dom, activeLinks: _ });
  }, p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const u = history._lnNavCallbacks.indexOf(this.updateHandler);
    u !== -1 && history._lnNavCallbacks.splice(u, 1), delete this.dom[e];
  };
  function f(u) {
    try {
      return new URL(u, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return u.replace(/\/$/, "") || "/";
    }
  }
  function a(u, l) {
    const s = u[e];
    if (s) {
      if (l === t) {
        if (!u.hasAttribute(t)) {
          s.destroy();
          return;
        }
        const m = s.activeClass, _ = u.getAttribute(t) || "active";
        if (m !== _) {
          const b = u.querySelectorAll("a");
          for (const g of b)
            m && g.classList.remove(m);
          s.activeClass = _;
        }
      }
      s.update();
    }
  }
  U(t, e, p, "ln-nav", {
    attributes: n,
    onSubtreeChange: function(u) {
      u[e] && u[e].update();
    }
  });
})();
(function() {
  if (window.lnCore && window.lnCore._persistBound) return;
  window.lnCore = window.lnCore || {}, window.lnCore._persistBound = !0;
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(a, u) {
    const l = a.getAttribute("data-ln-persist"), s = l !== null && l !== "" ? l : a.id;
    return s ? a.getAttribute("data-ln-persist-scope") === "page" ? "ln:" + s + ":" + t() + ":" + u : "ln:" + s + ":" + u : (console.warn('[ln-persist] Element requires id or data-ln-persist="key"', a), null);
  }
  let n = null;
  function d() {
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
  function f(a, u) {
    const l = window.lnCore && window.lnCore._attrRegistry, s = l && l.persist || [];
    let m = null;
    for (let h = 0; h < s.length; h++)
      if (s[h].selector === u) {
        m = s[h];
        break;
      }
    if (!m) return;
    const _ = m.persist;
    if (p.has(_.attr) || (p.add(_.attr), te([_.attr], function(h, o) {
      if (!h.hasAttribute("data-ln-persist") || _.hashActive && _.hashActive(h)) return;
      const i = e(h, o);
      if (!i || !d()) return;
      const r = h.getAttribute(o);
      try {
        r === null ? localStorage.removeItem(i) : localStorage.setItem(i, r);
      } catch {
      }
    })), _.hashActive && _.hashActive(a)) return;
    const b = e(a, _.attr);
    if (!b || !d()) return;
    const g = localStorage.getItem(b);
    g !== null && a.setAttribute(_.attr, g);
  }
  gr(f);
})();
function On(t, e, n, d) {
  const p = (t || "").toLowerCase().trim();
  if (p) return p;
  if ((e || "").toUpperCase() !== "A") return "";
  const f = n || "";
  if (!f.startsWith("#")) return "";
  const a = f.slice(1);
  if (!a) return "";
  const u = a.split("&"), l = (d || "").toLowerCase().trim();
  if (l)
    for (const _ of u) {
      const b = _.indexOf(":");
      if (b > 0 && _.slice(0, b).toLowerCase().trim() === l)
        return _.slice(b + 1).toLowerCase().trim();
    }
  const s = u[u.length - 1] || "", m = s.indexOf(":");
  return (m > 0 ? s.slice(m + 1) : s).toLowerCase().trim();
}
function Nn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (f) => (f.tagName || "").toUpperCase() === "A" && (f.href || "").startsWith("#")
  ), d = n.length > 0 && n.length === t.length, p = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : d && !p ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: d && !!p,
    warning: null
  };
}
function Mn(t, e, n) {
  const d = (t || "").toLowerCase().trim();
  return d && Array.isArray(e) && e.includes(d) ? d : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ln-tabs", e = "lnTabs";
  if (window[e] !== void 0 && window[e] !== null) return;
  function n(l) {
    const s = l.getAttribute("data-ln-tabs-active");
    l[e] && l[e]._applyActive(s);
  }
  function d(l, s) {
    return (l.getAttribute(s) || l.id || "").toLowerCase().trim();
  }
  const p = {
    "data-ln-tabs": { type: "marker", description: "Mounts lnTabs component instance on tabs container" },
    "data-ln-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ln-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ln-tabs-focus": { prop: "autoFocus", read: wt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ln-tabs-key": { prop: "nsKey", read: d, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ln-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ln-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" }
  }, f = Q(p);
  function a(l) {
    return this.dom = l, G(this, l, f), this.activeKey = null, u.call(this), this;
  }
  function u() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ln-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ln-panel]"));
    const l = this.tabs.map((_) => ({
      tagName: _.tagName,
      href: _.getAttribute("href")
    })), s = Nn(l, this.nsKey);
    this.hashEnabled = s.hashEnabled, s.warning === "mixed" ? console.warn('[ln-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : s.warning === "missing-namespace" && console.warn("[ln-tabs] Anchor triggers need a hash namespace — add id or data-ln-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const _ of this.tabs) {
      const b = On(_.getAttribute("data-ln-tab"), _.tagName, _.getAttribute("href"), this.nsKey);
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
        const h = _.tagName === "A";
        if (!h && (g.ctrlKey || g.metaKey || g.button === 1)) return;
        const o = On(_.getAttribute("data-ln-tab"), _.tagName, _.getAttribute("href"), m.nsKey);
        o && (h && !un(g) || (m.hashEnabled ? st(m.nsKey) === o ? m.dom.setAttribute("data-ln-tabs-active", o) : ut(m.nsKey, o) : m.dom.setAttribute("data-ln-tabs-active", o)));
      };
      _.addEventListener("click", b), _[e + "Trigger"] = b, m._clickHandlers.push({ el: _, handler: b });
    }
    if (this._onRequestSelect = function(_) {
      const b = _.detail && (_.detail.key || _.detail.tab);
      b && m.select(b);
    }, this.dom.addEventListener("ln-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!m.hashEnabled) return;
      const _ = st(m.nsKey);
      m.dom.setAttribute("data-ln-tabs-active", _ !== null ? _ : m.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const _ = Mn(this.dom.getAttribute("data-ln-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ln-tabs-active", _);
    }
  }
  a.prototype.select = function(l) {
    const s = (l + "").toLowerCase().trim();
    s && (this.hashEnabled ? st(this.nsKey) === s ? this.dom.setAttribute("data-ln-tabs-active", s) : ut(this.nsKey, s) : this.dom.setAttribute("data-ln-tabs-active", s));
  }, a.prototype._applyActive = function(l) {
    var m;
    if (l = Mn(l, Object.keys(this.mapPanels), this.defaultKey), l === this.activeKey) return;
    const s = this.activeKey;
    if (s !== null && K(this.dom, "ln-tabs:before-change", {
      key: l,
      previousKey: s,
      tab: this.mapTabs[l],
      panel: this.mapPanels[l],
      target: this.dom
    }).defaultPrevented) {
      s in this.mapPanels && (this.dom.setAttribute("data-ln-tabs-active", s), this.hashEnabled && st(this.nsKey) !== s && ut(this.nsKey, s));
      return;
    }
    this.activeKey = l;
    for (const _ in this.mapTabs) {
      const b = this.mapTabs[_];
      _ === l ? (b.hasAttribute("data-active") || b.setAttribute("data-active", ""), b.getAttribute("aria-selected") !== "true" && b.setAttribute("aria-selected", "true")) : (b.hasAttribute("data-active") && b.removeAttribute("data-active"), b.getAttribute("aria-selected") !== "false" && b.setAttribute("aria-selected", "false"));
    }
    for (const _ in this.mapPanels) {
      const b = this.mapPanels[_], g = _ === l;
      b.hidden !== !g && (b.hidden = !g), b.classList.contains("hidden") !== !g && b.classList.toggle("hidden", !g);
      const h = g ? "false" : "true";
      b.getAttribute("aria-hidden") !== h && b.setAttribute("aria-hidden", h);
    }
    if (this.autoFocus) {
      const _ = (m = this.mapPanels[l]) == null ? void 0 : m.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      _ && setTimeout(() => _.focus({ preventScroll: !0 }), 0);
    }
    x(this.dom, "ln-tabs:change", {
      key: l,
      previousKey: s,
      tab: this.mapTabs[l],
      panel: this.mapPanels[l],
      target: this.dom
    });
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ln-tabs:request-select", this._onRequestSelect);
      for (const { el: l, handler: s } of this._clickHandlers)
        l.removeEventListener("click", s), delete l[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, U(t, e, a, "ln-tabs", {
    attributes: p,
    persist: {
      attr: "data-ln-tabs-active",
      hashActive: function(l) {
        const s = Array.from(l.querySelectorAll("[data-ln-tab]")).map(function(_) {
          return { tagName: _.tagName, href: _.getAttribute("href") };
        }), m = (l.getAttribute("data-ln-tabs-key") || l.id || "").toLowerCase().trim();
        return Nn(s, m).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ln-toggle", e = "lnToggle", n = "data-ln-toggle-for", d = "data-ln-toggle-action";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-toggle": { effect: b, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ln-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ln-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, f = /* @__PURE__ */ new Set();
  let a = null;
  function u(g, h) {
    return h === "open" ? "open" : h === "close" || g === "open" ? "close" : "open";
  }
  function l() {
    a || (a = function(g) {
      if (Ct(g)) return;
      const h = g.target.closest("[" + n + "]");
      if (!h || Ye(h)) return;
      const o = h.getAttribute(n);
      if (!o) return;
      const i = document.getElementById(o);
      if (!i || !i[e]) return;
      g.preventDefault();
      const r = h.getAttribute(d) || "toggle", c = i.getAttribute(t);
      i.setAttribute(t, u(c, r));
    }, document.addEventListener("click", a));
  }
  function s() {
    f.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function m(g, h) {
    if (!g || !g.id) return;
    const o = document.querySelectorAll(
      "[" + n + '="' + g.id + '"]'
    );
    for (let i = 0; i < o.length; i++)
      o[i].setAttribute("aria-expanded", h ? "true" : "false");
  }
  function _(g) {
    this.dom = g;
    const h = this;
    return this._onRequestOpen = function() {
      h.open();
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function() {
      h.toggle();
    }, this.dom.addEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ln-toggle:request-toggle", this._onRequestToggle), this.isOpen = g.getAttribute(t) === "open", this.isOpen && g.classList.add("open"), m(g, this.isOpen), f.add(this), l(), this;
  }
  _.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, _.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, _.prototype.toggle = function() {
    const g = this.dom.getAttribute(t);
    this.dom.setAttribute(t, u(g, "toggle"));
  }, _.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ln-toggle:request-toggle", this._onRequestToggle), f.delete(this), delete this.dom[e], s());
  };
  function b(g) {
    const h = g[e];
    if (!h) return;
    const i = g.getAttribute(t) === "open";
    if (i !== h.isOpen)
      if (i) {
        if (K(g, "ln-toggle:before-open", { target: g }).defaultPrevented) {
          g.setAttribute(t, "close");
          return;
        }
        h.isOpen = !0, g.classList.add("open"), m(g, !0), x(g, "ln-toggle:open", { target: g });
      } else {
        if (K(g, "ln-toggle:before-close", { target: g }).defaultPrevented) {
          g.setAttribute(t, "open");
          return;
        }
        h.isOpen = !1, g.classList.remove("open"), m(g, !1), x(g, "ln-toggle:close", { target: g });
      }
  }
  U(t, e, _, "ln-toggle", {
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
  function d(p) {
    return this.dom = p, this._onToggleOpen = function(f) {
      if (!f.detail || !f.detail.target || f.detail.target.closest("[data-ln-accordion]") !== p) return;
      const a = p.querySelectorAll("[data-ln-toggle]");
      for (const u of a)
        u !== f.detail.target && u.closest("[data-ln-accordion]") === p && u.getAttribute("data-ln-toggle") === "open" && u.setAttribute("data-ln-toggle", "close");
      x(p, "ln-accordion:change", { target: f.detail.target });
    }, p.addEventListener("ln-toggle:open", this._onToggleOpen), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, U(t, e, d, "ln-accordion", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-dropdown", e = "lnDropdown", n = "bottom-end";
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ln-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: n, description: "Preferred positioning anchor" },
    "data-ln-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ln-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" }
  }, p = Q(d);
  function f(a) {
    this.dom = a, G(this, a, p), this.toggleEl = a.querySelector("[data-ln-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ln-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = a.querySelector("[data-ln-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const u = this;
    return this._onRequestOpen = function() {
      u.toggleEl && u.toggleEl.setAttribute("data-ln-toggle", "open");
    }, this._onRequestClose = function() {
      u.toggleEl && u.toggleEl.setAttribute("data-ln-toggle", "close");
    }, this._onRequestToggle = function() {
      if (u.toggleEl) {
        const l = u.toggleEl.getAttribute("data-ln-toggle");
        u.toggleEl.setAttribute("data-ln-toggle", l === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(l) {
      const s = u.toggleEl && u.toggleEl.getAttribute("data-ln-toggle") === "open";
      if (l.key === "Escape") {
        s && (l.preventDefault(), l.stopPropagation(), u.toggleEl.setAttribute("data-ln-toggle", "close"), u.triggerBtn && u.triggerBtn.focus());
        return;
      }
      if (l.key === "Tab") {
        s && (u.triggerBtn && u.triggerBtn.focus(), u.toggleEl.setAttribute("data-ln-toggle", "close"));
        return;
      }
      const m = u._getMenuItems();
      if (m.length === 0) return;
      if (!s && (l.key === "ArrowDown" || l.key === "ArrowUp")) {
        l.preventDefault(), u.toggleEl.setAttribute("data-ln-toggle", "open"), setTimeout(function() {
          const b = u._getMenuItems();
          b.length > 0 && u._focusItem(b, l.key === "ArrowDown" ? 0 : b.length - 1);
        }, 0);
        return;
      }
      if (!s) return;
      const _ = m.indexOf(document.activeElement);
      if (l.key === "ArrowDown") {
        l.preventDefault();
        const b = _ < m.length - 1 ? _ + 1 : 0;
        u._focusItem(m, b);
      } else if (l.key === "ArrowUp") {
        l.preventDefault();
        const b = _ > 0 ? _ - 1 : m.length - 1;
        u._focusItem(m, b);
      } else l.key === "Home" ? (l.preventDefault(), u._focusItem(m, 0)) : l.key === "End" && (l.preventDefault(), u._focusItem(m, m.length - 1));
    }, this.dom.addEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(l) {
      !l.detail || l.detail.target !== u.toggleEl || (u.triggerBtn && u.triggerBtn.setAttribute("aria-expanded", "true"), typeof u.toggleEl.showPopover == "function" && u.toggleEl.showPopover(), u._initMenuAria(), u._reposition(), u._addOutsideClickListener(), u._addScrollRepositionListener(), u._addResizeCloseListener(), x(a, "ln-dropdown:open", { target: l.detail.target }));
    }, this._onToggleClose = function(l) {
      !l.detail || l.detail.target !== u.toggleEl || (u.triggerBtn && u.triggerBtn.setAttribute("aria-expanded", "false"), u._removeOutsideClickListener(), u._removeScrollRepositionListener(), u._removeResizeCloseListener(), u.toggleEl.style.top = "", u.toggleEl.style.left = "", u.toggleEl.removeAttribute("data-ln-dropdown-placement"), typeof u.toggleEl.hidePopover == "function" && u.toggleEl.matches(":popover-open") && u.toggleEl.hidePopover(), x(a, "ln-dropdown:close", { target: l.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ln-toggle:close", this._onToggleClose)), this;
  }
  f.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const a = this.toggleEl.querySelectorAll("li");
    for (const l of a)
      l.setAttribute("role", "none");
    const u = this._getMenuItems();
    for (let l = 0; l < u.length; l++)
      u[l].setAttribute("role", "menuitem"), u[l].setAttribute("tabindex", l === 0 ? "0" : "-1");
  }, f.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, f.prototype._focusItem = function(a, u) {
    for (let l = 0; l < a.length; l++)
      a[l].setAttribute("tabindex", l === u ? "0" : "-1");
    a[u] && a[u].focus();
  }, f.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const a = this.triggerBtn.getBoundingClientRect(), u = Ke(this.toggleEl), l = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, s = this.position || n, m = pe(a, u, s, l), _ = m.top + "px", b = m.left + "px";
    this.toggleEl.style.top !== _ && (this.toggleEl.style.top = _), this.toggleEl.style.left !== b && (this.toggleEl.style.left = b), this.toggleEl.getAttribute("data-ln-dropdown-placement") !== m.placement && this.toggleEl.setAttribute("data-ln-dropdown-placement", m.placement);
  }, f.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const a = this;
    this._boundDocClick = function(u) {
      a.dom.contains(u.target) || a.toggleEl && a.toggleEl.contains(u.target) || a.toggleEl && a.toggleEl.getAttribute("data-ln-toggle") === "open" && a.toggleEl.setAttribute("data-ln-toggle", "close");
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
  }, U(t, e, f, "ln-dropdown", {
    attributes: d
  });
})();
(function() {
  const t = "data-ln-popover", e = "lnPopover", n = "data-ln-popover-for", d = "data-ln-popover-position";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: _, description: "Control state of the popover" },
    "data-ln-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ln-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ln-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, f = [];
  let a = null;
  function u() {
    a || (a = function(b) {
      if (b.key !== "Escape" || f.length === 0) return;
      f[f.length - 1].close();
    }, document.addEventListener("keydown", a));
  }
  function l() {
    f.length > 0 || a && (document.removeEventListener("keydown", a), a = null);
  }
  function s(b) {
    this.dom = b, this.isOpen = b.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const g = this;
    return this._onRequestOpen = function(h) {
      const o = h.detail && h.detail.trigger ? h.detail.trigger : null;
      g.open(o);
    }, this._onRequestClose = function() {
      g.close();
    }, this._onRequestToggle = function(h) {
      const o = h.detail && h.detail.trigger ? h.detail.trigger : null;
      g.toggle(o);
    }, this._onNativeToggle = function(h) {
      h.newState === "closed" && g.isOpen && (g._applyClose(), g.dom.setAttribute(t, "closed"));
    }, b.addEventListener("ln-popover:request-open", this._onRequestOpen), b.addEventListener("ln-popover:request-close", this._onRequestClose), b.addEventListener("ln-popover:request-toggle", this._onRequestToggle), b.addEventListener("toggle", this._onNativeToggle), b.hasAttribute("tabindex") || b.setAttribute("tabindex", "-1"), b.hasAttribute("role") || b.setAttribute("role", "dialog"), b.hasAttribute("popover") || b.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  s.prototype.open = function(b) {
    this.isOpen || (this.trigger = b || null, this.dom.setAttribute(t, "open"));
  }, s.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, s.prototype.toggle = function(b) {
    this.isOpen ? this.close() : this.open(b);
  }, s.prototype._applyOpen = function(b) {
    this.isOpen = !0, b && (this.trigger = b), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const g = Ke(this.dom);
    if (this.trigger) {
      const r = this.trigger.getBoundingClientRect(), c = this.dom.getAttribute(d) || "bottom", y = pe(r, g, c, 8);
      this.dom.style.top = y.top + "px", this.dom.style.left = y.left + "px", this.dom.setAttribute("data-ln-popover-placement", y.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const h = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), o = Array.prototype.find.call(h, $t);
    o ? o.focus() : this.dom.focus();
    const i = this;
    this._boundDocClick = function(r) {
      i.dom.contains(r.target) || i.trigger && i.trigger.contains(r.target) || i.close();
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!i.trigger || !document.contains(i.dom)) return;
      const r = i.trigger.getBoundingClientRect(), c = Ke(i.dom), y = i.dom.getAttribute(d) || "bottom", T = pe(r, c, y, 8), C = T.top + "px", E = T.left + "px";
      i.dom.style.top !== C && (i.dom.style.top = C), i.dom.style.left !== E && (i.dom.style.left = E), i.dom.getAttribute("data-ln-popover-placement") !== T.placement && i.dom.setAttribute("data-ln-popover-placement", T.placement);
    }, this._boundReposition = function() {
      i._repositionRaf || (i._repositionRaf = requestAnimationFrame(function() {
        i._repositionRaf = null, i._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), f.push(this), u(), x(this.dom, "ln-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, s.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ln-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const b = f.indexOf(this);
    b !== -1 && f.splice(b, 1), l(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, x(this.dom, "ln-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ln-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function m(b) {
    this.dom = b;
    const g = b.getAttribute(n);
    return b.setAttribute("aria-haspopup", "dialog"), b.setAttribute("aria-expanded", "false"), b.setAttribute("aria-controls", g), this._onClick = function(h) {
      if (h.ctrlKey || h.metaKey || h.button === 1) return;
      h.preventDefault();
      const o = document.getElementById(g);
      if (!o) return;
      o[e] && (o[e].trigger = b);
      const i = o.getAttribute(t);
      o.setAttribute(t, i === "open" ? "closed" : "open");
    }, b.addEventListener("click", this._onClick), this;
  }
  m.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function _(b) {
    const g = b[e];
    if (!g) return;
    const o = b.getAttribute(t) === "open";
    if (o !== g.isOpen)
      if (o) {
        if (K(b, "ln-popover:before-open", {
          popoverId: b.id,
          target: b,
          trigger: g.trigger
        }).defaultPrevented) {
          b.setAttribute(t, "closed");
          return;
        }
        g._applyOpen(g.trigger);
      } else {
        if (K(b, "ln-popover:before-close", {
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
  U(t, e, s, "ln-popover", {
    attributes: p
  }), U(n, e + "Trigger", m, "ln-popover-trigger");
})();
(function() {
  const t = "data-ln-tooltip-enhance", e = "data-ln-tooltip", n = "data-ln-tooltip-position", d = "lnTooltipEnhance", p = "ln-tooltip-portal";
  if (window[d] !== void 0) return;
  const f = {
    "data-ln-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ln-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ln-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ln-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ln-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let a = 0, u = null, l = null, s = null, m = null, _ = null, b = null;
  function g() {
    return u && u.parentNode || (u = document.getElementById(p), u || (u = document.createElement("div"), u.id = p, document.body.appendChild(u)), u.hasAttribute("popover") || u.setAttribute("popover", "manual")), u;
  }
  function h() {
    b || (b = function(y) {
      y.key === "Escape" && r();
    }, document.addEventListener("keydown", b));
  }
  function o() {
    b && (document.removeEventListener("keydown", b), b = null);
  }
  function i(y) {
    if (s === y) return;
    r();
    const T = y.getAttribute(e) || y.getAttribute("title");
    if (!T) return;
    g(), typeof u.showPopover == "function" && u.showPopover(), y.hasAttribute("title") && (m = y.getAttribute("title"), y.removeAttribute("title"));
    const C = y.getAttribute("aria-describedby");
    C ? _ = C : _ = null;
    const E = document.createElement("div");
    E.className = "ln-tooltip", E.textContent = T, y[d + "Uid"] || (a += 1, y[d + "Uid"] = "ln-tooltip-" + a), E.id = y[d + "Uid"], u.appendChild(E);
    const v = E.offsetWidth, A = E.offsetHeight, w = y.getBoundingClientRect(), S = y.getAttribute(n) || "top", k = pe(w, { width: v, height: A }, S, 6);
    E.style.top = k.top + "px", E.style.left = k.left + "px", E.setAttribute("data-ln-tooltip-placement", k.placement), _ ? y.setAttribute("aria-describedby", _ + " " + E.id) : y.setAttribute("aria-describedby", E.id), l = E, s = y, h();
  }
  function r() {
    if (!l) {
      o();
      return;
    }
    s && (_ !== null ? s.setAttribute("aria-describedby", _) : s.removeAttribute("aria-describedby"), _ = null, m !== null && s.setAttribute("title", m)), m = null, l.parentNode && l.parentNode.removeChild(l), l = null, s = null, u && typeof u.hidePopover == "function" && u.matches(":popover-open") && u.hidePopover(), o();
  }
  function c(y) {
    return this.dom = y, y.hasAttribute("data-ln-tooltip-enhanced") || (y.setAttribute("data-ln-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      i(y);
    }, this._onLeave = function() {
      s === y && !y.contains(document.activeElement) && r();
    }, this._onFocus = function() {
      i(y);
    }, this._onBlur = function() {
      s === y && !y.matches(":hover") && r();
    }, y.addEventListener("mouseenter", this._onEnter), y.addEventListener("mouseleave", this._onLeave), y.addEventListener("focus", this._onFocus, !0), y.addEventListener("blur", this._onBlur, !0), this;
  }
  c.prototype.destroy = function() {
    const y = this.dom;
    y.removeEventListener("mouseenter", this._onEnter), y.removeEventListener("mouseleave", this._onLeave), y.removeEventListener("focus", this._onFocus, !0), y.removeEventListener("blur", this._onBlur, !0), s === y && r(), this._addedEnhancedAttr && y.removeAttribute("data-ln-tooltip-enhanced"), delete y[d], delete y[d + "Uid"];
  }, U(
    "[" + t + "], [data-ln-tooltip-enhanced], [" + e + "][title]",
    d,
    c,
    "ln-tooltip",
    {
      attributes: f
    }
  );
})();
(function() {
  const t = "data-ln-toast", e = "lnToast", n = "ln-toast-item";
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ln-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Ft, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ln-toast-max": { prop: "max", type: "integer", read: Ft, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ln-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ln-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, p = Q(d);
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
  function u(i) {
    this.dom = i, G(this, i, p);
    const r = Array.from(i.querySelectorAll("[data-ln-toast-item]"));
    for (; r.length > this.max; ) i.removeChild(r.shift());
    for (const c of r) g(c, this);
    return r.length > 0 && f(i), this;
  }
  u.prototype.enqueue = function(i) {
    if (!i) return;
    const r = l(i, this.dom);
    if (!r) return;
    const c = Number.isFinite(i.timeout) ? i.timeout : this.timeoutDefault;
    m(this, r), c > 0 && (r._timer = setTimeout(() => _(r), c));
  }, u.prototype.clear = function() {
    for (const i of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
      _(i);
  }, u.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const i of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
        _(i);
      a(this.dom), delete this.dom[e];
    }
  };
  function l(i, r) {
    const c = ((i.type || "") + "").trim().toLowerCase(), y = tt(r, n, "ln-toast");
    if (!y)
      return console.warn('[ln-toast] Template "' + n + '" not found'), null;
    ot(y, {
      type: c,
      title: i.title,
      message: typeof i.message == "string" ? i.message : void 0
    });
    const T = y.firstElementChild;
    if (!T) return null;
    T.hasAttribute("data-ln-toast-item") || T.setAttribute("data-ln-toast-item", ""), T.classList.add("ln-enter");
    const C = T.querySelector('[data-ln-field="message"]');
    C && s(C, i);
    const E = T.querySelector("[data-ln-toast-close]");
    return E && E.addEventListener("click", function() {
      _(T);
    }), T;
  }
  function s(i, r) {
    if (Array.isArray(r.message)) {
      const c = document.createElement("ul");
      for (const y of r.message) {
        const T = document.createElement("li");
        T.textContent = y, c.appendChild(T);
      }
      i.appendChild(c);
    }
    if (r.data && r.data.errors) {
      const c = document.createElement("ul");
      for (const y of Object.values(r.data.errors).flat()) {
        const T = document.createElement("li");
        T.textContent = y, c.appendChild(T);
      }
      i.appendChild(c);
    }
  }
  function m(i, r) {
    const c = Array.from(i.dom.querySelectorAll("[data-ln-toast-item]"));
    for (; c.length >= i.max && c.length > 0; ) i.dom.removeChild(c.shift());
    i.dom.appendChild(r), f(i.dom), requestAnimationFrame(() => r.classList.remove("ln-enter"));
  }
  function _(i) {
    if (!i || !i.parentNode) return;
    const r = i.parentNode;
    clearTimeout(i._timer), i.classList.remove("ln-enter"), i.classList.add("ln-out"), setTimeout(() => {
      i.parentNode && (i.parentNode.removeChild(i), a(r));
    }, 200);
  }
  function b(i) {
    let r = i && i.container;
    return typeof r == "string" && (r = document.querySelector(r)), r instanceof HTMLElement || (r = document.querySelector("[" + t + "]") || document.getElementById("ln-toast-container")), r || null;
  }
  function g(i, r) {
    if (i._lnToastHydrated) return;
    i._lnToastHydrated = !0;
    const c = i.querySelector("[data-ln-toast-close]");
    c && c.addEventListener("click", function() {
      _(i);
    });
    const y = +(i.getAttribute("data-ln-toast-timeout") ?? r.timeoutDefault);
    y > 0 && (i._timer = setTimeout(function() {
      _(i);
    }, y));
  }
  function h(i) {
    const r = i.detail || {}, c = b(r);
    if (!c) {
      console.warn("[ln-toast] No toast container found");
      return;
    }
    (c[e] || (c[e] = new u(c))).enqueue(r);
  }
  function o(i) {
    const r = i && i.detail || {};
    if (r.container) {
      const c = b(r);
      c && (c[e] || (c[e] = new u(c))).clear();
    } else {
      const c = document.querySelectorAll("[" + t + "]");
      for (const y of Array.from(c))
        (y[e] || (y[e] = new u(y))).clear();
    }
  }
  ht(function() {
    window.addEventListener("ln-toast:enqueue", h), window.addEventListener("ln-toast:clear", o), window.addEventListener("ln-modal:open", function() {
      const i = document.querySelectorAll("[" + t + "], #ln-toast-container");
      for (const r of Array.from(i))
        r.querySelectorAll("[data-ln-toast-item]").length > 0 && f(r);
    });
  }, "ln-toast"), U(t, e, u, "ln-toast", {
    attributes: d
  });
})();
function no(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function Wi(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function io(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = Wi(t.name), d = String(t.type || "").toLowerCase();
  return e.some((p) => {
    if (p.includes("/")) {
      if (p.endsWith("/*")) {
        const f = p.slice(0, -1);
        return d.startsWith(f);
      }
      return d === p;
    }
    return n === p;
  });
}
function ro(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const d = 1024, p = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], f = Math.floor(Math.log(t) / Math.log(d)), a = Math.min(f, p.length - 1), u = t / Math.pow(d, a);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(u) + " " + p[a];
}
(function() {
  const t = "data-ln-upload", e = "lnUpload", n = "file", d = "file_ids[]";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-upload": { prop: "uploadUrl", read: W, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ln-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ln-upload-delete": { prop: "deleteUrlPattern", read: W, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ln-upload-max-size": { prop: "maxSize", read: Ft, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ln-upload-max-files": { prop: "maxFiles", read: Ft, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ln-upload-file-field": { prop: "fileFieldName", read: W, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ln-upload-ids-field": { prop: "idsFieldName", read: W, type: "string", fallback: d, description: "Form field name for submitting uploaded file IDs" },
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
  }, f = Q(p);
  function a(s, m, _) {
    return ro(s, m, _);
  }
  function u() {
    const s = document.querySelector('meta[name="csrf-token"]');
    return s ? s.getAttribute("content") : "";
  }
  function l(s) {
    this.dom = s, G(this, s, f), this.dict = on(s, "data-ln-upload-dict"), this.locale = J(s), this.zone = s.querySelector("[data-ln-upload-zone]") || s, this.list = s.querySelector("[data-ln-upload-list]"), this.input = s.querySelector('input[type="file"]'), this.input || console.warn('[ln-upload] Missing <input type="file"> in container:', s);
    const m = s.getAttribute("data-ln-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = no(m), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  l.prototype._hydrate = function() {
    const s = this;
    if (!this.list) return;
    const m = this.list.querySelectorAll("[data-ln-upload-item]");
    for (let b = 0; b < m.length; b++) {
      const g = m[b], h = g.getAttribute("data-ln-upload-id"), o = "file-" + ++s.fileIdCounter;
      g.setAttribute("data-ln-upload-local-id", o);
      const i = g.querySelector('[data-ln-field="name"]'), r = g.querySelector('[data-ln-field="sizeText"]'), c = g.getAttribute("data-ln-upload-size"), y = c ? parseInt(c, 10) : null;
      s.uploadedFiles.set(o, {
        serverId: h || null,
        name: i ? i.textContent.trim() : "",
        size: y !== null && !isNaN(y) ? y : r ? r.textContent.trim() : ""
      });
    }
    const _ = this.dom.querySelectorAll('input[type="hidden"]');
    for (let b = 0; b < _.length; b++) {
      const g = _[b];
      if (g.name === s.idsFieldName && g.value && !Array.from(s.uploadedFiles.values()).some(function(o) {
        return String(o.serverId) === String(g.value);
      })) {
        const o = "file-" + ++s.fileIdCounter;
        s.uploadedFiles.set(o, {
          serverId: g.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, l.prototype._syncHiddenInputs = function() {
    const s = this, m = this.dom.querySelectorAll('input[type="hidden"]');
    for (let _ = 0; _ < m.length; _++)
      m[_].name === s.idsFieldName && m[_].remove();
    for (const [, _] of this.uploadedFiles)
      if (_.serverId) {
        const b = document.createElement("input");
        b.type = "hidden", b.name = s.idsFieldName, b.value = _.serverId, s.dom.appendChild(b);
      }
  }, l.prototype._bindEvents = function() {
    const s = this;
    this._onZoneClick = function(m) {
      s.zone === s.dom && m.target.closest("[data-ln-upload-list], [data-ln-upload-action], input, button, a") || s.input && m.target !== s.input && s.input.click();
    }, this._onInputChange = function() {
      s.input && s.input.files && (s.upload(s.input.files), s.input.value = "");
    }, this._onDragEnter = function(m) {
      m.preventDefault(), m.stopPropagation(), s._dragDepth++, s.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragOver = function(m) {
      m.preventDefault(), m.stopPropagation(), s.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragLeave = function(m) {
      m.preventDefault(), m.stopPropagation(), s._dragDepth--, s._dragDepth <= 0 && (s._dragDepth = 0, s.zone.removeAttribute("data-ln-upload-state"));
    }, this._onDrop = function(m) {
      m.preventDefault(), m.stopPropagation(), s._dragDepth = 0, s.zone.removeAttribute("data-ln-upload-state"), m.dataTransfer && m.dataTransfer.files && s.upload(m.dataTransfer.files);
    }, this._onListClick = function(m) {
      const _ = m.target.closest('[data-ln-upload-action="remove"]');
      if (!_ || !s.list || !s.list.contains(_) || _.disabled) return;
      const b = _.closest("[data-ln-upload-item]");
      if (b) {
        const g = b.getAttribute("data-ln-upload-local-id");
        g && s.remove(g);
      }
    }, this._onRequestUpload = function(m) {
      m.detail && m.detail.files && s.upload(m.detail.files);
    }, this._onRequestRemove = function(m) {
      if (m.detail) {
        const _ = m.detail.localId !== void 0 ? m.detail.localId : m.detail.serverId;
        _ !== void 0 && s.remove(_);
      }
    }, this._onRequestClear = function() {
      s.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ln-upload:request-clear", this._onRequestClear);
  }, l.prototype.upload = function(s) {
    const m = this, _ = Array.from(s);
    for (let b = 0; b < _.length; b++) {
      const g = _[b];
      if (m.maxFiles > 0 && m.uploadedFiles.size >= m.maxFiles) {
        x(m.dom, "ln-upload:invalid", {
          file: g,
          reason: "max-files"
        });
        continue;
      }
      if (!io(g, m.allowedExts)) {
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
      K(m.dom, "ln-upload:before-upload", { file: g }).defaultPrevented || m._uploadSingleFile(g);
    }
  }, l.prototype._uploadSingleFile = function(s) {
    const m = this, _ = "file-" + ++m.fileIdCounter, b = Wi(s.name);
    let g = null;
    if (this.list) {
      const c = tt(this.dom, "ln-upload-item", "ln-upload");
      if (c && (g = c.firstElementChild, g)) {
        g.setAttribute("data-ln-upload-item", ""), g.setAttribute("data-ln-upload-local-id", _), g.setAttribute("data-ln-upload-ext", b), g.setAttribute("data-ln-upload-state", "uploading"), ot(g, {
          name: s.name,
          sizeText: "0%",
          removeLabel: m.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const y = g.querySelector('[data-ln-upload-action="remove"]');
        y && (y.disabled = !0);
        const T = g.querySelector("[data-ln-progress]");
        T && T.setAttribute("data-ln-progress", "0"), m.list.appendChild(g);
      }
    }
    const h = new FormData();
    h.append(m.fileFieldName, s);
    const o = this.dom.querySelectorAll("input, select, textarea");
    for (let c = 0; c < o.length; c++) {
      const y = o[c];
      !y.name || y.name === m.idsFieldName || y.type === "file" || (y.type === "checkbox" || y.type === "radio") && !y.checked || h.append(y.name, y.value);
    }
    const i = new XMLHttpRequest();
    m.uploadedFiles.set(_, {
      serverId: null,
      name: s.name,
      size: s.size,
      xhr: i
    }), i.upload.addEventListener("progress", function(c) {
      if (c.lengthComputable) {
        const y = Math.round(c.loaded / c.total * 100);
        if (g) {
          const T = g.querySelector("[data-ln-progress]");
          T && T.setAttribute("data-ln-progress", String(y)), ot(g, { sizeText: y + "%" });
        }
        x(m.dom, "ln-upload:progress", {
          localId: _,
          file: s,
          percent: y,
          loaded: c.loaded,
          total: c.total
        });
      }
    }), i.addEventListener("load", function() {
      const c = m.uploadedFiles.get(_);
      if (c && delete c.xhr, i.status >= 200 && i.status < 300) {
        let y;
        try {
          y = JSON.parse(i.responseText);
        } catch (C) {
          r(m.dict.error || "Error", i.status, C);
          return;
        }
        const T = y.id || y.serverId;
        if (g) {
          g.removeAttribute("data-ln-upload-state"), T && g.setAttribute("data-ln-upload-id", String(T)), ot(g, {
            sizeText: a(y.size || s.size, m.locale, m.dict),
            uploading: !1
          });
          const C = g.querySelector('[data-ln-upload-action="remove"]');
          C && (C.disabled = !1);
        }
        c && (c.serverId = T, c.size = y.size || s.size, c.name = y.name || s.name), m._syncHiddenInputs(), x(m.dom, "ln-upload:uploaded", {
          localId: _,
          serverId: T,
          name: y.name || s.name,
          size: y.size || s.size,
          response: y
        });
      } else {
        let y = "";
        try {
          y = JSON.parse(i.responseText).message || "";
        } catch {
        }
        r(y, i.status, null);
      }
    }), i.addEventListener("error", function() {
      const c = m.uploadedFiles.get(_);
      c && delete c.xhr, r("", 0, null);
    });
    function r(c, y, T) {
      if (g) {
        g.setAttribute("data-ln-upload-state", "error"), ot(g, {
          sizeText: m.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const C = g.querySelector('[data-ln-upload-action="remove"]');
        C && (C.disabled = !1);
      }
      x(m.dom, "ln-upload:error", {
        file: s,
        message: c,
        status: y,
        error: T
      });
    }
    m.uploadUrl ? (i.open("POST", m.uploadUrl), i.setRequestHeader("X-CSRF-TOKEN", u()), i.setRequestHeader("X-Requested-With", "XMLHttpRequest"), i.setRequestHeader("Accept", "application/json"), i.send(h)) : console.warn("[ln-upload] No upload URL configured (missing data-ln-upload)");
  }, l.prototype.remove = function(s) {
    const m = this;
    let _ = null, b = null;
    if (m.uploadedFiles.has(s))
      _ = s, b = m.uploadedFiles.get(s);
    else
      for (const [i, r] of m.uploadedFiles)
        if (String(r.serverId) === String(s)) {
          _ = i, b = r;
          break;
        }
    if (!_ || !b || K(m.dom, "ln-upload:before-remove", {
      localId: _,
      serverId: b.serverId
    }).defaultPrevented) return;
    const h = m.list ? m.list.querySelector('[data-ln-upload-local-id="' + _ + '"]') : null;
    if (b.xhr && typeof b.xhr.abort == "function" && b.xhr.abort(), !b.serverId) {
      h && h.remove(), m.uploadedFiles.delete(_), m._syncHiddenInputs(), x(m.dom, "ln-upload:removed", { localId: _, serverId: null });
      return;
    }
    let o = null;
    if (m.deleteUrlPattern ? o = m.deleteUrlPattern.replace("{id}", encodeURIComponent(b.serverId)) : m.uploadUrl && m.uploadUrl.includes("{id}") && (o = m.uploadUrl.replace("{id}", encodeURIComponent(b.serverId))), !o) {
      h && h.remove(), m.uploadedFiles.delete(_), m._syncHiddenInputs(), x(m.dom, "ln-upload:removed", { localId: _, serverId: b.serverId });
      return;
    }
    h && (h.setAttribute("data-ln-upload-state", "deleting"), ot(h, { deleting: !0 })), fetch(o, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": u(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(i) {
      i.ok ? (h && h.remove(), m.uploadedFiles.delete(_), m._syncHiddenInputs(), x(m.dom, "ln-upload:removed", {
        localId: _,
        serverId: b.serverId
      })) : (h && (h.removeAttribute("data-ln-upload-state"), ot(h, { deleting: !1 })), x(m.dom, "ln-upload:error", {
        file: b,
        message: "",
        status: i.status
      }));
    }).catch(function(i) {
      h && (h.removeAttribute("data-ln-upload-state"), ot(h, { deleting: !1 })), x(m.dom, "ln-upload:error", {
        file: b,
        message: "",
        status: 0,
        error: i
      });
    });
  }, l.prototype.clear = function() {
    const s = this;
    if (!K(s.dom, "ln-upload:before-clear", {}).defaultPrevented) {
      for (const [, _] of this.uploadedFiles)
        if (_.xhr && typeof _.xhr.abort == "function" && _.xhr.abort(), _.serverId) {
          let b = null;
          s.deleteUrlPattern ? b = s.deleteUrlPattern.replace("{id}", encodeURIComponent(_.serverId)) : s.uploadUrl && s.uploadUrl.includes("{id}") && (b = s.uploadUrl.replace("{id}", encodeURIComponent(_.serverId))), b && fetch(b, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": u(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      s.uploadedFiles.clear(), s.list && (s.list.innerHTML = ""), s._syncHiddenInputs(), x(s.dom, "ln-upload:cleared", {});
    }
  }, l.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(s) {
      return s.serverId;
    }).filter(Boolean);
  }, l.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(s) {
      return {
        serverId: s.serverId,
        name: s.name,
        size: s.size
      };
    });
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, s] of this.uploadedFiles)
        s.xhr && typeof s.xhr.abort == "function" && s.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, U(t, e, l, "ln-upload", {
    attributes: p
  });
})();
function Vi(t, e) {
  if (t.length !== 1) return t;
  const n = t.charCodeAt(0);
  if (n >= 65 && n <= 90) {
    const d = ((n - 65 + e) % 26 + 26) % 26;
    return String.fromCharCode(65 + d);
  }
  if (n >= 97 && n <= 122) {
    const d = ((n - 97 + e) % 26 + 26) % 26;
    return String.fromCharCode(97 + d);
  }
  if (n >= 48 && n <= 57) {
    const d = ((n - 48 + e) % 10 + 10) % 10;
    return String.fromCharCode(48 + d);
  }
  return t;
}
function $i(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let d = "";
    const p = n.length;
    for (let f = 0; f < p; f++)
      d += String.fromCharCode(n[f]);
    return btoa(d);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Gi(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), d = new Uint8Array(n.length);
      for (let p = 0; p < n.length; p++)
        d[p] = n.charCodeAt(p);
      return new TextDecoder().decode(d);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Qi(t, e) {
  const n = String(e || "ln-ashlar");
  let d;
  typeof TextEncoder < "u" ? d = new TextEncoder().encode(n) : typeof Buffer < "u" ? d = Buffer.from(n, "utf-8") : d = [108, 110];
  const p = d.length || 1, f = new Uint8Array(t.length);
  for (let a = 0; a < t.length; a++)
    f[a] = t[a] ^ d[a % p];
  return f;
}
function Xi(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let d;
  if (typeof TextEncoder < "u")
    d = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    d = Buffer.from(n, "utf-8");
  else
    return "";
  const p = Qi(d, e);
  let f = "";
  for (let a = 0; a < p.length; a++)
    f += String.fromCharCode(p[a]);
  return typeof btoa < "u" ? btoa(f) : typeof Buffer < "u" ? Buffer.from(p).toString("base64") : "";
}
function Ji(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  try {
    const n = String(t).trim();
    let d = "";
    if (typeof atob < "u")
      d = atob(n);
    else if (typeof Buffer < "u")
      d = Buffer.from(n, "base64").toString("binary");
    else
      return t;
    const p = new Uint8Array(d.length);
    for (let a = 0; a < d.length; a++)
      p[a] = d.charCodeAt(a);
    const f = Qi(p, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(f);
    if (typeof Buffer < "u")
      return Buffer.from(f).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Yi(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ln-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", d = Number(t.shift) || 13, p = t.key || "ln-ashlar";
    return { codec: n, shift: d, key: p };
  }
  return { codec: "rot", shift: 13, key: "ln-ashlar" };
}
function oo(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Yi(e);
  return n.codec === "base64" ? $i(t) : n.codec === "xor" ? Xi(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (d) => Vi(d, n.shift));
}
function Le(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Yi(e);
  return n.codec === "base64" ? Gi(t) : n.codec === "xor" ? Ji(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (d) => Vi(d, -n.shift));
}
(function() {
  const t = "data-ln-obfuscator", e = "lnObfuscator";
  if (window[e] !== void 0) return;
  function n(a) {
    const u = a[e];
    u && u.deobfuscate();
  }
  const d = {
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
        acceptNode: function(r) {
          return r.parentElement && r.parentElement.hasAttribute("data-ln-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; i.nextNode(); )
        this._originalTextNodes.push({
          node: i.currentNode,
          raw: i.currentNode.nodeValue
        });
    }
    const l = this.dom.getAttribute(t), s = parseInt(l, 10), m = isNaN(s) ? 13 : s, _ = (this.dom.getAttribute("data-ln-obfuscator-codec") || "").toLowerCase().trim(), b = this.dom.getAttribute("data-ln-obfuscator-key");
    let g = "rot";
    _ === "xor" || _ === "base64" ? g = _ : b && (g = "xor");
    const h = b || "ln-ashlar", o = { codec: g, shift: m, key: h };
    if (this._originalTextNodes)
      for (let i = 0; i < this._originalTextNodes.length; i++) {
        const r = this._originalTextNodes[i];
        r.node && r.raw && r.raw.length > 0 && (r.node.nodeValue = Le(r.raw, o));
      }
    if (a && this._originalHref) {
      const i = Le(this._originalHref, o);
      this.dom.setAttribute("href", i);
    }
    x(this.dom, "ln-obfuscator:deobfuscated", {
      target: this.dom,
      codec: g,
      shift: m,
      key: g === "xor" ? h : null
    });
  }, p.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let a = 0; a < this._originalTextNodes.length; a++) {
          const u = this._originalTextNodes[a];
          u.node && u.raw && (u.node.nodeValue = u.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const f = U(t, e, p, "ln-obfuscator", {
    attributes: d
  });
  f.obfuscate = oo, f.deobfuscate = Le, f.utf8ToBase64 = $i, f.base64ToUtf8 = Gi, f.xorObfuscate = Xi, f.xorDeobfuscate = Ji;
})();
(function() {
  const t = "a[href], area[href]", e = "lnExternalLinks";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ln-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ln-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function d(u) {
    return u.isContentEditable ? !1 : (u.protocol === "http:" || u.protocol === "https:") && u.hostname !== window.location.hostname;
  }
  function p(u) {
    return ((u.closest("[data-ln-external-links-label]") || document.documentElement).getAttribute("data-ln-external-links-label") || "").trim() || n["data-ln-external-links-label"].fallback;
  }
  function f(u) {
    return this.dom = u, this._added = null, this.sync(), this;
  }
  f.prototype.sync = function() {
    const u = d(this.dom);
    u && !this._added ? this._decorate() : !u && this._added && this._restore();
  }, f.prototype._decorate = function() {
    const u = this.dom;
    if (u.getAttribute("data-ln-external-link") === "processed") return;
    const l = ["noopener", "noreferrer"].filter((m) => !u.relList.contains(m)), s = document.createElement("span");
    s.setAttribute("data-ln-external-links-hint", ""), s.textContent = p(u), this._added = { target: u.getAttribute("target"), rel: l, hint: s }, u.target = "_blank", u.relList.add(...l), u.appendChild(s), u.setAttribute("data-ln-external-link", "processed"), x(u, "ln-external-links:processed", {
      link: u,
      href: u.href
    });
  }, f.prototype._restore = function() {
    const u = this.dom, l = this._added;
    l && (this._added = null, l.hint.remove(), l.target === null ? u.removeAttribute("target") : u.setAttribute("target", l.target), u.relList.remove(...l.rel), u.relList.length || u.removeAttribute("rel"), u.removeAttribute("data-ln-external-link"));
  }, f.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const a = U(t, e, f, "ln-external-links", {
    attributes: n,
    onAttributeChange: function(u) {
      u[e].sync();
    }
  });
  a.process = function(u) {
    const l = u || document.body;
    a(l);
    for (const s of l.querySelectorAll(t)) s[e].sync();
  }, Ut(), document.addEventListener("ln-core:locale-change", function() {
    for (const u of document.querySelectorAll("[data-ln-external-links-hint]"))
      u.textContent = p(u.parentElement);
  }), ht(function() {
    document.body.addEventListener("click", function(u) {
      const l = u.target.closest("a, area");
      l && l.getAttribute("data-ln-external-link") === "processed" && x(l, "ln-external-links:clicked", {
        link: l,
        href: l.href,
        text: l.textContent || l.title || ""
      });
    });
  }, "ln-external-links");
})();
(function() {
  const t = "data-ln-link", e = "lnLink";
  if (window[e] !== void 0) return;
  let n = null;
  function d() {
    n = document.createElement("div"), n.className = "ln-link-status", document.body.appendChild(n);
  }
  function p(r) {
    n && (n.textContent = r, n.classList.add("ln-link-status--visible"));
  }
  function f() {
    n && n.classList.remove("ln-link-status--visible");
  }
  function a(r, c) {
    if (c.target.closest("a, button, input, select, textarea")) return;
    const y = r.querySelector("a");
    if (!y) return;
    const T = y.getAttribute("href");
    if (!T) return;
    if (c.ctrlKey || c.metaKey || c.button === 1) {
      window.open(T, "_blank", "noopener,noreferrer");
      return;
    }
    K(r, "ln-link:navigate", { target: r, href: T, link: y }).defaultPrevented || y.click();
  }
  function u(r) {
    const c = r.querySelector("a");
    if (!c) return;
    const y = c.getAttribute("href");
    y && p(y);
  }
  function l() {
    f();
  }
  function s(r) {
    r[e + "Row"] || !r.querySelector("a") || (r[e + "Row"] = !0, r._lnLinkClick = function(y) {
      a(r, y);
    }, r._lnLinkEnter = function() {
      u(r);
    }, r.addEventListener("click", r._lnLinkClick), r.addEventListener("mouseenter", r._lnLinkEnter), r.addEventListener("mouseleave", l));
  }
  function m(r) {
    r[e + "Row"] && (r._lnLinkClick && r.removeEventListener("click", r._lnLinkClick), r._lnLinkEnter && r.removeEventListener("mouseenter", r._lnLinkEnter), r.removeEventListener("mouseleave", l), delete r._lnLinkClick, delete r._lnLinkEnter, delete r[e + "Row"]);
  }
  function _(r) {
    if (!r[e + "Init"]) return;
    const c = r.tagName;
    if (c === "TABLE" || c === "TBODY") {
      const y = c === "TABLE" && r.querySelector("tbody") || r;
      for (const T of y.querySelectorAll("tr"))
        m(T);
    } else
      m(r);
    delete r[e + "Init"];
  }
  function b(r) {
    if (r[e + "Init"]) return;
    r[e + "Init"] = !0;
    const c = r.tagName;
    if (c === "TABLE" || c === "TBODY") {
      const y = c === "TABLE" && r.querySelector("tbody") || r;
      for (const T of y.querySelectorAll("tr"))
        s(T);
    } else
      s(r);
  }
  function g(r) {
    r.hasAttribute && r.hasAttribute(t) && b(r);
    const c = r.querySelectorAll ? r.querySelectorAll("[" + t + "]") : [];
    for (const y of c)
      b(y);
  }
  function h() {
    ht(function() {
      dn({
        query: "[" + t + "]",
        onInit: function(r) {
          g(r);
        },
        onSubtreeChange: function(r, c) {
          for (let y = 0; y < c.addedNodes.length; y++) {
            const T = c.addedNodes[y];
            if (T.nodeType === 1) {
              if (T.tagName === "TR")
                s(T);
              else if (T.querySelectorAll) {
                const C = T.querySelectorAll("tr");
                for (let E = 0; E < C.length; E++)
                  s(C[E]);
              }
            }
          }
        }
      }), te([t], function(r) {
        r.hasAttribute && r.hasAttribute(t) ? g(r) : _(r);
      });
    }, "ln-link");
  }
  function o(r) {
    g(r);
  }
  window[e] = { init: o, destroy: _ };
  function i() {
    d(), h(), o(document.body);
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
  function d(p) {
    if (p[e]) return p[e];
    if (!(!p || p.tagName !== "A" && p.tagName !== "BUTTON"))
      return p[e] = this, this.dom = p, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  d.prototype._handleClick = function(p) {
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
      const h = f.replace(/^#/, "");
      a = document.getElementById(h);
    }
    if (!a) return;
    p.preventDefault();
    const u = this.dom.getAttribute("data-ln-scroll-set");
    if (u) {
      const g = u.indexOf(":");
      if (g !== -1) {
        const h = u.slice(0, g).trim(), o = u.slice(g + 1).trim();
        try {
          const i = document.querySelector(h);
          i && (i.value = o, i.dispatchEvent(new Event("input", { bubbles: !0 })), i.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (K(this.dom, "ln-scroll:before-scroll", {
      target: a,
      link: this.dom,
      href: f
    }).defaultPrevented) return;
    const s = this.dom.getAttribute("data-ln-scroll-behavior") || "smooth", m = this.dom.getAttribute("data-ln-scroll-block") || "start";
    if (a.scrollIntoView({ behavior: s, block: m }), wt(this.dom, "data-ln-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", f);
      } catch {
      }
    const b = this.dom.getAttribute("data-ln-scroll-focus");
    if (b !== "false" && b !== "0") {
      const g = parseInt(this.dom.getAttribute("data-ln-scroll-delay"), 10), h = isNaN(g) ? 450 : g;
      window.setTimeout(function() {
        let o = null;
        if (b && b !== "true" && b !== "1")
          try {
            o = document.querySelector(b);
          } catch {
          }
        o || (o = a.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !o && a.getAttribute("tabindex") !== null && (o = a), o && typeof o.focus == "function" && o.focus({ preventScroll: !0 });
      }, h);
    }
    x(this.dom, "ln-scroll:scrolled", {
      target: a,
      link: this.dom,
      href: f
    });
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, U(t, e, d, "ln-scroll", {
    attributes: n
  });
})();
function so(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function ao(t) {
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
  const d = {
    "data-ln-scrollspy": { effect: u, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, p = "0px 0px -60% 0px";
  function f(l) {
    this.dom = l, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = l.getAttribute(t) || "";
    const s = l.querySelectorAll('a[href^="#"]');
    for (let _ = 0; _ < s.length; _++) {
      const b = ao(s[_].getAttribute("href")), g = b ? document.getElementById(b) : null;
      g && (this._links.has(b) || (this._links.set(b, []), this._sections.push(g), this._geometry.set(b, { inZone: !1, fullyVisible: !1 })), this._links.get(b).push(s[_]));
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
    const l = this, s = so(this._sections.map(function(m) {
      const _ = l._geometry.get(m.id);
      return { id: m.id, inZone: _.inZone, fullyVisible: _.fullyVisible };
    }));
    s !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, s);
  }, f.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), a(this, this._committed, !1), delete this.dom[e]);
  };
  function a(l, s, m) {
    const _ = s ? l._links.get(s) : null;
    if (_)
      for (let b = 0; b < _.length; b++)
        m ? _[b].setAttribute("aria-current", n) : _[b].removeAttribute("aria-current");
  }
  function u(l) {
    const s = l[e];
    if (!s) return;
    const m = s._committed, _ = l.getAttribute(t) || "";
    if (_ === m) return;
    if (K(l, "ln-scrollspy:before-change", { from: m, to: _ }).defaultPrevented) {
      l.setAttribute(t, m);
      return;
    }
    a(s, m, !1), a(s, _, !0), s._committed = _;
    const g = _ ? s._links.get(_) : null;
    x(l, "ln-scrollspy:change", { from: m, to: _, link: g ? g[0] : null });
  }
  U(t, e, f, "ln-scrollspy", {
    attributes: d
  });
})();
function lo(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function co(t, e, n, d) {
  const f = t != null && String(t).trim() !== "" ? String(t).trim() : fn(String(e || ""), n, d);
  if (!/^-?\d+(\.\d+)?$/.test(f)) return null;
  const a = f.indexOf(".");
  return {
    value: parseFloat(f),
    decimals: a === -1 ? 0 : f.length - a - 1
  };
}
function uo(t, e, n) {
  const d = Math.pow(10, n);
  return Math.round(t * lo(e) * d) / d;
}
(function() {
  const t = "data-ln-count", e = "lnCount";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-count": { effect: h, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ln-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, d = Q(n), p = /* @__PURE__ */ new Set();
  let f = null;
  function a(o) {
    for (let i = 0; i < o.length; i++) {
      const r = o[i];
      if (!r.isIntersecting) continue;
      const c = r.target[e];
      l(c, r.target), c && c._run();
    }
  }
  function u(o) {
    f || (f = new IntersectionObserver(a, { threshold: 0.4 })), p.add(o), f.observe(o.dom);
  }
  function l(o, i) {
    o && p.delete(o), f && f.unobserve(i), f && p.size === 0 && (f.disconnect(), f = null);
  }
  function s(o) {
    return o.getAttribute(t) === "done" ? "done" : "idle";
  }
  const m = /* @__PURE__ */ new Set();
  let _ = !1;
  function b() {
    Ut(), !_ && (_ = !0, document.addEventListener("ln-core:locale-change", function() {
      m.forEach(function(o) {
        o._onLocaleChange();
      });
    }));
  }
  function g(o) {
    return this.dom = o, G(this, o, d), this.isRunning = !1, this._frame = 0, this._authored = o.textContent, this._parsed = this._target(), this._committed = s(o), m.add(this), b(), this._committed === "idle" && this._arm(), this;
  }
  g.prototype._target = function() {
    const o = this.dom.getAttribute("value") || this.dom.getAttribute("data-ln-value"), i = Yt(J(this.dom));
    return co(o, this._authored, i.groupSep, i.decimalSep);
  }, g.prototype._onLocaleChange = function() {
    const o = this._target() || this._parsed;
    if (!o) return;
    this._parsed = o;
    const i = et(o.value, J(this.dom), { maxDecimals: o.decimals });
    this._authored = i, this.isRunning || (this.dom.textContent = i);
  }, g.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const o = this._target();
      o && (this._parsed = o);
    }
    u(this);
  }, g.prototype._run = function() {
    const o = this.dom, i = this._target() || this._parsed;
    if (!i) {
      o.setAttribute(t, "done");
      return;
    }
    if (this._parsed = i, K(o, "ln-count:before-start", { value: i.value }).defaultPrevented || Jt() || !(this.duration > 0)) {
      o.setAttribute(t, "done");
      return;
    }
    const c = this, y = this.duration, T = performance.now();
    this.isRunning = !0, x(o, "ln-count:start", { value: i.value });
    function C(E) {
      if (!document.body.contains(o)) {
        c.isRunning = !1, c._frame = 0;
        return;
      }
      const v = (E - T) / y;
      if (v >= 1) {
        c._frame = 0, o.setAttribute(t, "done");
        return;
      }
      o.textContent = et(uo(i.value, v, i.decimals), J(o), { maxDecimals: i.decimals }), c._frame = requestAnimationFrame(C);
    }
    this._frame = requestAnimationFrame(C);
  }, g.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, g.prototype.destroy = function() {
    this.dom[e] && (m.delete(this), this._stop(), l(this, this.dom), delete this.dom[e]);
  };
  function h(o) {
    const i = o[e];
    if (!i) return;
    const r = s(o);
    if (r === i._committed) return;
    if (i._committed = r, r === "idle") {
      i._arm();
      return;
    }
    l(i, o), i._stop(), o.textContent = i._authored;
    const c = i._target();
    x(o, "ln-count:done", { value: c ? c.value : null });
  }
  U(t, e, g, "ln-count", {
    attributes: n
  });
})();
function fo(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function ho(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ln-reveal", e = "lnReveal";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-reveal": { effect: h, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, d = 700, p = "cubic-bezier(0.2, 0.7, 0.2, 1)", f = 90, a = 450, u = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], l = /* @__PURE__ */ new Set();
  let s = null;
  function m(o) {
    let i = 0;
    for (let r = 0; r < o.length; r++) {
      const c = o[r], y = c.target[e];
      if (y) {
        if (y._committed === "auto") {
          const T = c.boundingClientRect, C = fo(T.top, T.bottom, window.innerHeight);
          C === "shown" && b(y), y._quiet = C === "shown", c.target.setAttribute(t, C);
          continue;
        }
        c.isIntersecting && (y._delay = ho(i++, f, a), c.target.setAttribute(t, "shown"));
      }
    }
  }
  function _(o) {
    s || (s = new IntersectionObserver(m, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), l.add(o), s.observe(o.dom);
  }
  function b(o) {
    l.delete(o) && (s && s.unobserve(o.dom), s && l.size === 0 && (s.disconnect(), s = null));
  }
  function g(o) {
    this.dom = o, this._animation = null, this._delay = 0, this._quiet = !1;
    const i = o.getAttribute(t);
    return this._committed = i === "idle" || i === "shown" ? i : "auto", Jt() && this._committed !== "shown" ? (this._committed = "shown", o.setAttribute(t, "shown"), this) : (this._committed !== "shown" && _(this), this);
  }
  g.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || Jt()) return;
    const o = this;
    this._animation = this.dom.animate(u, {
      duration: d,
      delay: this._delay,
      easing: p,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      o._animation = null;
    };
  }, g.prototype.destroy = function() {
    this.dom[e] && (b(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function h(o) {
    const i = o[e];
    if (!i) return;
    const r = o.getAttribute(t) === "idle" ? "idle" : "shown";
    if (r === i._committed) return;
    if (r === "idle") {
      i._animation && i._animation.cancel(), i._animation = null, i._committed = "idle", _(i);
      return;
    }
    if (i._quiet) {
      i._quiet = !1, i._committed = "shown";
      return;
    }
    if (K(o, "ln-reveal:before-show", { target: o }).defaultPrevented) {
      o.setAttribute(t, "idle");
      return;
    }
    b(i), i._committed = "shown", i._play(), i._delay = 0, x(o, "ln-reveal:show", { target: o });
  }
  U(t, e, g, "ln-reveal", {
    attributes: n
  });
})();
function po(t, e, n) {
  const d = t.index;
  if (t.phase === "hold")
    return { state: { index: d, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const f = t.chars - 1;
    return f <= 0 ? { state: { index: (d + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: d, chars: f, phase: "erase" }, wait: n.erase };
  }
  const p = t.chars + 1;
  return p >= e[d] ? { state: { index: d, chars: e[d], phase: "hold" }, wait: n.hold } : { state: { index: d, chars: p, phase: "type" }, wait: n.type };
}
function mo(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ln-typewriter", e = "lnTypewriter";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-typewriter": { effect: u, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ln-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ln-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, d = Q(n), p = 350, f = 300;
  function a(l) {
    this.dom = l, G(this, l, d), this._items = [];
    for (let m = 0; m < l.children.length; m++)
      l.children[m].tagName === "LI" && this._items.push(l.children[m]);
    if (this._texts = this._items.map(function(m) {
      return m.textContent;
    }), this._lengths = this._texts.map(function(m) {
      return Array.from(m).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || Jt(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const s = this;
    return this._onHold = function() {
      s._held = !0;
    }, this._onRelease = function(m) {
      m.type === "focusout" && l.contains(m.relatedTarget) || (s._held = !1);
    }, l.addEventListener("pointerenter", this._onHold), l.addEventListener("pointerleave", this._onRelease), l.addEventListener("focusin", this._onHold), l.addEventListener("focusout", this._onRelease), this._committed = l.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (l.getAttribute(t) !== "running" && l.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  a.prototype._timing = function() {
    const l = this.speed;
    return { type: l, erase: Math.round(l / 2), hold: this.hold, gap: p };
  }, a.prototype._render = function() {
    const l = this._state;
    for (let s = 0; s < this._items.length; s++) {
      const m = this._items[s];
      s === l.index ? (m.removeAttribute("hidden"), m.textContent = mo(this._texts[s], l.chars)) : (m.setAttribute("hidden", ""), m.textContent = this._texts[s]);
    }
  }, a.prototype._schedule = function(l) {
    const s = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      s._tick();
    }, l);
  }, a.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(f);
      return;
    }
    const l = po(this._state, this._lengths, this._timing());
    this._state = l.state, this._render(), this._schedule(l.wait);
  }, a.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const l = this._state.index;
    this._state = { index: l, chars: this._lengths[l], phase: "hold" }, this._render();
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let l = 0; l < this._items.length; l++)
          this._items[l].removeAttribute("hidden"), this._items[l].textContent = this._texts[l];
      }
      delete this.dom[e];
    }
  };
  function u(l) {
    const s = l[e];
    if (!s || s._inert) return;
    const m = s._committed, _ = l.getAttribute(t) === "paused" ? "paused" : "running";
    if (_ === m) return;
    const b = _ === "paused";
    if ((b ? K(l, "ln-typewriter:before-pause", { index: s._state.index }) : K(l, "ln-typewriter:before-resume", { index: s._state.index })).defaultPrevented) {
      l.setAttribute(t, m);
      return;
    }
    s._committed = _, s._complete(), b ? x(l, "ln-typewriter:pause", { index: s._state.index }) : (s._schedule(s.hold), x(l, "ln-typewriter:resume", { index: s._state.index }));
  }
  U(t, e, a, "ln-typewriter", {
    attributes: n
  });
})();
function go(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ln-marquee", e = "lnMarquee", n = "data-ln-marquee-clone";
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-marquee": { effect: f, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function p(a) {
    this.dom = a, this._originals = [];
    for (let l = 0; l < a.children.length; l++)
      a.children[l].tagName === "LI" && this._originals.push(a.children[l]);
    if (this._clones = [], this._inert = !this._originals.length || !a.parentElement || Jt(), this._inert) return this;
    this._committed = a.getAttribute(t) === "paused" ? "paused" : "running";
    const u = this;
    return this._resize = new ResizeObserver(function() {
      u._fill();
    }), this._resize.observe(a.parentElement), this;
  }
  p.prototype._fill = function() {
    const a = 1 + this._clones.length / this._originals.length, u = this.dom.scrollWidth / a, l = go(u, this.dom.parentElement.clientWidth);
    for (let s = a; s < l; s++)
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
    const u = a[e];
    if (!u || u._inert) return;
    const l = u._committed, s = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (s === l) return;
    const m = s === "paused";
    if ((m ? K(a, "ln-marquee:before-pause", { target: a }) : K(a, "ln-marquee:before-resume", { target: a })).defaultPrevented) {
      a.setAttribute(t, l);
      return;
    }
    u._committed = s, m ? x(a, "ln-marquee:pause", { target: a }) : x(a, "ln-marquee:resume", { target: a });
  }
  U(t, e, p, "ln-marquee", {
    attributes: d
  });
})();
const Vt = ["Ctrl", "Alt", "Shift", "Meta"], _o = {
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
function Zi(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = _o[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function tr(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), d = /* @__PURE__ */ new Set();
  let p = "";
  for (let a = 0; a < n.length; a++) {
    const u = Zi(n[a]);
    if (!u) return "";
    if (Vt.indexOf(u) !== -1) {
      d.add(u);
      continue;
    }
    if (p) return "";
    p = u;
  }
  if (!p) return "";
  const f = [];
  for (let a = 0; a < Vt.length; a++)
    d.has(Vt[a]) && f.push(Vt[a]);
  return f.push(p), f.join("+");
}
function bo(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), d = [];
  for (let p = 0; p < n.length; p++) {
    const f = tr(n[p]);
    f && d.indexOf(f) === -1 && d.push(f);
  }
  return d;
}
function yo(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const d = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(d) ? "" : tr(d ? d + "+" + n : n);
}
function vo(t) {
  if (!t) return "";
  const e = Zi(t.key);
  if (!e || Vt.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function wo(t) {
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
function Ao(t, e, n, d) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const p = String(e.tagName || "").toLowerCase();
  return p === "button" ? d === "Enter" || d === "Space" : p === "a" && e.hasAttribute && e.hasAttribute("href") && d === "Enter";
}
(function() {
  const t = "data-ln-key", e = "lnKey", n = "data-ln-key-target", d = "data-ln-key-allow-input", p = "data-ln-key-modifier", f = "data-ln-key-for", a = "lnKeyFor";
  if (window[e] !== void 0) return;
  function u(c) {
    const y = c[e];
    if (y) {
      if (!c.hasAttribute(t)) {
        y.destroy();
        return;
      }
      y.sync();
    }
  }
  function l(c) {
    const y = c[a];
    y && !c.hasAttribute(f) && y.destroy();
  }
  const s = {
    "data-ln-key": { type: "string", effect: u, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ln-key-target": { type: "string", effect: u, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ln-key-allow-input": { type: "boolean", effect: u, description: "Permits shortcut execution even when focused inside an editable input" }
  }, m = {
    "data-ln-key-for": { type: "string", effect: l, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ln-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ln-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, _ = /* @__PURE__ */ new Set();
  let b = null;
  function g() {
    b || (b = function(c) {
      if (c.defaultPrevented || c.isComposing || c.repeat) return;
      const y = vo(c);
      if (!y) return;
      const T = _r(c.target), C = document.querySelectorAll("[" + t + "], [" + f + "]");
      let E = null, v = !1, A = !1;
      for (let k = 0; k < C.length; k++) {
        const I = C[k], q = I[e] || I[a];
        if (!q || !q.matches(y) || T && !q.allowsInput()) continue;
        const R = q.resolveTarget(), N = wo(R);
        if (!(!N || !br(R, N))) {
          if (Ao(c, R, N, y)) {
            A = !0;
            continue;
          }
          E ? v = !0 : E = { host: I, target: R, action: N };
        }
      }
      if (A || !E) return;
      v && console.warn('[ln-key] Duplicate active shortcut "' + y + '"; first DOM match wins.');
      const w = {
        source: E.host,
        target: E.target,
        action: E.action,
        key: y,
        event: c
      };
      K(E.host, "ln-key:before-trigger", w).defaultPrevented || (c.preventDefault(), E.target[E.action](), x(E.host, "ln-key:trigger", w));
    }, document.addEventListener("keydown", b));
  }
  function h() {
    _.size > 0 || !b || (document.removeEventListener("keydown", b), b = null);
  }
  function o(c) {
    return this.dom = c, this.shortcuts = [], _.add(this), this.sync(), g(), this;
  }
  o.prototype.sync = function() {
    this.shortcuts = bo(this.dom.getAttribute(t));
  }, o.prototype.matches = function(c) {
    return this.shortcuts.indexOf(c) !== -1;
  }, o.prototype.allowsInput = function() {
    return this.dom.hasAttribute(d);
  }, o.prototype.resolveTarget = function() {
    const c = this.dom.getAttribute(n);
    return c ? r(c, n) : this.dom;
  }, o.prototype.destroy = function() {
    this.dom[e] && (_.delete(this), delete this.dom[e], h());
  };
  function i(c) {
    return this.dom = c, _.add(this), g(), this;
  }
  i.prototype._modifierContext = function() {
    return this.dom.closest("[" + p + "], [data-ln-key-map]");
  }, i.prototype.shortcut = function() {
    const c = this._modifierContext(), y = c && (c.getAttribute(p) || c.getAttribute("data-ln-key-map")) || "";
    return yo(y, this.dom.textContent);
  }, i.prototype.matches = function(c) {
    return this.shortcut() === c;
  }, i.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(d)) return !0;
    const c = this._modifierContext();
    return !!(c && c.hasAttribute(d));
  }, i.prototype.resolveTarget = function() {
    return r(this.dom.getAttribute(f), f);
  }, i.prototype.destroy = function() {
    this.dom[a] && (_.delete(this), delete this.dom[a], h());
  };
  function r(c, y) {
    if (!c) return null;
    try {
      const T = document.querySelector(c) || document.getElementById(c);
      return T || console.warn("[ln-key] Target not found for " + y + ' selector or ID "' + c + '".'), T;
    } catch {
      const C = document.getElementById(c);
      return C || (console.warn("[ln-key] Invalid " + y + ' selector "' + c + '".'), null);
    }
  }
  U(t, e, o, "ln-key", {
    attributes: s
  }), U(f, a, i, "ln-key-for", {
    attributes: m
  });
})();
function Eo(t, e, n = 100) {
  if (e != null && e !== "") {
    const d = parseFloat(String(e));
    if (!isNaN(d) && d > 0) return d;
  }
  if (t != null && t !== "") {
    const d = parseFloat(String(t));
    if (!isNaN(d) && d > 0) return d;
  }
  return n;
}
(function() {
  const t = "[data-ln-progress]", e = "lnProgress";
  if (window[e] !== void 0) return;
  function n(a) {
    const u = a[e];
    u && f.call(u);
  }
  const d = {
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
    const a = this.dom.getAttribute("data-ln-progress"), u = this.dom.parentElement, l = u ? u.getAttribute("data-ln-progress-max") : null, s = this.dom.getAttribute("data-ln-progress-max"), m = Eo(s, l, 100), _ = Li(a, m);
    this.dom.style.width = _.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(_.min)), this.dom.setAttribute("aria-valuemax", String(_.max)), this.dom.setAttribute("aria-valuenow", String(_.clampedValue)), x(this.dom, "ln-progress:change", {
      target: this.dom,
      value: _.value,
      max: _.max,
      percentage: _.percentage
    });
  }
  U(
    t,
    e,
    p,
    "ln-progress",
    {
      attributes: d
    }
  ), te(["data-ln-progress-max"], function(a) {
    const u = a.querySelectorAll ? a.querySelectorAll(t) : [];
    for (let l = 0; l < u.length; l++) {
      const s = u[l][e];
      s && f.call(s);
    }
  });
})();
function So(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function To(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const d = Object.keys(e);
  if (d.length === 0) return !0;
  for (let p = 0; p < d.length; p++) {
    const f = e[d[p]];
    let a = "";
    if (f.col !== null && f.col !== void 0 ? a = t[f.col] || "" : f.attr && n && typeof n.getAttribute == "function" && (a = n.getAttribute(f.attr) || ""), !hn(a, f.values))
      return !1;
  }
  return !0;
}
function Pn(t, e, n, d) {
  if (d != null && !isNaN(d))
    return parseInt(d, 10);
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
        const u = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (u && typeof u.querySelector == "function") {
          const l = u.querySelector('[data-ln-popover-for="' + a.id + '"]');
          if (l && typeof l.closest == "function") {
            const s = l.closest("th");
            if (s && typeof s.cellIndex == "number")
              return s.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const p = t.querySelectorAll("thead th, tr:first-child th"), f = String(n).trim().toLowerCase();
    for (let a = 0; a < p.length; a++) {
      const u = p[a], l = u.getAttribute("data-ln-table-filter-col") || u.getAttribute("data-ln-filter-col") || u.getAttribute("data-ln-filter-key") || u.getAttribute("data-ln-table-col") || u.getAttribute("data-ln-col") || u.getAttribute("data-ln-field");
      if (l && l.trim().toLowerCase() === f)
        return typeof u.cellIndex == "number" ? u.cellIndex : a;
    }
    if (e) {
      const a = e.closest ? e.closest("[data-ln-popover], [id]") : null, u = a && a.id || e.id || null;
      if (u)
        for (let l = 0; l < p.length; l++) {
          const s = p[l];
          if (typeof s.querySelector == "function" && s.querySelector('[data-ln-popover-for="' + u + '"]'))
            return typeof s.cellIndex == "number" ? s.cellIndex : l;
        }
    }
    for (let a = 0; a < p.length; a++) {
      const u = p[a], s = Array.from(u.childNodes || []).filter((_) => _.nodeType === 3), m = (s.length > 0 ? s.map((_) => _.textContent.trim()).join(" ") : u.textContent || "").trim().toLowerCase();
      if (m && m === f)
        return typeof u.cellIndex == "number" ? u.cellIndex : a;
    }
  }
  return null;
}
function Co(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let d = 0; d < t.length; d++) {
    const p = t[d];
    !e && p.key && (e = p.key), p.checked && !p.isReset && p.value && n.push(p.value);
  }
  return { key: e, values: n };
}
function ko(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Fn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ln-filter", e = "lnFilter", n = "data-ln-filter-key", d = "data-ln-filter-value", p = "data-ln-filter-hide", f = "data-ln-filter-reset", a = "data-ln-filter-col", u = "data-ln-hash", l = "data-ln-query", s = "data-ln-filter-values", m = "data-ln-filter-target", _ = /* @__PURE__ */ new WeakMap();
  if (window[e] !== void 0) return;
  const b = {
    "data-ln-filter": { prop: "targetId", type: "string", read: W, fallback: null, effect: C, description: "Target table or list element ID to filter" },
    "data-ln-hash": { type: "string", effect: C, description: "URL hash routing key for filter state persistence" },
    "data-ln-query": { type: "string", effect: C, description: "URL query parameter name for filter state synchronization" },
    "data-ln-filter-values": { type: "string", effect: C, description: "Encoded active filter values" },
    "data-ln-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ln-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ln-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ln-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ln-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-filter-target": { type: "marker", description: "Marker on target container or table observed by ln-filter" }
  }, g = Q(b);
  function h(E) {
    if (!E.hasAttribute(l)) return null;
    const v = E.getAttribute(l);
    if (v && v.trim() !== "") return v.trim();
    const A = E.getAttribute(a);
    if (A && isNaN(parseInt(A, 10))) return A.trim();
    const w = E.querySelector("[" + n + "]");
    if (w) {
      const S = w.getAttribute(n);
      if (S && S.trim() !== "") return S.trim();
    }
    return St(E, "filter");
  }
  function o(E) {
    return E.hasAttribute(f) || !E.getAttribute(d);
  }
  function i(E) {
    const v = E.dom.querySelectorAll("[" + n + "]"), A = [];
    for (let S = 0; S < v.length; S++) {
      const k = v[S];
      A.push({
        key: k.getAttribute(n),
        value: k.getAttribute(d) || "",
        checked: k.checked,
        isReset: o(k)
      });
    }
    const w = Co(A);
    return { key: w.key, values: w.values, targetId: E.targetId };
  }
  function r(E, v, A) {
    const w = E.querySelectorAll("[" + n + "]"), S = Array.isArray(A) && A.length > 0;
    for (let k = 0; k < w.length; k++) {
      const I = w[k];
      o(I) ? I.checked = !S : S && I.getAttribute(n) === v && A.indexOf(I.getAttribute(d)) !== -1 ? I.checked = !0 : I.checked = !1;
    }
  }
  function c(E) {
    this.dom = E, G(this, E, g);
    const v = E.getAttribute(a);
    this.colIndex = v !== null ? parseInt(v, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = bt(E, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = h(E), this.queryEnabled = !!this.queryParam;
    const A = this, w = kt(function() {
      A._destroyed || A._render();
    });
    this._queueRender = w;
    const S = kt(function() {
      !A._destroyed && !A._delegated && A._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = S;
    function k() {
      if (!A.targetId) return;
      const q = document.getElementById(A.targetId);
      q && !q.hasAttribute(m) && q.setAttribute(m, A.targetId);
    }
    this._ensureTargetMarked = k, k(), lt(function() {
      A._destroyed || k();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (A._destroyed || !A.hashEnabled) return;
      const q = st(A.nsKey), R = Be(q);
      R && R.key && R.values.length > 0 ? r(A.dom, R.key, R.values) : r(A.dom, null, []), A._render();
    }, this._onPopState = function() {
      if (A._destroyed || !A.queryEnabled) return;
      const q = Lt(A.queryParam), R = ze(q), N = A.dom.querySelector("[" + n + "]"), M = N ? N.getAttribute(n) : A.queryParam;
      r(A.dom, M, R), A._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let I = !1;
    if (this.hashEnabled) {
      const q = st(this.nsKey), R = Be(q);
      R && R.key && R.values.length > 0 && (r(E, R.key, R.values), lt(function() {
        A._destroyed || A._render();
      }), I = !0);
    } else if (this.queryEnabled) {
      const q = Lt(this.queryParam), R = ze(q);
      if (R.length > 0) {
        const N = E.querySelector("[" + n + "]"), M = N ? N.getAttribute(n) : A.queryParam;
        r(E, M, R), lt(function() {
          A._destroyed || A._render();
        }), I = !0;
      }
    }
    if (!I) {
      const q = Fn(E.getAttribute(s));
      if (q.length > 0) {
        const R = E.querySelector("[" + n + "]"), N = R ? R.getAttribute(n) : null;
        N && (r(E, N, q), lt(function() {
          A._destroyed || A._render();
        }), I = !0);
      }
    }
    if (!I) {
      const q = E.querySelectorAll("[" + n + "]");
      for (let R = 0; R < q.length; R++)
        if (q[R].checked && !o(q[R])) {
          lt(function() {
            A._destroyed || A._render();
          });
          break;
        }
    }
    return this;
  }
  c.prototype._attachHandlers = function() {
    const E = this;
    this._onDomChange = function(v) {
      const A = v.target;
      if (!A || !A.hasAttribute || !A.hasAttribute(n)) return;
      const w = Array.from(E.dom.querySelectorAll("[" + n + "]"));
      if (o(A)) {
        for (let S = 0; S < w.length; S++)
          o(w[S]) || (w[S].checked = !1);
        A.checked = !0, E._queueRender();
        return;
      }
      if (A.checked) {
        for (let k = 0; k < w.length; k++)
          o(w[k]) && (w[k].checked = !1);
        let S = !1;
        for (let k = 0; k < w.length; k++)
          if (o(w[k])) {
            S = !0;
            break;
          }
        if (S) {
          let k = !0;
          for (let I = 0; I < w.length; I++)
            if (!o(w[I]) && !w[I].checked) {
              k = !1;
              break;
            }
          if (k)
            for (let I = 0; I < w.length; I++)
              o(w[I]) ? w[I].checked = !0 : w[I].checked = !1;
        }
      } else {
        let S = !1;
        for (let k = 0; k < w.length; k++)
          if (!o(w[k]) && w[k].checked) {
            S = !0;
            break;
          }
        if (!S)
          for (let k = 0; k < w.length; k++)
            o(w[k]) && (w[k].checked = !0);
      }
      E._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, c.prototype._render = function() {
    const E = this, v = i(this), A = this._lastSnapshot;
    if (!(!A || A.key !== v.key || So(A.values, v.values))) return;
    v.key === null || v.values.length;
    const S = document.getElementById(E.targetId), k = {
      key: v.key,
      values: v.values.slice(),
      targetId: E.targetId
    };
    x(E.dom, "ln-filter:change", k);
    let I = !1;
    S && S !== E.dom && K(S, "ln-filter:change", k).defaultPrevented && (I = !0);
    const q = A && A.values.length > 0, R = v.values.length === 0;
    if (q && R) {
      const M = { targetId: E.targetId };
      x(E.dom, "ln-filter:reset", M), S && S !== E.dom && x(S, "ln-filter:reset", M);
    }
    this._lastSnapshot = { key: v.key, values: v.values.slice() };
    const N = ko(v.values);
    if (N ? this.dom.setAttribute(s, N) : this.dom.removeAttribute(s), this.hashEnabled) {
      const M = Si(v.key, v.values);
      ut(this.nsKey, M);
    } else if (this.queryEnabled) {
      const M = Ci(v.values), F = this.queryParam || v.key;
      F && be(F, M);
    }
    this._delegated = I, !I && E._applyDomFilter(S);
  }, c.prototype._applyDomFilter = function(E) {
    const v = E || document.getElementById(this.targetId);
    if (!v) return;
    const A = i(this), w = A.key === null || A.values.length === 0, S = v.tagName === "TABLE" ? v : v.querySelector ? v.querySelector("table") : null;
    if (S)
      this._filterTableRows(A, S);
    else {
      const k = v.children;
      for (let I = 0; I < k.length; I++) {
        const q = k[I], R = w ? null : q.getAttribute("data-" + A.key), N = !w && R !== null && !hn(R, A.values), M = q.hasAttribute(p);
        N && !M ? q.setAttribute(p, "true") : !N && M && q.removeAttribute(p);
      }
    }
  };
  function y(E) {
    if (!E) return "";
    const v = E.querySelector ? E.querySelector("[data-ln-value]") : null;
    return _t(v || E);
  }
  function T(E) {
    return !!(!E || typeof E != "object" || E.tagName === "TEMPLATE" || typeof E.hasAttribute == "function" && (E.hasAttribute("data-ln-sort-exclude") || E.hasAttribute("data-ln-table-empty") || E.hasAttribute("hidden")) || E.classList && E.classList.contains("hidden") || E.style && E.style.display === "none");
  }
  c.prototype._filterTableRows = function(E, v) {
    if (!v) {
      const q = document.getElementById(this.targetId);
      if (!q || (v = q.tagName === "TABLE" ? q : q.querySelector ? q.querySelector("table") : null, !v)) return;
    }
    const A = Pn(v, this.dom, E.key, this.colIndex), w = E.key || this.dom.getAttribute("data-ln-filter-key") || (A !== null ? "col" + A : "attr-filter"), S = E.values;
    _.has(v) || _.set(v, {});
    const k = _.get(v);
    w && S.length > 0 ? k[w] = {
      col: A,
      values: S.slice(),
      attr: "data-" + w
    } : w && delete k[w];
    const I = v.tBodies;
    for (let q = 0; q < I.length; q++) {
      const R = I[q].rows;
      for (let N = 0; N < R.length; N++) {
        const M = R[N];
        if (T(M)) continue;
        const F = {};
        for (let V = 0; V < M.cells.length; V++)
          F[V] = y(M.cells[V]);
        const H = !To(F, k, M), z = M.hasAttribute(p);
        H && !z ? M.setAttribute(p, "true") : !H && z && M.removeAttribute(p);
      }
    }
  }, c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const E = document.getElementById(this.targetId);
    if (E) {
      const v = E.tagName === "TABLE" ? E : E.querySelector ? E.querySelector("table") : null;
      if (v && _.has(v)) {
        const A = _.get(v), w = Pn(v, this.dom, this.dom.getAttribute("data-ln-filter-key"), this.colIndex), S = this.dom.getAttribute("data-ln-filter-key") || (w !== null ? "col" + w : this.colIndex !== null ? "col" + this.colIndex : null);
        S && A[S] && (delete A[S], this._filterTableRows({ key: null, values: [] }, v)), Object.keys(A).length === 0 && _.delete(v);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && E.removeAttribute(m);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function C(E, v) {
    const A = E[e];
    if (!(!A || A._destroyed))
      if (v === u)
        A.hashEnabled && A._onHashChange && window.removeEventListener("hashchange", A._onHashChange), A.nsKey = bt(E, "filter"), A.hashEnabled = !!A.nsKey, A.hashEnabled && window.addEventListener("hashchange", A._onHashChange);
      else if (v === l)
        A.queryEnabled && A._onPopState && window.removeEventListener("popstate", A._onPopState), A.queryParam = h(E), A.queryEnabled = !!A.queryParam, A.queryEnabled && window.addEventListener("popstate", A._onPopState);
      else if (v === s) {
        const w = Fn(E.getAttribute(s)), S = E.querySelector("[" + n + "]"), k = S ? S.getAttribute(n) : null;
        k && (r(E, k, w), A._render());
      } else v === t && (A.targetId = E.getAttribute(t) || null, A._ensureTargetMarked(), A._render());
  }
  U(t, e, c, "ln-filter", {
    attributes: b,
    subtreeQuery: "[" + t + "], [" + m + "]",
    onSubtreeChange: function(E, v) {
      if (v.addedNodes.length === 0 && v.removedNodes.length === 0) return;
      let A = null, w = null;
      if (E.hasAttribute(m) ? (w = E, A = E.getAttribute(m) || E.id) : E.hasAttribute(t) && (A = E.getAttribute(t), w = A ? document.getElementById(A) : null), !A || !w) return;
      const S = document.querySelectorAll("[" + t + '="' + A + '"]');
      for (let k = 0; k < S.length; k++) {
        const I = S[k][e];
        I && !I._destroyed && !I._delegated && i(I).values.length > 0 && I._queueDomFilter();
      }
    },
    persist: {
      attr: s,
      hashActive: function(E) {
        return !!bt(E, "filter") || !!h(E);
      }
    }
  });
})();
(function() {
  const t = "data-ln-search", e = "lnSearch", n = "data-ln-search-for", d = "lnSearchControl", p = "data-ln-search-items", f = "data-ln-search-fields", a = "data-ln-search-exclude", u = "data-ln-search-hide", l = "data-ln-hash", s = "data-ln-query";
  if (window[e] !== void 0) return;
  const m = {
    "data-ln-search": { type: "string", effect: C, description: "Active search query term on target element or container" },
    "data-ln-hash": { type: "string", effect: C, description: "URL hash routing key for search state persistence" },
    "data-ln-query": { type: "string", effect: C, description: "URL query parameter name for search query state synchronization" },
    "data-ln-search-for": { prop: "targetId", type: "string", read: W, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ln-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ln-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ln-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ln-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, _ = Q(m);
  function b(E) {
    const v = bt(E, "search");
    if (v) return v;
    if (E.id) {
      const A = document.querySelector("[" + n + '="' + E.id + '"]');
      if (A) {
        const w = bt(A, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function g(E) {
    const v = St(E, "search");
    if (v) return v;
    if (E.id) {
      const A = document.querySelector("[" + n + '="' + E.id + '"]');
      if (A) {
        const w = St(A, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function h(E) {
    return E.matches("input, textarea") ? E : E.querySelector("input, textarea");
  }
  function o(E, v) {
    const A = E.childNodes;
    for (let w = 0; w < A.length; w++) {
      const S = A[w];
      if (S.nodeType === 3) {
        v.push(S.nodeValue);
        continue;
      }
      S.nodeType === 1 && (S.hasAttribute(a) || o(S, v));
    }
  }
  function i(E) {
    if (E._lnSearchText !== void 0) return E._lnSearchText;
    const v = [];
    o(E, v);
    const A = Ur(v);
    return E._lnSearchText = A, A;
  }
  function r(E, v) {
    if (!E.id) return;
    const A = document.querySelectorAll("[" + n + '="' + E.id + '"]');
    for (const w of A) {
      const S = h(w);
      S && S.value !== v && (S.value = v);
    }
  }
  function c(E) {
    this.dom = E, this.term = E.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const v = this;
    return this.nsKey = b(E), this.hashEnabled = !!this.nsKey, this.queryParam = g(E), this.queryEnabled = !!this.queryParam, this._queueDomFilter = kt(function() {
      !v._destroyed && !v._delegated && v._applyDomFilter();
    }), this._onHashChange = function() {
      if (v._destroyed || !v.hashEnabled) return;
      const A = st(v.nsKey), w = v.dom.getAttribute(t) || "";
      A !== null && A !== w ? v.dom.setAttribute(t, A) : A === null && w !== "" && v.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (v._destroyed || !v.queryEnabled) return;
      const A = Lt(v.queryParam) || "", w = v.dom.getAttribute(t) || "";
      A !== w && v.dom.setAttribute(t, A);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), lt(function() {
      if (!v._destroyed) {
        if (v.hashEnabled) {
          const A = st(v.nsKey);
          if (A !== null && A !== v.term) {
            v.term = A, v.dom.setAttribute(t, A), r(v.dom, A), v._apply();
            return;
          }
        } else if (v.queryEnabled) {
          const A = Lt(v.queryParam);
          if (A !== null && A !== v.term) {
            v.term = A, v.dom.setAttribute(t, A), r(v.dom, A), v._apply();
            return;
          }
        }
        Wt(v.term) && (r(v.dom, v.term), v._apply());
      }
    }), this;
  }
  c.prototype._apply = function() {
    const E = this.dom, v = Wt(this.term), A = je(v);
    this.hashEnabled ? ut(this.nsKey, this.term ? this.term : null) : this.queryEnabled && be(this.queryParam, this.term ? this.term : null);
    const w = Br(E.getAttribute(f)), S = K(E, "ln-search:change", {
      term: v,
      tokens: A,
      targetId: E.id,
      fields: w
    });
    this._delegated = S.defaultPrevented, !S.defaultPrevented && this._applyDomFilter(A);
  }, c.prototype._applyDomFilter = function(E) {
    const v = this.dom, A = E !== void 0 ? E : je(Wt(this.term)), w = v.getAttribute(p), S = w ? v.querySelectorAll(w) : v.children;
    for (let k = 0; k < S.length; k++) {
      const I = S[k];
      if (I.hasAttribute(a)) {
        I.hasAttribute(u) && I.removeAttribute(u);
        continue;
      }
      const q = A.length > 0 && !xi(i(I), A), R = I.hasAttribute(u);
      q && !R ? I.setAttribute(u, "true") : !q && R && I.removeAttribute(u);
    }
  }, c.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function y(E) {
    if (this.dom = E, G(this, E, _), this.input = h(E), this._attachHandler(), this.input && this.input.value.trim()) {
      const v = this;
      lt(function() {
        const A = document.getElementById(v.targetId);
        A && ((A.getAttribute(t) || "").trim() || v._write(v.input.value));
      });
    }
    return this;
  }
  y.prototype._write = function(E) {
    const v = document.getElementById(this.targetId);
    v && v.getAttribute(t) !== E && v.setAttribute(t, E);
  }, y.prototype._attachHandler = function() {
    if (!this.input) return;
    const E = this;
    this._onInput = function() {
      E._write(E.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, y.prototype.destroy = function() {
    this.dom[d] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[d]);
  };
  function T(E) {
    const v = E.getAttribute("data-ln-search-clear-for");
    if (v) {
      const I = document.getElementById(v), q = document.querySelector("[" + n + '="' + v + '"]'), R = q ? h(q) : null;
      return { target: I, input: R };
    }
    const A = E.closest("[" + t + "]");
    if (A) {
      const I = A.id ? document.querySelector("[" + n + '="' + A.id + '"]') : null, q = I ? h(I) : null;
      return { target: A, input: q };
    }
    const w = E.closest("[data-ln-table-source], [data-ln-list-source]");
    if (w) {
      const I = w.getAttribute("data-ln-table-source") || w.getAttribute("data-ln-list-source"), q = I ? document.getElementById(I) : null;
      if (q && q.hasAttribute(t)) {
        const R = document.querySelector("[" + n + '="' + I + '"]'), N = R ? h(R) : null;
        return { target: q, input: N };
      }
    }
    const S = E.closest("[" + n + "]");
    if (S) {
      const I = S.getAttribute(n), q = I ? document.getElementById(I) : null, R = h(S);
      return { target: q, input: R };
    }
    const k = E.parentElement;
    if (k) {
      const I = k.querySelector("[" + n + "]");
      if (I) {
        const q = I.getAttribute(n), R = q ? document.getElementById(q) : null, N = h(I);
        return { target: R, input: N };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(E) {
    const v = E.target.closest("[data-ln-search-clear], [data-ln-search-clear-for]");
    if (!v) return;
    const A = T(v);
    !A.target && !A.input || (E.preventDefault(), A.input && (A.input.value = "", A.input.focus()), A.target && A.target.setAttribute(t, ""));
  });
  function C(E, v) {
    const A = E[e];
    if (!A || A._destroyed) return;
    if (v === l) {
      A._onHashChange && window.removeEventListener("hashchange", A._onHashChange), A.nsKey = b(E), A.hashEnabled = !!A.nsKey, A.hashEnabled && window.addEventListener("hashchange", A._onHashChange);
      return;
    }
    if (v === s) {
      A._onPopState && window.removeEventListener("popstate", A._onPopState), A.queryParam = g(E), A.queryEnabled = !!A.queryParam, A.queryEnabled && window.addEventListener("popstate", A._onPopState);
      return;
    }
    const w = E.getAttribute(t) || "";
    w !== A.term && (A.term = w, r(E, w), A._apply());
  }
  U(t, e, c, "ln-search", {
    attributes: m,
    onSubtreeChange: function(E, v) {
      const A = v.target;
      A && A._lnSearchText !== void 0 && delete A._lnSearchText, A && A.parentElement && A.parentElement._lnSearchText !== void 0 && delete A.parentElement._lnSearchText;
      const w = E[e];
      if (w && !w._destroyed && !w._delegated && Wt(w.term) && (v.addedNodes.length > 0 || v.removedNodes.length > 0)) {
        for (let S = 0; S < v.addedNodes.length; S++) {
          const k = v.addedNodes[S];
          k._lnSearchText !== void 0 && delete k._lnSearchText;
        }
        w._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(E) {
        return !!b(E) || !!g(E);
      }
    }
  }), U(n, d, y, "ln-search-control");
})();
function vt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Lo(t) {
  const e = vt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function xo(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function Io(t, e, n, d) {
  const p = vt(t);
  if (p === "none") return () => 0;
  const f = p === "desc" ? -1 : 1, a = typeof d == "function" ? d : (u) => u;
  return function(u, l) {
    const s = a(u), m = a(l);
    return _e(s, m, e, n) * f;
  };
}
function xe(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ln-sort-exclude") || t.hasAttribute("data-ln-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function qo(t, e) {
  if (!t || typeof t != "object" || t.nodeType !== 1) return [];
  const n = e || (typeof t.getAttribute == "function" ? t.getAttribute("data-ln-sort-items") : null) || null;
  if (n && typeof t.querySelectorAll == "function")
    return Array.from(t.querySelectorAll(n));
  if (t.tagName === "TABLE") {
    const d = t.tBodies && t.tBodies.length ? t.tBodies[0] : typeof t.querySelector == "function" ? t.querySelector("tbody") : null;
    if (d)
      return Array.from(d.children || []);
    if (typeof t.querySelectorAll == "function")
      return Array.from(t.querySelectorAll("tbody tr, tr"));
  }
  return Array.from(t.children || []);
}
(function() {
  const t = "data-ln-sort", e = "lnSort", n = "data-ln-sort-field", d = "data-ln-sort-state", p = "data-ln-sort-dir", f = "data-ln-hash", a = "data-ln-query";
  if (window[e] !== void 0) return;
  function u(h, o) {
    return h.getAttribute(o) || null;
  }
  const l = {
    "data-ln-sort": { prop: "targetId", type: "string", read: W, fallback: null, description: "Target table or list element ID to sort" },
    "data-ln-sort-field": { prop: "field", type: "string", read: u, effect: g, description: "Field name or column key to sort by" },
    "data-ln-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ln-sort-items": { prop: "itemsSelector", type: "string", read: u, description: "CSS selector matching sortable child items" },
    "data-ln-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: g, description: "Active sort state applied to column or control" },
    "data-ln-hash": { type: "string", effect: g, description: "URL hash routing key for sort state persistence" },
    "data-ln-query": { type: "string", effect: g, description: "URL query parameter name for sort state persistence" }
  }, s = Q(l), m = /* @__PURE__ */ new WeakMap();
  function _(h, o, i) {
    if (o) {
      const r = h.querySelector('[data-ln-field="' + o + '"]');
      return r ? _t(r) : "";
    }
    return i != null && h.cells && h.cells[i] ? _t(h.cells[i]) : _t(h);
  }
  function b(h) {
    this.dom = h, G(this, h, s);
    const o = h.closest("th");
    this.column = !this.field && o ? o.cellIndex : null, this._state = vt(h.getAttribute(d)), h.hasAttribute(d) || h.setAttribute(d, this._state), this._destroyed = !1, this.nsKey = bt(h, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = St(h, "sort"), this.queryEnabled = !!this.queryParam;
    const i = this;
    this._onClick = function(c) {
      const y = c.target.closest("[" + p + "]");
      if (!y) return;
      const T = vt(y.getAttribute(p));
      i._apply(T);
    }, h.addEventListener("click", this._onClick), this._onSortChange = function(c) {
      if (i._destroyed || !c.detail) return;
      const y = i._resolveTarget();
      if (!(y && (c.target === y || y.contains(c.target)) || c.detail.targetId && c.detail.targetId === i.targetId)) return;
      if (xo(
        { field: i.field, column: i.column },
        { field: c.detail.field, column: c.detail.column }
      )) {
        const E = vt(c.detail.direction);
        E && h.getAttribute(d) !== E && (i._state = E, h.setAttribute(d, E), i._updateAriaSort(E));
        return;
      }
      h.getAttribute(d) !== "none" && (i._state = "none", h.setAttribute(d, "none"), i._updateAriaSort("none"));
    }, document.addEventListener("ln-sort:change", this._onSortChange), this._onHashChange = function() {
      if (i._destroyed || !i.hashEnabled) return;
      const c = st(i.nsKey), y = Fe(c);
      if (y)
        i.field !== null && y.fieldOrColumn === i.field || i.column !== null && String(i.column) === y.fieldOrColumn ? i._state !== y.direction && i._apply(y.direction, !0) : i._state !== "none" && (i._state = "none", h.setAttribute(d, "none"), i._updateAriaSort("none"));
      else if (i._state !== "none") {
        i._state = "none", h.setAttribute(d, "none"), i._updateAriaSort("none");
        const T = i._resolveTarget();
        T && (K(T, "ln-sort:change", {
          field: i.field,
          column: i.column,
          direction: "none",
          targetId: i.targetId
        }).defaultPrevented || i._defaultSort(T, "none"));
      }
    }, this._onPopState = function() {
      if (i._destroyed || !i.queryEnabled) return;
      const c = Lt(i.queryParam), y = Ue(), T = He(c, y);
      if (T)
        i.field !== null && T.fieldOrColumn === i.field || i.column !== null && String(i.column) === T.fieldOrColumn ? i._state !== T.direction && i._apply(T.direction, !0) : i._state !== "none" && (i._state = "none", h.setAttribute(d, "none"), i._updateAriaSort("none"));
      else if (i._state !== "none") {
        i._state = "none", h.setAttribute(d, "none"), i._updateAriaSort("none");
        const C = i._resolveTarget();
        C && (K(C, "ln-sort:change", {
          field: i.field,
          column: i.column,
          direction: "none",
          targetId: i.targetId
        }).defaultPrevented || i._defaultSort(C, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let r = !1;
    if (this.hashEnabled) {
      const c = st(this.nsKey), y = Fe(c);
      y && ((i.field !== null && y.fieldOrColumn === i.field || i.column !== null && String(i.column) === y.fieldOrColumn) && lt(function() {
        i._destroyed || i._apply(y.direction, !0);
      }), r = !0);
    } else if (this.queryEnabled) {
      const c = Lt(this.queryParam), y = Ue(), T = He(c, y);
      T && ((i.field !== null && T.fieldOrColumn === i.field || i.column !== null && String(i.column) === T.fieldOrColumn) && lt(function() {
        i._destroyed || i._apply(T.direction, !0);
      }), r = !0);
    }
    if (!r) {
      const c = vt(h.getAttribute(d));
      c && c !== "none" && lt(function() {
        i._destroyed || i._apply(c, !0);
      });
    }
    return this;
  }
  b.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, b.prototype._updateAriaSort = function(h) {
    const o = this.dom.closest("th");
    o && o.setAttribute("aria-sort", Lo(h));
  }, b.prototype._apply = function(h, o) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const T = this.dom.closest("th");
      T && T.cellIndex !== void 0 && (this.column = T.cellIndex);
    }
    const i = vt(h);
    this._state = i, this.dom.getAttribute(d) !== i && this.dom.setAttribute(d, i), this._updateAriaSort(i);
    const r = this._resolveTarget();
    if (!r) return;
    const c = {
      field: this.field,
      column: this.column,
      direction: i,
      targetId: this.targetId
    };
    if (!o) {
      if (this.hashEnabled) {
        const T = Ei(this.field !== null ? this.field : this.column, i);
        ut(this.nsKey, T);
      } else if (this.queryEnabled) {
        const T = Ti(this.field !== null ? this.field : this.column, i);
        be(this.queryParam, T);
      }
    }
    K(r, "ln-sort:change", c).defaultPrevented || this._defaultSort(r, i);
  }, b.prototype._defaultSort = function(h, o) {
    const i = qo(h, this.itemsSelector);
    if (!i.length) return;
    const r = i[0].parentNode, c = i.filter(function(T) {
      return !xe(T);
    });
    if (!c.length) return;
    m.has(h) || m.set(h, c.slice());
    let y;
    if (o === "none") {
      const T = m.get(h) || c;
      m.delete(h), y = T.filter(function(C) {
        return C.parentNode === r && !xe(C);
      });
    } else {
      const T = this.field, C = this.column, E = c.map(function(S) {
        return { el: S, val: _(S, T, C) };
      }), v = ge(E.map(function(S) {
        return S.val;
      })), A = typeof Intl < "u" ? new Intl.Collator(J(this.dom), { sensitivity: "base", numeric: !0 }) : null, w = Io(o, v, A, function(S) {
        return S.val;
      });
      E.sort(w), y = E.map(function(S) {
        return S.el;
      });
    }
    _i(function() {
      const T = document.createDocumentFragment();
      let C = 0;
      for (let E = 0; E < i.length; E++) {
        const v = i[E];
        xe(v) ? T.appendChild(v) : C < y.length && T.appendChild(y[C++]);
      }
      r.appendChild(T);
    });
  }, b.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ln-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function g(h, o) {
    const i = h[e];
    if (!(!i || i._destroyed))
      if (o === n) {
        const r = h.closest("th");
        i.column = !i.field && r ? r.cellIndex : null;
      } else if (o === d) {
        const r = vt(h.getAttribute(d));
        r !== i._state && i._apply(r);
      } else o === f ? (i.hashEnabled && i._onHashChange && window.removeEventListener("hashchange", i._onHashChange), i.nsKey = bt(h, "sort"), i.hashEnabled = !!i.nsKey, i.hashEnabled && window.addEventListener("hashchange", i._onHashChange)) : o === a && (i.queryEnabled && i._onPopState && window.removeEventListener("popstate", i._onPopState), i.queryParam = St(h, "sort"), i.queryEnabled = !!i.queryParam, i.queryEnabled && window.addEventListener("popstate", i._onPopState));
  }
  U(t, e, b, "ln-sort", {
    attributes: l,
    persist: {
      attr: d,
      hashActive: function(h) {
        return !!bt(h, "sort") || !!St(h, "sort");
      }
    }
  });
})();
function Ro(t, e) {
  const n = Array.isArray(t) ? t.length : 0, d = e instanceof Set ? e : new Set(e || []);
  let p = 0;
  if (Array.isArray(t))
    for (let u = 0; u < t.length; u++)
      d.has(t[u]) && p++;
  else
    p = d.size;
  const f = n > 0 && p === n, a = p > 0 && p < n;
  return { totalCount: n, selectedCount: p, isAllSelected: f, isIndeterminate: a };
}
function Bn(t, e, n) {
  const d = new Set(t);
  return e == null || ((n !== void 0 ? n : !d.has(e)) ? d.add(e) : d.delete(e)), d;
}
function Un(t, e, n) {
  const d = new Set(t);
  if (!Array.isArray(e)) return d;
  if (n)
    for (let p = 0; p < e.length; p++)
      e[p] != null && d.add(e[p]);
  else
    for (let p = 0; p < e.length; p++)
      d.delete(e[p]);
  return d;
}
(function() {
  const t = "data-ln-table", e = "lnTable";
  if (window[e] !== void 0) return;
  function a(v) {
    const A = v[e];
    if (!A || !A.isDataDriven) return;
    const w = v.hasAttribute("data-ln-table-window");
    w && !A._windowed ? (A._enterWindowedMode(), A._kickWindowInitial()) : !w && A._windowed ? A._exitWindowedMode() : w && A._cache.configure({ windowSize: A._windowSize });
  }
  function u(v) {
    const A = v[e];
    !A || !A._windowed || A._cache.configure({ pageSize: A._windowPage });
  }
  function l(v) {
    const A = v[e];
    !A || !A._windowed || A._cache.configure({ threshold: A._windowThreshold });
  }
  function s(v) {
    const A = v[e];
    !A || !A._windowed || !(A._declaredTotal >= 0) || A._cache.setGrandTotal(A._declaredTotal);
  }
  const m = {
    "data-ln-table": { prop: "name", type: "string", read: W, fallback: "", description: "Table instance name or identifier" },
    "data-ln-table-source": { prop: "source", type: "string", read: W, fallback: "", description: "Source store or coordinator addressing" },
    "data-ln-table-selectable": { prop: "_selectable", type: "boolean", read: wt, description: "Enables row selection check controls" },
    "data-ln-table-row": { type: "marker", description: "Table row template element" },
    "data-ln-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ln-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ln-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ln-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ln-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ln-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ln-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ln-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ln-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: u, description: "Rows requested per page in windowed mode" },
    "data-ln-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: l, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ln-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: s, description: "Declared unfiltered grand total for a windowed table" }
  }, _ = Q(m), b = typeof Intl < "u" ? new Intl.Collator(document.documentElement.lang || void 0, { sensitivity: "base" }) : null;
  function g(v, A) {
    if (!v) return;
    if (A == null || isNaN(A)) {
      v.removeAttribute("data-ln-value"), "value" in v && v.tagName === "DATA" && (v.value = ""), v.lnNumber ? v.lnNumber.value = NaN : v.textContent = "";
      return;
    }
    const w = String(A);
    v.setAttribute("data-ln-value", w), "value" in v && v.tagName === "DATA" && (v.value = w), v.lnNumber ? v.lnNumber.value = A : v.textContent = w;
  }
  function h(v, A, w) {
    if (w === null) {
      if (!v.hasAttribute(A)) return;
      v.removeAttribute(A);
    } else {
      if (v.getAttribute(A) === w) return;
      v.setAttribute(A, w);
    }
    A === "value" && "value" in v && (v.value = w === null ? "" : w);
  }
  function o(v, A) {
    v.textContent !== A && (v.textContent = A);
  }
  function i(v) {
    return v.id == null ? null : String(v.id);
  }
  function r(v) {
    const A = [];
    for (let w = v.firstElementChild; w; w = w.nextElementSibling)
      w._lnBindings && w._lnRecord && A.push(w);
    return A;
  }
  function c(v) {
    const A = /* @__PURE__ */ new Map();
    for (let w = 0; w < v.length; w++) {
      const S = v[w], k = S._lnBindings.tokens;
      if (S.style.display === "none" || !k.texts.length && !k.attrs.length) continue;
      const I = i(S._lnRecord), q = A.get(I);
      q ? q.push(S) : A.set(I, [S]);
    }
    return A;
  }
  function y(v, A) {
    const w = v.get(A);
    return w && w.length ? w.shift() : void 0;
  }
  function T(v) {
    const A = document.createElement("tbody");
    return A.innerHTML = v.html, A.firstElementChild;
  }
  function C(v) {
    const A = document.createElement("tr");
    A.className = "ln-table__spacer", A.setAttribute("aria-hidden", "true");
    const w = document.createElement("td");
    return w.setAttribute("colspan", v), w.style.padding = "0", w.style.border = "none", A.appendChild(w), A;
  }
  function E(v) {
    this.dom = v, G(this, v, _), this.table = v.querySelector("table"), this.tbody = v.querySelector("[data-ln-table-body]") || v.querySelector("tbody"), this.thead = v.querySelector("thead");
    const A = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = A ? Array.from(A.querySelectorAll("th")) : [], this._totalSpan = v.querySelector("[data-ln-table-total]"), this._filteredSpan = v.querySelector("[data-ln-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ln-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._loadingIndicator = v.querySelector("[data-ln-table-loading]"), this._loadingIndicator && this._loadingIndicator.classList.add("hidden"), this.isDataDriven = v.hasAttribute("data-ln-table-source"), this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this;
    return this._onSetSearch = function(S) {
      const k = (S.detail && S.detail.query != null ? S.detail.query : S.detail && S.detail.term != null ? S.detail.term : "").trim();
      if (w.isDataDriven)
        w.currentSearch = k, x(v, "ln-table:search", {
          table: w.name,
          query: w.currentSearch
        }), w._requestData();
      else {
        const I = k.toLowerCase();
        if (I === w._searchTerm) return;
        w._searchTerm = I, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), x(v, "ln-table:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, v.addEventListener("ln-table:set-search", this._onSetSearch), this._onSearchChange = function(S) {
      S.preventDefault(), w._onSetSearch(S);
    }, v.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      w.isDataDriven ? (w.currentFilters = {}, w.currentSearch = "", x(v, "ln-table:clear-filters", { table: w.name }), w._requestData()) : (w._searchTerm = "", w._columnFilters = {}, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), x(v, "ln-table:filter", {
        term: "",
        matched: w._filteredData.length,
        total: w._data.length
      }));
    }, v.addEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, v.hasAttribute("data-ln-table-window") && this._enterWindowedMode(), this._onSetData = function(S) {
      const k = S.detail || {}, I = k.data || [], q = k.total != null ? k.total : I.length;
      if (!(w._hasInitialSeed && !w.isLoaded && I.length === 0 && q === 0)) {
        if (w._windowed) {
          w._cache.ingest(k) && (v.classList.remove("ln-table--loading"), v.setAttribute("aria-busy", "false"), w._loadingIndicator && w._loadingIndicator.classList.add("hidden"));
          return;
        }
        w._data = I, w._lastTotal = q, w._lastFiltered = k.filtered != null ? k.filtered : w._data.length, w.totalCount = w._lastTotal, w.visibleCount = w._lastFiltered, w.isLoaded = !0, w._initialLoaded = !0, w._hasInitialSeed = !1, v.classList.remove("ln-table--loading"), v.setAttribute("aria-busy", "false"), w._loadingIndicator && w._loadingIndicator.classList.add("hidden"), w._vStart = -1, w._vEnd = -1, w._applyFilterAndSort(), w._render(), w._updateFooter(), x(v, "ln-table:rendered", {
          table: w.name,
          total: w.totalCount,
          visible: w.visibleCount
        });
      }
    }, v.addEventListener("ln-table:set-data", this._onSetData), this._onSetLoading = function(S) {
      const k = !!(S.detail && S.detail.loading);
      k && w._windowed && w._initialLoaded || (v.classList.toggle("ln-table--loading", k), v.setAttribute("aria-busy", k ? "true" : "false"), k && !w._initialLoaded && (w.isLoaded = !1, w._showLoadingState()), w._loadingIndicator && w._loadingIndicator.classList.toggle("hidden", !(k && w._initialLoaded)));
    }, v.addEventListener("ln-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      w._windowed && w._cache.revalidate();
    }, v.addEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(S) {
      w._windowed && w._cache.release(S.detail && S.detail.offset);
    }, v.addEventListener("ln-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      w._windowed && w._requestData();
    }, v.addEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(S) {
      !S.detail || S.detail.field == null || (S.preventDefault(), w.currentSort = S.detail.direction === "none" ? null : { field: S.detail.field, direction: S.detail.direction }, w._requestData());
    }, v.addEventListener("ln-sort:change", this._onSort), this._onRowClick = function(S) {
      if (S.target.closest("[data-ln-table-row-select]") || S.target.closest("[data-ln-table-row-action]") || S.target.closest("a") || S.target.closest("button") || S.ctrlKey || S.metaKey || S.button === 1) return;
      const k = S.target.closest("[data-ln-table-row]");
      if (!k) return;
      const I = k.getAttribute("data-ln-table-row-id"), q = k._lnRecord || {};
      x(v, "ln-table:row-click", {
        table: w.name,
        id: I,
        record: q
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(S) {
      const k = S.target.closest("[data-ln-table-row-action]");
      if (!k) return;
      const I = k.closest("[data-ln-table-row]");
      if (!I) return;
      const q = k.getAttribute("data-ln-table-row-action"), R = I.getAttribute("data-ln-table-row-id"), N = I._lnRecord || {};
      x(v, "ln-table:row-action", {
        table: w.name,
        id: R,
        action: q,
        record: N
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), v.setAttribute("aria-busy", "true")), setTimeout(function() {
      if (!(!w.dom[e] || !document.contains(w.dom))) {
        if (w._windowed) {
          w._kickWindowInitial();
          return;
        }
        x(v, "ln-table:request-data", {
          table: w.name,
          sort: w.currentSort,
          filters: w.currentFilters,
          search: w.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      w.tbody.rows.length > 0 && (w._emptyTbodyObserver.disconnect(), w._emptyTbodyObserver = null, w._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(S) {
      if (!S.detail || S.detail.column == null && S.detail.field == null) return;
      S.preventDefault();
      const k = S.detail.direction === "none" ? null : S.detail.direction;
      let I = S.detail.column;
      if (I == null && S.detail.field != null) {
        for (let q = 0; q < w.ths.length; q++)
          if (w.ths[q].getAttribute("data-ln-table-col") === S.detail.field) {
            I = q;
            break;
          }
      }
      w._sortCol = k === null || I == null ? -1 : I, w._sortDir = k, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), x(v, "ln-table:sorted", {
        column: I,
        direction: S.detail.direction,
        matched: w._filteredData.length,
        total: w._data.length
      });
    }, v.addEventListener("ln-sort:change", this._onSort), this._onFilterChange = function(S) {
      if (S.preventDefault(), !S.detail) return;
      const k = S.detail.key, I = S.detail.values || [];
      if (k) {
        if (I.length === 0)
          delete w._columnFilters[k];
        else {
          const q = [];
          for (let R = 0; R < I.length; R++)
            q.push(I[R].toLowerCase());
          w._columnFilters[k] = q;
        }
        w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), x(v, "ln-table:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, v.addEventListener("ln-filter:change", this._onFilterChange)), this;
  }
  E.prototype._parseRows = function() {
    const v = this.tbody.rows, A = this.ths;
    this._data = [], v.length > 0 && (this._rowHeight = v[0].offsetHeight || 40), this._lockColumnWidths();
    for (let w = 0; w < v.length; w++) {
      const S = v[w], k = [], I = [], q = [];
      for (let M = 0; M < S.cells.length; M++) {
        const F = S.cells[M], H = F.textContent.trim();
        k[M] = _t(F), I[M] = H.toLowerCase(), F.querySelector("[data-ln-table-row-action]") || q.push(H.toLowerCase());
      }
      let R = null;
      if (this.isDataDriven) {
        R = {};
        const M = S.getAttribute("data-ln-table-row-id");
        M != null && (R.id = M);
        for (let F = 0; F < A.length; F++) {
          const H = A[F].getAttribute("data-ln-table-col");
          if (H) {
            const z = F;
            if (z < S.cells.length) {
              const V = S.cells[z];
              R[H] = _t(V);
            }
          }
        }
      }
      const N = {};
      for (let M = 0; M < S.attributes.length; M++) {
        const F = S.attributes[M];
        if (F.name.startsWith("data-") && !F.name.startsWith("data-ln-")) {
          const H = F.name.slice(5);
          H && (N[H] = F.value.toLowerCase());
        }
      }
      this._data.push({
        values: k,
        rawTexts: I,
        attrs: N,
        html: S.outerHTML,
        searchText: q.join(" "),
        id: this.isDataDriven && R ? R.id : void 0,
        ...R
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
    const v = this._data || [], A = this._searchTerm, w = A ? A.split(/\s+/).filter(Boolean) : [], S = this._columnFilters || {}, k = Object.keys(S), I = k.length > 0, q = {};
    if (I)
      for (let R = 0; R < k.length; R++) {
        const N = k[R];
        let M = -1;
        for (let F = 0; F < this.ths.length; F++) {
          const H = this.ths[F];
          if ((H.getAttribute("data-ln-table-filter-col") || H.getAttribute("data-ln-filter-col") || H.getAttribute("data-ln-filter-key") || H.getAttribute("data-ln-table-col")) === N) {
            M = F;
            break;
          }
        }
        q[N] = M;
      }
    if (w.length === 0 && !I ? this._filteredData = v.slice() : this._filteredData = v.filter(function(R) {
      if (w.length > 0) {
        for (let N = 0; N < w.length; N++)
          if (!R.searchText || R.searchText.indexOf(w[N]) === -1) return !1;
      }
      if (I)
        for (let N = 0; N < k.length; N++) {
          const M = k[N], F = S[M];
          if (!F || F.length === 0) continue;
          const H = q[M];
          let z = !1;
          if (H !== -1) {
            const V = R.rawTexts && R.rawTexts[H] != null ? R.rawTexts[H] : "", Y = R.values && R.values[H] != null ? String(R.values[H]).toLowerCase() : "";
            (F.indexOf(V) !== -1 || F.indexOf(Y) !== -1) && (z = !0);
          }
          if (!z && R.attrs && R.attrs[M] !== void 0 && F.indexOf(R.attrs[M]) !== -1 && (z = !0), !z) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const R = this._sortCol, N = this._sortDir === "desc" ? -1 : 1, M = this._filteredData.map(function(H) {
        return H.values ? H.values[R] : void 0;
      }), F = ge(M);
      this._filteredData.sort(function(H, z) {
        const V = H.values ? H.values[R] : void 0, Y = z.values ? z.values[R] : void 0;
        return _e(V, Y, F, b) * N;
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
    const A = this.dom ? this.dom.clientWidth : 0, w = this.ths.map(function(q) {
      return q.offsetWidth;
    }), S = w.reduce(function(q, R) {
      return q + R;
    }, 0), k = A > 0 && S > 0 && S <= A + 1, I = document.createElement("colgroup");
    this.ths.forEach(function(q, R) {
      const N = document.createElement("col");
      N.style.width = k ? (w[R] / S * 100).toFixed(3) + "%" : w[R] + "px", I.appendChild(N);
    }), this.table.insertBefore(I, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = I, this._colgroupOwned = !0;
  }, E.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const v = this._lastTotal, A = this.visibleCount;
        if (v === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || A === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > he ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > he ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this._filteredData;
    if (this.isDataDriven || v.length > 0 && !v[0].html)
      Pt(this.tbody, this._rowsFor(v)), this._selectable && this._updateSelectAll();
    else {
      const A = [];
      for (let w = 0; w < v.length; w++) A.push(v[w].html);
      this.tbody.innerHTML = A.join(""), this._selectable && this._restoreSelection();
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
        let A = null;
        this.isDataDriven && this._data.length > 0 && (A = this._buildRow(this._data[0])), A && this.tbody && (this.tbody.appendChild(A), this._rowHeight = A.offsetHeight || 40, A.remove());
      }
    this._scroll = wi({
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
    const A = [], w = Array.from(v.querySelectorAll("[data-ln-table-cell-attr]"));
    v.hasAttribute("data-ln-table-cell-attr") && w.push(v);
    for (let S = 0; S < w.length; S++) {
      const k = w[S].getAttribute("data-ln-table-cell-attr").split(",");
      for (let I = 0; I < k.length; I++) {
        const q = k[I].trim().split(":");
        if (q.length !== 2) continue;
        const R = q[1].trim(), N = w[S].getAttribute(R);
        A.push({ el: w[S], field: q[0].trim(), attr: R, base: N, last: N });
      }
    }
    return v._lnBindings = { tokens: ri(v), cellAttrs: A }, v._lnBindings;
  }, E.prototype._createTemplateRow = function() {
    let v = tt(this.dom, this.name + "-row", "ln-table");
    if (!v) {
      const w = this.dom.querySelector("template[data-ln-table-row]");
      w && (v = document.importNode(w.content, !0));
    }
    let A = v ? v.querySelector("[data-ln-table-row]") || v.firstElementChild : null;
    return A ? (this._compileRowBindings(A), A) : ((window.lnDebug || typeof document < "u" && document.body && document.body.hasAttribute("data-ln-debug")) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`), null);
  }, E.prototype._updateRow = function(v, A) {
    if (!A) return;
    v._lnBindings || this._compileRowBindings(v), this._bindRow(v, A);
    const w = v._lnBindings.tokens;
    if (w.texts.length === 0 && w.attrs.length === 0 && this.ths.length > 0)
      for (let S = 0; S < this.ths.length; S++) {
        const k = this.ths[S].getAttribute("data-ln-table-col");
        k && S < v.cells.length && A[k] != null && o(v.cells[S], String(A[k]));
      }
  }, E.prototype._bindRow = function(v, A) {
    v._lnRecord = A;
    const w = v._lnBindings;
    if (w) {
      Re(w.tokens, A);
      for (let k = 0; k < w.cellAttrs.length; k++) {
        const I = w.cellAttrs[k], q = A[I.field], R = q == null ? I.base : String(q);
        R !== I.last && (I.last = R, h(I.el, I.attr, R));
      }
    }
    const S = A.id == null ? null : String(A.id);
    if (S !== null && v.getAttribute("data-ln-table-row-id") !== S && v.setAttribute("data-ln-table-row-id", S), this._selectable) {
      const k = S !== null && this.selectedIds.has(S);
      v.classList.toggle("ln-row-selected", k);
      const I = v.querySelector("[data-ln-table-row-select]");
      I && I.checked !== k && (I.checked = k);
    }
  }, E.prototype._ensureSpacers = function(v) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(v) && (this._topTd.setAttribute("colspan", v), this._bottomTd.setAttribute("colspan", v));
      return;
    }
    this._topSpacer = C(v), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = C(v), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(v, A) {
    this._topTd.style.height = v > 0 ? v + "px" : "0px", this._topSpacer.style.display = v > 0 ? "" : "none", this._bottomTd.style.height = A > 0 ? A + "px" : "0px", this._bottomSpacer.style.display = A > 0 ? "" : "none";
  }, E.prototype._growPool = function(v) {
    for (; this._rowPool.length < v; ) {
      const A = this._createTemplateRow();
      if (!A) break;
      this._rowPool.push(A), this.tbody.insertBefore(A, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(v, A, w) {
    const S = Math.min(w, v.length - A), k = r(this.tbody), I = c(k), q = [], R = [], N = /* @__PURE__ */ new Set();
    for (let z = 0; z < S; z++) {
      const V = i(v[A + z]);
      q.push(V);
      const Y = y(I, V);
      Y && N.add(Y), R.push(Y);
    }
    De("ln-table", this.name, q, this.tbody);
    const M = k.filter(function(z) {
      return !N.has(z);
    });
    let F = 0;
    const H = [];
    for (let z = 0; z < S; z++) {
      const V = R[z] || M[F++] || this._createTemplateRow();
      if (!V) break;
      H.push(V);
    }
    this._rowPool = H, Pt(this.tbody, [this._topSpacer].concat(H, [this._bottomSpacer]));
  }, E.prototype._showServerRows = function(v) {
    const A = new Map(this._rowPool.map(function(w) {
      return [w._lnRecord, w];
    }));
    this._rowPool = v.map(function(w) {
      const S = A.get(w) || T(w);
      return S._lnRecord = w, S;
    }), Pt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(v) {
    const A = this._rowPool, w = Math.abs(v);
    if (!(w === 0 || w >= A.length))
      if (v > 0) {
        const S = A.splice(0, w);
        for (let k = 0; k < w; k++) this.tbody.insertBefore(S[k], this._bottomSpacer);
        A.push(...S);
      } else {
        const S = A.splice(A.length - w, w), k = A[0];
        for (let I = 0; I < w; I++) this.tbody.insertBefore(S[I], k);
        A.unshift(...S);
      }
  }, E.prototype._renderVirtual = function() {
    const v = this._filteredData, A = v.length;
    if (!this._rowHeight || !A) return;
    const w = this._scroll.metrics();
    let S = w.offset;
    if (this._vResized) {
      this._vResized = !1;
      const V = this._vEnd - this._vStart, Y = this._rowPool && this._rowPool[V - 1], pt = Y ? (Y.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / V : 0;
      pt && pt !== this._rowHeight && (this._rowHeight = pt, this._vStart = -1, this._vTop > 0 && (S = this._vTop * pt));
    }
    const k = this._rowHeight;
    this._vTop = S / k;
    const I = Pe(S, w.height, k, A), q = I.start, R = I.end;
    if (q === this._vStart && R === this._vEnd) return;
    const N = this._vStart, M = N >= 0;
    this._vStart = q, this._vEnd = R;
    const F = this.ths.length || 1, H = R - q;
    this._ensureSpacers(F), this._rowPool || (this._rowPool = []);
    const z = this._hasInitialSeed;
    z ? this._showServerRows(v.slice(q, R)) : M ? (this._growPool(H), this._shiftRowPool(q - N)) : this._assignPool(v, q, H), this._setSpacers(I.topPadding, I.bottomPadding);
    for (let V = 0; V < this._rowPool.length; V++) {
      const Y = this._rowPool[V], pt = q + V;
      if (V < H && pt < A) {
        Y.style.display && (Y.style.display = "");
        const ee = v[pt];
        if ((z || M) && Y._lnRecord === ee) continue;
        this._updateRow(Y, ee);
      } else Y.style.display !== "none" && (Y.style.display = "none");
    }
    this._selectable && (z ? this._restoreSelection() : this._updateSelectAll()), S !== w.offset && this._scroll.scrollBy(S - w.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let A = null, w = tt(this.dom, this.name + "-loading", "ln-table") || tt(this.dom, "table-loading", "ln-table");
    if (!w) {
      const S = this.dom.querySelector("template[data-ln-table-loading]");
      S && (w = document.importNode(S.content, !0));
    }
    if (w)
      if (w.tagName === "TR")
        A = w;
      else {
        const S = document.createElement("td");
        S.setAttribute("colspan", String(v)), S.appendChild(w);
        const k = document.createElement("tr");
        k.appendChild(S), A = k;
      }
    A ? (A.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(A)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let A = null, w = null;
    if (this.isDataDriven) {
      const S = this._lastTotal != null ? this._lastTotal : this._data.length, I = this.visibleCount === 0 && S > 0, q = I ? this.name + "-empty-filtered" : this.name + "-empty";
      if (w = tt(this.dom, q, "ln-table") || tt(this.dom, I ? "table-empty-filtered" : "table-empty", "ln-table"), !w) {
        const R = this.dom.querySelector("template[data-ln-table-empty]");
        if (R) {
          const N = I ? "search" : "initial", M = R.content.querySelector('[data-ln-table-empty-when="' + N + '"]') || R.content.firstElementChild;
          M && (w = document.importNode(M, !0));
        }
      }
    } else if (w = tt(this.dom, this.name + "-empty", "ln-table") || tt(this.dom, "table-empty", "ln-table"), !w) {
      const S = this.dom.querySelector("template[data-ln-table-empty]");
      S && (w = document.importNode(S.content, !0));
    }
    if (w)
      if (w.tagName === "TR")
        A = w;
      else {
        const S = document.createElement("td");
        S.setAttribute("colspan", String(v)), S.appendChild(w);
        const k = document.createElement("tr");
        k.appendChild(S), A = k;
      }
    A ? (A.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(A)) : this.tbody.replaceChildren(), x(this.dom, "ln-table:empty", {
      term: this.isDataDriven ? this.currentSearch || "" : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._buildRow = function(v) {
    let A = tt(this.dom, this.name + "-row", "ln-table");
    if (!A) {
      const S = this.dom.querySelector("template[data-ln-table-row]");
      S && (A = document.importNode(S.content, !0));
    }
    let w = A ? A.querySelector("[data-ln-table-row]") || A.firstElementChild : null;
    if (w)
      this._compileRowBindings(w);
    else if (v && v.html)
      w = T(v);
    else
      return (window.lnDebug || typeof document < "u" && document.body && document.body.hasAttribute("data-ln-debug")) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`), null;
    return this._bindRow(w, v), w;
  }, E.prototype._rowsFor = function(v, A) {
    const w = c(r(this.tbody)), S = [], k = [];
    for (let I = 0; I < v.length; I++) {
      const q = v[I];
      if (q === null) {
        k.push(this._buildPlaceholderRow(A));
        continue;
      }
      const R = i(q);
      S.push(R);
      let N = y(w, R);
      N ? this._bindRow(N, q) : N = this._buildRow(q), N && k.push(N);
    }
    return De("ln-table", this.name, S, this.tbody), k;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Xn(this, "ln-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const v = this, A = this.dom;
    this._onCacheChange = function() {
      !v._windowed || !v._cache || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._initialLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), x(A, "ln-table:rendered", {
        table: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = kt(this._onCacheChange), this._cache = bi({
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(w, S, k) {
        x(A, "ln-table:request-data", {
          table: v.name,
          sort: w.sort,
          filters: w.filters,
          search: w.search,
          offset: S,
          limit: k,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    }), this._windowed = !0, this._selectAllCheckbox && (this._selectAllCheckbox.hidden = !0);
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
    this._disableVirtualScroll(), this._cache && this._cache.destroy(), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && (this._selectAllCheckbox.hidden = !1);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const v = this._cache.peek(), A = v ? this._buildRow(v) : null;
    if (!A || !this.tbody) return 0;
    this.tbody.appendChild(A);
    const w = A.offsetHeight || 40;
    return A.remove(), w;
  }, E.prototype._buildPlaceholderRow = function(v) {
    const A = document.createElement("tr");
    A.className = "ln-table__placeholder", A.setAttribute("aria-hidden", "true"), A.style.height = this._rowHeight + "px";
    const w = document.createElement("td");
    return w.setAttribute("colspan", v), A.appendChild(w), A;
  }, E.prototype._renderWindowed = function() {
    const v = this._cache;
    if (this.isLoaded && v.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const q = this._measureWindowedRow();
      q && q !== this._rowHeight && (this._rowHeight = q, this._vStart = -1);
    }
    const A = v.logicalTotal;
    if (!this._rowHeight || !A) return;
    const w = this._scroll.metrics(), S = Pe(w.offset, w.height, this._rowHeight, A);
    if (S.start === this._vStart && S.end === this._vEnd) return;
    this._vStart = S.start, this._vEnd = S.end;
    const k = this.ths.length || 1, I = [];
    for (let q = S.start; q < S.end; q++) I.push(v.has(q) ? v.get(q) : null);
    this._ensureSpacers(k), this._setSpacers(S.topPadding, S.bottomPadding), Pt(this.tbody, [this._topSpacer].concat(this._rowsFor(I, k), [this._bottomSpacer])), this._lockColumnWidths(), v.ensure(S.start, S.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ln-table-row]"), A = [];
    for (let S = 0; S < v.length; S++) {
      const k = v[S].getAttribute("data-ln-table-row-id");
      k != null && A.push(k);
    }
    const w = Ro(A, this.selectedIds);
    this._selectAllCheckbox.checked = w.isAllSelected, this._selectAllCheckbox.indeterminate = w.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ln-table-row]");
    for (let A = 0; A < v.length; A++) {
      const w = v[A].getAttribute("data-ln-table-row-id"), S = w != null && this.selectedIds.has(w);
      v[A].classList.toggle("ln-row-selected", S);
      const k = v[A].querySelector("[data-ln-table-row-select]");
      k && (k.checked = S);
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
    if (this._onSelectionChange = function(A) {
      const w = A.target.closest("[data-ln-table-row-select]");
      if (!w) return;
      const S = w.closest("[data-ln-table-row]");
      if (!S) return;
      const k = S.getAttribute("data-ln-table-row-id");
      k != null && (v.selectedIds = Bn(v.selectedIds, k, w.checked), S.classList.toggle("ln-row-selected", w.checked), v.selectedCount = v.selectedIds.size, v._updateSelectAll(), v._updateFooter(), x(v.dom, "ln-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      }));
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector('[data-ln-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ln-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const A = document.createElement("input");
      A.type = "checkbox";
      const w = v.dom.querySelector('[data-ln-table-dict="select-all"]'), S = v.dom.getAttribute("data-ln-table-select-all-label") || (w ? w.textContent.trim() : null) || "Select all";
      A.setAttribute("aria-label", S), this._selectAllCheckbox.appendChild(A), this._selectAllCheckbox = A;
    }
    if (this._selectAllCheckbox && (this._onSelectAll = function() {
      const A = v._selectAllCheckbox.checked, w = v.tbody ? v.tbody.querySelectorAll("[data-ln-table-row]") : [], S = [];
      for (let k = 0; k < w.length; k++) {
        const I = w[k].getAttribute("data-ln-table-row-id"), q = w[k].querySelector("[data-ln-table-row-select]");
        I != null && (S.push(I), w[k].classList.toggle("ln-row-selected", A), q && (q.checked = A));
      }
      v.selectedIds = Un(v.selectedIds, S, A), v.selectedCount = v.selectedIds.size, x(v.dom, "ln-table:select-all", {
        table: v.name,
        selected: A
      }), x(v.dom, "ln-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll)), this.tbody) {
      const A = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let w = 0; w < A.length; w++) {
        const S = A[w].querySelector("[data-ln-table-row-select]"), k = A[w].getAttribute("data-ln-table-row-id");
        S && S.checked && k != null && (v.selectedIds = Bn(v.selectedIds, k, !0), A[w].classList.add("ln-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (!this._selectableActive) return;
    this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll);
    const v = this.dom.querySelector("[data-ln-table-col-select]");
    if (v) {
      const A = v.querySelector('input[type="checkbox"]');
      A && A.remove();
    }
    if (this._selectAllCheckbox = null, this.selectedIds = Un(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
      const A = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let w = 0; w < A.length; w++) {
        A[w].classList.remove("ln-row-selected");
        const S = A[w].querySelector("[data-ln-table-row-select]");
        S && (S.checked = !1);
      }
    }
    this._updateFooter();
  }, E.prototype._updateFooter = function() {
    let v = 0, A = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, A = this.visibleCount) : (v = this._data.length, A = this._filteredData.length);
    const w = A < v;
    if (this._totalSpan && g(this._totalSpan, v), this._filteredSpan && g(this._filteredSpan, w ? A : null), this._filteredWrap && this._filteredWrap.classList.toggle("hidden", !w), this._selectedSpan) {
      const S = this.selectedIds ? this.selectedIds.size : 0;
      g(this._selectedSpan, S > 0 ? S : null), this._selectedWrap && this._selectedWrap.classList.toggle("hidden", S === 0);
    }
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ln-table:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this.isDataDriven ? (this.dom.removeEventListener("ln-table:set-data", this._onSetData), this.dom.removeEventListener("ln-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ln-sort:change", this._onSort), this.dom.removeEventListener("ln-filter:change", this._onFilterChange)), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null, this._data = [], this._filteredData = [], delete this.dom[e];
  }, U(t, e, E, "ln-table", {
    attributes: m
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
  function d(_) {
    return !(_.hasAttribute("data-ln-search-hide") || _.hasAttribute("data-ln-filter-hide") || _.hidden || _.classList && _.classList.contains("hidden") || _.style && _.style.display === "none");
  }
  function p(_) {
    if (_._emptyEl) return _._emptyEl;
    const b = _.dom.querySelector("template[data-ln-table-empty]");
    if (!b) return null;
    const g = b.content.firstElementChild;
    if (!g) return null;
    const h = document.importNode(g, !0);
    h.setAttribute("data-ln-table-empty", ""), h.classList.add("hidden"), h.hidden = !0;
    const o = _.dom.querySelector("table");
    return o ? ((o.closest(".table-container") || o).insertAdjacentElement("afterend", h), _._emptyEl = h, h) : null;
  }
  function f(_) {
    const b = _.dom.querySelector("table");
    if (!b || b.hasAttribute("data-ln-table") || b.parentElement && b.parentElement.hasAttribute("data-ln-table") || !_.dom.querySelector("template[data-ln-table-empty]")) return;
    const h = p(_);
    if (!h) return;
    const o = b.querySelectorAll("tbody tr");
    let i = !1;
    for (let c = 0; c < o.length; c++) {
      const y = o[c];
      if (!y.hasAttribute("data-ln-table-empty") && d(y)) {
        i = !0;
        break;
      }
    }
    o.length > 0 && !i ? (h.classList.remove("hidden"), h.hidden = !1) : (h.classList.add("hidden"), h.hidden = !0);
  }
  function a(_) {
    const b = _.dom.querySelector("table");
    if (!b || b.hasAttribute("data-ln-table") || b.parentElement && b.parentElement.hasAttribute("data-ln-table") || !_.dom.querySelector("template[data-ln-table-empty]")) return;
    const h = b.querySelector("tbody") || b, o = new MutationObserver(function() {
      f(_);
    });
    o.observe(h, {
      attributes: !0,
      attributeFilter: ["data-ln-search-hide", "data-ln-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), _._emptyObserver = o, f(_);
  }
  function u(_) {
    return this.dom = _, this._emptyEl = null, this._emptyObserver = null, m(this), a(this), this;
  }
  function l(_, b) {
    const g = b ? '[data-ln-search-for="' + b + '"]' : "[data-ln-search-for]", h = _.querySelector(g) || document.querySelector(g);
    return h ? h.tagName === "INPUT" || h.tagName === "TEXTAREA" ? h : h.querySelector("input, textarea") : null;
  }
  function s(_, b) {
    if (b) {
      const h = _.querySelectorAll('[data-ln-filter="' + b + '"]');
      if (h.length > 0) return h;
      const o = document.querySelectorAll('[data-ln-filter="' + b + '"]');
      if (o.length > 0) return o;
    }
    const g = _.querySelectorAll("[data-ln-filter]");
    return g.length > 0 ? g : document.querySelectorAll("[data-ln-filter]");
  }
  function m(_) {
    const b = _.dom;
    function g(h) {
      const o = h.target;
      if (o && o.hasAttribute && (o.hasAttribute("data-ln-table") || o.tagName === "TABLE")) return o;
      const i = h.detail && h.detail.targetId || o && o.id;
      if (!i) return null;
      const r = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(i) : i.replace(/(["\\])/g, "\\$1");
      return b.querySelector('[data-ln-table-source="' + r + '"]') || b.querySelector('[data-ln-table="' + r + '"]') || (b.id === i ? b : null) || document.getElementById(i);
    }
    _._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ln-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ln-table never sets this class itself.
      filter: function(h) {
        if (!h.detail) return;
        const o = g(h);
        if (!o) return;
        const i = h.detail.key, r = h.detail.values || [], c = o.querySelectorAll("th");
        for (let y = 0; y < c.length; y++)
          if ((c[y].getAttribute("data-ln-table-filter-col") || c[y].getAttribute("data-ln-filter-col") || c[y].getAttribute("data-ln-filter-key") || c[y].getAttribute("data-ln-field")) === i) {
            const C = c[y].querySelector("[data-ln-table-col-filter]");
            C && C.classList.toggle("ln-filter-active", r.length > 0);
            break;
          }
        f(_);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(h) {
        const o = h.target.closest("[data-ln-table-clear], [data-ln-table-clear-all]");
        if (!o) return;
        const i = o.closest("[data-ln-table], table") || b.querySelector("[data-ln-table], table");
        if (!i) return;
        const r = i.lnTable && i.lnTable.name || i.id, c = i.querySelectorAll("th");
        for (let v = 0; v < c.length; v++) {
          const A = c[v].querySelector("[data-ln-table-col-filter]");
          A && A.classList.remove("ln-filter-active");
        }
        const y = i.getAttribute("data-ln-table-source") || i.id, T = y ? document.getElementById(y) || b.querySelector('[data-ln-data-coordinator="' + y + '"]') : null;
        if (T && T.hasAttribute("data-ln-search"))
          T.setAttribute("data-ln-search", "");
        else {
          const v = l(b, y);
          v && v.value !== "" && (v.value = "", v.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const C = T && T.hasAttribute("data-ln-data-coordinator") ? T : T && T.closest ? T.closest("[data-ln-data-coordinator]") : null;
        C && C.getAttribute("data-ln-data-coordinator-search") && C.setAttribute("data-ln-data-coordinator-search", "");
        const E = s(b, y);
        for (let v = 0; v < E.length; v++) {
          const A = E[v].querySelector("[data-ln-filter-reset]");
          if (!A) continue;
          const w = E[v].querySelectorAll("input:not([data-ln-filter-reset]):checked").length > 0;
          (!A.checked || w) && (A.checked = !0, A.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        i.lnTable && !i.hasAttribute("data-ln-table-source") && x(i, "ln-table:request-clear-filters", { table: r }), f(_);
      }
    }, b.addEventListener("ln-filter:change", _._handlers.filter), b.addEventListener("click", _._handlers.clear);
  }
  u.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ln-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, U(t, e, u, "ln-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-list", e = "lnList", n = "data-ln-list-empty";
  if (window[e] !== void 0) return;
  function a(r) {
    const c = r[e];
    if (!c || !c.isDataDriven) return;
    const y = r.hasAttribute("data-ln-list-window");
    y && !c._windowed ? (c._enterWindowedMode(), c._kickWindowInitial()) : !y && c._windowed ? c._exitWindowedMode() : y && c._windowed && c._cache.configure({ windowSize: c._windowSize });
  }
  function u(r) {
    const c = r[e];
    !c || !c.isDataDriven || !c._windowed || !c._cache || c._cache.configure({ pageSize: c._windowPage });
  }
  function l(r) {
    const c = r[e];
    !c || !c.isDataDriven || !c._windowed || !c._cache || c._cache.configure({ threshold: c._windowThreshold });
  }
  function s(r) {
    const c = r[e];
    !c || !c.isDataDriven || !c._windowed || !c._cache || !(c._declaredTotal >= 0) || c._cache.setGrandTotal(c._declaredTotal);
  }
  const m = {
    "data-ln-list": { prop: "name", type: "string", read: W, fallback: "", description: "List instance name or identifier" },
    "data-ln-list-source": { prop: "source", type: "string", read: W, fallback: "", description: "Source store or coordinator addressing" },
    "data-ln-list-selectable": { prop: "_selectable", type: "boolean", read: wt, description: "Enables item selection controls" },
    "data-ln-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Virtual scrolling window size in items" },
    "data-ln-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: u, description: "Virtual scrolling slice page size" },
    "data-ln-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: l, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ln-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: s, description: "Total item count override for virtual scrollbar calculation" },
    "data-ln-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ln-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, _ = Q(m);
  function b(r, c) {
    if (r == null || isNaN(r)) return "";
    try {
      return new Intl.NumberFormat(J(c)).format(r);
    } catch {
      return String(r);
    }
  }
  function g(r) {
    if (!r) return 0;
    const c = getComputedStyle(r), y = parseFloat(c.marginTop) || 0, T = parseFloat(c.marginBottom) || 0;
    return r.offsetHeight + y + T;
  }
  function h(r) {
    return r.id == null ? null : String(r.id);
  }
  function o(r, c) {
    let y = null;
    for (const T in c)
      (!(T in r) || r[T] !== c[T]) && (y || (y = {}), y[T] = c[T]);
    for (const T in r)
      if (!(T in c) || c[T] === void 0 && r[T] !== void 0) return !1;
    return y;
  }
  function i(r) {
    this.dom = r, G(this, r, _), this.tbody = r.querySelector("[data-ln-list-body]") || r, this.isDataDriven = r.hasAttribute("data-ln-list-source"), this._totalSpan = r.querySelector("[data-ln-list-total]"), this._filteredSpan = r.querySelector("[data-ln-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== r ? this._filteredSpan.parentElement : null), this._selectedSpan = r.querySelector("[data-ln-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== r ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const c = this;
    return this._onSetSearch = function(y) {
      const T = (y.detail && y.detail.query != null ? y.detail.query : y.detail && y.detail.term != null ? y.detail.term : "").trim();
      if (c.isDataDriven)
        c.currentSearch = T, x(r, "ln-list:search", {
          list: c.name,
          query: c.currentSearch
        }), c._requestData();
      else {
        const C = T.toLowerCase();
        if (C === c._searchTerm) return;
        c._searchTerm = C, c._applyFilterAndSort(), c._vStart = -1, c._vEnd = -1, c._render(), c._updateFooter(), x(r, "ln-list:filter", {
          term: c._searchTerm,
          matched: c._filteredData.length,
          total: c._data.length
        });
      }
    }, r.addEventListener("ln-list:set-search", this._onSetSearch), this._onSearchChange = function(y) {
      y.preventDefault(), c._onSetSearch(y);
    }, r.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      c.isDataDriven ? (c.currentFilters = {}, c.currentSearch = "", x(r, "ln-list:clear-filters", { list: c.name }), c._requestData()) : (c._searchTerm = "", c._filters = {}, c._sortField = null, c._sortDir = null, c._applyFilterAndSort(), c._vStart = -1, c._vEnd = -1, c._render(), c._updateFooter(), x(r, "ln-list:filter", {
        term: "",
        matched: c._filteredData.length,
        total: c._data.length
      }));
    }, r.addEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven ? (this.isLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, r.hasAttribute("data-ln-list-window") && this._enterWindowedMode(), this._onSetData = function(y) {
      const T = y.detail || {}, C = T.data || [], E = T.total != null ? T.total : C.length;
      if (!(c._hasInitialSeed && !c.isLoaded && C.length === 0 && E === 0)) {
        if (c._windowed) {
          c._cache.ingest(T) && r.classList.remove("ln-list--loading");
          return;
        }
        c._data = C, c._lastTotal = E, c._lastFiltered = T.filtered != null ? T.filtered : c._data.length, c.totalCount = c._lastTotal, c.visibleCount = c._lastFiltered, c.isLoaded = !0, c._hasInitialSeed = !1, r.classList.remove("ln-list--loading"), c._vStart = -1, c._vEnd = -1, c._applyFilterAndSort(), c._render(), c._updateFooter(), x(r, "ln-list:rendered", {
          list: c.name,
          total: c.totalCount,
          visible: c.visibleCount
        });
      }
    }, r.addEventListener("ln-list:set-data", this._onSetData), this._onSetLoading = function(y) {
      const T = y.detail && y.detail.loading;
      r.classList.toggle("ln-list--loading", !!T), T && (c.isLoaded = !1);
    }, r.addEventListener("ln-list:set-loading", this._onSetLoading), this._onPageFailed = function(y) {
      !c._windowed || !c._cache || c._cache.release(y.detail && y.detail.offset);
    }, r.addEventListener("ln-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !c._windowed || !c._cache || c._cache.revalidate();
    }, r.addEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !c._windowed || !c._cache || c._requestData();
    }, r.addEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(y) {
      !y.detail || y.detail.field == null || (y.preventDefault(), c.currentSort = y.detail.direction === "none" ? null : { field: y.detail.field, direction: y.detail.direction }, c._requestData());
    }, r.addEventListener("ln-sort:change", this._onSort), this._onItemClick = function(y) {
      if (y.target.closest("[data-ln-item-select]") || y.target.closest("[data-ln-item-action]") || y.target.closest("a") || y.target.closest("button") || y.ctrlKey || y.metaKey || y.button === 1) return;
      const T = y.target.closest("[data-ln-item]");
      if (!T) return;
      const C = T.getAttribute("data-ln-item-id"), E = T._lnRecord || {};
      x(r, "ln-list:item-click", {
        list: c.name,
        id: C,
        record: E
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(y) {
      const T = y.target.closest("[data-ln-item-action]");
      if (!T) return;
      const C = T.closest("[data-ln-item]");
      if (!C) return;
      const E = T.getAttribute("data-ln-item-action"), v = C.getAttribute("data-ln-item-id"), A = C._lnRecord || {};
      x(r, "ln-list:item-action", {
        list: c.name,
        id: v,
        action: E,
        record: A
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), this.tbody && this.tbody.children.length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : x(r, "ln-list:request-data", {
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, this.tbody && this.tbody.children.length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      c.tbody.children.length > 0 && (c._emptyObserver.disconnect(), c._emptyObserver = null, c._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(y) {
      if (y.preventDefault(), !y.detail) return;
      const T = y.detail.key, C = y.detail.values || [];
      if (T) {
        if (C.length === 0)
          delete c._filters[T];
        else {
          const E = [];
          for (let v = 0; v < C.length; v++)
            E.push(C[v].toLowerCase());
          c._filters[T] = E;
        }
        c._applyFilterAndSort(), c._vStart = -1, c._vEnd = -1, c._render(), c._updateFooter(), x(r, "ln-list:filter", {
          term: c._searchTerm,
          matched: c._filteredData.length,
          total: c._data.length
        });
      }
    }, r.addEventListener("ln-filter:change", this._onFilterChange), this._onSort = function(y) {
      if (!y.detail || y.detail.field == null) return;
      y.preventDefault();
      const T = y.detail.direction === "none" ? null : y.detail.direction;
      c._sortField = T === null ? null : y.detail.field, c._sortDir = T, c._applyFilterAndSort(), c._vStart = -1, c._vEnd = -1, c._render(), c._updateFooter(), x(r, "ln-list:sorted", {
        field: c._sortField,
        direction: y.detail && y.detail.direction,
        matched: c._filteredData.length,
        total: c._data.length
      });
    }, r.addEventListener("ln-sort:change", this._onSort)), this;
  }
  i.prototype._parseChildren = function() {
    const r = Array.from(this.tbody.children).filter((c) => !c.classList.contains("ln-list__spacer"));
    this._data = [], r.length > 0 && (this._itemHeight = g(r[0]) || 50);
    for (let c = 0; c < r.length; c++) {
      const y = r[c], T = y.getAttribute("data-ln-item-id") || y.getAttribute("id"), C = y.textContent.trim().toLowerCase();
      let E = null;
      if (this.isDataDriven) {
        E = {}, T != null && (E.id = T);
        const w = y.querySelectorAll("[data-ln-list-field]");
        for (let S = 0; S < w.length; S++) {
          const k = w[S], I = k.getAttribute("data-ln-list-field");
          I && (E[I] = _t(k));
        }
      }
      const v = {}, A = y.querySelectorAll("[data-ln-list-field], [data-ln-field]");
      for (let w = 0; w < A.length; w++) {
        const S = A[w], k = S.getAttribute("data-ln-list-field") || S.getAttribute("data-ln-field");
        k && (v[k] = _t(S));
      }
      for (let w = 0; w < y.attributes.length; w++) {
        const S = y.attributes[w];
        if (S.name.startsWith("data-") && !S.name.startsWith("data-ln-")) {
          const k = S.name.slice(5);
          k && (v[k] = S.value);
        }
      }
      this._data.push({
        html: y.outerHTML,
        id: T,
        searchText: C,
        fields: v,
        ...E || {}
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), x(this.dom, "ln-list:ready", {
      total: this._data.length
    });
  }, i.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const r = this._searchTerm, c = r ? r.split(/\s+/).filter(Boolean) : [], y = this._filters || {}, T = Object.keys(y).length > 0;
      if (c.length === 0 && !T ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(C) {
        if (c.length > 0 && !c.every(function(v) {
          return C.searchText && C.searchText.indexOf(v) !== -1;
        }))
          return !1;
        if (T)
          for (const E in y) {
            const v = y[E];
            if (v && v.length > 0) {
              const A = C.fields && C.fields[E] !== void 0 ? C.fields[E] : C[E] !== void 0 ? C[E] : null, w = A != null ? String(A).toLowerCase() : "";
              if (v.indexOf(w) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const C = this._sortField, E = this._sortDir === "desc" ? -1 : 1, v = typeof Intl < "u" ? new Intl.Collator(J(this.dom), { sensitivity: "base" }) : null, A = this._filteredData.map(function(S) {
          return S.fields && S.fields[C] !== void 0 ? S.fields[C] : S[C];
        }), w = ge(A);
        this._filteredData.sort(function(S, k) {
          const I = S.fields && S.fields[C] !== void 0 ? S.fields[C] : S[C], q = k.fields && k.fields[C] !== void 0 ? k.fields[C] : k[C];
          return _e(I, q, w, v) * E;
        });
      }
    }
  }, i.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const r = this._lastTotal, c = this.visibleCount;
        if (r === 0 || this._filteredData.length === 0 || c === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > he ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const r = this._filteredData.length;
        r === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : r > he ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, i.prototype._renderAll = function() {
    const r = this;
    if (this.isDataDriven) {
      const c = this._itemsFor(this._filteredData);
      Sn(this.tbody, function() {
        r._mount(c, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const c = [], y = this._filteredData;
      for (let T = 0; T < y.length; T++) c.push(y[T].html);
      Sn(this.tbody, function() {
        r.tbody.innerHTML = c.join("");
      }), this._selectable && this._restoreSelection();
    }
  }, i.prototype._spacer = function(r, c) {
    if (c <= 0) return null;
    let y = this[r];
    return y || (y = this[r] = document.createElement(this.isUl ? "li" : "div"), y.className = "ln-list__spacer", y.setAttribute("aria-hidden", "true")), y.style.height = c + "px", y;
  }, i.prototype._mount = function(r, c, y) {
    const T = [], C = this._spacer("_spacerTop", c), E = this._spacer("_spacerBottom", y);
    C && T.push(C);
    for (let v = 0; v < r.length; v++) T.push(r[v]);
    E && T.push(E), Pt(this.tbody, T);
  }, i.prototype._readGridLayout = function() {
    const r = getComputedStyle(this.tbody), c = r.gridTemplateColumns;
    let y = 1;
    if (c && c !== "none") {
      const C = c.trim().split(/\s+/).filter(Boolean);
      C.length > 0 && (y = C.length);
    }
    const T = parseFloat(r.rowGap);
    return { columns: y, rowGap: isNaN(T) ? 0 : T };
  }, i.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let r = this.tbody.querySelector("[data-ln-item]");
      if (r) {
        this._itemHeight = g(r) || 50;
        return;
      }
      const c = this._windowed ? this._cache.peek() : this._data[0];
      c ? r = this._buildItem(c) : this._windowed && (r = this._buildPlaceholderItem()), r && (this.tbody.replaceChildren(r), this._itemHeight = g(r) || 50, this.tbody.replaceChildren());
    } else {
      const r = this.tbody.querySelector(":scope > :not(.ln-list__spacer)");
      r && (this._itemHeight = g(r) || 50);
    }
  }, i.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const r = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = wi({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        r._windowed ? r._renderWindowed() : r._renderVirtual();
      },
      onResize: function() {
        r._itemHeight = 0, r._measureItemHeight(), r._vStart = -1, r._vEnd = -1;
      }
    });
  }, i.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, i.prototype._nextWindow = function(r) {
    const c = this._scroll.metrics(), y = this._readGridLayout(), T = Pe(c.offset, c.height, this._itemHeight + y.rowGap, r, yi, y.columns);
    return T.start === this._vStart && T.end === this._vEnd ? null : (this._vStart = T.start, this._vEnd = T.end, T);
  }, i.prototype._renderVirtual = function() {
    const r = this._filteredData;
    if (!this._itemHeight || !r.length) return;
    const c = this._nextWindow(r.length);
    if (c)
      if (this.isDataDriven)
        this._mount(this._itemsFor(r.slice(c.start, c.end)), c.topPadding, c.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        let y = "";
        c.topPadding > 0 && (y += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${c.topPadding}px"></${this.isUl ? "li" : "div"}>`);
        for (let T = c.start; T < c.end; T++)
          y += r[T].html;
        c.bottomPadding > 0 && (y += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${c.bottomPadding}px"></${this.isUl ? "li" : "div"}>`), this.tbody.innerHTML = y, this._selectable && this._restoreSelection();
      }
  }, i.prototype._buildPlaceholderItem = function() {
    const r = document.createElement(this.isUl ? "li" : "div");
    return r.className = "ln-list__placeholder", r.setAttribute("aria-hidden", "true"), r.style.height = this._itemHeight + "px", r;
  }, i.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const r = this._nextWindow(this._cache.logicalTotal);
    if (!r) return;
    const c = [];
    for (let y = r.start; y < r.end; y++) c.push(this._cache.has(y) ? this._cache.get(y) : null);
    this._mount(this._itemsFor(c), r.topPadding, r.bottomPadding), this._cache.ensure(r.start, r.end);
  }, i.prototype._showEmptyState = function() {
    let r = null;
    if (this.isDataDriven) {
      const c = this._lastTotal != null ? this._lastTotal : this._data.length, T = this.visibleCount === 0 && c > 0, C = T ? this.name + "-empty-filtered" : this.name + "-empty";
      if (r = tt(this.dom, C, "ln-list"), !r) {
        const E = this.dom.querySelector("template[data-ln-empty], template[data-ln-list-empty]");
        if (E) {
          const v = T ? "search" : "initial", A = E.content.querySelector(`[data-ln-empty-when="${v}"]`) || E.content.firstElementChild;
          A && (r = document.importNode(A, !0));
        }
      }
    } else {
      const c = this.dom.querySelector(`template[${n}]`);
      if (c) {
        const y = c.content.firstElementChild;
        y && (r = document.importNode(y, !0));
      }
    }
    if (r)
      if (r.tagName === "LI" || r.tagName === "TR")
        this.tbody.replaceChildren(r);
      else {
        const c = document.createElement(this.isUl ? "li" : "div");
        c.appendChild(r), this.tbody.replaceChildren(c);
      }
    else
      this.tbody.replaceChildren();
    x(this.dom, "ln-list:empty", {
      term: this.isDataDriven ? this.currentSearch || "" : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, i.prototype._itemsFor = function(r) {
    const c = /* @__PURE__ */ new Map();
    for (let C = this.tbody.firstElementChild; C; C = C.nextElementSibling) {
      if (!C._lnTokens) continue;
      const E = h(C._lnSeen), v = c.get(E);
      v ? v.push(C) : c.set(E, [C]);
    }
    const y = [], T = [];
    for (let C = 0; C < r.length; C++) {
      const E = r[C];
      if (E === null) {
        T.push(this._buildPlaceholderItem());
        continue;
      }
      const v = h(E);
      y.push(v);
      const A = c.get(v), w = A && A.length ? A.shift() : null;
      T.push(w && this._reuseItem(w, E) || this._buildItem(E));
    }
    return De("ln-list", this.name, y, this.tbody), T;
  }, i.prototype._reuseItem = function(r, c) {
    const y = o(r._lnSeen, c);
    return y === !1 ? null : (y !== null && (Re(r._lnTokens, c), ot(r, y)), this._markItem(r, c), r);
  }, i.prototype._buildItem = function(r) {
    let c = tt(this.dom, this.name + "-row", "ln-list");
    if (!c) {
      const T = this.dom.querySelector("template[data-ln-item]");
      T && (c = document.importNode(T.content, !0));
    }
    let y = c ? c.querySelector("[data-ln-item]") || c.firstElementChild : null;
    if (y)
      y._lnTokens = ri(y), Re(y._lnTokens, r), ot(y, r);
    else if (r && r.html) {
      const T = document.createElement(this.isUl ? "ul" : "div");
      T.innerHTML = r.html, y = T.firstElementChild;
    } else if (y = document.createElement(this.isUl ? "li" : "div"), y.setAttribute("data-ln-item", ""), r && typeof r == "object") {
      for (const T in r)
        if (T !== "html" && r[T] != null) {
          const C = document.createElement("span");
          C.setAttribute("data-ln-field", T), C.textContent = String(r[T]), y.appendChild(C);
        }
    }
    return this._markItem(y, r), y;
  }, i.prototype._markItem = function(r, c) {
    if (r._lnRecord = c, r._lnTokens && (r._lnSeen = Object.assign({}, c)), c && c.id != null) {
      const y = String(c.id);
      if (r.getAttribute("data-ln-item-id") !== y && r.setAttribute("data-ln-item-id", y), this._selectable) {
        const T = this.selectedIds.has(y);
        r.classList.toggle("ln-item-selected", T);
        const C = r.querySelector("[data-ln-item-select]");
        C && C.checked !== T && (C.checked = T);
      }
    }
  }, i.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const r = this.tbody.querySelectorAll("[data-ln-item]");
    for (let c = 0; c < r.length; c++) {
      const y = r[c].getAttribute("data-ln-item-id"), T = y != null && this.selectedIds.has(String(y));
      r[c].classList.toggle("ln-item-selected", T);
      const C = r[c].querySelector("[data-ln-item-select]");
      C && (C.checked = T);
    }
    this._updateSelectAll();
  }, i.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const r = this;
    this._onSelectionChange = function(c) {
      const y = c.target.closest("[data-ln-item-select]");
      if (!y) return;
      const T = y.closest("[data-ln-item]");
      if (!T) return;
      const C = T.getAttribute("data-ln-item-id");
      C != null && (y.checked ? (r.selectedIds.add(String(C)), T.classList.add("ln-item-selected")) : (r.selectedIds.delete(String(C)), T.classList.remove("ln-item-selected")), r._updateSelectAll(), r._updateFooter(), x(r.dom, "ln-list:select", {
        list: r.name,
        selectedIds: r.selectedIds,
        count: r.selectedIds.size
      }));
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ln-list-select-all]"), this._selectAllCheckbox && (this._onSelectAll = function() {
      const c = r._selectAllCheckbox.checked, y = r.tbody.querySelectorAll("[data-ln-item]");
      for (let T = 0; T < y.length; T++) {
        const C = y[T], E = C.getAttribute("data-ln-item-id"), v = C.querySelector("[data-ln-item-select]");
        E != null && (c ? (r.selectedIds.add(String(E)), C.classList.add("ln-item-selected")) : (r.selectedIds.delete(String(E)), C.classList.remove("ln-item-selected")), v && (v.checked = c));
      }
      x(r.dom, "ln-list:select-all", { list: r.name, selected: c }), x(r.dom, "ln-list:select", {
        list: r.name,
        selectedIds: r.selectedIds,
        count: r.selectedIds.size
      }), r._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll));
  }, i.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const r = this.tbody.querySelectorAll("[data-ln-item]");
    let c = r.length > 0;
    for (let y = 0; y < r.length; y++) {
      const T = r[y].getAttribute("data-ln-item-id");
      if (T != null && !this.selectedIds.has(String(T))) {
        c = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = c;
  }, i.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-list--loading"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Xn(this, "ln-list:request-data", "list");
  }, i.prototype._enterWindowedMode = function() {
    const r = this, c = this.dom, y = parseInt(c.getAttribute("data-ln-list-window"), 10), T = parseInt(c.getAttribute("data-ln-list-window-page"), 10), C = parseInt(c.getAttribute("data-ln-list-window-threshold"), 10);
    this._onCacheChange = function() {
      !r._windowed || !r._cache || (r.totalCount = r._cache.grandTotal, r.visibleCount = r._cache.logicalTotal, r._lastTotal = r._cache.grandTotal, r.isLoaded = !0, r._vStart = -1, r._vEnd = -1, r._render(), r._updateFooter(), x(c, "ln-list:rendered", {
        list: r.name,
        total: r.totalCount,
        visible: r.visibleCount
      }));
    }, this._renderBatch = kt(this._onCacheChange), this._cache = bi({
      windowSize: y > 0 ? y : 1e3,
      pageSize: T > 0 ? T : 200,
      threshold: C >= 0 ? C : 25,
      fetchDebounce: 120,
      requestPage: function(E, v, A) {
        x(c, "ln-list:request-data", {
          list: r.name,
          sort: E.sort,
          filters: E.filters,
          search: E.search,
          offset: v,
          limit: A,
          queryGen: r._cache.queryGen
        });
      },
      onChange: this._renderBatch
    }), this._windowed = !0, this._selectable && this._selectAllCheckbox && this._selectAllCheckbox.classList.add("hidden");
  }, i.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const r = parseInt(this.dom.getAttribute("data-ln-list-count"), 10), c = r > 0 ? r : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: c,
        filtered: c
      });
    } else
      this.dom.classList.add("ln-list--loading"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, i.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && this._cache.destroy(), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && this._selectAllCheckbox.classList.remove("hidden");
  }, i.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ln-list--loading"), this._requestData();
  }, i.prototype._updateFooter = function() {
    let r = 0, c = 0;
    this.isDataDriven ? (r = this._lastTotal != null ? this._lastTotal : this._data.length, c = this.visibleCount) : (r = this._data.length, c = this._filteredData.length);
    const y = c < r;
    if (this._totalSpan && (this._totalSpan.textContent = b(r, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = y ? b(c, this.dom) : ""), this._filteredWrap && this._filteredWrap.classList.toggle("hidden", !y), this._selectedSpan) {
      const T = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = T > 0 ? b(T, this.dom) : "", this._selectedWrap && this._selectedWrap.classList.toggle("hidden", T === 0);
    }
  }, i.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), r && this._renderAll(), this.dom.removeEventListener("ln-list:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ln-list:set-data", this._onSetData), this.dom.removeEventListener("ln-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ln-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ln-sort:change", this._onSort)), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._data = [], this._filteredData = [], delete this.dom[e];
  }, U(t, e, i, "ln-list", {
    attributes: m
  });
})();
(function() {
  const t = "data-ln-circular-progress", e = "lnCircularProgress";
  if (window[e] !== void 0) return;
  function n(b) {
    const g = b[e];
    g && _.call(g);
  }
  const d = {
    "data-ln-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ln-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ln-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, p = "http://www.w3.org/2000/svg", f = 36, a = 16, u = 2 * Math.PI * a;
  function l(b) {
    return this.dom = b, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, m.call(this), _.call(this), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function s(b, g) {
    const h = document.createElementNS(p, b);
    for (const [o, i] of Object.entries(g))
      h.setAttribute(o, i);
    return h;
  }
  function m() {
    this.svg = s("svg", {
      viewBox: "0 0 " + f + " " + f,
      width: f,
      height: f
    }), this.svg.classList.add("ln-circular-progress__svg"), this.trackCircle = s("circle", {
      cx: f / 2,
      cy: f / 2,
      r: a,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ln-circular-progress__track"), this.progressCircle = s("circle", {
      cx: f / 2,
      cy: f / 2,
      r: a,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": u,
      "stroke-dashoffset": u,
      transform: "rotate(-90 " + f / 2 + " " + f / 2 + ")"
    }), this.progressCircle.classList.add("ln-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ln-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function _() {
    const b = this.dom.getAttribute("data-ln-circular-progress"), g = this.dom.getAttribute("data-ln-circular-progress-max"), h = Li(b, g || 100), o = u - h.percentage / 100 * u;
    this.progressCircle.setAttribute("stroke-dashoffset", o);
    const i = this.dom.getAttribute("data-ln-circular-progress-label"), r = i !== null ? i : Math.round(h.percentage) + "%";
    this.labelEl.textContent = r, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(h.min)), this.dom.setAttribute("aria-valuemax", String(h.max)), this.dom.setAttribute("aria-valuenow", String(h.clampedValue)), this.dom.setAttribute("aria-valuetext", r), x(this.dom, "ln-circular-progress:change", {
      target: this.dom,
      value: h.value,
      max: h.max,
      percentage: h.percentage
    });
  }
  U(t, e, l, "ln-circular-progress", {
    attributes: d
  });
})();
(function() {
  const t = "data-ln-sortable", e = "lnSortable", n = "data-ln-sortable-handle";
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-sortable": { effect: f, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ln-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function p(a) {
    this.dom = a, this.isEnabled = a.getAttribute(t) !== "disabled", this._dragging = null, a.setAttribute("aria-roledescription", "sortable list");
    const u = this;
    return this._onPointerDown = function(l) {
      u.isEnabled && u._handlePointerDown(l);
    }, a.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(l) {
      const s = l.target.closest("[" + n + "]");
      !s || !a.contains(s) || (l.preventDefault(), l.stopPropagation());
    }, a.addEventListener("click", this._onHandleClick, !0), this;
  }
  p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, p.prototype._handlePointerDown = function(a) {
    let u = a.target.closest("[" + n + "]"), l;
    if (u) {
      for (l = u; l && l.parentElement !== this.dom; )
        l = l.parentElement;
      if (!l || l.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (l = a.target; l && l.parentElement !== this.dom; )
        l = l.parentElement;
      if (!l || l.parentElement !== this.dom) return;
      u = l;
    }
    const m = Array.from(this.dom.children).indexOf(l);
    if (K(this.dom, "ln-sortable:before-drag", {
      item: l,
      index: m
    }).defaultPrevented) return;
    a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation(), u.setPointerCapture(a.pointerId), this._dragging = l, l.classList.add("ln-sortable--dragging"), l.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ln-sortable--active"), x(this.dom, "ln-sortable:drag-start", {
      item: l,
      index: m
    });
    const b = this;
    let g = null, h = null;
    const o = function(r) {
      h = r, !g && (g = requestAnimationFrame(function() {
        g = null, h && b._handlePointerMove(h);
      }));
    }, i = function(r) {
      g && (cancelAnimationFrame(g), g = null), b._handlePointerEnd(r), u.removeEventListener("pointermove", o), u.removeEventListener("pointerup", i), u.removeEventListener("pointercancel", i);
    };
    u.addEventListener("pointermove", o), u.addEventListener("pointerup", i), u.addEventListener("pointercancel", i);
  }, p.prototype._handlePointerMove = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const u = Array.from(this.dom.children), l = this._dragging;
    let s = null, m = null;
    for (let _ = 0; _ < u.length; _++) {
      const b = u[_];
      if (b === l) continue;
      const g = b.getBoundingClientRect(), h = g.top + g.height / 2;
      if (a.clientY >= g.top && a.clientY < h) {
        s = b, m = "before";
        break;
      } else if (a.clientY >= h && a.clientY <= g.bottom) {
        s = b, m = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === s && this._lastDropPos === m)) {
      this._lastDropTarget && this._lastDropTarget !== s && this._lastDropTarget.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after"), this._lastDropTarget = s, this._lastDropPos = m;
      for (let _ = 0; _ < u.length; _++) {
        const b = u[_];
        b !== s && (b.classList.contains("ln-sortable--drop-before") && b.classList.remove("ln-sortable--drop-before"), b.classList.contains("ln-sortable--drop-after") && b.classList.remove("ln-sortable--drop-after"));
      }
      if (s) {
        const _ = m === "before" ? "ln-sortable--drop-before" : "ln-sortable--drop-after", b = m === "before" ? "ln-sortable--drop-after" : "ln-sortable--drop-before";
        s.classList.contains(b) && s.classList.remove(b), s.classList.contains(_) || s.classList.add(_);
      }
    }
  }, p.prototype._handlePointerEnd = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const u = this._dragging, l = Array.from(this.dom.children), s = l.indexOf(u);
    let m = null, _ = null;
    for (const b of l) {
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
    for (const b of l)
      b.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after");
    if (u.classList.remove("ln-sortable--dragging"), u.removeAttribute("aria-grabbed"), this.dom.classList.remove("ln-sortable--active"), m && m !== u) {
      _ === "before" ? this.dom.insertBefore(u, m) : this.dom.insertBefore(u, m.nextElementSibling);
      const g = Array.from(this.dom.children).indexOf(u);
      x(this.dom, "ln-sortable:reordered", {
        item: u,
        oldIndex: s,
        newIndex: g
      });
    }
    this._dragging = null;
  };
  function f(a) {
    const u = a[e];
    if (!u) return;
    const l = a.getAttribute(t) !== "disabled";
    l !== u.isEnabled && (u.isEnabled = l, x(a, l ? "ln-sortable:enabled" : "ln-sortable:disabled", { target: a }));
  }
  U(t, e, p, "ln-sortable", {
    attributes: d
  });
})();
(function() {
  const t = "data-ln-picklist", e = "lnPicklist", n = "data-ln-picklist-list", d = "data-ln-picklist-max";
  if (window[e] !== void 0) return;
  const p = {
    "data-ln-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: u, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ln-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: l, description: "Maximum selectable items in the selected list" },
    "data-ln-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function f(s) {
    if (this.dom = s, this.isEnabled = s.getAttribute(t) !== "disabled", this.max = a(s), this.available = s.querySelector("[" + n + '="available"]'), this.selected = s.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ln-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', s), this;
    this._onChange = this._onChange.bind(this), s.addEventListener("change", this._onChange), this._initial = [];
    for (const m of [this.available, this.selected])
      for (const _ of m.children)
        this._initial.push(_);
    return this.sync(), this._form = s.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, f.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, f.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, f.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const s = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let _ = 0; _ < s.length; _++)
      this._initial.includes(s[_]) || this._initial.push(s[_]);
    let m = 0;
    for (let _ = 0; _ < this._initial.length; _++) {
      const b = this._initial[_];
      if (!b.isConnected) continue;
      const g = b.querySelector('input[type="checkbox"]');
      if (!g) continue;
      let h;
      g.checked ? this.max === null || m < this.max ? (h = this.selected, m++) : (g.checked = !1, h = this.available) : h = this.available, h.appendChild(b);
    }
  }, f.prototype._onFormReset = function(s) {
    const m = this;
    setTimeout(function() {
      m._destroyed || s.defaultPrevented || m.sync();
    }, 0);
  }, f.prototype._onChange = function(s) {
    const m = s.target.closest('input[type="checkbox"]');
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
    const h = { item: _, from: b, to: g, checkbox: m };
    if (K(this.dom, "ln-picklist:before-move", h).defaultPrevented) {
      m.checked = !m.checked;
      return;
    }
    const o = document.activeElement === m;
    g.appendChild(_), o && m.focus(), x(this.dom, "ln-picklist:move", h);
  };
  function a(s) {
    const m = s.getAttribute(d);
    if (m === null || m === "") return null;
    const _ = parseInt(m, 10);
    return isNaN(_) || _ < 0 ? null : _;
  }
  function u(s) {
    const m = s[e];
    if (!m) return;
    const _ = s.getAttribute(t) !== "disabled";
    _ !== m.isEnabled && (m.isEnabled = _, x(s, _ ? "ln-picklist:enabled" : "ln-picklist:disabled", { target: s }));
  }
  function l(s) {
    const m = s[e];
    m && (m.max = a(s));
  }
  U(t, e, f, "ln-picklist", {
    attributes: p
  });
})();
(function() {
  const t = "data-ln-confirm", e = "lnConfirm", n = "data-ln-confirm-state", d = "data-ln-confirm-announcer";
  if (window[e] !== void 0) return;
  function f(_, b, g) {
    return _.getAttribute(b) || g;
  }
  function a(_, b, g) {
    const h = parseFloat(_.getAttribute(b));
    return isNaN(h) || h <= 0 ? g : h;
  }
  function u(_) {
    const b = document.createElement("span");
    return b.setAttribute(d, ""), b.setAttribute("role", "alert"), b.textContent = _, b;
  }
  const l = {
    "data-ln-confirm": { prop: "confirmText", type: "string", read: f, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ln-confirm-timeout": { prop: "timeout", type: "float", read: a, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ln-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (_, b) => _.getAttribute(b) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, s = Q(l);
  function m(_) {
    this.dom = _, G(this, _, s), this.revertTimer = null, this._submitted = !1, this.idleEl = _.querySelector("[data-ln-confirm-idle]"), this.activeEl = _.querySelector("[data-ln-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : _.textContent.trim();
    const b = this;
    return this._onClick = function(g) {
      if (!Ct(g))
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
      _ && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = _.getAttribute("href"), _.setAttribute("href", "#ln-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(u(this.confirmText))) : this.dom.textContent = this.confirmText;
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
      const b = this.dom.querySelector("[" + d + "]");
      b && b.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, m.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, U(t, e, m, "ln-confirm", {
    attributes: l
  });
})();
function Hn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function se(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function Do(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let d = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(d) && d < n && (d = n), { min: n, max: d };
}
function zn(t, e) {
  return t < e;
}
function Kn(t, e) {
  return t > e;
}
function Oo(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const p = /\[(\d+)\]/g;
    for (let f = 0; f < t.length; f++) {
      const a = t[f];
      if (typeof a != "string") continue;
      p.lastIndex = 0;
      let u;
      for (; (u = p.exec(a)) !== null; ) {
        const l = parseInt(u[1], 10);
        l > n && (n = l);
      }
    }
  }
  const d = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, d) : d;
}
function No(t) {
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
function Mo(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let d = e.length - 1; d >= 0; d--) {
    const p = e[d].slice(1, -1);
    if (p !== "" && !/^\d+$/.test(p))
      return p;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Po(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const d = "[" + e + "]", p = t.indexOf(d);
  return p === -1 ? t : t.slice(0, p) + "[" + n + "]" + t.slice(p + d.length);
}
(function() {
  const t = "data-ln-repeater", e = "lnRepeater", n = "data-ln-repeater-list", d = "data-ln-repeater-item", p = "data-ln-repeater-add", f = "data-ln-repeater-add-for", a = "data-ln-repeater-remove";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ln-fill array field key" },
    "data-ln-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: _, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ln-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: _, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ln-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ln-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ln-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ln-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ln-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ln-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, l = Q(u), s = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function m(b) {
    this.dom = b, G(this, b, l), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const g = this;
    return this._onClick = function(h) {
      if (Ct(h)) return;
      const o = h.target.closest("[" + p + "]");
      if (o && g._ownsElement(o)) {
        if (o.disabled) return;
        h.preventDefault(), g.add(null, { focus: !0 });
        return;
      }
      const i = h.target.closest("[" + a + "]");
      if (i && g._ownsElement(i)) {
        if (i.disabled) return;
        h.preventDefault();
        const r = g._resolveItemFromDescendant(i);
        r && g.remove(r, { focusNeighbor: !0 });
      }
    }, b.addEventListener("click", this._onClick), this._onRequestAdd = function(h) {
      if (h.target !== g.dom) return;
      const o = h.detail || {};
      g.add(o.values !== void 0 ? o.values : null, {
        focus: !!o.focus
      });
    }, this._onRequestRemove = function(h) {
      if (h.target !== g.dom || !h.detail) return;
      const o = h.detail.item !== void 0 ? h.detail.item : h.detail.index;
      o != null && g.remove(o, { focusNeighbor: !!h.detail.focusNeighbor });
    }, b.addEventListener("ln-repeater:request-add", this._onRequestAdd), b.addEventListener("ln-repeater:request-remove", this._onRequestRemove), this._onReordered = function(h) {
      h.target === g.listEl && (g.reindex && g._reindexItems(), g._syncControls());
    }, this.listEl.addEventListener("ln-sortable:reordered", this._onReordered), this._onFill = function(h) {
      if (h.target === g.dom) {
        g._handleFill(h.detail);
        return;
      }
      g._form && h.target === g._form && !g.dom.hasAttribute("data-ln-fillable") && g._handleFill(h.detail);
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
    return Do(this._minRaw, this._maxRaw);
  }, m.prototype._resolveList = function() {
    const b = this.dom.querySelectorAll("[" + n + "]");
    for (let g = 0; g < b.length; g++)
      if (this._ownsElement(b[g])) return b[g];
    return this.dom;
  }, m.prototype._getItems = function() {
    const b = this.listEl.children, g = [], h = this.listEl === this.dom;
    for (let o = 0; o < b.length; o++) {
      const i = b[o];
      i.tagName !== "TEMPLATE" && (h && !i.hasAttribute(d) || g.push(i));
    }
    return g;
  }, m.prototype._resolveItemFromDescendant = function(b) {
    let g = b;
    for (; g && g.parentElement !== this.listEl; )
      g = g.parentElement;
    return !g || g.parentElement !== this.listEl || g.tagName === "TEMPLATE" || this.listEl === this.dom && !g.hasAttribute(d) ? null : g;
  }, m.prototype._detectInitialNextIndex = function() {
    const b = this._getItems(), g = [];
    for (let h = 0; h < b.length; h++) {
      const o = b[h];
      o.hasAttribute(d) || o.setAttribute(d, "");
      const i = o.querySelectorAll("[name]");
      for (let r = 0; r < i.length; r++) {
        const c = i[r].getAttribute("name");
        c && g.push(c);
      }
      this._itemIndices.set(o, h);
    }
    return Oo(g, b.length);
  }, m.prototype._cloneRow = function() {
    const b = this.templateName;
    if (b) {
      const h = this.dom.querySelectorAll('template[data-ln-template="' + b + '"]');
      for (let o = 0; o < h.length; o++)
        if (this._ownsElement(h[o]))
          return h[o].content.cloneNode(!0);
      return tt(this.dom, b, "ln-repeater");
    }
    const g = this.dom.querySelectorAll("template");
    for (let h = 0; h < g.length; h++)
      if (this._ownsElement(g[h]))
        return g[h].content.cloneNode(!0);
    return Bt() && console.warn("[ln-repeater] No <template> found for repeater", this.dom), null;
  }, m.prototype._applyTokens = function(b, g) {
    const h = Array.from(b.querySelectorAll("*"));
    h.unshift(b);
    for (let o = 0; o < h.length; o++) {
      const i = h[o], r = i.attributes;
      let c = null;
      for (let y = 0; y < r.length; y++) {
        const T = r[y];
        Hn(T.value) && (c || (c = /* @__PURE__ */ new Map()), c.set(T.name, T.value), i.setAttribute(T.name, se(T.value, g)));
      }
      c && this._attrTemplates.set(i, c), i.id && (!c || !c.has("id")) && document.getElementById(i.id) && i.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const o = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      for (; o.nextNode(); ) {
        const i = o.currentNode;
        Hn(i.textContent) && (this._textTemplates.set(i, i.textContent), i.textContent = se(i.textContent, g));
      }
    }
    this._itemIndices.set(b, g);
  }, m.prototype._populateRow = function(b, g) {
    if (g == null) return;
    const h = b.querySelectorAll("input, textarea, select");
    if (typeof g != "object") {
      for (let o = 0; o < h.length; o++) {
        const i = h[o];
        if (!(i.type === "hidden" || i.type === "button" || i.type === "submit" || i.type === "file")) {
          i.type === "checkbox" ? i.checked = de(g) : i.value = String(g);
          break;
        }
      }
      return;
    }
    for (let o = 0; o < h.length; o++) {
      const i = h[o];
      if (i.type === "button" || i.type === "submit" || i.type === "file") continue;
      const r = i.getAttribute("data-ln-fill-as");
      let c = null;
      if (r && r in g)
        c = r;
      else if (i.name && i.name in g)
        c = i.name;
      else if (i.name) {
        const T = Mo(i.name);
        T && T in g && (c = T);
      }
      if (c === null) continue;
      const y = g[c];
      if (i.type === "checkbox")
        Array.isArray(y) ? i.checked = y.indexOf(i.value) !== -1 : i.checked = de(y);
      else if (i.type === "radio")
        i.checked = i.value === String(y);
      else if (i.type === "select-multiple" && Array.isArray(y))
        for (let T = 0; T < i.options.length; T++)
          i.options[T].selected = y.indexOf(i.options[T].value) !== -1;
      else
        i.value = y == null ? "" : String(y), i.tagName === "SELECT" && y != null && i.setAttribute("data-ln-value", String(y));
    }
    ot(b, g);
  }, m.prototype._reindexItems = function() {
    const b = this._getItems();
    for (let g = 0; g < b.length; g++) {
      const h = b[g], o = this._itemIndices.has(h) ? this._itemIndices.get(h) : g, i = Array.from(h.querySelectorAll("*"));
      i.unshift(h);
      for (let r = 0; r < i.length; r++) {
        const c = i[r], y = this._attrTemplates.get(c);
        if (y)
          y.forEach(function(T, C) {
            c.setAttribute(C, se(T, g));
          });
        else if (o !== g) {
          const T = c.getAttribute("name");
          T && T.indexOf("[" + o + "]") !== -1 && c.setAttribute("name", Po(T, o, g));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const r = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (; r.nextNode(); ) {
          const c = r.currentNode, y = this._textTemplates.get(c);
          y !== void 0 && (c.textContent = se(y, g));
        }
      }
      this._itemIndices.set(h, g);
    }
    this._nextIndex = b.length, x(this.dom, "ln-repeater:reindexed", {
      target: this.dom,
      count: b.length
    });
  }, m.prototype._getAddTriggers = function() {
    const b = [], g = this.dom.querySelectorAll("[" + p + "]");
    for (let h = 0; h < g.length; h++)
      this._ownsElement(g[h]) && b.push(g[h]);
    if (this.dom.id) {
      const h = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, o = document.querySelectorAll("[" + f + '="' + h + '"]');
      for (let i = 0; i < o.length; i++)
        b.push(o[i]);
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
    const b = this._getBounds(), g = this._getItems(), h = g.length, o = zn(h, b.max), i = Kn(h, b.min), r = this._getAddTriggers();
    for (let c = 0; c < r.length; c++) {
      const y = r[c];
      this._snapshotTrigger(y), y.disabled = !o, o ? y.removeAttribute("aria-disabled") : y.setAttribute("aria-disabled", "true");
    }
    for (let c = 0; c < g.length; c++) {
      const y = g[c].querySelectorAll("[" + a + "]");
      for (let T = 0; T < y.length; T++) {
        const C = y[T];
        this._ownsElement(C) && (this._snapshotTrigger(C), C.disabled = !i, i ? C.removeAttribute("aria-disabled") : C.setAttribute("aria-disabled", "true"));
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
    const h = No(b[g]);
    if (h === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const o = this._getBounds(), i = Math.min(h.length, o.max);
    for (let r = 0; r < i; r++)
      this.add(h[r], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, m.prototype._focusFirstControl = function(b) {
    if (!b) return;
    const g = b.querySelector(s);
    g && typeof g.focus == "function" && g.focus();
  }, m.prototype._focusAfterRemove = function(b) {
    const g = this._getItems();
    if (g.length > 0) {
      const o = g[Math.min(b, g.length - 1)], i = o.querySelector(s) || o.querySelector("[" + a + "]:not(:disabled)");
      if (i && typeof i.focus == "function") {
        i.focus();
        return;
      }
    }
    const h = this._getAddTriggers();
    for (let o = 0; o < h.length; o++)
      if (!h[o].disabled && typeof h[o].focus == "function") {
        h[o].focus();
        return;
      }
  }, m.prototype.add = function(b, g) {
    if (this._destroyed) return null;
    const h = g || {}, o = this._getBounds(), i = this._getItems().length;
    if (!zn(i, o.max))
      return x(this.dom, "ln-repeater:max-reached", {
        target: this.dom,
        max: o.max,
        count: i
      }), null;
    const r = this.reindex ? i : this._nextIndex;
    if (!h._silent && K(this.dom, "ln-repeater:before-add", {
      target: this.dom,
      index: r,
      count: i
    }).defaultPrevented)
      return null;
    const c = this._cloneRow();
    if (!c) return null;
    const y = c.firstElementChild;
    return y ? (y.hasAttribute(d) || y.setAttribute(d, ""), this._applyTokens(y, r), this._populateRow(y, b), this.listEl.appendChild(y), this._nextIndex = Math.max(this._nextIndex + 1, r + 1), this._syncControls(), h.focus && this._focusFirstControl(y), h._silent || x(this.dom, "ln-repeater:added", {
      target: this.dom,
      item: y,
      index: r,
      count: this._getItems().length
    }), y) : null;
  }, m.prototype.remove = function(b, g) {
    if (this._destroyed) return !1;
    const h = g || {}, o = this._getBounds(), i = this._getItems();
    let r = null, c = -1;
    if (typeof b == "number" ? (c = b, r = i[c] || null) : (r = b, c = i.indexOf(r)), !r || c === -1) return !1;
    if (!h.force && !Kn(i.length, o.min))
      return x(this.dom, "ln-repeater:min-reached", {
        target: this.dom,
        min: o.min,
        count: i.length
      }), !1;
    const y = this._itemIndices.has(r) ? this._itemIndices.get(r) : c;
    if (!h._silent && K(this.dom, "ln-repeater:before-remove", {
      target: this.dom,
      item: r,
      index: y,
      count: i.length
    }).defaultPrevented)
      return !1;
    const T = !!(document.activeElement && r.contains(document.activeElement));
    return r.parentNode && r.parentNode.removeChild(r), this.reindex && !h._skipReindex && this._reindexItems(), this._syncControls(), h.focusNeighbor && T && this._focusAfterRemove(c), h._silent || x(this.dom, "ln-repeater:removed", {
      target: this.dom,
      item: r,
      index: y,
      count: this._getItems().length
    }), !0;
  }, m.prototype.clear = function(b) {
    if (this._destroyed) return;
    const g = b || {}, h = this._getItems();
    for (let o = h.length - 1; o >= 0 && this.remove(h[o], {
      force: !!g.force,
      _silent: !!g._silent,
      _skipReindex: !0
    }); o--)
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
    if (Ct(b)) return;
    const g = b.target.closest("[" + f + "]");
    if (!g || g.disabled) return;
    const h = g.getAttribute(f);
    if (!h) return;
    const o = document.getElementById(h);
    o && (b.preventDefault(), x(o, "ln-repeater:request-add", { focus: !0 }));
  }), U(t, e, m, "ln-repeater", {
    attributes: u
  });
})();
function Fo(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Bo(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Uo(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function jn(t, e = {}) {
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
function Ho(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const d = e instanceof Set ? e : new Set(e || []), p = (n || "").toLowerCase().trim(), f = [];
  for (const [a, u] of Object.entries(t)) {
    const l = a.toLowerCase().trim();
    !d.has(a) && !d.has(l) && (!p || l !== p) && f.push([a, u]);
  }
  return f;
}
function zo(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const d = n.replace(/\]/g, "").split("[").filter(Boolean);
    let p = t;
    for (let u = 0; u < d.length; u++) {
      if (p == null || typeof p != "object") {
        p = void 0;
        break;
      }
      p = p[d[u]];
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
    "data-ln-translations-default": { prop: "defaultLang", read: W, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ln-translations-placeholder": { prop: "placeholderLabel", read: W, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ln-translations-remove-label": { prop: "removeLabel", read: W, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ln-translations-locales": { prop: "_localesRaw", read: an, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ln-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ln-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ln-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ln-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ln-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ln-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ln-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ln-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, d = Q(n);
  function p(f) {
    this.dom = f, G(this, f, d), this.dict = on(f, "data-ln-translations-dict"), this.locale = J(f), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = f.querySelector("[data-ln-translations-active]"), this.menuEl = f.querySelector("[data-ln-translations-menu]") || f.querySelector("[data-ln-dropdown] > [data-ln-toggle]"), this.locales = jn(this._localesRaw, {}), this._applyDefaultLang();
    const a = this;
    return this.menuEl && (this._boundMenuClick = function(u) {
      if (Ct(u)) return;
      const l = u.target.closest("button[data-ln-translations-lang]");
      if (!l || !a.menuEl.contains(l)) return;
      u.preventDefault(), u.stopPropagation();
      const s = l.getAttribute("data-ln-translations-lang");
      a.menuEl.getAttribute("data-ln-toggle") === "open" && a.menuEl.setAttribute("data-ln-toggle", "close"), s && a.addLanguage(s);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(u) {
      if (Ct(u)) return;
      const l = u.target.closest("button");
      if (!l || !a.badgesEl.contains(l)) return;
      const s = l.closest("[data-ln-translations-lang]"), m = s ? s.getAttribute("data-ln-translations-lang") : null;
      m && (u.preventDefault(), u.stopPropagation(), a.removeLanguage(m));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(u) {
      u.detail && u.detail.lang && a.addLanguage(u.detail.lang, u.detail.values);
    }, this._onRequestRemove = function(u) {
      u.detail && u.detail.lang && a.removeLanguage(u.detail.lang);
    }, f.addEventListener("ln-translations:request-add", this._onRequestAdd), f.addEventListener("ln-translations:request-remove", this._onRequestRemove), this._onFill = function(u) {
      if (u.target !== a.dom || (a._clearLanguages(), !u.detail)) return;
      const l = jn(u.detail.trans);
      for (const s of Object.keys(l))
        a.addLanguage(s, l[s]);
    }, f.addEventListener("ln-fill", this._onFill), this._detectExisting(), this;
  }
  p.prototype._applyDefaultLangToWrapper = function(f) {
    if (!this.defaultLang || !f) return;
    const a = f.querySelectorAll("input:not([data-ln-translatable-lang]), textarea:not([data-ln-translatable-lang]), select:not([data-ln-translatable-lang])");
    for (const u of a)
      u.setAttribute("data-ln-translatable-lang", this.defaultLang), this._flaggedOriginals.add(u);
  }, p.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const f = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const a of f)
      this._applyDefaultLangToWrapper(a);
  }, p.prototype._cloneForWrapper = function(f, a, u) {
    if (!f || !a || f.querySelector('[data-ln-translatable-lang="' + a + '"]')) return;
    const l = f.getAttribute("data-ln-translatable"), s = f.getAttribute("data-ln-translations-prefix") || "", m = f.querySelector('[data-ln-translatable-lang="' + this.defaultLang + '"]') || f.querySelector("input, textarea, select");
    if (!m) return;
    const _ = Ie(a, this.locales, this.locale), b = this.dict && this.dict.placeholder || this.placeholderLabel, g = Bo(b, _), h = m.cloneNode(m.tagName === "SELECT");
    h.name = Fo(l, a, s), h.value = u ? zo(u, l, s) : "", h.removeAttribute("id"), "placeholder" in h && (h.placeholder = g), h.setAttribute("aria-label", g), h.setAttribute("data-ln-translatable-lang", a);
    const o = f.querySelectorAll("[data-ln-translatable-lang]"), i = o.length > 0 ? o[o.length - 1] : m;
    i.parentNode.insertBefore(h, i.nextSibling), this._clonedFields.add(h);
  }, p.prototype._syncWrapper = function(f) {
    if (f) {
      this._applyDefaultLangToWrapper(f);
      for (const a of this.activeLanguages)
        this._cloneForWrapper(f, a, null);
    }
  }, p.prototype._onSubtreeChange = function(f) {
    if (!(!f || !f.addedNodes || !f.addedNodes.length))
      for (let a = 0; a < f.addedNodes.length; a++) {
        const u = f.addedNodes[a];
        if (u.nodeType === 1 && (u.matches && u.matches("[data-ln-translatable]") && this._syncWrapper(u), u.querySelectorAll)) {
          const l = u.querySelectorAll("[data-ln-translatable]");
          for (let s = 0; s < l.length; s++)
            this._syncWrapper(l[s]);
        }
      }
  }, p.prototype._detectExisting = function() {
    const f = this.dom.querySelectorAll("[data-ln-translatable-lang]");
    for (const a of f) {
      const u = a.getAttribute("data-ln-translatable-lang");
      u && u !== this.defaultLang && this.activeLanguages.add(u);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, p.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const f = Ho(this.locales, this.activeLanguages, this.defaultLang);
    for (let u = 0; u < f.length; u++) {
      const [l, s] = f[u], m = tt(this.dom, "ln-translations-menu-item") || ue("ln-translations-menu-item", "ln-translations");
      if (!m) return;
      const _ = m.querySelector("[data-ln-translations-lang]");
      _ && (_.setAttribute("data-ln-translations-lang", l), _.textContent = s, this.menuEl.appendChild(m));
    }
    const a = this.dom.querySelector("[data-ln-translations-add]");
    a && (this._triggerHiddenSnapshots.has(a) || this._triggerHiddenSnapshots.set(a, a.hidden), a.hidden = f.length === 0);
  }, p.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const f = this, a = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(u) {
      const l = tt(f.dom, "ln-translations-badge") || ue("ln-translations-badge", "ln-translations");
      if (!l) return;
      const s = l.querySelector("[data-ln-translations-lang]");
      if (!s) return;
      s.setAttribute("data-ln-translations-lang", u);
      const m = Ie(u, f.locales, f.locale), _ = s.querySelector("span");
      _ && (_.textContent = m);
      const b = s.querySelector("button");
      b && b.setAttribute("aria-label", Uo(a, m)), f.badgesEl.appendChild(l);
    });
  }, p.prototype._removeLanguageFields = function(f) {
    const a = this.dom.querySelectorAll('[data-ln-translatable-lang="' + f + '"]');
    for (const u of a)
      this._clonedFields.delete(u), u.parentNode.removeChild(u);
    this.activeLanguages.delete(f);
  }, p.prototype._clearLanguages = function() {
    for (const f of Array.from(this.activeLanguages))
      this._removeLanguageFields(f);
    this._updateDropdown(), this._updateBadges();
  }, p.prototype.addLanguage = function(f, a) {
    if (!f || f === this.defaultLang || this.activeLanguages.has(f)) return;
    const u = Ie(f, this.locales, this.locale);
    if (K(this.dom, "ln-translations:before-add", {
      target: this.dom,
      lang: f,
      langName: u
    }).defaultPrevented) return;
    this.activeLanguages.add(f), a = a || {};
    const s = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const m of s)
      this._cloneForWrapper(m, f, a);
    this._updateDropdown(), this._updateBadges(), x(this.dom, "ln-translations:added", {
      target: this.dom,
      lang: f,
      langName: u
    });
  }, p.prototype.sync = function() {
    const f = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const a of f)
      this._syncWrapper(a);
  }, p.prototype.removeLanguage = function(f) {
    !f || f === this.defaultLang || !this.activeLanguages.has(f) || K(this.dom, "ln-translations:before-remove", {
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
  }, U(t, e, p, "ln-translations", {
    attributes: n,
    onSubtreeChange: function(f, a) {
      f[e] && f[e]._onSubtreeChange(a);
    }
  });
})();
const Ko = "ln-autosave:", jo = 1e3;
function Wo(t, e) {
  return e ? Ko + (t || "") + ":" + e : null;
}
function Vo(t, e = jo) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ln-autosave", e = "lnAutosave", n = "data-ln-autosave-clear", d = "data-ln-autosave-debounce-input", p = '[data-ln-autosave-exclude], input[type="password"]';
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ln-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ln-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ln-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function a(l) {
    const s = l.tagName;
    return s === "INPUT" || s === "TEXTAREA" || s === "SELECT";
  }
  function u(l) {
    const m = l.getAttribute(t) || l.id, _ = Wo(window.location.pathname, m);
    if (!_) {
      console.warn("ln-autosave: form needs an id or data-ln-autosave value", l);
      return;
    }
    this.dom = l, this.key = _;
    let b = null;
    function g() {
      const r = Ze(l, { exclude: p });
      try {
        localStorage.setItem(_, JSON.stringify(r));
      } catch {
        return;
      }
      x(l, "ln-autosave:saved", { target: l, data: r });
    }
    function h() {
      let r;
      try {
        r = localStorage.getItem(_);
      } catch {
        return;
      }
      if (!r) return;
      let c;
      try {
        c = JSON.parse(r);
      } catch {
        return;
      }
      if (K(l, "ln-autosave:before-restore", { target: l, data: c }).defaultPrevented) return;
      const T = tn(l, c);
      for (let C = 0; C < T.length; C++)
        T[C].dispatchEvent(new Event("input", { bubbles: !0 })), T[C].dispatchEvent(new Event("change", { bubbles: !0 }));
      x(l, "ln-autosave:restored", { target: l, data: c });
    }
    function o() {
      try {
        localStorage.removeItem(_);
      } catch {
        return;
      }
      x(l, "ln-autosave:cleared", { target: l });
    }
    this._onFocusout = function(r) {
      const c = r.target;
      a(c) && c.name && !c.matches(p) && g();
    }, this._onChange = function(r) {
      const c = r.target;
      a(c) && c.name && !c.matches(p) && g();
    }, this._onSubmit = function() {
      o();
    }, this._onReset = function() {
      o();
    }, this._onClearClick = function(r) {
      r.target.closest("[" + n + "]") && o();
    }, l.addEventListener("focusout", this._onFocusout), l.addEventListener("change", this._onChange), l.addEventListener("submit", this._onSubmit), l.addEventListener("reset", this._onReset), l.addEventListener("click", this._onClearClick);
    const i = Vo(l.getAttribute(d));
    return i > 0 && (this._onInput = function(r) {
      const c = r.target;
      !a(c) || !c.name || c.matches(p) || (b !== null && clearTimeout(b), b = setTimeout(g, i));
    }, l.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return b;
    }, h(), this;
  }
  u.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const l = this._getInputTimer();
        l !== null && clearTimeout(l);
      }
      delete this.dom[e];
    }
  }, U(t, e, u, "ln-autosave", {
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
  }, d = {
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
  let u = 0;
  function l(r) {
    return !!(p[r] || f[r] || a[r] || r === "link");
  }
  function s(r) {
    this.dom = r;
    const c = this;
    if (this._textarea = r.querySelector("textarea"), !this._textarea)
      return console.warn("[ln-editor] No <textarea> found inside", r), this;
    const y = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ln-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ln-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), y && this._surface.setAttribute("data-placeholder", y);
    const T = this._textarea.id;
    if (T) {
      const A = r.querySelector('label[for="' + T + '"]');
      A && (A.id || (A.id = T + "-label"), this._surface.setAttribute("aria-labelledby", A.id));
    }
    this._surface.id = T ? T + "-surface" : "ln-editor-surface-" + ++u;
    const C = this._textarea.value.trim();
    C && (this._surface.innerHTML = C);
    const E = r.querySelector('[role="toolbar"]');
    if (E && E.nextSibling ? r.insertBefore(this._surface, E.nextSibling) : r.appendChild(this._surface), E) {
      E.setAttribute("aria-controls", this._surface.id);
      const A = E.querySelectorAll("[data-ln-editor-action]");
      for (let w = 0; w < A.length; w++) {
        const S = A[w].getAttribute("data-ln-editor-action");
        l(S) && A[w].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      c._syncToTextarea(), x(c.dom, "ln-editor:changed", {
        html: c._textarea.value,
        target: c.dom
      });
    }, this._onMousedownToolbar = function(A) {
      A.target.closest("[data-ln-editor-action]") && A.preventDefault();
    }, this._onClickToolbar = function(A) {
      const w = A.target.closest("[data-ln-editor-action]");
      if (!w) return;
      const S = w.getAttribute("data-ln-editor-action");
      c._execAction(S);
    }, this._onPaste = function(A) {
      b(c, A);
    }, this._onKeydown = function(A) {
      o(c, A);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      c._rafSelection || (c._rafSelection = requestAnimationFrame(function() {
        c._rafSelection = null, document.contains(c._surface) && c._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      c._listeningSelection || (c._listeningSelection = !0, document.addEventListener("selectionchange", c._onSelectionChange));
    }, this._detachSelection = function() {
      c._listeningSelection && (c._listeningSelection = !1, document.removeEventListener("selectionchange", c._onSelectionChange)), c._rafSelection && (cancelAnimationFrame(c._rafSelection), c._rafSelection = null);
    }, this._onFocus = function() {
      c._attachSelection(), c._updateActiveStates(), x(c.dom, "ln-editor:focus", { target: c.dom });
    }, this._onBlur = function() {
      c._detachSelection(), c._syncToTextarea(), x(c.dom, "ln-editor:blur", { target: c.dom });
    }, this._onTextareaInput = function() {
      c._surface.innerHTML !== c._textarea.value && (c._surface.innerHTML = c._textarea.value, x(c.dom, "ln-editor:changed", {
        html: c._textarea.value,
        target: c.dom
      }));
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), E && (E.addEventListener("mousedown", this._onMousedownToolbar), E.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(A) {
      const w = A.detail && A.detail.html;
      w !== void 0 && (c._surface.innerHTML = w, c._syncToTextarea(), x(c.dom, "ln-editor:changed", {
        html: c._textarea.value,
        target: c.dom
      }));
    }, r.addEventListener("ln-editor:set-content", this._onSetContent);
    const v = this._textarea.form;
    return v && (this._onFormReset = function() {
      setTimeout(function() {
        c._surface.innerHTML = c._textarea.value, x(r, "ln-editor:changed", {
          html: c._textarea.value,
          target: r
        });
      }, 0);
    }, v.addEventListener("reset", this._onFormReset)), this;
  }
  s.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, s.prototype._execAction = function(r) {
    if (!(!r || K(this.dom, "ln-editor:before-change", {
      action: r,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), p[r])
        document.execCommand(p[r], !1, null);
      else if (f[r]) {
        const y = f[r], T = m(this._surface);
        T && T.toLowerCase() === y ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + y + ">");
      } else a[r] ? document.execCommand(a[r], !1, null) : r === "link" ? i(this) : r === "unlink" ? document.execCommand("unlink", !1, null) : r === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, s.prototype._updateActiveStates = function() {
    const r = this.dom.querySelector('[role="toolbar"]');
    if (!r) return;
    const c = window.getSelection();
    if (!c || c.rangeCount === 0) return;
    const y = c.anchorNode;
    if (!y || !this._surface.contains(y)) return;
    const T = r.querySelectorAll("[data-ln-editor-action]");
    for (let C = 0; C < T.length; C++) {
      const E = T[C], v = E.getAttribute("data-ln-editor-action");
      let A = !1;
      if (p[v])
        try {
          A = document.queryCommandState(p[v]);
        } catch {
        }
      else if (f[v]) {
        const w = m(this._surface);
        A = w && w.toLowerCase() === f[v];
      } else if (a[v])
        try {
          A = document.queryCommandState(a[v]);
        } catch {
        }
      else v === "link" && (A = !!_(c.anchorNode, "A", this._surface));
      if (l(v)) {
        const w = String(A);
        E.getAttribute("aria-pressed") !== w && E.setAttribute("aria-pressed", w);
      }
      A ? E.classList.contains("ln-editor-active") || E.classList.add("ln-editor-active") : E.classList.contains("ln-editor-active") && E.classList.remove("ln-editor-active");
    }
  }, s.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, s.prototype.setHTML = function(r) {
    this._surface && (this._surface.innerHTML = r, this._syncToTextarea(), x(this.dom, "ln-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const r = this.dom.querySelector('[role="toolbar"]');
    r && (r.removeEventListener("mousedown", this._onMousedownToolbar), r.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ln-editor:set-content", this._onSetContent);
    const c = this._textarea ? this._textarea.form : null;
    if (c && this._onFormReset && c.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ln-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const y = this.dom.querySelector(".ln-editor__link-popover");
      y && y.remove();
    }
    delete this.dom[e];
  };
  function m(r) {
    const c = window.getSelection();
    if (!c || c.rangeCount === 0) return null;
    let y = c.anchorNode;
    if (!y) return null;
    for (; y && y !== r; ) {
      if (y.nodeType === 1) {
        const T = y.tagName;
        if (T === "H2" || T === "H3" || T === "H4" || T === "BLOCKQUOTE" || T === "PRE" || T === "P")
          return T;
      }
      y = y.parentNode;
    }
    return null;
  }
  function _(r, c, y) {
    for (; r && r !== y; ) {
      if (r.nodeType === 1 && r.tagName === c)
        return r;
      r = r.parentNode;
    }
    return null;
  }
  function b(r, c) {
    c.preventDefault();
    let y = "";
    if (c.clipboardData && (y = c.clipboardData.getData("text/html"), !y)) {
      const C = c.clipboardData.getData("text/plain");
      C && (y = C.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), y = "<p>" + y + "</p>");
    }
    if (!y) return;
    const T = g(y);
    T && document.execCommand("insertHTML", !1, T);
  }
  function g(r) {
    const c = document.createElement("div");
    return c.innerHTML = r, h(c), c.innerHTML;
  }
  function h(r) {
    const c = Array.from(r.childNodes);
    for (let y = 0; y < c.length; y++) {
      const T = c[y];
      if (T.nodeType !== 3) {
        if (T.nodeType !== 1) {
          r.removeChild(T);
          continue;
        }
        if (d[T.tagName]) {
          const C = Array.from(T.attributes);
          for (let E = 0; E < C.length; E++) {
            const v = C[E].name;
            if (T.tagName === "A" && v === "href") {
              const A = T.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(A) || T.removeAttribute("href");
            } else
              T.removeAttribute(v);
          }
          T.tagName === "A" && T.setAttribute("rel", "noopener noreferrer"), h(T);
        } else {
          for (; T.firstChild; )
            r.insertBefore(T.firstChild, T);
          r.removeChild(T);
        }
      }
    }
  }
  function o(r, c) {
    if (!(c.ctrlKey || c.metaKey)) return;
    let y = null;
    switch (c.key.toLowerCase()) {
      case "b":
        y = "bold";
        break;
      case "i":
        y = "italic";
        break;
      case "u":
        y = "underline";
        break;
      case "k":
        y = "link";
        break;
    }
    y && (c.preventDefault(), r._execAction(y));
  }
  function i(r) {
    const c = window.getSelection();
    if (!c || c.rangeCount === 0) return;
    const y = _(c.anchorNode, "A", r._surface), T = c.getRangeAt(0).cloneRange();
    r._closeLinkPopover && r._closeLinkPopover();
    const C = tt(r.dom, "ln-editor-link-popover", "ln-editor");
    if (!C) return;
    const E = C.firstElementChild;
    if (!E) return;
    const v = E.querySelector('input[type="url"]'), A = E.querySelector('[data-ln-editor-action="confirm-link"]'), w = E.querySelector('[data-ln-editor-action="cancel-link"]');
    y && (v.value = y.getAttribute("href") || "");
    const S = r.dom.querySelector('[role="toolbar"]');
    S ? S.after(E) : r.dom.insertBefore(E, r._surface), v.focus();
    function k() {
      const F = window.getSelection();
      F.removeAllRanges(), F.addRange(T);
    }
    function I() {
      document.removeEventListener("mousedown", M), r._closeLinkPopover = null, E.remove();
    }
    function q() {
      const F = v.value.trim();
      if (I(), k(), r._surface.focus(), F)
        if (y)
          y.setAttribute("href", F), y.setAttribute("rel", "noopener noreferrer"), r._syncToTextarea(), x(r.dom, "ln-editor:changed", {
            html: r._textarea.value,
            target: r.dom
          });
        else {
          document.execCommand("createLink", !1, F);
          const H = window.getSelection();
          if (H && H.anchorNode) {
            const z = _(H.anchorNode, "A", r._surface);
            z && (z.setAttribute("rel", "noopener noreferrer"), r._syncToTextarea());
          }
        }
      else y && document.execCommand("unlink", !1, null);
    }
    function R() {
      I(), k(), r._surface.focus();
    }
    function N() {
      I();
    }
    function M(F) {
      const H = r.dom.contains(F.target) && F.target.closest('[data-ln-editor-action="link"]');
      !E.contains(F.target) && !H && N();
    }
    r._closeLinkPopover = I, A.addEventListener("click", q), w.addEventListener("click", R), v.addEventListener("keydown", function(F) {
      F.key === "Enter" ? (F.preventDefault(), q()) : F.key === "Escape" && (F.preventDefault(), R());
    }), document.addEventListener("mousedown", M);
  }
  U(t, e, s, "ln-editor", {
    attributes: n
  });
})();
(function() {
  const t = "lnFill";
  if (window[t] !== void 0) return;
  const e = { lnFillForm: !0, lnFillStore: !0 };
  function n(p) {
    const f = {}, a = p.dataset;
    for (const u in a) {
      if (!u.startsWith("lnFill") || e[u]) continue;
      const l = u.slice(6);
      l && (f[l.charAt(0).toLowerCase() + l.slice(1)] = a[u]);
    }
    return f;
  }
  function d(p, f) {
    const a = window.CSS && CSS.escape ? CSS.escape(f) : f, u = document.querySelectorAll('[data-ln-fill-id="' + a + '"]');
    if (u.length === 0) return null;
    for (let l = 0; l < u.length; l++) {
      const s = u[l].getAttribute("data-ln-fill-form");
      if (s) {
        const m = document.getElementById(s);
        if (m && p.contains(m)) return u[l];
      }
    }
    return u[0];
  }
  document.addEventListener("click", function(p) {
    if (p.ctrlKey || p.metaKey || p.button === 1) return;
    const f = p.target.closest("[data-ln-fill-form]");
    if (!f) return;
    const a = f.getAttribute("data-ln-fill-form"), u = document.getElementById(a);
    if (!u) return;
    const l = n(f), s = Object.keys(l).length > 0;
    window.lnCore.lnFill(u, s ? l : null);
  }), document.addEventListener("ln-fill:request", function(p) {
    const f = p.detail;
    if (!f) return;
    const a = p.target, u = f.id;
    if (u == null) {
      window.lnCore.lnFill(a, null);
      return;
    }
    const l = d(a, u);
    if (!l) return;
    const s = n(l);
    window.lnCore.lnFill(a, s);
  }), window[t] = !0;
})();
function $o(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", d = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${d}+`, "g"), n).replace(new RegExp(`^${d}+|${d}+$`, "g"), "");
}
(function() {
  const t = "data-ln-slug-from", e = "lnSlug";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-slug-from": { prop: "sourceName", type: "string", read: W, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, d = Q(n), p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function f(a) {
    if (a.tagName !== "INPUT")
      return console.warn("[ln-slug] Can only be applied to <input>, got:", a.tagName), this;
    const u = a.form;
    if (!u)
      return console.warn("[ln-slug] Slug input is not inside a <form>:", a), this;
    G(this, a, d);
    const l = u.elements[this.sourceName];
    if (!l)
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" not found in form:', a), this;
    if (typeof l.addEventListener != "function")
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', a), this;
    this.dom = a, this.form = u, this.source = l, this._pristine = a.value === "", this._mirroring = !1;
    const s = this;
    return en(a, p, {
      get: function() {
        return p.get.call(a);
      },
      set: function(m) {
        p.set.call(a, m), s._mirroring || (s._pristine = m === "" || m === null || m === void 0);
      }
    }), this._onSource = function() {
      s._pristine && s._mirror();
    }, this._onSlug = function() {
      s._mirroring || (s._pristine = s.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        s._pristine = s.dom.value === "";
      }, 0);
    }, l.addEventListener("input", this._onSource), a.addEventListener("input", this._onSlug), u.addEventListener("reset", this._onFormReset), this._pristine && l.value && l.value.trim() !== "" && this._mirror(), this;
  }
  f.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = $o(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", p), delete this.dom[e]);
  }, U(t, e, f, "ln-slug", {
    attributes: n
  });
})();
function Go(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), d = t.getTime(), p = Math.floor((d - n) / 1e3), f = Math.abs(p);
  return f < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : f < 60 ? { value: p, unit: "second", isOlderThanMonth: !1 } : f < 3600 ? { value: Math.round(p / 60), unit: "minute", isOlderThanMonth: !1 } : f < 86400 ? { value: Math.round(p / 3600), unit: "hour", isOlderThanMonth: !1 } : f < 604800 ? { value: Math.round(p / 86400), unit: "day", isOlderThanMonth: !1 } : f < 2592e3 ? { value: Math.round(p / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(p / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function ae(t, e, n = /* @__PURE__ */ new Date()) {
  switch (t) {
    case "full":
      return { dateStyle: "long", timeStyle: "short" };
    case "date":
      return { dateStyle: "medium" };
    case "time":
      return { timeStyle: "short" };
    case "short":
    default: {
      const d = { month: "short", day: "numeric" };
      return e && e.getFullYear() !== n.getFullYear() && (d.year = "numeric"), d;
    }
  }
}
(function() {
  const t = "data-ln-time", e = "lnTime";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: v, description: "Time format style preset or activator" },
    "data-ln-time-locale": { type: "string", effect: v, description: "BCP 47 language tag override for time formatting" }
  }, d = {}, p = {};
  function f(S) {
    return S.getAttribute("data-ln-time-locale") || J(S);
  }
  function a(S, k) {
    const I = (S || "") + "|" + JSON.stringify(k);
    return d[I] || (d[I] = new Intl.DateTimeFormat(S, k)), d[I];
  }
  function u(S) {
    const k = S || "";
    return p[k] || (p[k] = new Intl.RelativeTimeFormat(S, { numeric: "auto", style: "narrow" })), p[k];
  }
  const l = /* @__PURE__ */ new Set();
  let s = null;
  function m() {
    s || (s = setInterval(b, 6e4));
  }
  function _() {
    s && (clearInterval(s), s = null);
  }
  function b() {
    for (const S of l) {
      if (!document.body.contains(S.dom)) {
        l.delete(S);
        continue;
      }
      c(S);
    }
    l.size === 0 && _();
  }
  function g(S, k) {
    const I = Et(k), q = (k || "").toLowerCase().split("-")[0], R = a(k, ae("full", S)), N = R.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (I && N !== q && I.monthsLong) {
      const M = I.monthsLong[S.getMonth()], F = S.getDate(), H = S.getFullYear(), z = String(S.getHours()).padStart(2, "0"), V = String(S.getMinutes()).padStart(2, "0");
      return `${F} ${M} ${H}, ${z}:${V}`;
    }
    return R.format(S);
  }
  function h(S, k) {
    const I = ae("short", S), q = Et(k), R = (k || "").toLowerCase().split("-")[0], N = a(k, I), M = N.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (q && M !== R && q.monthsShort) {
      const F = q.monthsShort[S.getMonth()], H = S.getDate(), z = I.year ? " " + S.getFullYear() : "";
      return `${H} ${F}${z}`;
    }
    return N.format(S);
  }
  function o(S, k) {
    return a(k, ae("date", S)).format(S);
  }
  function i(S, k) {
    return a(k, ae("time", S)).format(S);
  }
  function r(S, k) {
    const I = Go(S);
    return I.isOlderThanMonth ? h(S, k) : u(k).format(I.value, I.unit);
  }
  function c(S) {
    const k = S.dom.getAttribute("datetime");
    if (!k) return;
    const I = nt(k);
    if (!I) return;
    const q = S.dom.getAttribute(t) || "short", R = f(S.dom);
    let N;
    switch (q) {
      case "relative":
        N = r(I, R);
        break;
      case "full":
        N = g(I, R);
        break;
      case "date":
        N = o(I, R);
        break;
      case "time":
        N = i(I, R);
        break;
      default:
        N = h(I, R);
        break;
    }
    S._formattedText = N, S.dom.textContent !== N && (S.dom.textContent = N), q !== "full" && (S.dom.title = g(I, R));
  }
  const y = /* @__PURE__ */ new Set();
  let T = !1;
  function C() {
    Ut(), !T && (T = !0, document.addEventListener("ln-core:locale-change", function() {
      y.forEach(function(S) {
        c(S);
      });
    }));
  }
  function E(S) {
    return this.dom = S, y.add(this), C(), c(this), S.getAttribute(t) === "relative" && (l.add(this), m()), this;
  }
  E.prototype.render = function() {
    c(this);
  }, E.prototype.destroy = function() {
    y.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), l.delete(this), l.size === 0 && _(), delete this.dom[e];
  };
  function v(S) {
    const k = S[e];
    if (!k) return;
    S.getAttribute(t) === "relative" ? (l.add(k), m()) : (l.delete(k), l.size === 0 && _()), c(k);
  }
  function A(S) {
    S.nodeType === 1 && S.hasAttribute && S.hasAttribute(t) && S[e] && c(S[e]);
  }
  function w(S) {
    const k = S[e];
    k && S.textContent !== k._formattedText && c(k);
  }
  U(t, e, E, "ln-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: v,
    onSubtreeChange: w,
    onInit: A
  });
})();
function Qo(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: d, direction: p } = e, f = p === "desc", a = t.map((l) => l ? l[d] : void 0), u = ge(a);
  return [...t].sort((l, s) => {
    const m = l ? l[d] : void 0, _ = s ? s[d] : void 0, b = _e(m, _, u, n);
    return f ? -b : b;
  });
}
function er(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((d) => Array.isArray(e[d]) && e[d].length > 0);
  return n.length ? t.filter((d) => d ? n.every((p) => hn(d[p], e[p])) : !1) : t;
}
function Xo(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const d = je(e);
  return d.length ? t.filter((p) => p ? d.every(
    (f) => n.some((a) => {
      const u = p[a];
      return u != null && xi(String(u), [f]);
    })
  ) : !1) : t;
}
function Jo(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const d = t.map((f) => f && f[e] != null ? parseFloat(f[e]) : NaN).filter((f) => Number.isFinite(f)), p = d.reduce((f, a) => f + a, 0);
  return n === "sum" ? p : n === "avg" && d.length ? p / d.length : 0;
}
function Yo(t, e = {}, n = [], d) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const p = t.length;
  let f = t;
  e.filters && (f = er(f, e.filters)), e.search && (f = Xo(f, e.search, n));
  const a = f.length;
  if (e.sort && (f = Qo(f, e.sort, d)), e.offset || e.limit) {
    const u = e.offset || 0, l = e.limit || f.length;
    f = f.slice(u, u + l);
  }
  return { records: f, total: p, filtered: a };
}
function Zo(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const d = { ...n };
    for (const [p, f] of Object.entries(e))
      if (typeof f == "function")
        try {
          d[p] = f(n);
        } catch {
          d[p] = void 0;
        }
    return d;
  });
}
function ts(t, e, n, d = "_meta") {
  if (!Array.isArray(t) || !t.includes(d)) return !0;
  for (const p of Object.keys(e || {})) {
    if (!t.includes(p)) return !0;
    const f = e[p] && e[p].indexes || [], a = n && n[p] || [];
    if (f.some((u) => !a.includes(u))) return !0;
  }
  return !1;
}
function es(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function ns(t) {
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
  function n(L, D, O) {
    const B = L.getAttribute(D);
    if (B === "never" || B === "-1") return -1;
    const P = parseInt(B, 10);
    return isNaN(P) ? O : P;
  }
  const d = {
    "data-ln-data-store": { type: "marker", effect: vn, description: "Identifies the element as a data-store definition container" },
    "data-ln-data-store-indexes": { type: "list", effect: vn, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ln-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ln-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ln-data-store-search-fields": { prop: "_searchFields", type: "list", read: sn, description: "Record fields to index for client-side search" },
    "data-ln-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: wt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ln-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, p = Q(d), f = "ln_app_cache", a = "_meta", u = "1.0";
  let l = null, s = null;
  const m = {};
  function _(L) {
    L && L.name === "QuotaExceededError" && x(document, "ln-data-store:quota-exceeded", { error: L });
  }
  function b() {
    const L = {};
    for (const D of document.querySelectorAll(`[${t}]`)) {
      const O = D.id;
      if (O) {
        const B = D.getAttribute("data-ln-data-store-indexes") || "";
        L[O] = {
          indexes: B.split(",").map((P) => P.trim()).filter(Boolean)
        };
      }
    }
    return L;
  }
  function g() {
    return s || (s = new Promise((L) => {
      if (typeof indexedDB > "u")
        return console.warn("[ln-data-store] IndexedDB is not available in this environment"), L(null);
      const D = b(), O = Object.keys(D), B = indexedDB.open(f);
      B.onerror = () => {
        console.warn("[ln-data-store] IndexedDB open failed"), L(null);
      }, B.onsuccess = (P) => {
        const j = P.target.result, $ = Array.from(j.objectStoreNames), X = O.filter((dt) => $.includes(dt));
        let it = {};
        if (X.length > 0) {
          const dt = j.transaction(X, "readonly");
          for (const ct of X)
            it[ct] = Array.from(dt.objectStore(ct).indexNames);
        }
        if (!ts($, D, it, a))
          return h(j), l = j, L(j);
        const hr = j.version;
        j.close();
        const ne = indexedDB.open(f, hr + 1);
        let It = !1, qt = null;
        ne.onblocked = () => {
          console.warn("[ln-data-store] Database upgrade blocked — waiting for other tabs to close connection"), x(document, "ln-data-store:blocked", { db: f }), qt || (qt = setTimeout(() => {
            It || (console.warn("[ln-data-store] Database upgrade timed out while blocked"), It = !0, s = null, L(null));
          }, 5e3));
        }, ne.onerror = () => {
          It || (qt && clearTimeout(qt), It = !0, s = null, console.warn("[ln-data-store] Database upgrade failed"), L(null));
        }, ne.onupgradeneeded = (dt) => {
          const ct = dt.target.result, pr = dt.target.transaction;
          ct.objectStoreNames.contains(a) || ct.createObjectStore(a, { keyPath: "key" });
          for (const Ht of O)
            if (ct.objectStoreNames.contains(Ht)) {
              const ie = pr.objectStore(Ht);
              for (const Rt of D[Ht].indexes)
                ie.indexNames.contains(Rt) || ie.createIndex(Rt, Rt, { unique: !1 });
            } else {
              const ie = ct.createObjectStore(Ht, { keyPath: "id" });
              for (const Rt of D[Ht].indexes)
                ie.createIndex(Rt, Rt, { unique: !1 });
            }
        }, ne.onsuccess = (dt) => {
          if (It) {
            dt.target.result && dt.target.result.close();
            return;
          }
          qt && clearTimeout(qt), It = !0;
          const ct = dt.target.result;
          h(ct), l = ct, L(ct);
        };
      };
    }), s);
  }
  function h(L) {
    L.onversionchange = () => {
      L.close(), l = null, s = null;
    };
  }
  function o() {
    return l ? Promise.resolve(l) : (s = null, g());
  }
  async function i(L) {
    if (!Dt() || !L) return L;
    const D = { ...L }, O = D.id, B = await Mr(D);
    return !B || !B.encrypted ? L : {
      ...B,
      id: O
    };
  }
  async function r(L) {
    return !L || !L.encrypted || !Dt() ? L : Pr(L, { silent: !0 });
  }
  const c = (L, D) => o().then((O) => O ? O.transaction(L, D).objectStore(L) : null);
  function y(L) {
    return new Promise((D, O) => {
      L.onsuccess = () => D(L.result), L.onerror = () => {
        _(L.error), O(L.error);
      };
    });
  }
  const T = (L) => c(L, "readonly").then((D) => D ? y(D.getAll()) : []).then((D) => Dt() ? Promise.all(D.map((O) => r(O))) : D), C = (L) => {
    if (typeof L == "string" && L.trim() !== "" && !isNaN(Number(L))) return Number(L);
    if (typeof L == "number") return String(L);
  }, E = (L, D) => c(L, "readonly").then((O) => O ? y(O.get(D)).then((B) => {
    if (B !== void 0) return B;
    const P = C(D);
    return P === void 0 ? null : y(O.get(P));
  }) : null).then((O) => O ? r(O) : null), v = (L, D) => (Dt() ? i(D) : Promise.resolve(D)).then((B) => c(L, "readwrite").then((P) => P ? y(P.put(B)) : null)), A = (L, D) => c(L, "readwrite").then((O) => O ? y(O.delete(D)).then(() => {
    if (typeof D == "string" && D.trim() !== "" && !isNaN(Number(D)))
      return y(O.delete(Number(D)));
    if (typeof D == "number")
      return y(O.delete(String(D)));
  }) : null), w = (L) => c(L, "readwrite").then((D) => D ? y(D.clear()) : null), S = (L) => c(L, "readonly").then((D) => D ? y(D.count()) : 0), k = (L) => c(a, "readonly").then((D) => D ? y(D.get(L)) : null), I = (L, D) => c(a, "readwrite").then((O) => {
    if (O)
      return D.key = L, y(O.put(D));
  });
  function q(L) {
    return this.dom = L, this._name = L.id, this._name || console.warn("[ln-data-store] missing id — the store cannot be addressed", L), G(this, L, p), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._mutationChain = Promise.resolve(), m[this._name] = this, R(this), this.ready = ee(this), this;
  }
  function R(L) {
    L._handlers = {
      create: (D) => N(L, "create", D.detail, () => F(L, D.detail)),
      update: (D) => N(L, "update", D.detail, () => H(L, D.detail)),
      delete: (D) => N(L, "delete", D.detail, () => z(L, D.detail)),
      "bulk-delete": (D) => N(L, "bulk-delete", D.detail, () => V(L, D.detail)),
      "sync-failed": (D) => {
        L.isSyncing = !1, x(L.dom, "ln-data-store:sync-error", {
          store: L._name,
          error: D.detail && D.detail.error,
          status: D.detail && D.detail.status
        });
      }
    };
    for (const [D, O] of Object.entries(L._handlers))
      L.dom.addEventListener(`ln-data-store:request-${D}`, O);
  }
  function N(L, D, O, B) {
    const P = O && O.requestId;
    return L._mutationChain = L._mutationChain.then(() => L.ready).then(() => L._population).then(() => {
      if (L.initializationError) throw L.initializationError;
      return B();
    }).catch((j) => Y(L, D, P, j)), L._mutationChain;
  }
  function M(L) {
    return S(L._name).then((D) => (L.totalCount = D, L.hasCache = !0, L.isLoaded = !0, L.canServe = !0, I(L._name, {
      schema_version: u,
      last_synced_at: L.lastSyncedAt,
      has_cache: !0,
      record_count: L.totalCount
    })));
  }
  function F(L, { tempId: D, data: O = {}, requestId: B } = {}) {
    const P = { ...O, id: D };
    return v(L._name, P).then(() => M(L)).then(() => {
      x(L.dom, "ln-data-store:created", { store: L._name, record: P, tempId: D, requestId: B });
    });
  }
  function H(L, { id: D, data: O = {}, requestId: B } = {}) {
    return E(L._name, D).then((P) => {
      if (!P) throw new Error(`Record not found: ${D}`);
      const j = P.id, $ = { ...P, ...O, id: j }, X = O.id, it = X !== void 0 && X !== j;
      return (it ? sr(L._name, j, { ...$, id: X }) : v(L._name, $)).then(() => M(L)).then(() => {
        x(L.dom, "ln-data-store:updated", { store: L._name, record: it ? { ...$, id: X } : $, previous: P, requestId: B });
      });
    });
  }
  function z(L, { id: D, requestId: O } = {}) {
    return E(L._name, D).then((B) => {
      if (!B) {
        x(L.dom, "ln-data-store:deleted", { store: L._name, id: D, requestId: O, missing: !0 });
        return;
      }
      const P = B.id;
      return A(L._name, P).then(() => M(L)).then(() => {
        x(L.dom, "ln-data-store:deleted", { store: L._name, id: P, requestId: O });
      });
    });
  }
  function V(L, { ids: D = [], requestId: O } = {}) {
    return D.length ? Promise.all(D.map((B) => E(L._name, B))).then((B) => {
      const P = B.filter(Boolean).map((j) => j.id);
      return bn(L._name, P).then(() => M(L)).then(() => {
        x(L.dom, "ln-data-store:deleted", { store: L._name, ids: P, requestId: O });
      });
    }) : (x(L.dom, "ln-data-store:deleted", { store: L._name, ids: [], requestId: O }), Promise.resolve());
  }
  function Y(L, D, O, B) {
    console.error("[ln-data-store] " + D + " failed:", B), x(L.dom, "ln-data-store:mutation-error", {
      store: L._name,
      action: D,
      requestId: O,
      error: B
    });
  }
  function pt(L) {
    let D = null;
    const O = L.dom.getAttribute("data-ln-data-store-seed");
    if (O && (D = document.getElementById(O), !D))
      try {
        D = document.querySelector(O);
      } catch {
      }
    return D || (D = L.dom.querySelector('script[type="application/json"]') || L.dom.querySelector("script")), D && D.textContent ? ns(D.textContent) : null;
  }
  function ee(L) {
    const D = pt(L);
    return L._seedRecords = D, L._population = Promise.resolve(), D ? (L.lastSyncedAt = Math.floor(Date.now() / 1e3), L.totalCount = D.length, L.hasCache = !0, L.isLoaded = !0, L.canServe = !0, L.isInitialized = !0, setTimeout(() => {
      x(L.dom, "ln-data-store:ready", { store: L._name, count: L.totalCount, source: "seed" }), x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !0, lastSyncedAt: L.lastSyncedAt, count: L.totalCount, source: "seed" });
    }, 0), L._population = or(L, D), L._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : g().then((O) => {
      if (!O) throw new Error("IndexedDB is unavailable");
      return k(L._name);
    }).then((O) => {
      if (L.initializationError = null, O && O.schema_version === u)
        L.lastSyncedAt = O.last_synced_at || null, L.totalCount = O.record_count || 0, L.hasCache = O.has_cache === !0 || L.totalCount > 0, L.hasCache && (L.isLoaded = !0, L.canServe = !0, x(L.dom, "ln-data-store:ready", { store: L._name, count: L.totalCount, source: "cache" })), L.isInitialized = !0, x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: L.hasCache, lastSyncedAt: L.lastSyncedAt, count: L.totalCount });
      else {
        if (O && O.schema_version !== u)
          return w(L._name).then(() => I(L._name, { schema_version: u, last_synced_at: null, has_cache: !1, record_count: 0 })).then(() => {
            L.isInitialized = !0, L.hasCache = !1, x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !1, lastSyncedAt: null, count: 0 });
          });
        L.isInitialized = !0, L.hasCache = !1, x(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !1, lastSyncedAt: null, count: 0 });
      }
    }).catch((O) => (L.isInitialized = !0, L.isLoaded = !1, L.canServe = !1, L.hasCache = !1, L.isSyncing = !1, L.initializationError = O, x(L.dom, "ln-data-store:initialization-error", { store: L._name, error: O }), { ok: !1, error: O }));
  }
  function or(L, D) {
    return g().then((O) => {
      if (!O) throw new Error("IndexedDB is unavailable");
      return w(L._name).then(() => ye(L._name, D)).then(() => I(L._name, {
        schema_version: u,
        last_synced_at: L.lastSyncedAt,
        has_cache: !0,
        record_count: L.totalCount
      }));
    }).then(() => {
      L._seedRecords = null;
    });
  }
  function _n(L) {
    L.isSyncing = !0, x(L.dom, "ln-data-store:request-remote-sync", { since: L.lastSyncedAt });
  }
  function ye(L, D) {
    return o().then((O) => O ? (Dt() ? Promise.all(D.map((P) => i(P))) : Promise.resolve(D)).then((P) => new Promise((j, $) => {
      const X = O.transaction(L, "readwrite"), it = X.objectStore(L);
      P.forEach((xt) => it.put(xt)), X.oncomplete = () => j(), X.onerror = () => {
        _(X.error), $(X.error);
      };
    })) : void 0);
  }
  function bn(L, D) {
    return o().then((O) => {
      if (O)
        return new Promise((B, P) => {
          const j = O.transaction(L, "readwrite"), $ = j.objectStore(L);
          D.forEach((X) => {
            $.delete(X), typeof X == "string" && X.trim() !== "" && !isNaN(Number(X)) ? $.delete(Number(X)) : typeof X == "number" && $.delete(String(X));
          }), j.oncomplete = () => B(), j.onerror = () => P(j.error);
        });
    });
  }
  function sr(L, D, O) {
    return (Dt() ? i(O) : Promise.resolve(O)).then((P) => o().then((j) => {
      if (j)
        return new Promise(($, X) => {
          const it = j.transaction(L, "readwrite"), xt = it.objectStore(L);
          xt.put(P), xt.delete(D), it.oncomplete = () => $(), it.onerror = () => {
            _(it.error), X(it.error);
          };
        });
    }));
  }
  const ar = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function lr(L, D, O) {
    return Jo(L, D, O);
  }
  function ve(L, D) {
    return Zo(D, L.presenters && L.presenters.computed);
  }
  function cr(L, D, O) {
    return Yo(D, O, L._searchFields, ar);
  }
  const we = (L) => L._seedRecords ? Promise.resolve(L._seedRecords) : T(L._name), dr = (L, D) => {
    if (!L._seedRecords) return E(L._name, D);
    const O = C(D), B = L._seedRecords.find((P) => P.id === D) || (O === void 0 ? null : L._seedRecords.find((P) => P.id === O));
    return Promise.resolve(B || null);
  };
  function yn(L) {
    L._seedRecords = null, L._population = Promise.resolve();
  }
  q.prototype.getAll = function(L = {}) {
    const D = this;
    return we(D).then((O) => {
      const B = cr(D, O, L);
      return {
        data: ve(D, B.records),
        total: B.total,
        filtered: B.filtered
      };
    });
  }, q.prototype.getById = function(L) {
    return dr(this, L).then((D) => D ? ve(this, [D])[0] : null);
  }, q.prototype.count = function(L) {
    return !(L && Object.keys(L).length > 0) && !this._seedRecords ? S(this._name) : we(this).then((O) => er(O, L).length);
  }, q.prototype.aggregate = function(L, D) {
    return we(this).then((O) => lr(O, L, D));
  }, q.prototype.setPresenters = function(L) {
    this.presenters = L;
  }, Object.defineProperty(q.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), q.prototype.applySync = function(L, D, O, B) {
    B = B || {};
    const P = this;
    let j = P._population.then(() => o()).then(($) => {
      if (!$) throw new Error("IndexedDB unavailable");
    });
    return L.length > 0 && (j = j.then(() => ye(P._name, L))), D.length > 0 && (j = j.then(() => bn(P._name, D))), j.then(() => S(P._name)).then(($) => (P.totalCount = B.total !== void 0 ? B.total : $, P.hasCache = !0, I(P._name, {
      schema_version: u,
      last_synced_at: O,
      has_cache: !0,
      record_count: P.totalCount
    }))).then(() => {
      const $ = !P.isLoaded;
      return P.isLoaded = !0, P.canServe = !0, P.isSyncing = !1, P.lastSyncedAt = O, $ ? (x(P.dom, "ln-data-store:loaded", { store: P._name, count: P.totalCount, meta: B }), x(P.dom, "ln-data-store:ready", { store: P._name, count: P.totalCount, source: "server", meta: B })) : x(P.dom, "ln-data-store:synced", {
        store: P._name,
        added: L.length,
        deleted: D.length,
        changed: !0,
        meta: B
      }), { ok: !0 };
    }).catch(($) => {
      P.isSyncing = !1;
      const X = $ && $.message ? $.message : String($);
      return console.error("[ln-data-store] applySync failed:", $), x(P.dom, "ln-data-store:sync-error", {
        store: P._name,
        error: X
      }), es($);
    });
  }, q.prototype.applyQuery = function(L, D) {
    D = D || {};
    const O = this;
    let B = O._population.catch(() => {
    });
    return L.length > 0 && (B = B.then(() => ye(O._name, L))), B.then(() => S(O._name)).then((P) => (O.totalCount = D.total !== void 0 ? D.total : P, L.length > 0 && (O.canServe = !0), ve(O, L))).catch((P) => (console.error("[ln-data-store] applyQuery failed:", P), []));
  }, q.prototype.forceSync = function() {
    this.isSyncing || _n(this);
  }, q.prototype.fullReload = function() {
    const L = this;
    return L._population.catch(() => {
    }).then(() => w(L._name)).then(() => I(L._name, {
      schema_version: u,
      last_synced_at: null,
      has_cache: !1,
      record_count: 0
    })).then(() => {
      yn(L), L.isLoaded = !1, L.hasCache = !1, L.lastSyncedAt = null, L.totalCount = 0, _n(L);
    });
  }, q.prototype.destroy = function() {
    if (this._handlers) {
      for (const [L, D] of Object.entries(this._handlers))
        this.dom.removeEventListener(`ln-data-store:request-${L}`, D);
      this._handlers = null;
    }
    delete m[this._name], delete this.dom[e];
  };
  function ur() {
    return Promise.all(Object.values(m).map((L) => L._population.catch(() => {
    }))).then(() => o()).then((L) => {
      if (!L) return;
      const D = Array.from(L.objectStoreNames);
      return new Promise((O, B) => {
        const P = L.transaction(D, "readwrite");
        D.forEach((j) => P.objectStore(j).clear()), P.oncomplete = () => O(), P.onerror = () => B(P.error);
      });
    }).then(() => {
      Object.values(m).forEach((L) => {
        yn(L), L.isLoaded = !1, L.canServe = !1, L.isInitialized = !1, L.initializationError = null, L.hasCache = !1, L.isSyncing = !1, L.lastSyncedAt = null, L.totalCount = 0;
      });
    });
  }
  const fr = "data-ln-data-store-frozen";
  function vn(L, D) {
    L.setAttribute(fr, D);
  }
  U(t, e, q, "ln-data-store", {
    attributes: d
  }), window[e].clearAll = ur, window[e].init = window[e], window[e].setStorageKey = Ln, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.setStorageKey = Ln);
})();
const is = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function At(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const d = String(e);
    return n === 0 ? d.replace(/\/+$/, "") : d.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function rs(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, is);
  if (e && typeof e == "object")
    for (const p in e)
      e[p] !== void 0 && e[p] !== null && e[p] !== "" && (n[p] = e[p]);
  const d = new URLSearchParams();
  return t.search && d.append(n.search, t.search), t.offset != null && d.append(n.offset, t.offset), t.limit != null && d.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (d.append(n.sortField, t.sort.field), d.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((p) => {
    const f = t.filters[p];
    Array.isArray(f) && f.length > 0 && d.append(p, f.join(","));
  }), d.toString();
}
function os(t, e, n) {
  let d = At(t, e);
  return n && (d += (d.indexOf("?") !== -1 ? "&" : "?") + n), d;
}
function Wn(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ln-api-connector", e = "lnApiConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  function d(g) {
    const h = g[e];
    h && h.refreshConfig();
  }
  function p(g) {
    return g.getAttribute("data-ln-api-path") || g.getAttribute("data-ln-api-endpoint") || "";
  }
  const f = {
    "data-ln-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ln-api-base-url": { prop: "baseUrl", read: W, type: "string", fallback: "", effect: d, description: "Base URL endpoint for API requests" },
    "data-ln-api-path": { prop: "path", read: p, type: "string", fallback: "", effect: d, description: "Resource path appended to base URL" },
    "data-ln-api-endpoint": { read: p, type: "string", fallback: "", effect: d, description: "Alias for data-ln-api-path" },
    "data-ln-api-headers": { prop: "rawHeaders", read: W, type: "json", fallback: null, effect: d, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ln-api-param-offset": { effect: d, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ln-api-param-limit": { effect: d, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ln-api-param-search": { effect: d, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ln-api-param-sort-field": { effect: d, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ln-api-param-sort-dir": { effect: d, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ln-api-connector-query-debounce": { effect: d, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, a = Q(f);
  function u(g) {
    return g.ok ? g.status === 204 ? null : g.json() : g.json().catch(() => null).then((h) => {
      const o = new Error("HTTP " + g.status + ": " + g.statusText);
      throw o.status = g.status, o.data = h, o;
    });
  }
  const l = /* @__PURE__ */ new WeakMap();
  let s = 0;
  function m(g, h) {
    return !g || h == null ? g || "query" : (l.has(g) || l.set(g, ++s), "page:" + l.get(g) + ":" + h);
  }
  function _(g) {
    return this.dom = g, G(this, g, a), g[e] = this, g[n] = this, this.namespace = "ln-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, b(this), this;
  }
  _.prototype.refreshConfig = function() {
    const g = this.dom;
    this.credentials = "same-origin", this.headers = Zn(this.rawHeaders);
    const h = {}, o = g.getAttribute("data-ln-api-param-offset");
    o && (h.offset = o);
    const i = g.getAttribute("data-ln-api-param-limit");
    i && (h.limit = i);
    const r = g.getAttribute("data-ln-api-param-search");
    r && (h.search = r);
    const c = g.getAttribute("data-ln-api-param-sort-field");
    c && (h.sortField = c);
    const y = g.getAttribute("data-ln-api-param-sort-dir");
    y && (h.sortDir = y), this.paramKeys = h;
    const T = g.getAttribute("data-ln-api-connector-query-debounce");
    this.queryDebounce = T !== null ? +T : 200, x(this.dom, "ln-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, _.prototype._reqHeaders = function(g) {
    const h = Object.assign({}, this.headers);
    return !h.Accept && !h.accept && (h.Accept = "application/json"), !h["Content-Type"] && !h["content-type"] && (h["Content-Type"] = "application/json"), g && (h["X-Idempotency-Key"] = g), h;
  }, _.prototype.cancel = function(g) {
    return g && this._inflight.has(g) ? (this._inflight.get(g).abort(), this._inflight.delete(g), !0) : !1;
  }, _.prototype.fetchDelta = function(g, h) {
    const o = this;
    let i = At(o.baseUrl, o.path);
    g != null && g !== "" && (i += (i.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(g));
    const r = h || "sync";
    o._inflight.has(r) && o._inflight.get(r).abort();
    const c = new AbortController();
    return o._inflight.set(r, c), window.fetch(i, {
      method: "GET",
      headers: o._reqHeaders(),
      credentials: o.credentials,
      signal: c.signal
    }).then(u).finally(function() {
      o._inflight.get(r) === c && o._inflight.delete(r);
    });
  }, _.prototype.query = function(g, h) {
    const o = this, i = rs(g, o.paramKeys), r = os(o.baseUrl, o.path, i), c = m(h, g && g.offset);
    o._inflight.has(c) && o._inflight.get(c).abort();
    const y = new AbortController();
    return o._inflight.set(c, y), window.fetch(r, {
      method: "GET",
      headers: o._reqHeaders(),
      credentials: o.credentials,
      signal: y.signal
    }).then(u).finally(function() {
      o._inflight.get(c) === y && o._inflight.delete(c);
    });
  }, _.prototype.create = function(g, h, o) {
    const i = this;
    return window.fetch(At(i.baseUrl, h || i.path), {
      method: "POST",
      headers: i._reqHeaders(o),
      credentials: i.credentials,
      body: JSON.stringify(g)
    }).then(u);
  }, _.prototype.update = function(g, h, o, i, r) {
    const c = this;
    o != null && (h = Object.assign({}, h, { expected_version: o }));
    const y = i ? At(c.baseUrl, i) : At(c.baseUrl, c.path, g);
    return window.fetch(y, {
      method: "PUT",
      headers: c._reqHeaders(r),
      credentials: c.credentials,
      body: JSON.stringify(h)
    }).then(u);
  }, _.prototype.delete = function(g, h, o) {
    const i = this;
    return window.fetch(At(i.baseUrl, h || i.path, g), {
      method: "DELETE",
      headers: i._reqHeaders(o),
      credentials: i.credentials
    }).then(u);
  }, _.prototype.bulkDelete = function(g, h, o) {
    const i = this;
    return window.fetch(At(i.baseUrl, h || i.path, "bulk-delete"), {
      method: "DELETE",
      headers: i._reqHeaders(o),
      credentials: i.credentials,
      body: JSON.stringify({ ids: g })
    }).then(u);
  };
  function b(g) {
    g._handlers = {
      sync: function(h) {
        const o = h.detail || {}, i = o.meta && o.meta.targetEl ? o.meta.targetEl : null;
        g.fetchDelta(o.since, i).then(function(r) {
          x(g.dom, "ln-api-connector:fetched", { data: r, since: o.since, meta: o.meta || null });
        }).catch(function(r) {
          r && r.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "sync",
            error: r.message,
            status: r.status || 0,
            data: r.data || null,
            since: o.since,
            meta: o.meta || null
          });
        });
      },
      query: function(h) {
        const o = h.detail || {}, i = o.query || o, r = o.meta && o.meta.targetEl ? o.meta.targetEl : null, c = m(r, i.offset), y = g.queryDebounce;
        function T(E, v, A) {
          g.query(v, A).then(function(w) {
            const S = w || {};
            x(g.dom, "ln-api-connector:fetched", {
              data: S.data || (Array.isArray(S) ? S : []),
              total: S.total,
              filtered: S.filtered,
              offset: v.offset,
              queryGen: v.queryGen,
              meta: E.meta || null
            });
          }).catch(function(w) {
            w && w.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
              action: "query",
              error: w.message,
              status: w.status || 0,
              data: w.data || null,
              meta: E.meta || null
            });
          });
        }
        if (y === 0) {
          T(o, i, r);
          return;
        }
        g._queryTimers.has(c) && clearTimeout(g._queryTimers.get(c));
        const C = setTimeout(function() {
          g._queryTimers.delete(c), T(o, i, r);
        }, y);
        g._queryTimers.set(c, C);
      },
      cancel: function(h) {
        const o = h.detail || {}, i = o.meta && o.meta.targetEl ? o.meta.targetEl : o.targetEl || o.key;
        i && g.cancel(i);
      },
      create: function(h) {
        const o = h.detail || {};
        g.create(o.data, o.url, o.idempotencyKey).then(function(i) {
          const r = Wn(i);
          x(g.dom, "ln-api-connector:created", {
            record: r.record,
            tempId: o.tempId,
            message: r.message,
            meta: o.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "create",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            tempId: o.tempId,
            meta: o.meta || null
          });
        });
      },
      update: function(h) {
        const o = h.detail || {};
        g.update(o.id, o.data, o.expected_version, o.url, o.idempotencyKey).then(function(i) {
          const r = Wn(i);
          x(g.dom, "ln-api-connector:updated", {
            record: r.record,
            id: o.id,
            message: r.message,
            meta: o.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "update",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            id: o.id,
            conflictData: i.status === 409 ? i.data : null,
            meta: o.meta || null
          });
        });
      },
      delete: function(h) {
        const o = h.detail || {};
        g.delete(o.id, o.url, o.idempotencyKey).then(function(i) {
          const r = i && i.message ? i.message : null;
          x(g.dom, "ln-api-connector:deleted", {
            response: i,
            id: o.id,
            message: r,
            meta: o.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "delete",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            id: o.id,
            meta: o.meta || null
          });
        });
      },
      bulkDelete: function(h) {
        const o = h.detail || {};
        g.bulkDelete(o.ids, o.url, o.idempotencyKey).then(function(i) {
          const r = i && i.message ? i.message : null;
          x(g.dom, "ln-api-connector:bulk-deleted", {
            response: i,
            ids: o.ids,
            message: r,
            meta: o.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || x(g.dom, "ln-api-connector:error", {
            action: "bulk-delete",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            ids: o.ids,
            meta: o.meta || null
          });
        });
      }
    }, g.dom.addEventListener("ln-api-connector:request-sync", g._handlers.sync), g.dom.addEventListener("ln-api-connector:request-query", g._handlers.query), g.dom.addEventListener("ln-api-connector:request-cancel", g._handlers.cancel), g.dom.addEventListener("ln-api-connector:request-create", g._handlers.create), g.dom.addEventListener("ln-api-connector:request-update", g._handlers.update), g.dom.addEventListener("ln-api-connector:request-delete", g._handlers.delete), g.dom.addEventListener("ln-api-connector:request-bulk-delete", g._handlers.bulkDelete);
  }
  _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const g = this;
    g._inflight && (g._inflight.forEach(function(h) {
      h.abort();
    }), g._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(h) {
      h && clearTimeout(h);
    }), this._queryTimers.clear()), this._handlers && (g.dom.removeEventListener("ln-api-connector:request-sync", g._handlers.sync), g.dom.removeEventListener("ln-api-connector:request-query", g._handlers.query), g.dom.removeEventListener("ln-api-connector:request-cancel", g._handlers.cancel), g.dom.removeEventListener("ln-api-connector:request-create", g._handlers.create), g.dom.removeEventListener("ln-api-connector:request-update", g._handlers.update), g.dom.removeEventListener("ln-api-connector:request-delete", g._handlers.delete), g.dom.removeEventListener("ln-api-connector:request-bulk-delete", g._handlers.bulkDelete), g._handlers = null), delete this.dom[e], delete this.dom[n];
  }, U(t, e, _, "ln-api-connector", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-couchdb-connector", e = "lnCouchDbConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  function d(h) {
    const o = h[e];
    o && o.refreshConfig();
  }
  const p = {
    "data-ln-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ln-couchdb-url": { prop: "url", read: W, type: "string", fallback: "", effect: d, description: "CouchDB server base endpoint URL" },
    "data-ln-couchdb-db": { prop: "db", read: W, type: "string", fallback: "", effect: d, description: "Target CouchDB database name" },
    "data-ln-couchdb-auth": { prop: "auth", read: W, type: "string", fallback: "", effect: d, description: "Authentication credentials for CouchDB requests" },
    "data-ln-couchdb-headers": { effect: d, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, f = Q(p);
  function a(h) {
    const o = h && h.content !== void 0 ? h.content : h, i = h && h.message ? h.message : null;
    return { content: o, message: i };
  }
  function u(h) {
    return this.dom = h, G(this, h, f), h[e] = this, h[n] = this, this.namespace = "ln-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, g(this), this;
  }
  u.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin";
    const o = h.getAttribute("data-ln-couchdb-headers") || "";
    this.headers = Zn(o, "ln-couchdb-connector"), this.auth && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), o.toLowerCase().includes("authorization") && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), x(h, "ln-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function l(h, o, i) {
    const r = Object.assign({}, zt(h.headers, h.auth), i || {});
    return o && (r["Idempotency-Key"] = o), r;
  }
  u.prototype.fetchDelta = function(h) {
    const o = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const i = this._deltaController.signal, r = ["include_docs=true", "feed=normal"];
    h && r.push("since=" + encodeURIComponent(h));
    const c = yt(o.url, o.db, "_changes") + "?" + r.join("&");
    return window.fetch(c, { method: "GET", headers: zt(o.headers, o.auth), credentials: o.credentials, signal: i }).then((y) => {
      if (!y.ok) throw new Error("HTTP " + y.status + ": " + y.statusText);
      return y.json();
    }).then((y) => {
      const T = y.results || [];
      return {
        data: T.filter((C) => !C.deleted && C.doc).map((C) => Object.assign({}, C.doc, { id: C.doc._id })),
        deleted: T.filter((C) => C.deleted).map((C) => C.id),
        synced_at: y.last_seq || h || ""
      };
    }).finally(() => {
      o._deltaController && o._deltaController.signal === i && (o._deltaController = null);
    });
  };
  function s(h, o, i) {
    const r = Object.assign({ _id: o.id }, o);
    return r._id || delete r._id, window.fetch(yt(h.url, h.db), {
      method: "POST",
      headers: l(h, i),
      credentials: h.credentials,
      body: JSON.stringify(r)
    }).then((c) => {
      if (!c.ok) throw new Error("HTTP " + c.status + ": " + c.statusText);
      return c.json();
    }).then((c) => {
      const y = a(c), T = y.content;
      return { record: Object.assign({}, r, { id: T.id, _id: T.id, _rev: T.rev }), message: y.message };
    });
  }
  u.prototype.create = function(h, o) {
    return s(this, h, o).then((i) => i.record);
  };
  function m(h, o, i, r) {
    const c = Object.assign({ id: String(o), _id: String(o) }, i), y = c._rev || c.rev;
    return (y ? Promise.resolve(y) : window.fetch(yt(h.url, h.db, null, o), { method: "GET", headers: zt(h.headers, h.auth), credentials: h.credentials }).then((C) => {
      if (!C.ok) throw new Error("Could not retrieve document for revision mapping");
      return C.json().then((E) => E._rev);
    })).then((C) => {
      const E = Object.assign({}, c, { _rev: C });
      delete E.rev;
      const v = l(h, r, { "If-Match": C });
      return window.fetch(yt(h.url, h.db, null, o), {
        method: "PUT",
        headers: v,
        credentials: h.credentials,
        body: JSON.stringify(E)
      }).then((A) => {
        if (A.ok) return A.json().then((w) => {
          const S = a(w);
          return { record: Object.assign({}, E, { _rev: S.content.rev }), message: S.message };
        });
        if (A.status === 409) return A.json().then((w) => {
          const S = new Error("Conflict");
          throw S.status = 409, S.data = w, S;
        });
        throw new Error("HTTP " + A.status + ": " + A.statusText);
      });
    });
  }
  u.prototype.update = function(h, o, i) {
    return m(this, h, o, i).then((r) => r.record);
  };
  function _(h, o, i, r) {
    return (i ? Promise.resolve(i) : window.fetch(yt(h.url, h.db, null, o), { method: "GET", headers: zt(h.headers, h.auth), credentials: h.credentials }).then((y) => {
      if (!y.ok) throw new Error("Could not retrieve document for revision delete");
      return y.json().then((T) => T._rev);
    })).then((y) => {
      const T = yt(h.url, h.db, null, o) + "?rev=" + encodeURIComponent(y);
      return window.fetch(T, { method: "DELETE", headers: l(h, r), credentials: h.credentials }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const E = a(C);
        return { response: E.content, message: E.message };
      });
    });
  }
  u.prototype.delete = function(h, o, i) {
    return _(this, h, o, i).then((r) => r.response);
  };
  function b(h, o, i) {
    return !o || o.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(yt(h.url, h.db, "_all_docs"), {
      method: "POST",
      headers: zt(h.headers, h.auth),
      credentials: h.credentials,
      body: JSON.stringify({ keys: o })
    }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status + ": " + r.statusText);
      return r.json();
    }).then((r) => {
      const y = (r.rows || []).filter((T) => !T.error && T.value && T.value.rev).map((T) => ({ _id: T.id, _rev: T.value.rev, _deleted: !0 }));
      return y.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(yt(h.url, h.db, "_bulk_docs"), {
        method: "POST",
        headers: l(h, i),
        credentials: h.credentials,
        body: JSON.stringify({ docs: y })
      }).then((T) => {
        if (!T.ok) throw new Error("HTTP " + T.status + ": " + T.statusText);
        return T.json();
      }).then((T) => {
        const C = a(T);
        return { response: { ok: !0, results: C.content, deletedCount: y.length }, message: C.message };
      });
    });
  }
  u.prototype.bulkDelete = function(h, o) {
    return b(this, h, o).then((i) => i.response);
  };
  function g(h) {
    h._handlers = {
      sync: function(o) {
        const i = o.detail || {};
        h.fetchDelta(i.since).then(function(r) {
          x(h.dom, "ln-couchdb-connector:fetched", { data: r, since: i.since, meta: i.meta || null });
        }).catch(function(r) {
          r && r.name === "AbortError" || x(h.dom, "ln-couchdb-connector:error", {
            action: "sync",
            error: r.message,
            status: r.status || 0,
            since: i.since,
            meta: i.meta || null
          });
        });
      },
      create: function(o) {
        const i = o.detail || {};
        s(h, i.data, i.idempotencyKey).then(function(r) {
          x(h.dom, "ln-couchdb-connector:created", { record: r.record, tempId: i.tempId, message: r.message, meta: i.meta || null });
        }).catch(function(r) {
          x(h.dom, "ln-couchdb-connector:error", {
            action: "create",
            error: r.message,
            status: r.status || 0,
            tempId: i.tempId,
            meta: i.meta || null
          });
        });
      },
      update: function(o) {
        const i = o.detail || {}, r = Object.assign({}, i.data);
        i.expected_version !== void 0 && (r._rev = i.expected_version), m(h, i.id, r, i.idempotencyKey).then(function(c) {
          x(h.dom, "ln-couchdb-connector:updated", { record: c.record, id: i.id, message: c.message, meta: i.meta || null });
        }).catch(function(c) {
          x(h.dom, "ln-couchdb-connector:error", {
            action: "update",
            error: c.message,
            status: c.status || 0,
            id: i.id,
            data: c.status === 409 ? c.data : null,
            conflictData: c.status === 409 ? c.data : null,
            meta: i.meta || null
          });
        });
      },
      delete: function(o) {
        const i = o.detail || {};
        _(h, i.id, i.rev, i.idempotencyKey).then(function(r) {
          x(h.dom, "ln-couchdb-connector:deleted", { response: r.response, id: i.id, message: r.message, meta: i.meta || null });
        }).catch(function(r) {
          x(h.dom, "ln-couchdb-connector:error", {
            action: "delete",
            error: r.message,
            status: r.status || 0,
            id: i.id,
            meta: i.meta || null
          });
        });
      },
      bulkDelete: function(o) {
        const i = o.detail || {};
        b(h, i.ids, i.idempotencyKey).then(function(r) {
          x(h.dom, "ln-couchdb-connector:bulk-deleted", { response: r.response, ids: i.ids, message: r.message, meta: i.meta || null });
        }).catch(function(r) {
          x(h.dom, "ln-couchdb-connector:error", {
            action: "bulk-delete",
            error: r.message,
            status: r.status || 0,
            ids: i.ids,
            meta: i.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ln-couchdb-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ln-couchdb-connector:request-create", h._handlers.create), h.dom.addEventListener("ln-couchdb-connector:request-update", h._handlers.update), h.dom.addEventListener("ln-couchdb-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ln-couchdb-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  u.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._deltaController && (h._deltaController.abort(), h._deltaController = null), h._handlers && (h.dom.removeEventListener("ln-couchdb-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ln-couchdb-connector:request-create", h._handlers.create), h.dom.removeEventListener("ln-couchdb-connector:request-update", h._handlers.update), h.dom.removeEventListener("ln-couchdb-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ln-couchdb-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[n];
  }, U(t, e, u, "ln-couchdb-connector", {
    attributes: p
  });
})();
(function() {
  const t = "data-ln-websocket-connector", e = "lnWebsocketConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  const d = 1e3, p = 3e4;
  function f(b) {
    const g = b[e];
    g && (g.command === "connect" ? g._open() : g._disconnect());
  }
  function a(b) {
    const g = b[e];
    !g || g.command !== "connect" || (g._drop("url-changed"), g._open());
  }
  const u = {
    "data-ln-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: f, description: "Connection command set from outside: connect or disconnect" },
    "data-ln-websocket-connector-url": { prop: "url", read: W, type: "string", fallback: "", effect: a, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, l = Q(u), s = {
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
    this.dom = b, G(this, b, l), b[e] = this, b[n] = this, this.namespace = "ln-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const g = this;
    this._onRequest = function(h) {
      g._request(s[h.type], h.detail || {});
    };
    for (const h in s) b.addEventListener(h, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  _.prototype._open = function() {
    if (this._socket || this._timer) return;
    const b = this, g = this.url;
    this._attempt++, this._status = "connecting", x(this.dom, "ln-websocket-connector:connecting", { url: g, attempt: this._attempt });
    let h;
    try {
      h = new WebSocket(g);
    } catch (o) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, o.message), this._held = [], x(this.dom, "ln-websocket-connector:disconnected", { url: g, code: 0, reason: o.message, willReconnect: !1 });
      return;
    }
    this._socket = h, h.onopen = function() {
      b._status = "connected", b._attempt = 0, x(b.dom, "ln-websocket-connector:connected", { url: g });
      const o = b._held;
      b._held = [];
      for (let i = 0; i < o.length; i++) b._send(o[i]);
    }, h.onmessage = function(o) {
      b._receive(o.data);
    }, h.onclose = function(o) {
      b._socket = null, b._status = "disconnected", b._failPending("connection closed");
      const i = b.command === "connect";
      x(b.dom, "ln-websocket-connector:disconnected", { url: g, code: o.code, reason: o.reason, willReconnect: i }), i && b._scheduleReconnect();
    };
  }, _.prototype._scheduleReconnect = function() {
    const b = this, g = Math.min(d * Math.pow(2, Math.max(0, this._attempt - 1)), p);
    this._timer = setTimeout(function() {
      b._timer = null, b._open();
    }, g);
  }, _.prototype._drop = function(b) {
    const g = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, b), this._socket = null), g && (this._status = "disconnected", this._failPending("connection closed"), x(this.dom, "ln-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: b, willReconnect: !1 }));
  }, _.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, _.prototype._request = function(b, g) {
    const h = { ref: String(++this._seq), type: b, detail: g };
    this._status === "connected" ? this._send(h) : this.command === "connect" ? this._held.push(h) : this._fail(h, 0, "disconnected", null);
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
      const h = this._pending.get(String(g.ref));
      if (!h) return;
      this._pending.delete(h.ref), g.ok ? this._resolve(h, g.content, g.message || null) : this._fail(h, g.status || 0, g.error, g.data);
      return;
    }
    g.type === "changes" && x(this.dom, "ln-websocket-connector:fetched", {
      data: { data: g.data || [], deleted: g.deleted || [], synced_at: g.synced_at },
      since: null,
      meta: null
    });
  }, _.prototype._resolve = function(b, g, h) {
    const o = b.detail, i = o.meta || null, r = this.dom;
    if (b.type === "sync")
      x(r, "ln-websocket-connector:fetched", { data: g, since: o.since, meta: i });
    else if (b.type === "query") {
      const c = o.query || {}, y = g || {};
      x(r, "ln-websocket-connector:fetched", {
        data: y.data || [],
        total: y.total,
        filtered: y.filtered,
        offset: c.offset,
        queryGen: c.queryGen,
        meta: i
      });
    } else b.type === "create" ? x(r, "ln-websocket-connector:created", { record: g, tempId: o.tempId, message: h, meta: i }) : b.type === "update" ? x(r, "ln-websocket-connector:updated", { record: g, id: o.id, message: h, meta: i }) : b.type === "delete" ? x(r, "ln-websocket-connector:deleted", { response: g, id: o.id, message: h, meta: i }) : x(r, "ln-websocket-connector:bulk-deleted", { response: g, ids: o.ids, message: h, meta: i });
  }, _.prototype._fail = function(b, g, h, o) {
    const i = b.detail;
    x(this.dom, "ln-websocket-connector:error", {
      action: b.type,
      error: h,
      status: g,
      data: o || null,
      conflictData: g === 409 && o || null,
      since: i.since,
      id: i.id,
      ids: i.ids,
      tempId: i.tempId,
      meta: i.meta || null
    });
  }, _.prototype._failAll = function(b, g) {
    for (let h = 0; h < b.length; h++) this._fail(b[h], 0, g, null);
  }, _.prototype._failPending = function(b) {
    const g = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(g, b);
  }, _.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const b in s) this.dom.removeEventListener(b, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, U(t, e, _, "ln-websocket-connector", {
    attributes: u
  });
})();
function ss(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function as(t, e) {
  const n = !t || !!t.initializationError, d = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || d) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function ls(t, e) {
  const n = t || {}, d = e || {}, p = n.filters && typeof n.filters == "object" ? n.filters : {}, f = d.filters && typeof d.filters == "object" ? d.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, p, f),
    search: d.search || n.search || "",
    sort: d.sort || n.sort || null
  };
}
class cs {
  constructor() {
    this._pending = /* @__PURE__ */ new Map();
  }
  wait(e) {
    return new Promise((n, d) => {
      this._pending.set(e, { resolve: n, reject: d });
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
    for (const d of this._pending.values()) d.reject(n);
    this._pending.clear();
  }
  _settle(e, n) {
    const d = e && e.requestId;
    if (!d) return !1;
    const p = this._pending.get(d);
    return p ? (this._pending.delete(d), n ? p.reject(e.error || new Error("Store mutation failed")) : p.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ln-data-coordinator", e = "lnDataCoordinator", n = "data-ln-data-coordinator-scope";
  if (window[e] !== void 0) return;
  const d = "data-ln-data-coordinator-search", p = "data-ln-data-coordinator-filters", f = "data-ln-data-coordinator-sort-field", a = "data-ln-data-coordinator-sort-direction", u = {
    "data-ln-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ln-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ln-data-coordinator-mapper": { type: "string", effect: h, description: "Name of the registered data mapper transform" },
    "data-ln-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: h, description: "Active search query term" },
    "data-ln-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: h, description: "Active encoded filter parameters" },
    "data-ln-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: h, description: "Sort field name" },
    "data-ln-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: h, description: "Sort direction" },
    "data-ln-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ln-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, l = Q(u), s = [
    ["[data-ln-table-source]", "data-ln-table-source", "table"],
    ["[data-ln-list-source]", "data-ln-list-source", "list"],
    ["[data-ln-chart-source]", "data-ln-chart-source", "chart"],
    ["[data-ln-options]", "data-ln-options", "options"],
    ["[data-ln-stat]", "data-ln-stat", "stat"]
  ];
  function m(o) {
    const i = o.getAttribute("data-ln-data-coordinator-connector");
    if (i) return o.querySelector(i) || document.querySelector(i) || document.getElementById(i);
    const r = o.querySelector("[data-ln-connector], [data-ln-api-connector], [data-ln-couchdb-connector], [data-ln-websocket-connector]");
    if (r) return r;
    for (const c of o.querySelectorAll("*")) {
      if (c.lnConnector) return c;
      for (const y of c.attributes) if (y.name.startsWith("data-ln-") && y.name.endsWith("-connector")) return c;
    }
    return null;
  }
  function _(o) {
    var r;
    if (!o) return "ln-connector";
    if ((r = o.lnConnector) != null && r.namespace) return o.lnConnector.namespace;
    const i = o.getAttribute("data-ln-connector");
    if (i && i !== "true") return i.startsWith("ln-") ? i : "ln-" + i + (i.endsWith("-connector") ? "" : "-connector");
    for (const c of o.attributes) if (c.name.startsWith("data-ln-") && c.name.endsWith("-connector")) return c.name.replace(/^data-/, "");
    return "ln-connector";
  }
  function b(o) {
    const i = this;
    return this.dom = o, G(this, o, l), this._name || console.warn("[ln-data-coordinator] missing id — the coordinator cannot be addressed", o), o[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._boundDelivered = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new cs(), this._delivering = !1, this._queueQueryRefresh = kt(() => {
      i._destroyed || i._refreshAll(null, !0);
    }), this.refreshMapper(), g(this), this._checkInitialSync(), this;
  }
  b.prototype._noAutosync = function(o) {
    var i;
    return this.dom.hasAttribute("data-ln-data-coordinator-no-autosync") || !!((i = o.storeEl) != null && i.hasAttribute("data-ln-data-store-no-autosync"));
  }, b.prototype._isStale = function(o) {
    var r, c;
    const i = this.dom.getAttribute("data-ln-data-coordinator-stale") || ((r = o.storeEl) == null ? void 0 : r.getAttribute("data-ln-data-store-stale"));
    return i === "never" || i === "-1" ? !1 : !((c = o.store) != null && c.lastSyncedAt) || Date.now() / 1e3 - o.store.lastSyncedAt > (parseInt(i, 10) || 300);
  }, b.prototype._checkInitialSync = function() {
    const o = this, i = this.findChildren();
    i.store && Promise.resolve(i.store.ready).then(() => {
      if (o._destroyed) return;
      const r = o.findChildren();
      r.store && r.connector && !o._noAutosync(r) && !r.store.isSyncing && (!r.store.hasCache || o._isStale(r)) && r.store.forceSync();
    }).catch((r) => o._reportError("store-initialize", r, null));
  }, b.prototype.refreshMapper = function() {
    var r, c;
    const o = this.dom.getAttribute("data-ln-data-coordinator-mapper") || this.dom.id, i = o && ((c = (r = window.lnCore) == null ? void 0 : r.getDataMapper) == null ? void 0 : c.call(r, o)) || null;
    this.mapper = { ingress: (i == null ? void 0 : i.ingress) || ((y) => y), egress: (i == null ? void 0 : i.egress) || ((y) => y) };
  }, b.prototype.findChildren = function() {
    const o = this.dom.querySelector("[data-ln-data-store]"), i = m(this.dom), r = this.dom.querySelector("[data-ln-api-queue]");
    return { storeEl: o, connectorEl: i, queueEl: r, store: (o == null ? void 0 : o.lnDataStore) || null, connector: (i == null ? void 0 : i.lnConnector) || (i == null ? void 0 : i.lnApiConnector) || (i == null ? void 0 : i.lnCouchDbConnector) || (i == null ? void 0 : i.lnWebsocketConnector) || null, queue: (r == null ? void 0 : r.lnApiQueue) || null };
  }, b.prototype._fanOutRemote = function(o, i, r, c) {
    this.refreshMapper(), o.queue ? x(o.queueEl, "ln-api-queue:request-enqueue", r) : o.connector && x(o.connectorEl, _(o.connectorEl) + ":request-" + i, c);
  }, b.prototype._fanOutCreate = function(o, i, r) {
    const c = "_temp_" + mt(), y = this.mapper.egress(i);
    o.storeEl && x(o.storeEl, "ln-data-store:request-create", { tempId: c, data: y }), this._fanOutRemote(o, "create", { chainKey: c, op: "create", targetId: null, payload: y, expectedVersion: null, meta: { tempId: c, action: r } }, { data: y, url: r, meta: { entryId: mt(), queued: !1, op: "create", tempId: c } });
  }, b.prototype._fanOutUpdate = function(o, i, r, c, y) {
    const T = this, C = (E) => {
      const v = T.mapper.egress(r);
      o.storeEl && x(o.storeEl, "ln-data-store:request-update", { id: i, data: v }), T._fanOutRemote(o, "update", { chainKey: i, op: "update", targetId: i, payload: v, expectedVersion: c, meta: { id: i, action: y, snapshot: E } }, { id: i, data: v, expected_version: c, url: y, meta: { entryId: mt(), queued: !1, op: "update", id: i, snapshot: E } });
    };
    o.store && typeof o.store.getById == "function" ? o.store.getById(i).then((E) => C(E ? Object.assign({}, E) : null)).catch(() => C(null)) : C(null);
  }, b.prototype._fanOutDelete = function(o, i) {
    const r = this, c = (y) => {
      o.storeEl && x(o.storeEl, "ln-data-store:request-delete", { id: i }), r._fanOutRemote(o, "delete", { chainKey: i, op: "delete", targetId: i, payload: null, expectedVersion: null, meta: { id: i, snapshot: y } }, { id: i, meta: { entryId: mt(), queued: !1, op: "delete", id: i, snapshot: y } });
    };
    o.store && typeof o.store.getById == "function" ? o.store.getById(i).then((y) => c(y ? Object.assign({}, y) : null)).catch(() => c(null)) : c(null);
  }, b.prototype._fanOutBulkDelete = function(o, i) {
    const r = i.join(",");
    o.storeEl && x(o.storeEl, "ln-data-store:request-bulk-delete", { ids: i }), this._fanOutRemote(o, "bulk-delete", { chainKey: r, op: "bulk-delete", targetId: null, payload: { ids: i }, expectedVersion: null, meta: { bulkKey: r, ids: i } }, { ids: i, meta: { entryId: mt(), queued: !1, op: "bulk-delete", bulkKey: r } });
  }, b.prototype._requestStoreMutation = function(o, i, r) {
    if (!o.storeEl) return Promise.reject(new Error("Store element not found"));
    const c = mt(), y = this._mutationReceipts.wait(c);
    return x(o.storeEl, "ln-data-store:request-" + i, Object.assign({}, r, { requestId: c })), y;
  }, b.prototype._reportError = function(o, i, r) {
    this._destroyed || x(this.dom, "ln-data-coordinator:error", { operation: o, error: i, meta: r || null });
  }, b.prototype._owns = function(o) {
    var r;
    const i = this._name || ((r = this.findChildren().storeEl) == null ? void 0 : r.id);
    return !!o && o === i;
  }, b.prototype._currentQuery = function() {
    const o = this.dom.getAttribute(f), i = this.dom.getAttribute(a), r = new URLSearchParams(this.dom.getAttribute(p) || ""), c = {};
    for (const y of new Set(r.keys())) c[y] = r.getAll(y);
    return { search: this.dom.getAttribute(d) || "", filters: c, sort: o && i ? { field: o, direction: i } : null };
  }, b.prototype._refreshAll = function(o, i) {
    for (const [r, c, y] of s)
      for (const T of this.dom.ownerDocument.querySelectorAll(r))
        if (this._owns(T.getAttribute(c))) {
          if ((y === "table" || y === "list") && T.hasAttribute(y === "table" ? "data-ln-table-window" : "data-ln-list-window")) {
            x(T, "ln-" + y + (i ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(T, y, null, o);
        }
  }, b.prototype._deliverWrites = function() {
    var i;
    if (this._delivering) return;
    this._delivering = !0;
    const o = this;
    Promise.resolve((i = this.findChildren().store) == null ? void 0 : i.settled).then(() => {
      o._delivering = !1, o._destroyed || o._refreshAll(null, !1);
    });
  }, b.prototype._serveElement = function(o, i, r, c) {
    const y = this.findChildren(), T = y.store;
    r && this._boundQueries.set(o, r);
    const C = this._boundQueries.get(o) || { sort: null, filters: {}, search: "" }, E = ls(C, this._currentQuery()), v = this;
    return Promise.resolve(T == null ? void 0 : T.ready).then(() => {
      if (v._destroyed) return;
      const A = as(T, y.connector);
      if (i === "table" || i === "list" || i === "chart")
        return A === "remote" ? (x(o, "ln-" + i + ":set-loading", { loading: !0 }), x(y.connectorEl, _(y.connectorEl) + ":request-query", { query: E, meta: { targetEl: o, kind: i, offset: E.offset, limit: E.limit, queryGen: C.queryGen } })) : A !== "store" ? x(o, "ln-" + i + ":set-loading", { loading: !1 }) : T.getAll(E).then((w) => {
          v._destroyed || !v._boundDelivered || (x(o, "ln-" + i + ":set-loading", { loading: !1 }), x(o, "ln-" + i + ":set-data", { data: w.data, total: (c == null ? void 0 : c.total) ?? w.total, filtered: (c == null ? void 0 : c.filtered) ?? w.filtered, offset: C.offset, queryGen: C.queryGen }), v._boundDelivered.set(o, !0));
        });
      if (i === "options") {
        if (A === "remote") return x(y.connectorEl, _(y.connectorEl) + ":request-query", { query: {}, meta: { targetEl: o, kind: i } });
        if (A === "store") return T.getAll({}).then((w) => !v._destroyed && x(o, "ln-options:set-data", { data: w.data }));
      }
      if (i === "stat") {
        let w = r == null ? void 0 : r.filters;
        if (!w) {
          const S = o.getAttribute("data-ln-stat-filter");
          if (S != null && S.includes(":")) {
            const k = S.split(":");
            w = { [k[0].trim()]: [k.slice(1).join(":").trim()] };
          }
        }
        if (A === "remote") return x(y.connectorEl, _(y.connectorEl) + ":request-query", { query: { filters: w }, meta: { targetEl: o, kind: i } });
        if (A === "store") return T.count(w).then((S) => !v._destroyed && x(o, "ln-stat:set-count", { count: S }));
      }
    }).catch((A) => {
      v._destroyed || ((i === "table" || i === "list" || i === "chart") && x(o, "ln-" + i + ":set-loading", { loading: !1 }), v._reportError(i + "-query", A, { targetEl: o, kind: i }));
    });
  };
  function g(o) {
    const i = o._unsubs = [], r = (w, S, k) => {
      w.addEventListener(S, k), i.push(() => w.removeEventListener(S, k));
    };
    r(o.dom, "ln-data-store:request-remote-sync", (w) => {
      o.refreshMapper();
      const S = o.findChildren();
      S.store && S.connector && x(S.connectorEl, _(S.connectorEl) + ":request-sync", { since: w.detail.since, meta: { op: "sync" } });
    }), r(o.dom, "ln-data-coordinator:request-create", (w) => o._fanOutCreate(o.findChildren(), w.detail.data || {}, w.detail.action)), r(o.dom, "ln-data-coordinator:request-update", (w) => o._fanOutUpdate(o.findChildren(), w.detail.id, w.detail.data || {}, w.detail.expected_version, w.detail.action)), r(o.dom, "ln-data-coordinator:request-delete", (w) => o._fanOutDelete(o.findChildren(), w.detail.id)), r(o.dom, "ln-data-coordinator:request-bulk-delete", (w) => o._fanOutBulkDelete(o.findChildren(), w.detail.ids || [])), r(o.dom, "ln-api-queue:send", (w) => o._onQueueSend(w.detail || {})), r(o.dom, "ln-api-queue:failed", (w) => {
      var S;
      return o._reportError("queue-failed", ((S = w == null ? void 0 : w.detail) == null ? void 0 : S.error) || new Error("Queue failed"), (w == null ? void 0 : w.detail) || null);
    }), r(o.dom, "ln-data-store:initialized", (w) => {
      var k;
      const S = o.findChildren();
      S.store && !S.store.initializationError && S.connector && !o._noAutosync(S) && !S.store.isSyncing && (!((k = w.detail) != null && k.hasCache) || o._isStale(S)) && S.store.forceSync();
    });
    const c = () => {
      const w = o.findChildren();
      w.store && !w.store.initializationError && w.connector && !o._noAutosync(w) && w.store.isInitialized && !w.store.isSyncing && w.store.forceSync();
    };
    r(o.dom, "ln-websocket-connector:connected", c), r(document, "submit", (w) => o._onFormSubmit(w));
    const y = (w, S, k) => {
      var I;
      o._owns(w.target.getAttribute(k)) && o._serveElement(w.target, S, S === "stat" ? { filters: ((I = w.detail) == null ? void 0 : I.filters) || null } : S === "options" ? null : ss(w.detail || {}), null);
    };
    r(document, "ln-table:request-data", (w) => y(w, "table", "data-ln-table-source")), r(document, "ln-list:request-data", (w) => y(w, "list", "data-ln-list-source")), r(document, "ln-chart:request-data", (w) => y(w, "chart", "data-ln-chart-source")), r(document, "ln-options:request-data", (w) => y(w, "options", "data-ln-options")), r(document, "ln-stat:request-count", (w) => y(w, "stat", "data-ln-stat"));
    const T = (w) => {
      o._mutationReceipts.resolve(w.detail), o._refreshAll(null, !1);
    }, C = (w) => {
      o._mutationReceipts.resolve(w.detail), o._deliverWrites();
    };
    r(o.dom, "ln-data-store:ready", T), r(o.dom, "ln-data-store:created", C), r(o.dom, "ln-data-store:updated", C), r(o.dom, "ln-data-store:deleted", C), r(o.dom, "ln-data-store:mutation-error", (w) => o._mutationReceipts.reject(w.detail)), r(o.dom, "ln-data-store:synced", (w) => {
      var S;
      (S = w.detail) != null && S.changed && o._refreshAll(w.detail.meta, !1);
    }), r(o.dom, "ln-search:change", (w) => {
      var k;
      w.preventDefault();
      const S = ((k = w.detail) == null ? void 0 : k.term) != null ? w.detail.term : "";
      S !== (o.dom.getAttribute(d) || "") && o.dom.setAttribute(d, S);
    }), r(o.dom, "ln-filter:change", (w) => {
      var M;
      w.preventDefault();
      const S = (M = w.detail) == null ? void 0 : M.key;
      if (!S) return;
      const k = (w.detail.values || []).slice(), I = o._currentQuery().filters, q = I[S];
      if (q ? q.length === k.length && q.every((F, H) => F === k[H]) : !k.length) return;
      k.length ? I[S] = k : delete I[S];
      const R = new URLSearchParams();
      Object.keys(I).forEach((F) => I[F].forEach((H) => R.append(F, H)));
      const N = R.toString();
      N ? o.dom.setAttribute(p, N) : o.dom.removeAttribute(p);
    }), r(o.dom, "ln-sort:change", (w) => {
      var R, N;
      w.preventDefault();
      const S = (R = w.detail) == null ? void 0 : R.field, k = (N = w.detail) == null ? void 0 : N.direction, I = S && k && k !== "none" ? { field: S, direction: k } : null, q = o._currentQuery().sort;
      !q && !I || q && I && q.field === I.field && q.direction === I.direction || (I ? (o.dom.setAttribute(f, I.field), o.dom.setAttribute(a, I.direction)) : (o.dom.removeAttribute(f), o.dom.removeAttribute(a)));
    });
    const E = /* @__PURE__ */ new Set(["ln-api-connector", "ln-couchdb-connector", "ln-websocket-connector", "ln-connector"]), v = o.findChildren().connectorEl;
    if (v) {
      const w = _(v);
      E.add(w), r(o.dom, w + ":connected", c);
    }
    const A = () => {
      const w = o.findChildren().store;
      (!w || w.initializationError) && o._refreshAll(null, !1);
    };
    E.forEach((w) => {
      r(o.dom, w + ":fetched", (S) => o._reconcileServerFetch(S.detail)), r(o.dom, w + ":created", (S) => o._reconcileServerMutation("create", S.detail)), r(o.dom, w + ":updated", (S) => o._reconcileServerMutation("update", S.detail)), r(o.dom, w + ":deleted", (S) => o._reconcileServerMutation("ack", S.detail)), r(o.dom, w + ":bulk-deleted", (S) => o._reconcileServerMutation("ack", S.detail)), r(o.dom, w + ":created", A), r(o.dom, w + ":updated", A), r(o.dom, w + ":deleted", A), r(o.dom, w + ":bulk-deleted", A), r(o.dom, w + ":error", (S) => o._reconcileServerMutation("error", S.detail));
    });
  }
  b.prototype._onQueueSend = function(o) {
    this.refreshMapper();
    const i = this.findChildren();
    if (!i.connector || !i.queue) return;
    const r = o.meta || {}, c = _(i.connectorEl), y = o.idempotencyKey || o.entryId, T = {
      create: () => x(i.connectorEl, c + ":request-create", { data: o.payload, url: r.action || null, idempotencyKey: y, meta: { entryId: o.entryId, queued: !0, op: "create", tempId: r.tempId } }),
      update: () => x(i.connectorEl, c + ":request-update", { id: o.targetId, data: o.payload, expected_version: o.expectedVersion, url: r.action || null, idempotencyKey: y, meta: { entryId: o.entryId, queued: !0, op: "update", id: o.targetId } }),
      delete: () => x(i.connectorEl, c + ":request-delete", { id: o.targetId, idempotencyKey: y, meta: { entryId: o.entryId, queued: !0, op: "delete", id: o.targetId } }),
      "bulk-delete": () => {
        var C;
        return x(i.connectorEl, c + ":request-bulk-delete", { ids: ((C = o.payload) == null ? void 0 : C.ids) || [], idempotencyKey: y, meta: { entryId: o.entryId, queued: !0, op: "bulk-delete", bulkKey: r.bulkKey } });
      }
    };
    T[o.op] && T[o.op]();
  }, b.prototype._onFormSubmit = function(o) {
    const i = o.target;
    if (o.defaultPrevented) return;
    const r = i.hasAttribute(n) ? i.getAttribute(n) : null;
    if (r === null || (r ? !this._owns(r) : i.closest("[" + t + "]") !== this.dom)) return;
    const c = Yn(i);
    if (c !== "POST" && c !== "PUT" && c !== "PATCH") return;
    o.preventDefault();
    const y = Ze(i);
    delete y._method, delete y._token;
    const T = y.id, C = y.expected_version, E = i.getAttribute("action") || "", v = this.findChildren();
    delete y.id, delete y.expected_version, c === "POST" ? this._fanOutCreate(v, y, E) : this._fanOutUpdate(v, T, y, C, E);
  }, b.prototype._reconcileServerFetch = function(o) {
    if (!o) return;
    const i = o.meta || {}, r = this.findChildren(), c = o.data;
    this.refreshMapper();
    const y = Array.isArray(c) ? c : (c == null ? void 0 : c.data) || [], T = Array.isArray(c == null ? void 0 : c.deleted) ? c.deleted : [], C = Array.isArray(c) ? Math.floor(Date.now() / 1e3) : (c == null ? void 0 : c.synced_at) ?? (c == null ? void 0 : c.since) ?? Math.floor(Date.now() / 1e3), E = y.map((A) => this.mapper.ingress(A)), v = !r.store || r.store.initializationError;
    if (!(v && !i.kind)) {
      if (!i.kind) return r.store.applySync(E, T, C, { total: o.total, filtered: o.filtered });
      (v ? Promise.resolve(E) : r.store.applyQuery(E, { total: o.total })).then((A) => {
        const w = i.kind;
        w === "table" || w === "list" || w === "chart" ? (x(i.targetEl, "ln-" + w + ":set-loading", { loading: !1 }), x(i.targetEl, "ln-" + w + ":set-data", { data: A, total: o.total ?? A.length, filtered: o.filtered ?? A.length, offset: o.offset, queryGen: i.queryGen }), this._boundDelivered.set(i.targetEl, !0)) : w === "options" ? v ? x(i.targetEl, "ln-options:set-data", { data: A }) : r.store.getAll({}).then((S) => x(i.targetEl, "ln-options:set-data", { data: S.data })) : w === "stat" && x(i.targetEl, "ln-stat:set-count", { count: o.filtered ?? o.total ?? E.length });
      });
    }
  }, b.prototype._reconcileServerMutation = function(o, i) {
    var y;
    if (!i) return;
    const r = this.findChildren(), c = i.meta || {};
    if (o === "create") {
      if (!i.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), c);
      const T = this.mapper.ingress(i.record);
      (r.storeEl ? this._requestStoreMutation(r, "update", { id: c.tempId, data: T }) : Promise.resolve()).then(() => {
        c.queued && r.queue && x(r.queueEl, "ln-api-queue:resolve-create", { entryId: c.entryId, oldKey: c.tempId, newId: T.id });
      }).catch((C) => this._reportError("create-reconcile", C, c));
    } else if (o === "update") {
      const T = i.record ? this.mapper.ingress(i.record) : null;
      (r.storeEl && T ? this._requestStoreMutation(r, "update", { id: c.id, data: T }) : Promise.resolve()).then(() => {
        c.queued && r.queue && x(r.queueEl, "ln-api-queue:ack", { entryId: c.entryId });
      }).catch((C) => this._reportError("update-reconcile", C, c));
    } else if (o === "ack")
      c.queued && r.queue && x(r.queueEl, "ln-api-queue:ack", { entryId: c.entryId });
    else if (o === "error") {
      const T = i.status || ((y = i.error) == null ? void 0 : y.status) || 0;
      c.kind && c.offset != null && x(c.targetEl, "ln-" + c.kind + ":page-failed", { offset: c.offset }), c.queued && r.queue && x(r.queueEl, "ln-api-queue:nack", { entryId: c.entryId, reason: T === 401 || T === 419 ? "auth" : T === 0 || T >= 500 ? "retry" : "drop" }), r.storeEl && (x(r.storeEl, "ln-data-store:request-sync-failed", { error: i.error || i, status: T }), c.queued || (c.op === "update" && c.snapshot ? x(r.storeEl, "ln-data-store:request-update", { id: c.id, data: c.snapshot }) : c.op === "create" && c.tempId ? x(r.storeEl, "ln-data-store:request-delete", { id: c.tempId }) : c.op === "delete" && c.snapshot && x(r.storeEl, "ln-data-store:request-create", { tempId: c.id, data: c.snapshot }))), this._reportError("connector-error", i.error || i, c);
    }
  }, b.prototype.destroy = function() {
    var o;
    if (this.dom[e]) {
      for (this._destroyed = !0; (o = this._unsubs) != null && o.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._boundDelivered = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function h(o, i) {
    const r = o[e];
    if (r) {
      if (i === "data-ln-data-coordinator-mapper") r.refreshMapper();
      else if (i === d || i === p || i === f || i === a) {
        if (i === d) {
          const c = o.getAttribute(d) || "";
          o.hasAttribute("data-ln-search") && o.getAttribute("data-ln-search") !== c && o.setAttribute("data-ln-search", c);
        }
        r._queueQueryRefresh();
      }
    }
  }
  U(t, e, b, "ln-data-coordinator", {
    attributes: u
  }), window[e].init = window[e];
})();
const ds = "ln_api_queue", us = 2, Z = "outbox", rt = "_queue_meta";
function at(t, e) {
  return t.error || new Error(e);
}
function Nt(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function Vn(t) {
  return "seq:" + t;
}
function le(t) {
  return "paused:" + t;
}
function $n(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function fs(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function hs(t, e, n, d) {
  const p = /* @__PURE__ */ new Map(), f = [], a = [];
  for (const u of t || [])
    p.has(u.chainKey) || p.set(u.chainKey, []), p.get(u.chainKey).push(u);
  return p.forEach((u, l) => {
    u.sort((m, _) => m.seq - _.seq);
    const s = u[0];
    if (!(!s || s.status === "failed")) {
      if (s.status === "inflight" && (s.leaseUntil || 0) > d) {
        a.push({ chainKey: l, at: s.leaseUntil });
        return;
      }
      if ((s.nextAttemptAt || 0) > d) {
        a.push({ chainKey: l, at: s.nextAttemptAt });
        return;
      }
      s.status = "inflight", s.leaseOwner = e, s.leaseUntil = d + n, s.updatedAt = d, f.push(s);
    }
  }), { entries: f, wakeups: a };
}
function ps(t, e, n, d, p) {
  const f = [], a = [];
  for (const u of t || []) {
    if (u.entryId === e) {
      a.push(u.entryId);
      continue;
    }
    u.chainKey === n && (u.chainKey = d, u.targetId === n && (u.targetId = d), u.meta && u.meta.id === n && (u.meta.id = d), u.meta && typeof u.meta.action == "string" && (u.meta.action = fs(u.meta.action, n, d)), u.updatedAt = p, f.push(u));
  }
  return { changed: f, deleted: a };
}
class ms {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || ds, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const d = this.indexedDB.open(this.dbName, us);
      d.onupgradeneeded = (p) => {
        const f = p.target.result;
        let a;
        f.objectStoreNames.contains(Z) ? a = p.target.transaction.objectStore(Z) : a = f.createObjectStore(Z, { keyPath: "entryId" }), a.indexNames.contains("by_scope_chain") || a.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), a.indexNames.contains("by_scope_seq") || a.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), f.objectStoreNames.contains(rt) || f.createObjectStore(rt, { keyPath: "key" });
      }, d.onerror = () => n(at(d, "Queue database open failed")), d.onsuccess = (p) => {
        this._db = p.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const d = this.indexedDB.deleteDatabase(this.dbName);
      d.onsuccess = () => e(), d.onerror = () => n(at(d, "Queue database delete failed")), d.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((d, p) => {
      const a = n.transaction(Z, "readonly").objectStore(Z).index("by_scope_seq").getAll(Nt(this.keyRange, e));
      a.onsuccess = () => d(a.result || []), a.onerror = () => p(at(a, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((d) => d ? new Promise((p, f) => {
      const a = d.transaction([rt, Z], "readwrite"), u = a.objectStore(rt), l = a.objectStore(Z), s = Vn(e);
      let m = null;
      const _ = (g) => {
        const h = g + 1;
        m = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: h,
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
        }, u.put({ key: s, value: h }), l.put(m);
      }, b = u.get(s);
      b.onerror = () => f(at(b, "Queue sequence read failed")), b.onsuccess = () => {
        const g = b.result;
        if (g && typeof g.value == "number") {
          _(g.value);
          return;
        }
        const h = l.index("by_scope_seq").getAll(Nt(this.keyRange, e));
        h.onerror = () => f(at(h, "Queue sequence migration failed")), h.onsuccess = () => {
          const o = (h.result || []).reduce((i, r) => Math.max(i, r.seq || 0), 0);
          _(o);
        };
      }, a.oncomplete = () => p(m), a.onerror = () => f(a.error || new Error("Queue enqueue transaction failed")), a.onabort = () => f(a.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, d) {
    return this.open().then((p) => p ? new Promise((f, a) => {
      const u = p.transaction(Z, "readwrite"), l = u.objectStore(Z), s = l.index("by_scope_seq").getAll(Nt(this.keyRange, e)), m = this.now();
      let _ = { entries: [], wakeups: [] };
      s.onerror = () => a(at(s, "Queue claim read failed")), s.onsuccess = () => {
        _ = hs(s.result || [], n, d, m);
        for (const b of _.entries) l.put(b);
      }, u.oncomplete = () => f(_), u.onerror = () => a(u.error || new Error("Queue claim transaction failed")), u.onabort = () => a(u.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (d, p) => (p.delete(d.entryId), { status: "acked", entry: d }));
  }
  nack(e, n, d, p) {
    p = p || {};
    const f = p.maxAttempts || 8, a = p.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((u) => u ? new Promise((l, s) => {
      const m = u.transaction([Z, rt], "readwrite"), _ = m.objectStore(Z), b = m.objectStore(rt), g = _.get(n);
      let h = null;
      g.onerror = () => s(at(g, "Queue nack read failed")), g.onsuccess = () => {
        const o = g.result;
        if (!(!o || o.scope !== e)) {
          if (d === "drop") {
            _.delete(o.entryId), h = { status: "dropped", entry: o };
            return;
          }
          if ($n(o), o.updatedAt = this.now(), d === "auth") {
            o.status = "pending", _.put(o), b.put({ key: le(e), value: "auth" }), h = { status: "auth", entry: o };
            return;
          }
          if (d === "retry") {
            if (o.attempts = (o.attempts || 0) + 1, o.attempts >= f) {
              o.status = "failed", o.nextAttemptAt = 0, _.put(o), h = { status: "failed", entry: o };
              return;
            }
            const i = a[Math.min(o.attempts - 1, a.length - 1)];
            o.status = "pending", o.nextAttemptAt = this.now() + i, _.put(o), h = { status: "retry", entry: o, delay: i };
          }
        }
      }, m.oncomplete = () => l(h), m.onerror = () => s(m.error || new Error("Queue nack transaction failed")), m.onabort = () => s(m.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, d) {
    return this._remapTransaction(e, null, n, d);
  }
  resolveCreate(e, n, d, p) {
    return this._remapTransaction(e, n, d, p);
  }
  _remapTransaction(e, n, d, p) {
    return this.open().then((f) => f ? new Promise((a, u) => {
      const l = f.transaction(Z, "readwrite"), s = l.objectStore(Z), m = s.index("by_scope_seq").getAll(Nt(this.keyRange, e));
      let _ = { changed: [], deleted: [] };
      m.onerror = () => u(at(m, "Queue remap read failed")), m.onsuccess = () => {
        _ = ps(m.result || [], n, d, p, this.now());
        for (const b of _.deleted) s.delete(b);
        for (const b of _.changed) s.put(b);
      }, l.oncomplete = () => a(_.changed), l.onerror = () => u(l.error || new Error("Queue remap transaction failed")), l.onabort = () => u(l.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((d, p) => {
      const f = n.transaction(Z, "readwrite"), a = f.objectStore(Z), u = a.index("by_scope_seq").getAll(Nt(this.keyRange, e));
      let l = 0;
      u.onerror = () => p(at(u, "Queue failed-entry read failed")), u.onsuccess = () => {
        for (const s of u.result || [])
          s.status === "failed" && (s.status = "pending", s.attempts = 0, s.nextAttemptAt = 0, s.updatedAt = this.now(), $n(s), a.put(s), l++);
      }, f.oncomplete = () => d(l), f.onerror = () => p(f.error || new Error("Queue failed-entry reset failed")), f.onabort = () => p(f.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((d, p) => {
      const a = n.transaction(rt, "readonly").objectStore(rt).get(le(e));
      a.onsuccess = () => {
        const u = a.result ? a.result.value : !1;
        d(u || !1);
      }, a.onerror = () => p(at(a, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((d) => {
      if (d)
        return new Promise((p, f) => {
          const a = d.transaction(rt, "readwrite"), u = typeof n == "string" ? n : n ? "manual" : !1;
          a.objectStore(rt).put({ key: le(e), value: u }), a.oncomplete = () => p(), a.onerror = () => f(a.error || new Error("Queue pause-state write failed")), a.onabort = () => f(a.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((d, p) => {
          const f = n.transaction([Z, rt], "readwrite"), u = f.objectStore(Z).index("by_scope_seq").openCursor(Nt(this.keyRange, e));
          u.onsuccess = (l) => {
            const s = l.target.result;
            s && (s.delete(), s.continue());
          }, u.onerror = () => p(at(u, "Queue clear failed")), f.objectStore(rt).delete(Vn(e)), f.objectStore(rt).delete(le(e)), f.oncomplete = () => d(), f.onerror = () => p(f.error || new Error("Queue clear transaction failed")), f.onabort = () => p(f.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, d) {
    return this.open().then((p) => p ? new Promise((f, a) => {
      const u = p.transaction(Z, "readwrite"), l = u.objectStore(Z), s = l.get(n);
      let m = null;
      s.onerror = () => a(at(s, "Queue entry read failed")), s.onsuccess = () => {
        const _ = s.result;
        !_ || _.scope !== e || (m = d(_, l));
      }, u.oncomplete = () => f(m), u.onerror = () => a(u.error || new Error("Queue entry transaction failed")), u.onabort = () => a(u.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ln-api-queue", e = "lnApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], d = 8, p = 6e4;
  if (window[e] !== void 0) return;
  function f(s) {
    const m = s[e];
    m && m._drain();
  }
  const a = {
    "data-ln-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ln-api-queue-online": { effect: f, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, u = new ms({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: mt
  });
  function l(s) {
    this.dom = s, s[e] = this;
    const m = s.closest("[data-ln-data-coordinator]");
    this.scope = s.id || (m ? m.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = mt(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const _ = this;
    return u.open().then((b) => b ? u.getPaused(_.scope) : (console.warn("[ln-api-queue] IndexedDB not available — queue disabled"), !1)).then((b) => {
      if (_._paused = !!b, _._paused) {
        const g = typeof b == "string" ? b : "auth";
        x(_.dom, "ln-api-queue:paused", { reason: g, restored: !0 });
      }
      return _._emitPendingCount();
    }).then(() => _._drain()).catch((b) => {
      console.error("[ln-api-queue] Initialization failed:", b), x(_.dom, "ln-api-queue:error", { operation: "initialize", error: b });
    }), this;
  }
  l.prototype._isOnline = function() {
    const s = this.dom.getAttribute("data-ln-api-queue-online");
    return s === "true" ? !0 : s === "false" ? !1 : navigator.onLine;
  }, l.prototype._emitPendingCount = function() {
    const s = this;
    return u.allForScope(s.scope).then((m) => (x(s.dom, "ln-api-queue:pending-count", { count: m.length, scope: s.scope }), m.length === 0 && x(s.dom, "ln-api-queue:drained", { scope: s.scope }), m));
  }, l.prototype._clearTimer = function(s) {
    const m = this._timers.get(s);
    m && (clearTimeout(m), this._timers.delete(s));
  }, l.prototype._scheduleTimer = function(s, m) {
    const _ = Math.max(0, m), b = this._timers.get(s);
    b && clearTimeout(b);
    const g = this, h = setTimeout(() => {
      g._timers.delete(s), g._drain();
    }, _);
    this._timers.set(s, h);
  }, l.prototype._drain = function() {
    const s = this;
    return s._paused || !s._isOnline() ? Promise.resolve() : (s._drainPromise || (s._drainPromise = u.claimReady(s.scope, s._workerId, p).then((m) => {
      for (const _ of m.wakeups)
        s._scheduleTimer(_.chainKey, _.at - Date.now());
      for (const _ of m.entries)
        s._clearTimer(_.chainKey), x(s.dom, "ln-api-queue:send", {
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
      console.error("[ln-api-queue] Drain failed:", m), x(s.dom, "ln-api-queue:error", { operation: "drain", error: m });
    }).finally(() => {
      s._drainPromise = null;
    })), s._drainPromise);
  }, l.prototype._onEnqueue = function(s) {
    const m = this;
    return u.enqueue(m.scope, s.detail || {}).then((_) => {
      if (_)
        return m._emitPendingCount().then((b) => (x(m.dom, "ln-api-queue:enqueued", {
          entryId: _.entryId,
          chainKey: _.chainKey,
          count: b.length
        }), m._drain()));
    }).catch((_) => {
      x(m.dom, "ln-api-queue:error", { operation: "enqueue", error: _ });
    });
  }, l.prototype._onAck = function(s) {
    const m = this, _ = s.detail || {};
    return u.ack(m.scope, _.entryId).then(() => m._emitPendingCount()).then(() => m._drain()).catch((b) => {
      x(m.dom, "ln-api-queue:error", { operation: "ack", entryId: _.entryId, error: b });
    });
  }, l.prototype._onNack = function(s) {
    const m = this, _ = s.detail || {};
    return u.nack(m.scope, _.entryId, _.reason, {
      maxAttempts: d,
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
  }, l.prototype._onRemap = function(s) {
    const m = this, _ = s.detail || {};
    return u.remap(m.scope, _.oldKey, _.newId).catch((b) => {
      x(m.dom, "ln-api-queue:error", { operation: "remap", error: b });
    });
  }, l.prototype._onResolveCreate = function(s) {
    const m = this, _ = s.detail || {};
    return u.resolveCreate(m.scope, _.entryId, _.oldKey, _.newId).then(() => m._emitPendingCount()).then(() => m._drain()).catch((b) => {
      x(m.dom, "ln-api-queue:error", {
        operation: "resolve-create",
        entryId: _.entryId,
        error: b
      });
    });
  }, l.prototype._onResume = function() {
    const s = this;
    return u.setPaused(s.scope, !1).then(() => (s._paused = !1, x(s.dom, "ln-api-queue:resumed", {}), s._drain())).catch((m) => {
      x(s.dom, "ln-api-queue:error", { operation: "resume", error: m });
    });
  }, l.prototype._onPause = function() {
    const s = this;
    return u.setPaused(s.scope, "manual").then(() => {
      s._paused = !0, x(s.dom, "ln-api-queue:paused", { reason: "manual" });
    }).catch((m) => {
      x(s.dom, "ln-api-queue:error", { operation: "pause", error: m });
    });
  }, l.prototype._onDrain = function() {
    const s = this;
    return u.resetFailed(s.scope).then(() => {
      const m = s._drainPromise;
      return m ? m.then(() => s._drain()) : s._drain();
    }).catch((m) => {
      x(s.dom, "ln-api-queue:error", { operation: "manual-drain", error: m });
    });
  }, l.prototype._onClear = function() {
    const s = this;
    return s._timers.forEach((m) => clearTimeout(m)), s._timers.clear(), u.clear(s.scope).then(() => {
      s._paused = !1, x(s.dom, "ln-api-queue:pending-count", { count: 0, scope: s.scope }), x(s.dom, "ln-api-queue:drained", { scope: s.scope });
    }).catch((m) => {
      x(s.dom, "ln-api-queue:error", { operation: "clear", error: m });
    });
  }, l.prototype._bindEvents = function() {
    const s = this;
    s._handlers = {
      enqueue: (m) => s._onEnqueue(m),
      ack: (m) => s._onAck(m),
      nack: (m) => s._onNack(m),
      remap: (m) => s._onRemap(m),
      resolveCreate: (m) => s._onResolveCreate(m),
      resume: () => s._onResume(),
      pause: () => s._onPause(),
      drain: () => s._onDrain(),
      clear: () => s._onClear()
    }, s.dom.addEventListener("ln-api-queue:request-enqueue", s._handlers.enqueue), s.dom.addEventListener("ln-api-queue:ack", s._handlers.ack), s.dom.addEventListener("ln-api-queue:nack", s._handlers.nack), s.dom.addEventListener("ln-api-queue:request-remap", s._handlers.remap), s.dom.addEventListener("ln-api-queue:resolve-create", s._handlers.resolveCreate), s.dom.addEventListener("ln-api-queue:request-resume", s._handlers.resume), s.dom.addEventListener("ln-api-queue:request-pause", s._handlers.pause), s.dom.addEventListener("ln-api-queue:request-drain", s._handlers.drain), s.dom.addEventListener("ln-api-queue:request-clear", s._handlers.clear);
  }, l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const s = this;
    s.dom.removeEventListener("ln-api-queue:request-enqueue", s._handlers.enqueue), s.dom.removeEventListener("ln-api-queue:ack", s._handlers.ack), s.dom.removeEventListener("ln-api-queue:nack", s._handlers.nack), s.dom.removeEventListener("ln-api-queue:request-remap", s._handlers.remap), s.dom.removeEventListener("ln-api-queue:resolve-create", s._handlers.resolveCreate), s.dom.removeEventListener("ln-api-queue:request-resume", s._handlers.resume), s.dom.removeEventListener("ln-api-queue:request-pause", s._handlers.pause), s.dom.removeEventListener("ln-api-queue:request-drain", s._handlers.drain), s.dom.removeEventListener("ln-api-queue:request-clear", s._handlers.clear), window.removeEventListener("online", s._onlineHandler), s._timers.forEach((m) => clearTimeout(m)), s._timers.clear(), delete s.dom[e];
  }, U(t, e, l, "ln-api-queue", {
    attributes: a
  });
})();
function nr(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Mt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function gs(t, e, n) {
  const d = nr(t);
  return d === null || d < 0 ? 0 : Math.min(d, Math.min(e, n) / 2);
}
function _s(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function bs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function ys(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, d = e.xField || "label", p = e.yField || "value", f = e.includeZero !== !1, a = gs(e.padding, n.width, n.height), u = Array.isArray(t) ? t : [], l = [];
  for (let T = 0; T < u.length; T++) {
    const C = u[T] || {}, E = nr(C[p]);
    E !== null && l.push({
      record: C,
      sourceIndex: T,
      label: C[d] == null ? String(T + 1) : String(C[d]),
      value: E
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
      baselineY: n.y + n.height - a
    };
  let s = l[0].value, m = l[0].value;
  for (let T = 1; T < l.length; T++)
    l[T].value < s && (s = l[T].value), l[T].value > m && (m = l[T].value);
  let _ = s, b = m;
  f && (_ = Math.min(0, _), b = Math.max(0, b)), _ === b && (b === 0 ? b = 1 : b > 0 ? _ = 0 : b = 0);
  const g = Math.max(1, n.width - a * 2), h = Math.max(1, n.height - a * 2), o = b - _, i = n.y + n.height - a - (0 - _) / o * h, r = [];
  for (let T = 0; T < l.length; T++) {
    const C = l[T], E = l.length === 1 ? 0.5 : T / (l.length - 1), v = n.x + a + E * g, A = n.y + n.height - a - (C.value - _) / o * h;
    r.push({
      record: C.record,
      sourceIndex: C.sourceIndex,
      label: C.label,
      value: C.value,
      x: v,
      y: A,
      pointString: Mt(v) + "," + Mt(A)
    });
  }
  const c = r.map((T) => T.pointString).join(" ");
  let y = "";
  if (r.length > 0) {
    const T = r[0], C = r[r.length - 1], E = Mt(T.x) + "," + Mt(i), v = Mt(C.x) + "," + Mt(i);
    y = E + " " + c + " " + v;
  }
  return {
    points: r,
    linePoints: c,
    areaPoints: y,
    count: r.length,
    min: s,
    max: m,
    domainMin: _,
    domainMax: b,
    baselineY: i
  };
}
(function() {
  const t = "data-ln-chart", e = "lnChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (window[e] !== void 0) return;
  function d(s) {
    const m = s[e];
    m && m.requestData();
  }
  function p(s) {
    const m = s[e];
    m && m._render();
  }
  const f = {
    "data-ln-chart": { prop: "name", type: "string", read: W, fallback: "", effect: p, description: "Chart instance name or identifier" },
    "data-ln-chart-source": { type: "string", effect: d, description: "Source store or coordinator identifier" },
    "data-ln-chart-sort": { type: "string", effect: d, description: "Field name to sort chart series data by" },
    "data-ln-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: p, description: "Visual chart render type" },
    "data-ln-chart-x": { type: "string", effect: p, description: "Field name mapping to X axis" },
    "data-ln-chart-y": { type: "string", effect: p, description: "Field name mapping to Y axis" },
    "data-ln-chart-padding": { type: "integer", fallback: 20, min: 0, effect: p, description: "Internal plot padding in pixels" },
    "data-ln-chart-zero": { type: "boolean", effect: p, description: "Forces Y axis scale to start at zero" }
  }, a = Q(f);
  function u(s, m) {
    s && (s.textContent = m);
  }
  function l(s) {
    this.dom = s, G(this, s, a), this.source = s.getAttribute("data-ln-chart-source") || this.name, this.plot = s.querySelector("[data-ln-chart-plot]"), this.line = s.querySelector("[data-ln-chart-line]"), this.area = s.querySelector("[data-ln-chart-area]"), this.labels = s.querySelector("[data-ln-chart-labels]"), this.empty = s.querySelector("[data-ln-chart-empty]"), this.minimum = s.querySelector("[data-ln-chart-min]"), this.maximum = s.querySelector("[data-ln-chart-max]"), this.count = s.querySelector("[data-ln-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const m = this;
    return this._onSetData = function(_) {
      const b = _.detail || {};
      m._data = Array.isArray(b.data) ? b.data : [], m.isLoaded = !0, m._setLoading(!1), m._render();
    }, this._onSetLoading = function(_) {
      m._setLoading(!!(_.detail && _.detail.loading));
    }, this._onRefresh = function() {
      m.requestData();
    }, s.addEventListener("ln-chart:set-data", this._onSetData), s.addEventListener("ln-chart:set-loading", this._onSetLoading), s.addEventListener("ln-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  l.prototype._readOptions = function() {
    const s = this.dom.getAttribute("data-ln-chart-padding"), m = s === null ? NaN : Number(s), _ = (this.dom.getAttribute("data-ln-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ln-chart-x") || "label",
      yField: this.dom.getAttribute("data-ln-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ln-chart-zero") !== "false",
      padding: Number.isFinite(m) && m >= 0 ? m : 16,
      type: _ === "area" || _ === "polygon" ? "area" : "line",
      viewBox: this.plot && _s(this.plot.getAttribute("viewBox")) || n
    };
  }, l.prototype._setLoading = function(s) {
    this.dom.classList.toggle("ln-chart--loading", s), this.dom.setAttribute("aria-busy", s ? "true" : "false");
  }, l.prototype._renderLabels = function(s) {
    if (!this.labels || (this.labels.replaceChildren(), s.count === 0)) return;
    const m = this.name + "-label", _ = '[data-ln-template="' + m + '"]';
    if (!this.dom.querySelector(_) && !document.querySelector(_)) return;
    const b = tt(this.dom, m, "ln-chart");
    if (!b) return;
    const g = J(this.dom);
    for (const h of s.points) {
      const o = b.cloneNode(!0);
      rn(o, {
        label: h.label,
        value: et(h.value, g)
      }), this.labels.appendChild(o);
    }
  }, l.prototype._render = function() {
    const s = this._readOptions(), m = ys(this._data, s);
    this.model = m, this.line && (this.line.setAttribute("points", m.linePoints), this.line.toggleAttribute("hidden", m.count === 0)), this.area && (this.area.setAttribute("points", m.areaPoints), this.area.toggleAttribute("hidden", m.count === 0 || s.type !== "area"));
    const _ = m.count === 0;
    this.dom.classList.toggle("ln-chart--empty", _), this.empty && this.empty.toggleAttribute("hidden", !_);
    const b = J(this.dom);
    u(this.minimum, et(m.min, b)), u(this.maximum, et(m.max, b)), u(this.count, et(m.count, b)), this._renderLabels(m), x(this.dom, "ln-chart:rendered", {
      chart: this.name,
      count: m.count,
      min: m.min,
      max: m.max
    });
  }, l.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ln-chart-source") || this.name, x(this.dom, "ln-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: bs(this.dom.getAttribute("data-ln-chart-sort")),
      filters: {},
      search: ""
    });
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-chart:set-data", this._onSetData), this.dom.removeEventListener("ln-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, U(t, e, l, "ln-chart", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-options", e = "lnOptions";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-options": { prop: "_storeName", type: "string", read: W, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ln-options-value": { prop: "_valueField", type: "string", read: W, fallback: "id", description: "Field name used for option value attribute" },
    "data-ln-options-label": { prop: "_labelField", type: "string", read: W, fallback: "name", description: "Field name used for option visible label text" }
  }, d = Q(n);
  function p(f) {
    this.dom = f, G(this, f, d);
    const a = this;
    return this._onSetData = function(u) {
      u.detail && a._rebuild(u.detail.data || []);
    }, f.addEventListener("ln-options:set-data", this._onSetData), x(f, "ln-options:request-data", { options: this._storeName }), this;
  }
  p.prototype._rebuild = function(f) {
    const a = this.dom, u = this._valueField, l = this._labelField, s = a.getAttribute("data-ln-value") || a.value, m = a.querySelectorAll("option");
    for (let b = m.length - 1; b >= 0; b--)
      m[b].value !== "" && a.removeChild(m[b]);
    for (let b = 0; b < f.length; b++) {
      const g = f[b], h = document.createElement("option");
      h.value = String(g[u]), h.textContent = g[l] != null ? g[l] : "", a.appendChild(h);
    }
    const _ = a.options;
    for (let b = 0; b < _.length; b++)
      if (_[b].value === String(s)) {
        a.value = String(s);
        break;
      }
  }, p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-options:set-data", this._onSetData), delete this.dom[e]);
  }, U(t, e, p, "ln-options", {
    attributes: n
  });
})();
function vs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), d = t.slice(e + 1).trim();
  if (!n) return null;
  const p = {};
  return p[n] = [d], p;
}
function ws(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ln-stat", e = "lnStat";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-stat": { prop: "_storeName", type: "string", read: W, fallback: "", description: "Store or entity name to count" },
    "data-ln-stat-filter": { prop: "_filterRaw", type: "string", read: W, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, d = Q(n);
  function p(f) {
    return this.dom = f, G(this, f, d), this._onSetCount = function(a) {
      f.textContent = ws(a.detail && a.detail.count), f.classList.remove("is-loading");
    }, f.addEventListener("ln-stat:set-count", this._onSetCount), x(f, "ln-stat:request-count", {
      stat: this._storeName,
      filters: vs(this._filterRaw)
    }), this;
  }
  p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, U(t, e, p, "ln-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ln-icon-sprite", e = "#ln-icon-", n = "#ln-icon-custom-", d = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set();
  let f = null;
  const a = (window.LN_ICON_CDN || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), u = (window.LN_ICON_CUSTOM_CDN || "").replace(/\/$/, ""), l = "lni:", s = "lni:v", m = "1";
  function _() {
    try {
      if (localStorage.getItem(s) !== m) {
        for (let c = localStorage.length - 1; c >= 0; c--) {
          const y = localStorage.key(c);
          y && y.indexOf(l) === 0 && localStorage.removeItem(y);
        }
        localStorage.setItem(s, m);
      }
    } catch {
    }
  }
  _();
  function b() {
    return f || (f = document.getElementById(t), f || (f = document.createElementNS("http://www.w3.org/2000/svg", "svg"), f.id = t, f.setAttribute("hidden", ""), f.setAttribute("aria-hidden", "true"), f.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(f, document.body.firstChild))), f;
  }
  function g(c) {
    return c.indexOf(n) === 0 ? u + "/" + c.slice(n.length) + ".svg" : a + "/" + c.slice(e.length) + ".svg";
  }
  function h(c, y) {
    const T = y.match(/viewBox="([^"]+)"/), C = T ? T[1] : "0 0 24 24", E = y.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), v = E ? E[1].trim() : "", A = y.match(/<svg([^>]*)>/i), w = A ? A[1] : "", S = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    S.id = c, S.setAttribute("viewBox", C), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(k) {
      const I = w.match(new RegExp(k + '="([^"]*)"'));
      I && S.setAttribute(k, I[1]);
    }), S.innerHTML = v, b().querySelector("defs").appendChild(S);
  }
  function o(c) {
    if (d.has(c) || p.has(c)) return;
    if (c.indexOf(n) === 0 && !u) {
      console.warn("[ln-icon] Custom icon requested but no CUSTOM_CDN configured:", c);
      return;
    }
    const y = c.slice(1);
    try {
      const C = localStorage.getItem(l + y);
      if (C) {
        h(y, C), d.add(c);
        return;
      }
    } catch {
    }
    p.add(c);
    const T = g(c);
    fetch(T).then(function(C) {
      if (!C.ok) throw new Error(C.status);
      return C.text();
    }).then(function(C) {
      h(y, C), d.add(c), p.delete(c);
      try {
        localStorage.setItem(l + y, C);
      } catch {
      }
    }).catch(function(C) {
      console.error("[ln-icon] Fetch failed for:", y, C), p.delete(c);
    });
  }
  function i(c) {
    const y = 'use[href^="' + e + '"], use[href^="' + n + '"]', T = c.querySelectorAll ? c.querySelectorAll(y) : [];
    if (c.matches && c.matches(y)) {
      const C = c.getAttribute("href");
      C && o(C);
    }
    Array.prototype.forEach.call(T, function(C) {
      const E = C.getAttribute("href");
      E && o(E);
    });
  }
  function r() {
    i(document), ht(function() {
      dn({
        query: 'use[href^="#ln-icon-"]',
        onInit: function(c) {
          i(c);
        }
      }), te(["href"], function(c) {
        if ((c.tagName ? c.tagName.toLowerCase() : "") === "use") {
          const T = c.getAttribute("href");
          T && (T.indexOf(e) === 0 || T.indexOf(n) === 0) && o(T);
        }
      });
    }, "ln-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", r) : r();
})();
const gn = /* @__PURE__ */ new Set([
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
function As(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let d = 0; d <= e.length; d++) n[d] = [d];
  for (let d = 0; d <= t.length; d++) n[0][d] = d;
  for (let d = 1; d <= e.length; d++)
    for (let p = 1; p <= t.length; p++)
      e.charAt(d - 1) === t.charAt(p - 1) ? n[d][p] = n[d - 1][p - 1] : n[d][p] = Math.min(
        n[d - 1][p - 1] + 1,
        n[d][p - 1] + 1,
        n[d - 1][p] + 1
      );
  return n[e.length][t.length];
}
function Es(t, e = gn) {
  if (e.has(t)) return null;
  let n = null, d = 1 / 0;
  const p = Math.max(3, Math.floor(t.length * 0.4));
  for (const f of e) {
    if (Math.abs(t.length - f.length) > 3 || Math.abs(t.length - f.length) >= d) continue;
    const a = As(t, f);
    a < d && (d = a, n = f);
  }
  return d <= p ? n : null;
}
function ir(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Ss(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const d = [], p = [n, ...n.querySelectorAll("*")];
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (a.attributes)
      for (let u = 0; u < a.attributes.length; u++) {
        const l = a.attributes[u];
        if (l.name.startsWith("data-ln-") && l.name.endsWith("-for")) {
          const s = (l.value || "").trim();
          if (!s) {
            d.push({
              type: "id-empty",
              element: a,
              attribute: l.name,
              targetId: "",
              message: `[ln-debug] Empty ID reference in <${a.tagName.toLowerCase()} ${l.name}="">.`
            });
            continue;
          }
          e.getElementById(s) || e.querySelector("#" + ir(s)) || d.push({
            type: "id-unresolved",
            element: a,
            attribute: l.name,
            targetId: s,
            message: `[ln-debug] Unresolved ID reference: <${a.tagName.toLowerCase()} ${l.name}="${s}"> targets "#${s}", but no element with id="${s}" exists in the document.`
          });
        }
      }
  }
  return d;
}
function Ts(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const d = [], p = [n, ...n.querySelectorAll("*")];
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (a.attributes)
      for (let u = 0; u < a.attributes.length; u++) {
        const l = a.attributes[u];
        if (l.name.startsWith("data-ln-") && (l.name.endsWith("-source") || l.name.endsWith("-store")) && l.name !== "data-ln-data-store") {
          const m = (l.value || "").trim();
          if (!m) {
            d.push({
              type: "store-empty",
              element: a,
              attribute: l.name,
              storeName: "",
              message: `[ln-debug] Empty store reference in <${a.tagName.toLowerCase()} ${l.name}="">.`
            });
            continue;
          }
          const _ = ir(m), b = e.querySelector(`[data-ln-data-store="${_}"], [data-ln-store="${_}"]`), g = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(m);
          !b && !g && d.push({
            type: "store-unresolved",
            element: a,
            attribute: l.name,
            storeName: m,
            message: `[ln-debug] Unresolved store reference: <${a.tagName.toLowerCase()} ${l.name}="${m}"> targets store "${m}", but no [data-ln-data-store="${m}"] exists in the document.`
          });
        }
      }
  }
  return d;
}
function Cs(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], d = Array.from(e.querySelectorAll("[data-ln-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ln-data-store") && d.unshift(e);
  const p = /* @__PURE__ */ new Map();
  for (let f = 0; f < d.length; f++) {
    const a = d[f], u = (a.getAttribute("data-ln-data-store") || "").trim();
    u && (p.has(u) || p.set(u, []), p.get(u).push(a));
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
function ks(t = typeof document < "u" ? document : null, e = gn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const d = [], p = [n, ...n.querySelectorAll("*")];
  for (let f = 0; f < p.length; f++) {
    const a = p[f];
    if (a.attributes)
      for (let u = 0; u < a.attributes.length; u++) {
        const l = a.attributes[u];
        if (!l.name.startsWith("data-ln-") || e.has(l.name)) continue;
        const s = Es(l.name, e);
        d.push({
          type: "attribute-unknown",
          element: a,
          attribute: l.name,
          suggestion: s,
          message: `[ln-debug] Unknown attribute "${l.name}" on <${a.tagName.toLowerCase()}>.${s ? ` Did you mean "${s}"?` : ""}`
        });
      }
  }
  return d;
}
function Qe(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || gn, d = Ss(t), p = Ts(t), f = Cs(t), a = ks(t, n), u = [
    ...d,
    ...p,
    ...f,
    ...a
  ];
  if (!e.silent)
    for (let l = 0; l < u.length; l++)
      console.warn(u[l].message);
  return {
    idIssues: d,
    storeIssues: p,
    uniquenessIssues: f,
    spellingIssues: a,
    total: u.length
  };
}
let qe = null;
function ce(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !Bt()) return;
  clearTimeout(qe);
  const d = () => {
    qe = setTimeout(() => {
      qe = null;
      const p = Qe(t);
      n && n(p);
    }, e);
  };
  if (ui() > 0) return lt(d);
  d();
}
function Ls(t, e, n, d) {
  t === "event" ? (console.groupCollapsed("[ln-debug] event", e), console.log("target", n), console.log("detail", d), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ln-debug] attr", e), console.log("target", n), console.log("old → new", d.oldValue, "→", d.newValue), console.groupEnd());
}
let Tt = [];
function xs() {
  Tt = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && Tt.push(document.body);
}
function rr(t) {
  if (t === window || t === document)
    return Tt.indexOf(document.body) !== -1;
  for (let e = 0; e < Tt.length; e++)
    if (Tt[e].contains(t)) return !0;
  return !1;
}
function Is(t, e, n, d) {
  rr(n) && Ls(t, e, n, d);
}
function Xe() {
  xs(), mr(Tt.length > 0 ? Is : null, Tt.length > 0 ? rr : null);
}
function Gn() {
  Xe();
}
function qs() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, ht(function() {
    Xe(), te(["data-ln-debug"], Xe);
  }, "ln-debug")));
}
(function() {
  const t = "data-ln-debug", e = "lnDebug";
  if (typeof window < "u" && window[e] !== void 0) return;
  const n = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  qs();
  function d(f) {
    return this.dom = f, ce(f), Gn(), this;
  }
  d.prototype.verify = function(f, a) {
    return Qe(f || (this.dom ? this.dom.ownerDocument || this.dom : document), a);
  }, d.prototype.destroy = function() {
    delete this.dom[e], Gn();
  };
  const p = U(t, e, d, "ln-debug", {
    attributes: n,
    onInit: (f) => ce(f),
    onSubtreeChange: (f) => ce(f)
  });
  p.verify = function(f, a) {
    return Qe(f || document, a);
  }, p.schedule = function(f, a, u) {
    return ce(f || document, a, u);
  };
})();
