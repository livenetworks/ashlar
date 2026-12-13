function Xn() {
  return typeof window > "u" ? !1 : window.lnDebug === !0 ? !0 : !!(window.lnCore && window.lnCore._debugSink);
}
function Kt() {
  if (Xn()) return !0;
  if (typeof document < "u") {
    if (document.documentElement && document.documentElement.hasAttribute("data-ln-debug")) return !0;
    if (document.body)
      return document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null;
  }
  return !1;
}
function tn(t) {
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
      for (let f = 1; f < e.length; f++)
        if (e[f] && e[f].nodeType === 1) {
          l = e[f];
          break;
        }
      if (!tn(l))
        return;
    }
    t.apply(console, e);
  };
}
function dr(t, e) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = t, window.lnCore._debugIsContained = e || null;
}
function ur(t) {
  window.lnCore = window.lnCore || {}, window.lnCore._persistSink = t;
}
function q(t, e, n) {
  const l = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, l), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: l
  }));
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.dispatch = q);
function j(t, e, n) {
  const l = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, l);
  const f = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: l
  });
  return t.dispatchEvent(f), f;
}
function Yn(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter();
  const l = {
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  l[n] = t.name, q(t.dom, e, l);
}
function yt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      yt(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function Jt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function qt(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function fr(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function en(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function hr(t, e) {
  return !t || !document.contains(t) || en(t) || e && typeof t[e] != "function" ? !1 : Jt(t);
}
function Jn(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  return !(!n || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || n.startsWith("mailto:") || n.startsWith("tel:") || n === "#" || n.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function At(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ln-value") ? t.getAttribute("data-ln-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function Zn(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function nn(t, e) {
  const n = !!(e && e.typed), l = e && e.exclude, f = {}, d = t.elements, s = {};
  if (n)
    for (let c = 0; c < d.length; c++) {
      const a = d[c];
      a.name && a.type === "checkbox" && !a.disabled && (s[a.name] = (s[a.name] || 0) + 1);
    }
  for (let c = 0; c < d.length; c++) {
    const a = d[c];
    if (!(!a.name || a.disabled || a.type === "file" || a.type === "submit" || a.type === "button") && !(l && a.matches && a.matches(l)))
      if (a.type === "checkbox")
        n && s[a.name] === 1 ? f[a.name] = a.checked : (f[a.name] || (f[a.name] = []), a.checked && f[a.name].push(a.value));
      else if (a.type === "radio")
        a.checked && (f[a.name] = a.value);
      else if (a.type === "select-multiple") {
        f[a.name] = [];
        for (let o = 0; o < a.options.length; o++)
          a.options[o].selected && f[a.name].push(a.options[o].value);
      } else if (n && a.type === "hidden")
        f[a.name] = a.value;
      else if (n && (a.type === "number" || a.type === "range")) {
        const o = Number(a.value);
        f[a.name] = a.value === "" || isNaN(o) ? null : o;
      } else
        f[a.name] = a.value;
  }
  return f;
}
function ge(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function rn(t, e) {
  const n = t.elements, l = [], f = {};
  for (let d = 0; d < n.length; d++) {
    const s = n[d];
    s.name && s.type === "checkbox" && (f[s.name] = (f[s.name] || 0) + 1);
  }
  for (let d = 0; d < n.length; d++) {
    const s = n[d];
    if (s.type === "file" || s.type === "submit" || s.type === "button") continue;
    const c = s.getAttribute("data-ln-fill-as") || s.name;
    if (!c || !(c in e)) continue;
    const a = e[c];
    if (s.type === "checkbox") {
      if (Array.isArray(a))
        s.checked = a.indexOf(s.value) !== -1;
      else if (f[s.name] > 1) {
        const o = String(a).split(",").map(function(h) {
          return h.trim();
        });
        s.checked = o.indexOf(s.value) !== -1;
      } else
        s.checked = ge(a);
      l.push(s);
    } else if (s.type === "radio")
      s.checked = s.value === String(a), l.push(s);
    else if (s.type === "select-multiple") {
      if (Array.isArray(a))
        for (let o = 0; o < s.options.length; o++)
          s.options[o].selected = a.indexOf(s.options[o].value) !== -1;
      l.push(s);
    } else
      s.value = a, s.tagName === "SELECT" && a != null && s.setAttribute("data-ln-value", a), l.push(s);
  }
  return l;
}
function on(t, e, { get: n, set: l }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(f) {
      l ? l.call(this, f, (d) => e.set.call(this, d)) : e.set.call(this, f);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = ge, window.lnCore.populateForm = rn, window.lnCore.serializeForm = nn, window.lnCore.resolveFormMethod = Zn);
function St(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function $t(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function ti(t, e = "ln-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const ei = {};
function pr(t, e) {
  ei[t] = e;
}
function mr(t) {
  return ei[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = pr, window.lnCore.getDataMapper = mr);
function tt(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function jt() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, yt(function() {
    new MutationObserver(function() {
      q(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const ni = {};
function ii(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  ni[n] = e;
}
function Lt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return ni[e] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = ii, window.lnCore.getLocaleFallback = Lt, window.lnCore.ensureLocaleObserver = jt);
function gr(t) {
  const e = t.length, n = new Int32Array(e), l = [];
  for (let s = 0; s < e; s++) {
    const c = t[s];
    let a = 0, o = l.length;
    for (; a < o; ) {
      const h = a + o >> 1;
      t[l[h]] < c ? a = h + 1 : o = h;
    }
    n[s] = a > 0 ? l[a - 1] : -1, l[a] = s;
  }
  const f = new Array(l.length);
  let d = l.length ? l[l.length - 1] : -1;
  for (let s = l.length - 1; s >= 0; s--)
    f[s] = t[d], d = n[d];
  return f;
}
function _r(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function Zt(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (let p = 0; p < e.length; p++) n.set(e[p], p);
  const l = [];
  let f = !0, d = !1;
  for (let p = t.firstChild; p; p = p.nextSibling) {
    const g = n.get(p);
    if (g === void 0) {
      d = !0;
      continue;
    }
    l.length && g < l[l.length - 1] && (f = !1), l.push(g);
  }
  if (d)
    if (!l.length)
      t.textContent = "";
    else
      for (let p = t.firstChild; p; ) {
        const g = p.nextSibling;
        n.has(p) || t.removeChild(p), p = g;
      }
  const s = new Uint8Array(e.length), c = f ? l : gr(l);
  for (let p = 0; p < c.length; p++) s[c[p]] = 1;
  let a = null, o = null, h = null;
  for (let p = e.length - 1; p >= 0; p--) {
    const g = e[p];
    if (g.parentNode !== t) {
      o || (o = document.createDocumentFragment()), o.insertBefore(g, o.firstChild), h = g;
      continue;
    }
    o && (t.insertBefore(o, a), o = null, a = h), !s[p] && g.nextSibling !== a && _r(t, g, a), a = g;
  }
  o && t.insertBefore(o, a);
}
const de = /* @__PURE__ */ new Map();
function _e(t, e) {
  let n = de.has(t) ? de.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ln-template") !== t) && (n = document.querySelector('[data-ln-template="' + t + '"]'), n ? de.set(t, new WeakRef(n)) : de.delete(t)), n ? n.content.cloneNode(!0) : (console.warn("[" + (e || "ln-core") + '] Template "' + t + '" not found'), null);
}
function ot(t, e, n) {
  if (t) {
    const l = t.querySelector('[data-ln-template="' + e + '"]');
    if (l) return l.content.cloneNode(!0);
  }
  return _e(e, n);
}
const sn = "[data-ln-fillable], [data-ln-render-key]";
function Qt(t, e) {
  const n = e.parentElement, l = n ? n.closest(sn) : null;
  return l !== null && l !== t && t.contains(l);
}
function ri(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function dt(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(sn) !== null, l = t.querySelectorAll("[data-ln-field]");
  for (let c = 0; c < l.length; c++) {
    const a = l[c], o = e[a.getAttribute("data-ln-field")];
    o === void 0 || n && Qt(t, a) || ri(a, o);
  }
  const f = t.querySelectorAll("[data-ln-attr]");
  for (let c = 0; c < f.length; c++) {
    const a = f[c];
    if (n && Qt(t, a)) continue;
    const o = a.getAttribute("data-ln-attr").split(",");
    for (let h = 0; h < o.length; h++) {
      const p = o[h].trim().split(":");
      if (p.length !== 2) continue;
      const g = p[0].trim(), m = e[p[1].trim()];
      if (m !== void 0)
        if (m === null)
          a.hasAttribute(g) && (a.removeAttribute(g), g === "value" && "value" in a && (a.value = ""));
        else {
          const u = String(m);
          a.getAttribute(g) !== u && (a.setAttribute(g, u), g === "value" && "value" in a && (a.value = u));
        }
    }
  }
  const d = t.querySelectorAll("[data-ln-show]");
  for (let c = 0; c < d.length; c++) {
    const a = d[c], o = a.getAttribute("data-ln-show");
    o in e && !(n && Qt(t, a)) && a.classList.toggle("hidden", !e[o]);
  }
  const s = t.querySelectorAll("[data-ln-class]");
  for (let c = 0; c < s.length; c++) {
    const a = s[c];
    if (n && Qt(t, a)) continue;
    const o = a.getAttribute("data-ln-class").split(",");
    for (let h = 0; h < o.length; h++) {
      const p = o[h].trim().split(":");
      if (p.length !== 2) continue;
      const g = p[0].trim(), m = p[1].trim();
      m in e && a.classList.toggle(g, !!e[m]);
    }
  }
  return t;
}
function br(t, e) {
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
      const e = t.target, n = e.querySelector(sn) !== null, l = e.querySelectorAll("[data-ln-field]");
      for (let f = 0; f < l.length; f++)
        n && Qt(e, l[f]) || ri(l[f], null);
    }
})));
function an(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    d.textContent.indexOf("{{") !== -1 && (d.textContent = d.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(s, c) {
        return e[c] != null ? e[c] : "";
      }
    ));
  }
  const l = function(d, s) {
    return e[s] != null ? e[s] : "";
  }, f = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && f.push(t);
  for (let d = 0; d < f.length; d++) {
    const s = f[d], c = s.attributes;
    for (let a = 0; a < c.length; a++) {
      const o = c[a];
      o.value.indexOf("{{") !== -1 && s.setAttribute(o.name, o.value.replace(/\{\{\s*(\w+)\s*\}\}/g, l));
    }
  }
  return t;
}
const yr = /\{\{\s*(\w+)\s*\}\}/g;
function An(t, e) {
  return t.replace(yr, function(n, l) {
    const f = e[l];
    return f ?? "";
  });
}
function oi(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    if (d.nodeValue.indexOf("{{") === -1) continue;
    const s = d.parentNode;
    e.push({ node: d, el: s.childNodes.length === 1 ? s : null, raw: d.nodeValue, last: d.nodeValue });
  }
  const l = [], f = Array.from(t.querySelectorAll("*"));
  f.push(t);
  for (let d = 0; d < f.length; d++) {
    const s = f[d].attributes;
    for (let c = 0; c < s.length; c++)
      s[c].value.indexOf("{{") !== -1 && l.push({ el: f[d], name: s[c].name, raw: s[c].value, last: s[c].value });
  }
  return { texts: e, attrs: l };
}
function Ne(t, e) {
  const n = t.texts;
  for (let f = 0; f < n.length; f++) {
    const d = n[f], s = An(d.raw, e);
    s !== d.last && (d.last = s, d.el ? d.el.textContent = s : d.node.nodeValue = s);
  }
  const l = t.attrs;
  for (let f = 0; f < l.length; f++) {
    const d = l[f], s = An(d.raw, e);
    s !== d.last && (d.last = s, d.el.setAttribute(d.name, s), d.name === "value" && "value" in d.el && (d.el.value = s));
  }
}
function Fe(t, e, n, l) {
  const f = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const c = n[s];
    c !== null && (f.has(c) ? d.add(c) : f.add(c));
  }
  !d.size || !Kt() || console.warn(
    "[" + t + '] "' + e + '": duplicate keys ' + Array.from(d).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    l
  );
}
const Pe = "data-ln-render-key";
function vr(t, e) {
  const n = t.get(e);
  if (n === void 0) return;
  if (!Array.isArray(n))
    return t.delete(e), n;
  const l = n.shift();
  return n.length || t.delete(e), l;
}
function wr(t, e, n, l) {
  const f = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
  for (let s = 0; s < e.length; s++) {
    const c = e[s].getAttribute(Pe);
    f.has(c) ? d.add(c) : f.add(c);
  }
  d.size && console.warn(
    "[" + (l || "ln-core") + '] renderList "' + n + '": duplicate keys ' + Array.from(d).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    t
  );
}
function Ar(t, e, n, l, f, d) {
  const s = /* @__PURE__ */ new Map();
  for (let a = t.firstChild; a; a = a.nextSibling) {
    const o = a.nodeType === 1 ? a.getAttribute(Pe) : null;
    if (o === null) continue;
    const h = s.get(o);
    h === void 0 ? s.set(o, a) : Array.isArray(h) ? h.push(a) : s.set(o, [h, a]);
  }
  const c = [];
  for (let a = 0; a < e.length; a++) {
    const o = e[a], h = String(l(o));
    let p = vr(s, h);
    if (!p) {
      const g = _e(n, d);
      if (!g || (an(g, o), p = g.firstElementChild, !p)) continue;
      p.setAttribute(Pe, h);
    }
    f(p, o, a), c.push(p);
  }
  Zt(t, c), Kt() && wr(t, c, n, d);
}
function ln(t, e) {
  const n = {}, l = t.querySelectorAll("[" + e + "]");
  for (let f = 0; f < l.length; f++)
    n[l[f].getAttribute(e)] = l[f].textContent, l[f].remove();
  return n;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = an, window.lnCore.fill = dt, window.lnCore.lnFill = br, window.lnCore.renderList = Ar);
function $(t, e, n) {
  const l = t.getAttribute(e);
  return l === null ? n : l;
}
function zt(t, e, n) {
  const l = parseInt(t.getAttribute(e), 10);
  return isNaN(l) ? n : l;
}
function Ct(t, e, n = !1) {
  const l = t.getAttribute(e);
  if (l === null) return !!n;
  const f = l.trim().toLowerCase();
  return !(f === "false" || f === "0");
}
function cn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Ce = /* @__PURE__ */ new Map();
function si(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Ce.has(n)) return Ce.get(n);
  const l = new Set(t || []), f = function(d, s) {
    const c = d.getAttribute(s);
    return c !== null && l.has(c) ? c : e;
  };
  return Ce.set(n, f), f;
}
function ai(t, e, n) {
  const l = parseFloat(t.getAttribute(e));
  return isNaN(l) ? n : l;
}
function dn(t, e, n) {
  const l = t.getAttribute(e);
  if (!l) return n;
  try {
    return JSON.parse(l);
  } catch {
    return n;
  }
}
function li(t, e, n, l, f) {
  if (!t || e === null) return !0;
  const d = l || "ln-component", s = t.type;
  if (s === "trigger" || s === "marker" || s === "string" || s === "list" || !s || e === "" && t.fallback !== void 0)
    return !0;
  const c = (a) => {
    f ? console.warn(a, f) : console.warn(a);
  };
  if (s === "boolean") {
    const a = e.trim().toLowerCase();
    return a !== "" && a !== "true" && a !== "false" && a !== "1" && a !== "0" ? (c(`[${d}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (s === "enum") {
    const a = t.values || [];
    return a.includes(e) ? !0 : (c(`[${d}] Invalid value "${e}" for attribute "${n}". Allowed: ${a.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (s === "integer") {
    if (!/^-?\d+$/.test(e))
      return c(`[${d}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const a = parseInt(e, 10);
    return t.min !== void 0 && a < t.min ? (c(`[${d}] Value ${a} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && a > t.max ? (c(`[${d}] Value ${a} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (s === "float")
    return isNaN(Number(e)) ? (c(`[${d}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (s === "json")
    try {
      return JSON.parse(e), !0;
    } catch (a) {
      return c(`[${d}] Invalid JSON for attribute "${n}": ${a.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function Q(t, e, n) {
  for (const l in n) {
    const [f, d, s] = n[l];
    Object.defineProperty(t, l, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return f(e, d, s);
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
    const l = t[n];
    if (!l || !l.prop) continue;
    let f = l.read;
    if (!f && l.type)
      switch (l.type) {
        case "enum":
          f = si(l.values, l.fallback);
          break;
        case "integer":
          f = zt;
          break;
        case "float":
          f = ai;
          break;
        case "boolean":
          f = Ct;
          break;
        case "list":
          f = cn;
          break;
        case "json":
          f = dn;
          break;
        case "string":
        default:
          f = $;
          break;
      }
    f || (f = $), e[l.prop] = [f, n, l.fallback];
  }
  return e;
}
function Er(t) {
  const e = {};
  for (const n in t) {
    const l = t[n];
    l && l.effect && (e[n] = l.effect);
  }
  return Object.keys(e).length ? e : null;
}
function Sr(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = Q, window.lnCore.attrSpec = X, window.lnCore.attrStr = $, window.lnCore.attrInt = zt, window.lnCore.attrBool = Ct, window.lnCore.attrList = cn, window.lnCore.attrEnum = si, window.lnCore.attrFloat = ai, window.lnCore.attrJson = dn);
const ke = 100, Be = /* @__PURE__ */ new Map();
let He = !1;
function Tr() {
  Be.clear(), He = !1;
}
function ci() {
  return Xn() ? {} : null;
}
function di(t, e, n, l) {
  let f = Be.get(e);
  f || Be.set(e, f = /* @__PURE__ */ new Map());
  let d = f.get(n);
  d || f.set(n, d = { count: 0, round: null }), d.round !== t && (d.round = t, He || (He = !0, setTimeout(Tr, 0)), ++d.count === ke && console.warn(
    n ? "[ln-core] " + l + ': the effect for "' + n + '" ran ' + ke + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ln-core] A render function ran " + ke + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function be(t, e) {
  if (!t[e.attribute]) {
    window.lnCore._persistSink && t.hasAttribute && t.hasAttribute("data-ln-persist") && window.lnCore._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function ui(t, e, n, l) {
  if (t.nodeType !== 1) return;
  const d = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", s = { selector: e, attribute: n, ComponentFn: l };
  if (t.matches && t.matches(d) && be(t, s), t.querySelectorAll) {
    const c = t.querySelectorAll(d);
    for (let a = 0; a < c.length; a++)
      be(c[a], s);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function Cr() {
  typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = (window.lnCore._bootHolds || 0) + 1);
}
function Le() {
  if (typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = Math.max(0, (window.lnCore._bootHolds || 0) - 1), window.lnCore._bootHolds === 0 && window.lnCore._bootQueue)) {
    const t = window.lnCore._bootQueue;
    window.lnCore._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function fi() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function ht(t) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function hi() {
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function pi(t) {
  const e = hi(), n = t.observed || [];
  for (let l = 0; l < n.length; l++) {
    const f = n[l];
    e.byAttr.has(f) || e.byAttr.set(f, []), e.byAttr.get(f).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const l in t.attributes) {
      e.byDeclaredAttr.has(l) || e.byDeclaredAttr.set(l, []);
      const f = e.byDeclaredAttr.get(l);
      f.some((d) => d.componentTag === t.componentTag) || f.push({
        spec: t.attributes[l],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const l = Sr(t);
    if (l === null)
      e.reactiveWildcard.push(t);
    else
      for (const f of l)
        e.byReactive.has(f) || e.byReactive.set(f, []), e.byReactive.get(f).push(t);
  }
  t.persist && e.persist.push(t);
}
function En(t, e, n, l, f) {
  for (let d = 0; d < t.length; d++) {
    const s = t[d];
    if (!e[s.attribute]) continue;
    const a = s.effects && s.effects[n] || (s.onAttrChange && (!s.declared || s.declared.has(n)) ? s.onAttrChange : null);
    a && (f && di(f, e, n, s.componentTag), a(e, n, l));
  }
}
function kr(t, e) {
  const n = t.attributeName, l = n.indexOf("data-ln-") === 0, f = hi(), d = f.byAttr.get(n), s = n.indexOf("data-") === 0 ? f.byReactive.get(n) : void 0, c = Kt() && f.byDeclaredAttr && f.byDeclaredAttr.has(n);
  if (!l && !d && !c && !s)
    return;
  const a = t.target;
  if (t.oldValue !== a.getAttribute(n)) {
    if (c && tn(a)) {
      const o = f.byDeclaredAttr.get(n), h = a.getAttribute(n);
      for (let p = 0; p < o.length; p++)
        li(o[p].spec, h, n, o[p].componentTag, a);
    }
    if (window.lnCore._debugSink && (l || d || s) && window.lnCore._debugSink("attr", n, a, { oldValue: t.oldValue, newValue: a.getAttribute(n) }), s && En(s, a, n, t.oldValue, e), l && f.reactiveWildcard.length && En(f.reactiveWildcard, a, n, t.oldValue, e), !!d)
      for (let o = 0; o < d.length; o++) {
        const h = d[o];
        if (h.handler) {
          h.handler(a, n, t.oldValue);
          continue;
        }
        h.onAttributeChange && a[h.attribute] ? h.onAttributeChange(a, n) : (ui(a, h.selector, h.attribute, h.ComponentFn), h.onInit && h.onInit(a));
      }
  }
}
function mi() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, yt(function() {
    new MutationObserver(function(e) {
      const n = ci();
      for (let l = 0; l < e.length; l++)
        try {
          kr(e[l], n);
        } catch (f) {
          console.error("[ln-core] mutation handler failed", e[l].target, f);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ln-core"));
}
function un() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function fn() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function Sn(t, e) {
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
function gi(t) {
  const e = un();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const f = n.nodeType === 1 ? n : n.parentElement;
    if (f && (f.isContentEditable || f.closest && f.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const l = fn();
  if (t.target && l.length)
    for (let f = 0; f < l.length; f++) {
      const d = l[f], s = d.query, c = t.target.nodeType === 1 ? t.target.matches && t.target.matches(s) ? t.target : t.target.closest ? t.target.closest(s) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(s) : null;
      c && d.onSubtreeChange(c, t);
    }
  for (let f = 0; f < t.addedNodes.length; f++) {
    const d = t.addedNodes[f];
    if (d.nodeType !== 1) continue;
    const s = !!(d.firstElementChild || d.children && d.children.length);
    for (let c = 0; c < e.length; c++) {
      const a = e[c], o = a.query;
      if (o && (d.matches && d.matches(o) && (a.ComponentFn && be(d, a), a.onInit && a.onInit(d)), s && d.querySelectorAll)) {
        const h = d.querySelectorAll(o);
        for (let p = 0; p < h.length; p++)
          a.ComponentFn && be(h[p], a), a.onInit && a.onInit(h[p]);
      }
    }
  }
  for (let f = 0; f < t.removedNodes.length; f++) {
    const d = t.removedNodes[f];
    if (d.nodeType !== 1 || document.contains(d)) continue;
    const s = !!(d.firstElementChild || d.children && d.children.length);
    for (let c = 0; c < e.length; c++) {
      const a = e[c], o = a.query;
      if (o && (d.matches && d.matches(o) && Sn(d, a), s && d.querySelectorAll)) {
        const h = d.querySelectorAll(o);
        for (let p = 0; p < h.length; p++) Sn(h[p], a);
      }
    }
  }
}
function _i() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, yt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const l = e[n];
        if (l.type === "childList")
          try {
            gi(l);
          } catch (f) {
            console.error("[ln-core] lifecycle handler failed", l.target, f);
          }
      }
    });
    window.lnCore._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ln-core"));
}
function bi(t) {
  if (typeof window > "u") return t();
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let l = 0; l < n.length; l++) {
    const f = n[l];
    if (f.type === "childList")
      try {
        gi(f);
      } catch (d) {
        console.error("[ln-core] lifecycle handler failed", f.target, d);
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
function se(t, e) {
  pi({ observed: t, handler: e }), mi();
}
function hn(t) {
  if (!t || !t.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  un().push(t), t.onSubtreeChange && fn().push(t), _i();
}
function U(t, e, n, l, f = {}) {
  const d = f.extraAttributes || [], s = f.onAttributeChange || null, c = f.onSubtreeChange || null, a = f.onInit || null, o = f.onAttrChange || null, h = f.effects || null, p = f.attributes || null, g = p ? Er(p) : h, m = p ? new Set(Object.keys(p)) : null, u = f.persist || null;
  function r(x) {
    const v = x || document.body;
    if (ui(v, t, e, n), p && Kt())
      for (const A in p) {
        const S = p[A], b = Array.from(v.querySelectorAll("[" + A + "]"));
        v.matches && v.matches("[" + A + "]") && b.push(v);
        for (let w = 0; w < b.length; w++) {
          const E = b[w];
          tn(E) && li(S, E.getAttribute(A), A, l, E);
        }
      }
    a && a(v);
  }
  const i = [];
  if (t.indexOf("[") !== -1) {
    const x = /\[([\w-]+)/g;
    let v;
    for (; (v = x.exec(t)) !== null; )
      i.push(v[1]);
  } else
    i.push(t);
  pi({
    selector: t,
    attribute: e,
    componentTag: l,
    attributes: p,
    ComponentFn: n,
    onInit: a,
    observed: i.concat(d),
    onAttributeChange: s,
    onAttrChange: o,
    effects: g,
    declared: m,
    persist: u
  }), mi();
  const _ = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, y = f.subtreeQuery || (_ ? t : "[" + t + "]"), T = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: a,
    onSubtreeChange: c,
    query: y
  };
  un().push(T), c && y && fn().push(T), _i(), window[e] = r, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = U, window.lnCore.observeLifecycle = hn, window.lnCore.withoutLifecycle = bi);
  function C() {
    fi() > 0 ? ht(function() {
      r(document.body);
    }) : r(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", C) : C(), r;
}
function we(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const l = t[n];
    if (!(l === "" || l == null) && (e = !0, !Number.isFinite(Number(l))))
      return "string";
  }
  return e ? "number" : "string";
}
function Ae(t, e, n, l) {
  if (n === "number") {
    const s = parseFloat(t), c = parseFloat(e);
    return (isNaN(s) ? 0 : s) - (isNaN(c) ? 0 : c);
  }
  const f = t != null ? String(t) : "", d = e != null ? String(e) : "";
  return l ? l.compare(f, d) : f < d ? -1 : f > d ? 1 : 0;
}
function Rt(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const f = ci();
      f && di(f, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.createBatcher = Rt);
function yi(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, l = t.threshold != null ? t.threshold : 25, f = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const d = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, s = typeof t.onChange == "function" ? t.onChange : function() {
  }, c = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
  let h = 0, p = 0, g = 0, m = { sort: null, filters: {}, search: "" }, u = null, r = 0, i = 0, _ = !1;
  function y(v) {
    a.set(v, ++r);
  }
  function T() {
    return !!(m && (m.search || m.filters && Object.keys(m.filters).length));
  }
  function C() {
    if (c.size <= e) return;
    const v = Array.from(c.keys()).sort(function(S, b) {
      return (a.get(S) || 0) - (a.get(b) || 0);
    });
    let A = 0;
    for (; c.size > e && A < v.length; )
      c.delete(v[A]), a.delete(v[A]), A++;
  }
  function x(v, A) {
    o.add(v), d(m, v, A);
  }
  return {
    get: function(v) {
      return c.get(v);
    },
    has: function(v) {
      return c.has(v);
    },
    peek: function() {
      return c.size ? c.values().next().value : void 0;
    },
    get logicalTotal() {
      return h;
    },
    get grandTotal() {
      return p;
    },
    get queryGen() {
      return g;
    },
    get size() {
      return c.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(v, A) {
      clearTimeout(u), i = v;
      for (let I = v; I < A; I++)
        c.has(I) && y(I);
      if (h <= 0) return;
      const S = Math.max(0, v - l), b = Math.min(h, A + l), w = Math.floor(S / n), E = Math.floor(Math.max(0, b - 1) / n);
      let k = -1;
      for (let I = w; I <= E; I++) {
        const R = I * n, D = Math.min(n, h - R);
        let M = !1;
        const F = Math.max(R, S), B = Math.min(R + D, b);
        for (let z = F; z < B; z++)
          if (!c.has(z)) {
            M = !0;
            break;
          }
        if (M && !o.has(R)) {
          k = R;
          break;
        }
      }
      k !== -1 && (u = setTimeout(function() {
        x(k, n);
      }, f));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(v) {
      if (v = v || {}, v.queryGen != null && v.queryGen !== g) return !1;
      const A = v.offset || 0, S = v.data || [];
      let b = 0;
      for (let w = 0; w < S.length; w++)
        S[w] != null && b++;
      if (b === 0 && v.filtered > 0)
        return o.delete(A), !1;
      _ && (c.clear(), a.clear(), _ = !1), p = v.total != null ? v.total : p, h = v.filtered != null ? v.filtered : v.data ? v.data.length : h;
      for (let w = 0; w < S.length; w++)
        S[w] != null && (c.set(A + w, S[w]), y(A + w));
      return o.delete(A), C(), s(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(v) {
      v && (m = v), x(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ln-table--loading is the refresh affordance).
    invalidate: function(v) {
      g++, o.clear(), clearTimeout(u), v && (m = v), _ = !0, x(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      g++, o.clear(), clearTimeout(u), _ = !0;
      const v = Math.max(0, Math.floor(i / n) * n);
      x(v, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(v) {
      o.delete(v);
    },
    destroy: function() {
      clearTimeout(u), c.clear(), a.clear(), o.clear();
    },
    configure: function(v) {
      v = v || {};
      let A = !1;
      if (v.windowSize != null && v.windowSize > 0 && v.windowSize !== e) {
        const S = v.windowSize < e;
        e = v.windowSize, S && C(), A = !0;
      }
      v.pageSize != null && v.pageSize > 0 && (n = v.pageSize), v.threshold != null && v.threshold >= 0 && (l = v.threshold), v.fetchDebounce != null && v.fetchDebounce >= 0 && (f = v.fetchDebounce), A && s();
    },
    setGrandTotal: function(v) {
      v == null || isNaN(v) || v < 0 || (p = v, T() || (h = v), s());
    }
  };
}
function vi(t) {
  return (t || "").replace(/^#/, "");
}
function ne(t) {
  const e = t === void 0 ? location.hash : t, n = {}, l = vi(e);
  if (!l) return n;
  const f = l.split("&");
  for (let d = 0; d < f.length; d++) {
    const s = f[d];
    if (!s) continue;
    const c = s.indexOf(":"), a = c > -1 ? s.slice(0, c) : s, o = c > -1 ? s.slice(c + 1) : "";
    if (a)
      try {
        n[a] = decodeURIComponent(o);
      } catch {
        n[a] = o;
      }
  }
  return n;
}
function ut(t) {
  if (!t) return null;
  const e = ne();
  return t in e ? e[t] : null;
}
function _t(t, e) {
  if (!t) return;
  const n = ne();
  e == null ? delete n[t] : n[t] = String(e);
  const f = Object.keys(n).map(function(d) {
    const s = n[d];
    return s === "" ? d : d + ":" + encodeURIComponent(s);
  }).join("&");
  vi(location.hash) !== f && (location.hash = f);
}
function pn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function Et(t, e) {
  if (!t || !t.hasAttribute("data-ln-hash")) return null;
  const n = t.getAttribute("data-ln-hash");
  if (n && n.trim() !== "") return n.trim();
  const l = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return l ? e ? l + "-" + e : l : e || null;
}
function wi(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ue(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Ai(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function ze(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), l = t.slice(e + 1), f = l ? l.split(",").map(function(d) {
    try {
      return decodeURIComponent(d);
    } catch {
      return d;
    }
  }).filter(Boolean) : [];
  return { key: n, values: f };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = ne, window.lnCore.hashGet = ut, window.lnCore.hashSet = _t, window.lnCore.hashLinkClick = pn, window.lnCore.resolveHashNamespace = Et, window.lnCore.hashSortEncode = wi, window.lnCore.hashSortDecode = Ue, window.lnCore.hashFilterEncode = Ai, window.lnCore.hashFilterDecode = ze);
function Lr(t) {
  return (t || "").replace(/^\?/, "");
}
function Ke(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, l = Lr(e);
  if (!l) return n;
  const f = new URLSearchParams(l);
  for (const [d, s] of f.entries())
    n[d] = s;
  return n;
}
function Dt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function Ee(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const l = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", l);
}
function xt(t, e) {
  if (!t || !t.hasAttribute("data-ln-query")) return null;
  const n = t.getAttribute("data-ln-query");
  if (n && n.trim() !== "") return n.trim();
  const l = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return l ? e ? l + "_" + e : l : e || null;
}
function Ei(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function je(t, e) {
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
function Si(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function We(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = Ke, window.lnCore.queryGet = Dt, window.lnCore.querySet = Ee, window.lnCore.resolveQueryParam = xt, window.lnCore.querySortEncode = Ei, window.lnCore.querySortDecode = je, window.lnCore.queryFilterEncode = Si, window.lnCore.queryFilterDecode = We);
function ye(t, e, n, l) {
  const f = typeof l == "number" ? l : 4, d = window.innerWidth, s = window.innerHeight, c = e.width, a = e.height, o = (n || "bottom").split("-"), h = o[0], p = o[1] === "start" || o[1] === "end" ? o[1] : "center", g = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, m = g[h] || g.bottom;
  function u(T) {
    return T === "top" || T === "bottom" ? p === "start" ? t.left : p === "end" ? t.right - c : t.left + (t.width - c) / 2 : p === "start" ? t.top : p === "end" ? t.bottom - a : t.top + (t.height - a) / 2;
  }
  function r(T) {
    let C, x, v = !0;
    return T === "top" ? (C = t.top - f - a, x = u(T), C < 0 && (v = !1)) : T === "bottom" ? (C = t.bottom + f, x = u(T), C + a > s && (v = !1)) : T === "left" ? (C = u(T), x = t.left - f - c, x < 0 && (v = !1)) : (C = u(T), x = t.right + f, x + c > d && (v = !1)), { top: C, left: x, side: T, fits: v };
  }
  let i = null;
  for (let T = 0; T < m.length; T++) {
    const C = r(m[T]);
    if (C.fits) {
      i = C;
      break;
    }
  }
  i || (i = r(m[0]));
  let _ = i.top, y = i.left;
  return c >= d ? y = 0 : (y < 0 && (y = 0), y + c > d && (y = d - c)), a >= s ? _ = 0 : (_ < 0 && (_ = 0), _ + a > s && (_ = s - a)), { top: _, left: y, placement: i.side };
}
function Ve(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, l = e.display, f = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const d = t.offsetWidth, s = t.offsetHeight;
  return e.visibility = n, e.display = l, e.position = f, { width: d, height: s };
}
let te = null;
const xr = "ln-ashlar:storage-salt:v1", Tn = 32768;
function Cn(t) {
  let e = "";
  const n = t.byteLength;
  for (let l = 0; l < n; l += Tn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(l, Math.min(l + Tn, n))
    );
  return btoa(e);
}
function kn(t) {
  const e = atob(t), n = e.length, l = new Uint8Array(n);
  for (let f = 0; f < n; f++)
    l[f] = e.charCodeAt(f);
  return l;
}
function Ti(t, e) {
  let n = te, l = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (l = t, typeof CryptoKey < "u" && l.key instanceof CryptoKey && (n = l.key)), { key: n, options: l };
}
async function Ir(t, e = {}) {
  if (!t)
    throw new Error("[ln-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", l = new TextEncoder();
  if (n === "sha256") {
    const a = await crypto.subtle.digest("SHA-256", l.encode(t));
    return crypto.subtle.importKey(
      "raw",
      a,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const f = e.salt || xr, d = typeof f == "string" ? l.encode(f) : f, s = e.iterations || 1e5, c = await crypto.subtle.importKey(
    "raw",
    l.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: d,
      iterations: s,
      hash: "SHA-256"
    },
    c,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function Ln(t, e = {}) {
  if (!t) {
    te = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    te = await Ir(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ln-core/crypto] Key derivation failed:", n), te = null, n;
  }
}
function Pt() {
  return te;
}
async function qr(t, e, n) {
  const { key: l } = Ti(e);
  if (t == null)
    return t;
  if (!l)
    throw new Error("[ln-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const f = new TextEncoder(), d = crypto.getRandomValues(new Uint8Array(12)), s = typeof t == "string" ? t : JSON.stringify(t), c = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: d },
      l,
      f.encode(s)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Cn(d),
      data: Cn(new Uint8Array(c))
    };
  } catch (f) {
    throw console.error("[ln-core/crypto] Encryption failed:", f), new Error("[ln-crypto] Encryption failed: " + (f && f.message ? f.message : String(f)));
  }
}
async function Rr(t, e, n) {
  const { key: l, options: f } = Ti(e), d = f.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!l) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw new Error("[ln-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw new Error("[ln-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const s = new TextDecoder(), c = kn(t.iv), a = kn(t.data), o = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: c },
      l,
      a
    ), h = s.decode(o);
    try {
      return JSON.parse(h);
    } catch {
      return h;
    }
  } catch (s) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw console.error("[ln-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", s), new Error("[ln-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (s && s.message ? s.message : String(s)));
  }
}
function vt() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = vt);
function Ci(t, e = 100, n = 0) {
  const l = parseFloat(String(t)) || 0, f = parseFloat(String(e)) || 100, d = parseFloat(String(n)) || 0, s = Math.max(d, Math.min(l, f)), c = f - d;
  let a = 0;
  return c > 0 && (a = (s - d) / c * 100), a = Math.max(0, Math.min(100, a)), {
    value: l,
    min: d,
    max: f,
    clampedValue: s,
    percentage: a
  };
}
function ie() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function at(t) {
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
      const d = +l[1], s = +l[2], c = +l[3], a = new Date(d, s - 1, c);
      return a.getFullYear() !== d || a.getMonth() !== s - 1 || a.getDate() !== c ? null : a;
    }
    const f = new Date(n);
    return isNaN(f.getTime()) ? null : f;
  }
  return null;
}
function Bt(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), l = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + l;
}
const wt = {};
function re(t) {
  const e = t || "default";
  if (!wt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), l = n.formatToParts(1234.5);
    let f = "", d = ".";
    for (let s = 0; s < l.length; s++)
      l[s].type === "group" && (f = l[s].value), l[s].type === "decimal" && (d = l[s].value);
    wt[e] = { groupSep: f, decimalSep: d, fmt: n };
  }
  return wt[e];
}
function mn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let l = t.trim();
  return l === "" ? "" : (l = l.replace(/[$€£¥]/g, ""), e && (l = l.split(e).join("")), l = l.replace(/\s/g, ""), n && n !== "." && (l = l.replace(n, ".")), l = l.replace(/[^\d.-]/g, ""), l);
}
function Dr(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const l = re(e), f = mn(n, l.groupSep, l.decimalSep);
  if (f === "" || f === "-") return NaN;
  const d = parseFloat(f);
  return isNaN(d) ? NaN : d;
}
function st(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const l = e || "default", f = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, d = n.userDecimals != null ? n.userDecimals : null;
  if (f !== null) {
    const s = l + "|max:" + f;
    return wt[s] || (wt[s] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: f
    })), wt[s].format(t);
  }
  if (d !== null && d > 0) {
    const s = l + "|exact:" + d;
    return wt[s] || (wt[s] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: d,
      maximumFractionDigits: d
    })), wt[s].format(t);
  }
  return re(e).fmt.format(t);
}
function Xt(t) {
  return String(t || "").trim().toLowerCase();
}
function $e(t) {
  const e = Xt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Or(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function ki(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let l = 0; l < e.length; l++)
    if (n.indexOf(e[l]) === -1) return !1;
  return !0;
}
function Mr(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function gn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let l = 0; l < e.length; l++)
    if (String(e[l]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Nr(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Fr(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Pr(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Br(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (window.lnHttp) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function l(s, c) {
    c = c || {};
    const a = Nr(s), o = Fr(s, c), h = Pr(a, o);
    Br(o) && e.has(h) && (e.get(h).abort(), e.delete(h));
    const p = new AbortController(), g = c.signal;
    let m = null;
    g && (g.aborted ? p.abort(g.reason) : (m = function() {
      p.abort(g.reason);
    }, g.addEventListener("abort", m, { once: !0 })));
    const u = Object.assign({}, c, { signal: p.signal });
    return e.set(h, p), t(s, u).finally(function() {
      g && m && g.removeEventListener("abort", m), e.get(h) === p && e.delete(h);
    });
  }
  l.toString = function() {
    return "function fetch() { [ln-http wrapped] }";
  }, window.fetch = l;
  function f(s) {
    if (!s.detail || !s.detail.url) return;
    const c = s.target, a = (s.detail.method || (s.detail.body ? "POST" : "GET")).toUpperCase(), o = s.detail.key;
    o && n.has(o) && (n.get(o).abort(), n.delete(o));
    const h = new AbortController(), p = s.detail.signal;
    let g = null;
    p && (p.aborted ? h.abort(p.reason) : (g = function() {
      h.abort(p.reason);
    }, p.addEventListener("abort", g, { once: !0 }))), o && n.set(o, h);
    const m = { method: a, signal: h.signal };
    s.detail.body !== void 0 && (m.body = s.detail.body), window.fetch(s.detail.url, m).then(function(u) {
      p && g && p.removeEventListener("abort", g), o && n.get(o) === h && n.delete(o), q(c, "ln-http:response", {
        ok: u.ok,
        status: u.status,
        response: u
      });
    }).catch(function(u) {
      p && g && p.removeEventListener("abort", g), o && n.get(o) === h && n.delete(o), !(u && u.name === "AbortError") && q(c, "ln-http:error", {
        ok: !1,
        status: 0,
        error: u
      });
    });
  }
  function d(s) {
    const c = s.detail || {};
    c.all ? window.lnHttp.cancelAll() : c.key ? window.lnHttp.cancelByKey(c.key) : c.url && window.lnHttp.cancel(c.url);
  }
  document.addEventListener("ln-http:request", f), document.addEventListener("ln-http:cancel", d), window.lnHttp = {
    cancel: function(s) {
      let c = !1;
      return e.forEach(function(a, o) {
        o.endsWith(" " + s) && (a.abort(), e.delete(o), c = !0);
      }), c;
    },
    cancelByKey: function(s) {
      return n.has(s) ? (n.get(s).abort(), n.delete(s), !0) : !1;
    },
    cancelAll: function() {
      e.forEach(function(s) {
        s.abort();
      }), e.clear(), n.forEach(function(s) {
        s.abort();
      }), n.clear();
    },
    get inflight() {
      const s = [];
      return e.forEach(function(c, a) {
        const o = a.indexOf(" ");
        s.push({ method: a.slice(0, o), url: a.slice(o + 1) });
      }), n.forEach(function(c, a) {
        s.push({ key: a });
      }), s;
    },
    destroy: function() {
      window.lnHttp.cancelAll(), document.removeEventListener("ln-http:request", f), document.removeEventListener("ln-http:cancel", d), window.fetch = t, delete window.lnHttp;
    }
  };
})();
(function() {
  const t = "template[data-ln-include]", e = "lnInclude";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-include": { prop: "url", read: $, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, l = X(n), f = /* @__PURE__ */ new Map();
  function d(s) {
    if (this.dom = s, Q(this, s, l), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Cr(), this._held = !0;
    const c = this, a = this.url;
    let o = f.get(a);
    return o || (o = fetch(a).then(function(h) {
      if (!h.ok)
        throw new Error("HTTP error! status: " + h.status);
      return h.text();
    }).catch(function(h) {
      throw f.delete(a), h;
    }), f.set(a, o)), o.then(function(h) {
      if (c._destroyed) return;
      const p = document.createElement("template");
      p.innerHTML = h, c.dom.content.appendChild(p.content), q(c.dom, "ln-include:loaded", { target: c.dom, url: c.url }), c._held && (c._held = !1, Le());
    }).catch(function(h) {
      c._destroyed || (console.error("[ln-include] Failed to fetch template from " + c.url + ":", h), q(c.dom, "ln-include:error", { target: c.dom, url: c.url, error: h }), c._held && (c._held = !1, Le()));
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Le()), delete this.dom[e]);
  }, U(t, e, d, "ln-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-form", e = "lnForm";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-form": { type: "marker", description: "Identifies the form element as an enhanced ln-form" },
    "data-ln-form-action-edit": { prop: "_actionEdit", type: "string", read: $, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ln-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, l = X(n);
  function f(d) {
    this.dom = d, Q(this, d, l), this._baseAction = d.getAttribute("action") || "";
    const s = this;
    function c() {
      const o = s.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let h = 0; h < o.length; h++)
        o[h].hasAttribute("data-ln-initial-value") || o[h].setAttribute("data-ln-initial-value", o[h].getAttribute("value") || "");
    }
    function a() {
      const o = s.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let h = 0; h < o.length; h++)
        o[h].value = o[h].getAttribute("data-ln-initial-value") || "";
    }
    return c(), this._onLnFill = function(o) {
      o.target === s.dom && (o.detail ? (c(), s.fill(o.detail), s._applyActionMode(o.detail)) : (s.dom.reset(), a()));
    }, this._onReset = function() {
      s._applyActionMode(null), a();
    }, d.addEventListener("ln-fill", this._onLnFill), d.addEventListener("reset", this._onReset), this;
  }
  f.prototype.fill = function(d) {
    const s = rn(this.dom, d);
    for (let c = 0; c < s.length; c++) {
      const a = s[c], o = a.tagName === "SELECT" || a.type === "checkbox" || a.type === "radio";
      a.dispatchEvent(new Event(o ? "change" : "input", { bubbles: !0 }));
    }
  }, f.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const d = this.dom.elements;
    for (let s = 0; s < d.length; s++) {
      const c = d[s], a = c.tagName === "SELECT" || c.type === "checkbox" || c.type === "radio";
      c.dispatchEvent(new Event(a ? "change" : "input", { bubbles: !0 }));
    }
  }, f.prototype._ensureMethodInput = function() {
    let d = this.dom.querySelector('input[name="_method"]');
    return d || (d = document.createElement("input"), d.type = "hidden", d.name = "_method", d.value = "", this.dom.appendChild(d)), d;
  }, f.prototype._applyActionMode = function(d) {
    if (!this.dom.hasAttribute("data-ln-form-action-edit")) return;
    const s = d && d.id != null && d.id !== "" ? d.id : null, c = this._ensureMethodInput();
    if (s !== null) {
      const a = this._actionEdit;
      a ? this.dom.setAttribute("action", a.replace(":id", encodeURIComponent(s))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(s)), c.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), c.value = "";
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, U(t, e, f, "ln-form", {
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
function Hr(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Ur(t, e) {
  const n = [];
  if (t) {
    const l = Object.keys(xn);
    for (let f = 0; f < l.length; f++) {
      const d = l[f], s = xn[d];
      t[s] && n.push(d);
    }
  }
  if (e) {
    const l = Array.from(e);
    for (let f = 0; f < l.length; f++)
      l[f] && n.indexOf(l[f]) === -1 && n.push(l[f]);
  }
  return n;
}
(function() {
  const t = "data-ln-validate", e = "lnValidate", n = "data-ln-validate-errors", l = "data-ln-validate-error", f = "ln-validate-valid", d = "ln-validate-invalid";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ln-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ln-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function c(a) {
    this.dom = a, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const o = this, h = a.tagName, p = a.type, g = h === "SELECT" || p === "checkbox" || p === "radio";
    this._onInput = function() {
      o._touched = !0, o.validate();
    }, this._onChange = function() {
      o._touched = !0, o.validate();
    }, this._onSetCustom = function(u) {
      const r = u.detail && u.detail.error;
      if (!r) return;
      o._customErrors.add(r), o._touched = !0;
      const i = o._getErrorItems();
      if (i)
        for (let _ = 0; _ < i.length; _++)
          i[_].key === r && i[_].el.classList.remove("hidden");
      a.classList.remove(f), a.classList.add(d), a.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(u) {
      const r = u.detail && u.detail.error, i = o._getErrorItems();
      if (r) {
        if (o._customErrors.delete(r), i)
          for (let _ = 0; _ < i.length; _++)
            i[_].key === r && i[_].el.classList.add("hidden");
      } else {
        if (i)
          for (let _ = 0; _ < i.length; _++)
            o._customErrors.has(i[_].key) && i[_].el.classList.add("hidden");
        o._customErrors.clear();
      }
      o._touched && o.validate();
    }, g || a.addEventListener("input", this._onInput), a.addEventListener("change", this._onChange), a.addEventListener("ln-validate:set-custom", this._onSetCustom), a.addEventListener("ln-validate:clear-custom", this._onClearCustom);
    const m = a.form;
    return m && (m.hasAttribute("novalidate") || m.setAttribute("novalidate", ""), this._onFormReset = function() {
      o.reset();
    }, this._onValidateRequest = function(u) {
      o._touched = !0, !o.validate() && u.detail && u.detail.invalidFields && u.detail.invalidFields.push(o.dom);
    }, m.addEventListener("reset", this._onFormReset), m.addEventListener("ln-validate:request-validate", this._onValidateRequest), m._lnValidateGateBound || (m._lnValidateGateBound = !0, m.addEventListener("submit", function(u) {
      const r = { invalidFields: [] };
      q(m, "ln-validate:request-validate", r), r.invalidFields.length > 0 && (u.preventDefault(), r.invalidFields.sort((i, _) => i.compareDocumentPosition(_) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), r.invalidFields[0].focus());
    }))), Hr(a) && (this._touched = !0, this.validate()), this;
  }
  c.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const a = this.dom.closest(":has(> [" + n + "])");
    if (a) {
      const o = a.querySelector("[" + n + "]");
      if (o) {
        const h = o.querySelectorAll("[" + l + "]");
        this._errorItems = [];
        for (let p = 0; p < h.length; p++)
          this._errorItems.push({
            el: h[p],
            key: h[p].getAttribute(l)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, c.prototype.validate = function() {
    const a = this.dom, o = a.validity, h = In(o, this._customErrors.size), p = Ur(o, this._customErrors), g = this._getErrorItems();
    if (g)
      for (let r = 0; r < g.length; r++) {
        const i = !p.includes(g[r].key);
        g[r].el.classList.contains("hidden") !== i && g[r].el.classList.toggle("hidden", i);
      }
    a.classList.contains(f) !== h && a.classList.toggle(f, h), a.classList.contains(d) === h && a.classList.toggle(d, !h);
    const m = h ? "false" : "true";
    return a.getAttribute("aria-invalid") !== m && a.setAttribute("aria-invalid", m), q(a, h ? "ln-validate:valid" : "ln-validate:invalid", { target: a, field: a.name, errors: p }), h;
  }, c.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(f) && this.dom.classList.remove(f), this.dom.classList.contains(d) && this.dom.classList.remove(d), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const a = this._getErrorItems();
    if (a)
      for (let o = 0; o < a.length; o++)
        a[o].el.classList.contains("hidden") || a[o].el.classList.add("hidden");
  }, Object.defineProperty(c.prototype, "isValid", {
    get: function() {
      return In(this.dom.validity, this._customErrors.size);
    }
  }), c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ln-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ln-validate:clear-custom", this._onClearCustom);
    const a = this.dom.form;
    a && (this._onFormReset && a.removeEventListener("reset", this._onFormReset), this._onValidateRequest && a.removeEventListener("ln-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(f, d), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, U(t, e, c, "ln-validate", {
    attributes: s
  });
})();
(function() {
  const t = "data-ln-ajax", e = "lnAjax", n = "data-ln-data-coordinator-scope", l = 'button, input, select, textarea, label, summary, [role="button"], [data-ln-sortable-handle]';
  if (window[e] !== void 0) return;
  let f = null;
  const d = {
    "data-ln-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Excludes form from ln-ajax interception to let data coordinator handle submission" }
  };
  function s(u) {
    return this.dom = u, c(u), this;
  }
  s.prototype.destroy = function() {
    h(this.dom);
  };
  function c(u) {
    const r = g(u);
    a(r.links), o(r.forms);
  }
  function a(u) {
    for (const r of u) {
      if (r[e + "Trigger"] || r.hostname && r.hostname !== window.location.hostname) continue;
      const i = r.getAttribute("href");
      if (i && i.includes("#")) continue;
      const _ = function(y) {
        if (!Jn(y, r)) return;
        const T = y.target.closest(l);
        if (T && T !== r && r.contains(T)) return;
        y.preventDefault();
        const C = r.getAttribute("href");
        C && p("GET", C, null, r);
      };
      r.addEventListener("click", _), r[e + "Trigger"] = _;
    }
  }
  function o(u) {
    for (const r of u) {
      if (r[e + "Trigger"]) continue;
      if (r.hasAttribute(n)) {
        r[e + "ScopeWarned"] || (r[e + "ScopeWarned"] = !0, console.warn("[ln-ajax] Form has data-ln-data-coordinator-scope — the ln-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const i = function(_) {
        if (_.defaultPrevented) return;
        _.preventDefault();
        const y = r.method.toUpperCase(), T = r.action, C = new FormData(r);
        for (const x of r.querySelectorAll('button, input[type="submit"]'))
          x.disabled = !0;
        p(y, T, C, r, function() {
          for (const x of r.querySelectorAll('button, input[type="submit"]'))
            x.disabled = !1;
        });
      };
      r.addEventListener("submit", i), r[e + "Trigger"] = i;
    }
  }
  function h(u) {
    if (!u[e]) return;
    const r = g(u);
    for (const i of r.links)
      i[e + "Trigger"] && (i.removeEventListener("click", i[e + "Trigger"]), delete i[e + "Trigger"]);
    for (const i of r.forms)
      i[e + "Trigger"] && (i.removeEventListener("submit", i[e + "Trigger"]), delete i[e + "Trigger"]);
    delete u[e];
  }
  function p(u, r, i, _, y) {
    if (j(_, "ln-ajax:before-start", { method: u, url: r }).defaultPrevented) return;
    u === "GET" && f && f(), q(_, "ln-ajax:start", { method: u, url: r }), _.classList.add("ln-ajax--loading");
    const C = document.createElement("span");
    C.className = "ln-ajax-spinner", _.appendChild(C);
    function x() {
      _.classList.remove("ln-ajax--loading");
      const E = _.querySelector(".ln-ajax-spinner");
      E && E.remove(), y && y();
    }
    let v = r;
    const A = document.querySelector('meta[name="csrf-token"]'), S = A ? A.getAttribute("content") : null;
    i instanceof FormData && S && i.append("_token", S);
    const b = {
      method: u,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (S && (b.headers["X-CSRF-TOKEN"] = S), u === "GET" && i) {
      const E = new URLSearchParams(i);
      v = r + (r.includes("?") ? "&" : "?") + E.toString();
    } else u !== "GET" && i && (b.body = i);
    let w = null;
    if (u === "GET") {
      const E = new AbortController();
      b.signal = E.signal, w = function() {
        f = null, E.abort(), x(), q(_, "ln-ajax:aborted", { method: u, url: v });
      }, f = w;
    }
    fetch(v, b).then(function(E) {
      const k = E.ok, I = E.status;
      return E.text().then(function(R) {
        let D = null, M = null;
        if (R && R.trim())
          try {
            D = JSON.parse(R);
          } catch (F) {
            M = F;
          }
        return { ok: k, status: I, data: D, parseError: M };
      });
    }).then(function(E) {
      w && f === w && (f = null);
      const k = E.status, I = E.data, R = E.parseError;
      if (E.ok && !R) {
        if (I && I.title && (document.title = I.title), I && I.content)
          for (const D in I.content) {
            const M = document.getElementById(D);
            M && (M.innerHTML = I.content[D]);
          }
        if (_.tagName === "A") {
          const D = _.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else _.tagName === "FORM" && _.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", v);
        q(_, "ln-ajax:success", { method: u, url: v, data: I });
      } else
        q(_, "ln-ajax:error", {
          method: u,
          url: v,
          status: k,
          data: I,
          error: R || null
        });
      x(), q(_, "ln-ajax:complete", { method: u, url: v });
    }).catch(function(E) {
      E && E.name === "AbortError" || (w && f === w && (f = null), q(_, "ln-ajax:error", { method: u, url: v, status: 0, data: null, error: E }), x(), q(_, "ln-ajax:complete", { method: u, url: v }));
    });
  }
  function g(u) {
    const r = { links: [], forms: [] };
    return u.tagName === "A" && u.getAttribute(t) !== "false" ? r.links.push(u) : u.tagName === "FORM" && u.getAttribute(t) !== "false" ? r.forms.push(u) : (r.links = Array.from(u.querySelectorAll('a:not([data-ln-ajax="false"])')), r.forms = Array.from(u.querySelectorAll('form:not([data-ln-ajax="false"])'))), r;
  }
  const m = U(t, e, s, "ln-ajax", {
    attributes: d,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(u, r) {
      if (u.getAttribute(t) !== "false")
        for (const i of r.addedNodes)
          i.nodeType === 1 && c(i);
    }
  });
  m.destroy = h;
})();
function zr(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: l = null } = {}) {
  const f = n ? !l : !t.some((o) => o.match), d = [], s = [];
  for (const o of t)
    if (!(!o.targetEl && !o.isPending)) {
      if (!o.match) {
        const h = e && o.hasHydrate && o.hasChildren;
        !o.hasKeep && o.hasChildren && !h && o.targetEl && d.push(o);
        continue;
      }
      o.hasKeep && o.mountedTemplate === o.match.route.templateNode || s.push(Object.assign({}, o, {
        skipMount: e && o.hasHydrate && o.hasChildren
      }));
    }
  s.sort((o, h) => o.regionKey === "__primary__" ? -1 : h.regionKey === "__primary__" ? 1 : 0);
  const a = s.find((o) => o.regionKey === "__primary__") || s[0] || null;
  return { notFound: f, clears: d, swaps: s, owner: a };
}
function ee(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Kr(t, e) {
  const n = ee(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const l = (t || "/").replace(/\/+$/, "") || "/";
  return l === n ? "/" : l.startsWith(n + "/") ? l.slice(n.length).replace(/\/+$/, "") || "/" : l;
}
function Li(t, e) {
  const n = ee(e);
  if (!n) return t || "/";
  const l = t || "/", f = l.indexOf("#"), d = f !== -1 ? l.slice(0, f) : l, s = f !== -1 ? l.slice(f) : "", c = d.indexOf("?"), a = c !== -1 ? d.slice(0, c) : d, o = c !== -1 ? d.slice(c) : "";
  let h;
  if (a === n)
    h = n + "/";
  else if (a.startsWith(n + "/"))
    h = a;
  else {
    const p = a.startsWith("/") ? a : "/" + a;
    h = p === "/" ? n + "/" : n + p;
  }
  return h + o + s;
}
function Ge() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ln-outlet]") || document.querySelector("[data-ln-router-base]");
  if (t && t.hasAttribute("data-ln-router-base"))
    return ee(t.getAttribute("data-ln-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return ee(n.pathname);
    } catch {
      return ee(e.getAttribute("href"));
    }
  return "";
}
const xi = {
  navigate: function(t) {
    oe(t, { historyAction: "push" });
  },
  replace: function(t) {
    oe(t, { historyAction: "replace" });
  },
  base: function() {
    return Ge();
  },
  toUrl: function(t) {
    return Li(t, Ge());
  },
  current: function() {
    return ve === null ? null : {
      path: ve,
      fullPath: Ri,
      base: Di,
      params: Oi,
      query: Mi,
      route: Ni,
      regions: qi
    };
  }
}, _n = "data-ln-route", Ii = "lnRoute";
typeof window < "u" && (window.lnRouter = xi);
function xe(t) {
  Ui(t), Hi(t), bt.size > 0 && Bi();
}
const jr = {
  "data-ln-route": { effect: xe, type: "string", description: "URL path pattern matched by this route template" },
  "data-ln-route-target": { effect: xe, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ln-route-title": { effect: xe, type: "string", description: "Document title template set when route is activated" },
  "data-ln-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ln-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ln-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, bt = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new WeakMap();
let qi = /* @__PURE__ */ new Map(), qn = !1, ve = null, Ri = null, Di = "", Oi = {}, Mi = {}, Ni = null, Qe = !1;
function Rn(t, e, n) {
  Qe ? queueMicrotask(function() {
    q(t, e, n);
  }) : q(t, e, n);
}
function bn(t) {
  try {
    const c = new URL(t, window.location.origin);
    t = c.pathname + c.search + c.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, l] = e.split("?");
  const f = {};
  if (l) {
    const c = new URLSearchParams(l);
    for (const [a, o] of c.entries())
      f[a] = o;
  }
  const d = Ge();
  return { path: Kr(n, d), query: f, base: d };
}
function Fi(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, l = e.segments, f = Math.max(n.length, l.length);
  for (let d = 0; d < f; d++) {
    const s = n[d], c = l[d];
    if (s === void 0) return 1;
    if (c === void 0) return -1;
    if (s === "*") return 1;
    if (c === "*") return -1;
    const a = s.startsWith(":"), o = c.startsWith(":");
    if (a && !o) return 1;
    if (!a && o) return -1;
  }
  return 0;
}
function Pi(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const l of e) {
    if (l.pattern === "*")
      return {
        route: l,
        params: { wildcard: t }
      };
    const f = l.segments, d = {};
    let s = !0;
    if (!(n.length > f.length && f[f.length - 1] !== "*")) {
      for (let c = 0; c < f.length; c++) {
        const a = f[c], o = n[c];
        if (a === "*") {
          d.wildcard = n.slice(c).join("/");
          break;
        }
        if (o === void 0) {
          s = !1;
          break;
        }
        if (a.startsWith(":"))
          d[a.slice(1)] = decodeURIComponent(o);
        else if (a !== o) {
          s = !1;
          break;
        }
      }
      if (s && (f.indexOf("*") !== -1 || n.length <= f.length))
        return { route: l, params: d };
    }
  }
  return null;
}
function Xe(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const f = document.getElementById(t);
    return !f && n && console.warn(`[ln-router] Explicit target element #${t} not found in DOM`), f;
  }
  const l = document.querySelector("[data-ln-outlet]") || document.querySelector("main");
  return !l && n && console.warn("[ln-router] Default outlet (element with [data-ln-outlet] or <main>) not found in DOM"), l;
}
function Dn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const f of n)
    for (const d of Object.keys(f))
      if (d.startsWith("ln") && f[d] && typeof f[d].destroy == "function")
        try {
          f[d].destroy();
        } catch (s) {
          console.error(`[ln-router] Error destroying component ${d} on element:`, f, s);
        }
  const l = document.querySelectorAll('[data-ln-popover="open"]');
  for (const f of l) {
    const d = f.lnPopover;
    if (d && d.trigger && t.contains(d.trigger))
      try {
        d.destroy();
      } catch (s) {
        console.error("[ln-router] Error destroying open popover:", s);
      }
  }
}
function oe(t, e = {}) {
  const { path: n, query: l, base: f } = bn(t), d = Li(t, f), s = /* @__PURE__ */ new Map();
  for (const [u, r] of bt)
    s.set(u, Pi(n, r.sorted));
  const c = s.get("__primary__") || null, a = Xe("__primary__", { warn: !!c }), o = bt.has("__primary__"), h = [];
  for (const [u, r] of s) {
    const i = u === "__primary__" ? a : Xe(u, { warn: !1 }), _ = !i && !!(c && c.route && c.route.templateNode && c.route.templateNode.content && c.route.templateNode.content.querySelector("#" + CSS.escape(u)));
    !i && !_ && r && console.warn(`[ln-router] Explicit target element #${u} not found in DOM`), h.push({
      regionKey: u,
      match: r,
      targetEl: i,
      isPending: _,
      hasKeep: !!i && i.hasAttribute("data-ln-route-keep"),
      hasHydrate: !!i && i.hasAttribute("data-ln-router-hydrate"),
      hasChildren: !!i && i.children.length > 0,
      mountedTemplate: i && Ie.get(i) || null
    });
  }
  const p = zr(h, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: o,
    primaryMatch: c
  });
  if (p.notFound) {
    Rn(document.body, "ln-router:not-found", { path: n });
    return;
  }
  if (j(a || document.body, "ln-router:before-navigate", {
    from: ve,
    to: d,
    path: n,
    params: c ? c.params : {},
    query: l
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", d) : e.historyAction === "replace" && window.history.replaceState(null, "", d);
  const m = function() {
    for (const u of p.clears)
      Dn(u.targetEl), u.targetEl.replaceChildren(), Ie.delete(u.targetEl);
    for (const u of p.swaps) {
      if ((u.isPending || !u.targetEl || !document.contains(u.targetEl)) && (u.targetEl = u.regionKey === "__primary__" ? a : document.getElementById(u.regionKey)), !u.targetEl) {
        console.warn(`[ln-router] Target element #${u.regionKey} could not be resolved`);
        continue;
      }
      if (u.skipMount || (Dn(u.targetEl), u.targetEl.replaceChildren(u.match.route.templateNode.content.cloneNode(!0))), Ie.set(u.targetEl, u.match.route.templateNode), p.owner && u.regionKey === p.owner.regionKey) {
        if (u.match.route.title) {
          let r = u.match.route.title;
          if (u.match.params)
            for (const [i, _] of Object.entries(u.match.params))
              r = r.replace(new RegExp("\\{\\{\\s*" + i + "\\s*\\}\\}", "g"), _);
          document.title = r;
        }
        if (!e.isHydration) {
          u.targetEl.hasAttribute("tabindex") || u.targetEl.setAttribute("tabindex", "-1");
          const r = u.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          r ? (r.setAttribute("tabindex", "-1"), r.focus()) : u.targetEl.focus(), u.regionKey === "__primary__" && u.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Rn(u.targetEl, "ln-router:navigated", {
        path: n,
        fullPath: d,
        base: f,
        params: u.match.params,
        query: l,
        route: u.match.route,
        target: u.targetEl,
        region: u.regionKey
      });
    }
    ve = n, Ri = d, Di = f, Mi = l, Ni = c ? c.route : null, Oi = c ? c.params : {}, qi = new Map(
      Array.from(s.entries()).map(([u, r]) => [u, r ? { route: r.route, params: r.params } : null])
    );
  };
  document.startViewTransition && !e.isHydration ? document.startViewTransition(m) : m();
}
function Wr(t) {
  const e = t.target.closest("a");
  if (!e || !Jn(t, e)) return;
  const n = e.getAttribute("href"), { path: l } = bn(n);
  for (const f of bt.values())
    if (Pi(l, f.sorted)) {
      t.preventDefault(), oe(n, { historyAction: "push" });
      return;
    }
}
function Vr(t, e) {
  const n = Object.keys(t), l = Object.keys(e);
  if (n.length !== l.length) return !1;
  for (let f = 0; f < n.length; f++) {
    const d = n[f];
    if (t[d] !== e[d]) return !1;
  }
  return !0;
}
function $r() {
  const t = window.location.pathname + window.location.search, e = xi.current();
  if (e && e.path != null) {
    const n = bn(t);
    if (e.path === n.path && Vr(e.query, n.query))
      return;
  }
  oe(t, { historyAction: "skip" });
}
function Bi() {
  qn || (qn = !0, yt(function() {
    document.addEventListener("click", Wr), window.addEventListener("popstate", $r), Qe = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    oe(t, { historyAction: "replace", isHydration: !0 }), Qe = !1;
  }, "ln-router"));
}
function Hi(t) {
  const e = t.getAttribute(_n);
  if (!e) return;
  const n = t.getAttribute("data-ln-route-target") || null;
  if (n === "__primary__") {
    console.warn(`[ln-router] "__primary__" is a reserved region key and cannot be used as data-ln-route-target. Route "${e}" rejected.`);
    return;
  }
  const l = n || "__primary__";
  bt.has(l) || bt.set(l, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const f = bt.get(l);
  if (f.routes.has(e)) {
    console.warn(`[ln-router] Duplicate route pattern registered: "${e}" in region "${l}"`);
    return;
  }
  const d = t.getAttribute("data-ln-route-title"), s = e.split("/").filter(Boolean), c = {
    pattern: e,
    segments: s,
    target: n,
    title: d,
    templateNode: t
  }, a = Xe(l);
  a && a.contains(t) && console.warn(`[ln-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), f.routes.set(e, c), f.sorted = Array.from(f.routes.values()).sort(Fi);
}
function Ui(t) {
  const e = t.getAttribute(_n);
  if (!e) return;
  const l = t.getAttribute("data-ln-route-target") || null || "__primary__", f = bt.get(l);
  f && (f.routes.delete(e), f.sorted = Array.from(f.routes.values()).sort(Fi), f.routes.size === 0 && bt.delete(l));
}
function zi(t) {
  return this.dom = t, Hi(t), this;
}
zi.prototype.destroy = function() {
  Ui(this.dom), delete this.dom[Ii];
};
U(_n, Ii, zi, "ln-router", {
  attributes: jr,
  onInit: function() {
    bt.size > 0 && Bi();
  }
});
(function() {
  const t = "data-ln-modal", e = "lnModal", n = "data-ln-modal-for", l = "data-ln-modal-close";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: h,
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
  }, d = /* @__PURE__ */ new Set();
  let s = null;
  function c() {
    s || (s = function(p) {
      if (qt(p)) return;
      const g = p.target.closest("[" + n + "]");
      if (!g || en(g)) return;
      const m = g.getAttribute(n);
      if (!m) return;
      const u = document.getElementById(m);
      !u || !u[e] || (p.preventDefault(), g.hasAttribute("data-ln-modal-mode") ? u.setAttribute("data-ln-modal-mode", g.getAttribute("data-ln-modal-mode")) : u.hasAttribute("data-ln-modal-mode") && u.setAttribute("data-ln-modal-mode", "new"), u.setAttribute(t, "open"));
    }, document.addEventListener("click", s));
  }
  function a() {
    d.size > 0 || !s || (document.removeEventListener("click", s), s = null);
  }
  function o(p) {
    this.dom = p, this.isOpen = p.getAttribute(t) === "open";
    const g = this;
    return this._onRequestOpen = function() {
      g.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      g.dom.setAttribute(t, "close");
    }, this._onCancel = function(m) {
      m.preventDefault(), g.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !g.isOpen || g.dom.getAttribute(t) !== "open" || g.dom.open || (g._isNativeClosing = !0, g.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(m) {
      const u = m.target.closest("[" + l + "]");
      u && g.dom.contains(u) && (m.preventDefault(), g.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ln-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), d.add(this), c(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ln-modal-open"), q(this.dom, "ln-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  o.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, o.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, o.prototype.toggle = function() {
    const p = this.dom.getAttribute(t);
    this.dom.setAttribute(t, p === "open" ? "close" : "open");
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), d.delete(this), a(), this.isOpen) {
        const p = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(m) {
            return m !== p;
          }
        ) || document.body.classList.remove("ln-modal-open");
      }
      delete this.dom[e];
    }
  };
  function h(p) {
    const g = p[e];
    if (!g) return;
    const m = !!g._isNativeClosing;
    g._isNativeClosing = !1;
    const r = p.getAttribute(t) === "open";
    if (r === g.isOpen) {
      r && p.isConnected && !p.open && typeof p.showModal == "function" && p.showModal();
      return;
    }
    if (r) {
      if (j(p, "ln-modal:before-open", { modalId: p.id, target: p }).defaultPrevented) {
        p.setAttribute(t, "close");
        return;
      }
      g.isOpen = !0, document.body.classList.add("ln-modal-open"), typeof p.showModal == "function" && p.showModal();
      const _ = p.querySelector("[autofocus]");
      if (_ && Jt(_))
        _.focus();
      else {
        const y = p.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), T = Array.prototype.find.call(y, Jt);
        if (T) T.focus();
        else {
          const C = p.querySelectorAll("a[href], button:not([disabled])"), x = Array.prototype.find.call(C, Jt);
          x && x.focus();
        }
      }
      q(p, "ln-modal:open", { modalId: p.id, target: p });
    } else {
      if (!m && j(p, "ln-modal:before-close", { modalId: p.id, target: p }).defaultPrevented) {
        p.setAttribute(t, "open");
        return;
      }
      g.isOpen = !1, p.hasAttribute("data-ln-modal-mode") && p.setAttribute("data-ln-modal-mode", "new"), typeof p.close == "function" && p.open && p.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ln-modal-open"), q(p, "ln-modal:close", { modalId: p.id, target: p });
    }
  }
  U(t, e, o, "ln-modal", {
    attributes: f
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
  document.addEventListener("click", function(d) {
    if (d.ctrlKey || d.metaKey || d.button === 1) return;
    const s = d.target.closest('a[href^="#"]');
    if (!s) return;
    const c = s.getAttribute("href"), a = ne(c);
    for (const o in a) {
      const h = document.getElementById(o);
      if (h && h.lnModal) {
        if (!pn(d)) return;
        _t(o, a[o]), h.lnModal.isOpen || q(h, "ln-modal:request-open", {});
        return;
      }
    }
  });
  function l() {
    const d = location.hash;
    if (!d) return;
    const s = ne(d);
    for (const c in s) {
      const a = document.getElementById(c);
      a && a.lnModal && !a.lnModal.isOpen && q(a, "ln-modal:request-open", {});
    }
  }
  window.addEventListener("hashchange", l), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", l) : l(), document.addEventListener("ln-modal:close", function(d) {
    const s = d.target;
    s && s.id && ut(s.id) !== null && _t(s.id, null);
  }), document.addEventListener("ln-ajax:success", function(d) {
    const c = (d.detail || {}).data;
    if (c && c.message) {
      const o = c.message;
      q(window, "ln-toast:enqueue", {
        type: o.type || "success",
        title: o.title || "",
        message: typeof o == "string" ? o : o.body || ""
      });
    }
    const a = d.target.closest("[data-ln-modal]");
    a && a.lnModal && (a.id && ut(a.id) !== null && _t(a.id, null), q(a, "ln-modal:request-close", {}));
  }), document.addEventListener("ln-ajax:error", function(d) {
    const c = (d.detail || {}).data;
    if (c && c.message) {
      const a = c.message;
      q(window, "ln-toast:enqueue", {
        type: a.type || "error",
        title: a.title || "",
        message: typeof a == "string" ? a : a.body || ""
      });
    }
  }), document.addEventListener("ln-upload:error", function(d) {
    const s = d.detail || {};
    s.message && q(window, "ln-toast:enqueue", {
      type: "error",
      title: "",
      message: s.message
    });
  });
  function f(d) {
    return this.dom = d, this;
  }
  f.prototype.destroy = function() {
    delete this.dom[e];
  }, U(t, e, f, "ln-ui-coordinator", {
    attributes: n
  });
})();
function Gr(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, l = 0;
  for (let f = 0; f < t.length && n > 0; f++)
    l = f + 1, /[0-9]/.test(t[f]) && n--;
  return n > 0 && (l = t.length), l;
}
(function() {
  const t = "data-ln-number", e = "lnNumber";
  if (window[e] !== void 0) return;
  function n(h) {
    const p = h[e];
    p && (p.isTextElement ? p._initTextElement() : isNaN(p.value) || p._displayFormatted(p.value));
  }
  const l = {
    "data-ln-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ln-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ln-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ln-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ln-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, f = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), d = /* @__PURE__ */ new Set();
  let s = !1;
  function c() {
    jt(), !s && (s = !0, document.addEventListener("ln-core:locale-change", function() {
      d.forEach(function(h) {
        h.isTextElement ? h._formatTextContent() : isNaN(h.value) || h._displayFormatted(h.value);
      });
    }));
  }
  function a(h) {
    if (h[e]) return h[e];
    h[e] = this, this.dom = h;
    const p = this;
    if (d.add(this), c(), h.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(u) {
        u.target === h && (p._animating = !0);
      }, this._onCountDone = function(u) {
        u.target === h && (p._animating = !1, p._formatTextContent());
      }, h.addEventListener("ln-count:start", this._onCountStart), h.addEventListener("ln-count:done", this._onCountDone), this._initTextElement(), this;
    const g = document.createElement("input");
    g.type = "hidden", g.name = h.name, h.removeAttribute("name"), h.hasAttribute("data-ln-fill-as") && g.setAttribute("data-ln-fill-as", h.getAttribute("data-ln-fill-as")), h.type = "text", h.setAttribute("inputmode", "decimal"), h.insertAdjacentElement("afterend", g), this._hidden = g, Object.defineProperty(g, "value", {
      get: function() {
        return f.get.call(g);
      },
      set: function(u) {
        if (f.set.call(g, u), u !== "" && !isNaN(parseFloat(u))) {
          const r = p.dom.getAttribute("data-ln-number-decimals");
          p._setDisplayRaw(st(parseFloat(u), tt(p.dom), { maxDecimals: r }));
        } else
          p._setDisplayRaw("");
        p.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), on(h, f, {
      get: function() {
        return f.get.call(h);
      },
      set: function(u) {
        if (u === "") {
          p._setDisplayRaw(""), p._setHiddenRaw(""), h.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const r = typeof u == "number" ? u : parseFloat(String(u));
        if (isNaN(r))
          p._setDisplayRaw(String(u)), p._setHiddenRaw("");
        else {
          p._setHiddenRaw(r);
          const i = h.getAttribute("data-ln-number-decimals");
          p._setDisplayRaw(st(r, tt(h), { maxDecimals: i }));
        }
        h.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      p._handleInput();
    }, h.addEventListener("input", this._onInput), this._onKeyDown = function(u) {
      if (u.key !== "Backspace") return;
      const r = h.selectionStart, i = h.selectionEnd;
      if (r !== i || r === 0) return;
      const _ = re(tt(h)), y = f.get.call(h), T = y[r - 1];
      if (T === _.groupSep || /\s/.test(T)) {
        u.preventDefault();
        const C = r - 2 >= 0 ? r - 2 : 0, x = y.slice(0, C) + y.slice(r);
        f.set.call(h, x), h.setSelectionRange(C, C), h.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, h.addEventListener("keydown", this._onKeyDown), this._onPaste = function(u) {
      u.preventDefault();
      const r = (u.clipboardData || window.clipboardData).getData("text"), i = Dr(r, tt(h));
      p.value = isNaN(i) ? NaN : i;
    }, h.addEventListener("paste", this._onPaste);
    const m = h.value;
    if (m !== "") {
      const u = parseFloat(m);
      if (!isNaN(u)) {
        const r = h.getAttribute("data-ln-number-decimals");
        this._setHiddenRaw(u), this._setDisplayRaw(st(u, tt(h), { maxDecimals: r })), h.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return h.form && (this._onFormReset = function() {
      setTimeout(function() {
        const u = h.defaultValue;
        if (u !== "") {
          const r = parseFloat(u);
          if (!isNaN(r)) {
            const i = h.getAttribute("data-ln-number-decimals");
            p._setHiddenRaw(r), p._setDisplayRaw(st(r, tt(h), { maxDecimals: i })), h.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        p._setHiddenRaw(""), p._setDisplayRaw(""), h.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, h.form.addEventListener("reset", this._onFormReset)), this;
  }
  a.prototype._initTextElement = function() {
    const h = this.dom;
    let p = h.getAttribute("data-ln-value"), g = h.getAttribute("data-ln-number");
    const m = g !== null && g !== "" && g !== "true", u = this._autoValue && p !== null && p === this._mirrorValue;
    u && (m || h.textContent !== this._formattedText) && (p = null);
    let r = null;
    const i = h.tagName === "DATA" ? h.getAttribute("value") : null;
    p !== null && p !== "" ? r = p : i !== null && i !== "" ? r = i : m ? r = g : r = h.textContent.trim();
    const _ = parseFloat(r);
    if (isNaN(_))
      this._rawValue = null;
    else {
      if (this._rawValue = _, !h.hasAttribute("data-ln-value") || u) {
        const y = String(_);
        this._autoValue = !0, this._mirrorValue = y, h.getAttribute("data-ln-value") !== y && h.setAttribute("data-ln-value", y);
      }
      this._formatTextContent();
    }
  }, a.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const h = this.dom.getAttribute("data-ln-number-decimals"), p = st(this._rawValue, tt(this.dom), { maxDecimals: h });
      this._formattedText = p, this.dom.textContent !== p && (this.dom.textContent = p);
    }
  }, a.prototype._handleInput = function() {
    const h = this.dom, p = f.get.call(h);
    if (p === "") {
      this._setHiddenRaw(""), q(h, "ln-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (p === "-") {
      this._setHiddenRaw(""), q(h, "ln-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const g = h.selectionStart;
    let m = 0;
    for (let b = 0; b < g; b++)
      /[0-9]/.test(p[b]) && m++;
    const u = tt(h), r = re(u);
    let i = p, _ = mn(p, r.groupSep, r.decimalSep), y = parseFloat(_);
    if (isNaN(y)) {
      this._setHiddenRaw(""), q(h, "ln-number:input", { value: NaN, formatted: p });
      return;
    }
    const T = h.getAttribute("data-ln-number-decimals"), C = _.indexOf(".");
    if (T !== null && C !== -1) {
      const b = parseInt(T, 10), w = _.slice(C + 1);
      if (b === 0)
        _ = _.slice(0, C), i = i.split(r.decimalSep)[0], y = parseFloat(_), this._setDisplayRaw(i);
      else if (w.length > b) {
        _ = _.slice(0, C + 1 + b);
        const E = i.split(r.decimalSep);
        i = E[0] + r.decimalSep + E[1].slice(0, b), y = parseFloat(_), this._setDisplayRaw(i);
      }
    }
    const x = h.getAttribute("data-ln-number-max");
    if (x !== null && y > parseFloat(x)) {
      const b = parseFloat(x), w = st(b, u, { maxDecimals: T });
      this._setDisplayRaw(w), this._setHiddenRaw(b), h.setSelectionRange(w.length, w.length), q(h, "ln-number:input", { value: b, formatted: w });
      return;
    }
    if (i.endsWith(r.decimalSep) || r.decimalSep !== "." && i.endsWith(".")) {
      this._setHiddenRaw(y), q(h, "ln-number:input", { value: y, formatted: i });
      return;
    }
    const v = _.indexOf(".");
    if (v !== -1 && _.slice(v + 1).endsWith("0")) {
      this._setHiddenRaw(y), q(h, "ln-number:input", { value: y, formatted: i });
      return;
    }
    let A;
    if (T !== null)
      A = st(y, u, { maxDecimals: T });
    else {
      const b = v !== -1 ? _.slice(v + 1).length : 0;
      A = st(y, u, { userDecimals: b });
    }
    this._setDisplayRaw(A);
    const S = Gr(A, m);
    h.setSelectionRange(S, S), this._setHiddenRaw(y), q(h, "ln-number:input", { value: y, formatted: A });
  }, a.prototype._setHiddenRaw = function(h) {
    this._hidden && f.set.call(this._hidden, String(h));
  }, a.prototype._setDisplayRaw = function(h) {
    this.isTextElement ? this.dom.textContent = String(h) : f.set.call(this.dom, String(h));
  }, a.prototype._displayFormatted = function(h) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const p = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(st(h, tt(this.dom), { maxDecimals: p }));
    }
  }, Object.defineProperty(a.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const h = f.get.call(this._hidden);
      return h === "" ? NaN : parseFloat(h);
    },
    set: function(h) {
      const p = typeof h == "number" ? h : parseFloat(h);
      if (this.isTextElement) {
        isNaN(p) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = p, this.dom.setAttribute("data-ln-value", String(p)), this._formatTextContent());
        return;
      }
      if (isNaN(p)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(p);
      const g = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(st(p, tt(this.dom), { maxDecimals: g })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(a.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : f.get.call(this.dom);
    }
  }), a.prototype.destroy = function() {
    this.dom[e] && (d.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ln-count:start", this._onCountStart), this.dom.removeEventListener("ln-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function o(h) {
    const p = h[e];
    !p || !p.isTextElement || p._animating || h.textContent !== p._formattedText && (p._autoValue && h.removeAttribute("data-ln-value"), p._initTextElement());
  }
  U(t, e, a, "ln-number", {
    attributes: l,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: o
  });
})();
const Ye = /^(short|medium|long)(\s+datetime)?$/, Qr = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function Xr(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(Ye) ? Qr[t.trim()] : null;
}
function Gt(t) {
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
  const f = [];
  for (let o = 0; o < 3; o++) {
    const h = parseInt(l[o], 10);
    if (isNaN(h)) return null;
    f.push(h);
  }
  let d, s, c;
  n === "." ? (d = f[0], s = f[1], c = f[2]) : n === "/" ? (s = f[0], d = f[1], c = f[2]) : l[0].length === 4 ? (c = f[0], s = f[1], d = f[2]) : (d = f[0], s = f[1], c = f[2]), c < 100 && (c += c < 50 ? 2e3 : 1900);
  const a = new Date(c, s - 1, d);
  return a.getFullYear() !== c || a.getMonth() !== s - 1 || a.getDate() !== d ? null : a;
}
function qe(t, e, n, l) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const f = t.getDate(), d = t.getMonth(), s = t.getFullYear(), c = t.getHours(), a = t.getMinutes();
  let o, h;
  const p = (n || "").toLowerCase().split("-")[0];
  let g = !1;
  try {
    const r = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    g = !!(l && r !== p);
  } catch {
    g = !!l;
  }
  if (g && l && l.monthsLong)
    o = l.monthsLong[d];
  else
    try {
      o = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      o = String(d + 1);
    }
  if (g && l && l.monthsShort)
    h = l.monthsShort[d];
  else
    try {
      h = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      h = String(d + 1);
    }
  const m = {
    yyyy: String(s),
    yy: String(s).slice(-2),
    MMMM: o,
    MMM: h,
    MM: String(d + 1).padStart(2, "0"),
    M: String(d + 1),
    dd: String(f).padStart(2, "0"),
    d: String(f),
    HH: String(c).padStart(2, "0"),
    mm: String(a).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(u) {
    return m[u] !== void 0 ? m[u] : u;
  });
}
function ue(t, e, n, l) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const f = Xr(e);
  if (f)
    try {
      const d = new Intl.DateTimeFormat(n, f), s = (n || "").toLowerCase().split("-")[0], c = d.resolvedOptions().locale.toLowerCase().split("-")[0];
      return l && c !== s ? qe(t, "dd.MM.yyyy", n, l) : d.format(t);
    } catch {
      return qe(t, "dd.MM.yyyy", n, l);
    }
  return qe(t, e || "dd.MM.yyyy", n, l);
}
(function() {
  const t = "data-ln-date", e = "lnDate";
  if (window[e] !== void 0) return;
  function n(m) {
    const u = m[e];
    if (u) {
      if (u.isTextElement)
        u._initTextElement();
      else if (u.value) {
        const r = at(u.value);
        r && u._displayFormatted(r);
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
  }, f = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(m, u, r) {
    q(m.dom, "ln-date:change", {
      value: u,
      formatted: m.dom.value,
      date: r
    }), m.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function s(m, u, r, i) {
    m._setHiddenRaw(u), f.set.call(m._picker, u), m._lastISO = u, i !== void 0 ? (m._isFormatting = !0, m.dom.value = i, m._isFormatting = !1) : r && m._displayFormatted(r), d(m, u, r);
  }
  function c(m) {
    m._setHiddenRaw(""), f.set.call(m._picker, ""), m._isFormatting = !0, m.dom.value = "", m._isFormatting = !1, m._lastISO = "", d(m, "", null);
  }
  const a = /* @__PURE__ */ new Set();
  let o = !1;
  function h() {
    jt(), !o && (o = !0, document.addEventListener("ln-core:locale-change", function() {
      a.forEach(function(m) {
        if (m.isTextElement)
          m._formatTextContent();
        else if (m.value) {
          const u = at(m.value);
          u && m._displayFormatted(u);
        }
      });
    }));
  }
  function p(m) {
    if (m[e]) return m[e];
    m[e] = this, this.dom = m;
    const u = this;
    if (a.add(this), h(), m.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const r = m.value, i = m.name, _ = m.parentNode;
    if (_) {
      const A = _.querySelectorAll("[data-ln-date-dict]");
      for (let S = 0; S < A.length; S++) {
        const b = A[S].getAttribute("data-ln-date-dict");
        if (b) {
          const w = ln(A[S], "data-ln-date-dict-key");
          w["months-long"] && (w.monthsLong = w["months-long"].split(",").map((E) => E.trim())), w["months-short"] && (w.monthsShort = w["months-short"].split(",").map((E) => E.trim())), ii(b, w);
        }
      }
    }
    const y = document.createElement("span");
    y.setAttribute("data-ln-date-field", ""), m.parentNode.insertBefore(y, m), y.appendChild(m), this._wrapper = y;
    const T = document.createElement("input");
    T.type = "hidden", T.name = i, m.removeAttribute("name"), m.hasAttribute("data-ln-fill-as") && T.setAttribute("data-ln-fill-as", m.getAttribute("data-ln-fill-as")), m.insertAdjacentElement("afterend", T), this._hidden = T;
    const C = document.createElement("input");
    C.type = "date", C.tabIndex = -1, C.setAttribute("tabindex", "-1"), C.setAttribute("aria-hidden", "true"), C.setAttribute("aria-label", m.getAttribute("data-ln-date-label") || "Date picker"), C.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", T.insertAdjacentElement("afterend", C), this._picker = C, m.type = "text";
    const x = document.createElement("button");
    x.type = "button", x.setAttribute("aria-label", m.getAttribute("data-ln-date-label") || "Open date picker"), x.innerHTML = '<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-calendar"></use></svg>', C.insertAdjacentElement("afterend", x), this._btn = x, this._lastISO = "", Object.defineProperty(T, "value", {
      get: function() {
        return f.get.call(T);
      },
      set: function(A) {
        if (f.set.call(T, A), A && A !== "") {
          const S = at(A);
          S && s(u, A, S);
        } else A === "" && c(u);
      }
    }), on(m, f, {
      get: function() {
        return f.get.call(m);
      },
      set: function(A, S) {
        if (u._isFormatting) {
          S(A);
          return;
        }
        if (!A || A === "") {
          S(""), c(u);
          return;
        }
        const b = at(A) || Gt(A);
        if (b) {
          const w = Bt(b), E = m.getAttribute(t) || "", k = tt(m), I = Lt(k), R = ue(b, E, k, I);
          S(R), s(u, w, b, R);
        } else
          S(String(A)), c(u);
      }
    }), this._onPickerChange = function() {
      const A = C.value;
      if (A) {
        const S = at(A);
        S && s(u, A, S);
      } else
        c(u);
    }, C.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const A = u.dom.value.trim();
      if (A === "") {
        u._lastISO !== "" && c(u);
        return;
      }
      if (u._lastISO) {
        const b = at(u._lastISO);
        if (b) {
          const w = u.dom.getAttribute(t) || "", E = tt(u.dom), k = Lt(E);
          if (A === ue(b, w, E, k)) return;
        }
      }
      const S = Gt(A);
      if (S) {
        const b = Bt(S);
        s(u, b, S);
      } else if (u._lastISO) {
        const b = at(u._lastISO);
        b && u._displayFormatted(b);
      } else
        u.dom.value = "";
    }, m.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      u._openPicker();
    }, x.addEventListener("click", this._onBtnClick);
    const v = m.form;
    if (v && (this._form = v, this._onFormReset = function() {
      setTimeout(function() {
        const A = u.dom.value;
        if (A) {
          const S = at(A) || Gt(A);
          if (S) {
            const b = Bt(S);
            s(u, b, S);
            return;
          }
        }
        c(u);
      }, 0);
    }, v.addEventListener("reset", this._onFormReset)), r && r !== "") {
      const A = at(r);
      A && s(u, r, A);
    }
    return this;
  }
  p.prototype._initTextElement = function() {
    const m = this.dom;
    let u = m.getAttribute("data-ln-value");
    const r = m.getAttribute("data-ln-date"), i = m.getAttribute("datetime");
    let _ = null;
    i !== null && i !== "" ? _ = i : r !== null && r !== "" && r !== "true" && !Ye.test(r) && (_ = r);
    const y = this._autoValue && u !== null && u === this._mirrorValue;
    y && (_ !== null || m.textContent !== this._formattedText) && (u = null);
    let T = null;
    m.tagName === "TIME" && i !== null && i !== "" ? T = i : u !== null && u !== "" ? T = u : _ !== null ? T = _ : T = m.textContent.trim();
    const C = at(T) || Gt(T);
    if (C && !isNaN(C.getTime())) {
      const x = Bt(C);
      this._rawValue = x, m.tagName !== "TIME" && (!m.hasAttribute("data-ln-value") || y) && (this._autoValue = !0, this._mirrorValue = x, m.getAttribute("data-ln-value") !== x && m.setAttribute("data-ln-value", x)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, p.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const m = at(this._rawValue);
      if (m) {
        let r = this.dom.getAttribute("data-ln-date-format");
        if (!r) {
          const T = this.dom.getAttribute("data-ln-date");
          T && Ye.test(T) && (r = T);
        }
        const i = tt(this.dom), _ = Lt(i), y = ue(m, r || "medium", i, _);
        this._formattedText = y, this.dom.textContent !== y && (this.dom.textContent = y);
      }
    }
  }, p.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, p.prototype._setHiddenRaw = function(m) {
    f.set.call(this._hidden, m);
  }, p.prototype._displayFormatted = function(m) {
    const u = this.dom.getAttribute(t) || "", r = tt(this.dom), i = Lt(r);
    this._isFormatting = !0, this.dom.value = ue(m, u, r, i), this._isFormatting = !1;
  }, Object.defineProperty(p.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : f.get.call(this._hidden);
    },
    set: function(m) {
      if (this.isTextElement) {
        if (!m || m === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ln-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const r = at(m) || Gt(m);
        if (!r) return;
        const i = Bt(r);
        this._rawValue = i, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", i) : this.dom.setAttribute("data-ln-value", i), this._formatTextContent();
        return;
      }
      if (!m || m === "") {
        c(this);
        return;
      }
      const u = at(m);
      u && s(this, m, u);
    }
  }), Object.defineProperty(p.prototype, "date", {
    get: function() {
      const m = this.value;
      return m ? at(m) : null;
    },
    set: function(m) {
      if (!m || !(m instanceof Date) || isNaN(m.getTime())) {
        this.value = "";
        return;
      }
      this.value = Bt(m);
    }
  }), Object.defineProperty(p.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (a.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const m = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", m && (this.dom.value = m), delete this.dom[e];
  };
  function g(m) {
    const u = m[e];
    !u || !u.isTextElement || m.textContent !== u._formattedText && (u._autoValue && m.removeAttribute("data-ln-value"), u._initTextElement());
  }
  U(t, e, p, "ln-date", {
    attributes: l,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: g
  });
})();
(function() {
  const t = "data-ln-nav", e = "lnNav";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-nav": { effect: s, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ln-nav-exact": { prop: "exact", read: Ct, effect: s, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, l = X(n);
  if (history._lnNavCallbacks = history._lnNavCallbacks || [], !history._lnNavPatched) {
    const c = history.pushState;
    history.pushState = function() {
      c.apply(history, arguments);
      for (const o of history._lnNavCallbacks)
        o();
    };
    const a = history.replaceState;
    history.replaceState = function() {
      a.apply(history, arguments);
      for (const o of history._lnNavCallbacks)
        o();
    }, history._lnNavPatched = !0;
  }
  function f(c) {
    return this.dom = c, Q(this, c, l), this.activeClass = c.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._lnNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  f.prototype.update = function() {
    if (!this.activeClass || j(this.dom, "ln-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const a = Array.from(this.dom.querySelectorAll("a")), o = window.location.pathname, h = d(o), p = [];
    for (const g of a) {
      const m = g.getAttribute("href");
      if (!m || m === "#" || m.startsWith("#") || m.startsWith("javascript:") || m.startsWith("mailto:") || m.startsWith("tel:")) {
        g.classList.remove(this.activeClass), g.removeAttribute("aria-current");
        continue;
      }
      if (g.hostname && g.hostname !== window.location.hostname) {
        g.classList.remove(this.activeClass), g.removeAttribute("aria-current");
        continue;
      }
      const u = d(m), r = u === h, i = !this.exact && u !== "/" && h.startsWith(u + "/");
      r || i ? (g.classList.add(this.activeClass), g.setAttribute("aria-current", "page"), p.push(g)) : (g.classList.remove(this.activeClass), g.removeAttribute("aria-current"));
    }
    q(this.dom, "ln-nav:update", { target: this.dom, activeLinks: p });
  }, f.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const c = history._lnNavCallbacks.indexOf(this.updateHandler);
    c !== -1 && history._lnNavCallbacks.splice(c, 1), delete this.dom[e];
  };
  function d(c) {
    try {
      return new URL(c, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return c.replace(/\/$/, "") || "/";
    }
  }
  function s(c, a) {
    const o = c[e];
    if (o) {
      if (a === t) {
        if (!c.hasAttribute(t)) {
          o.destroy();
          return;
        }
        const h = o.activeClass, p = c.getAttribute(t) || "active";
        if (h !== p) {
          const g = c.querySelectorAll("a");
          for (const m of g)
            h && m.classList.remove(h);
          o.activeClass = p;
        }
      }
      o.update();
    }
  }
  U(t, e, f, "ln-nav", {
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
  function e(s, c) {
    const a = s.getAttribute("data-ln-persist"), o = a !== null && a !== "" ? a : s.id;
    return o ? s.getAttribute("data-ln-persist-scope") === "page" ? "ln:" + o + ":" + t() + ":" + c : "ln:" + o + ":" + c : (console.warn('[ln-persist] Element requires id or data-ln-persist="key"', s), null);
  }
  let n = null;
  function l() {
    if (n !== null) return n;
    try {
      if (typeof localStorage > "u") return n = !1;
      const s = "__ln_persist_test__";
      return localStorage.setItem(s, s), localStorage.removeItem(s), n = !0;
    } catch {
      return n = !1;
    }
  }
  const f = /* @__PURE__ */ new Set();
  function d(s, c) {
    const a = window.lnCore && window.lnCore._attrRegistry, o = a && a.persist || [];
    let h = null;
    for (let u = 0; u < o.length; u++)
      if (o[u].selector === c) {
        h = o[u];
        break;
      }
    if (!h) return;
    const p = h.persist;
    if (f.has(p.attr) || (f.add(p.attr), se([p.attr], function(u, r) {
      if (!u.hasAttribute("data-ln-persist") || p.hashActive && p.hashActive(u)) return;
      const i = e(u, r);
      if (!i || !l()) return;
      const _ = u.getAttribute(r);
      try {
        _ === null ? localStorage.removeItem(i) : localStorage.setItem(i, _);
      } catch {
      }
    })), p.hashActive && p.hashActive(s)) return;
    const g = e(s, p.attr);
    if (!g || !l()) return;
    const m = localStorage.getItem(g);
    m !== null && s.setAttribute(p.attr, m);
  }
  ur(d);
})();
function On(t, e, n, l) {
  const f = (t || "").toLowerCase().trim();
  if (f) return f;
  if ((e || "").toUpperCase() !== "A") return "";
  const d = n || "";
  if (!d.startsWith("#")) return "";
  const s = d.slice(1);
  if (!s) return "";
  const c = s.split("&"), a = (l || "").toLowerCase().trim();
  if (a)
    for (const p of c) {
      const g = p.indexOf(":");
      if (g > 0 && p.slice(0, g).toLowerCase().trim() === a)
        return p.slice(g + 1).toLowerCase().trim();
    }
  const o = c[c.length - 1] || "", h = o.indexOf(":");
  return (h > 0 ? o.slice(h + 1) : o).toLowerCase().trim();
}
function Mn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (d) => (d.tagName || "").toUpperCase() === "A" && (d.href || "").startsWith("#")
  ), l = n.length > 0 && n.length === t.length, f = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : l && !f ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: l && !!f,
    warning: null
  };
}
function Nn(t, e, n) {
  const l = (t || "").toLowerCase().trim();
  return l && Array.isArray(e) && e.includes(l) ? l : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ln-tabs", e = "lnTabs";
  if (window[e] !== void 0 && window[e] !== null) return;
  function n(a) {
    const o = a.getAttribute("data-ln-tabs-active");
    a[e] && a[e]._applyActive(o);
  }
  function l(a, o) {
    return (a.getAttribute(o) || a.id || "").toLowerCase().trim();
  }
  const f = {
    "data-ln-tabs": { type: "marker", description: "Mounts lnTabs component instance on tabs container" },
    "data-ln-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ln-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ln-tabs-focus": { prop: "autoFocus", read: Ct, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ln-tabs-key": { prop: "nsKey", read: l, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ln-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ln-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" }
  }, d = X(f);
  function s(a) {
    return this.dom = a, Q(this, a, d), this.activeKey = null, c.call(this), this;
  }
  function c() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ln-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ln-panel]"));
    const a = this.tabs.map((p) => ({
      tagName: p.tagName,
      href: p.getAttribute("href")
    })), o = Mn(a, this.nsKey);
    this.hashEnabled = o.hashEnabled, o.warning === "mixed" ? console.warn('[ln-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : o.warning === "missing-namespace" && console.warn("[ln-tabs] Anchor triggers need a hash namespace — add id or data-ln-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const p of this.tabs) {
      const g = On(p.getAttribute("data-ln-tab"), p.tagName, p.getAttribute("href"), this.nsKey);
      g ? this.mapTabs[g] = p : console.warn('[ln-tabs] Trigger has no resolvable key — needs `data-ln-tab="key"` or `<a href="#…">`.', p);
    }
    for (const p of this.panels) {
      const g = (p.getAttribute("data-ln-panel") || "").toLowerCase().trim();
      g && (this.mapPanels[g] = p);
    }
    this.defaultKey = (this.dom.getAttribute("data-ln-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const h = this;
    this._clickHandlers = [];
    for (const p of this.tabs) {
      if (p[e + "Trigger"]) continue;
      const g = function(m) {
        const u = p.tagName === "A";
        if (!u && (m.ctrlKey || m.metaKey || m.button === 1)) return;
        const r = On(p.getAttribute("data-ln-tab"), p.tagName, p.getAttribute("href"), h.nsKey);
        r && (u && !pn(m) || (h.hashEnabled ? ut(h.nsKey) === r ? h.dom.setAttribute("data-ln-tabs-active", r) : _t(h.nsKey, r) : h.dom.setAttribute("data-ln-tabs-active", r)));
      };
      p.addEventListener("click", g), p[e + "Trigger"] = g, h._clickHandlers.push({ el: p, handler: g });
    }
    if (this._onRequestSelect = function(p) {
      const g = p.detail && (p.detail.key || p.detail.tab);
      g && h.select(g);
    }, this.dom.addEventListener("ln-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!h.hashEnabled) return;
      const p = ut(h.nsKey);
      h.dom.setAttribute("data-ln-tabs-active", p !== null ? p : h.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const p = Nn(this.dom.getAttribute("data-ln-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ln-tabs-active", p);
    }
  }
  s.prototype.select = function(a) {
    const o = (a + "").toLowerCase().trim();
    o && (this.hashEnabled ? ut(this.nsKey) === o ? this.dom.setAttribute("data-ln-tabs-active", o) : _t(this.nsKey, o) : this.dom.setAttribute("data-ln-tabs-active", o));
  }, s.prototype._applyActive = function(a) {
    var h;
    if (a = Nn(a, Object.keys(this.mapPanels), this.defaultKey), a === this.activeKey) return;
    const o = this.activeKey;
    if (o !== null && j(this.dom, "ln-tabs:before-change", {
      key: a,
      previousKey: o,
      tab: this.mapTabs[a],
      panel: this.mapPanels[a],
      target: this.dom
    }).defaultPrevented) {
      o in this.mapPanels && (this.dom.setAttribute("data-ln-tabs-active", o), this.hashEnabled && ut(this.nsKey) !== o && _t(this.nsKey, o));
      return;
    }
    this.activeKey = a;
    for (const p in this.mapTabs) {
      const g = this.mapTabs[p];
      p === a ? (g.hasAttribute("data-active") || g.setAttribute("data-active", ""), g.getAttribute("aria-selected") !== "true" && g.setAttribute("aria-selected", "true")) : (g.hasAttribute("data-active") && g.removeAttribute("data-active"), g.getAttribute("aria-selected") !== "false" && g.setAttribute("aria-selected", "false"));
    }
    for (const p in this.mapPanels) {
      const g = this.mapPanels[p], m = p === a;
      g.hidden !== !m && (g.hidden = !m), g.classList.contains("hidden") !== !m && g.classList.toggle("hidden", !m);
      const u = m ? "false" : "true";
      g.getAttribute("aria-hidden") !== u && g.setAttribute("aria-hidden", u);
    }
    if (this.autoFocus) {
      const p = (h = this.mapPanels[a]) == null ? void 0 : h.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      p && setTimeout(() => p.focus({ preventScroll: !0 }), 0);
    }
    q(this.dom, "ln-tabs:change", {
      key: a,
      previousKey: o,
      tab: this.mapTabs[a],
      panel: this.mapPanels[a],
      target: this.dom
    });
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ln-tabs:request-select", this._onRequestSelect);
      for (const { el: a, handler: o } of this._clickHandlers)
        a.removeEventListener("click", o), delete a[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, U(t, e, s, "ln-tabs", {
    attributes: f,
    persist: {
      attr: "data-ln-tabs-active",
      hashActive: function(a) {
        const o = Array.from(a.querySelectorAll("[data-ln-tab]")).map(function(p) {
          return { tagName: p.tagName, href: p.getAttribute("href") };
        }), h = (a.getAttribute("data-ln-tabs-key") || a.id || "").toLowerCase().trim();
        return Mn(o, h).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ln-toggle", e = "lnToggle", n = "data-ln-toggle-for", l = "data-ln-toggle-action";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-toggle": { effect: g, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ln-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ln-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, d = /* @__PURE__ */ new Set();
  let s = null;
  function c(m, u) {
    return u === "open" ? "open" : u === "close" || m === "open" ? "close" : "open";
  }
  function a() {
    s || (s = function(m) {
      if (qt(m)) return;
      const u = m.target.closest("[" + n + "]");
      if (!u || en(u)) return;
      const r = u.getAttribute(n);
      if (!r) return;
      const i = document.getElementById(r);
      if (!i || !i[e]) return;
      m.preventDefault();
      const _ = u.getAttribute(l) || "toggle", y = i.getAttribute(t);
      i.setAttribute(t, c(y, _));
    }, document.addEventListener("click", s));
  }
  function o() {
    d.size > 0 || !s || (document.removeEventListener("click", s), s = null);
  }
  function h(m, u) {
    if (!m || !m.id) return;
    const r = document.querySelectorAll(
      "[" + n + '="' + m.id + '"]'
    );
    for (let i = 0; i < r.length; i++)
      r[i].setAttribute("aria-expanded", u ? "true" : "false");
  }
  function p(m) {
    this.dom = m;
    const u = this;
    return this._onRequestOpen = function() {
      u.open();
    }, this._onRequestClose = function() {
      u.close();
    }, this._onRequestToggle = function() {
      u.toggle();
    }, this.dom.addEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ln-toggle:request-toggle", this._onRequestToggle), this.isOpen = m.getAttribute(t) === "open", this.isOpen && m.classList.add("open"), h(m, this.isOpen), d.add(this), a(), this;
  }
  p.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, p.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, p.prototype.toggle = function() {
    const m = this.dom.getAttribute(t);
    this.dom.setAttribute(t, c(m, "toggle"));
  }, p.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ln-toggle:request-toggle", this._onRequestToggle), d.delete(this), delete this.dom[e], o());
  };
  function g(m) {
    const u = m[e];
    if (!u) return;
    const i = m.getAttribute(t) === "open";
    if (i !== u.isOpen)
      if (i) {
        if (j(m, "ln-toggle:before-open", { target: m }).defaultPrevented) {
          m.setAttribute(t, "close");
          return;
        }
        u.isOpen = !0, m.classList.add("open"), h(m, !0), q(m, "ln-toggle:open", { target: m });
      } else {
        if (j(m, "ln-toggle:before-close", { target: m }).defaultPrevented) {
          m.setAttribute(t, "open");
          return;
        }
        u.isOpen = !1, m.classList.remove("open"), h(m, !1), q(m, "ln-toggle:close", { target: m });
      }
  }
  U(t, e, p, "ln-toggle", {
    attributes: f,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ln-accordion", e = "lnAccordion";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function l(f) {
    return this.dom = f, this._onToggleOpen = function(d) {
      if (!d.detail || !d.detail.target || d.detail.target.closest("[data-ln-accordion]") !== f) return;
      const s = f.querySelectorAll("[data-ln-toggle]");
      for (const c of s)
        c !== d.detail.target && c.closest("[data-ln-accordion]") === f && c.getAttribute("data-ln-toggle") === "open" && c.setAttribute("data-ln-toggle", "close");
      q(f, "ln-accordion:change", { target: d.detail.target });
    }, f.addEventListener("ln-toggle:open", this._onToggleOpen), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, U(t, e, l, "ln-accordion", {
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
  }, f = X(l);
  function d(s) {
    this.dom = s, Q(this, s, f), this.toggleEl = s.querySelector("[data-ln-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ln-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = s.querySelector("[data-ln-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const c = this;
    return this._onRequestOpen = function() {
      c.toggleEl && c.toggleEl.setAttribute("data-ln-toggle", "open");
    }, this._onRequestClose = function() {
      c.toggleEl && c.toggleEl.setAttribute("data-ln-toggle", "close");
    }, this._onRequestToggle = function() {
      if (c.toggleEl) {
        const a = c.toggleEl.getAttribute("data-ln-toggle");
        c.toggleEl.setAttribute("data-ln-toggle", a === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(a) {
      const o = c.toggleEl && c.toggleEl.getAttribute("data-ln-toggle") === "open";
      if (a.key === "Escape") {
        o && (a.preventDefault(), a.stopPropagation(), c.toggleEl.setAttribute("data-ln-toggle", "close"), c.triggerBtn && c.triggerBtn.focus());
        return;
      }
      if (a.key === "Tab") {
        o && (c.triggerBtn && c.triggerBtn.focus(), c.toggleEl.setAttribute("data-ln-toggle", "close"));
        return;
      }
      const h = c._getMenuItems();
      if (h.length === 0) return;
      if (!o && (a.key === "ArrowDown" || a.key === "ArrowUp")) {
        a.preventDefault(), c.toggleEl.setAttribute("data-ln-toggle", "open"), setTimeout(function() {
          const g = c._getMenuItems();
          g.length > 0 && c._focusItem(g, a.key === "ArrowDown" ? 0 : g.length - 1);
        }, 0);
        return;
      }
      if (!o) return;
      const p = h.indexOf(document.activeElement);
      if (a.key === "ArrowDown") {
        a.preventDefault();
        const g = p < h.length - 1 ? p + 1 : 0;
        c._focusItem(h, g);
      } else if (a.key === "ArrowUp") {
        a.preventDefault();
        const g = p > 0 ? p - 1 : h.length - 1;
        c._focusItem(h, g);
      } else a.key === "Home" ? (a.preventDefault(), c._focusItem(h, 0)) : a.key === "End" && (a.preventDefault(), c._focusItem(h, h.length - 1));
    }, this.dom.addEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(a) {
      !a.detail || a.detail.target !== c.toggleEl || (c.triggerBtn && c.triggerBtn.setAttribute("aria-expanded", "true"), typeof c.toggleEl.showPopover == "function" && c.toggleEl.showPopover(), c._initMenuAria(), c._reposition(), c._addOutsideClickListener(), c._addScrollRepositionListener(), c._addResizeCloseListener(), q(s, "ln-dropdown:open", { target: a.detail.target }));
    }, this._onToggleClose = function(a) {
      !a.detail || a.detail.target !== c.toggleEl || (c.triggerBtn && c.triggerBtn.setAttribute("aria-expanded", "false"), c._removeOutsideClickListener(), c._removeScrollRepositionListener(), c._removeResizeCloseListener(), c.toggleEl.style.top = "", c.toggleEl.style.left = "", c.toggleEl.removeAttribute("data-ln-dropdown-placement"), typeof c.toggleEl.hidePopover == "function" && c.toggleEl.matches(":popover-open") && c.toggleEl.hidePopover(), q(s, "ln-dropdown:close", { target: a.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ln-toggle:close", this._onToggleClose)), this;
  }
  d.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const s = this.toggleEl.querySelectorAll("li");
    for (const a of s)
      a.setAttribute("role", "none");
    const c = this._getMenuItems();
    for (let a = 0; a < c.length; a++)
      c[a].setAttribute("role", "menuitem"), c[a].setAttribute("tabindex", a === 0 ? "0" : "-1");
  }, d.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, d.prototype._focusItem = function(s, c) {
    for (let a = 0; a < s.length; a++)
      s[a].setAttribute("tabindex", a === c ? "0" : "-1");
    s[c] && s[c].focus();
  }, d.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const s = this.triggerBtn.getBoundingClientRect(), c = Ve(this.toggleEl), a = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, o = this.position || n, h = ye(s, c, o, a), p = h.top + "px", g = h.left + "px";
    this.toggleEl.style.top !== p && (this.toggleEl.style.top = p), this.toggleEl.style.left !== g && (this.toggleEl.style.left = g), this.toggleEl.getAttribute("data-ln-dropdown-placement") !== h.placement && this.toggleEl.setAttribute("data-ln-dropdown-placement", h.placement);
  }, d.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const s = this;
    this._boundDocClick = function(c) {
      s.dom.contains(c.target) || s.toggleEl && s.toggleEl.contains(c.target) || s.toggleEl && s.toggleEl.getAttribute("data-ln-toggle") === "open" && s.toggleEl.setAttribute("data-ln-toggle", "close");
    }, s._docClickTimeout = setTimeout(function() {
      s._docClickTimeout = null, document.addEventListener("click", s._boundDocClick);
    }, 0);
  }, d.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, d.prototype._addScrollRepositionListener = function() {
    const s = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      s._scrollRepositionRaf || (s._scrollRepositionRaf = requestAnimationFrame(function() {
        s._scrollRepositionRaf = null, s._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, d.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, d.prototype._addResizeCloseListener = function() {
    const s = this;
    this._boundResizeClose = function() {
      s.toggleEl && s.toggleEl.getAttribute("data-ln-toggle") === "open" && s.toggleEl.setAttribute("data-ln-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, d.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ln-dropdown-placement"), this.toggleEl.removeEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ln-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, U(t, e, d, "ln-dropdown", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-popover", e = "lnPopover", n = "data-ln-popover-for", l = "data-ln-popover-position";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: p, description: "Control state of the popover" },
    "data-ln-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ln-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ln-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, d = [];
  let s = null;
  function c() {
    s || (s = function(g) {
      if (g.key !== "Escape" || d.length === 0) return;
      d[d.length - 1].close();
    }, document.addEventListener("keydown", s));
  }
  function a() {
    d.length > 0 || s && (document.removeEventListener("keydown", s), s = null);
  }
  function o(g) {
    this.dom = g, this.isOpen = g.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const m = this;
    return this._onRequestOpen = function(u) {
      const r = u.detail && u.detail.trigger ? u.detail.trigger : null;
      m.open(r);
    }, this._onRequestClose = function() {
      m.close();
    }, this._onRequestToggle = function(u) {
      const r = u.detail && u.detail.trigger ? u.detail.trigger : null;
      m.toggle(r);
    }, this._onNativeToggle = function(u) {
      u.newState === "closed" && m.isOpen && (m._applyClose(), m.dom.setAttribute(t, "closed"));
    }, g.addEventListener("ln-popover:request-open", this._onRequestOpen), g.addEventListener("ln-popover:request-close", this._onRequestClose), g.addEventListener("ln-popover:request-toggle", this._onRequestToggle), g.addEventListener("toggle", this._onNativeToggle), g.hasAttribute("tabindex") || g.setAttribute("tabindex", "-1"), g.hasAttribute("role") || g.setAttribute("role", "dialog"), g.hasAttribute("popover") || g.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  o.prototype.open = function(g) {
    this.isOpen || (this.trigger = g || null, this.dom.setAttribute(t, "open"));
  }, o.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, o.prototype.toggle = function(g) {
    this.isOpen ? this.close() : this.open(g);
  }, o.prototype._applyOpen = function(g) {
    this.isOpen = !0, g && (this.trigger = g), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const m = Ve(this.dom);
    if (this.trigger) {
      const _ = this.trigger.getBoundingClientRect(), y = this.dom.getAttribute(l) || "bottom", T = ye(_, m, y, 8);
      this.dom.style.top = T.top + "px", this.dom.style.left = T.left + "px", this.dom.setAttribute("data-ln-popover-placement", T.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const u = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), r = Array.prototype.find.call(u, Jt);
    r ? r.focus() : this.dom.focus();
    const i = this;
    this._boundDocClick = function(_) {
      i.dom.contains(_.target) || i.trigger && i.trigger.contains(_.target) || i.close();
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!i.trigger || !document.contains(i.dom)) return;
      const _ = i.trigger.getBoundingClientRect(), y = Ve(i.dom), T = i.dom.getAttribute(l) || "bottom", C = ye(_, y, T, 8), x = C.top + "px", v = C.left + "px";
      i.dom.style.top !== x && (i.dom.style.top = x), i.dom.style.left !== v && (i.dom.style.left = v), i.dom.getAttribute("data-ln-popover-placement") !== C.placement && i.dom.setAttribute("data-ln-popover-placement", C.placement);
    }, this._boundReposition = function() {
      i._repositionRaf || (i._repositionRaf = requestAnimationFrame(function() {
        i._repositionRaf = null, i._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), d.push(this), c(), q(this.dom, "ln-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, o.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ln-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const g = d.indexOf(this);
    g !== -1 && d.splice(g, 1), a(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, q(this.dom, "ln-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ln-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function h(g) {
    this.dom = g;
    const m = g.getAttribute(n);
    return g.setAttribute("aria-haspopup", "dialog"), g.setAttribute("aria-expanded", "false"), g.setAttribute("aria-controls", m), this._onClick = function(u) {
      if (u.ctrlKey || u.metaKey || u.button === 1) return;
      u.preventDefault();
      const r = document.getElementById(m);
      if (!r) return;
      r[e] && (r[e].trigger = g);
      const i = r.getAttribute(t);
      r.setAttribute(t, i === "open" ? "closed" : "open");
    }, g.addEventListener("click", this._onClick), this;
  }
  h.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function p(g) {
    const m = g[e];
    if (!m) return;
    const r = g.getAttribute(t) === "open";
    if (r !== m.isOpen)
      if (r) {
        if (j(g, "ln-popover:before-open", {
          popoverId: g.id,
          target: g,
          trigger: m.trigger
        }).defaultPrevented) {
          g.setAttribute(t, "closed");
          return;
        }
        m._applyOpen(m.trigger);
      } else {
        if (j(g, "ln-popover:before-close", {
          popoverId: g.id,
          target: g,
          trigger: m.trigger
        }).defaultPrevented) {
          g.setAttribute(t, "open");
          return;
        }
        m._applyClose();
      }
  }
  U(t, e, o, "ln-popover", {
    attributes: f
  }), U(n, e + "Trigger", h, "ln-popover-trigger");
})();
(function() {
  const t = "data-ln-tooltip-enhance", e = "data-ln-tooltip", n = "data-ln-tooltip-position", l = "lnTooltipEnhance", f = "ln-tooltip-portal";
  if (window[l] !== void 0) return;
  const d = {
    "data-ln-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ln-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ln-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ln-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ln-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let s = 0, c = null, a = null, o = null, h = null, p = null, g = null;
  function m() {
    return c && c.parentNode || (c = document.getElementById(f), c || (c = document.createElement("div"), c.id = f, document.body.appendChild(c)), c.hasAttribute("popover") || c.setAttribute("popover", "manual")), c;
  }
  function u() {
    g || (g = function(T) {
      T.key === "Escape" && _();
    }, document.addEventListener("keydown", g));
  }
  function r() {
    g && (document.removeEventListener("keydown", g), g = null);
  }
  function i(T) {
    if (o === T) return;
    _();
    const C = T.getAttribute(e) || T.getAttribute("title");
    if (!C) return;
    m(), typeof c.showPopover == "function" && c.showPopover(), T.hasAttribute("title") && (h = T.getAttribute("title"), T.removeAttribute("title"));
    const x = T.getAttribute("aria-describedby");
    x ? p = x : p = null;
    const v = document.createElement("div");
    v.className = "ln-tooltip", v.textContent = C, T[l + "Uid"] || (s += 1, T[l + "Uid"] = "ln-tooltip-" + s), v.id = T[l + "Uid"], c.appendChild(v);
    const A = v.offsetWidth, S = v.offsetHeight, b = T.getBoundingClientRect(), w = T.getAttribute(n) || "top", E = ye(b, { width: A, height: S }, w, 6);
    v.style.top = E.top + "px", v.style.left = E.left + "px", v.setAttribute("data-ln-tooltip-placement", E.placement), p ? T.setAttribute("aria-describedby", p + " " + v.id) : T.setAttribute("aria-describedby", v.id), a = v, o = T, u();
  }
  function _() {
    if (!a) {
      r();
      return;
    }
    o && (p !== null ? o.setAttribute("aria-describedby", p) : o.removeAttribute("aria-describedby"), p = null, h !== null && o.setAttribute("title", h)), h = null, a.parentNode && a.parentNode.removeChild(a), a = null, o = null, c && typeof c.hidePopover == "function" && c.matches(":popover-open") && c.hidePopover(), r();
  }
  function y(T) {
    return this.dom = T, T.hasAttribute("data-ln-tooltip-enhanced") || (T.setAttribute("data-ln-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      i(T);
    }, this._onLeave = function() {
      o === T && !T.contains(document.activeElement) && _();
    }, this._onFocus = function() {
      i(T);
    }, this._onBlur = function() {
      o === T && !T.matches(":hover") && _();
    }, T.addEventListener("mouseenter", this._onEnter), T.addEventListener("mouseleave", this._onLeave), T.addEventListener("focus", this._onFocus, !0), T.addEventListener("blur", this._onBlur, !0), this;
  }
  y.prototype.destroy = function() {
    const T = this.dom;
    T.removeEventListener("mouseenter", this._onEnter), T.removeEventListener("mouseleave", this._onLeave), T.removeEventListener("focus", this._onFocus, !0), T.removeEventListener("blur", this._onBlur, !0), o === T && _(), this._addedEnhancedAttr && T.removeAttribute("data-ln-tooltip-enhanced"), delete T[l], delete T[l + "Uid"];
  }, U(
    "[" + t + "], [data-ln-tooltip-enhanced], [" + e + "][title]",
    l,
    y,
    "ln-tooltip",
    {
      attributes: d
    }
  );
})();
(function() {
  const t = "data-ln-toast", e = "lnToast", n = "ln-toast-item";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ln-toast-timeout": { prop: "timeoutDefault", type: "integer", read: zt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ln-toast-max": { prop: "max", type: "integer", read: zt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ln-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ln-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, f = X(l);
  function d(i) {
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
  function s(i) {
    if (!i || !(i instanceof HTMLElement)) return;
    if (i.querySelectorAll("[data-ln-toast-item]").length === 0 && typeof i.hidePopover == "function" && i.matches(":popover-open"))
      try {
        i.hidePopover();
      } catch {
      }
  }
  function c(i) {
    this.dom = i, Q(this, i, f);
    const _ = Array.from(i.querySelectorAll("[data-ln-toast-item]"));
    for (; _.length > this.max; ) i.removeChild(_.shift());
    for (const y of _) m(y, this);
    return _.length > 0 && d(i), this;
  }
  c.prototype.enqueue = function(i) {
    if (!i) return;
    const _ = a(i, this.dom);
    if (!_) return;
    const y = Number.isFinite(i.timeout) ? i.timeout : this.timeoutDefault;
    h(this, _), y > 0 && (_._timer = setTimeout(() => p(_), y));
  }, c.prototype.clear = function() {
    for (const i of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
      p(i);
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const i of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
        p(i);
      s(this.dom), delete this.dom[e];
    }
  };
  function a(i, _) {
    const y = ((i.type || "") + "").trim().toLowerCase(), T = ot(_, n, "ln-toast");
    if (!T)
      return console.warn('[ln-toast] Template "' + n + '" not found'), null;
    dt(T, {
      type: y,
      title: i.title,
      message: typeof i.message == "string" ? i.message : void 0
    });
    const C = T.firstElementChild;
    if (!C) return null;
    C.hasAttribute("data-ln-toast-item") || C.setAttribute("data-ln-toast-item", ""), C.classList.add("ln-enter");
    const x = C.querySelector('[data-ln-field="message"]');
    x && o(x, i);
    const v = C.querySelector("[data-ln-toast-close]");
    return v && v.addEventListener("click", function() {
      p(C);
    }), C;
  }
  function o(i, _) {
    if (Array.isArray(_.message)) {
      const y = document.createElement("ul");
      for (const T of _.message) {
        const C = document.createElement("li");
        C.textContent = T, y.appendChild(C);
      }
      i.appendChild(y);
    }
    if (_.data && _.data.errors) {
      const y = document.createElement("ul");
      for (const T of Object.values(_.data.errors).flat()) {
        const C = document.createElement("li");
        C.textContent = T, y.appendChild(C);
      }
      i.appendChild(y);
    }
  }
  function h(i, _) {
    const y = Array.from(i.dom.querySelectorAll("[data-ln-toast-item]"));
    for (; y.length >= i.max && y.length > 0; ) i.dom.removeChild(y.shift());
    i.dom.appendChild(_), d(i.dom), requestAnimationFrame(() => _.classList.remove("ln-enter"));
  }
  function p(i) {
    if (!i || !i.parentNode) return;
    const _ = i.parentNode;
    clearTimeout(i._timer), i.classList.remove("ln-enter"), i.classList.add("ln-out"), setTimeout(() => {
      i.parentNode && (i.parentNode.removeChild(i), s(_));
    }, 200);
  }
  function g(i) {
    let _ = i && i.container;
    return typeof _ == "string" && (_ = document.querySelector(_)), _ instanceof HTMLElement || (_ = document.querySelector("[" + t + "]") || document.getElementById("ln-toast-container")), _ || null;
  }
  function m(i, _) {
    if (i._lnToastHydrated) return;
    i._lnToastHydrated = !0;
    const y = i.querySelector("[data-ln-toast-close]");
    y && y.addEventListener("click", function() {
      p(i);
    });
    const T = +(i.getAttribute("data-ln-toast-timeout") ?? _.timeoutDefault);
    T > 0 && (i._timer = setTimeout(function() {
      p(i);
    }, T));
  }
  function u(i) {
    const _ = i.detail || {}, y = g(_);
    if (!y) {
      console.warn("[ln-toast] No toast container found");
      return;
    }
    (y[e] || (y[e] = new c(y))).enqueue(_);
  }
  function r(i) {
    const _ = i && i.detail || {};
    if (_.container) {
      const y = g(_);
      y && (y[e] || (y[e] = new c(y))).clear();
    } else {
      const y = document.querySelectorAll("[" + t + "]");
      for (const T of Array.from(y))
        (T[e] || (T[e] = new c(T))).clear();
    }
  }
  yt(function() {
    window.addEventListener("ln-toast:enqueue", u), window.addEventListener("ln-toast:clear", r), window.addEventListener("ln-modal:open", function() {
      const i = document.querySelectorAll("[" + t + "], #ln-toast-container");
      for (const _ of Array.from(i))
        _.querySelectorAll("[data-ln-toast-item]").length > 0 && d(_);
    });
  }, "ln-toast"), U(t, e, c, "ln-toast", {
    attributes: l
  });
})();
function Yr(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function Ki(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function Jr(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = Ki(t.name), l = String(t.type || "").toLowerCase();
  return e.some((f) => {
    if (f.includes("/")) {
      if (f.endsWith("/*")) {
        const d = f.slice(0, -1);
        return l.startsWith(d);
      }
      return l === f;
    }
    return n === f;
  });
}
function Zr(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const l = 1024, f = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], d = Math.floor(Math.log(t) / Math.log(l)), s = Math.min(d, f.length - 1), c = t / Math.pow(l, s);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(c) + " " + f[s];
}
(function() {
  const t = "data-ln-upload", e = "lnUpload", n = "file", l = "file_ids[]";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-upload": { prop: "uploadUrl", read: $, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ln-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ln-upload-delete": { prop: "deleteUrlPattern", read: $, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ln-upload-max-size": { prop: "maxSize", read: zt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ln-upload-max-files": { prop: "maxFiles", read: zt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ln-upload-file-field": { prop: "fileFieldName", read: $, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ln-upload-ids-field": { prop: "idsFieldName", read: $, type: "string", fallback: l, description: "Form field name for submitting uploaded file IDs" },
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
  }, d = X(f);
  function s(o, h, p) {
    return Zr(o, h, p);
  }
  function c() {
    const o = document.querySelector('meta[name="csrf-token"]');
    return o ? o.getAttribute("content") : "";
  }
  function a(o) {
    this.dom = o, Q(this, o, d), this.dict = ln(o, "data-ln-upload-dict"), this.locale = tt(o), this.zone = o.querySelector("[data-ln-upload-zone]") || o, this.list = o.querySelector("[data-ln-upload-list]"), this.input = o.querySelector('input[type="file"]'), this.input || console.warn('[ln-upload] Missing <input type="file"> in container:', o);
    const h = o.getAttribute("data-ln-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = Yr(h), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  a.prototype._hydrate = function() {
    const o = this;
    if (!this.list) return;
    const h = this.list.querySelectorAll("[data-ln-upload-item]");
    for (let g = 0; g < h.length; g++) {
      const m = h[g], u = m.getAttribute("data-ln-upload-id"), r = "file-" + ++o.fileIdCounter;
      m.setAttribute("data-ln-upload-local-id", r);
      const i = m.querySelector('[data-ln-field="name"]'), _ = m.querySelector('[data-ln-field="sizeText"]'), y = m.getAttribute("data-ln-upload-size"), T = y ? parseInt(y, 10) : null;
      o.uploadedFiles.set(r, {
        serverId: u || null,
        name: i ? i.textContent.trim() : "",
        size: T !== null && !isNaN(T) ? T : _ ? _.textContent.trim() : ""
      });
    }
    const p = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < p.length; g++) {
      const m = p[g];
      if (m.name === o.idsFieldName && m.value && !Array.from(o.uploadedFiles.values()).some(function(r) {
        return String(r.serverId) === String(m.value);
      })) {
        const r = "file-" + ++o.fileIdCounter;
        o.uploadedFiles.set(r, {
          serverId: m.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, a.prototype._syncHiddenInputs = function() {
    const o = this, h = this.dom.querySelectorAll('input[type="hidden"]');
    for (let p = 0; p < h.length; p++)
      h[p].name === o.idsFieldName && h[p].remove();
    for (const [, p] of this.uploadedFiles)
      if (p.serverId) {
        const g = document.createElement("input");
        g.type = "hidden", g.name = o.idsFieldName, g.value = p.serverId, o.dom.appendChild(g);
      }
  }, a.prototype._bindEvents = function() {
    const o = this;
    this._onZoneClick = function(h) {
      o.zone === o.dom && h.target.closest("[data-ln-upload-list], [data-ln-upload-action], input, button, a") || o.input && h.target !== o.input && o.input.click();
    }, this._onInputChange = function() {
      o.input && o.input.files && (o.upload(o.input.files), o.input.value = "");
    }, this._onDragEnter = function(h) {
      h.preventDefault(), h.stopPropagation(), o._dragDepth++, o.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragOver = function(h) {
      h.preventDefault(), h.stopPropagation(), o.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragLeave = function(h) {
      h.preventDefault(), h.stopPropagation(), o._dragDepth--, o._dragDepth <= 0 && (o._dragDepth = 0, o.zone.removeAttribute("data-ln-upload-state"));
    }, this._onDrop = function(h) {
      h.preventDefault(), h.stopPropagation(), o._dragDepth = 0, o.zone.removeAttribute("data-ln-upload-state"), h.dataTransfer && h.dataTransfer.files && o.upload(h.dataTransfer.files);
    }, this._onListClick = function(h) {
      const p = h.target.closest('[data-ln-upload-action="remove"]');
      if (!p || !o.list || !o.list.contains(p) || p.disabled) return;
      const g = p.closest("[data-ln-upload-item]");
      if (g) {
        const m = g.getAttribute("data-ln-upload-local-id");
        m && o.remove(m);
      }
    }, this._onRequestUpload = function(h) {
      h.detail && h.detail.files && o.upload(h.detail.files);
    }, this._onRequestRemove = function(h) {
      if (h.detail) {
        const p = h.detail.localId !== void 0 ? h.detail.localId : h.detail.serverId;
        p !== void 0 && o.remove(p);
      }
    }, this._onRequestClear = function() {
      o.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ln-upload:request-clear", this._onRequestClear);
  }, a.prototype.upload = function(o) {
    const h = this, p = Array.from(o);
    for (let g = 0; g < p.length; g++) {
      const m = p[g];
      if (h.maxFiles > 0 && h.uploadedFiles.size >= h.maxFiles) {
        q(h.dom, "ln-upload:invalid", {
          file: m,
          reason: "max-files"
        });
        continue;
      }
      if (!Jr(m, h.allowedExts)) {
        q(h.dom, "ln-upload:invalid", {
          file: m,
          reason: "accept"
        });
        continue;
      }
      if (h.maxSize > 0 && m.size > h.maxSize) {
        q(h.dom, "ln-upload:invalid", {
          file: m,
          reason: "max-size"
        });
        continue;
      }
      j(h.dom, "ln-upload:before-upload", { file: m }).defaultPrevented || h._uploadSingleFile(m);
    }
  }, a.prototype._uploadSingleFile = function(o) {
    const h = this, p = "file-" + ++h.fileIdCounter, g = Ki(o.name);
    let m = null;
    if (this.list) {
      const y = ot(this.dom, "ln-upload-item", "ln-upload");
      if (y && (m = y.firstElementChild, m)) {
        m.setAttribute("data-ln-upload-item", ""), m.setAttribute("data-ln-upload-local-id", p), m.setAttribute("data-ln-upload-ext", g), m.setAttribute("data-ln-upload-state", "uploading"), dt(m, {
          name: o.name,
          sizeText: "0%",
          removeLabel: h.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const T = m.querySelector('[data-ln-upload-action="remove"]');
        T && (T.disabled = !0);
        const C = m.querySelector("[data-ln-progress]");
        C && C.setAttribute("data-ln-progress", "0"), h.list.appendChild(m);
      }
    }
    const u = new FormData();
    u.append(h.fileFieldName, o);
    const r = this.dom.querySelectorAll("input, select, textarea");
    for (let y = 0; y < r.length; y++) {
      const T = r[y];
      !T.name || T.name === h.idsFieldName || T.type === "file" || (T.type === "checkbox" || T.type === "radio") && !T.checked || u.append(T.name, T.value);
    }
    const i = new XMLHttpRequest();
    h.uploadedFiles.set(p, {
      serverId: null,
      name: o.name,
      size: o.size,
      xhr: i
    }), i.upload.addEventListener("progress", function(y) {
      if (y.lengthComputable) {
        const T = Math.round(y.loaded / y.total * 100);
        if (m) {
          const C = m.querySelector("[data-ln-progress]");
          C && C.setAttribute("data-ln-progress", String(T)), dt(m, { sizeText: T + "%" });
        }
        q(h.dom, "ln-upload:progress", {
          localId: p,
          file: o,
          percent: T,
          loaded: y.loaded,
          total: y.total
        });
      }
    }), i.addEventListener("load", function() {
      const y = h.uploadedFiles.get(p);
      if (y && delete y.xhr, i.status >= 200 && i.status < 300) {
        let T;
        try {
          T = JSON.parse(i.responseText);
        } catch (x) {
          _(h.dict.error || "Error", i.status, x);
          return;
        }
        const C = T.id || T.serverId;
        if (m) {
          m.removeAttribute("data-ln-upload-state"), C && m.setAttribute("data-ln-upload-id", String(C)), dt(m, {
            sizeText: s(T.size || o.size, h.locale, h.dict),
            uploading: !1
          });
          const x = m.querySelector('[data-ln-upload-action="remove"]');
          x && (x.disabled = !1);
        }
        y && (y.serverId = C, y.size = T.size || o.size, y.name = T.name || o.name), h._syncHiddenInputs(), q(h.dom, "ln-upload:uploaded", {
          localId: p,
          serverId: C,
          name: T.name || o.name,
          size: T.size || o.size,
          response: T
        });
      } else {
        let T = "";
        try {
          T = JSON.parse(i.responseText).message || "";
        } catch {
        }
        _(T, i.status, null);
      }
    }), i.addEventListener("error", function() {
      const y = h.uploadedFiles.get(p);
      y && delete y.xhr, _("", 0, null);
    });
    function _(y, T, C) {
      if (m) {
        m.setAttribute("data-ln-upload-state", "error"), dt(m, {
          sizeText: h.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const x = m.querySelector('[data-ln-upload-action="remove"]');
        x && (x.disabled = !1);
      }
      q(h.dom, "ln-upload:error", {
        file: o,
        message: y,
        status: T,
        error: C
      });
    }
    h.uploadUrl ? (i.open("POST", h.uploadUrl), i.setRequestHeader("X-CSRF-TOKEN", c()), i.setRequestHeader("X-Requested-With", "XMLHttpRequest"), i.setRequestHeader("Accept", "application/json"), i.send(u)) : console.warn("[ln-upload] No upload URL configured (missing data-ln-upload)");
  }, a.prototype.remove = function(o) {
    const h = this;
    let p = null, g = null;
    if (h.uploadedFiles.has(o))
      p = o, g = h.uploadedFiles.get(o);
    else
      for (const [i, _] of h.uploadedFiles)
        if (String(_.serverId) === String(o)) {
          p = i, g = _;
          break;
        }
    if (!p || !g || j(h.dom, "ln-upload:before-remove", {
      localId: p,
      serverId: g.serverId
    }).defaultPrevented) return;
    const u = h.list ? h.list.querySelector('[data-ln-upload-local-id="' + p + '"]') : null;
    if (g.xhr && typeof g.xhr.abort == "function" && g.xhr.abort(), !g.serverId) {
      u && u.remove(), h.uploadedFiles.delete(p), h._syncHiddenInputs(), q(h.dom, "ln-upload:removed", { localId: p, serverId: null });
      return;
    }
    let r = null;
    if (h.deleteUrlPattern ? r = h.deleteUrlPattern.replace("{id}", encodeURIComponent(g.serverId)) : h.uploadUrl && h.uploadUrl.includes("{id}") && (r = h.uploadUrl.replace("{id}", encodeURIComponent(g.serverId))), !r) {
      u && u.remove(), h.uploadedFiles.delete(p), h._syncHiddenInputs(), q(h.dom, "ln-upload:removed", { localId: p, serverId: g.serverId });
      return;
    }
    u && (u.setAttribute("data-ln-upload-state", "deleting"), dt(u, { deleting: !0 })), fetch(r, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": c(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(i) {
      i.ok ? (u && u.remove(), h.uploadedFiles.delete(p), h._syncHiddenInputs(), q(h.dom, "ln-upload:removed", {
        localId: p,
        serverId: g.serverId
      })) : (u && (u.removeAttribute("data-ln-upload-state"), dt(u, { deleting: !1 })), q(h.dom, "ln-upload:error", {
        file: g,
        message: "",
        status: i.status
      }));
    }).catch(function(i) {
      u && (u.removeAttribute("data-ln-upload-state"), dt(u, { deleting: !1 })), q(h.dom, "ln-upload:error", {
        file: g,
        message: "",
        status: 0,
        error: i
      });
    });
  }, a.prototype.clear = function() {
    const o = this;
    if (!j(o.dom, "ln-upload:before-clear", {}).defaultPrevented) {
      for (const [, p] of this.uploadedFiles)
        if (p.xhr && typeof p.xhr.abort == "function" && p.xhr.abort(), p.serverId) {
          let g = null;
          o.deleteUrlPattern ? g = o.deleteUrlPattern.replace("{id}", encodeURIComponent(p.serverId)) : o.uploadUrl && o.uploadUrl.includes("{id}") && (g = o.uploadUrl.replace("{id}", encodeURIComponent(p.serverId))), g && fetch(g, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": c(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      o.uploadedFiles.clear(), o.list && (o.list.innerHTML = ""), o._syncHiddenInputs(), q(o.dom, "ln-upload:cleared", {});
    }
  }, a.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(o) {
      return o.serverId;
    }).filter(Boolean);
  }, a.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(o) {
      return {
        serverId: o.serverId,
        name: o.name,
        size: o.size
      };
    });
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, o] of this.uploadedFiles)
        o.xhr && typeof o.xhr.abort == "function" && o.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, U(t, e, a, "ln-upload", {
    attributes: f
  });
})();
function ji(t, e) {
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
function Wi(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let l = "";
    const f = n.length;
    for (let d = 0; d < f; d++)
      l += String.fromCharCode(n[d]);
    return btoa(l);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Vi(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), l = new Uint8Array(n.length);
      for (let f = 0; f < n.length; f++)
        l[f] = n.charCodeAt(f);
      return new TextDecoder().decode(l);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function $i(t, e) {
  const n = String(e || "ln-ashlar");
  let l;
  typeof TextEncoder < "u" ? l = new TextEncoder().encode(n) : typeof Buffer < "u" ? l = Buffer.from(n, "utf-8") : l = [108, 110];
  const f = l.length || 1, d = new Uint8Array(t.length);
  for (let s = 0; s < t.length; s++)
    d[s] = t[s] ^ l[s % f];
  return d;
}
function Gi(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let l;
  if (typeof TextEncoder < "u")
    l = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    l = Buffer.from(n, "utf-8");
  else
    return "";
  const f = $i(l, e);
  let d = "";
  for (let s = 0; s < f.length; s++)
    d += String.fromCharCode(f[s]);
  return typeof btoa < "u" ? btoa(d) : typeof Buffer < "u" ? Buffer.from(f).toString("base64") : "";
}
function Qi(t, e = "ln-ashlar") {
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
    const f = new Uint8Array(l.length);
    for (let s = 0; s < l.length; s++)
      f[s] = l.charCodeAt(s);
    const d = $i(f, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(d);
    if (typeof Buffer < "u")
      return Buffer.from(d).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Xi(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ln-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", l = Number(t.shift) || 13, f = t.key || "ln-ashlar";
    return { codec: n, shift: l, key: f };
  }
  return { codec: "rot", shift: 13, key: "ln-ashlar" };
}
function to(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Xi(e);
  return n.codec === "base64" ? Wi(t) : n.codec === "xor" ? Gi(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (l) => ji(l, n.shift));
}
function Re(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Xi(e);
  return n.codec === "base64" ? Vi(t) : n.codec === "xor" ? Qi(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (l) => ji(l, -n.shift));
}
(function() {
  const t = "data-ln-obfuscator", e = "lnObfuscator";
  if (window[e] !== void 0) return;
  function n(s) {
    const c = s[e];
    c && c.deobfuscate();
  }
  const l = {
    "data-ln-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ln-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ln-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function f(s) {
    return s[e] ? s[e] : (s[e] = this, this.dom = s, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  f.prototype.deobfuscate = function() {
    const s = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && s && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((i) => !this.dom.contains(i.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const i = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(_) {
          return _.parentElement && _.parentElement.hasAttribute("data-ln-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; i.nextNode(); )
        this._originalTextNodes.push({
          node: i.currentNode,
          raw: i.currentNode.nodeValue
        });
    }
    const a = this.dom.getAttribute(t), o = parseInt(a, 10), h = isNaN(o) ? 13 : o, p = (this.dom.getAttribute("data-ln-obfuscator-codec") || "").toLowerCase().trim(), g = this.dom.getAttribute("data-ln-obfuscator-key");
    let m = "rot";
    p === "xor" || p === "base64" ? m = p : g && (m = "xor");
    const u = g || "ln-ashlar", r = { codec: m, shift: h, key: u };
    if (this._originalTextNodes)
      for (let i = 0; i < this._originalTextNodes.length; i++) {
        const _ = this._originalTextNodes[i];
        _.node && _.raw && _.raw.length > 0 && (_.node.nodeValue = Re(_.raw, r));
      }
    if (s && this._originalHref) {
      const i = Re(this._originalHref, r);
      this.dom.setAttribute("href", i);
    }
    q(this.dom, "ln-obfuscator:deobfuscated", {
      target: this.dom,
      codec: m,
      shift: h,
      key: m === "xor" ? u : null
    });
  }, f.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let s = 0; s < this._originalTextNodes.length; s++) {
          const c = this._originalTextNodes[s];
          c.node && c.raw && (c.node.nodeValue = c.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const d = U(t, e, f, "ln-obfuscator", {
    attributes: l
  });
  d.obfuscate = to, d.deobfuscate = Re, d.utf8ToBase64 = Wi, d.base64ToUtf8 = Vi, d.xorObfuscate = Gi, d.xorDeobfuscate = Qi;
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
  function f(c) {
    return ((c.closest("[data-ln-external-links-label]") || document.documentElement).getAttribute("data-ln-external-links-label") || "").trim() || n["data-ln-external-links-label"].fallback;
  }
  function d(c) {
    return this.dom = c, this._added = null, this.sync(), this;
  }
  d.prototype.sync = function() {
    const c = l(this.dom);
    c && !this._added ? this._decorate() : !c && this._added && this._restore();
  }, d.prototype._decorate = function() {
    const c = this.dom;
    if (c.getAttribute("data-ln-external-link") === "processed") return;
    const a = ["noopener", "noreferrer"].filter((h) => !c.relList.contains(h)), o = document.createElement("span");
    o.setAttribute("data-ln-external-links-hint", ""), o.textContent = f(c), this._added = { target: c.getAttribute("target"), rel: a, hint: o }, c.target = "_blank", c.relList.add(...a), c.appendChild(o), c.setAttribute("data-ln-external-link", "processed"), q(c, "ln-external-links:processed", {
      link: c,
      href: c.href
    });
  }, d.prototype._restore = function() {
    const c = this.dom, a = this._added;
    a && (this._added = null, a.hint.remove(), a.target === null ? c.removeAttribute("target") : c.setAttribute("target", a.target), c.relList.remove(...a.rel), c.relList.length || c.removeAttribute("rel"), c.removeAttribute("data-ln-external-link"));
  }, d.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const s = U(t, e, d, "ln-external-links", {
    attributes: n,
    onAttributeChange: function(c) {
      c[e].sync();
    }
  });
  s.process = function(c) {
    const a = c || document.body;
    s(a);
    for (const o of a.querySelectorAll(t)) o[e].sync();
  }, jt(), document.addEventListener("ln-core:locale-change", function() {
    for (const c of document.querySelectorAll("[data-ln-external-links-hint]"))
      c.textContent = f(c.parentElement);
  }), yt(function() {
    document.body.addEventListener("click", function(c) {
      const a = c.target.closest("a, area");
      a && a.getAttribute("data-ln-external-link") === "processed" && q(a, "ln-external-links:clicked", {
        link: a,
        href: a.href,
        text: a.textContent || a.title || ""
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
  function f(_) {
    n && (n.textContent = _, n.classList.add("ln-link-status--visible"));
  }
  function d() {
    n && n.classList.remove("ln-link-status--visible");
  }
  function s(_, y) {
    if (y.target.closest("a, button, input, select, textarea")) return;
    const T = _.querySelector("a");
    if (!T) return;
    const C = T.getAttribute("href");
    if (!C) return;
    if (y.ctrlKey || y.metaKey || y.button === 1) {
      window.open(C, "_blank", "noopener,noreferrer");
      return;
    }
    j(_, "ln-link:navigate", { target: _, href: C, link: T }).defaultPrevented || T.click();
  }
  function c(_) {
    const y = _.querySelector("a");
    if (!y) return;
    const T = y.getAttribute("href");
    T && f(T);
  }
  function a() {
    d();
  }
  function o(_) {
    _[e + "Row"] || !_.querySelector("a") || (_[e + "Row"] = !0, _._lnLinkClick = function(T) {
      s(_, T);
    }, _._lnLinkEnter = function() {
      c(_);
    }, _.addEventListener("click", _._lnLinkClick), _.addEventListener("mouseenter", _._lnLinkEnter), _.addEventListener("mouseleave", a));
  }
  function h(_) {
    _[e + "Row"] && (_._lnLinkClick && _.removeEventListener("click", _._lnLinkClick), _._lnLinkEnter && _.removeEventListener("mouseenter", _._lnLinkEnter), _.removeEventListener("mouseleave", a), delete _._lnLinkClick, delete _._lnLinkEnter, delete _[e + "Row"]);
  }
  function p(_) {
    if (!_[e + "Init"]) return;
    const y = _.tagName;
    if (y === "TABLE" || y === "TBODY") {
      const T = y === "TABLE" && _.querySelector("tbody") || _;
      for (const C of T.querySelectorAll("tr"))
        h(C);
    } else
      h(_);
    delete _[e + "Init"];
  }
  function g(_) {
    if (_[e + "Init"]) return;
    _[e + "Init"] = !0;
    const y = _.tagName;
    if (y === "TABLE" || y === "TBODY") {
      const T = y === "TABLE" && _.querySelector("tbody") || _;
      for (const C of T.querySelectorAll("tr"))
        o(C);
    } else
      o(_);
  }
  function m(_) {
    _.hasAttribute && _.hasAttribute(t) && g(_);
    const y = _.querySelectorAll ? _.querySelectorAll("[" + t + "]") : [];
    for (const T of y)
      g(T);
  }
  function u() {
    yt(function() {
      hn({
        query: "[" + t + "]",
        onInit: function(_) {
          m(_);
        },
        onSubtreeChange: function(_, y) {
          for (let T = 0; T < y.addedNodes.length; T++) {
            const C = y.addedNodes[T];
            if (C.nodeType === 1) {
              if (C.tagName === "TR")
                o(C);
              else if (C.querySelectorAll) {
                const x = C.querySelectorAll("tr");
                for (let v = 0; v < x.length; v++)
                  o(x[v]);
              }
            }
          }
        }
      }), se([t], function(_) {
        _.hasAttribute && _.hasAttribute(t) ? m(_) : p(_);
      });
    }, "ln-link");
  }
  function r(_) {
    m(_);
  }
  window[e] = { init: r, destroy: p };
  function i() {
    l(), u(), r(document.body);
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
  function l(f) {
    if (f[e]) return f[e];
    if (!(!f || f.tagName !== "A" && f.tagName !== "BUTTON"))
      return f[e] = this, this.dom = f, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  l.prototype._handleClick = function(f) {
    if (this.dom.tagName === "A" && (f.ctrlKey || f.metaKey || f.shiftKey || f.altKey || f.button !== 0))
      return;
    let d = (this.dom.getAttribute("data-ln-scroll") || "").trim();
    if (d || (d = (this.dom.getAttribute("href") || "").trim()), !d || d === "#")
      return;
    !d.startsWith("#") && !d.startsWith(".") && !d.startsWith("[") && (d = "#" + d);
    let s = null;
    try {
      s = document.querySelector(d);
    } catch {
      const u = d.replace(/^#/, "");
      s = document.getElementById(u);
    }
    if (!s) return;
    f.preventDefault();
    const c = this.dom.getAttribute("data-ln-scroll-set");
    if (c) {
      const m = c.indexOf(":");
      if (m !== -1) {
        const u = c.slice(0, m).trim(), r = c.slice(m + 1).trim();
        try {
          const i = document.querySelector(u);
          i && (i.value = r, i.dispatchEvent(new Event("input", { bubbles: !0 })), i.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (j(this.dom, "ln-scroll:before-scroll", {
      target: s,
      link: this.dom,
      href: d
    }).defaultPrevented) return;
    const o = this.dom.getAttribute("data-ln-scroll-behavior") || "smooth", h = this.dom.getAttribute("data-ln-scroll-block") || "start";
    if (s.scrollIntoView({ behavior: o, block: h }), Ct(this.dom, "data-ln-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", d);
      } catch {
      }
    const g = this.dom.getAttribute("data-ln-scroll-focus");
    if (g !== "false" && g !== "0") {
      const m = parseInt(this.dom.getAttribute("data-ln-scroll-delay"), 10), u = isNaN(m) ? 450 : m;
      window.setTimeout(function() {
        let r = null;
        if (g && g !== "true" && g !== "1")
          try {
            r = document.querySelector(g);
          } catch {
          }
        r || (r = s.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !r && s.getAttribute("tabindex") !== null && (r = s), r && typeof r.focus == "function" && r.focus({ preventScroll: !0 });
      }, u);
    }
    q(this.dom, "ln-scroll:scrolled", {
      target: s,
      link: this.dom,
      href: d
    });
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, U(t, e, l, "ln-scroll", {
    attributes: n
  });
})();
function eo(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function no(t) {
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
  }, f = "0px 0px -60% 0px";
  function d(a) {
    this.dom = a, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = a.getAttribute(t) || "";
    const o = a.querySelectorAll('a[href^="#"]');
    for (let p = 0; p < o.length; p++) {
      const g = no(o[p].getAttribute("href")), m = g ? document.getElementById(g) : null;
      m && (this._links.has(g) || (this._links.set(g, []), this._sections.push(m), this._geometry.set(g, { inZone: !1, fullyVisible: !1 })), this._links.get(g).push(o[p]));
    }
    if (this._sections.sort(function(p, g) {
      return p.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), s(this, this._committed, !0), !this._sections.length) return this;
    const h = this;
    this._zone = new IntersectionObserver(function(p) {
      for (let g = 0; g < p.length; g++)
        h._geometry.get(p[g].target.id).inZone = p[g].isIntersecting;
      h._update();
    }, { rootMargin: f, threshold: 0 }), this._end = new IntersectionObserver(function(p) {
      for (let g = 0; g < p.length; g++)
        h._geometry.get(p[g].target.id).fullyVisible = p[g].intersectionRatio >= 0.98;
      h._update();
    }, { threshold: [0.98, 1] });
    for (let p = 0; p < this._sections.length; p++) this._zone.observe(this._sections[p]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  d.prototype._update = function() {
    const a = this, o = eo(this._sections.map(function(h) {
      const p = a._geometry.get(h.id);
      return { id: h.id, inZone: p.inZone, fullyVisible: p.fullyVisible };
    }));
    o !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, o);
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), s(this, this._committed, !1), delete this.dom[e]);
  };
  function s(a, o, h) {
    const p = o ? a._links.get(o) : null;
    if (p)
      for (let g = 0; g < p.length; g++)
        h ? p[g].setAttribute("aria-current", n) : p[g].removeAttribute("aria-current");
  }
  function c(a) {
    const o = a[e];
    if (!o) return;
    const h = o._committed, p = a.getAttribute(t) || "";
    if (p === h) return;
    if (j(a, "ln-scrollspy:before-change", { from: h, to: p }).defaultPrevented) {
      a.setAttribute(t, h);
      return;
    }
    s(o, h, !1), s(o, p, !0), o._committed = p;
    const m = p ? o._links.get(p) : null;
    q(a, "ln-scrollspy:change", { from: h, to: p, link: m ? m[0] : null });
  }
  U(t, e, d, "ln-scrollspy", {
    attributes: l
  });
})();
function io(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function ro(t, e, n, l) {
  const d = t != null && String(t).trim() !== "" ? String(t).trim() : mn(String(e || ""), n, l);
  if (!/^-?\d+(\.\d+)?$/.test(d)) return null;
  const s = d.indexOf(".");
  return {
    value: parseFloat(d),
    decimals: s === -1 ? 0 : d.length - s - 1
  };
}
function oo(t, e, n) {
  const l = Math.pow(10, n);
  return Math.round(t * io(e) * l) / l;
}
(function() {
  const t = "data-ln-count", e = "lnCount";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-count": { effect: u, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ln-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, l = X(n), f = /* @__PURE__ */ new Set();
  let d = null;
  function s(r) {
    for (let i = 0; i < r.length; i++) {
      const _ = r[i];
      if (!_.isIntersecting) continue;
      const y = _.target[e];
      a(y, _.target), y && y._run();
    }
  }
  function c(r) {
    d || (d = new IntersectionObserver(s, { threshold: 0.4 })), f.add(r), d.observe(r.dom);
  }
  function a(r, i) {
    r && f.delete(r), d && d.unobserve(i), d && f.size === 0 && (d.disconnect(), d = null);
  }
  function o(r) {
    return r.getAttribute(t) === "done" ? "done" : "idle";
  }
  const h = /* @__PURE__ */ new Set();
  let p = !1;
  function g() {
    jt(), !p && (p = !0, document.addEventListener("ln-core:locale-change", function() {
      h.forEach(function(r) {
        r._onLocaleChange();
      });
    }));
  }
  function m(r) {
    return this.dom = r, Q(this, r, l), this.isRunning = !1, this._frame = 0, this._authored = r.textContent, this._parsed = this._target(), this._committed = o(r), h.add(this), g(), this._committed === "idle" && this._arm(), this;
  }
  m.prototype._target = function() {
    const r = this.dom.getAttribute("value") || this.dom.getAttribute("data-ln-value"), i = re(tt(this.dom));
    return ro(r, this._authored, i.groupSep, i.decimalSep);
  }, m.prototype._onLocaleChange = function() {
    const r = this._target() || this._parsed;
    if (!r) return;
    this._parsed = r;
    const i = st(r.value, tt(this.dom), { maxDecimals: r.decimals });
    this._authored = i, this.isRunning || (this.dom.textContent = i);
  }, m.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const r = this._target();
      r && (this._parsed = r);
    }
    c(this);
  }, m.prototype._run = function() {
    const r = this.dom, i = this._target() || this._parsed;
    if (!i) {
      r.setAttribute(t, "done");
      return;
    }
    if (this._parsed = i, j(r, "ln-count:before-start", { value: i.value }).defaultPrevented || ie() || !(this.duration > 0)) {
      r.setAttribute(t, "done");
      return;
    }
    const y = this, T = this.duration, C = performance.now();
    this.isRunning = !0, q(r, "ln-count:start", { value: i.value });
    function x(v) {
      if (!document.body.contains(r)) {
        y.isRunning = !1, y._frame = 0;
        return;
      }
      const A = (v - C) / T;
      if (A >= 1) {
        y._frame = 0, r.setAttribute(t, "done");
        return;
      }
      r.textContent = st(oo(i.value, A, i.decimals), tt(r), { maxDecimals: i.decimals }), y._frame = requestAnimationFrame(x);
    }
    this._frame = requestAnimationFrame(x);
  }, m.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, m.prototype.destroy = function() {
    this.dom[e] && (h.delete(this), this._stop(), a(this, this.dom), delete this.dom[e]);
  };
  function u(r) {
    const i = r[e];
    if (!i) return;
    const _ = o(r);
    if (_ === i._committed) return;
    if (i._committed = _, _ === "idle") {
      i._arm();
      return;
    }
    a(i, r), i._stop(), r.textContent = i._authored;
    const y = i._target();
    q(r, "ln-count:done", { value: y ? y.value : null });
  }
  U(t, e, m, "ln-count", {
    attributes: n
  });
})();
function so(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function ao(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ln-reveal", e = "lnReveal";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-reveal": { effect: u, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, l = 700, f = "cubic-bezier(0.2, 0.7, 0.2, 1)", d = 90, s = 450, c = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], a = /* @__PURE__ */ new Set();
  let o = null;
  function h(r) {
    let i = 0;
    for (let _ = 0; _ < r.length; _++) {
      const y = r[_], T = y.target[e];
      if (T) {
        if (T._committed === "auto") {
          const C = y.boundingClientRect, x = so(C.top, C.bottom, window.innerHeight);
          x === "shown" && g(T), T._quiet = x === "shown", y.target.setAttribute(t, x);
          continue;
        }
        y.isIntersecting && (T._delay = ao(i++, d, s), y.target.setAttribute(t, "shown"));
      }
    }
  }
  function p(r) {
    o || (o = new IntersectionObserver(h, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), a.add(r), o.observe(r.dom);
  }
  function g(r) {
    a.delete(r) && (o && o.unobserve(r.dom), o && a.size === 0 && (o.disconnect(), o = null));
  }
  function m(r) {
    this.dom = r, this._animation = null, this._delay = 0, this._quiet = !1;
    const i = r.getAttribute(t);
    return this._committed = i === "idle" || i === "shown" ? i : "auto", ie() && this._committed !== "shown" ? (this._committed = "shown", r.setAttribute(t, "shown"), this) : (this._committed !== "shown" && p(this), this);
  }
  m.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ie()) return;
    const r = this;
    this._animation = this.dom.animate(c, {
      duration: l,
      delay: this._delay,
      easing: f,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      r._animation = null;
    };
  }, m.prototype.destroy = function() {
    this.dom[e] && (g(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function u(r) {
    const i = r[e];
    if (!i) return;
    const _ = r.getAttribute(t) === "idle" ? "idle" : "shown";
    if (_ === i._committed) return;
    if (_ === "idle") {
      i._animation && i._animation.cancel(), i._animation = null, i._committed = "idle", p(i);
      return;
    }
    if (i._quiet) {
      i._quiet = !1, i._committed = "shown";
      return;
    }
    if (j(r, "ln-reveal:before-show", { target: r }).defaultPrevented) {
      r.setAttribute(t, "idle");
      return;
    }
    g(i), i._committed = "shown", i._play(), i._delay = 0, q(r, "ln-reveal:show", { target: r });
  }
  U(t, e, m, "ln-reveal", {
    attributes: n
  });
})();
function lo(t, e, n) {
  const l = t.index;
  if (t.phase === "hold")
    return { state: { index: l, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const d = t.chars - 1;
    return d <= 0 ? { state: { index: (l + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: l, chars: d, phase: "erase" }, wait: n.erase };
  }
  const f = t.chars + 1;
  return f >= e[l] ? { state: { index: l, chars: e[l], phase: "hold" }, wait: n.hold } : { state: { index: l, chars: f, phase: "type" }, wait: n.type };
}
function co(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ln-typewriter", e = "lnTypewriter";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-typewriter": { effect: c, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ln-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ln-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, l = X(n), f = 350, d = 300;
  function s(a) {
    this.dom = a, Q(this, a, l), this._items = [];
    for (let h = 0; h < a.children.length; h++)
      a.children[h].tagName === "LI" && this._items.push(a.children[h]);
    if (this._texts = this._items.map(function(h) {
      return h.textContent;
    }), this._lengths = this._texts.map(function(h) {
      return Array.from(h).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || ie(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const o = this;
    return this._onHold = function() {
      o._held = !0;
    }, this._onRelease = function(h) {
      h.type === "focusout" && a.contains(h.relatedTarget) || (o._held = !1);
    }, a.addEventListener("pointerenter", this._onHold), a.addEventListener("pointerleave", this._onRelease), a.addEventListener("focusin", this._onHold), a.addEventListener("focusout", this._onRelease), this._committed = a.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (a.getAttribute(t) !== "running" && a.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  s.prototype._timing = function() {
    const a = this.speed;
    return { type: a, erase: Math.round(a / 2), hold: this.hold, gap: f };
  }, s.prototype._render = function() {
    const a = this._state;
    for (let o = 0; o < this._items.length; o++) {
      const h = this._items[o];
      o === a.index ? (h.removeAttribute("hidden"), h.textContent = co(this._texts[o], a.chars)) : (h.setAttribute("hidden", ""), h.textContent = this._texts[o]);
    }
  }, s.prototype._schedule = function(a) {
    const o = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      o._tick();
    }, a);
  }, s.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(d);
      return;
    }
    const a = lo(this._state, this._lengths, this._timing());
    this._state = a.state, this._render(), this._schedule(a.wait);
  }, s.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const a = this._state.index;
    this._state = { index: a, chars: this._lengths[a], phase: "hold" }, this._render();
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let a = 0; a < this._items.length; a++)
          this._items[a].removeAttribute("hidden"), this._items[a].textContent = this._texts[a];
      }
      delete this.dom[e];
    }
  };
  function c(a) {
    const o = a[e];
    if (!o || o._inert) return;
    const h = o._committed, p = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (p === h) return;
    const g = p === "paused";
    if ((g ? j(a, "ln-typewriter:before-pause", { index: o._state.index }) : j(a, "ln-typewriter:before-resume", { index: o._state.index })).defaultPrevented) {
      a.setAttribute(t, h);
      return;
    }
    o._committed = p, o._complete(), g ? q(a, "ln-typewriter:pause", { index: o._state.index }) : (o._schedule(o.hold), q(a, "ln-typewriter:resume", { index: o._state.index }));
  }
  U(t, e, s, "ln-typewriter", {
    attributes: n
  });
})();
function uo(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ln-marquee", e = "lnMarquee", n = "data-ln-marquee-clone";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-marquee": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function f(s) {
    this.dom = s, this._originals = [];
    for (let a = 0; a < s.children.length; a++)
      s.children[a].tagName === "LI" && this._originals.push(s.children[a]);
    if (this._clones = [], this._inert = !this._originals.length || !s.parentElement || ie(), this._inert) return this;
    this._committed = s.getAttribute(t) === "paused" ? "paused" : "running";
    const c = this;
    return this._resize = new ResizeObserver(function() {
      c._fill();
    }), this._resize.observe(s.parentElement), this;
  }
  f.prototype._fill = function() {
    const s = 1 + this._clones.length / this._originals.length, c = this.dom.scrollWidth / s, a = uo(c, this.dom.parentElement.clientWidth);
    for (let o = s; o < a; o++)
      for (let h = 0; h < this._originals.length; h++) {
        const p = this._originals[h].cloneNode(!0);
        p.setAttribute(n, ""), p.setAttribute("aria-hidden", "true"), p.setAttribute("inert", "");
        const g = p.querySelectorAll("[id]");
        for (let m = 0; m < g.length; m++) g[m].removeAttribute("id");
        p.removeAttribute("id"), this.dom.appendChild(p), this._clones.push(p);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, f.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let s = 0; s < this._clones.length; s++) this._clones[s].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function d(s) {
    const c = s[e];
    if (!c || c._inert) return;
    const a = c._committed, o = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (o === a) return;
    const h = o === "paused";
    if ((h ? j(s, "ln-marquee:before-pause", { target: s }) : j(s, "ln-marquee:before-resume", { target: s })).defaultPrevented) {
      s.setAttribute(t, a);
      return;
    }
    c._committed = o, h ? q(s, "ln-marquee:pause", { target: s }) : q(s, "ln-marquee:resume", { target: s });
  }
  U(t, e, f, "ln-marquee", {
    attributes: l
  });
})();
const Yt = ["Ctrl", "Alt", "Shift", "Meta"], fo = {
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
function Yi(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = fo[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function Ji(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), l = /* @__PURE__ */ new Set();
  let f = "";
  for (let s = 0; s < n.length; s++) {
    const c = Yi(n[s]);
    if (!c) return "";
    if (Yt.indexOf(c) !== -1) {
      l.add(c);
      continue;
    }
    if (f) return "";
    f = c;
  }
  if (!f) return "";
  const d = [];
  for (let s = 0; s < Yt.length; s++)
    l.has(Yt[s]) && d.push(Yt[s]);
  return d.push(f), d.join("+");
}
function ho(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), l = [];
  for (let f = 0; f < n.length; f++) {
    const d = Ji(n[f]);
    d && l.indexOf(d) === -1 && l.push(d);
  }
  return l;
}
function po(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const l = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(l) ? "" : Ji(l ? l + "+" + n : n);
}
function mo(t) {
  if (!t) return "";
  const e = Yi(t.key);
  if (!e || Yt.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function go(t) {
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
function _o(t, e, n, l) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const f = String(e.tagName || "").toLowerCase();
  return f === "button" ? l === "Enter" || l === "Space" : f === "a" && e.hasAttribute && e.hasAttribute("href") && l === "Enter";
}
(function() {
  const t = "data-ln-key", e = "lnKey", n = "data-ln-key-target", l = "data-ln-key-allow-input", f = "data-ln-key-modifier", d = "data-ln-key-for", s = "lnKeyFor";
  if (window[e] !== void 0) return;
  function c(y) {
    const T = y[e];
    if (T) {
      if (!y.hasAttribute(t)) {
        T.destroy();
        return;
      }
      T.sync();
    }
  }
  function a(y) {
    const T = y[s];
    T && !y.hasAttribute(d) && T.destroy();
  }
  const o = {
    "data-ln-key": { type: "string", effect: c, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ln-key-target": { type: "string", effect: c, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ln-key-allow-input": { type: "boolean", effect: c, description: "Permits shortcut execution even when focused inside an editable input" }
  }, h = {
    "data-ln-key-for": { type: "string", effect: a, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ln-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ln-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, p = /* @__PURE__ */ new Set();
  let g = null;
  function m() {
    g || (g = function(y) {
      if (y.defaultPrevented || y.isComposing || y.repeat) return;
      const T = mo(y);
      if (!T) return;
      const C = fr(y.target), x = document.querySelectorAll("[" + t + "], [" + d + "]");
      let v = null, A = !1, S = !1;
      for (let E = 0; E < x.length; E++) {
        const k = x[E], I = k[e] || k[s];
        if (!I || !I.matches(T) || C && !I.allowsInput()) continue;
        const R = I.resolveTarget(), D = go(R);
        if (!(!D || !hr(R, D))) {
          if (_o(y, R, D, T)) {
            S = !0;
            continue;
          }
          v ? A = !0 : v = { host: k, target: R, action: D };
        }
      }
      if (S || !v) return;
      A && console.warn('[ln-key] Duplicate active shortcut "' + T + '"; first DOM match wins.');
      const b = {
        source: v.host,
        target: v.target,
        action: v.action,
        key: T,
        event: y
      };
      j(v.host, "ln-key:before-trigger", b).defaultPrevented || (y.preventDefault(), v.target[v.action](), q(v.host, "ln-key:trigger", b));
    }, document.addEventListener("keydown", g));
  }
  function u() {
    p.size > 0 || !g || (document.removeEventListener("keydown", g), g = null);
  }
  function r(y) {
    return this.dom = y, this.shortcuts = [], p.add(this), this.sync(), m(), this;
  }
  r.prototype.sync = function() {
    this.shortcuts = ho(this.dom.getAttribute(t));
  }, r.prototype.matches = function(y) {
    return this.shortcuts.indexOf(y) !== -1;
  }, r.prototype.allowsInput = function() {
    return this.dom.hasAttribute(l);
  }, r.prototype.resolveTarget = function() {
    const y = this.dom.getAttribute(n);
    return y ? _(y, n) : this.dom;
  }, r.prototype.destroy = function() {
    this.dom[e] && (p.delete(this), delete this.dom[e], u());
  };
  function i(y) {
    return this.dom = y, p.add(this), m(), this;
  }
  i.prototype._modifierContext = function() {
    return this.dom.closest("[" + f + "], [data-ln-key-map]");
  }, i.prototype.shortcut = function() {
    const y = this._modifierContext(), T = y && (y.getAttribute(f) || y.getAttribute("data-ln-key-map")) || "";
    return po(T, this.dom.textContent);
  }, i.prototype.matches = function(y) {
    return this.shortcut() === y;
  }, i.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(l)) return !0;
    const y = this._modifierContext();
    return !!(y && y.hasAttribute(l));
  }, i.prototype.resolveTarget = function() {
    return _(this.dom.getAttribute(d), d);
  }, i.prototype.destroy = function() {
    this.dom[s] && (p.delete(this), delete this.dom[s], u());
  };
  function _(y, T) {
    if (!y) return null;
    try {
      const C = document.querySelector(y) || document.getElementById(y);
      return C || console.warn("[ln-key] Target not found for " + T + ' selector or ID "' + y + '".'), C;
    } catch {
      const x = document.getElementById(y);
      return x || (console.warn("[ln-key] Invalid " + T + ' selector "' + y + '".'), null);
    }
  }
  U(t, e, r, "ln-key", {
    attributes: o
  }), U(d, s, i, "ln-key-for", {
    attributes: h
  });
})();
function bo(t, e, n = 100) {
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
  function n(s) {
    const c = s[e];
    c && d.call(c);
  }
  const l = {
    "data-ln-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ln-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function f(s) {
    return this.dom = s, this._parentObserver = null, d.call(this), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function d() {
    const s = this.dom.getAttribute("data-ln-progress"), c = this.dom.parentElement, a = c ? c.getAttribute("data-ln-progress-max") : null, o = this.dom.getAttribute("data-ln-progress-max"), h = bo(o, a, 100), p = Ci(s, h);
    this.dom.style.width = p.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(p.min)), this.dom.setAttribute("aria-valuemax", String(p.max)), this.dom.setAttribute("aria-valuenow", String(p.clampedValue)), q(this.dom, "ln-progress:change", {
      target: this.dom,
      value: p.value,
      max: p.max,
      percentage: p.percentage
    });
  }
  U(
    t,
    e,
    f,
    "ln-progress",
    {
      attributes: l
    }
  ), se(["data-ln-progress-max"], function(s) {
    const c = s.querySelectorAll ? s.querySelectorAll(t) : [];
    for (let a = 0; a < c.length; a++) {
      const o = c[a][e];
      o && d.call(o);
    }
  });
})();
function yo(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function vo(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const l = Object.keys(e);
  if (l.length === 0) return !0;
  for (let f = 0; f < l.length; f++) {
    const d = e[l[f]];
    let s = "";
    if (d.col !== null && d.col !== void 0 ? s = t[d.col] || "" : d.attr && n && typeof n.getAttribute == "function" && (s = n.getAttribute(d.attr) || ""), !gn(s, d.values))
      return !1;
  }
  return !0;
}
function Fn(t, e, n, l) {
  if (l != null && !isNaN(l))
    return parseInt(l, 10);
  if (e && typeof e.getAttribute == "function") {
    const f = e.getAttribute("data-ln-filter-col");
    if (f !== null && !isNaN(parseInt(f, 10)))
      return parseInt(f, 10);
    if (typeof e.closest == "function") {
      const d = e.closest("th");
      if (d && typeof d.cellIndex == "number")
        return d.cellIndex;
      const s = e.closest("[data-ln-popover], [id]");
      if (s && s.id) {
        const c = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (c && typeof c.querySelector == "function") {
          const a = c.querySelector('[data-ln-popover-for="' + s.id + '"]');
          if (a && typeof a.closest == "function") {
            const o = a.closest("th");
            if (o && typeof o.cellIndex == "number")
              return o.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const f = t.querySelectorAll("thead th, tr:first-child th"), d = String(n).trim().toLowerCase();
    for (let s = 0; s < f.length; s++) {
      const c = f[s], a = c.getAttribute("data-ln-table-filter-col") || c.getAttribute("data-ln-filter-col") || c.getAttribute("data-ln-filter-key") || c.getAttribute("data-ln-table-col") || c.getAttribute("data-ln-col") || c.getAttribute("data-ln-field");
      if (a && a.trim().toLowerCase() === d)
        return typeof c.cellIndex == "number" ? c.cellIndex : s;
    }
    if (e) {
      const s = e.closest ? e.closest("[data-ln-popover], [id]") : null, c = s && s.id || e.id || null;
      if (c)
        for (let a = 0; a < f.length; a++) {
          const o = f[a];
          if (typeof o.querySelector == "function" && o.querySelector('[data-ln-popover-for="' + c + '"]'))
            return typeof o.cellIndex == "number" ? o.cellIndex : a;
        }
    }
    for (let s = 0; s < f.length; s++) {
      const c = f[s], o = Array.from(c.childNodes || []).filter((p) => p.nodeType === 3), h = (o.length > 0 ? o.map((p) => p.textContent.trim()).join(" ") : c.textContent || "").trim().toLowerCase();
      if (h && h === d)
        return typeof c.cellIndex == "number" ? c.cellIndex : s;
    }
  }
  return null;
}
function wo(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let l = 0; l < t.length; l++) {
    const f = t[l];
    !e && f.key && (e = f.key), f.checked && !f.isReset && f.value && n.push(f.value);
  }
  return { key: e, values: n };
}
function Ao(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Pn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ln-filter", e = "lnFilter", n = "data-ln-filter-key", l = "data-ln-filter-value", f = "data-ln-filter-hide", d = "data-ln-filter-reset", s = "data-ln-filter-col", c = "data-ln-hash", a = "data-ln-query", o = "data-ln-filter-values", h = "data-ln-filter-target", p = /* @__PURE__ */ new WeakMap();
  if (window[e] !== void 0) return;
  const g = {
    "data-ln-filter": { prop: "targetId", type: "string", read: $, fallback: null, effect: x, description: "Target table or list element ID to filter" },
    "data-ln-hash": { type: "string", effect: x, description: "URL hash routing key for filter state persistence" },
    "data-ln-query": { type: "string", effect: x, description: "URL query parameter name for filter state synchronization" },
    "data-ln-filter-values": { type: "string", effect: x, description: "Encoded active filter values" },
    "data-ln-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ln-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ln-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ln-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ln-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-filter-target": { type: "marker", description: "Marker on target container or table observed by ln-filter" }
  }, m = X(g);
  function u(v) {
    if (!v.hasAttribute(a)) return null;
    const A = v.getAttribute(a);
    if (A && A.trim() !== "") return A.trim();
    const S = v.getAttribute(s);
    if (S && isNaN(parseInt(S, 10))) return S.trim();
    const b = v.querySelector("[" + n + "]");
    if (b) {
      const w = b.getAttribute(n);
      if (w && w.trim() !== "") return w.trim();
    }
    return xt(v, "filter");
  }
  function r(v) {
    return v.hasAttribute(d) || !v.getAttribute(l);
  }
  function i(v) {
    const A = v.dom.querySelectorAll("[" + n + "]"), S = [];
    for (let w = 0; w < A.length; w++) {
      const E = A[w];
      S.push({
        key: E.getAttribute(n),
        value: E.getAttribute(l) || "",
        checked: E.checked,
        isReset: r(E)
      });
    }
    const b = wo(S);
    return { key: b.key, values: b.values, targetId: v.targetId };
  }
  function _(v, A, S) {
    const b = v.querySelectorAll("[" + n + "]"), w = Array.isArray(S) && S.length > 0;
    for (let E = 0; E < b.length; E++) {
      const k = b[E];
      r(k) ? k.checked = !w : w && k.getAttribute(n) === A && S.indexOf(k.getAttribute(l)) !== -1 ? k.checked = !0 : k.checked = !1;
    }
  }
  function y(v) {
    this.dom = v, Q(this, v, m);
    const A = v.getAttribute(s);
    this.colIndex = A !== null ? parseInt(A, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = Et(v, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = u(v), this.queryEnabled = !!this.queryParam;
    const S = this, b = Rt(function() {
      S._destroyed || S._render();
    });
    this._queueRender = b;
    const w = Rt(function() {
      !S._destroyed && !S._delegated && S._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = w;
    function E() {
      if (!S.targetId) return;
      const I = document.getElementById(S.targetId);
      I && !I.hasAttribute(h) && I.setAttribute(h, S.targetId);
    }
    this._ensureTargetMarked = E, E(), ht(function() {
      S._destroyed || E();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (S._destroyed || !S.hashEnabled) return;
      const I = ut(S.nsKey), R = ze(I);
      R && R.key && R.values.length > 0 ? _(S.dom, R.key, R.values) : _(S.dom, null, []), S._render();
    }, this._onPopState = function() {
      if (S._destroyed || !S.queryEnabled) return;
      const I = Dt(S.queryParam), R = We(I), D = S.dom.querySelector("[" + n + "]"), M = D ? D.getAttribute(n) : S.queryParam;
      _(S.dom, M, R), S._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let k = !1;
    if (this.hashEnabled) {
      const I = ut(this.nsKey), R = ze(I);
      R && R.key && R.values.length > 0 && (_(v, R.key, R.values), ht(function() {
        S._destroyed || S._render();
      }), k = !0);
    } else if (this.queryEnabled) {
      const I = Dt(this.queryParam), R = We(I);
      if (R.length > 0) {
        const D = v.querySelector("[" + n + "]"), M = D ? D.getAttribute(n) : S.queryParam;
        _(v, M, R), ht(function() {
          S._destroyed || S._render();
        }), k = !0;
      }
    }
    if (!k) {
      const I = Pn(v.getAttribute(o));
      if (I.length > 0) {
        const R = v.querySelector("[" + n + "]"), D = R ? R.getAttribute(n) : null;
        D && (_(v, D, I), ht(function() {
          S._destroyed || S._render();
        }), k = !0);
      }
    }
    if (!k) {
      const I = v.querySelectorAll("[" + n + "]");
      for (let R = 0; R < I.length; R++)
        if (I[R].checked && !r(I[R])) {
          ht(function() {
            S._destroyed || S._render();
          });
          break;
        }
    }
    return this;
  }
  y.prototype._attachHandlers = function() {
    const v = this;
    this._onDomChange = function(A) {
      const S = A.target;
      if (!S || !S.hasAttribute || !S.hasAttribute(n)) return;
      const b = Array.from(v.dom.querySelectorAll("[" + n + "]"));
      if (r(S)) {
        for (let w = 0; w < b.length; w++)
          r(b[w]) || (b[w].checked = !1);
        S.checked = !0, v._queueRender();
        return;
      }
      if (S.checked) {
        for (let E = 0; E < b.length; E++)
          r(b[E]) && (b[E].checked = !1);
        let w = !1;
        for (let E = 0; E < b.length; E++)
          if (r(b[E])) {
            w = !0;
            break;
          }
        if (w) {
          let E = !0;
          for (let k = 0; k < b.length; k++)
            if (!r(b[k]) && !b[k].checked) {
              E = !1;
              break;
            }
          if (E)
            for (let k = 0; k < b.length; k++)
              r(b[k]) ? b[k].checked = !0 : b[k].checked = !1;
        }
      } else {
        let w = !1;
        for (let E = 0; E < b.length; E++)
          if (!r(b[E]) && b[E].checked) {
            w = !0;
            break;
          }
        if (!w)
          for (let E = 0; E < b.length; E++)
            r(b[E]) && (b[E].checked = !0);
      }
      v._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, y.prototype._render = function() {
    const v = this, A = i(this), S = this._lastSnapshot;
    if (!(!S || S.key !== A.key || yo(S.values, A.values))) return;
    A.key === null || A.values.length;
    const w = document.getElementById(v.targetId), E = {
      key: A.key,
      values: A.values.slice(),
      targetId: v.targetId
    };
    q(v.dom, "ln-filter:change", E);
    let k = !1;
    w && w !== v.dom && j(w, "ln-filter:change", E).defaultPrevented && (k = !0);
    const I = S && S.values.length > 0, R = A.values.length === 0;
    if (I && R) {
      const M = { targetId: v.targetId };
      q(v.dom, "ln-filter:reset", M), w && w !== v.dom && q(w, "ln-filter:reset", M);
    }
    this._lastSnapshot = { key: A.key, values: A.values.slice() };
    const D = Ao(A.values);
    if (D ? this.dom.setAttribute(o, D) : this.dom.removeAttribute(o), this.hashEnabled) {
      const M = Ai(A.key, A.values);
      _t(this.nsKey, M);
    } else if (this.queryEnabled) {
      const M = Si(A.values), F = this.queryParam || A.key;
      F && Ee(F, M);
    }
    this._delegated = k, !k && v._applyDomFilter(w);
  }, y.prototype._applyDomFilter = function(v) {
    const A = v || document.getElementById(this.targetId);
    if (!A) return;
    const S = i(this), b = S.key === null || S.values.length === 0, w = A.tagName === "TABLE" ? A : A.querySelector ? A.querySelector("table") : null;
    if (w)
      this._filterTableRows(S, w);
    else {
      const E = A.children;
      for (let k = 0; k < E.length; k++) {
        const I = E[k], R = b ? null : I.getAttribute("data-" + S.key), D = !b && R !== null && !gn(R, S.values), M = I.hasAttribute(f);
        D && !M ? I.setAttribute(f, "true") : !D && M && I.removeAttribute(f);
      }
    }
  };
  function T(v) {
    if (!v) return "";
    const A = v.querySelector ? v.querySelector("[data-ln-value]") : null;
    return At(A || v);
  }
  function C(v) {
    return !!(!v || typeof v != "object" || v.tagName === "TEMPLATE" || typeof v.hasAttribute == "function" && (v.hasAttribute("data-ln-sort-exclude") || v.hasAttribute("data-ln-table-empty") || v.hasAttribute("hidden")) || v.classList && v.classList.contains("hidden") || v.style && v.style.display === "none");
  }
  y.prototype._filterTableRows = function(v, A) {
    if (!A) {
      const I = document.getElementById(this.targetId);
      if (!I || (A = I.tagName === "TABLE" ? I : I.querySelector ? I.querySelector("table") : null, !A)) return;
    }
    const S = Fn(A, this.dom, v.key, this.colIndex), b = v.key || this.dom.getAttribute("data-ln-filter-key") || (S !== null ? "col" + S : "attr-filter"), w = v.values;
    p.has(A) || p.set(A, {});
    const E = p.get(A);
    b && w.length > 0 ? E[b] = {
      col: S,
      values: w.slice(),
      attr: "data-" + b
    } : b && delete E[b];
    const k = A.tBodies;
    for (let I = 0; I < k.length; I++) {
      const R = k[I].rows;
      for (let D = 0; D < R.length; D++) {
        const M = R[D];
        if (C(M)) continue;
        const F = {};
        for (let K = 0; K < M.cells.length; K++)
          F[K] = T(M.cells[K]);
        const B = !vo(F, E, M), z = M.hasAttribute(f);
        B && !z ? M.setAttribute(f, "true") : !B && z && M.removeAttribute(f);
      }
    }
  }, y.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const v = document.getElementById(this.targetId);
    if (v) {
      const A = v.tagName === "TABLE" ? v : v.querySelector ? v.querySelector("table") : null;
      if (A && p.has(A)) {
        const S = p.get(A), b = Fn(A, this.dom, this.dom.getAttribute("data-ln-filter-key"), this.colIndex), w = this.dom.getAttribute("data-ln-filter-key") || (b !== null ? "col" + b : this.colIndex !== null ? "col" + this.colIndex : null);
        w && S[w] && (delete S[w], this._filterTableRows({ key: null, values: [] }, A)), Object.keys(S).length === 0 && p.delete(A);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && v.removeAttribute(h);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function x(v, A) {
    const S = v[e];
    if (!(!S || S._destroyed))
      if (A === c)
        S.hashEnabled && S._onHashChange && window.removeEventListener("hashchange", S._onHashChange), S.nsKey = Et(v, "filter"), S.hashEnabled = !!S.nsKey, S.hashEnabled && window.addEventListener("hashchange", S._onHashChange);
      else if (A === a)
        S.queryEnabled && S._onPopState && window.removeEventListener("popstate", S._onPopState), S.queryParam = u(v), S.queryEnabled = !!S.queryParam, S.queryEnabled && window.addEventListener("popstate", S._onPopState);
      else if (A === o) {
        const b = Pn(v.getAttribute(o)), w = v.querySelector("[" + n + "]"), E = w ? w.getAttribute(n) : null;
        E && (_(v, E, b), S._render());
      } else A === t && (S.targetId = v.getAttribute(t) || null, S._ensureTargetMarked(), S._render());
  }
  U(t, e, y, "ln-filter", {
    attributes: g,
    subtreeQuery: "[" + t + "], [" + h + "]",
    onSubtreeChange: function(v, A) {
      if (A.addedNodes.length === 0 && A.removedNodes.length === 0) return;
      let S = null, b = null;
      if (v.hasAttribute(h) ? (b = v, S = v.getAttribute(h) || v.id) : v.hasAttribute(t) && (S = v.getAttribute(t), b = S ? document.getElementById(S) : null), !S || !b) return;
      const w = document.querySelectorAll("[" + t + '="' + S + '"]');
      for (let E = 0; E < w.length; E++) {
        const k = w[E][e];
        k && !k._destroyed && !k._delegated && i(k).values.length > 0 && k._queueDomFilter();
      }
    },
    persist: {
      attr: o,
      hashActive: function(v) {
        return !!Et(v, "filter") || !!u(v);
      }
    }
  });
})();
(function() {
  const t = "data-ln-search", e = "lnSearch", n = "data-ln-search-for", l = "lnSearchControl", f = "data-ln-search-items", d = "data-ln-search-fields", s = "data-ln-search-exclude", c = "data-ln-search-hide", a = "data-ln-hash", o = "data-ln-query";
  if (window[e] !== void 0) return;
  const h = {
    "data-ln-search": { type: "string", effect: x, description: "Active search query term on target element or container" },
    "data-ln-hash": { type: "string", effect: x, description: "URL hash routing key for search state persistence" },
    "data-ln-query": { type: "string", effect: x, description: "URL query parameter name for search query state synchronization" },
    "data-ln-search-for": { prop: "targetId", type: "string", read: $, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ln-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ln-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ln-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ln-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, p = X(h);
  function g(v) {
    const A = Et(v, "search");
    if (A) return A;
    if (v.id) {
      const S = document.querySelector("[" + n + '="' + v.id + '"]');
      if (S) {
        const b = Et(S, "search");
        if (b) return b;
      }
    }
    return null;
  }
  function m(v) {
    const A = xt(v, "search");
    if (A) return A;
    if (v.id) {
      const S = document.querySelector("[" + n + '="' + v.id + '"]');
      if (S) {
        const b = xt(S, "search");
        if (b) return b;
      }
    }
    return null;
  }
  function u(v) {
    return v.matches("input, textarea") ? v : v.querySelector("input, textarea");
  }
  function r(v, A) {
    const S = v.childNodes;
    for (let b = 0; b < S.length; b++) {
      const w = S[b];
      if (w.nodeType === 3) {
        A.push(w.nodeValue);
        continue;
      }
      w.nodeType === 1 && (w.hasAttribute(s) || r(w, A));
    }
  }
  function i(v) {
    if (v._lnSearchText !== void 0) return v._lnSearchText;
    const A = [];
    r(v, A);
    const S = Mr(A);
    return v._lnSearchText = S, S;
  }
  function _(v, A) {
    if (!v.id) return;
    const S = document.querySelectorAll("[" + n + '="' + v.id + '"]');
    for (const b of S) {
      const w = u(b);
      w && w.value !== A && (w.value = A);
    }
  }
  function y(v) {
    this.dom = v, this.term = v.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const A = this;
    return this.nsKey = g(v), this.hashEnabled = !!this.nsKey, this.queryParam = m(v), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Rt(function() {
      !A._destroyed && !A._delegated && A._applyDomFilter();
    }), this._onHashChange = function() {
      if (A._destroyed || !A.hashEnabled) return;
      const S = ut(A.nsKey), b = A.dom.getAttribute(t) || "";
      S !== null && S !== b ? A.dom.setAttribute(t, S) : S === null && b !== "" && A.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (A._destroyed || !A.queryEnabled) return;
      const S = Dt(A.queryParam) || "", b = A.dom.getAttribute(t) || "";
      S !== b && A.dom.setAttribute(t, S);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), ht(function() {
      if (!A._destroyed) {
        if (A.hashEnabled) {
          const S = ut(A.nsKey);
          if (S !== null && S !== A.term) {
            A.term = S, A.dom.setAttribute(t, S), _(A.dom, S), A._apply();
            return;
          }
        } else if (A.queryEnabled) {
          const S = Dt(A.queryParam);
          if (S !== null && S !== A.term) {
            A.term = S, A.dom.setAttribute(t, S), _(A.dom, S), A._apply();
            return;
          }
        }
        Xt(A.term) && (_(A.dom, A.term), A._apply());
      }
    }), this;
  }
  y.prototype._apply = function() {
    const v = this.dom, A = Xt(this.term), S = $e(A);
    this.hashEnabled ? _t(this.nsKey, this.term ? this.term : null) : this.queryEnabled && Ee(this.queryParam, this.term ? this.term : null);
    const b = Or(v.getAttribute(d)), w = j(v, "ln-search:change", {
      term: A,
      tokens: S,
      targetId: v.id,
      fields: b
    });
    this._delegated = w.defaultPrevented, !w.defaultPrevented && this._applyDomFilter(S);
  }, y.prototype._applyDomFilter = function(v) {
    const A = this.dom, S = v !== void 0 ? v : $e(Xt(this.term)), b = A.getAttribute(f), w = b ? A.querySelectorAll(b) : A.children;
    for (let E = 0; E < w.length; E++) {
      const k = w[E];
      if (k.hasAttribute(s)) {
        k.hasAttribute(c) && k.removeAttribute(c);
        continue;
      }
      const I = S.length > 0 && !ki(i(k), S), R = k.hasAttribute(c);
      I && !R ? k.setAttribute(c, "true") : !I && R && k.removeAttribute(c);
    }
  }, y.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function T(v) {
    if (this.dom = v, Q(this, v, p), this.input = u(v), this._attachHandler(), this.input && this.input.value.trim()) {
      const A = this;
      ht(function() {
        const S = document.getElementById(A.targetId);
        S && ((S.getAttribute(t) || "").trim() || A._write(A.input.value));
      });
    }
    return this;
  }
  T.prototype._write = function(v) {
    const A = document.getElementById(this.targetId);
    A && A.getAttribute(t) !== v && A.setAttribute(t, v);
  }, T.prototype._attachHandler = function() {
    if (!this.input) return;
    const v = this;
    this._onInput = function() {
      v._write(v.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, T.prototype.destroy = function() {
    this.dom[l] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[l]);
  };
  function C(v) {
    const A = v.getAttribute("data-ln-search-clear-for");
    if (A) {
      const k = document.getElementById(A), I = document.querySelector("[" + n + '="' + A + '"]'), R = I ? u(I) : null;
      return { target: k, input: R };
    }
    const S = v.closest("[" + t + "]");
    if (S) {
      const k = S.id ? document.querySelector("[" + n + '="' + S.id + '"]') : null, I = k ? u(k) : null;
      return { target: S, input: I };
    }
    const b = v.closest("[data-ln-table-source], [data-ln-list-source]");
    if (b) {
      const k = b.getAttribute("data-ln-table-source") || b.getAttribute("data-ln-list-source"), I = k ? document.getElementById(k) : null;
      if (I && I.hasAttribute(t)) {
        const R = document.querySelector("[" + n + '="' + k + '"]'), D = R ? u(R) : null;
        return { target: I, input: D };
      }
    }
    const w = v.closest("[" + n + "]");
    if (w) {
      const k = w.getAttribute(n), I = k ? document.getElementById(k) : null, R = u(w);
      return { target: I, input: R };
    }
    const E = v.parentElement;
    if (E) {
      const k = E.querySelector("[" + n + "]");
      if (k) {
        const I = k.getAttribute(n), R = I ? document.getElementById(I) : null, D = u(k);
        return { target: R, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(v) {
    const A = v.target.closest("[data-ln-search-clear], [data-ln-search-clear-for]");
    if (!A) return;
    const S = C(A);
    !S.target && !S.input || (v.preventDefault(), S.input && (S.input.value = "", S.input.focus()), S.target && S.target.setAttribute(t, ""));
  });
  function x(v, A) {
    const S = v[e];
    if (!S || S._destroyed) return;
    if (A === a) {
      S._onHashChange && window.removeEventListener("hashchange", S._onHashChange), S.nsKey = g(v), S.hashEnabled = !!S.nsKey, S.hashEnabled && window.addEventListener("hashchange", S._onHashChange);
      return;
    }
    if (A === o) {
      S._onPopState && window.removeEventListener("popstate", S._onPopState), S.queryParam = m(v), S.queryEnabled = !!S.queryParam, S.queryEnabled && window.addEventListener("popstate", S._onPopState);
      return;
    }
    const b = v.getAttribute(t) || "";
    b !== S.term && (S.term = b, _(v, b), S._apply());
  }
  U(t, e, y, "ln-search", {
    attributes: h,
    onSubtreeChange: function(v, A) {
      const S = A.target;
      S && S._lnSearchText !== void 0 && delete S._lnSearchText, S && S.parentElement && S.parentElement._lnSearchText !== void 0 && delete S.parentElement._lnSearchText;
      const b = v[e];
      if (b && !b._destroyed && !b._delegated && Xt(b.term) && (A.addedNodes.length > 0 || A.removedNodes.length > 0)) {
        for (let w = 0; w < A.addedNodes.length; w++) {
          const E = A.addedNodes[w];
          E._lnSearchText !== void 0 && delete E._lnSearchText;
        }
        b._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(v) {
        return !!g(v) || !!m(v);
      }
    }
  }), U(n, l, T, "ln-search-control");
})();
function Tt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Eo(t) {
  const e = Tt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function So(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function To(t, e, n, l) {
  const f = Tt(t);
  if (f === "none") return () => 0;
  const d = f === "desc" ? -1 : 1, s = typeof l == "function" ? l : (c) => c;
  return function(c, a) {
    const o = s(c), h = s(a);
    return Ae(o, h, e, n) * d;
  };
}
function De(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ln-sort-exclude") || t.hasAttribute("data-ln-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Co(t, e) {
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
  const t = "data-ln-sort", e = "lnSort", n = "data-ln-sort-field", l = "data-ln-sort-state", f = "data-ln-sort-dir", d = "data-ln-hash", s = "data-ln-query";
  if (window[e] !== void 0) return;
  function c(u, r) {
    return u.getAttribute(r) || null;
  }
  const a = {
    "data-ln-sort": { prop: "targetId", type: "string", read: $, fallback: null, description: "Target table or list element ID to sort" },
    "data-ln-sort-field": { prop: "field", type: "string", read: c, effect: m, description: "Field name or column key to sort by" },
    "data-ln-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ln-sort-items": { prop: "itemsSelector", type: "string", read: c, description: "CSS selector matching sortable child items" },
    "data-ln-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: m, description: "Active sort state applied to column or control" },
    "data-ln-hash": { type: "string", effect: m, description: "URL hash routing key for sort state persistence" },
    "data-ln-query": { type: "string", effect: m, description: "URL query parameter name for sort state persistence" }
  }, o = X(a), h = /* @__PURE__ */ new WeakMap();
  function p(u, r, i) {
    if (r) {
      const _ = u.querySelector('[data-ln-field="' + r + '"]');
      return _ ? At(_) : "";
    }
    return i != null && u.cells && u.cells[i] ? At(u.cells[i]) : At(u);
  }
  function g(u) {
    this.dom = u, Q(this, u, o);
    const r = u.closest("th");
    this.column = !this.field && r ? r.cellIndex : null, this._state = Tt(u.getAttribute(l)), u.hasAttribute(l) || u.setAttribute(l, this._state), this._destroyed = !1, this.nsKey = Et(u, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = xt(u, "sort"), this.queryEnabled = !!this.queryParam;
    const i = this;
    this._onClick = function(y) {
      const T = y.target.closest("[" + f + "]");
      if (!T) return;
      const C = Tt(T.getAttribute(f));
      i._apply(C);
    }, u.addEventListener("click", this._onClick), this._onSortChange = function(y) {
      if (i._destroyed || !y.detail) return;
      const T = i._resolveTarget();
      if (!(T && (y.target === T || T.contains(y.target)) || y.detail.targetId && y.detail.targetId === i.targetId)) return;
      if (So(
        { field: i.field, column: i.column },
        { field: y.detail.field, column: y.detail.column }
      )) {
        const v = Tt(y.detail.direction);
        v && u.getAttribute(l) !== v && (i._state = v, u.setAttribute(l, v), i._updateAriaSort(v));
        return;
      }
      u.getAttribute(l) !== "none" && (i._state = "none", u.setAttribute(l, "none"), i._updateAriaSort("none"));
    }, document.addEventListener("ln-sort:change", this._onSortChange), this._onHashChange = function() {
      if (i._destroyed || !i.hashEnabled) return;
      const y = ut(i.nsKey), T = Ue(y);
      if (T)
        i.field !== null && T.fieldOrColumn === i.field || i.column !== null && String(i.column) === T.fieldOrColumn ? i._state !== T.direction && i._apply(T.direction, !0) : i._state !== "none" && (i._state = "none", u.setAttribute(l, "none"), i._updateAriaSort("none"));
      else if (i._state !== "none") {
        i._state = "none", u.setAttribute(l, "none"), i._updateAriaSort("none");
        const C = i._resolveTarget();
        C && (j(C, "ln-sort:change", {
          field: i.field,
          column: i.column,
          direction: "none",
          targetId: i.targetId
        }).defaultPrevented || i._defaultSort(C, "none"));
      }
    }, this._onPopState = function() {
      if (i._destroyed || !i.queryEnabled) return;
      const y = Dt(i.queryParam), T = Ke(), C = je(y, T);
      if (C)
        i.field !== null && C.fieldOrColumn === i.field || i.column !== null && String(i.column) === C.fieldOrColumn ? i._state !== C.direction && i._apply(C.direction, !0) : i._state !== "none" && (i._state = "none", u.setAttribute(l, "none"), i._updateAriaSort("none"));
      else if (i._state !== "none") {
        i._state = "none", u.setAttribute(l, "none"), i._updateAriaSort("none");
        const x = i._resolveTarget();
        x && (j(x, "ln-sort:change", {
          field: i.field,
          column: i.column,
          direction: "none",
          targetId: i.targetId
        }).defaultPrevented || i._defaultSort(x, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let _ = !1;
    if (this.hashEnabled) {
      const y = ut(this.nsKey), T = Ue(y);
      T && ((i.field !== null && T.fieldOrColumn === i.field || i.column !== null && String(i.column) === T.fieldOrColumn) && ht(function() {
        i._destroyed || i._apply(T.direction, !0);
      }), _ = !0);
    } else if (this.queryEnabled) {
      const y = Dt(this.queryParam), T = Ke(), C = je(y, T);
      C && ((i.field !== null && C.fieldOrColumn === i.field || i.column !== null && String(i.column) === C.fieldOrColumn) && ht(function() {
        i._destroyed || i._apply(C.direction, !0);
      }), _ = !0);
    }
    if (!_) {
      const y = Tt(u.getAttribute(l));
      y && y !== "none" && ht(function() {
        i._destroyed || i._apply(y, !0);
      });
    }
    return this;
  }
  g.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, g.prototype._updateAriaSort = function(u) {
    const r = this.dom.closest("th");
    r && r.setAttribute("aria-sort", Eo(u));
  }, g.prototype._apply = function(u, r) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const C = this.dom.closest("th");
      C && C.cellIndex !== void 0 && (this.column = C.cellIndex);
    }
    const i = Tt(u);
    this._state = i, this.dom.getAttribute(l) !== i && this.dom.setAttribute(l, i), this._updateAriaSort(i);
    const _ = this._resolveTarget();
    if (!_) return;
    const y = {
      field: this.field,
      column: this.column,
      direction: i,
      targetId: this.targetId
    };
    if (!r) {
      if (this.hashEnabled) {
        const C = wi(this.field !== null ? this.field : this.column, i);
        _t(this.nsKey, C);
      } else if (this.queryEnabled) {
        const C = Ei(this.field !== null ? this.field : this.column, i);
        Ee(this.queryParam, C);
      }
    }
    j(_, "ln-sort:change", y).defaultPrevented || this._defaultSort(_, i);
  }, g.prototype._defaultSort = function(u, r) {
    const i = Co(u, this.itemsSelector);
    if (!i.length) return;
    const _ = i[0].parentNode, y = i.filter(function(C) {
      return !De(C);
    });
    if (!y.length) return;
    h.has(u) || h.set(u, y.slice());
    let T;
    if (r === "none") {
      const C = h.get(u) || y;
      h.delete(u), T = C.filter(function(x) {
        return x.parentNode === _ && !De(x);
      });
    } else {
      const C = this.field, x = this.column, v = y.map(function(w) {
        return { el: w, val: p(w, C, x) };
      }), A = we(v.map(function(w) {
        return w.val;
      })), S = typeof Intl < "u" ? new Intl.Collator(tt(this.dom), { sensitivity: "base", numeric: !0 }) : null, b = To(r, A, S, function(w) {
        return w.val;
      });
      v.sort(b), T = v.map(function(w) {
        return w.el;
      });
    }
    bi(function() {
      const C = document.createDocumentFragment();
      let x = 0;
      for (let v = 0; v < i.length; v++) {
        const A = i[v];
        De(A) ? C.appendChild(A) : x < T.length && C.appendChild(T[x++]);
      }
      _.appendChild(C);
    });
  }, g.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ln-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function m(u, r) {
    const i = u[e];
    if (!(!i || i._destroyed))
      if (r === n) {
        const _ = u.closest("th");
        i.column = !i.field && _ ? _.cellIndex : null;
      } else if (r === l) {
        const _ = Tt(u.getAttribute(l));
        _ !== i._state && i._apply(_);
      } else r === d ? (i.hashEnabled && i._onHashChange && window.removeEventListener("hashchange", i._onHashChange), i.nsKey = Et(u, "sort"), i.hashEnabled = !!i.nsKey, i.hashEnabled && window.addEventListener("hashchange", i._onHashChange)) : r === s && (i.queryEnabled && i._onPopState && window.removeEventListener("popstate", i._onPopState), i.queryParam = xt(u, "sort"), i.queryEnabled = !!i.queryParam, i.queryEnabled && window.addEventListener("popstate", i._onPopState));
  }
  U(t, e, g, "ln-sort", {
    attributes: a,
    persist: {
      attr: l,
      hashActive: function(u) {
        return !!Et(u, "sort") || !!xt(u, "sort");
      }
    }
  });
})();
function Bn(t, e, n, l, f = 15) {
  if (l <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const d = Math.max(0, t || 0), s = Math.max(0, e || 0), c = Math.floor(d / n), a = Math.ceil(s / n), o = Math.max(0, c - f), h = Math.min(l, c + a + f), p = o * n, g = Math.max(0, (l - h) * n);
  return { start: o, end: h, topPadding: p, bottomPadding: g };
}
function ko(t, e) {
  const n = Array.isArray(t) ? t.length : 0, l = e instanceof Set ? e : new Set(e || []);
  let f = 0;
  if (Array.isArray(t))
    for (let c = 0; c < t.length; c++)
      l.has(t[c]) && f++;
  else
    f = l.size;
  const d = n > 0 && f === n, s = f > 0 && f < n;
  return { totalCount: n, selectedCount: f, isAllSelected: d, isIndeterminate: s };
}
function Hn(t, e, n) {
  const l = new Set(t);
  return e == null || ((n !== void 0 ? n : !l.has(e)) ? l.add(e) : l.delete(e)), l;
}
function Un(t, e, n) {
  const l = new Set(t);
  if (!Array.isArray(e)) return l;
  if (n)
    for (let f = 0; f < e.length; f++)
      e[f] != null && l.add(e[f]);
  else
    for (let f = 0; f < e.length; f++)
      l.delete(e[f]);
  return l;
}
(function() {
  const t = "data-ln-table", e = "lnTable";
  if (window[e] !== void 0) return;
  function a(b) {
    const w = b[e];
    if (!w || !w.isDataDriven) return;
    const E = b.hasAttribute("data-ln-table-window");
    E && !w._windowed ? (w._enterWindowedMode(), w._kickWindowInitial()) : !E && w._windowed ? w._exitWindowedMode() : E && w._cache.configure({ windowSize: w._windowSize });
  }
  function o(b) {
    const w = b[e];
    !w || !w._windowed || w._cache.configure({ pageSize: w._windowPage });
  }
  function h(b) {
    const w = b[e];
    !w || !w._windowed || w._cache.configure({ threshold: w._windowThreshold });
  }
  function p(b) {
    const w = b[e];
    !w || !w._windowed || !(w._declaredTotal >= 0) || w._cache.setGrandTotal(w._declaredTotal);
  }
  const g = {
    "data-ln-table": { prop: "name", type: "string", read: $, fallback: "", description: "Table instance name or identifier" },
    "data-ln-table-source": { prop: "source", type: "string", read: $, fallback: "", description: "Source store or coordinator addressing" },
    "data-ln-table-selectable": { prop: "_selectable", type: "boolean", read: Ct, description: "Enables row selection check controls" },
    "data-ln-table-row": { type: "marker", description: "Table row template element" },
    "data-ln-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ln-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ln-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ln-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ln-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ln-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ln-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ln-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ln-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: o, description: "Rows requested per page in windowed mode" },
    "data-ln-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: h, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ln-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: p, description: "Declared unfiltered grand total for a windowed table" }
  }, m = X(g), u = typeof Intl < "u" ? new Intl.Collator(document.documentElement.lang || void 0, { sensitivity: "base" }) : null;
  function r(b, w) {
    if (!b) return;
    if (w == null || isNaN(w)) {
      b.removeAttribute("data-ln-value"), "value" in b && b.tagName === "DATA" && (b.value = ""), b.lnNumber ? b.lnNumber.value = NaN : b.textContent = "";
      return;
    }
    const E = String(w);
    b.setAttribute("data-ln-value", E), "value" in b && b.tagName === "DATA" && (b.value = E), b.lnNumber ? b.lnNumber.value = w : b.textContent = E;
  }
  function i(b, w, E) {
    if (E === null) {
      if (!b.hasAttribute(w)) return;
      b.removeAttribute(w);
    } else {
      if (b.getAttribute(w) === E) return;
      b.setAttribute(w, E);
    }
    w === "value" && "value" in b && (b.value = E === null ? "" : E);
  }
  function _(b, w) {
    b.textContent !== w && (b.textContent = w);
  }
  function y(b) {
    return b.id == null ? null : String(b.id);
  }
  function T(b) {
    const w = [];
    for (let E = b.firstElementChild; E; E = E.nextElementSibling)
      E._lnBindings && E._lnRecord && w.push(E);
    return w;
  }
  function C(b) {
    const w = /* @__PURE__ */ new Map();
    for (let E = 0; E < b.length; E++) {
      const k = b[E], I = k._lnBindings.tokens;
      if (k.style.display === "none" || !I.texts.length && !I.attrs.length) continue;
      const R = y(k._lnRecord), D = w.get(R);
      D ? D.push(k) : w.set(R, [k]);
    }
    return w;
  }
  function x(b, w) {
    const E = b.get(w);
    return E && E.length ? E.shift() : void 0;
  }
  function v(b) {
    const w = document.createElement("tr");
    w.className = "ln-table__spacer", w.setAttribute("aria-hidden", "true"), w.style.overflowAnchor = "none";
    const E = document.createElement("td");
    return E.setAttribute("colspan", b), E.style.padding = "0", E.style.border = "none", E.style.overflowAnchor = "none", w.appendChild(E), w;
  }
  function A(b, w) {
    let E = w ? w.parentElement : b;
    for (; E && E !== document.body && E !== document.documentElement; ) {
      const I = getComputedStyle(E).overflowY;
      if (I === "auto" || I === "scroll") return E;
      E = E.parentElement;
    }
    return null;
  }
  function S(b) {
    this.dom = b, Q(this, b, m), this.table = b.querySelector("table"), this.tbody = b.querySelector("[data-ln-table-body]") || b.querySelector("tbody"), this.thead = b.querySelector("thead");
    const w = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = w ? Array.from(w.querySelectorAll("th")) : [], this._totalSpan = b.querySelector("[data-ln-table-total]"), this._filteredSpan = b.querySelector("[data-ln-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== b ? this._filteredSpan.parentElement : null), this._selectedSpan = b.querySelector("[data-ln-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== b ? this._selectedSpan.parentElement : null), this._loadingIndicator = b.querySelector("[data-ln-table-loading]"), this._loadingIndicator && this._loadingIndicator.classList.add("hidden"), this.isDataDriven = b.hasAttribute("data-ln-table-source"), this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._rafId = null, this._scrollHandler = null, this._resizeHandler = null, this._vResized = !1, this._vTop = 0, this._scrollContainer = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const E = this;
    return this._onSetSearch = function(k) {
      const I = (k.detail && k.detail.query != null ? k.detail.query : k.detail && k.detail.term != null ? k.detail.term : "").trim();
      if (E.isDataDriven)
        E.currentSearch = I, q(b, "ln-table:search", {
          table: E.name,
          query: E.currentSearch
        }), E._requestData();
      else {
        const R = I.toLowerCase();
        if (R === E._searchTerm) return;
        E._searchTerm = R, E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(b, "ln-table:filter", {
          term: E._searchTerm,
          matched: E._filteredData.length,
          total: E._data.length
        });
      }
    }, b.addEventListener("ln-table:set-search", this._onSetSearch), this._onSearchChange = function(k) {
      k.preventDefault(), E._onSetSearch(k);
    }, b.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      E.isDataDriven ? (E.currentFilters = {}, E.currentSearch = "", q(b, "ln-table:clear-filters", { table: E.name }), E._requestData()) : (E._searchTerm = "", E._columnFilters = {}, E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(b, "ln-table:filter", {
        term: "",
        matched: E._filteredData.length,
        total: E._data.length
      }));
    }, b.addEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, b.hasAttribute("data-ln-table-window") && this._enterWindowedMode(), this._onSetData = function(k) {
      const I = k.detail || {}, R = I.data || [], D = I.total != null ? I.total : R.length;
      if (!(E._hasInitialSeed && !E.isLoaded && R.length === 0 && D === 0)) {
        if (E._windowed) {
          E._cache.ingest(I) && (b.classList.remove("ln-table--loading"), b.setAttribute("aria-busy", "false"), E._loadingIndicator && E._loadingIndicator.classList.add("hidden"));
          return;
        }
        E._data = R, E._lastTotal = D, E._lastFiltered = I.filtered != null ? I.filtered : E._data.length, E.totalCount = E._lastTotal, E.visibleCount = E._lastFiltered, E.isLoaded = !0, E._initialLoaded = !0, E._hasInitialSeed = !1, b.classList.remove("ln-table--loading"), b.setAttribute("aria-busy", "false"), E._loadingIndicator && E._loadingIndicator.classList.add("hidden"), E._vStart = -1, E._vEnd = -1, E._applyFilterAndSort(), E._render(), E._updateFooter(), q(b, "ln-table:rendered", {
          table: E.name,
          total: E.totalCount,
          visible: E.visibleCount
        });
      }
    }, b.addEventListener("ln-table:set-data", this._onSetData), this._onSetLoading = function(k) {
      const I = !!(k.detail && k.detail.loading);
      I && E._windowed && E._initialLoaded || (b.classList.toggle("ln-table--loading", I), b.setAttribute("aria-busy", I ? "true" : "false"), I && !E._initialLoaded && (E.isLoaded = !1, E._showLoadingState()), E._loadingIndicator && E._loadingIndicator.classList.toggle("hidden", !(I && E._initialLoaded)));
    }, b.addEventListener("ln-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      E._windowed && E._cache.revalidate();
    }, b.addEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(k) {
      E._windowed && E._cache.release(k.detail && k.detail.offset);
    }, b.addEventListener("ln-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      E._windowed && E._requestData();
    }, b.addEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(k) {
      !k.detail || k.detail.field == null || (k.preventDefault(), E.currentSort = k.detail.direction === "none" ? null : { field: k.detail.field, direction: k.detail.direction }, E._requestData());
    }, b.addEventListener("ln-sort:change", this._onSort), this._onRowClick = function(k) {
      if (k.target.closest("[data-ln-table-row-select]") || k.target.closest("[data-ln-table-row-action]") || k.target.closest("a") || k.target.closest("button") || k.ctrlKey || k.metaKey || k.button === 1) return;
      const I = k.target.closest("[data-ln-table-row]");
      if (!I) return;
      const R = I.getAttribute("data-ln-table-row-id"), D = I._lnRecord || {};
      q(b, "ln-table:row-click", {
        table: E.name,
        id: R,
        record: D
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(k) {
      const I = k.target.closest("[data-ln-table-row-action]");
      if (!I) return;
      const R = I.closest("[data-ln-table-row]");
      if (!R) return;
      const D = I.getAttribute("data-ln-table-row-action"), M = R.getAttribute("data-ln-table-row-id"), F = R._lnRecord || {};
      q(b, "ln-table:row-action", {
        table: E.name,
        id: M,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), b.setAttribute("aria-busy", "true")), setTimeout(function() {
      if (!(!E.dom[e] || !document.contains(E.dom))) {
        if (E._windowed) {
          E._kickWindowInitial();
          return;
        }
        q(b, "ln-table:request-data", {
          table: E.name,
          sort: E.currentSort,
          filters: E.currentFilters,
          search: E.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      E.tbody.rows.length > 0 && (E._emptyTbodyObserver.disconnect(), E._emptyTbodyObserver = null, E._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(k) {
      if (!k.detail || k.detail.column == null && k.detail.field == null) return;
      k.preventDefault();
      const I = k.detail.direction === "none" ? null : k.detail.direction;
      let R = k.detail.column;
      if (R == null && k.detail.field != null) {
        for (let D = 0; D < E.ths.length; D++)
          if (E.ths[D].getAttribute("data-ln-table-col") === k.detail.field) {
            R = D;
            break;
          }
      }
      E._sortCol = I === null || R == null ? -1 : R, E._sortDir = I, E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), q(b, "ln-table:sorted", {
        column: R,
        direction: k.detail.direction,
        matched: E._filteredData.length,
        total: E._data.length
      });
    }, b.addEventListener("ln-sort:change", this._onSort), this._onFilterChange = function(k) {
      if (k.preventDefault(), !k.detail) return;
      const I = k.detail.key, R = k.detail.values || [];
      if (I) {
        if (R.length === 0)
          delete E._columnFilters[I];
        else {
          const D = [];
          for (let M = 0; M < R.length; M++)
            D.push(R[M].toLowerCase());
          E._columnFilters[I] = D;
        }
        E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(b, "ln-table:filter", {
          term: E._searchTerm,
          matched: E._filteredData.length,
          total: E._data.length
        });
      }
    }, b.addEventListener("ln-filter:change", this._onFilterChange)), this;
  }
  S.prototype._parseRows = function() {
    const b = this.tbody.rows, w = this.ths;
    this._data = [], b.length > 0 && (this._rowHeight = b[0].offsetHeight || 40), this._lockColumnWidths();
    for (let E = 0; E < b.length; E++) {
      const k = b[E], I = [], R = [], D = [];
      for (let B = 0; B < k.cells.length; B++) {
        const z = k.cells[B], K = z.textContent.trim();
        I[B] = At(z), R[B] = K.toLowerCase(), z.querySelector("[data-ln-table-row-action]") || D.push(K.toLowerCase());
      }
      let M = null;
      if (this.isDataDriven) {
        M = {};
        const B = k.getAttribute("data-ln-table-row-id");
        B != null && (M.id = B);
        for (let z = 0; z < w.length; z++) {
          const K = w[z].getAttribute("data-ln-table-col");
          if (K) {
            const W = z;
            if (W < k.cells.length) {
              const et = k.cells[W];
              M[K] = At(et);
            }
          }
        }
      }
      const F = {};
      for (let B = 0; B < k.attributes.length; B++) {
        const z = k.attributes[B];
        if (z.name.startsWith("data-") && !z.name.startsWith("data-ln-")) {
          const K = z.name.slice(5);
          K && (F[K] = z.value.toLowerCase());
        }
      }
      this._data.push({
        values: I,
        rawTexts: R,
        attrs: F,
        html: k.outerHTML,
        searchText: D.join(" "),
        id: this.isDataDriven && M ? M.id : void 0,
        ...M
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ln-table:ready", {
      total: this._data.length
    });
  }, S.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const b = this._data || [], w = this._searchTerm, E = w ? w.split(/\s+/).filter(Boolean) : [], k = this._columnFilters || {}, I = Object.keys(k), R = I.length > 0, D = {};
    if (R)
      for (let M = 0; M < I.length; M++) {
        const F = I[M];
        let B = -1;
        for (let z = 0; z < this.ths.length; z++) {
          const K = this.ths[z];
          if ((K.getAttribute("data-ln-table-filter-col") || K.getAttribute("data-ln-filter-col") || K.getAttribute("data-ln-filter-key") || K.getAttribute("data-ln-table-col")) === F) {
            B = z;
            break;
          }
        }
        D[F] = B;
      }
    if (E.length === 0 && !R ? this._filteredData = b.slice() : this._filteredData = b.filter(function(M) {
      if (E.length > 0) {
        for (let F = 0; F < E.length; F++)
          if (!M.searchText || M.searchText.indexOf(E[F]) === -1) return !1;
      }
      if (R)
        for (let F = 0; F < I.length; F++) {
          const B = I[F], z = k[B];
          if (!z || z.length === 0) continue;
          const K = D[B];
          let W = !1;
          if (K !== -1) {
            const et = M.rawTexts && M.rawTexts[K] != null ? M.rawTexts[K] : "", nt = M.values && M.values[K] != null ? String(M.values[K]).toLowerCase() : "";
            (z.indexOf(et) !== -1 || z.indexOf(nt) !== -1) && (W = !0);
          }
          if (!W && M.attrs && M.attrs[B] !== void 0 && z.indexOf(M.attrs[B]) !== -1 && (W = !0), !W) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const M = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, B = this._filteredData.map(function(K) {
        return K.values ? K.values[M] : void 0;
      }), z = we(B);
      this._filteredData.sort(function(K, W) {
        const et = K.values ? K.values[M] : void 0, nt = W.values ? W.values[M] : void 0;
        return Ae(et, nt, z, u) * F;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, S.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const b = this.table.querySelector(":scope > colgroup");
    if (b) {
      this._colgroup = b;
      return;
    }
    if (getComputedStyle(this.table).tableLayout === "fixed" || this.ths.length && !this.ths[0].offsetWidth) return;
    const w = this.dom ? this.dom.clientWidth : 0, E = this.ths.map(function(D) {
      return D.offsetWidth;
    }), k = E.reduce(function(D, M) {
      return D + M;
    }, 0), I = w > 0 && k > 0 && k <= w + 1, R = document.createElement("colgroup");
    this.ths.forEach(function(D, M) {
      const F = document.createElement("col");
      F.style.width = I ? (E[M] / k * 100).toFixed(3) + "%" : E[M] + "px", R.appendChild(F);
    }), this.table.insertBefore(R, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = R, this._colgroupOwned = !0;
  }, S.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const b = this._lastTotal, w = this.visibleCount;
        if (b === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || w === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const b = this._filteredData.length;
        b === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : b > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, S.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const b = this._filteredData;
    if (this.isDataDriven || b.length > 0 && !b[0].html)
      Zt(this.tbody, this._rowsFor(b)), this._selectable && this._updateSelectAll();
    else {
      const w = [];
      for (let E = 0; E < b.length; E++) w.push(b[E].html);
      this.tbody.innerHTML = w.join(""), this._selectable && this._restoreSelection();
    }
  }, S.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const b = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let E = null;
        this.isDataDriven && this._data.length > 0 && (E = this._buildRow(this._data[0])), E && this.tbody && (this.tbody.appendChild(E), this._rowHeight = E.offsetHeight || 40, E.remove());
      }
    this._scrollContainer = A(this.dom, this.table);
    const w = this._scrollContainer || window;
    this.dom && (this.dom.style.overflowAnchor = "none"), this.table && (this.table.style.overflowAnchor = "none"), this.tbody && (this.tbody.style.overflowAnchor = "none"), this._scrollContainer && (this._scrollContainer.style.overflowAnchor = "none"), this._scrollHandler = function() {
      b._rafId || (b._rafId = requestAnimationFrame(function() {
        b._rafId = null, b._windowed ? b._renderWindowed() : b._renderVirtual();
      }));
    }, this._resizeHandler = function() {
      const E = A(b.dom, b.table);
      E !== b._scrollContainer && ((b._scrollContainer || window).removeEventListener("scroll", b._scrollHandler), b._scrollContainer && (b._scrollContainer.style.overflowAnchor = ""), b._scrollContainer = E, b._scrollContainer && (b._scrollContainer.style.overflowAnchor = "none"), (b._scrollContainer || window).addEventListener("scroll", b._scrollHandler, { passive: !0 })), b._lockColumnWidths(), b._vResized = !0, b._scrollHandler();
    }, w.addEventListener("scroll", this._scrollHandler, { passive: !0 }), window.addEventListener("resize", this._resizeHandler, { passive: !0 });
  }, S.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scrollHandler && ((this._scrollContainer || window).removeEventListener("scroll", this._scrollHandler), window.removeEventListener("resize", this._resizeHandler), this._scrollHandler = null, this._resizeHandler = null), this.dom && (this.dom.style.overflowAnchor = ""), this.table && (this.table.style.overflowAnchor = ""), this.tbody && (this.tbody.style.overflowAnchor = ""), this._scrollContainer && (this._scrollContainer.style.overflowAnchor = ""), this._scrollContainer = null, this._rafId && (cancelAnimationFrame(this._rafId), this._rafId = null), this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null);
  }, S.prototype._compileRowBindings = function(b) {
    const w = [], E = Array.from(b.querySelectorAll("[data-ln-table-cell-attr]"));
    b.hasAttribute("data-ln-table-cell-attr") && E.push(b);
    for (let k = 0; k < E.length; k++) {
      const I = E[k].getAttribute("data-ln-table-cell-attr").split(",");
      for (let R = 0; R < I.length; R++) {
        const D = I[R].trim().split(":");
        if (D.length !== 2) continue;
        const M = D[1].trim(), F = E[k].getAttribute(M);
        w.push({ el: E[k], field: D[0].trim(), attr: M, base: F, last: F });
      }
    }
    return b._lnBindings = { tokens: oi(b), cellAttrs: w }, b._lnBindings;
  }, S.prototype._createTemplateRow = function() {
    let b = ot(this.dom, this.name + "-row", "ln-table");
    if (!b) {
      const E = this.dom.querySelector("template[data-ln-table-row]");
      E && (b = document.importNode(E.content, !0));
    }
    let w = b ? b.querySelector("[data-ln-table-row]") || b.firstElementChild : null;
    return w ? (this._compileRowBindings(w), w) : ((window.lnDebug || typeof document < "u" && document.body && document.body.hasAttribute("data-ln-debug")) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`), null);
  }, S.prototype._updateRow = function(b, w) {
    if (!w) return;
    b._lnBindings || this._compileRowBindings(b), this._bindRow(b, w);
    const E = b._lnBindings.tokens;
    if (E.texts.length === 0 && E.attrs.length === 0 && this.ths.length > 0)
      for (let k = 0; k < this.ths.length; k++) {
        const I = this.ths[k].getAttribute("data-ln-table-col");
        I && k < b.cells.length && w[I] != null && _(b.cells[k], String(w[I]));
      }
  }, S.prototype._bindRow = function(b, w) {
    b._lnRecord = w;
    const E = b._lnBindings;
    if (E) {
      Ne(E.tokens, w);
      for (let k = 0; k < E.cellAttrs.length; k++) {
        const I = E.cellAttrs[k], R = w[I.field], D = R == null ? I.base : String(R);
        D !== I.last && (I.last = D, i(I.el, I.attr, D));
      }
    }
    if (w.id != null && i(b, "data-ln-table-row-id", String(w.id)), this._selectable) {
      const k = w.id != null ? String(w.id) : null, I = k != null && this.selectedIds.has(k);
      b.classList.toggle("ln-row-selected", I);
      const R = b.querySelector("[data-ln-table-row-select]");
      R && R.checked !== I && (R.checked = I);
    }
  }, S.prototype._ensureSpacers = function(b) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(b) && (this._topTd.setAttribute("colspan", b), this._bottomTd.setAttribute("colspan", b));
      return;
    }
    this._topSpacer = v(b), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = v(b), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, S.prototype._setSpacers = function(b, w) {
    this._topTd.style.height = b > 0 ? b + "px" : "0px", this._topSpacer.style.display = b > 0 ? "" : "none", this._bottomTd.style.height = w > 0 ? w + "px" : "0px", this._bottomSpacer.style.display = w > 0 ? "" : "none";
  }, S.prototype._growPool = function(b) {
    for (; this._rowPool.length < b; ) {
      const w = this._createTemplateRow();
      if (!w) break;
      this._rowPool.push(w), this.tbody.insertBefore(w, this._bottomSpacer);
    }
  }, S.prototype._assignPool = function(b, w, E) {
    const k = Math.min(E, b.length - w), I = T(this.tbody), R = C(I), D = [], M = [], F = /* @__PURE__ */ new Set();
    for (let W = 0; W < k; W++) {
      const et = y(b[w + W]);
      D.push(et);
      const nt = x(R, et);
      nt && F.add(nt), M.push(nt);
    }
    Fe("ln-table", this.name, D, this.tbody);
    const B = I.filter(function(W) {
      return !F.has(W);
    });
    let z = 0;
    const K = [];
    for (let W = 0; W < k; W++) {
      const et = M[W] || B[z++] || this._createTemplateRow();
      if (!et) break;
      K.push(et);
    }
    this._rowPool = K, Zt(this.tbody, [this._topSpacer].concat(K, [this._bottomSpacer]));
  }, S.prototype._shiftRowPool = function(b) {
    const w = this._rowPool, E = Math.abs(b);
    if (!(E === 0 || E >= w.length))
      if (b > 0) {
        const k = w.splice(0, E);
        for (let I = 0; I < E; I++) this.tbody.insertBefore(k[I], this._bottomSpacer);
        w.push(...k);
      } else {
        const k = w.splice(w.length - E, E), I = w[0];
        for (let R = 0; R < E; R++) this.tbody.insertBefore(k[R], I);
        w.unshift(...k);
      }
  }, S.prototype._scrollMetrics = function() {
    const b = this.thead ? this.thead.offsetHeight : 0, w = this._scrollContainer, E = this.table.getBoundingClientRect();
    if (w) {
      const R = w.getBoundingClientRect(), D = E.top - R.top + w.scrollTop + b;
      return { scrollIntoData: w.scrollTop - D, viewportH: w.clientHeight };
    }
    const I = E.top + window.scrollY + b;
    return { scrollIntoData: window.scrollY - I, viewportH: window.innerHeight };
  }, S.prototype._renderVirtual = function() {
    const b = this._filteredData, w = b.length;
    if (!this._rowHeight || !w) return;
    const E = this._scrollContainer, k = this._scrollMetrics(), I = k.scrollIntoData, R = k.viewportH;
    let D = I;
    if (this._vResized) {
      this._vResized = !1;
      const Y = this._vEnd - this._vStart, J = this._rowPool && this._rowPool[Y - 1], it = J ? (J.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / Y : 0;
      it && it !== this._rowHeight && (this._rowHeight = it, this._vStart = -1, this._vTop > 0 && (D = this._vTop * it));
    }
    const M = this._rowHeight;
    this._vTop = D / M;
    const F = Bn(D, R, M, w, 15), B = F.start, z = F.end;
    if (B === this._vStart && z === this._vEnd) return;
    const K = this._vStart, W = K >= 0;
    this._vStart = B, this._vEnd = z;
    const et = this.ths.length || 1, nt = z - B;
    this._ensureSpacers(et), this._rowPool || (this._rowPool = []), W ? (this._growPool(nt), this._shiftRowPool(B - K)) : this._assignPool(b, B, nt), this._setSpacers(F.topPadding, F.bottomPadding);
    for (let Y = 0; Y < this._rowPool.length; Y++) {
      const J = this._rowPool[Y], it = B + Y;
      if (Y < nt && it < w) {
        J.style.display && (J.style.display = "");
        const pt = b[it];
        if (W && J._lnRecord === pt) continue;
        if (pt && pt.html) {
          const ae = document.createElement("tbody");
          ae.innerHTML = pt.html;
          const Wt = ae.firstElementChild;
          Wt && (J.innerHTML = Wt.innerHTML, J.className = Wt.className, J._lnRecord = pt, pt.id != null && J.setAttribute("data-ln-table-row-id", pt.id));
        } else
          this._updateRow(J, pt);
      } else J.style.display !== "none" && (J.style.display = "none");
    }
    this._selectable && this._updateSelectAll(), D !== I && (E ? E.scrollTop += D - I : window.scrollTo(window.scrollX, window.scrollY + D - I));
  }, S.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const b = this.ths.length || 1;
    let w = null, E = ot(this.dom, this.name + "-loading", "ln-table") || ot(this.dom, "table-loading", "ln-table");
    if (!E) {
      const k = this.dom.querySelector("template[data-ln-table-loading]");
      k && (E = document.importNode(k.content, !0));
    }
    if (E)
      if (E.tagName === "TR")
        w = E;
      else {
        const k = document.createElement("td");
        k.setAttribute("colspan", String(b)), k.appendChild(E);
        const I = document.createElement("tr");
        I.appendChild(k), w = I;
      }
    w ? (w.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(w)) : this.tbody.replaceChildren();
  }, S.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const b = this.ths.length || 1;
    let w = null, E = null;
    if (this.isDataDriven) {
      const k = this._lastTotal != null ? this._lastTotal : this._data.length, R = this.visibleCount === 0 && k > 0, D = R ? this.name + "-empty-filtered" : this.name + "-empty";
      if (E = ot(this.dom, D, "ln-table") || ot(this.dom, R ? "table-empty-filtered" : "table-empty", "ln-table"), !E) {
        const M = this.dom.querySelector("template[data-ln-table-empty]");
        if (M) {
          const F = R ? "search" : "initial", B = M.content.querySelector('[data-ln-table-empty-when="' + F + '"]') || M.content.firstElementChild;
          B && (E = document.importNode(B, !0));
        }
      }
    } else if (E = ot(this.dom, this.name + "-empty", "ln-table") || ot(this.dom, "table-empty", "ln-table"), !E) {
      const k = this.dom.querySelector("template[data-ln-table-empty]");
      k && (E = document.importNode(k.content, !0));
    }
    if (E)
      if (E.tagName === "TR")
        w = E;
      else {
        const k = document.createElement("td");
        k.setAttribute("colspan", String(b)), k.appendChild(E);
        const I = document.createElement("tr");
        I.appendChild(k), w = I;
      }
    w ? (w.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(w)) : this.tbody.replaceChildren(), q(this.dom, "ln-table:empty", {
      term: this.isDataDriven ? this.currentSearch || "" : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, S.prototype._buildRow = function(b) {
    let w = ot(this.dom, this.name + "-row", "ln-table");
    if (!w) {
      const k = this.dom.querySelector("template[data-ln-table-row]");
      k && (w = document.importNode(k.content, !0));
    }
    let E = w ? w.querySelector("[data-ln-table-row]") || w.firstElementChild : null;
    if (E)
      this._compileRowBindings(E);
    else if (b && b.html) {
      const k = document.createElement("tbody");
      k.innerHTML = b.html, E = k.firstElementChild;
    } else
      return (window.lnDebug || typeof document < "u" && document.body && document.body.hasAttribute("data-ln-debug")) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`), null;
    return this._bindRow(E, b), E;
  }, S.prototype._rowsFor = function(b, w) {
    const E = C(T(this.tbody)), k = [], I = [];
    for (let R = 0; R < b.length; R++) {
      const D = b[R];
      if (D === null) {
        I.push(this._buildPlaceholderRow(w));
        continue;
      }
      const M = y(D);
      k.push(M);
      let F = x(E, M);
      F ? this._bindRow(F, D) : F = this._buildRow(D), F && I.push(F);
    }
    return Fe("ln-table", this.name, k, this.tbody), I;
  }, S.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Yn(this, "ln-table:request-data", "table");
  }, S.prototype._enterWindowedMode = function() {
    const b = this, w = this.dom;
    this._onCacheChange = function() {
      !b._windowed || !b._cache || (b.totalCount = b._cache.grandTotal, b.visibleCount = b._cache.logicalTotal, b._lastTotal = b._cache.grandTotal, b.isLoaded = !0, b._initialLoaded = !0, b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), q(w, "ln-table:rendered", {
        table: b.name,
        total: b.totalCount,
        visible: b.visibleCount
      }));
    }, this._renderBatch = Rt(this._onCacheChange), this._cache = yi({
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(E, k, I) {
        q(w, "ln-table:request-data", {
          table: b.name,
          sort: E.sort,
          filters: E.filters,
          search: E.search,
          offset: k,
          limit: I,
          queryGen: b._cache.queryGen
        });
      },
      onChange: this._renderBatch
    }), this._windowed = !0, this._selectAllCheckbox && (this._selectAllCheckbox.hidden = !0);
  }, S.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const b = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: b, filtered: b });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, S.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && this._cache.destroy(), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && (this._selectAllCheckbox.hidden = !1);
  }, S.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, S.prototype._measureWindowedRow = function() {
    const b = this._cache.peek(), w = b ? this._buildRow(b) : null;
    if (!w || !this.tbody) return 0;
    this.tbody.appendChild(w);
    const E = w.offsetHeight || 40;
    return w.remove(), E;
  }, S.prototype._buildPlaceholderRow = function(b) {
    const w = document.createElement("tr");
    w.className = "ln-table__placeholder", w.setAttribute("aria-hidden", "true"), w.style.height = this._rowHeight + "px";
    const E = document.createElement("td");
    return E.setAttribute("colspan", b), w.appendChild(E), w;
  }, S.prototype._renderWindowed = function() {
    const b = this._cache;
    if (this.isLoaded && b.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const D = this._measureWindowedRow();
      D && D !== this._rowHeight && (this._rowHeight = D, this._vStart = -1);
    }
    const w = b.logicalTotal;
    if (!this._rowHeight || !w) return;
    const E = this._scrollMetrics(), k = Bn(E.scrollIntoData, E.viewportH, this._rowHeight, w, 15);
    if (k.start === this._vStart && k.end === this._vEnd) return;
    this._vStart = k.start, this._vEnd = k.end;
    const I = this.ths.length || 1, R = [];
    for (let D = k.start; D < k.end; D++) R.push(b.has(D) ? b.get(D) : null);
    this._ensureSpacers(I), this._setSpacers(k.topPadding, k.bottomPadding), Zt(this.tbody, [this._topSpacer].concat(this._rowsFor(R, I), [this._bottomSpacer])), this._lockColumnWidths(), b.ensure(k.start, k.end);
  }, S.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const b = this.tbody.querySelectorAll("[data-ln-table-row]"), w = [];
    for (let k = 0; k < b.length; k++) {
      const I = b[k].getAttribute("data-ln-table-row-id");
      I != null && w.push(I);
    }
    const E = ko(w, this.selectedIds);
    this._selectAllCheckbox.checked = E.isAllSelected, this._selectAllCheckbox.indeterminate = E.isIndeterminate;
  }, S.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const b = this.tbody.querySelectorAll("[data-ln-table-row]");
    for (let w = 0; w < b.length; w++) {
      const E = b[w].getAttribute("data-ln-table-row-id"), k = E != null && this.selectedIds.has(E);
      b[w].classList.toggle("ln-row-selected", k);
      const I = b[w].querySelector("[data-ln-table-row-select]");
      I && (I.checked = k);
    }
    this._updateSelectAll();
  }, Object.defineProperty(S.prototype, "selectedCount", {
    get: function() {
      return this.selectedIds.size;
    },
    set: function() {
    }
  }), S.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const b = this;
    if (this._onSelectionChange = function(w) {
      const E = w.target.closest("[data-ln-table-row-select]");
      if (!E) return;
      const k = E.closest("[data-ln-table-row]");
      if (!k) return;
      const I = k.getAttribute("data-ln-table-row-id");
      I != null && (b.selectedIds = Hn(b.selectedIds, I, E.checked), k.classList.toggle("ln-row-selected", E.checked), b.selectedCount = b.selectedIds.size, b._updateSelectAll(), b._updateFooter(), q(b.dom, "ln-table:select", {
        table: b.name,
        selectedIds: b.selectedIds,
        count: b.selectedCount
      }));
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector('[data-ln-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ln-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const w = document.createElement("input");
      w.type = "checkbox";
      const E = b.dom.querySelector('[data-ln-table-dict="select-all"]'), k = b.dom.getAttribute("data-ln-table-select-all-label") || (E ? E.textContent.trim() : null) || "Select all";
      w.setAttribute("aria-label", k), this._selectAllCheckbox.appendChild(w), this._selectAllCheckbox = w;
    }
    if (this._selectAllCheckbox && (this._onSelectAll = function() {
      const w = b._selectAllCheckbox.checked, E = b.tbody ? b.tbody.querySelectorAll("[data-ln-table-row]") : [], k = [];
      for (let I = 0; I < E.length; I++) {
        const R = E[I].getAttribute("data-ln-table-row-id"), D = E[I].querySelector("[data-ln-table-row-select]");
        R != null && (k.push(R), E[I].classList.toggle("ln-row-selected", w), D && (D.checked = w));
      }
      b.selectedIds = Un(b.selectedIds, k, w), b.selectedCount = b.selectedIds.size, q(b.dom, "ln-table:select-all", {
        table: b.name,
        selected: w
      }), q(b.dom, "ln-table:select", {
        table: b.name,
        selectedIds: b.selectedIds,
        count: b.selectedCount
      }), b._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll)), this.tbody) {
      const w = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let E = 0; E < w.length; E++) {
        const k = w[E].querySelector("[data-ln-table-row-select]"), I = w[E].getAttribute("data-ln-table-row-id");
        k && k.checked && I != null && (b.selectedIds = Hn(b.selectedIds, I, !0), w[E].classList.add("ln-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, S.prototype._disableSelection = function() {
    if (!this._selectableActive) return;
    this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll);
    const b = this.dom.querySelector("[data-ln-table-col-select]");
    if (b) {
      const w = b.querySelector('input[type="checkbox"]');
      w && w.remove();
    }
    if (this._selectAllCheckbox = null, this.selectedIds = Un(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
      const w = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let E = 0; E < w.length; E++) {
        w[E].classList.remove("ln-row-selected");
        const k = w[E].querySelector("[data-ln-table-row-select]");
        k && (k.checked = !1);
      }
    }
    this._updateFooter();
  }, S.prototype._updateFooter = function() {
    let b = 0, w = 0;
    this.isDataDriven ? (b = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount) : (b = this._data.length, w = this._filteredData.length);
    const E = w < b;
    if (this._totalSpan && r(this._totalSpan, b), this._filteredSpan && r(this._filteredSpan, E ? w : null), this._filteredWrap && this._filteredWrap.classList.toggle("hidden", !E), this._selectedSpan) {
      const k = this.selectedIds ? this.selectedIds.size : 0;
      r(this._selectedSpan, k > 0 ? k : null), this._selectedWrap && this._selectedWrap.classList.toggle("hidden", k === 0);
    }
  }, S.prototype.destroy = function() {
    this.dom[e] && (this._disableVirtualScroll(), this.dom.removeEventListener("ln-table:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this.isDataDriven ? (this.dom.removeEventListener("ln-table:set-data", this._onSetData), this.dom.removeEventListener("ln-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ln-sort:change", this._onSort), this.dom.removeEventListener("ln-filter:change", this._onFilterChange)), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null, this._data = [], this._filteredData = [], delete this.dom[e]);
  }, U(t, e, S, "ln-table", {
    attributes: g
  });
})();
(function() {
  const t = "data-ln-table-coordinator", e = "lnTableCoordinator";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(p) {
    if (p.key !== "/" || p.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const g = document.querySelector("[" + t + "] [data-ln-search-for]") || document.querySelector("[data-ln-search-for]");
    if (!g) return;
    const m = g.tagName === "INPUT" || g.tagName === "TEXTAREA" ? g : g.querySelector('input[type="search"], input[type="text"], input');
    m && (p.preventDefault(), m.focus());
  });
  function l(p) {
    return !(p.hasAttribute("data-ln-search-hide") || p.hasAttribute("data-ln-filter-hide") || p.hidden || p.classList && p.classList.contains("hidden") || p.style && p.style.display === "none");
  }
  function f(p) {
    if (p._emptyEl) return p._emptyEl;
    const g = p.dom.querySelector("template[data-ln-table-empty]");
    if (!g) return null;
    const m = g.content.firstElementChild;
    if (!m) return null;
    const u = document.importNode(m, !0);
    u.setAttribute("data-ln-table-empty", ""), u.classList.add("hidden"), u.hidden = !0;
    const r = p.dom.querySelector("table");
    return r ? ((r.closest(".table-container") || r).insertAdjacentElement("afterend", u), p._emptyEl = u, u) : null;
  }
  function d(p) {
    const g = p.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ln-table") || g.parentElement && g.parentElement.hasAttribute("data-ln-table") || !p.dom.querySelector("template[data-ln-table-empty]")) return;
    const u = f(p);
    if (!u) return;
    const r = g.querySelectorAll("tbody tr");
    let i = !1;
    for (let y = 0; y < r.length; y++) {
      const T = r[y];
      if (!T.hasAttribute("data-ln-table-empty") && l(T)) {
        i = !0;
        break;
      }
    }
    r.length > 0 && !i ? (u.classList.remove("hidden"), u.hidden = !1) : (u.classList.add("hidden"), u.hidden = !0);
  }
  function s(p) {
    const g = p.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ln-table") || g.parentElement && g.parentElement.hasAttribute("data-ln-table") || !p.dom.querySelector("template[data-ln-table-empty]")) return;
    const u = g.querySelector("tbody") || g, r = new MutationObserver(function() {
      d(p);
    });
    r.observe(u, {
      attributes: !0,
      attributeFilter: ["data-ln-search-hide", "data-ln-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), p._emptyObserver = r, d(p);
  }
  function c(p) {
    return this.dom = p, this._emptyEl = null, this._emptyObserver = null, h(this), s(this), this;
  }
  function a(p, g) {
    const m = g ? '[data-ln-search-for="' + g + '"]' : "[data-ln-search-for]", u = p.querySelector(m) || document.querySelector(m);
    return u ? u.tagName === "INPUT" || u.tagName === "TEXTAREA" ? u : u.querySelector("input, textarea") : null;
  }
  function o(p, g) {
    if (g) {
      const u = p.querySelectorAll('[data-ln-filter="' + g + '"]');
      if (u.length > 0) return u;
      const r = document.querySelectorAll('[data-ln-filter="' + g + '"]');
      if (r.length > 0) return r;
    }
    const m = p.querySelectorAll("[data-ln-filter]");
    return m.length > 0 ? m : document.querySelectorAll("[data-ln-filter]");
  }
  function h(p) {
    const g = p.dom;
    function m(u) {
      const r = u.target;
      if (r && r.hasAttribute && (r.hasAttribute("data-ln-table") || r.tagName === "TABLE")) return r;
      const i = u.detail && u.detail.targetId || r && r.id;
      if (!i) return null;
      const _ = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(i) : i.replace(/(["\\])/g, "\\$1");
      return g.querySelector('[data-ln-table-source="' + _ + '"]') || g.querySelector('[data-ln-table="' + _ + '"]') || (g.id === i ? g : null) || document.getElementById(i);
    }
    p._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ln-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ln-table never sets this class itself.
      filter: function(u) {
        if (!u.detail) return;
        const r = m(u);
        if (!r) return;
        const i = u.detail.key, _ = u.detail.values || [], y = r.querySelectorAll("th");
        for (let T = 0; T < y.length; T++)
          if ((y[T].getAttribute("data-ln-table-filter-col") || y[T].getAttribute("data-ln-filter-col") || y[T].getAttribute("data-ln-filter-key") || y[T].getAttribute("data-ln-field")) === i) {
            const x = y[T].querySelector("[data-ln-table-col-filter]");
            x && x.classList.toggle("ln-filter-active", _.length > 0);
            break;
          }
        d(p);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(u) {
        const r = u.target.closest("[data-ln-table-clear], [data-ln-table-clear-all]");
        if (!r) return;
        const i = r.closest("[data-ln-table], table") || g.querySelector("[data-ln-table], table");
        if (!i) return;
        const _ = i.lnTable && i.lnTable.name || i.id, y = i.querySelectorAll("th");
        for (let A = 0; A < y.length; A++) {
          const S = y[A].querySelector("[data-ln-table-col-filter]");
          S && S.classList.remove("ln-filter-active");
        }
        const T = i.getAttribute("data-ln-table-source") || i.id, C = T ? document.getElementById(T) || g.querySelector('[data-ln-data-coordinator="' + T + '"]') : null;
        if (C && C.hasAttribute("data-ln-search"))
          C.setAttribute("data-ln-search", "");
        else {
          const A = a(g, T);
          A && A.value !== "" && (A.value = "", A.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const x = C && C.hasAttribute("data-ln-data-coordinator") ? C : C && C.closest ? C.closest("[data-ln-data-coordinator]") : null;
        x && x.getAttribute("data-ln-data-coordinator-search") && x.setAttribute("data-ln-data-coordinator-search", "");
        const v = o(g, T);
        for (let A = 0; A < v.length; A++) {
          const S = v[A].querySelector("[data-ln-filter-reset]");
          if (!S) continue;
          const b = v[A].querySelectorAll("input:not([data-ln-filter-reset]):checked").length > 0;
          (!S.checked || b) && (S.checked = !0, S.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        i.lnTable && !i.hasAttribute("data-ln-table-source") && q(i, "ln-table:request-clear-filters", { table: _ }), d(p);
      }
    }, g.addEventListener("ln-filter:change", p._handlers.filter), g.addEventListener("click", p._handlers.clear);
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ln-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, U(t, e, c, "ln-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ln-list", e = "lnList", n = "data-ln-list-empty";
  if (window[e] !== void 0) return;
  function a(v) {
    const A = v[e];
    if (!A || !A.isDataDriven) return;
    const S = v.hasAttribute("data-ln-list-window");
    S && !A._windowed ? (A._enterWindowedMode(), A._kickWindowInitial()) : !S && A._windowed ? A._exitWindowedMode() : S && A._windowed && A._cache.configure({ windowSize: A._windowSize });
  }
  function o(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ pageSize: A._windowPage });
  }
  function h(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ threshold: A._windowThreshold });
  }
  function p(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || !(A._declaredTotal >= 0) || A._cache.setGrandTotal(A._declaredTotal);
  }
  const g = {
    "data-ln-list": { prop: "name", type: "string", read: $, fallback: "", description: "List instance name or identifier" },
    "data-ln-list-source": { prop: "source", type: "string", read: $, fallback: "", description: "Source store or coordinator addressing" },
    "data-ln-list-selectable": { prop: "_selectable", type: "boolean", read: Ct, description: "Enables item selection controls" },
    "data-ln-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Virtual scrolling window size in items" },
    "data-ln-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: o, description: "Virtual scrolling slice page size" },
    "data-ln-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: h, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ln-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: p, description: "Total item count override for virtual scrollbar calculation" },
    "data-ln-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ln-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, m = X(g);
  function u(v, A) {
    if (v == null || isNaN(v)) return "";
    try {
      return new Intl.NumberFormat(tt(A)).format(v);
    } catch {
      return String(v);
    }
  }
  function r(v) {
    let A = v;
    for (; A && A !== document.body && A !== document.documentElement; ) {
      const b = getComputedStyle(A).overflowY;
      if (b === "auto" || b === "scroll") return A;
      A = A.parentElement;
    }
    return null;
  }
  function i(v) {
    const A = v._scrollContainer || r(v.dom);
    return {
      container: A,
      top: A ? A.scrollTop : window.scrollY
    };
  }
  function _(v) {
    v.container ? v.container.scrollTop = v.top : window.scrollTo(window.scrollX, v.top);
  }
  function y(v) {
    if (!v) return 0;
    const A = getComputedStyle(v), S = parseFloat(A.marginTop) || 0, b = parseFloat(A.marginBottom) || 0;
    return v.offsetHeight + S + b;
  }
  function T(v) {
    return v.id == null ? null : String(v.id);
  }
  function C(v, A) {
    let S = null;
    for (const b in A)
      (!(b in v) || v[b] !== A[b]) && (S || (S = {}), S[b] = A[b]);
    for (const b in v)
      if (!(b in A) || A[b] === void 0 && v[b] !== void 0) return !1;
    return S;
  }
  function x(v) {
    this.dom = v, Q(this, v, m), this.tbody = v.querySelector("[data-ln-list-body]") || v, this.isDataDriven = v.hasAttribute("data-ln-list-source"), this._totalSpan = v.querySelector("[data-ln-list-total]"), this._filteredSpan = v.querySelector("[data-ln-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ln-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._rafId = null, this._scrollHandler = null, this._resizeHandler = null, this._scrollContainer = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const A = this;
    return this._onSetSearch = function(S) {
      const b = (S.detail && S.detail.query != null ? S.detail.query : S.detail && S.detail.term != null ? S.detail.term : "").trim();
      if (A.isDataDriven)
        A.currentSearch = b, q(v, "ln-list:search", {
          list: A.name,
          query: A.currentSearch
        }), A._requestData();
      else {
        const w = b.toLowerCase();
        if (w === A._searchTerm) return;
        A._searchTerm = w, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(v, "ln-list:filter", {
          term: A._searchTerm,
          matched: A._filteredData.length,
          total: A._data.length
        });
      }
    }, v.addEventListener("ln-list:set-search", this._onSetSearch), this._onSearchChange = function(S) {
      S.preventDefault(), A._onSetSearch(S);
    }, v.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      A.isDataDriven ? (A.currentFilters = {}, A.currentSearch = "", q(v, "ln-list:clear-filters", { list: A.name }), A._requestData()) : (A._searchTerm = "", A._filters = {}, A._sortField = null, A._sortDir = null, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(v, "ln-list:filter", {
        term: "",
        matched: A._filteredData.length,
        total: A._data.length
      }));
    }, v.addEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven ? (this.isLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, v.hasAttribute("data-ln-list-window") && this._enterWindowedMode(), this._onSetData = function(S) {
      const b = S.detail || {}, w = b.data || [], E = b.total != null ? b.total : w.length;
      if (!(A._hasInitialSeed && !A.isLoaded && w.length === 0 && E === 0)) {
        if (A._windowed) {
          A._cache.ingest(b) && v.classList.remove("ln-list--loading");
          return;
        }
        A._data = w, A._lastTotal = E, A._lastFiltered = b.filtered != null ? b.filtered : A._data.length, A.totalCount = A._lastTotal, A.visibleCount = A._lastFiltered, A.isLoaded = !0, A._hasInitialSeed = !1, v.classList.remove("ln-list--loading"), A._vStart = -1, A._vEnd = -1, A._applyFilterAndSort(), A._render(), A._updateFooter(), q(v, "ln-list:rendered", {
          list: A.name,
          total: A.totalCount,
          visible: A.visibleCount
        });
      }
    }, v.addEventListener("ln-list:set-data", this._onSetData), this._onSetLoading = function(S) {
      const b = S.detail && S.detail.loading;
      v.classList.toggle("ln-list--loading", !!b), b && (A.isLoaded = !1);
    }, v.addEventListener("ln-list:set-loading", this._onSetLoading), this._onPageFailed = function(S) {
      !A._windowed || !A._cache || A._cache.release(S.detail && S.detail.offset);
    }, v.addEventListener("ln-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !A._windowed || !A._cache || A._cache.revalidate();
    }, v.addEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !A._windowed || !A._cache || A._requestData();
    }, v.addEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(S) {
      !S.detail || S.detail.field == null || (S.preventDefault(), A.currentSort = S.detail.direction === "none" ? null : { field: S.detail.field, direction: S.detail.direction }, A._requestData());
    }, v.addEventListener("ln-sort:change", this._onSort), this._onItemClick = function(S) {
      if (S.target.closest("[data-ln-item-select]") || S.target.closest("[data-ln-item-action]") || S.target.closest("a") || S.target.closest("button") || S.ctrlKey || S.metaKey || S.button === 1) return;
      const b = S.target.closest("[data-ln-item]");
      if (!b) return;
      const w = b.getAttribute("data-ln-item-id"), E = b._lnRecord || {};
      q(v, "ln-list:item-click", {
        list: A.name,
        id: w,
        record: E
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(S) {
      const b = S.target.closest("[data-ln-item-action]");
      if (!b) return;
      const w = b.closest("[data-ln-item]");
      if (!w) return;
      const E = b.getAttribute("data-ln-item-action"), k = w.getAttribute("data-ln-item-id"), I = w._lnRecord || {};
      q(v, "ln-list:item-action", {
        list: A.name,
        id: k,
        action: E,
        record: I
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), this.tbody && this.tbody.children.length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(v, "ln-list:request-data", {
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, this.tbody && this.tbody.children.length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      A.tbody.children.length > 0 && (A._emptyObserver.disconnect(), A._emptyObserver = null, A._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(S) {
      if (S.preventDefault(), !S.detail) return;
      const b = S.detail.key, w = S.detail.values || [];
      if (b) {
        if (w.length === 0)
          delete A._filters[b];
        else {
          const E = [];
          for (let k = 0; k < w.length; k++)
            E.push(w[k].toLowerCase());
          A._filters[b] = E;
        }
        A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(v, "ln-list:filter", {
          term: A._searchTerm,
          matched: A._filteredData.length,
          total: A._data.length
        });
      }
    }, v.addEventListener("ln-filter:change", this._onFilterChange), this._onSort = function(S) {
      if (!S.detail || S.detail.field == null) return;
      S.preventDefault();
      const b = S.detail.direction === "none" ? null : S.detail.direction;
      A._sortField = b === null ? null : S.detail.field, A._sortDir = b, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(v, "ln-list:sorted", {
        field: A._sortField,
        direction: S.detail && S.detail.direction,
        matched: A._filteredData.length,
        total: A._data.length
      });
    }, v.addEventListener("ln-sort:change", this._onSort)), this;
  }
  x.prototype._parseChildren = function() {
    const v = Array.from(this.tbody.children).filter((A) => !A.classList.contains("ln-list__spacer"));
    this._data = [], v.length > 0 && (this._itemHeight = y(v[0]) || 50);
    for (let A = 0; A < v.length; A++) {
      const S = v[A], b = S.getAttribute("data-ln-item-id") || S.getAttribute("id"), w = S.textContent.trim().toLowerCase();
      let E = null;
      if (this.isDataDriven) {
        E = {}, b != null && (E.id = b);
        const R = S.querySelectorAll("[data-ln-list-field]");
        for (let D = 0; D < R.length; D++) {
          const M = R[D], F = M.getAttribute("data-ln-list-field");
          F && (E[F] = At(M));
        }
      }
      const k = {}, I = S.querySelectorAll("[data-ln-list-field], [data-ln-field]");
      for (let R = 0; R < I.length; R++) {
        const D = I[R], M = D.getAttribute("data-ln-list-field") || D.getAttribute("data-ln-field");
        M && (k[M] = At(D));
      }
      for (let R = 0; R < S.attributes.length; R++) {
        const D = S.attributes[R];
        if (D.name.startsWith("data-") && !D.name.startsWith("data-ln-")) {
          const M = D.name.slice(5);
          M && (k[M] = D.value);
        }
      }
      this._data.push({
        html: S.outerHTML,
        id: b,
        searchText: w,
        fields: k,
        ...E || {}
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ln-list:ready", {
      total: this._data.length
    });
  }, x.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const v = this._searchTerm, A = v ? v.split(/\s+/).filter(Boolean) : [], S = this._filters || {}, b = Object.keys(S).length > 0;
      if (A.length === 0 && !b ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(w) {
        if (A.length > 0 && !A.every(function(k) {
          return w.searchText && w.searchText.indexOf(k) !== -1;
        }))
          return !1;
        if (b)
          for (const E in S) {
            const k = S[E];
            if (k && k.length > 0) {
              const I = w.fields && w.fields[E] !== void 0 ? w.fields[E] : w[E] !== void 0 ? w[E] : null, R = I != null ? String(I).toLowerCase() : "";
              if (k.indexOf(R) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const w = this._sortField, E = this._sortDir === "desc" ? -1 : 1, k = typeof Intl < "u" ? new Intl.Collator(tt(this.dom), { sensitivity: "base" }) : null, I = this._filteredData.map(function(D) {
          return D.fields && D.fields[w] !== void 0 ? D.fields[w] : D[w];
        }), R = we(I);
        this._filteredData.sort(function(D, M) {
          const F = D.fields && D.fields[w] !== void 0 ? D.fields[w] : D[w], B = M.fields && M.fields[w] !== void 0 ? M.fields[w] : M[w];
          return Ae(F, B, R, k) * E;
        });
      }
    }
  }, x.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const v = this._lastTotal, A = this.visibleCount;
        if (v === 0 || this._filteredData.length === 0 || A === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > 200 ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, x.prototype._renderAll = function() {
    if (this.isDataDriven)
      this._mount(this._itemsFor(this._filteredData), 0, 0), this._selectable && this._updateSelectAll();
    else {
      const v = [], A = this._filteredData;
      for (let b = 0; b < A.length; b++) v.push(A[b].html);
      const S = i(this);
      this.tbody.innerHTML = v.join(""), _(S), this._selectable && this._restoreSelection();
    }
  }, x.prototype._spacer = function(v, A) {
    if (A <= 0) return null;
    let S = this[v];
    return S || (S = this[v] = document.createElement(this.isUl ? "li" : "div"), S.className = "ln-list__spacer", S.setAttribute("aria-hidden", "true")), S.style.height = A + "px", S;
  }, x.prototype._mount = function(v, A, S) {
    const b = [], w = this._spacer("_spacerTop", A), E = this._spacer("_spacerBottom", S);
    w && b.push(w);
    for (let I = 0; I < v.length; I++) b.push(v[I]);
    E && b.push(E);
    const k = i(this);
    Zt(this.tbody, b), _(k);
  }, x.prototype._readGridLayout = function() {
    const v = getComputedStyle(this.tbody), A = v.gridTemplateColumns;
    let S = 1;
    if (A && A !== "none") {
      const w = A.trim().split(/\s+/).filter(Boolean);
      w.length > 0 && (S = w.length);
    }
    const b = parseFloat(v.rowGap);
    return { columns: S, rowGap: isNaN(b) ? 0 : b };
  }, x.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let v = this.tbody.querySelector("[data-ln-item]");
      if (v) {
        this._itemHeight = y(v) || 50;
        return;
      }
      const A = this._windowed ? this._cache.peek() : this._data[0];
      A ? v = this._buildItem(A) : this._windowed && (v = this._buildPlaceholderItem()), v && (this.tbody.replaceChildren(v), this._itemHeight = y(v) || 50, this.tbody.replaceChildren());
    } else {
      const v = this.tbody.children;
      v.length > 0 && (this._itemHeight = y(v[0]) || 50);
    }
  }, x.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const v = this;
    this._itemHeight || this._measureItemHeight(), this._scrollContainer = r(this.dom);
    const A = this._scrollContainer || window;
    this._scrollHandler = function() {
      v._rafId || (v._rafId = requestAnimationFrame(function() {
        v._rafId = null, v._windowed ? v._renderWindowed() : v._renderVirtual();
      }));
    }, this._resizeRafId = null, this._resizeHandler = function() {
      v._resizeRafId || (v._resizeRafId = requestAnimationFrame(function() {
        v._resizeRafId = null, v._itemHeight = 0, v._measureItemHeight(), v._vStart = -1, v._vEnd = -1, v._windowed ? v._renderWindowed() : v._renderVirtual();
      }));
    }, A.addEventListener("scroll", this._scrollHandler, { passive: !0 }), window.addEventListener("resize", this._resizeHandler, { passive: !0 });
  }, x.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scrollHandler && ((this._scrollContainer || window).removeEventListener("scroll", this._scrollHandler), this._scrollHandler = null), this._resizeHandler && (window.removeEventListener("resize", this._resizeHandler), this._resizeHandler = null), this._resizeRafId && (cancelAnimationFrame(this._resizeRafId), this._resizeRafId = null), this._scrollContainer = null, this._rafId && (cancelAnimationFrame(this._rafId), this._rafId = null), this._vStart = -1, this._vEnd = -1);
  }, x.prototype._renderVirtual = function() {
    const v = this._filteredData, A = v.length, S = this._itemHeight;
    if (!S || !A) return;
    const b = this._scrollContainer;
    let w, E;
    if (b) {
      const Y = this.tbody.getBoundingClientRect(), J = b.getBoundingClientRect(), it = b === this.tbody ? 0 : Y.top - J.top + b.scrollTop;
      w = b.scrollTop - it, E = b.clientHeight;
    } else {
      const J = this.tbody.getBoundingClientRect().top + window.scrollY;
      w = window.scrollY - J, E = window.innerHeight;
    }
    const k = this._readGridLayout(), I = k.columns, R = k.rowGap, D = S + R, M = Math.ceil(A / I);
    let F = Math.max(0, Math.floor(w / D) - 15);
    F = Math.min(F, M);
    const B = Math.ceil(E / D) + 30, z = Math.min(F + B, M), K = Math.min(F * I, A), W = Math.min(z * I, A);
    if (K === this._vStart && W === this._vEnd) return;
    this._vStart = K, this._vEnd = W;
    const et = F * D, nt = (M - z) * D;
    if (this.isDataDriven)
      this._mount(this._itemsFor(v.slice(K, W)), et, nt), this._selectable && this._updateSelectAll();
    else {
      let Y = "";
      et > 0 && (Y += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${et}px"></${this.isUl ? "li" : "div"}>`);
      for (let it = K; it < W; it++)
        Y += v[it].html;
      nt > 0 && (Y += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${nt}px"></${this.isUl ? "li" : "div"}>`);
      const J = i(this);
      this.tbody.innerHTML = Y, _(J), this._selectable && this._restoreSelection();
    }
  }, x.prototype._buildPlaceholderItem = function() {
    const v = document.createElement(this.isUl ? "li" : "div");
    return v.className = "ln-list__placeholder", v.setAttribute("aria-hidden", "true"), v.style.height = this._itemHeight + "px", v;
  }, x.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    this._virtual || this._enableVirtualScroll();
    const v = this._itemHeight;
    if (!v) return;
    const A = this._scrollContainer;
    let S, b;
    if (A) {
      const Y = this.tbody.getBoundingClientRect(), J = A.getBoundingClientRect(), it = A === this.tbody ? 0 : Y.top - J.top + A.scrollTop;
      S = A.scrollTop - it, b = A.clientHeight;
    } else {
      const J = this.tbody.getBoundingClientRect().top + window.scrollY;
      S = window.scrollY - J, b = window.innerHeight;
    }
    const w = this._readGridLayout(), E = w.columns, k = w.rowGap, I = v + k, R = this._cache.logicalTotal, D = Math.ceil(R / E);
    let M = Math.max(0, Math.floor(S / I) - 15);
    M = Math.min(M, D);
    const F = Math.ceil(b / I) + 30, B = Math.min(M + F, D), z = Math.min(M * E, R), K = Math.min(B * E, R), W = M * I, et = (D - B) * I, nt = [];
    for (let Y = z; Y < K; Y++) nt.push(this._cache.has(Y) ? this._cache.get(Y) : null);
    this._mount(this._itemsFor(nt), W, et), this._vStart = z, this._vEnd = K, this._cache.ensure(z, K);
  }, x.prototype._showEmptyState = function() {
    let v = null;
    if (this.isDataDriven) {
      const A = this._lastTotal != null ? this._lastTotal : this._data.length, b = this.visibleCount === 0 && A > 0, w = b ? this.name + "-empty-filtered" : this.name + "-empty";
      if (v = ot(this.dom, w, "ln-list"), !v) {
        const E = this.dom.querySelector("template[data-ln-empty], template[data-ln-list-empty]");
        if (E) {
          const k = b ? "search" : "initial", I = E.content.querySelector(`[data-ln-empty-when="${k}"]`) || E.content.firstElementChild;
          I && (v = document.importNode(I, !0));
        }
      }
    } else {
      const A = this.dom.querySelector(`template[${n}]`);
      if (A) {
        const S = A.content.firstElementChild;
        S && (v = document.importNode(S, !0));
      }
    }
    if (v)
      if (v.tagName === "LI" || v.tagName === "TR")
        this.tbody.replaceChildren(v);
      else {
        const A = document.createElement(this.isUl ? "li" : "div");
        A.appendChild(v), this.tbody.replaceChildren(A);
      }
    else
      this.tbody.replaceChildren();
    q(this.dom, "ln-list:empty", {
      term: this.isDataDriven ? this.currentSearch || "" : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, x.prototype._itemsFor = function(v) {
    const A = /* @__PURE__ */ new Map();
    for (let w = this.tbody.firstElementChild; w; w = w.nextElementSibling) {
      if (!w._lnTokens) continue;
      const E = T(w._lnSeen), k = A.get(E);
      k ? k.push(w) : A.set(E, [w]);
    }
    const S = [], b = [];
    for (let w = 0; w < v.length; w++) {
      const E = v[w];
      if (E === null) {
        b.push(this._buildPlaceholderItem());
        continue;
      }
      const k = T(E);
      S.push(k);
      const I = A.get(k), R = I && I.length ? I.shift() : null;
      b.push(R && this._reuseItem(R, E) || this._buildItem(E));
    }
    return Fe("ln-list", this.name, S, this.tbody), b;
  }, x.prototype._reuseItem = function(v, A) {
    const S = C(v._lnSeen, A);
    return S === !1 ? null : (S !== null && (Ne(v._lnTokens, A), dt(v, S)), this._markItem(v, A), v);
  }, x.prototype._buildItem = function(v) {
    let A = ot(this.dom, this.name + "-row", "ln-list");
    if (!A) {
      const b = this.dom.querySelector("template[data-ln-item]");
      b && (A = document.importNode(b.content, !0));
    }
    let S = A ? A.querySelector("[data-ln-item]") || A.firstElementChild : null;
    if (S)
      S._lnTokens = oi(S), Ne(S._lnTokens, v), dt(S, v);
    else if (v && v.html) {
      const b = document.createElement(this.isUl ? "ul" : "div");
      b.innerHTML = v.html, S = b.firstElementChild;
    } else if (S = document.createElement(this.isUl ? "li" : "div"), S.setAttribute("data-ln-item", ""), v && typeof v == "object") {
      for (const b in v)
        if (b !== "html" && v[b] != null) {
          const w = document.createElement("span");
          w.setAttribute("data-ln-field", b), w.textContent = String(v[b]), S.appendChild(w);
        }
    }
    return this._markItem(S, v), S;
  }, x.prototype._markItem = function(v, A) {
    if (v._lnRecord = A, v._lnTokens && (v._lnSeen = Object.assign({}, A)), A && A.id != null) {
      const S = String(A.id);
      if (v.getAttribute("data-ln-item-id") !== S && v.setAttribute("data-ln-item-id", S), this._selectable) {
        const b = this.selectedIds.has(S);
        v.classList.toggle("ln-item-selected", b);
        const w = v.querySelector("[data-ln-item-select]");
        w && w.checked !== b && (w.checked = b);
      }
    }
  }, x.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ln-item]");
    for (let A = 0; A < v.length; A++) {
      const S = v[A].getAttribute("data-ln-item-id"), b = S != null && this.selectedIds.has(String(S));
      v[A].classList.toggle("ln-item-selected", b);
      const w = v[A].querySelector("[data-ln-item-select]");
      w && (w.checked = b);
    }
    this._updateSelectAll();
  }, x.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const v = this;
    this._onSelectionChange = function(A) {
      const S = A.target.closest("[data-ln-item-select]");
      if (!S) return;
      const b = S.closest("[data-ln-item]");
      if (!b) return;
      const w = b.getAttribute("data-ln-item-id");
      w != null && (S.checked ? (v.selectedIds.add(String(w)), b.classList.add("ln-item-selected")) : (v.selectedIds.delete(String(w)), b.classList.remove("ln-item-selected")), v._updateSelectAll(), v._updateFooter(), q(v.dom, "ln-list:select", {
        list: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedIds.size
      }));
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ln-list-select-all]"), this._selectAllCheckbox && (this._onSelectAll = function() {
      const A = v._selectAllCheckbox.checked, S = v.tbody.querySelectorAll("[data-ln-item]");
      for (let b = 0; b < S.length; b++) {
        const w = S[b], E = w.getAttribute("data-ln-item-id"), k = w.querySelector("[data-ln-item-select]");
        E != null && (A ? (v.selectedIds.add(String(E)), w.classList.add("ln-item-selected")) : (v.selectedIds.delete(String(E)), w.classList.remove("ln-item-selected")), k && (k.checked = A));
      }
      q(v.dom, "ln-list:select-all", { list: v.name, selected: A }), q(v.dom, "ln-list:select", {
        list: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedIds.size
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll));
  }, x.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const v = this.tbody.querySelectorAll("[data-ln-item]");
    let A = v.length > 0;
    for (let S = 0; S < v.length; S++) {
      const b = v[S].getAttribute("data-ln-item-id");
      if (b != null && !this.selectedIds.has(String(b))) {
        A = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = A;
  }, x.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-list--loading"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Yn(this, "ln-list:request-data", "list");
  }, x.prototype._enterWindowedMode = function() {
    const v = this, A = this.dom, S = parseInt(A.getAttribute("data-ln-list-window"), 10), b = parseInt(A.getAttribute("data-ln-list-window-page"), 10), w = parseInt(A.getAttribute("data-ln-list-window-threshold"), 10);
    this._onCacheChange = function() {
      !v._windowed || !v._cache || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(A, "ln-list:rendered", {
        list: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = Rt(this._onCacheChange), this._cache = yi({
      windowSize: S > 0 ? S : 1e3,
      pageSize: b > 0 ? b : 200,
      threshold: w >= 0 ? w : 25,
      fetchDebounce: 120,
      requestPage: function(E, k, I) {
        q(A, "ln-list:request-data", {
          list: v.name,
          sort: E.sort,
          filters: E.filters,
          search: E.search,
          offset: k,
          limit: I,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    }), this._windowed = !0, this._selectable && this._selectAllCheckbox && this._selectAllCheckbox.classList.add("hidden");
  }, x.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const v = parseInt(this.dom.getAttribute("data-ln-list-count"), 10), A = v > 0 ? v : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: A,
        filtered: A
      });
    } else
      this.dom.classList.add("ln-list--loading"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, x.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && this._cache.destroy(), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && this._selectAllCheckbox.classList.remove("hidden");
  }, x.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ln-list--loading"), this._requestData();
  }, x.prototype._updateFooter = function() {
    let v = 0, A = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, A = this.visibleCount) : (v = this._data.length, A = this._filteredData.length);
    const S = A < v;
    if (this._totalSpan && (this._totalSpan.textContent = u(v, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = S ? u(A, this.dom) : ""), this._filteredWrap && this._filteredWrap.classList.toggle("hidden", !S), this._selectedSpan) {
      const b = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = b > 0 ? u(b, this.dom) : "", this._selectedWrap && this._selectedWrap.classList.toggle("hidden", b === 0);
    }
  }, x.prototype.destroy = function() {
    this.dom[e] && (this._disableVirtualScroll(), this.dom.removeEventListener("ln-list:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ln-list:set-data", this._onSetData), this.dom.removeEventListener("ln-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ln-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ln-sort:change", this._onSort)), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._data = [], this._filteredData = [], delete this.dom[e]);
  }, U(t, e, x, "ln-list", {
    attributes: g
  });
})();
(function() {
  const t = "data-ln-circular-progress", e = "lnCircularProgress";
  if (window[e] !== void 0) return;
  function n(g) {
    const m = g[e];
    m && p.call(m);
  }
  const l = {
    "data-ln-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ln-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ln-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, f = "http://www.w3.org/2000/svg", d = 36, s = 16, c = 2 * Math.PI * s;
  function a(g) {
    return this.dom = g, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, h.call(this), p.call(this), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function o(g, m) {
    const u = document.createElementNS(f, g);
    for (const [r, i] of Object.entries(m))
      u.setAttribute(r, i);
    return u;
  }
  function h() {
    this.svg = o("svg", {
      viewBox: "0 0 " + d + " " + d,
      width: d,
      height: d
    }), this.svg.classList.add("ln-circular-progress__svg"), this.trackCircle = o("circle", {
      cx: d / 2,
      cy: d / 2,
      r: s,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ln-circular-progress__track"), this.progressCircle = o("circle", {
      cx: d / 2,
      cy: d / 2,
      r: s,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": c,
      "stroke-dashoffset": c,
      transform: "rotate(-90 " + d / 2 + " " + d / 2 + ")"
    }), this.progressCircle.classList.add("ln-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ln-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function p() {
    const g = this.dom.getAttribute("data-ln-circular-progress"), m = this.dom.getAttribute("data-ln-circular-progress-max"), u = Ci(g, m || 100), r = c - u.percentage / 100 * c;
    this.progressCircle.setAttribute("stroke-dashoffset", r);
    const i = this.dom.getAttribute("data-ln-circular-progress-label"), _ = i !== null ? i : Math.round(u.percentage) + "%";
    this.labelEl.textContent = _, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(u.min)), this.dom.setAttribute("aria-valuemax", String(u.max)), this.dom.setAttribute("aria-valuenow", String(u.clampedValue)), this.dom.setAttribute("aria-valuetext", _), q(this.dom, "ln-circular-progress:change", {
      target: this.dom,
      value: u.value,
      max: u.max,
      percentage: u.percentage
    });
  }
  U(t, e, a, "ln-circular-progress", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-sortable", e = "lnSortable", n = "data-ln-sortable-handle";
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-sortable": { effect: d, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ln-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function f(s) {
    this.dom = s, this.isEnabled = s.getAttribute(t) !== "disabled", this._dragging = null, s.setAttribute("aria-roledescription", "sortable list");
    const c = this;
    return this._onPointerDown = function(a) {
      c.isEnabled && c._handlePointerDown(a);
    }, s.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(a) {
      const o = a.target.closest("[" + n + "]");
      !o || !s.contains(o) || (a.preventDefault(), a.stopPropagation());
    }, s.addEventListener("click", this._onHandleClick, !0), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, f.prototype._handlePointerDown = function(s) {
    let c = s.target.closest("[" + n + "]"), a;
    if (c) {
      for (a = c; a && a.parentElement !== this.dom; )
        a = a.parentElement;
      if (!a || a.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (a = s.target; a && a.parentElement !== this.dom; )
        a = a.parentElement;
      if (!a || a.parentElement !== this.dom) return;
      c = a;
    }
    const h = Array.from(this.dom.children).indexOf(a);
    if (j(this.dom, "ln-sortable:before-drag", {
      item: a,
      index: h
    }).defaultPrevented) return;
    s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation(), c.setPointerCapture(s.pointerId), this._dragging = a, a.classList.add("ln-sortable--dragging"), a.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ln-sortable--active"), q(this.dom, "ln-sortable:drag-start", {
      item: a,
      index: h
    });
    const g = this;
    let m = null, u = null;
    const r = function(_) {
      u = _, !m && (m = requestAnimationFrame(function() {
        m = null, u && g._handlePointerMove(u);
      }));
    }, i = function(_) {
      m && (cancelAnimationFrame(m), m = null), g._handlePointerEnd(_), c.removeEventListener("pointermove", r), c.removeEventListener("pointerup", i), c.removeEventListener("pointercancel", i);
    };
    c.addEventListener("pointermove", r), c.addEventListener("pointerup", i), c.addEventListener("pointercancel", i);
  }, f.prototype._handlePointerMove = function(s) {
    if (!this._dragging) return;
    s && (s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation());
    const c = Array.from(this.dom.children), a = this._dragging;
    let o = null, h = null;
    for (let p = 0; p < c.length; p++) {
      const g = c[p];
      if (g === a) continue;
      const m = g.getBoundingClientRect(), u = m.top + m.height / 2;
      if (s.clientY >= m.top && s.clientY < u) {
        o = g, h = "before";
        break;
      } else if (s.clientY >= u && s.clientY <= m.bottom) {
        o = g, h = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === o && this._lastDropPos === h)) {
      this._lastDropTarget && this._lastDropTarget !== o && this._lastDropTarget.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after"), this._lastDropTarget = o, this._lastDropPos = h;
      for (let p = 0; p < c.length; p++) {
        const g = c[p];
        g !== o && (g.classList.contains("ln-sortable--drop-before") && g.classList.remove("ln-sortable--drop-before"), g.classList.contains("ln-sortable--drop-after") && g.classList.remove("ln-sortable--drop-after"));
      }
      if (o) {
        const p = h === "before" ? "ln-sortable--drop-before" : "ln-sortable--drop-after", g = h === "before" ? "ln-sortable--drop-after" : "ln-sortable--drop-before";
        o.classList.contains(g) && o.classList.remove(g), o.classList.contains(p) || o.classList.add(p);
      }
    }
  }, f.prototype._handlePointerEnd = function(s) {
    if (!this._dragging) return;
    s && (s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation());
    const c = this._dragging, a = Array.from(this.dom.children), o = a.indexOf(c);
    let h = null, p = null;
    for (const g of a) {
      if (g.classList.contains("ln-sortable--drop-before")) {
        h = g, p = "before";
        break;
      }
      if (g.classList.contains("ln-sortable--drop-after")) {
        h = g, p = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const g of a)
      g.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after");
    if (c.classList.remove("ln-sortable--dragging"), c.removeAttribute("aria-grabbed"), this.dom.classList.remove("ln-sortable--active"), h && h !== c) {
      p === "before" ? this.dom.insertBefore(c, h) : this.dom.insertBefore(c, h.nextElementSibling);
      const m = Array.from(this.dom.children).indexOf(c);
      q(this.dom, "ln-sortable:reordered", {
        item: c,
        oldIndex: o,
        newIndex: m
      });
    }
    this._dragging = null;
  };
  function d(s) {
    const c = s[e];
    if (!c) return;
    const a = s.getAttribute(t) !== "disabled";
    a !== c.isEnabled && (c.isEnabled = a, q(s, a ? "ln-sortable:enabled" : "ln-sortable:disabled", { target: s }));
  }
  U(t, e, f, "ln-sortable", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-picklist", e = "lnPicklist", n = "data-ln-picklist-list", l = "data-ln-picklist-max";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: c, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ln-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: a, description: "Maximum selectable items in the selected list" },
    "data-ln-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function d(o) {
    if (this.dom = o, this.isEnabled = o.getAttribute(t) !== "disabled", this.max = s(o), this.available = o.querySelector("[" + n + '="available"]'), this.selected = o.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ln-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', o), this;
    this._onChange = this._onChange.bind(this), o.addEventListener("change", this._onChange), this._initial = [];
    for (const h of [this.available, this.selected])
      for (const p of h.children)
        this._initial.push(p);
    return this.sync(), this._form = o.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, d.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, d.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, d.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const o = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let p = 0; p < o.length; p++)
      this._initial.includes(o[p]) || this._initial.push(o[p]);
    let h = 0;
    for (let p = 0; p < this._initial.length; p++) {
      const g = this._initial[p];
      if (!g.isConnected) continue;
      const m = g.querySelector('input[type="checkbox"]');
      if (!m) continue;
      let u;
      m.checked ? this.max === null || h < this.max ? (u = this.selected, h++) : (m.checked = !1, u = this.available) : u = this.available, u.appendChild(g);
    }
  }, d.prototype._onFormReset = function(o) {
    const h = this;
    setTimeout(function() {
      h._destroyed || o.defaultPrevented || h.sync();
    }, 0);
  }, d.prototype._onChange = function(o) {
    const h = o.target.closest('input[type="checkbox"]');
    if (!h) return;
    const p = h.closest("li");
    if (!p) return;
    const g = p.parentElement;
    if (g !== this.available && g !== this.selected) return;
    if (!this.isEnabled) {
      h.checked = !h.checked;
      return;
    }
    const m = h.checked ? this.selected : this.available;
    if (g === m) return;
    if (m === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      h.checked = !h.checked, q(this.dom, "ln-picklist:max-reached", {
        max: this.max,
        item: p,
        checkbox: h,
        count: this.selected.children.length
      });
      return;
    }
    const u = { item: p, from: g, to: m, checkbox: h };
    if (j(this.dom, "ln-picklist:before-move", u).defaultPrevented) {
      h.checked = !h.checked;
      return;
    }
    const r = document.activeElement === h;
    m.appendChild(p), r && h.focus(), q(this.dom, "ln-picklist:move", u);
  };
  function s(o) {
    const h = o.getAttribute(l);
    if (h === null || h === "") return null;
    const p = parseInt(h, 10);
    return isNaN(p) || p < 0 ? null : p;
  }
  function c(o) {
    const h = o[e];
    if (!h) return;
    const p = o.getAttribute(t) !== "disabled";
    p !== h.isEnabled && (h.isEnabled = p, q(o, p ? "ln-picklist:enabled" : "ln-picklist:disabled", { target: o }));
  }
  function a(o) {
    const h = o[e];
    h && (h.max = s(o));
  }
  U(t, e, d, "ln-picklist", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-confirm", e = "lnConfirm", n = "data-ln-confirm-state", l = "data-ln-confirm-announcer";
  if (window[e] !== void 0) return;
  function d(p, g, m) {
    return p.getAttribute(g) || m;
  }
  function s(p, g, m) {
    const u = parseFloat(p.getAttribute(g));
    return isNaN(u) || u <= 0 ? m : u;
  }
  function c(p) {
    const g = document.createElement("span");
    return g.setAttribute(l, ""), g.setAttribute("role", "alert"), g.textContent = p, g;
  }
  const a = {
    "data-ln-confirm": { prop: "confirmText", type: "string", read: d, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ln-confirm-timeout": { prop: "timeout", type: "float", read: s, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ln-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (p, g) => p.getAttribute(g) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, o = X(a);
  function h(p) {
    this.dom = p, Q(this, p, o), this.revertTimer = null, this._submitted = !1, this.idleEl = p.querySelector("[data-ln-confirm-idle]"), this.activeEl = p.querySelector("[data-ln-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : p.textContent.trim();
    const g = this;
    return this._onClick = function(m) {
      if (!qt(m))
        if (!g.confirming)
          m.preventDefault(), m.stopImmediatePropagation(), g._enterConfirm();
        else {
          if (g._submitted) return;
          g._submitted = !0, g._reset();
        }
    }, p.addEventListener("click", this._onClick), this;
  }
  h.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const p = this.activeEl ? this.activeEl.textContent.trim() : "";
      p && (this.dom.setAttribute("aria-label", p), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const p = this.dom.querySelector("svg.ln-icon use");
      p && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = p.getAttribute("href"), p.setAttribute("href", "#ln-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(c(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ln-confirm:waiting", { target: this.dom });
  }, h.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const p = this, g = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      p._reset();
    }, g);
  }, h.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const p = this.dom.querySelector("svg.ln-icon use");
      p && this.originalIconHref && p.setAttribute("href", this.originalIconHref);
      const g = this.dom.querySelector("[" + l + "]");
      g && g.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, h.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, U(t, e, h, "ln-confirm", {
    attributes: a
  });
})();
function zn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function fe(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function Lo(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let l = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(l) && l < n && (l = n), { min: n, max: l };
}
function Kn(t, e) {
  return t < e;
}
function jn(t, e) {
  return t > e;
}
function xo(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const f = /\[(\d+)\]/g;
    for (let d = 0; d < t.length; d++) {
      const s = t[d];
      if (typeof s != "string") continue;
      f.lastIndex = 0;
      let c;
      for (; (c = f.exec(s)) !== null; ) {
        const a = parseInt(c[1], 10);
        a > n && (n = a);
      }
    }
  }
  const l = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, l) : l;
}
function Io(t) {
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
function qo(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let l = e.length - 1; l >= 0; l--) {
    const f = e[l].slice(1, -1);
    if (f !== "" && !/^\d+$/.test(f))
      return f;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Ro(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const l = "[" + e + "]", f = t.indexOf(l);
  return f === -1 ? t : t.slice(0, f) + "[" + n + "]" + t.slice(f + l.length);
}
(function() {
  const t = "data-ln-repeater", e = "lnRepeater", n = "data-ln-repeater-list", l = "data-ln-repeater-item", f = "data-ln-repeater-add", d = "data-ln-repeater-add-for", s = "data-ln-repeater-remove";
  if (window[e] !== void 0) return;
  const c = {
    "data-ln-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ln-fill array field key" },
    "data-ln-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: p, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ln-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: p, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ln-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ln-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ln-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ln-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ln-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ln-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, a = X(c), o = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function h(g) {
    this.dom = g, Q(this, g, a), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const m = this;
    return this._onClick = function(u) {
      if (qt(u)) return;
      const r = u.target.closest("[" + f + "]");
      if (r && m._ownsElement(r)) {
        if (r.disabled) return;
        u.preventDefault(), m.add(null, { focus: !0 });
        return;
      }
      const i = u.target.closest("[" + s + "]");
      if (i && m._ownsElement(i)) {
        if (i.disabled) return;
        u.preventDefault();
        const _ = m._resolveItemFromDescendant(i);
        _ && m.remove(_, { focusNeighbor: !0 });
      }
    }, g.addEventListener("click", this._onClick), this._onRequestAdd = function(u) {
      if (u.target !== m.dom) return;
      const r = u.detail || {};
      m.add(r.values !== void 0 ? r.values : null, {
        focus: !!r.focus
      });
    }, this._onRequestRemove = function(u) {
      if (u.target !== m.dom || !u.detail) return;
      const r = u.detail.item !== void 0 ? u.detail.item : u.detail.index;
      r != null && m.remove(r, { focusNeighbor: !!u.detail.focusNeighbor });
    }, g.addEventListener("ln-repeater:request-add", this._onRequestAdd), g.addEventListener("ln-repeater:request-remove", this._onRequestRemove), this._onReordered = function(u) {
      u.target === m.listEl && (m.reindex && m._reindexItems(), m._syncControls());
    }, this.listEl.addEventListener("ln-sortable:reordered", this._onReordered), this._onFill = function(u) {
      if (u.target === m.dom) {
        m._handleFill(u.detail);
        return;
      }
      m._form && u.target === m._form && !m.dom.hasAttribute("data-ln-fillable") && m._handleFill(u.detail);
    }, g.addEventListener("ln-fill", this._onFill), this._form = g.closest("form"), this._form && this._form !== g && this._form.addEventListener("ln-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(h.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(h.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), h.prototype._ownsElement = function(g) {
    return !!g && g.closest("[" + t + "]") === this.dom;
  }, h.prototype._getBounds = function() {
    return Lo(this._minRaw, this._maxRaw);
  }, h.prototype._resolveList = function() {
    const g = this.dom.querySelectorAll("[" + n + "]");
    for (let m = 0; m < g.length; m++)
      if (this._ownsElement(g[m])) return g[m];
    return this.dom;
  }, h.prototype._getItems = function() {
    const g = this.listEl.children, m = [], u = this.listEl === this.dom;
    for (let r = 0; r < g.length; r++) {
      const i = g[r];
      i.tagName !== "TEMPLATE" && (u && !i.hasAttribute(l) || m.push(i));
    }
    return m;
  }, h.prototype._resolveItemFromDescendant = function(g) {
    let m = g;
    for (; m && m.parentElement !== this.listEl; )
      m = m.parentElement;
    return !m || m.parentElement !== this.listEl || m.tagName === "TEMPLATE" || this.listEl === this.dom && !m.hasAttribute(l) ? null : m;
  }, h.prototype._detectInitialNextIndex = function() {
    const g = this._getItems(), m = [];
    for (let u = 0; u < g.length; u++) {
      const r = g[u];
      r.hasAttribute(l) || r.setAttribute(l, "");
      const i = r.querySelectorAll("[name]");
      for (let _ = 0; _ < i.length; _++) {
        const y = i[_].getAttribute("name");
        y && m.push(y);
      }
      this._itemIndices.set(r, u);
    }
    return xo(m, g.length);
  }, h.prototype._cloneRow = function() {
    const g = this.templateName;
    if (g) {
      const u = this.dom.querySelectorAll('template[data-ln-template="' + g + '"]');
      for (let r = 0; r < u.length; r++)
        if (this._ownsElement(u[r]))
          return u[r].content.cloneNode(!0);
      return ot(this.dom, g, "ln-repeater");
    }
    const m = this.dom.querySelectorAll("template");
    for (let u = 0; u < m.length; u++)
      if (this._ownsElement(m[u]))
        return m[u].content.cloneNode(!0);
    return Kt() && console.warn("[ln-repeater] No <template> found for repeater", this.dom), null;
  }, h.prototype._applyTokens = function(g, m) {
    const u = Array.from(g.querySelectorAll("*"));
    u.unshift(g);
    for (let r = 0; r < u.length; r++) {
      const i = u[r], _ = i.attributes;
      let y = null;
      for (let T = 0; T < _.length; T++) {
        const C = _[T];
        zn(C.value) && (y || (y = /* @__PURE__ */ new Map()), y.set(C.name, C.value), i.setAttribute(C.name, fe(C.value, m)));
      }
      y && this._attrTemplates.set(i, y), i.id && (!y || !y.has("id")) && document.getElementById(i.id) && i.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const r = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      for (; r.nextNode(); ) {
        const i = r.currentNode;
        zn(i.textContent) && (this._textTemplates.set(i, i.textContent), i.textContent = fe(i.textContent, m));
      }
    }
    this._itemIndices.set(g, m);
  }, h.prototype._populateRow = function(g, m) {
    if (m == null) return;
    const u = g.querySelectorAll("input, textarea, select");
    if (typeof m != "object") {
      for (let r = 0; r < u.length; r++) {
        const i = u[r];
        if (!(i.type === "hidden" || i.type === "button" || i.type === "submit" || i.type === "file")) {
          i.type === "checkbox" ? i.checked = ge(m) : i.value = String(m);
          break;
        }
      }
      return;
    }
    for (let r = 0; r < u.length; r++) {
      const i = u[r];
      if (i.type === "button" || i.type === "submit" || i.type === "file") continue;
      const _ = i.getAttribute("data-ln-fill-as");
      let y = null;
      if (_ && _ in m)
        y = _;
      else if (i.name && i.name in m)
        y = i.name;
      else if (i.name) {
        const C = qo(i.name);
        C && C in m && (y = C);
      }
      if (y === null) continue;
      const T = m[y];
      if (i.type === "checkbox")
        Array.isArray(T) ? i.checked = T.indexOf(i.value) !== -1 : i.checked = ge(T);
      else if (i.type === "radio")
        i.checked = i.value === String(T);
      else if (i.type === "select-multiple" && Array.isArray(T))
        for (let C = 0; C < i.options.length; C++)
          i.options[C].selected = T.indexOf(i.options[C].value) !== -1;
      else
        i.value = T == null ? "" : String(T), i.tagName === "SELECT" && T != null && i.setAttribute("data-ln-value", String(T));
    }
    dt(g, m);
  }, h.prototype._reindexItems = function() {
    const g = this._getItems();
    for (let m = 0; m < g.length; m++) {
      const u = g[m], r = this._itemIndices.has(u) ? this._itemIndices.get(u) : m, i = Array.from(u.querySelectorAll("*"));
      i.unshift(u);
      for (let _ = 0; _ < i.length; _++) {
        const y = i[_], T = this._attrTemplates.get(y);
        if (T)
          T.forEach(function(C, x) {
            y.setAttribute(x, fe(C, m));
          });
        else if (r !== m) {
          const C = y.getAttribute("name");
          C && C.indexOf("[" + r + "]") !== -1 && y.setAttribute("name", Ro(C, r, m));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const _ = document.createTreeWalker(u, NodeFilter.SHOW_TEXT);
        for (; _.nextNode(); ) {
          const y = _.currentNode, T = this._textTemplates.get(y);
          T !== void 0 && (y.textContent = fe(T, m));
        }
      }
      this._itemIndices.set(u, m);
    }
    this._nextIndex = g.length, q(this.dom, "ln-repeater:reindexed", {
      target: this.dom,
      count: g.length
    });
  }, h.prototype._getAddTriggers = function() {
    const g = [], m = this.dom.querySelectorAll("[" + f + "]");
    for (let u = 0; u < m.length; u++)
      this._ownsElement(m[u]) && g.push(m[u]);
    if (this.dom.id) {
      const u = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, r = document.querySelectorAll("[" + d + '="' + u + '"]');
      for (let i = 0; i < r.length; i++)
        g.push(r[i]);
    }
    return g;
  }, h.prototype._snapshotTrigger = function(g) {
    this._triggerSnapshots.has(g) || this._triggerSnapshots.set(g, {
      disabled: g.disabled,
      ariaDisabled: g.getAttribute("aria-disabled")
    });
  }, h.prototype._restoreTrigger = function(g) {
    const m = this._triggerSnapshots.get(g);
    m && (g.disabled = m.disabled, m.ariaDisabled !== null ? g.setAttribute("aria-disabled", m.ariaDisabled) : g.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(g));
  }, h.prototype._syncControls = function() {
    const g = this._getBounds(), m = this._getItems(), u = m.length, r = Kn(u, g.max), i = jn(u, g.min), _ = this._getAddTriggers();
    for (let y = 0; y < _.length; y++) {
      const T = _[y];
      this._snapshotTrigger(T), T.disabled = !r, r ? T.removeAttribute("aria-disabled") : T.setAttribute("aria-disabled", "true");
    }
    for (let y = 0; y < m.length; y++) {
      const T = m[y].querySelectorAll("[" + s + "]");
      for (let C = 0; C < T.length; C++) {
        const x = T[C];
        this._ownsElement(x) && (this._snapshotTrigger(x), x.disabled = !i, i ? x.removeAttribute("aria-disabled") : x.setAttribute("aria-disabled", "true"));
      }
    }
  }, h.prototype._ensureMin = function() {
    const g = this._getBounds();
    let m = g.min;
    for (; this._getItems().length < g.min && m-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, h.prototype._handleFill = function(g) {
    if (g == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const m = this.templateName;
    if (!m || !(m in g)) return;
    const u = Io(g[m]);
    if (u === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const r = this._getBounds(), i = Math.min(u.length, r.max);
    for (let _ = 0; _ < i; _++)
      this.add(u[_], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, h.prototype._focusFirstControl = function(g) {
    if (!g) return;
    const m = g.querySelector(o);
    m && typeof m.focus == "function" && m.focus();
  }, h.prototype._focusAfterRemove = function(g) {
    const m = this._getItems();
    if (m.length > 0) {
      const r = m[Math.min(g, m.length - 1)], i = r.querySelector(o) || r.querySelector("[" + s + "]:not(:disabled)");
      if (i && typeof i.focus == "function") {
        i.focus();
        return;
      }
    }
    const u = this._getAddTriggers();
    for (let r = 0; r < u.length; r++)
      if (!u[r].disabled && typeof u[r].focus == "function") {
        u[r].focus();
        return;
      }
  }, h.prototype.add = function(g, m) {
    if (this._destroyed) return null;
    const u = m || {}, r = this._getBounds(), i = this._getItems().length;
    if (!Kn(i, r.max))
      return q(this.dom, "ln-repeater:max-reached", {
        target: this.dom,
        max: r.max,
        count: i
      }), null;
    const _ = this.reindex ? i : this._nextIndex;
    if (!u._silent && j(this.dom, "ln-repeater:before-add", {
      target: this.dom,
      index: _,
      count: i
    }).defaultPrevented)
      return null;
    const y = this._cloneRow();
    if (!y) return null;
    const T = y.firstElementChild;
    return T ? (T.hasAttribute(l) || T.setAttribute(l, ""), this._applyTokens(T, _), this._populateRow(T, g), this.listEl.appendChild(T), this._nextIndex = Math.max(this._nextIndex + 1, _ + 1), this._syncControls(), u.focus && this._focusFirstControl(T), u._silent || q(this.dom, "ln-repeater:added", {
      target: this.dom,
      item: T,
      index: _,
      count: this._getItems().length
    }), T) : null;
  }, h.prototype.remove = function(g, m) {
    if (this._destroyed) return !1;
    const u = m || {}, r = this._getBounds(), i = this._getItems();
    let _ = null, y = -1;
    if (typeof g == "number" ? (y = g, _ = i[y] || null) : (_ = g, y = i.indexOf(_)), !_ || y === -1) return !1;
    if (!u.force && !jn(i.length, r.min))
      return q(this.dom, "ln-repeater:min-reached", {
        target: this.dom,
        min: r.min,
        count: i.length
      }), !1;
    const T = this._itemIndices.has(_) ? this._itemIndices.get(_) : y;
    if (!u._silent && j(this.dom, "ln-repeater:before-remove", {
      target: this.dom,
      item: _,
      index: T,
      count: i.length
    }).defaultPrevented)
      return !1;
    const C = !!(document.activeElement && _.contains(document.activeElement));
    return _.parentNode && _.parentNode.removeChild(_), this.reindex && !u._skipReindex && this._reindexItems(), this._syncControls(), u.focusNeighbor && C && this._focusAfterRemove(y), u._silent || q(this.dom, "ln-repeater:removed", {
      target: this.dom,
      item: _,
      index: T,
      count: this._getItems().length
    }), !0;
  }, h.prototype.clear = function(g) {
    if (this._destroyed) return;
    const m = g || {}, u = this._getItems();
    for (let r = u.length - 1; r >= 0 && this.remove(u[r], {
      force: !!m.force,
      _silent: !!m._silent,
      _skipReindex: !0
    }); r--)
      ;
    this.reindex && !m._silent && this._reindexItems(), this._syncControls();
  }, h.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ln-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.listEl.removeEventListener("ln-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ln-fill", this._onFill);
      for (const g of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(g);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function p(g) {
    const m = g[e];
    m && (m._ensureMin(), m._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(g) {
    if (qt(g)) return;
    const m = g.target.closest("[" + d + "]");
    if (!m || m.disabled) return;
    const u = m.getAttribute(d);
    if (!u) return;
    const r = document.getElementById(u);
    r && (g.preventDefault(), q(r, "ln-repeater:request-add", { focus: !0 }));
  }), U(t, e, h, "ln-repeater", {
    attributes: c
  });
})();
function Do(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Oo(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Mo(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function Wn(t, e = {}) {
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
function Oe(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const f = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (f) return f;
    } catch {
    }
  return t;
}
function No(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const l = e instanceof Set ? e : new Set(e || []), f = (n || "").toLowerCase().trim(), d = [];
  for (const [s, c] of Object.entries(t)) {
    const a = s.toLowerCase().trim();
    !l.has(s) && !l.has(a) && (!f || a !== f) && d.push([s, c]);
  }
  return d;
}
function Fo(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const l = n.replace(/\]/g, "").split("[").filter(Boolean);
    let f = t;
    for (let c = 0; c < l.length; c++) {
      if (f == null || typeof f != "object") {
        f = void 0;
        break;
      }
      f = f[l[c]];
    }
    if (f && typeof f == "object" && f[e] !== void 0 && f[e] !== null)
      return String(f[e]);
    const d = `${n}[${e}]`;
    if (t[d] !== void 0 && t[d] !== null)
      return String(t[d]);
    const s = `${n}.${e}`;
    return t[s] !== void 0 && t[s] !== null ? String(t[s]) : "";
  }
  return t[e] !== void 0 && t[e] !== null ? String(t[e]) : "";
}
(function() {
  const t = "data-ln-translations", e = "lnTranslations";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-translations": { type: "marker", description: "Mounts multi-language translation coordinator on form container" },
    "data-ln-translations-default": { prop: "defaultLang", read: $, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ln-translations-placeholder": { prop: "placeholderLabel", read: $, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ln-translations-remove-label": { prop: "removeLabel", read: $, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ln-translations-locales": { prop: "_localesRaw", read: dn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ln-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ln-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ln-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ln-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ln-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ln-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ln-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ln-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, l = X(n);
  function f(d) {
    this.dom = d, Q(this, d, l), this.dict = ln(d, "data-ln-translations-dict"), this.locale = tt(d), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = d.querySelector("[data-ln-translations-active]"), this.menuEl = d.querySelector("[data-ln-translations-menu]") || d.querySelector("[data-ln-dropdown] > [data-ln-toggle]"), this.locales = Wn(this._localesRaw, {}), this._applyDefaultLang();
    const s = this;
    return this.menuEl && (this._boundMenuClick = function(c) {
      if (qt(c)) return;
      const a = c.target.closest("button[data-ln-translations-lang]");
      if (!a || !s.menuEl.contains(a)) return;
      c.preventDefault(), c.stopPropagation();
      const o = a.getAttribute("data-ln-translations-lang");
      s.menuEl.getAttribute("data-ln-toggle") === "open" && s.menuEl.setAttribute("data-ln-toggle", "close"), o && s.addLanguage(o);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(c) {
      if (qt(c)) return;
      const a = c.target.closest("button");
      if (!a || !s.badgesEl.contains(a)) return;
      const o = a.closest("[data-ln-translations-lang]"), h = o ? o.getAttribute("data-ln-translations-lang") : null;
      h && (c.preventDefault(), c.stopPropagation(), s.removeLanguage(h));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(c) {
      c.detail && c.detail.lang && s.addLanguage(c.detail.lang, c.detail.values);
    }, this._onRequestRemove = function(c) {
      c.detail && c.detail.lang && s.removeLanguage(c.detail.lang);
    }, d.addEventListener("ln-translations:request-add", this._onRequestAdd), d.addEventListener("ln-translations:request-remove", this._onRequestRemove), this._onFill = function(c) {
      if (c.target !== s.dom || (s._clearLanguages(), !c.detail)) return;
      const a = Wn(c.detail.trans);
      for (const o of Object.keys(a))
        s.addLanguage(o, a[o]);
    }, d.addEventListener("ln-fill", this._onFill), this._detectExisting(), this;
  }
  f.prototype._applyDefaultLangToWrapper = function(d) {
    if (!this.defaultLang || !d) return;
    const s = d.querySelectorAll("input:not([data-ln-translatable-lang]), textarea:not([data-ln-translatable-lang]), select:not([data-ln-translatable-lang])");
    for (const c of s)
      c.setAttribute("data-ln-translatable-lang", this.defaultLang), this._flaggedOriginals.add(c);
  }, f.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const d = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const s of d)
      this._applyDefaultLangToWrapper(s);
  }, f.prototype._cloneForWrapper = function(d, s, c) {
    if (!d || !s || d.querySelector('[data-ln-translatable-lang="' + s + '"]')) return;
    const a = d.getAttribute("data-ln-translatable"), o = d.getAttribute("data-ln-translations-prefix") || "", h = d.querySelector('[data-ln-translatable-lang="' + this.defaultLang + '"]') || d.querySelector("input, textarea, select");
    if (!h) return;
    const p = Oe(s, this.locales, this.locale), g = this.dict && this.dict.placeholder || this.placeholderLabel, m = Oo(g, p), u = h.cloneNode(h.tagName === "SELECT");
    u.name = Do(a, s, o), u.value = c ? Fo(c, a, o) : "", u.removeAttribute("id"), "placeholder" in u && (u.placeholder = m), u.setAttribute("aria-label", m), u.setAttribute("data-ln-translatable-lang", s);
    const r = d.querySelectorAll("[data-ln-translatable-lang]"), i = r.length > 0 ? r[r.length - 1] : h;
    i.parentNode.insertBefore(u, i.nextSibling), this._clonedFields.add(u);
  }, f.prototype._syncWrapper = function(d) {
    if (d) {
      this._applyDefaultLangToWrapper(d);
      for (const s of this.activeLanguages)
        this._cloneForWrapper(d, s, null);
    }
  }, f.prototype._onSubtreeChange = function(d) {
    if (!(!d || !d.addedNodes || !d.addedNodes.length))
      for (let s = 0; s < d.addedNodes.length; s++) {
        const c = d.addedNodes[s];
        if (c.nodeType === 1 && (c.matches && c.matches("[data-ln-translatable]") && this._syncWrapper(c), c.querySelectorAll)) {
          const a = c.querySelectorAll("[data-ln-translatable]");
          for (let o = 0; o < a.length; o++)
            this._syncWrapper(a[o]);
        }
      }
  }, f.prototype._detectExisting = function() {
    const d = this.dom.querySelectorAll("[data-ln-translatable-lang]");
    for (const s of d) {
      const c = s.getAttribute("data-ln-translatable-lang");
      c && c !== this.defaultLang && this.activeLanguages.add(c);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, f.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const d = No(this.locales, this.activeLanguages, this.defaultLang);
    for (let c = 0; c < d.length; c++) {
      const [a, o] = d[c], h = ot(this.dom, "ln-translations-menu-item") || _e("ln-translations-menu-item", "ln-translations");
      if (!h) return;
      const p = h.querySelector("[data-ln-translations-lang]");
      p && (p.setAttribute("data-ln-translations-lang", a), p.textContent = o, this.menuEl.appendChild(h));
    }
    const s = this.dom.querySelector("[data-ln-translations-add]");
    s && (this._triggerHiddenSnapshots.has(s) || this._triggerHiddenSnapshots.set(s, s.hidden), s.hidden = d.length === 0);
  }, f.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const d = this, s = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(c) {
      const a = ot(d.dom, "ln-translations-badge") || _e("ln-translations-badge", "ln-translations");
      if (!a) return;
      const o = a.querySelector("[data-ln-translations-lang]");
      if (!o) return;
      o.setAttribute("data-ln-translations-lang", c);
      const h = Oe(c, d.locales, d.locale), p = o.querySelector("span");
      p && (p.textContent = h);
      const g = o.querySelector("button");
      g && g.setAttribute("aria-label", Mo(s, h)), d.badgesEl.appendChild(a);
    });
  }, f.prototype._removeLanguageFields = function(d) {
    const s = this.dom.querySelectorAll('[data-ln-translatable-lang="' + d + '"]');
    for (const c of s)
      this._clonedFields.delete(c), c.parentNode.removeChild(c);
    this.activeLanguages.delete(d);
  }, f.prototype._clearLanguages = function() {
    for (const d of Array.from(this.activeLanguages))
      this._removeLanguageFields(d);
    this._updateDropdown(), this._updateBadges();
  }, f.prototype.addLanguage = function(d, s) {
    if (!d || d === this.defaultLang || this.activeLanguages.has(d)) return;
    const c = Oe(d, this.locales, this.locale);
    if (j(this.dom, "ln-translations:before-add", {
      target: this.dom,
      lang: d,
      langName: c
    }).defaultPrevented) return;
    this.activeLanguages.add(d), s = s || {};
    const o = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const h of o)
      this._cloneForWrapper(h, d, s);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ln-translations:added", {
      target: this.dom,
      lang: d,
      langName: c
    });
  }, f.prototype.sync = function() {
    const d = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const s of d)
      this._syncWrapper(s);
  }, f.prototype.removeLanguage = function(d) {
    !d || d === this.defaultLang || !this.activeLanguages.has(d) || j(this.dom, "ln-translations:before-remove", {
      target: this.dom,
      lang: d
    }).defaultPrevented || (this._removeLanguageFields(d), this._updateDropdown(), this._updateBadges(), q(this.dom, "ln-translations:removed", {
      target: this.dom,
      lang: d
    }));
  }, f.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, f.prototype.hasLanguage = function(d) {
    return this.activeLanguages.has(d);
  }, f.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const s of this._clonedFields)
      s.parentNode && s.parentNode.removeChild(s);
    this._clonedFields.clear();
    for (const s of this._flaggedOriginals)
      s.removeAttribute("data-ln-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const d = this.dom.querySelector("[data-ln-translations-add]");
    d && this._triggerHiddenSnapshots.has(d) && (d.hidden = this._triggerHiddenSnapshots.get(d), this._triggerHiddenSnapshots.delete(d)), this.dom.removeEventListener("ln-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, U(t, e, f, "ln-translations", {
    attributes: n,
    onSubtreeChange: function(d, s) {
      d[e] && d[e]._onSubtreeChange(s);
    }
  });
})();
const Po = "ln-autosave:", Bo = 1e3;
function Ho(t, e) {
  return e ? Po + (t || "") + ":" + e : null;
}
function Uo(t, e = Bo) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ln-autosave", e = "lnAutosave", n = "data-ln-autosave-clear", l = "data-ln-autosave-debounce-input", f = '[data-ln-autosave-exclude], input[type="password"]';
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ln-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ln-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ln-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function s(a) {
    const o = a.tagName;
    return o === "INPUT" || o === "TEXTAREA" || o === "SELECT";
  }
  function c(a) {
    const h = a.getAttribute(t) || a.id, p = Ho(window.location.pathname, h);
    if (!p) {
      console.warn("ln-autosave: form needs an id or data-ln-autosave value", a);
      return;
    }
    this.dom = a, this.key = p;
    let g = null;
    function m() {
      const _ = nn(a, { exclude: f });
      try {
        localStorage.setItem(p, JSON.stringify(_));
      } catch {
        return;
      }
      q(a, "ln-autosave:saved", { target: a, data: _ });
    }
    function u() {
      let _;
      try {
        _ = localStorage.getItem(p);
      } catch {
        return;
      }
      if (!_) return;
      let y;
      try {
        y = JSON.parse(_);
      } catch {
        return;
      }
      if (j(a, "ln-autosave:before-restore", { target: a, data: y }).defaultPrevented) return;
      const C = rn(a, y);
      for (let x = 0; x < C.length; x++)
        C[x].dispatchEvent(new Event("input", { bubbles: !0 })), C[x].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(a, "ln-autosave:restored", { target: a, data: y });
    }
    function r() {
      try {
        localStorage.removeItem(p);
      } catch {
        return;
      }
      q(a, "ln-autosave:cleared", { target: a });
    }
    this._onFocusout = function(_) {
      const y = _.target;
      s(y) && y.name && !y.matches(f) && m();
    }, this._onChange = function(_) {
      const y = _.target;
      s(y) && y.name && !y.matches(f) && m();
    }, this._onSubmit = function() {
      r();
    }, this._onReset = function() {
      r();
    }, this._onClearClick = function(_) {
      _.target.closest("[" + n + "]") && r();
    }, a.addEventListener("focusout", this._onFocusout), a.addEventListener("change", this._onChange), a.addEventListener("submit", this._onSubmit), a.addEventListener("reset", this._onReset), a.addEventListener("click", this._onClearClick);
    const i = Uo(a.getAttribute(l));
    return i > 0 && (this._onInput = function(_) {
      const y = _.target;
      !s(y) || !y.name || y.matches(f) || (g !== null && clearTimeout(g), g = setTimeout(m, i));
    }, a.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return g;
    }, u(), this;
  }
  c.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const a = this._getInputTimer();
        a !== null && clearTimeout(a);
      }
      delete this.dom[e];
    }
  }, U(t, e, c, "ln-autosave", {
    attributes: d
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
  }, f = {
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough"
  }, d = {
    "heading-2": "h2",
    "heading-3": "h3",
    "heading-4": "h4",
    blockquote: "blockquote",
    code: "pre",
    paragraph: "p"
  }, s = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let c = 0;
  function a(_) {
    return !!(f[_] || d[_] || s[_] || _ === "link");
  }
  function o(_) {
    this.dom = _;
    const y = this;
    if (this._textarea = _.querySelector("textarea"), !this._textarea)
      return console.warn("[ln-editor] No <textarea> found inside", _), this;
    const T = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ln-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ln-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), T && this._surface.setAttribute("data-placeholder", T);
    const C = this._textarea.id;
    if (C) {
      const S = _.querySelector('label[for="' + C + '"]');
      S && (S.id || (S.id = C + "-label"), this._surface.setAttribute("aria-labelledby", S.id));
    }
    this._surface.id = C ? C + "-surface" : "ln-editor-surface-" + ++c;
    const x = this._textarea.value.trim();
    x && (this._surface.innerHTML = x);
    const v = _.querySelector('[role="toolbar"]');
    if (v && v.nextSibling ? _.insertBefore(this._surface, v.nextSibling) : _.appendChild(this._surface), v) {
      v.setAttribute("aria-controls", this._surface.id);
      const S = v.querySelectorAll("[data-ln-editor-action]");
      for (let b = 0; b < S.length; b++) {
        const w = S[b].getAttribute("data-ln-editor-action");
        a(w) && S[b].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      y._syncToTextarea(), q(y.dom, "ln-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      });
    }, this._onMousedownToolbar = function(S) {
      S.target.closest("[data-ln-editor-action]") && S.preventDefault();
    }, this._onClickToolbar = function(S) {
      const b = S.target.closest("[data-ln-editor-action]");
      if (!b) return;
      const w = b.getAttribute("data-ln-editor-action");
      y._execAction(w);
    }, this._onPaste = function(S) {
      g(y, S);
    }, this._onKeydown = function(S) {
      r(y, S);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      y._rafSelection || (y._rafSelection = requestAnimationFrame(function() {
        y._rafSelection = null, document.contains(y._surface) && y._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      y._listeningSelection || (y._listeningSelection = !0, document.addEventListener("selectionchange", y._onSelectionChange));
    }, this._detachSelection = function() {
      y._listeningSelection && (y._listeningSelection = !1, document.removeEventListener("selectionchange", y._onSelectionChange)), y._rafSelection && (cancelAnimationFrame(y._rafSelection), y._rafSelection = null);
    }, this._onFocus = function() {
      y._attachSelection(), y._updateActiveStates(), q(y.dom, "ln-editor:focus", { target: y.dom });
    }, this._onBlur = function() {
      y._detachSelection(), y._syncToTextarea(), q(y.dom, "ln-editor:blur", { target: y.dom });
    }, this._onTextareaInput = function() {
      y._surface.innerHTML !== y._textarea.value && (y._surface.innerHTML = y._textarea.value, q(y.dom, "ln-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      }));
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), v && (v.addEventListener("mousedown", this._onMousedownToolbar), v.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(S) {
      const b = S.detail && S.detail.html;
      b !== void 0 && (y._surface.innerHTML = b, y._syncToTextarea(), q(y.dom, "ln-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      }));
    }, _.addEventListener("ln-editor:set-content", this._onSetContent);
    const A = this._textarea.form;
    return A && (this._onFormReset = function() {
      setTimeout(function() {
        y._surface.innerHTML = y._textarea.value, q(_, "ln-editor:changed", {
          html: y._textarea.value,
          target: _
        });
      }, 0);
    }, A.addEventListener("reset", this._onFormReset)), this;
  }
  o.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, o.prototype._execAction = function(_) {
    if (!(!_ || j(this.dom, "ln-editor:before-change", {
      action: _,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), f[_])
        document.execCommand(f[_], !1, null);
      else if (d[_]) {
        const T = d[_], C = h(this._surface);
        C && C.toLowerCase() === T ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + T + ">");
      } else s[_] ? document.execCommand(s[_], !1, null) : _ === "link" ? i(this) : _ === "unlink" ? document.execCommand("unlink", !1, null) : _ === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, o.prototype._updateActiveStates = function() {
    const _ = this.dom.querySelector('[role="toolbar"]');
    if (!_) return;
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return;
    const T = y.anchorNode;
    if (!T || !this._surface.contains(T)) return;
    const C = _.querySelectorAll("[data-ln-editor-action]");
    for (let x = 0; x < C.length; x++) {
      const v = C[x], A = v.getAttribute("data-ln-editor-action");
      let S = !1;
      if (f[A])
        try {
          S = document.queryCommandState(f[A]);
        } catch {
        }
      else if (d[A]) {
        const b = h(this._surface);
        S = b && b.toLowerCase() === d[A];
      } else if (s[A])
        try {
          S = document.queryCommandState(s[A]);
        } catch {
        }
      else A === "link" && (S = !!p(y.anchorNode, "A", this._surface));
      if (a(A)) {
        const b = String(S);
        v.getAttribute("aria-pressed") !== b && v.setAttribute("aria-pressed", b);
      }
      S ? v.classList.contains("ln-editor-active") || v.classList.add("ln-editor-active") : v.classList.contains("ln-editor-active") && v.classList.remove("ln-editor-active");
    }
  }, o.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, o.prototype.setHTML = function(_) {
    this._surface && (this._surface.innerHTML = _, this._syncToTextarea(), q(this.dom, "ln-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const _ = this.dom.querySelector('[role="toolbar"]');
    _ && (_.removeEventListener("mousedown", this._onMousedownToolbar), _.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ln-editor:set-content", this._onSetContent);
    const y = this._textarea ? this._textarea.form : null;
    if (y && this._onFormReset && y.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ln-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const T = this.dom.querySelector(".ln-editor__link-popover");
      T && T.remove();
    }
    delete this.dom[e];
  };
  function h(_) {
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return null;
    let T = y.anchorNode;
    if (!T) return null;
    for (; T && T !== _; ) {
      if (T.nodeType === 1) {
        const C = T.tagName;
        if (C === "H2" || C === "H3" || C === "H4" || C === "BLOCKQUOTE" || C === "PRE" || C === "P")
          return C;
      }
      T = T.parentNode;
    }
    return null;
  }
  function p(_, y, T) {
    for (; _ && _ !== T; ) {
      if (_.nodeType === 1 && _.tagName === y)
        return _;
      _ = _.parentNode;
    }
    return null;
  }
  function g(_, y) {
    y.preventDefault();
    let T = "";
    if (y.clipboardData && (T = y.clipboardData.getData("text/html"), !T)) {
      const x = y.clipboardData.getData("text/plain");
      x && (T = x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), T = "<p>" + T + "</p>");
    }
    if (!T) return;
    const C = m(T);
    C && document.execCommand("insertHTML", !1, C);
  }
  function m(_) {
    const y = document.createElement("div");
    return y.innerHTML = _, u(y), y.innerHTML;
  }
  function u(_) {
    const y = Array.from(_.childNodes);
    for (let T = 0; T < y.length; T++) {
      const C = y[T];
      if (C.nodeType !== 3) {
        if (C.nodeType !== 1) {
          _.removeChild(C);
          continue;
        }
        if (l[C.tagName]) {
          const x = Array.from(C.attributes);
          for (let v = 0; v < x.length; v++) {
            const A = x[v].name;
            if (C.tagName === "A" && A === "href") {
              const S = C.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(S) || C.removeAttribute("href");
            } else
              C.removeAttribute(A);
          }
          C.tagName === "A" && C.setAttribute("rel", "noopener noreferrer"), u(C);
        } else {
          for (; C.firstChild; )
            _.insertBefore(C.firstChild, C);
          _.removeChild(C);
        }
      }
    }
  }
  function r(_, y) {
    if (!(y.ctrlKey || y.metaKey)) return;
    let T = null;
    switch (y.key.toLowerCase()) {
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
    T && (y.preventDefault(), _._execAction(T));
  }
  function i(_) {
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return;
    const T = p(y.anchorNode, "A", _._surface), C = y.getRangeAt(0).cloneRange();
    _._closeLinkPopover && _._closeLinkPopover();
    const x = ot(_.dom, "ln-editor-link-popover", "ln-editor");
    if (!x) return;
    const v = x.firstElementChild;
    if (!v) return;
    const A = v.querySelector('input[type="url"]'), S = v.querySelector('[data-ln-editor-action="confirm-link"]'), b = v.querySelector('[data-ln-editor-action="cancel-link"]');
    T && (A.value = T.getAttribute("href") || "");
    const w = _.dom.querySelector('[role="toolbar"]');
    w ? w.after(v) : _.dom.insertBefore(v, _._surface), A.focus();
    function E() {
      const F = window.getSelection();
      F.removeAllRanges(), F.addRange(C);
    }
    function k() {
      document.removeEventListener("mousedown", M), _._closeLinkPopover = null, v.remove();
    }
    function I() {
      const F = A.value.trim();
      if (k(), E(), _._surface.focus(), F)
        if (T)
          T.setAttribute("href", F), T.setAttribute("rel", "noopener noreferrer"), _._syncToTextarea(), q(_.dom, "ln-editor:changed", {
            html: _._textarea.value,
            target: _.dom
          });
        else {
          document.execCommand("createLink", !1, F);
          const B = window.getSelection();
          if (B && B.anchorNode) {
            const z = p(B.anchorNode, "A", _._surface);
            z && (z.setAttribute("rel", "noopener noreferrer"), _._syncToTextarea());
          }
        }
      else T && document.execCommand("unlink", !1, null);
    }
    function R() {
      k(), E(), _._surface.focus();
    }
    function D() {
      k();
    }
    function M(F) {
      const B = _.dom.contains(F.target) && F.target.closest('[data-ln-editor-action="link"]');
      !v.contains(F.target) && !B && D();
    }
    _._closeLinkPopover = k, S.addEventListener("click", I), b.addEventListener("click", R), A.addEventListener("keydown", function(F) {
      F.key === "Enter" ? (F.preventDefault(), I()) : F.key === "Escape" && (F.preventDefault(), R());
    }), document.addEventListener("mousedown", M);
  }
  U(t, e, o, "ln-editor", {
    attributes: n
  });
})();
(function() {
  const t = "lnFill";
  if (window[t] !== void 0) return;
  const e = { lnFillForm: !0, lnFillStore: !0 };
  function n(f) {
    const d = {}, s = f.dataset;
    for (const c in s) {
      if (!c.startsWith("lnFill") || e[c]) continue;
      const a = c.slice(6);
      a && (d[a.charAt(0).toLowerCase() + a.slice(1)] = s[c]);
    }
    return d;
  }
  function l(f, d) {
    const s = window.CSS && CSS.escape ? CSS.escape(d) : d, c = document.querySelectorAll('[data-ln-fill-id="' + s + '"]');
    if (c.length === 0) return null;
    for (let a = 0; a < c.length; a++) {
      const o = c[a].getAttribute("data-ln-fill-form");
      if (o) {
        const h = document.getElementById(o);
        if (h && f.contains(h)) return c[a];
      }
    }
    return c[0];
  }
  document.addEventListener("click", function(f) {
    if (f.ctrlKey || f.metaKey || f.button === 1) return;
    const d = f.target.closest("[data-ln-fill-form]");
    if (!d) return;
    const s = d.getAttribute("data-ln-fill-form"), c = document.getElementById(s);
    if (!c) return;
    const a = n(d), o = Object.keys(a).length > 0;
    window.lnCore.lnFill(c, o ? a : null);
  }), document.addEventListener("ln-fill:request", function(f) {
    const d = f.detail;
    if (!d) return;
    const s = f.target, c = d.id;
    if (c == null) {
      window.lnCore.lnFill(s, null);
      return;
    }
    const a = l(s, c);
    if (!a) return;
    const o = n(a);
    window.lnCore.lnFill(s, o);
  }), window[t] = !0;
})();
function zo(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", l = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${l}+`, "g"), n).replace(new RegExp(`^${l}+|${l}+$`, "g"), "");
}
(function() {
  const t = "data-ln-slug-from", e = "lnSlug";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-slug-from": { prop: "sourceName", type: "string", read: $, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, l = X(n), f = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(s) {
    if (s.tagName !== "INPUT")
      return console.warn("[ln-slug] Can only be applied to <input>, got:", s.tagName), this;
    const c = s.form;
    if (!c)
      return console.warn("[ln-slug] Slug input is not inside a <form>:", s), this;
    Q(this, s, l);
    const a = c.elements[this.sourceName];
    if (!a)
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" not found in form:', s), this;
    if (typeof a.addEventListener != "function")
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', s), this;
    this.dom = s, this.form = c, this.source = a, this._pristine = s.value === "", this._mirroring = !1;
    const o = this;
    return on(s, f, {
      get: function() {
        return f.get.call(s);
      },
      set: function(h) {
        f.set.call(s, h), o._mirroring || (o._pristine = h === "" || h === null || h === void 0);
      }
    }), this._onSource = function() {
      o._pristine && o._mirror();
    }, this._onSlug = function() {
      o._mirroring || (o._pristine = o.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        o._pristine = o.dom.value === "";
      }, 0);
    }, a.addEventListener("input", this._onSource), s.addEventListener("input", this._onSlug), c.addEventListener("reset", this._onFormReset), this._pristine && a.value && a.value.trim() !== "" && this._mirror(), this;
  }
  d.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = zo(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", f), delete this.dom[e]);
  }, U(t, e, d, "ln-slug", {
    attributes: n
  });
})();
function Ko(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), l = t.getTime(), f = Math.floor((l - n) / 1e3), d = Math.abs(f);
  return d < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : d < 60 ? { value: f, unit: "second", isOlderThanMonth: !1 } : d < 3600 ? { value: Math.round(f / 60), unit: "minute", isOlderThanMonth: !1 } : d < 86400 ? { value: Math.round(f / 3600), unit: "hour", isOlderThanMonth: !1 } : d < 604800 ? { value: Math.round(f / 86400), unit: "day", isOlderThanMonth: !1 } : d < 2592e3 ? { value: Math.round(f / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(f / 2592e3), unit: "month", isOlderThanMonth: !0 };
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
  }, l = {}, f = {};
  function d(w) {
    return w.getAttribute("data-ln-time-locale") || tt(w);
  }
  function s(w, E) {
    const k = (w || "") + "|" + JSON.stringify(E);
    return l[k] || (l[k] = new Intl.DateTimeFormat(w, E)), l[k];
  }
  function c(w) {
    const E = w || "";
    return f[E] || (f[E] = new Intl.RelativeTimeFormat(w, { numeric: "auto", style: "narrow" })), f[E];
  }
  const a = /* @__PURE__ */ new Set();
  let o = null;
  function h() {
    o || (o = setInterval(g, 6e4));
  }
  function p() {
    o && (clearInterval(o), o = null);
  }
  function g() {
    for (const w of a) {
      if (!document.body.contains(w.dom)) {
        a.delete(w);
        continue;
      }
      y(w);
    }
    a.size === 0 && p();
  }
  function m(w, E) {
    const k = Lt(E), I = (E || "").toLowerCase().split("-")[0], R = s(E, he("full", w)), D = R.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && D !== I && k.monthsLong) {
      const M = k.monthsLong[w.getMonth()], F = w.getDate(), B = w.getFullYear(), z = String(w.getHours()).padStart(2, "0"), K = String(w.getMinutes()).padStart(2, "0");
      return `${F} ${M} ${B}, ${z}:${K}`;
    }
    return R.format(w);
  }
  function u(w, E) {
    const k = he("short", w), I = Lt(E), R = (E || "").toLowerCase().split("-")[0], D = s(E, k), M = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (I && M !== R && I.monthsShort) {
      const F = I.monthsShort[w.getMonth()], B = w.getDate(), z = k.year ? " " + w.getFullYear() : "";
      return `${B} ${F}${z}`;
    }
    return D.format(w);
  }
  function r(w, E) {
    return s(E, he("date", w)).format(w);
  }
  function i(w, E) {
    return s(E, he("time", w)).format(w);
  }
  function _(w, E) {
    const k = Ko(w);
    return k.isOlderThanMonth ? u(w, E) : c(E).format(k.value, k.unit);
  }
  function y(w) {
    const E = w.dom.getAttribute("datetime");
    if (!E) return;
    const k = at(E);
    if (!k) return;
    const I = w.dom.getAttribute(t) || "short", R = d(w.dom);
    let D;
    switch (I) {
      case "relative":
        D = _(k, R);
        break;
      case "full":
        D = m(k, R);
        break;
      case "date":
        D = r(k, R);
        break;
      case "time":
        D = i(k, R);
        break;
      default:
        D = u(k, R);
        break;
    }
    w._formattedText = D, w.dom.textContent !== D && (w.dom.textContent = D), I !== "full" && (w.dom.title = m(k, R));
  }
  const T = /* @__PURE__ */ new Set();
  let C = !1;
  function x() {
    jt(), !C && (C = !0, document.addEventListener("ln-core:locale-change", function() {
      T.forEach(function(w) {
        y(w);
      });
    }));
  }
  function v(w) {
    return this.dom = w, T.add(this), x(), y(this), w.getAttribute(t) === "relative" && (a.add(this), h()), this;
  }
  v.prototype.render = function() {
    y(this);
  }, v.prototype.destroy = function() {
    T.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), a.delete(this), a.size === 0 && p(), delete this.dom[e];
  };
  function A(w) {
    const E = w[e];
    if (!E) return;
    w.getAttribute(t) === "relative" ? (a.add(E), h()) : (a.delete(E), a.size === 0 && p()), y(E);
  }
  function S(w) {
    w.nodeType === 1 && w.hasAttribute && w.hasAttribute(t) && w[e] && y(w[e]);
  }
  function b(w) {
    const E = w[e];
    E && w.textContent !== E._formattedText && y(E);
  }
  U(t, e, v, "ln-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: A,
    onSubtreeChange: b,
    onInit: S
  });
})();
function jo(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: l, direction: f } = e, d = f === "desc", s = t.map((a) => a ? a[l] : void 0), c = we(s);
  return [...t].sort((a, o) => {
    const h = a ? a[l] : void 0, p = o ? o[l] : void 0, g = Ae(h, p, c, n);
    return d ? -g : g;
  });
}
function Zi(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((l) => Array.isArray(e[l]) && e[l].length > 0);
  return n.length ? t.filter((l) => l ? n.every((f) => gn(l[f], e[f])) : !1) : t;
}
function Wo(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const l = $e(e);
  return l.length ? t.filter((f) => f ? l.every(
    (d) => n.some((s) => {
      const c = f[s];
      return c != null && ki(String(c), [d]);
    })
  ) : !1) : t;
}
function Vo(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const l = t.map((d) => d && d[e] != null ? parseFloat(d[e]) : NaN).filter((d) => Number.isFinite(d)), f = l.reduce((d, s) => d + s, 0);
  return n === "sum" ? f : n === "avg" && l.length ? f / l.length : 0;
}
function $o(t, e = {}, n = [], l) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const f = t.length;
  let d = t;
  e.filters && (d = Zi(d, e.filters)), e.search && (d = Wo(d, e.search, n));
  const s = d.length;
  if (e.sort && (d = jo(d, e.sort, l)), e.offset || e.limit) {
    const c = e.offset || 0, a = e.limit || d.length;
    d = d.slice(c, c + a);
  }
  return { records: d, total: f, filtered: s };
}
function Go(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const l = { ...n };
    for (const [f, d] of Object.entries(e))
      if (typeof d == "function")
        try {
          l[f] = d(n);
        } catch {
          l[f] = void 0;
        }
    return l;
  });
}
function Qo(t, e, n, l = "_meta") {
  if (!Array.isArray(t) || !t.includes(l)) return !0;
  for (const f of Object.keys(e || {})) {
    if (!t.includes(f)) return !0;
    const d = e[f] && e[f].indexes || [], s = n && n[f] || [];
    if (d.some((c) => !s.includes(c))) return !0;
  }
  return !1;
}
function Xo(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function Yo(t) {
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
  function n(L, O, N) {
    const H = L.getAttribute(O);
    if (H === "never" || H === "-1") return -1;
    const P = parseInt(H, 10);
    return isNaN(P) ? N : P;
  }
  const l = {
    "data-ln-data-store": { type: "marker", effect: wn, description: "Identifies the element as a data-store definition container" },
    "data-ln-data-store-indexes": { type: "list", effect: wn, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ln-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ln-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ln-data-store-search-fields": { prop: "_searchFields", type: "list", read: cn, description: "Record fields to index for client-side search" },
    "data-ln-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Ct, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ln-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, f = X(l), d = "ln_app_cache", s = "_meta", c = "1.0";
  let a = null, o = null;
  const h = {};
  function p(L) {
    L && L.name === "QuotaExceededError" && q(document, "ln-data-store:quota-exceeded", { error: L });
  }
  function g() {
    const L = {};
    for (const O of document.querySelectorAll(`[${t}]`)) {
      const N = O.id;
      if (N) {
        const H = O.getAttribute("data-ln-data-store-indexes") || "";
        L[N] = {
          indexes: H.split(",").map((P) => P.trim()).filter(Boolean)
        };
      }
    }
    return L;
  }
  function m() {
    return o || (o = new Promise((L) => {
      if (typeof indexedDB > "u")
        return console.warn("[ln-data-store] IndexedDB is not available in this environment"), L(null);
      const O = g(), N = Object.keys(O), H = indexedDB.open(d);
      H.onerror = () => {
        console.warn("[ln-data-store] IndexedDB open failed"), L(null);
      }, H.onsuccess = (P) => {
        const V = P.target.result, G = Array.from(V.objectStoreNames), Z = N.filter((gt) => G.includes(gt));
        let lt = {};
        if (Z.length > 0) {
          const gt = V.transaction(Z, "readonly");
          for (const mt of Z)
            lt[mt] = Array.from(gt.objectStore(mt).indexNames);
        }
        if (!Qo(G, O, lt, s))
          return u(V), a = V, L(V);
        const lr = V.version;
        V.close();
        const le = indexedDB.open(d, lr + 1);
        let Mt = !1, Nt = null;
        le.onblocked = () => {
          console.warn("[ln-data-store] Database upgrade blocked — waiting for other tabs to close connection"), q(document, "ln-data-store:blocked", { db: d }), Nt || (Nt = setTimeout(() => {
            Mt || (console.warn("[ln-data-store] Database upgrade timed out while blocked"), Mt = !0, o = null, L(null));
          }, 5e3));
        }, le.onerror = () => {
          Mt || (Nt && clearTimeout(Nt), Mt = !0, o = null, console.warn("[ln-data-store] Database upgrade failed"), L(null));
        }, le.onupgradeneeded = (gt) => {
          const mt = gt.target.result, cr = gt.target.transaction;
          mt.objectStoreNames.contains(s) || mt.createObjectStore(s, { keyPath: "key" });
          for (const Vt of N)
            if (mt.objectStoreNames.contains(Vt)) {
              const ce = cr.objectStore(Vt);
              for (const Ft of O[Vt].indexes)
                ce.indexNames.contains(Ft) || ce.createIndex(Ft, Ft, { unique: !1 });
            } else {
              const ce = mt.createObjectStore(Vt, { keyPath: "id" });
              for (const Ft of O[Vt].indexes)
                ce.createIndex(Ft, Ft, { unique: !1 });
            }
        }, le.onsuccess = (gt) => {
          if (Mt) {
            gt.target.result && gt.target.result.close();
            return;
          }
          Nt && clearTimeout(Nt), Mt = !0;
          const mt = gt.target.result;
          u(mt), a = mt, L(mt);
        };
      };
    }), o);
  }
  function u(L) {
    L.onversionchange = () => {
      L.close(), a = null, o = null;
    };
  }
  function r() {
    return a ? Promise.resolve(a) : (o = null, m());
  }
  async function i(L) {
    if (!Pt() || !L) return L;
    const O = { ...L }, N = O.id, H = await qr(O);
    return !H || !H.encrypted ? L : {
      ...H,
      id: N
    };
  }
  async function _(L) {
    return !L || !L.encrypted || !Pt() ? L : Rr(L, { silent: !0 });
  }
  const y = (L, O) => r().then((N) => N ? N.transaction(L, O).objectStore(L) : null);
  function T(L) {
    return new Promise((O, N) => {
      L.onsuccess = () => O(L.result), L.onerror = () => {
        p(L.error), N(L.error);
      };
    });
  }
  const C = (L) => y(L, "readonly").then((O) => O ? T(O.getAll()) : []).then((O) => Pt() ? Promise.all(O.map((N) => _(N))) : O), x = (L) => {
    if (typeof L == "string" && L.trim() !== "" && !isNaN(Number(L))) return Number(L);
    if (typeof L == "number") return String(L);
  }, v = (L, O) => y(L, "readonly").then((N) => N ? T(N.get(O)).then((H) => {
    if (H !== void 0) return H;
    const P = x(O);
    return P === void 0 ? null : T(N.get(P));
  }) : null).then((N) => N ? _(N) : null), A = (L, O) => (Pt() ? i(O) : Promise.resolve(O)).then((H) => y(L, "readwrite").then((P) => P ? T(P.put(H)) : null)), S = (L, O) => y(L, "readwrite").then((N) => N ? T(N.delete(O)).then(() => {
    if (typeof O == "string" && O.trim() !== "" && !isNaN(Number(O)))
      return T(N.delete(Number(O)));
    if (typeof O == "number")
      return T(N.delete(String(O)));
  }) : null), b = (L) => y(L, "readwrite").then((O) => O ? T(O.clear()) : null), w = (L) => y(L, "readonly").then((O) => O ? T(O.count()) : 0), E = (L) => y(s, "readonly").then((O) => O ? T(O.get(L)) : null), k = (L, O) => y(s, "readwrite").then((N) => {
    if (N)
      return O.key = L, T(N.put(O));
  });
  function I(L) {
    return this.dom = L, this._name = L.id, this._name || console.warn("[ln-data-store] missing id — the store cannot be addressed", L), Q(this, L, f), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._mutationChain = Promise.resolve(), h[this._name] = this, R(this), this.ready = nt(this), this;
  }
  function R(L) {
    L._handlers = {
      create: (O) => D(L, "create", O.detail, () => F(L, O.detail)),
      update: (O) => D(L, "update", O.detail, () => B(L, O.detail)),
      delete: (O) => D(L, "delete", O.detail, () => z(L, O.detail)),
      "bulk-delete": (O) => D(L, "bulk-delete", O.detail, () => K(L, O.detail)),
      "sync-failed": (O) => {
        L.isSyncing = !1, q(L.dom, "ln-data-store:sync-error", {
          store: L._name,
          error: O.detail && O.detail.error,
          status: O.detail && O.detail.status
        });
      }
    };
    for (const [O, N] of Object.entries(L._handlers))
      L.dom.addEventListener(`ln-data-store:request-${O}`, N);
  }
  function D(L, O, N, H) {
    const P = N && N.requestId;
    return L._mutationChain = L._mutationChain.then(() => L.ready).then(() => L._population).then(() => {
      if (L.initializationError) throw L.initializationError;
      return H();
    }).catch((V) => W(L, O, P, V)), L._mutationChain;
  }
  function M(L) {
    return w(L._name).then((O) => (L.totalCount = O, L.hasCache = !0, L.isLoaded = !0, L.canServe = !0, k(L._name, {
      schema_version: c,
      last_synced_at: L.lastSyncedAt,
      has_cache: !0,
      record_count: L.totalCount
    })));
  }
  function F(L, { tempId: O, data: N = {}, requestId: H } = {}) {
    const P = { ...N, id: O };
    return A(L._name, P).then(() => M(L)).then(() => {
      q(L.dom, "ln-data-store:created", { store: L._name, record: P, tempId: O, requestId: H });
    });
  }
  function B(L, { id: O, data: N = {}, requestId: H } = {}) {
    return v(L._name, O).then((P) => {
      if (!P) throw new Error(`Record not found: ${O}`);
      const V = P.id, G = { ...P, ...N, id: V }, Z = N.id, lt = Z !== void 0 && Z !== V;
      return (lt ? ae(L._name, V, { ...G, id: Z }) : A(L._name, G)).then(() => M(L)).then(() => {
        q(L.dom, "ln-data-store:updated", { store: L._name, record: lt ? { ...G, id: Z } : G, previous: P, requestId: H });
      });
    });
  }
  function z(L, { id: O, requestId: N } = {}) {
    return v(L._name, O).then((H) => {
      if (!H) {
        q(L.dom, "ln-data-store:deleted", { store: L._name, id: O, requestId: N, missing: !0 });
        return;
      }
      const P = H.id;
      return S(L._name, P).then(() => M(L)).then(() => {
        q(L.dom, "ln-data-store:deleted", { store: L._name, id: P, requestId: N });
      });
    });
  }
  function K(L, { ids: O = [], requestId: N } = {}) {
    return O.length ? Promise.all(O.map((H) => v(L._name, H))).then((H) => {
      const P = H.filter(Boolean).map((V) => V.id);
      return pt(L._name, P).then(() => M(L)).then(() => {
        q(L.dom, "ln-data-store:deleted", { store: L._name, ids: P, requestId: N });
      });
    }) : (q(L.dom, "ln-data-store:deleted", { store: L._name, ids: [], requestId: N }), Promise.resolve());
  }
  function W(L, O, N, H) {
    console.error("[ln-data-store] " + O + " failed:", H), q(L.dom, "ln-data-store:mutation-error", {
      store: L._name,
      action: O,
      requestId: N,
      error: H
    });
  }
  function et(L) {
    let O = null;
    const N = L.dom.getAttribute("data-ln-data-store-seed");
    if (N && (O = document.getElementById(N), !O))
      try {
        O = document.querySelector(N);
      } catch {
      }
    return O || (O = L.dom.querySelector('script[type="application/json"]') || L.dom.querySelector("script")), O && O.textContent ? Yo(O.textContent) : null;
  }
  function nt(L) {
    const O = et(L);
    return L._seedRecords = O, L._population = Promise.resolve(), O ? (L.lastSyncedAt = Math.floor(Date.now() / 1e3), L.totalCount = O.length, L.hasCache = !0, L.isLoaded = !0, L.canServe = !0, L.isInitialized = !0, setTimeout(() => {
      q(L.dom, "ln-data-store:ready", { store: L._name, count: L.totalCount, source: "seed" }), q(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !0, lastSyncedAt: L.lastSyncedAt, count: L.totalCount, source: "seed" });
    }, 0), L._population = Y(L, O), L._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : m().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return E(L._name);
    }).then((N) => {
      if (L.initializationError = null, N && N.schema_version === c)
        L.lastSyncedAt = N.last_synced_at || null, L.totalCount = N.record_count || 0, L.hasCache = N.has_cache === !0 || L.totalCount > 0, L.hasCache && (L.isLoaded = !0, L.canServe = !0, q(L.dom, "ln-data-store:ready", { store: L._name, count: L.totalCount, source: "cache" })), L.isInitialized = !0, q(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: L.hasCache, lastSyncedAt: L.lastSyncedAt, count: L.totalCount });
      else {
        if (N && N.schema_version !== c)
          return b(L._name).then(() => k(L._name, { schema_version: c, last_synced_at: null, has_cache: !1, record_count: 0 })).then(() => {
            L.isInitialized = !0, L.hasCache = !1, q(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !1, lastSyncedAt: null, count: 0 });
          });
        L.isInitialized = !0, L.hasCache = !1, q(L.dom, "ln-data-store:initialized", { store: L._name, hasCache: !1, lastSyncedAt: null, count: 0 });
      }
    }).catch((N) => (L.isInitialized = !0, L.isLoaded = !1, L.canServe = !1, L.hasCache = !1, L.isSyncing = !1, L.initializationError = N, q(L.dom, "ln-data-store:initialization-error", { store: L._name, error: N }), { ok: !1, error: N }));
  }
  function Y(L, O) {
    return m().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return b(L._name).then(() => it(L._name, O)).then(() => k(L._name, {
        schema_version: c,
        last_synced_at: L.lastSyncedAt,
        has_cache: !0,
        record_count: L.totalCount
      }));
    }).then(() => {
      L._seedRecords = null;
    });
  }
  function J(L) {
    L.isSyncing = !0, q(L.dom, "ln-data-store:request-remote-sync", { since: L.lastSyncedAt });
  }
  function it(L, O) {
    return r().then((N) => N ? (Pt() ? Promise.all(O.map((P) => i(P))) : Promise.resolve(O)).then((P) => new Promise((V, G) => {
      const Z = N.transaction(L, "readwrite"), lt = Z.objectStore(L);
      P.forEach((Ot) => lt.put(Ot)), Z.oncomplete = () => V(), Z.onerror = () => {
        p(Z.error), G(Z.error);
      };
    })) : void 0);
  }
  function pt(L, O) {
    return r().then((N) => {
      if (N)
        return new Promise((H, P) => {
          const V = N.transaction(L, "readwrite"), G = V.objectStore(L);
          O.forEach((Z) => {
            G.delete(Z), typeof Z == "string" && Z.trim() !== "" && !isNaN(Number(Z)) ? G.delete(Number(Z)) : typeof Z == "number" && G.delete(String(Z));
          }), V.oncomplete = () => H(), V.onerror = () => P(V.error);
        });
    });
  }
  function ae(L, O, N) {
    return (Pt() ? i(N) : Promise.resolve(N)).then((P) => r().then((V) => {
      if (V)
        return new Promise((G, Z) => {
          const lt = V.transaction(L, "readwrite"), Ot = lt.objectStore(L);
          Ot.put(P), Ot.delete(O), lt.oncomplete = () => G(), lt.onerror = () => {
            p(lt.error), Z(lt.error);
          };
        });
    }));
  }
  const Wt = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function ir(L, O, N) {
    return Vo(L, O, N);
  }
  function Se(L, O) {
    return Go(O, L.presenters && L.presenters.computed);
  }
  function rr(L, O, N) {
    return $o(O, N, L._searchFields, Wt);
  }
  const Te = (L) => L._seedRecords ? Promise.resolve(L._seedRecords) : C(L._name), or = (L, O) => {
    if (!L._seedRecords) return v(L._name, O);
    const N = x(O), H = L._seedRecords.find((P) => P.id === O) || (N === void 0 ? null : L._seedRecords.find((P) => P.id === N));
    return Promise.resolve(H || null);
  };
  function vn(L) {
    L._seedRecords = null, L._population = Promise.resolve();
  }
  I.prototype.getAll = function(L = {}) {
    const O = this;
    return Te(O).then((N) => {
      const H = rr(O, N, L);
      return {
        data: Se(O, H.records),
        total: H.total,
        filtered: H.filtered
      };
    });
  }, I.prototype.getById = function(L) {
    return or(this, L).then((O) => O ? Se(this, [O])[0] : null);
  }, I.prototype.count = function(L) {
    return !(L && Object.keys(L).length > 0) && !this._seedRecords ? w(this._name) : Te(this).then((N) => Zi(N, L).length);
  }, I.prototype.aggregate = function(L, O) {
    return Te(this).then((N) => ir(N, L, O));
  }, I.prototype.setPresenters = function(L) {
    this.presenters = L;
  }, Object.defineProperty(I.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), I.prototype.applySync = function(L, O, N, H) {
    H = H || {};
    const P = this;
    let V = P._population.then(() => r()).then((G) => {
      if (!G) throw new Error("IndexedDB unavailable");
    });
    return L.length > 0 && (V = V.then(() => it(P._name, L))), O.length > 0 && (V = V.then(() => pt(P._name, O))), V.then(() => w(P._name)).then((G) => (P.totalCount = H.total !== void 0 ? H.total : G, P.hasCache = !0, k(P._name, {
      schema_version: c,
      last_synced_at: N,
      has_cache: !0,
      record_count: P.totalCount
    }))).then(() => {
      const G = !P.isLoaded;
      return P.isLoaded = !0, P.canServe = !0, P.isSyncing = !1, P.lastSyncedAt = N, G ? (q(P.dom, "ln-data-store:loaded", { store: P._name, count: P.totalCount, meta: H }), q(P.dom, "ln-data-store:ready", { store: P._name, count: P.totalCount, source: "server", meta: H })) : q(P.dom, "ln-data-store:synced", {
        store: P._name,
        added: L.length,
        deleted: O.length,
        changed: !0,
        meta: H
      }), { ok: !0 };
    }).catch((G) => {
      P.isSyncing = !1;
      const Z = G && G.message ? G.message : String(G);
      return console.error("[ln-data-store] applySync failed:", G), q(P.dom, "ln-data-store:sync-error", {
        store: P._name,
        error: Z
      }), Xo(G);
    });
  }, I.prototype.applyQuery = function(L, O) {
    O = O || {};
    const N = this;
    let H = N._population.catch(() => {
    });
    return L.length > 0 && (H = H.then(() => it(N._name, L))), H.then(() => w(N._name)).then((P) => (N.totalCount = O.total !== void 0 ? O.total : P, L.length > 0 && (N.canServe = !0), Se(N, L))).catch((P) => (console.error("[ln-data-store] applyQuery failed:", P), []));
  }, I.prototype.forceSync = function() {
    this.isSyncing || J(this);
  }, I.prototype.fullReload = function() {
    const L = this;
    return L._population.catch(() => {
    }).then(() => b(L._name)).then(() => k(L._name, {
      schema_version: c,
      last_synced_at: null,
      has_cache: !1,
      record_count: 0
    })).then(() => {
      vn(L), L.isLoaded = !1, L.hasCache = !1, L.lastSyncedAt = null, L.totalCount = 0, J(L);
    });
  }, I.prototype.destroy = function() {
    if (this._handlers) {
      for (const [L, O] of Object.entries(this._handlers))
        this.dom.removeEventListener(`ln-data-store:request-${L}`, O);
      this._handlers = null;
    }
    delete h[this._name], delete this.dom[e];
  };
  function sr() {
    return Promise.all(Object.values(h).map((L) => L._population.catch(() => {
    }))).then(() => r()).then((L) => {
      if (!L) return;
      const O = Array.from(L.objectStoreNames);
      return new Promise((N, H) => {
        const P = L.transaction(O, "readwrite");
        O.forEach((V) => P.objectStore(V).clear()), P.oncomplete = () => N(), P.onerror = () => H(P.error);
      });
    }).then(() => {
      Object.values(h).forEach((L) => {
        vn(L), L.isLoaded = !1, L.canServe = !1, L.isInitialized = !1, L.initializationError = null, L.hasCache = !1, L.isSyncing = !1, L.lastSyncedAt = null, L.totalCount = 0;
      });
    });
  }
  const ar = "data-ln-data-store-frozen";
  function wn(L, O) {
    L.setAttribute(ar, O);
  }
  U(t, e, I, "ln-data-store", {
    attributes: l
  }), window[e].clearAll = sr, window[e].init = window[e], window[e].setStorageKey = Ln, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.setStorageKey = Ln);
})();
const Jo = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function kt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const l = String(e);
    return n === 0 ? l.replace(/\/+$/, "") : l.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function Zo(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, Jo);
  if (e && typeof e == "object")
    for (const f in e)
      e[f] !== void 0 && e[f] !== null && e[f] !== "" && (n[f] = e[f]);
  const l = new URLSearchParams();
  return t.search && l.append(n.search, t.search), t.offset != null && l.append(n.offset, t.offset), t.limit != null && l.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (l.append(n.sortField, t.sort.field), l.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((f) => {
    const d = t.filters[f];
    Array.isArray(d) && d.length > 0 && l.append(f, d.join(","));
  }), l.toString();
}
function ts(t, e, n) {
  let l = kt(t, e);
  return n && (l += (l.indexOf("?") !== -1 ? "&" : "?") + n), l;
}
function Vn(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ln-api-connector", e = "lnApiConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  function l(m) {
    const u = m[e];
    u && u.refreshConfig();
  }
  function f(m) {
    return m.getAttribute("data-ln-api-path") || m.getAttribute("data-ln-api-endpoint") || "";
  }
  const d = {
    "data-ln-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ln-api-base-url": { prop: "baseUrl", read: $, type: "string", fallback: "", effect: l, description: "Base URL endpoint for API requests" },
    "data-ln-api-path": { prop: "path", read: f, type: "string", fallback: "", effect: l, description: "Resource path appended to base URL" },
    "data-ln-api-endpoint": { read: f, type: "string", fallback: "", effect: l, description: "Alias for data-ln-api-path" },
    "data-ln-api-headers": { prop: "rawHeaders", read: $, type: "json", fallback: null, effect: l, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ln-api-param-offset": { effect: l, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ln-api-param-limit": { effect: l, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ln-api-param-search": { effect: l, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ln-api-param-sort-field": { effect: l, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ln-api-param-sort-dir": { effect: l, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ln-api-connector-query-debounce": { effect: l, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, s = X(d);
  function c(m) {
    return m.ok ? m.status === 204 ? null : m.json() : m.json().catch(() => null).then((u) => {
      const r = new Error("HTTP " + m.status + ": " + m.statusText);
      throw r.status = m.status, r.data = u, r;
    });
  }
  const a = /* @__PURE__ */ new WeakMap();
  let o = 0;
  function h(m, u) {
    return !m || u == null ? m || "query" : (a.has(m) || a.set(m, ++o), "page:" + a.get(m) + ":" + u);
  }
  function p(m) {
    return this.dom = m, Q(this, m, s), m[e] = this, m[n] = this, this.namespace = "ln-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, g(this), this;
  }
  p.prototype.refreshConfig = function() {
    const m = this.dom;
    this.credentials = "same-origin", this.headers = ti(this.rawHeaders);
    const u = {}, r = m.getAttribute("data-ln-api-param-offset");
    r && (u.offset = r);
    const i = m.getAttribute("data-ln-api-param-limit");
    i && (u.limit = i);
    const _ = m.getAttribute("data-ln-api-param-search");
    _ && (u.search = _);
    const y = m.getAttribute("data-ln-api-param-sort-field");
    y && (u.sortField = y);
    const T = m.getAttribute("data-ln-api-param-sort-dir");
    T && (u.sortDir = T), this.paramKeys = u;
    const C = m.getAttribute("data-ln-api-connector-query-debounce");
    this.queryDebounce = C !== null ? +C : 200, q(this.dom, "ln-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, p.prototype._reqHeaders = function(m) {
    const u = Object.assign({}, this.headers);
    return !u.Accept && !u.accept && (u.Accept = "application/json"), !u["Content-Type"] && !u["content-type"] && (u["Content-Type"] = "application/json"), m && (u["X-Idempotency-Key"] = m), u;
  }, p.prototype.cancel = function(m) {
    return m && this._inflight.has(m) ? (this._inflight.get(m).abort(), this._inflight.delete(m), !0) : !1;
  }, p.prototype.fetchDelta = function(m, u) {
    const r = this;
    let i = kt(r.baseUrl, r.path);
    m != null && m !== "" && (i += (i.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(m));
    const _ = u || "sync";
    r._inflight.has(_) && r._inflight.get(_).abort();
    const y = new AbortController();
    return r._inflight.set(_, y), window.fetch(i, {
      method: "GET",
      headers: r._reqHeaders(),
      credentials: r.credentials,
      signal: y.signal
    }).then(c).finally(function() {
      r._inflight.get(_) === y && r._inflight.delete(_);
    });
  }, p.prototype.query = function(m, u) {
    const r = this, i = Zo(m, r.paramKeys), _ = ts(r.baseUrl, r.path, i), y = h(u, m && m.offset);
    r._inflight.has(y) && r._inflight.get(y).abort();
    const T = new AbortController();
    return r._inflight.set(y, T), window.fetch(_, {
      method: "GET",
      headers: r._reqHeaders(),
      credentials: r.credentials,
      signal: T.signal
    }).then(c).finally(function() {
      r._inflight.get(y) === T && r._inflight.delete(y);
    });
  }, p.prototype.create = function(m, u, r) {
    const i = this;
    return window.fetch(kt(i.baseUrl, u || i.path), {
      method: "POST",
      headers: i._reqHeaders(r),
      credentials: i.credentials,
      body: JSON.stringify(m)
    }).then(c);
  }, p.prototype.update = function(m, u, r, i, _) {
    const y = this;
    r != null && (u = Object.assign({}, u, { expected_version: r }));
    const T = i ? kt(y.baseUrl, i) : kt(y.baseUrl, y.path, m);
    return window.fetch(T, {
      method: "PUT",
      headers: y._reqHeaders(_),
      credentials: y.credentials,
      body: JSON.stringify(u)
    }).then(c);
  }, p.prototype.delete = function(m, u, r) {
    const i = this;
    return window.fetch(kt(i.baseUrl, u || i.path, m), {
      method: "DELETE",
      headers: i._reqHeaders(r),
      credentials: i.credentials
    }).then(c);
  }, p.prototype.bulkDelete = function(m, u, r) {
    const i = this;
    return window.fetch(kt(i.baseUrl, u || i.path, "bulk-delete"), {
      method: "DELETE",
      headers: i._reqHeaders(r),
      credentials: i.credentials,
      body: JSON.stringify({ ids: m })
    }).then(c);
  };
  function g(m) {
    m._handlers = {
      sync: function(u) {
        const r = u.detail || {}, i = r.meta && r.meta.targetEl ? r.meta.targetEl : null;
        m.fetchDelta(r.since, i).then(function(_) {
          q(m.dom, "ln-api-connector:fetched", { data: _, since: r.since, meta: r.meta || null });
        }).catch(function(_) {
          _ && _.name === "AbortError" || q(m.dom, "ln-api-connector:error", {
            action: "sync",
            error: _.message,
            status: _.status || 0,
            data: _.data || null,
            since: r.since,
            meta: r.meta || null
          });
        });
      },
      query: function(u) {
        const r = u.detail || {}, i = r.query || r, _ = r.meta && r.meta.targetEl ? r.meta.targetEl : null, y = h(_, i.offset), T = m.queryDebounce;
        function C(v, A, S) {
          m.query(A, S).then(function(b) {
            const w = b || {};
            q(m.dom, "ln-api-connector:fetched", {
              data: w.data || (Array.isArray(w) ? w : []),
              total: w.total,
              filtered: w.filtered,
              offset: A.offset,
              queryGen: A.queryGen,
              meta: v.meta || null
            });
          }).catch(function(b) {
            b && b.name === "AbortError" || q(m.dom, "ln-api-connector:error", {
              action: "query",
              error: b.message,
              status: b.status || 0,
              data: b.data || null,
              meta: v.meta || null
            });
          });
        }
        if (T === 0) {
          C(r, i, _);
          return;
        }
        m._queryTimers.has(y) && clearTimeout(m._queryTimers.get(y));
        const x = setTimeout(function() {
          m._queryTimers.delete(y), C(r, i, _);
        }, T);
        m._queryTimers.set(y, x);
      },
      cancel: function(u) {
        const r = u.detail || {}, i = r.meta && r.meta.targetEl ? r.meta.targetEl : r.targetEl || r.key;
        i && m.cancel(i);
      },
      create: function(u) {
        const r = u.detail || {};
        m.create(r.data, r.url, r.idempotencyKey).then(function(i) {
          const _ = Vn(i);
          q(m.dom, "ln-api-connector:created", {
            record: _.record,
            tempId: r.tempId,
            message: _.message,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || q(m.dom, "ln-api-connector:error", {
            action: "create",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            tempId: r.tempId,
            meta: r.meta || null
          });
        });
      },
      update: function(u) {
        const r = u.detail || {};
        m.update(r.id, r.data, r.expected_version, r.url, r.idempotencyKey).then(function(i) {
          const _ = Vn(i);
          q(m.dom, "ln-api-connector:updated", {
            record: _.record,
            id: r.id,
            message: _.message,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || q(m.dom, "ln-api-connector:error", {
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
      delete: function(u) {
        const r = u.detail || {};
        m.delete(r.id, r.url, r.idempotencyKey).then(function(i) {
          const _ = i && i.message ? i.message : null;
          q(m.dom, "ln-api-connector:deleted", {
            response: i,
            id: r.id,
            message: _,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || q(m.dom, "ln-api-connector:error", {
            action: "delete",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            id: r.id,
            meta: r.meta || null
          });
        });
      },
      bulkDelete: function(u) {
        const r = u.detail || {};
        m.bulkDelete(r.ids, r.url, r.idempotencyKey).then(function(i) {
          const _ = i && i.message ? i.message : null;
          q(m.dom, "ln-api-connector:bulk-deleted", {
            response: i,
            ids: r.ids,
            message: _,
            meta: r.meta || null
          });
        }).catch(function(i) {
          i && i.name === "AbortError" || q(m.dom, "ln-api-connector:error", {
            action: "bulk-delete",
            error: i.message,
            status: i.status || 0,
            data: i.data || null,
            ids: r.ids,
            meta: r.meta || null
          });
        });
      }
    }, m.dom.addEventListener("ln-api-connector:request-sync", m._handlers.sync), m.dom.addEventListener("ln-api-connector:request-query", m._handlers.query), m.dom.addEventListener("ln-api-connector:request-cancel", m._handlers.cancel), m.dom.addEventListener("ln-api-connector:request-create", m._handlers.create), m.dom.addEventListener("ln-api-connector:request-update", m._handlers.update), m.dom.addEventListener("ln-api-connector:request-delete", m._handlers.delete), m.dom.addEventListener("ln-api-connector:request-bulk-delete", m._handlers.bulkDelete);
  }
  p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const m = this;
    m._inflight && (m._inflight.forEach(function(u) {
      u.abort();
    }), m._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(u) {
      u && clearTimeout(u);
    }), this._queryTimers.clear()), this._handlers && (m.dom.removeEventListener("ln-api-connector:request-sync", m._handlers.sync), m.dom.removeEventListener("ln-api-connector:request-query", m._handlers.query), m.dom.removeEventListener("ln-api-connector:request-cancel", m._handlers.cancel), m.dom.removeEventListener("ln-api-connector:request-create", m._handlers.create), m.dom.removeEventListener("ln-api-connector:request-update", m._handlers.update), m.dom.removeEventListener("ln-api-connector:request-delete", m._handlers.delete), m.dom.removeEventListener("ln-api-connector:request-bulk-delete", m._handlers.bulkDelete), m._handlers = null), delete this.dom[e], delete this.dom[n];
  }, U(t, e, p, "ln-api-connector", {
    attributes: d
  });
})();
(function() {
  const t = "data-ln-couchdb-connector", e = "lnCouchDbConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  function l(u) {
    const r = u[e];
    r && r.refreshConfig();
  }
  const f = {
    "data-ln-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ln-couchdb-url": { prop: "url", read: $, type: "string", fallback: "", effect: l, description: "CouchDB server base endpoint URL" },
    "data-ln-couchdb-db": { prop: "db", read: $, type: "string", fallback: "", effect: l, description: "Target CouchDB database name" },
    "data-ln-couchdb-auth": { prop: "auth", read: $, type: "string", fallback: "", effect: l, description: "Authentication credentials for CouchDB requests" },
    "data-ln-couchdb-headers": { effect: l, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, d = X(f);
  function s(u) {
    const r = u && u.content !== void 0 ? u.content : u, i = u && u.message ? u.message : null;
    return { content: r, message: i };
  }
  function c(u) {
    return this.dom = u, Q(this, u, d), u[e] = this, u[n] = this, this.namespace = "ln-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, m(this), this;
  }
  c.prototype.refreshConfig = function() {
    const u = this.dom;
    this.credentials = "same-origin";
    const r = u.getAttribute("data-ln-couchdb-headers") || "";
    this.headers = ti(r, "ln-couchdb-connector"), this.auth && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), r.toLowerCase().includes("authorization") && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(u, "ln-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function a(u, r, i) {
    const _ = Object.assign({}, $t(u.headers, u.auth), i || {});
    return r && (_["Idempotency-Key"] = r), _;
  }
  c.prototype.fetchDelta = function(u) {
    const r = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const i = this._deltaController.signal, _ = ["include_docs=true", "feed=normal"];
    u && _.push("since=" + encodeURIComponent(u));
    const y = St(r.url, r.db, "_changes") + "?" + _.join("&");
    return window.fetch(y, { method: "GET", headers: $t(r.headers, r.auth), credentials: r.credentials, signal: i }).then((T) => {
      if (!T.ok) throw new Error("HTTP " + T.status + ": " + T.statusText);
      return T.json();
    }).then((T) => {
      const C = T.results || [];
      return {
        data: C.filter((x) => !x.deleted && x.doc).map((x) => Object.assign({}, x.doc, { id: x.doc._id })),
        deleted: C.filter((x) => x.deleted).map((x) => x.id),
        synced_at: T.last_seq || u || ""
      };
    }).finally(() => {
      r._deltaController && r._deltaController.signal === i && (r._deltaController = null);
    });
  };
  function o(u, r, i) {
    const _ = Object.assign({ _id: r.id }, r);
    return _._id || delete _._id, window.fetch(St(u.url, u.db), {
      method: "POST",
      headers: a(u, i),
      credentials: u.credentials,
      body: JSON.stringify(_)
    }).then((y) => {
      if (!y.ok) throw new Error("HTTP " + y.status + ": " + y.statusText);
      return y.json();
    }).then((y) => {
      const T = s(y), C = T.content;
      return { record: Object.assign({}, _, { id: C.id, _id: C.id, _rev: C.rev }), message: T.message };
    });
  }
  c.prototype.create = function(u, r) {
    return o(this, u, r).then((i) => i.record);
  };
  function h(u, r, i, _) {
    const y = Object.assign({ id: String(r), _id: String(r) }, i), T = y._rev || y.rev;
    return (T ? Promise.resolve(T) : window.fetch(St(u.url, u.db, null, r), { method: "GET", headers: $t(u.headers, u.auth), credentials: u.credentials }).then((x) => {
      if (!x.ok) throw new Error("Could not retrieve document for revision mapping");
      return x.json().then((v) => v._rev);
    })).then((x) => {
      const v = Object.assign({}, y, { _rev: x });
      delete v.rev;
      const A = a(u, _, { "If-Match": x });
      return window.fetch(St(u.url, u.db, null, r), {
        method: "PUT",
        headers: A,
        credentials: u.credentials,
        body: JSON.stringify(v)
      }).then((S) => {
        if (S.ok) return S.json().then((b) => {
          const w = s(b);
          return { record: Object.assign({}, v, { _rev: w.content.rev }), message: w.message };
        });
        if (S.status === 409) return S.json().then((b) => {
          const w = new Error("Conflict");
          throw w.status = 409, w.data = b, w;
        });
        throw new Error("HTTP " + S.status + ": " + S.statusText);
      });
    });
  }
  c.prototype.update = function(u, r, i) {
    return h(this, u, r, i).then((_) => _.record);
  };
  function p(u, r, i, _) {
    return (i ? Promise.resolve(i) : window.fetch(St(u.url, u.db, null, r), { method: "GET", headers: $t(u.headers, u.auth), credentials: u.credentials }).then((T) => {
      if (!T.ok) throw new Error("Could not retrieve document for revision delete");
      return T.json().then((C) => C._rev);
    })).then((T) => {
      const C = St(u.url, u.db, null, r) + "?rev=" + encodeURIComponent(T);
      return window.fetch(C, { method: "DELETE", headers: a(u, _), credentials: u.credentials }).then((x) => {
        if (!x.ok) throw new Error("HTTP " + x.status + ": " + x.statusText);
        return x.json();
      }).then((x) => {
        const v = s(x);
        return { response: v.content, message: v.message };
      });
    });
  }
  c.prototype.delete = function(u, r, i) {
    return p(this, u, r, i).then((_) => _.response);
  };
  function g(u, r, i) {
    return !r || r.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(St(u.url, u.db, "_all_docs"), {
      method: "POST",
      headers: $t(u.headers, u.auth),
      credentials: u.credentials,
      body: JSON.stringify({ keys: r })
    }).then((_) => {
      if (!_.ok) throw new Error("HTTP " + _.status + ": " + _.statusText);
      return _.json();
    }).then((_) => {
      const T = (_.rows || []).filter((C) => !C.error && C.value && C.value.rev).map((C) => ({ _id: C.id, _rev: C.value.rev, _deleted: !0 }));
      return T.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(St(u.url, u.db, "_bulk_docs"), {
        method: "POST",
        headers: a(u, i),
        credentials: u.credentials,
        body: JSON.stringify({ docs: T })
      }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const x = s(C);
        return { response: { ok: !0, results: x.content, deletedCount: T.length }, message: x.message };
      });
    });
  }
  c.prototype.bulkDelete = function(u, r) {
    return g(this, u, r).then((i) => i.response);
  };
  function m(u) {
    u._handlers = {
      sync: function(r) {
        const i = r.detail || {};
        u.fetchDelta(i.since).then(function(_) {
          q(u.dom, "ln-couchdb-connector:fetched", { data: _, since: i.since, meta: i.meta || null });
        }).catch(function(_) {
          _ && _.name === "AbortError" || q(u.dom, "ln-couchdb-connector:error", {
            action: "sync",
            error: _.message,
            status: _.status || 0,
            since: i.since,
            meta: i.meta || null
          });
        });
      },
      create: function(r) {
        const i = r.detail || {};
        o(u, i.data, i.idempotencyKey).then(function(_) {
          q(u.dom, "ln-couchdb-connector:created", { record: _.record, tempId: i.tempId, message: _.message, meta: i.meta || null });
        }).catch(function(_) {
          q(u.dom, "ln-couchdb-connector:error", {
            action: "create",
            error: _.message,
            status: _.status || 0,
            tempId: i.tempId,
            meta: i.meta || null
          });
        });
      },
      update: function(r) {
        const i = r.detail || {}, _ = Object.assign({}, i.data);
        i.expected_version !== void 0 && (_._rev = i.expected_version), h(u, i.id, _, i.idempotencyKey).then(function(y) {
          q(u.dom, "ln-couchdb-connector:updated", { record: y.record, id: i.id, message: y.message, meta: i.meta || null });
        }).catch(function(y) {
          q(u.dom, "ln-couchdb-connector:error", {
            action: "update",
            error: y.message,
            status: y.status || 0,
            id: i.id,
            data: y.status === 409 ? y.data : null,
            conflictData: y.status === 409 ? y.data : null,
            meta: i.meta || null
          });
        });
      },
      delete: function(r) {
        const i = r.detail || {};
        p(u, i.id, i.rev, i.idempotencyKey).then(function(_) {
          q(u.dom, "ln-couchdb-connector:deleted", { response: _.response, id: i.id, message: _.message, meta: i.meta || null });
        }).catch(function(_) {
          q(u.dom, "ln-couchdb-connector:error", {
            action: "delete",
            error: _.message,
            status: _.status || 0,
            id: i.id,
            meta: i.meta || null
          });
        });
      },
      bulkDelete: function(r) {
        const i = r.detail || {};
        g(u, i.ids, i.idempotencyKey).then(function(_) {
          q(u.dom, "ln-couchdb-connector:bulk-deleted", { response: _.response, ids: i.ids, message: _.message, meta: i.meta || null });
        }).catch(function(_) {
          q(u.dom, "ln-couchdb-connector:error", {
            action: "bulk-delete",
            error: _.message,
            status: _.status || 0,
            ids: i.ids,
            meta: i.meta || null
          });
        });
      }
    }, u.dom.addEventListener("ln-couchdb-connector:request-sync", u._handlers.sync), u.dom.addEventListener("ln-couchdb-connector:request-create", u._handlers.create), u.dom.addEventListener("ln-couchdb-connector:request-update", u._handlers.update), u.dom.addEventListener("ln-couchdb-connector:request-delete", u._handlers.delete), u.dom.addEventListener("ln-couchdb-connector:request-bulk-delete", u._handlers.bulkDelete);
  }
  c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const u = this;
    u._deltaController && (u._deltaController.abort(), u._deltaController = null), u._handlers && (u.dom.removeEventListener("ln-couchdb-connector:request-sync", u._handlers.sync), u.dom.removeEventListener("ln-couchdb-connector:request-create", u._handlers.create), u.dom.removeEventListener("ln-couchdb-connector:request-update", u._handlers.update), u.dom.removeEventListener("ln-couchdb-connector:request-delete", u._handlers.delete), u.dom.removeEventListener("ln-couchdb-connector:request-bulk-delete", u._handlers.bulkDelete), u._handlers = null), delete this.dom[e], delete this.dom[n];
  }, U(t, e, c, "ln-couchdb-connector", {
    attributes: f
  });
})();
(function() {
  const t = "data-ln-websocket-connector", e = "lnWebsocketConnector", n = "lnConnector";
  if (window[e] !== void 0) return;
  const l = 1e3, f = 3e4;
  function d(g) {
    const m = g[e];
    m && (m.command === "connect" ? m._open() : m._disconnect());
  }
  function s(g) {
    const m = g[e];
    !m || m.command !== "connect" || (m._drop("url-changed"), m._open());
  }
  const c = {
    "data-ln-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: d, description: "Connection command set from outside: connect or disconnect" },
    "data-ln-websocket-connector-url": { prop: "url", read: $, type: "string", fallback: "", effect: s, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, a = X(c), o = {
    "ln-websocket-connector:request-sync": "sync",
    "ln-websocket-connector:request-query": "query",
    "ln-websocket-connector:request-create": "create",
    "ln-websocket-connector:request-update": "update",
    "ln-websocket-connector:request-delete": "delete",
    "ln-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function h(g, m) {
    return g === "sync" ? { since: m.since } : g === "query" ? { query: m.query || {} } : g === "create" ? { data: m.data, idempotencyKey: m.idempotencyKey } : g === "update" ? { id: m.id, data: m.data, expected_version: m.expected_version, idempotencyKey: m.idempotencyKey } : g === "delete" ? { id: m.id, idempotencyKey: m.idempotencyKey } : { ids: m.ids, idempotencyKey: m.idempotencyKey };
  }
  function p(g) {
    this.dom = g, Q(this, g, a), g[e] = this, g[n] = this, this.namespace = "ln-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const m = this;
    this._onRequest = function(u) {
      m._request(o[u.type], u.detail || {});
    };
    for (const u in o) g.addEventListener(u, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  p.prototype._open = function() {
    if (this._socket || this._timer) return;
    const g = this, m = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ln-websocket-connector:connecting", { url: m, attempt: this._attempt });
    let u;
    try {
      u = new WebSocket(m);
    } catch (r) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, r.message), this._held = [], q(this.dom, "ln-websocket-connector:disconnected", { url: m, code: 0, reason: r.message, willReconnect: !1 });
      return;
    }
    this._socket = u, u.onopen = function() {
      g._status = "connected", g._attempt = 0, q(g.dom, "ln-websocket-connector:connected", { url: m });
      const r = g._held;
      g._held = [];
      for (let i = 0; i < r.length; i++) g._send(r[i]);
    }, u.onmessage = function(r) {
      g._receive(r.data);
    }, u.onclose = function(r) {
      g._socket = null, g._status = "disconnected", g._failPending("connection closed");
      const i = g.command === "connect";
      q(g.dom, "ln-websocket-connector:disconnected", { url: m, code: r.code, reason: r.reason, willReconnect: i }), i && g._scheduleReconnect();
    };
  }, p.prototype._scheduleReconnect = function() {
    const g = this, m = Math.min(l * Math.pow(2, Math.max(0, this._attempt - 1)), f);
    this._timer = setTimeout(function() {
      g._timer = null, g._open();
    }, m);
  }, p.prototype._drop = function(g) {
    const m = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, g), this._socket = null), m && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ln-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: g, willReconnect: !1 }));
  }, p.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, p.prototype._request = function(g, m) {
    const u = { ref: String(++this._seq), type: g, detail: m };
    this._status === "connected" ? this._send(u) : this.command === "connect" ? this._held.push(u) : this._fail(u, 0, "disconnected", null);
  }, p.prototype._send = function(g) {
    this._pending.set(g.ref, g), this._socket.send(JSON.stringify(Object.assign({ ref: g.ref, type: g.type }, h(g.type, g.detail))));
  }, p.prototype._receive = function(g) {
    let m;
    try {
      m = JSON.parse(g);
    } catch {
      console.warn("[ln-websocket-connector] Ignored a frame that is not JSON:", g);
      return;
    }
    if (m.ref !== void 0) {
      const u = this._pending.get(String(m.ref));
      if (!u) return;
      this._pending.delete(u.ref), m.ok ? this._resolve(u, m.content, m.message || null) : this._fail(u, m.status || 0, m.error, m.data);
      return;
    }
    m.type === "changes" && q(this.dom, "ln-websocket-connector:fetched", {
      data: { data: m.data || [], deleted: m.deleted || [], synced_at: m.synced_at },
      since: null,
      meta: null
    });
  }, p.prototype._resolve = function(g, m, u) {
    const r = g.detail, i = r.meta || null, _ = this.dom;
    if (g.type === "sync")
      q(_, "ln-websocket-connector:fetched", { data: m, since: r.since, meta: i });
    else if (g.type === "query") {
      const y = r.query || {}, T = m || {};
      q(_, "ln-websocket-connector:fetched", {
        data: T.data || [],
        total: T.total,
        filtered: T.filtered,
        offset: y.offset,
        queryGen: y.queryGen,
        meta: i
      });
    } else g.type === "create" ? q(_, "ln-websocket-connector:created", { record: m, tempId: r.tempId, message: u, meta: i }) : g.type === "update" ? q(_, "ln-websocket-connector:updated", { record: m, id: r.id, message: u, meta: i }) : g.type === "delete" ? q(_, "ln-websocket-connector:deleted", { response: m, id: r.id, message: u, meta: i }) : q(_, "ln-websocket-connector:bulk-deleted", { response: m, ids: r.ids, message: u, meta: i });
  }, p.prototype._fail = function(g, m, u, r) {
    const i = g.detail;
    q(this.dom, "ln-websocket-connector:error", {
      action: g.type,
      error: u,
      status: m,
      data: r || null,
      conflictData: m === 409 && r || null,
      since: i.since,
      id: i.id,
      ids: i.ids,
      tempId: i.tempId,
      meta: i.meta || null
    });
  }, p.prototype._failAll = function(g, m) {
    for (let u = 0; u < g.length; u++) this._fail(g[u], 0, m, null);
  }, p.prototype._failPending = function(g) {
    const m = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(m, g);
  }, p.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const g in o) this.dom.removeEventListener(g, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, U(t, e, p, "ln-websocket-connector", {
    attributes: c
  });
})();
function es(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function ns(t, e) {
  const n = !t || !!t.initializationError, l = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || l) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function is(t, e) {
  const n = t || {}, l = e || {}, f = n.filters && typeof n.filters == "object" ? n.filters : {}, d = l.filters && typeof l.filters == "object" ? l.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, f, d),
    search: l.search || n.search || "",
    sort: l.sort || n.sort || null
  };
}
class rs {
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
    const f = this._pending.get(l);
    return f ? (this._pending.delete(l), n ? f.reject(e.error || new Error("Store mutation failed")) : f.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ln-data-coordinator", e = "lnDataCoordinator", n = "data-ln-data-coordinator-scope";
  if (window[e] !== void 0) return;
  const l = "data-ln-data-coordinator-search", f = "data-ln-data-coordinator-filters", d = "data-ln-data-coordinator-sort-field", s = "data-ln-data-coordinator-sort-direction", c = {
    "data-ln-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ln-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ln-data-coordinator-mapper": { type: "string", effect: u, description: "Name of the registered data mapper transform" },
    "data-ln-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: u, description: "Active search query term" },
    "data-ln-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: u, description: "Active encoded filter parameters" },
    "data-ln-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: u, description: "Sort field name" },
    "data-ln-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: u, description: "Sort direction" },
    "data-ln-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ln-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, a = X(c), o = [
    ["[data-ln-table-source]", "data-ln-table-source", "table"],
    ["[data-ln-list-source]", "data-ln-list-source", "list"],
    ["[data-ln-chart-source]", "data-ln-chart-source", "chart"],
    ["[data-ln-options]", "data-ln-options", "options"],
    ["[data-ln-stat]", "data-ln-stat", "stat"]
  ];
  function h(r) {
    const i = r.getAttribute("data-ln-data-coordinator-connector");
    if (i) return r.querySelector(i) || document.querySelector(i) || document.getElementById(i);
    const _ = r.querySelector("[data-ln-connector], [data-ln-api-connector], [data-ln-couchdb-connector], [data-ln-websocket-connector]");
    if (_) return _;
    for (const y of r.querySelectorAll("*")) {
      if (y.lnConnector) return y;
      for (const T of y.attributes) if (T.name.startsWith("data-ln-") && T.name.endsWith("-connector")) return y;
    }
    return null;
  }
  function p(r) {
    var _;
    if (!r) return "ln-connector";
    if ((_ = r.lnConnector) != null && _.namespace) return r.lnConnector.namespace;
    const i = r.getAttribute("data-ln-connector");
    if (i && i !== "true") return i.startsWith("ln-") ? i : "ln-" + i + (i.endsWith("-connector") ? "" : "-connector");
    for (const y of r.attributes) if (y.name.startsWith("data-ln-") && y.name.endsWith("-connector")) return y.name.replace(/^data-/, "");
    return "ln-connector";
  }
  function g(r) {
    const i = this;
    return this.dom = r, Q(this, r, a), this._name || console.warn("[ln-data-coordinator] missing id — the coordinator cannot be addressed", r), r[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._boundDelivered = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new rs(), this._delivering = !1, this._queueQueryRefresh = Rt(() => {
      i._destroyed || i._refreshAll(null, !0);
    }), this.refreshMapper(), m(this), this._checkInitialSync(), this;
  }
  g.prototype._noAutosync = function(r) {
    var i;
    return this.dom.hasAttribute("data-ln-data-coordinator-no-autosync") || !!((i = r.storeEl) != null && i.hasAttribute("data-ln-data-store-no-autosync"));
  }, g.prototype._isStale = function(r) {
    var _, y;
    const i = this.dom.getAttribute("data-ln-data-coordinator-stale") || ((_ = r.storeEl) == null ? void 0 : _.getAttribute("data-ln-data-store-stale"));
    return i === "never" || i === "-1" ? !1 : !((y = r.store) != null && y.lastSyncedAt) || Date.now() / 1e3 - r.store.lastSyncedAt > (parseInt(i, 10) || 300);
  }, g.prototype._checkInitialSync = function() {
    const r = this, i = this.findChildren();
    i.store && Promise.resolve(i.store.ready).then(() => {
      if (r._destroyed) return;
      const _ = r.findChildren();
      _.store && _.connector && !r._noAutosync(_) && !_.store.isSyncing && (!_.store.hasCache || r._isStale(_)) && _.store.forceSync();
    }).catch((_) => r._reportError("store-initialize", _, null));
  }, g.prototype.refreshMapper = function() {
    var _, y;
    const r = this.dom.getAttribute("data-ln-data-coordinator-mapper") || this.dom.id, i = r && ((y = (_ = window.lnCore) == null ? void 0 : _.getDataMapper) == null ? void 0 : y.call(_, r)) || null;
    this.mapper = { ingress: (i == null ? void 0 : i.ingress) || ((T) => T), egress: (i == null ? void 0 : i.egress) || ((T) => T) };
  }, g.prototype.findChildren = function() {
    const r = this.dom.querySelector("[data-ln-data-store]"), i = h(this.dom), _ = this.dom.querySelector("[data-ln-api-queue]");
    return { storeEl: r, connectorEl: i, queueEl: _, store: (r == null ? void 0 : r.lnDataStore) || null, connector: (i == null ? void 0 : i.lnConnector) || (i == null ? void 0 : i.lnApiConnector) || (i == null ? void 0 : i.lnCouchDbConnector) || (i == null ? void 0 : i.lnWebsocketConnector) || null, queue: (_ == null ? void 0 : _.lnApiQueue) || null };
  }, g.prototype._fanOutRemote = function(r, i, _, y) {
    this.refreshMapper(), r.queue ? q(r.queueEl, "ln-api-queue:request-enqueue", _) : r.connector && q(r.connectorEl, p(r.connectorEl) + ":request-" + i, y);
  }, g.prototype._fanOutCreate = function(r, i, _) {
    const y = "_temp_" + vt(), T = this.mapper.egress(i);
    r.storeEl && q(r.storeEl, "ln-data-store:request-create", { tempId: y, data: T }), this._fanOutRemote(r, "create", { chainKey: y, op: "create", targetId: null, payload: T, expectedVersion: null, meta: { tempId: y, action: _ } }, { data: T, url: _, meta: { entryId: vt(), queued: !1, op: "create", tempId: y } });
  }, g.prototype._fanOutUpdate = function(r, i, _, y, T) {
    const C = this, x = (v) => {
      const A = C.mapper.egress(_);
      r.storeEl && q(r.storeEl, "ln-data-store:request-update", { id: i, data: A }), C._fanOutRemote(r, "update", { chainKey: i, op: "update", targetId: i, payload: A, expectedVersion: y, meta: { id: i, action: T, snapshot: v } }, { id: i, data: A, expected_version: y, url: T, meta: { entryId: vt(), queued: !1, op: "update", id: i, snapshot: v } });
    };
    r.store && typeof r.store.getById == "function" ? r.store.getById(i).then((v) => x(v ? Object.assign({}, v) : null)).catch(() => x(null)) : x(null);
  }, g.prototype._fanOutDelete = function(r, i) {
    const _ = this, y = (T) => {
      r.storeEl && q(r.storeEl, "ln-data-store:request-delete", { id: i }), _._fanOutRemote(r, "delete", { chainKey: i, op: "delete", targetId: i, payload: null, expectedVersion: null, meta: { id: i, snapshot: T } }, { id: i, meta: { entryId: vt(), queued: !1, op: "delete", id: i, snapshot: T } });
    };
    r.store && typeof r.store.getById == "function" ? r.store.getById(i).then((T) => y(T ? Object.assign({}, T) : null)).catch(() => y(null)) : y(null);
  }, g.prototype._fanOutBulkDelete = function(r, i) {
    const _ = i.join(",");
    r.storeEl && q(r.storeEl, "ln-data-store:request-bulk-delete", { ids: i }), this._fanOutRemote(r, "bulk-delete", { chainKey: _, op: "bulk-delete", targetId: null, payload: { ids: i }, expectedVersion: null, meta: { bulkKey: _, ids: i } }, { ids: i, meta: { entryId: vt(), queued: !1, op: "bulk-delete", bulkKey: _ } });
  }, g.prototype._requestStoreMutation = function(r, i, _) {
    if (!r.storeEl) return Promise.reject(new Error("Store element not found"));
    const y = vt(), T = this._mutationReceipts.wait(y);
    return q(r.storeEl, "ln-data-store:request-" + i, Object.assign({}, _, { requestId: y })), T;
  }, g.prototype._reportError = function(r, i, _) {
    this._destroyed || q(this.dom, "ln-data-coordinator:error", { operation: r, error: i, meta: _ || null });
  }, g.prototype._owns = function(r) {
    var _;
    const i = this._name || ((_ = this.findChildren().storeEl) == null ? void 0 : _.id);
    return !!r && r === i;
  }, g.prototype._currentQuery = function() {
    const r = this.dom.getAttribute(d), i = this.dom.getAttribute(s), _ = new URLSearchParams(this.dom.getAttribute(f) || ""), y = {};
    for (const T of new Set(_.keys())) y[T] = _.getAll(T);
    return { search: this.dom.getAttribute(l) || "", filters: y, sort: r && i ? { field: r, direction: i } : null };
  }, g.prototype._refreshAll = function(r, i) {
    for (const [_, y, T] of o)
      for (const C of this.dom.ownerDocument.querySelectorAll(_))
        if (this._owns(C.getAttribute(y))) {
          if ((T === "table" || T === "list") && C.hasAttribute(T === "table" ? "data-ln-table-window" : "data-ln-list-window")) {
            q(C, "ln-" + T + (i ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(C, T, null, r);
        }
  }, g.prototype._deliverWrites = function() {
    var i;
    if (this._delivering) return;
    this._delivering = !0;
    const r = this;
    Promise.resolve((i = this.findChildren().store) == null ? void 0 : i.settled).then(() => {
      r._delivering = !1, r._destroyed || r._refreshAll(null, !1);
    });
  }, g.prototype._serveElement = function(r, i, _, y) {
    const T = this.findChildren(), C = T.store;
    _ && this._boundQueries.set(r, _);
    const x = this._boundQueries.get(r) || { sort: null, filters: {}, search: "" }, v = is(x, this._currentQuery()), A = this;
    return Promise.resolve(C == null ? void 0 : C.ready).then(() => {
      if (A._destroyed) return;
      const S = ns(C, T.connector);
      if (i === "table" || i === "list" || i === "chart")
        return S === "remote" ? (q(r, "ln-" + i + ":set-loading", { loading: !0 }), q(T.connectorEl, p(T.connectorEl) + ":request-query", { query: v, meta: { targetEl: r, kind: i, offset: v.offset, limit: v.limit, queryGen: x.queryGen } })) : S !== "store" ? q(r, "ln-" + i + ":set-loading", { loading: !1 }) : C.getAll(v).then((b) => {
          A._destroyed || !A._boundDelivered || (q(r, "ln-" + i + ":set-loading", { loading: !1 }), q(r, "ln-" + i + ":set-data", { data: b.data, total: (y == null ? void 0 : y.total) ?? b.total, filtered: (y == null ? void 0 : y.filtered) ?? b.filtered, offset: x.offset, queryGen: x.queryGen }), A._boundDelivered.set(r, !0));
        });
      if (i === "options") {
        if (S === "remote") return q(T.connectorEl, p(T.connectorEl) + ":request-query", { query: {}, meta: { targetEl: r, kind: i } });
        if (S === "store") return C.getAll({}).then((b) => !A._destroyed && q(r, "ln-options:set-data", { data: b.data }));
      }
      if (i === "stat") {
        let b = _ == null ? void 0 : _.filters;
        if (!b) {
          const w = r.getAttribute("data-ln-stat-filter");
          if (w != null && w.includes(":")) {
            const E = w.split(":");
            b = { [E[0].trim()]: [E.slice(1).join(":").trim()] };
          }
        }
        if (S === "remote") return q(T.connectorEl, p(T.connectorEl) + ":request-query", { query: { filters: b }, meta: { targetEl: r, kind: i } });
        if (S === "store") return C.count(b).then((w) => !A._destroyed && q(r, "ln-stat:set-count", { count: w }));
      }
    }).catch((S) => {
      A._destroyed || ((i === "table" || i === "list" || i === "chart") && q(r, "ln-" + i + ":set-loading", { loading: !1 }), A._reportError(i + "-query", S, { targetEl: r, kind: i }));
    });
  };
  function m(r) {
    const i = r._unsubs = [], _ = (b, w, E) => {
      b.addEventListener(w, E), i.push(() => b.removeEventListener(w, E));
    };
    _(r.dom, "ln-data-store:request-remote-sync", (b) => {
      r.refreshMapper();
      const w = r.findChildren();
      w.store && w.connector && q(w.connectorEl, p(w.connectorEl) + ":request-sync", { since: b.detail.since, meta: { op: "sync" } });
    }), _(r.dom, "ln-data-coordinator:request-create", (b) => r._fanOutCreate(r.findChildren(), b.detail.data || {}, b.detail.action)), _(r.dom, "ln-data-coordinator:request-update", (b) => r._fanOutUpdate(r.findChildren(), b.detail.id, b.detail.data || {}, b.detail.expected_version, b.detail.action)), _(r.dom, "ln-data-coordinator:request-delete", (b) => r._fanOutDelete(r.findChildren(), b.detail.id)), _(r.dom, "ln-data-coordinator:request-bulk-delete", (b) => r._fanOutBulkDelete(r.findChildren(), b.detail.ids || [])), _(r.dom, "ln-api-queue:send", (b) => r._onQueueSend(b.detail || {})), _(r.dom, "ln-api-queue:failed", (b) => {
      var w;
      return r._reportError("queue-failed", ((w = b == null ? void 0 : b.detail) == null ? void 0 : w.error) || new Error("Queue failed"), (b == null ? void 0 : b.detail) || null);
    }), _(r.dom, "ln-data-store:initialized", (b) => {
      var E;
      const w = r.findChildren();
      w.store && !w.store.initializationError && w.connector && !r._noAutosync(w) && !w.store.isSyncing && (!((E = b.detail) != null && E.hasCache) || r._isStale(w)) && w.store.forceSync();
    });
    const y = () => {
      const b = r.findChildren();
      b.store && !b.store.initializationError && b.connector && !r._noAutosync(b) && b.store.isInitialized && !b.store.isSyncing && b.store.forceSync();
    };
    _(r.dom, "ln-websocket-connector:connected", y), _(document, "submit", (b) => r._onFormSubmit(b));
    const T = (b, w, E) => {
      var k;
      r._owns(b.target.getAttribute(E)) && r._serveElement(b.target, w, w === "stat" ? { filters: ((k = b.detail) == null ? void 0 : k.filters) || null } : w === "options" ? null : es(b.detail || {}), null);
    };
    _(document, "ln-table:request-data", (b) => T(b, "table", "data-ln-table-source")), _(document, "ln-list:request-data", (b) => T(b, "list", "data-ln-list-source")), _(document, "ln-chart:request-data", (b) => T(b, "chart", "data-ln-chart-source")), _(document, "ln-options:request-data", (b) => T(b, "options", "data-ln-options")), _(document, "ln-stat:request-count", (b) => T(b, "stat", "data-ln-stat"));
    const C = (b) => {
      r._mutationReceipts.resolve(b.detail), r._refreshAll(null, !1);
    }, x = (b) => {
      r._mutationReceipts.resolve(b.detail), r._deliverWrites();
    };
    _(r.dom, "ln-data-store:ready", C), _(r.dom, "ln-data-store:created", x), _(r.dom, "ln-data-store:updated", x), _(r.dom, "ln-data-store:deleted", x), _(r.dom, "ln-data-store:mutation-error", (b) => r._mutationReceipts.reject(b.detail)), _(r.dom, "ln-data-store:synced", (b) => {
      var w;
      (w = b.detail) != null && w.changed && r._refreshAll(b.detail.meta, !1);
    }), _(r.dom, "ln-search:change", (b) => {
      var E;
      b.preventDefault();
      const w = ((E = b.detail) == null ? void 0 : E.term) != null ? b.detail.term : "";
      w !== (r.dom.getAttribute(l) || "") && r.dom.setAttribute(l, w);
    }), _(r.dom, "ln-filter:change", (b) => {
      var M;
      b.preventDefault();
      const w = (M = b.detail) == null ? void 0 : M.key;
      if (!w) return;
      const E = (b.detail.values || []).slice(), k = r._currentQuery().filters, I = k[w];
      if (I ? I.length === E.length && I.every((F, B) => F === E[B]) : !E.length) return;
      E.length ? k[w] = E : delete k[w];
      const R = new URLSearchParams();
      Object.keys(k).forEach((F) => k[F].forEach((B) => R.append(F, B)));
      const D = R.toString();
      D ? r.dom.setAttribute(f, D) : r.dom.removeAttribute(f);
    }), _(r.dom, "ln-sort:change", (b) => {
      var R, D;
      b.preventDefault();
      const w = (R = b.detail) == null ? void 0 : R.field, E = (D = b.detail) == null ? void 0 : D.direction, k = w && E && E !== "none" ? { field: w, direction: E } : null, I = r._currentQuery().sort;
      !I && !k || I && k && I.field === k.field && I.direction === k.direction || (k ? (r.dom.setAttribute(d, k.field), r.dom.setAttribute(s, k.direction)) : (r.dom.removeAttribute(d), r.dom.removeAttribute(s)));
    });
    const v = /* @__PURE__ */ new Set(["ln-api-connector", "ln-couchdb-connector", "ln-websocket-connector", "ln-connector"]), A = r.findChildren().connectorEl;
    if (A) {
      const b = p(A);
      v.add(b), _(r.dom, b + ":connected", y);
    }
    const S = () => {
      const b = r.findChildren().store;
      (!b || b.initializationError) && r._refreshAll(null, !1);
    };
    v.forEach((b) => {
      _(r.dom, b + ":fetched", (w) => r._reconcileServerFetch(w.detail)), _(r.dom, b + ":created", (w) => r._reconcileServerMutation("create", w.detail)), _(r.dom, b + ":updated", (w) => r._reconcileServerMutation("update", w.detail)), _(r.dom, b + ":deleted", (w) => r._reconcileServerMutation("ack", w.detail)), _(r.dom, b + ":bulk-deleted", (w) => r._reconcileServerMutation("ack", w.detail)), _(r.dom, b + ":created", S), _(r.dom, b + ":updated", S), _(r.dom, b + ":deleted", S), _(r.dom, b + ":bulk-deleted", S), _(r.dom, b + ":error", (w) => r._reconcileServerMutation("error", w.detail));
    });
  }
  g.prototype._onQueueSend = function(r) {
    this.refreshMapper();
    const i = this.findChildren();
    if (!i.connector || !i.queue) return;
    const _ = r.meta || {}, y = p(i.connectorEl), T = r.idempotencyKey || r.entryId, C = {
      create: () => q(i.connectorEl, y + ":request-create", { data: r.payload, url: _.action || null, idempotencyKey: T, meta: { entryId: r.entryId, queued: !0, op: "create", tempId: _.tempId } }),
      update: () => q(i.connectorEl, y + ":request-update", { id: r.targetId, data: r.payload, expected_version: r.expectedVersion, url: _.action || null, idempotencyKey: T, meta: { entryId: r.entryId, queued: !0, op: "update", id: r.targetId } }),
      delete: () => q(i.connectorEl, y + ":request-delete", { id: r.targetId, idempotencyKey: T, meta: { entryId: r.entryId, queued: !0, op: "delete", id: r.targetId } }),
      "bulk-delete": () => {
        var x;
        return q(i.connectorEl, y + ":request-bulk-delete", { ids: ((x = r.payload) == null ? void 0 : x.ids) || [], idempotencyKey: T, meta: { entryId: r.entryId, queued: !0, op: "bulk-delete", bulkKey: _.bulkKey } });
      }
    };
    C[r.op] && C[r.op]();
  }, g.prototype._onFormSubmit = function(r) {
    const i = r.target;
    if (r.defaultPrevented) return;
    const _ = i.hasAttribute(n) ? i.getAttribute(n) : null;
    if (_ === null || (_ ? !this._owns(_) : i.closest("[" + t + "]") !== this.dom)) return;
    const y = Zn(i);
    if (y !== "POST" && y !== "PUT" && y !== "PATCH") return;
    r.preventDefault();
    const T = nn(i);
    delete T._method, delete T._token;
    const C = T.id, x = T.expected_version, v = i.getAttribute("action") || "", A = this.findChildren();
    delete T.id, delete T.expected_version, y === "POST" ? this._fanOutCreate(A, T, v) : this._fanOutUpdate(A, C, T, x, v);
  }, g.prototype._reconcileServerFetch = function(r) {
    if (!r) return;
    const i = r.meta || {}, _ = this.findChildren(), y = r.data;
    this.refreshMapper();
    const T = Array.isArray(y) ? y : (y == null ? void 0 : y.data) || [], C = Array.isArray(y == null ? void 0 : y.deleted) ? y.deleted : [], x = Array.isArray(y) ? Math.floor(Date.now() / 1e3) : (y == null ? void 0 : y.synced_at) ?? (y == null ? void 0 : y.since) ?? Math.floor(Date.now() / 1e3), v = T.map((S) => this.mapper.ingress(S)), A = !_.store || _.store.initializationError;
    if (!(A && !i.kind)) {
      if (!i.kind) return _.store.applySync(v, C, x, { total: r.total, filtered: r.filtered });
      (A ? Promise.resolve(v) : _.store.applyQuery(v, { total: r.total })).then((S) => {
        const b = i.kind;
        b === "table" || b === "list" || b === "chart" ? (q(i.targetEl, "ln-" + b + ":set-loading", { loading: !1 }), q(i.targetEl, "ln-" + b + ":set-data", { data: S, total: r.total ?? S.length, filtered: r.filtered ?? S.length, offset: r.offset, queryGen: i.queryGen }), this._boundDelivered.set(i.targetEl, !0)) : b === "options" ? A ? q(i.targetEl, "ln-options:set-data", { data: S }) : _.store.getAll({}).then((w) => q(i.targetEl, "ln-options:set-data", { data: w.data })) : b === "stat" && q(i.targetEl, "ln-stat:set-count", { count: r.filtered ?? r.total ?? v.length });
      });
    }
  }, g.prototype._reconcileServerMutation = function(r, i) {
    var T;
    if (!i) return;
    const _ = this.findChildren(), y = i.meta || {};
    if (r === "create") {
      if (!i.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), y);
      const C = this.mapper.ingress(i.record);
      (_.storeEl ? this._requestStoreMutation(_, "update", { id: y.tempId, data: C }) : Promise.resolve()).then(() => {
        y.queued && _.queue && q(_.queueEl, "ln-api-queue:resolve-create", { entryId: y.entryId, oldKey: y.tempId, newId: C.id });
      }).catch((x) => this._reportError("create-reconcile", x, y));
    } else if (r === "update") {
      const C = i.record ? this.mapper.ingress(i.record) : null;
      (_.storeEl && C ? this._requestStoreMutation(_, "update", { id: y.id, data: C }) : Promise.resolve()).then(() => {
        y.queued && _.queue && q(_.queueEl, "ln-api-queue:ack", { entryId: y.entryId });
      }).catch((x) => this._reportError("update-reconcile", x, y));
    } else if (r === "ack")
      y.queued && _.queue && q(_.queueEl, "ln-api-queue:ack", { entryId: y.entryId });
    else if (r === "error") {
      const C = i.status || ((T = i.error) == null ? void 0 : T.status) || 0;
      y.kind && y.offset != null && q(y.targetEl, "ln-" + y.kind + ":page-failed", { offset: y.offset }), y.queued && _.queue && q(_.queueEl, "ln-api-queue:nack", { entryId: y.entryId, reason: C === 401 || C === 419 ? "auth" : C === 0 || C >= 500 ? "retry" : "drop" }), _.storeEl && (q(_.storeEl, "ln-data-store:request-sync-failed", { error: i.error || i, status: C }), y.queued || (y.op === "update" && y.snapshot ? q(_.storeEl, "ln-data-store:request-update", { id: y.id, data: y.snapshot }) : y.op === "create" && y.tempId ? q(_.storeEl, "ln-data-store:request-delete", { id: y.tempId }) : y.op === "delete" && y.snapshot && q(_.storeEl, "ln-data-store:request-create", { tempId: y.id, data: y.snapshot }))), this._reportError("connector-error", i.error || i, y);
    }
  }, g.prototype.destroy = function() {
    var r;
    if (this.dom[e]) {
      for (this._destroyed = !0; (r = this._unsubs) != null && r.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._boundDelivered = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function u(r, i) {
    const _ = r[e];
    if (_) {
      if (i === "data-ln-data-coordinator-mapper") _.refreshMapper();
      else if (i === l || i === f || i === d || i === s) {
        if (i === l) {
          const y = r.getAttribute(l) || "";
          r.hasAttribute("data-ln-search") && r.getAttribute("data-ln-search") !== y && r.setAttribute("data-ln-search", y);
        }
        _._queueQueryRefresh();
      }
    }
  }
  U(t, e, g, "ln-data-coordinator", {
    attributes: c
  }), window[e].init = window[e];
})();
const os = "ln_api_queue", ss = 2, rt = "outbox", ct = "_queue_meta";
function ft(t, e) {
  return t.error || new Error(e);
}
function Ht(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function $n(t) {
  return "seq:" + t;
}
function pe(t) {
  return "paused:" + t;
}
function Gn(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function as(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function ls(t, e, n, l) {
  const f = /* @__PURE__ */ new Map(), d = [], s = [];
  for (const c of t || [])
    f.has(c.chainKey) || f.set(c.chainKey, []), f.get(c.chainKey).push(c);
  return f.forEach((c, a) => {
    c.sort((h, p) => h.seq - p.seq);
    const o = c[0];
    if (!(!o || o.status === "failed")) {
      if (o.status === "inflight" && (o.leaseUntil || 0) > l) {
        s.push({ chainKey: a, at: o.leaseUntil });
        return;
      }
      if ((o.nextAttemptAt || 0) > l) {
        s.push({ chainKey: a, at: o.nextAttemptAt });
        return;
      }
      o.status = "inflight", o.leaseOwner = e, o.leaseUntil = l + n, o.updatedAt = l, d.push(o);
    }
  }), { entries: d, wakeups: s };
}
function cs(t, e, n, l, f) {
  const d = [], s = [];
  for (const c of t || []) {
    if (c.entryId === e) {
      s.push(c.entryId);
      continue;
    }
    c.chainKey === n && (c.chainKey = l, c.targetId === n && (c.targetId = l), c.meta && c.meta.id === n && (c.meta.id = l), c.meta && typeof c.meta.action == "string" && (c.meta.action = as(c.meta.action, n, l)), c.updatedAt = f, d.push(c));
  }
  return { changed: d, deleted: s };
}
class ds {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || os, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const l = this.indexedDB.open(this.dbName, ss);
      l.onupgradeneeded = (f) => {
        const d = f.target.result;
        let s;
        d.objectStoreNames.contains(rt) ? s = f.target.transaction.objectStore(rt) : s = d.createObjectStore(rt, { keyPath: "entryId" }), s.indexNames.contains("by_scope_chain") || s.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), s.indexNames.contains("by_scope_seq") || s.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), d.objectStoreNames.contains(ct) || d.createObjectStore(ct, { keyPath: "key" });
      }, l.onerror = () => n(ft(l, "Queue database open failed")), l.onsuccess = (f) => {
        this._db = f.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const l = this.indexedDB.deleteDatabase(this.dbName);
      l.onsuccess = () => e(), l.onerror = () => n(ft(l, "Queue database delete failed")), l.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((l, f) => {
      const s = n.transaction(rt, "readonly").objectStore(rt).index("by_scope_seq").getAll(Ht(this.keyRange, e));
      s.onsuccess = () => l(s.result || []), s.onerror = () => f(ft(s, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((l) => l ? new Promise((f, d) => {
      const s = l.transaction([ct, rt], "readwrite"), c = s.objectStore(ct), a = s.objectStore(rt), o = $n(e);
      let h = null;
      const p = (m) => {
        const u = m + 1;
        h = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: u,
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
        }, c.put({ key: o, value: u }), a.put(h);
      }, g = c.get(o);
      g.onerror = () => d(ft(g, "Queue sequence read failed")), g.onsuccess = () => {
        const m = g.result;
        if (m && typeof m.value == "number") {
          p(m.value);
          return;
        }
        const u = a.index("by_scope_seq").getAll(Ht(this.keyRange, e));
        u.onerror = () => d(ft(u, "Queue sequence migration failed")), u.onsuccess = () => {
          const r = (u.result || []).reduce((i, _) => Math.max(i, _.seq || 0), 0);
          p(r);
        };
      }, s.oncomplete = () => f(h), s.onerror = () => d(s.error || new Error("Queue enqueue transaction failed")), s.onabort = () => d(s.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, l) {
    return this.open().then((f) => f ? new Promise((d, s) => {
      const c = f.transaction(rt, "readwrite"), a = c.objectStore(rt), o = a.index("by_scope_seq").getAll(Ht(this.keyRange, e)), h = this.now();
      let p = { entries: [], wakeups: [] };
      o.onerror = () => s(ft(o, "Queue claim read failed")), o.onsuccess = () => {
        p = ls(o.result || [], n, l, h);
        for (const g of p.entries) a.put(g);
      }, c.oncomplete = () => d(p), c.onerror = () => s(c.error || new Error("Queue claim transaction failed")), c.onabort = () => s(c.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (l, f) => (f.delete(l.entryId), { status: "acked", entry: l }));
  }
  nack(e, n, l, f) {
    f = f || {};
    const d = f.maxAttempts || 8, s = f.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((c) => c ? new Promise((a, o) => {
      const h = c.transaction([rt, ct], "readwrite"), p = h.objectStore(rt), g = h.objectStore(ct), m = p.get(n);
      let u = null;
      m.onerror = () => o(ft(m, "Queue nack read failed")), m.onsuccess = () => {
        const r = m.result;
        if (!(!r || r.scope !== e)) {
          if (l === "drop") {
            p.delete(r.entryId), u = { status: "dropped", entry: r };
            return;
          }
          if (Gn(r), r.updatedAt = this.now(), l === "auth") {
            r.status = "pending", p.put(r), g.put({ key: pe(e), value: "auth" }), u = { status: "auth", entry: r };
            return;
          }
          if (l === "retry") {
            if (r.attempts = (r.attempts || 0) + 1, r.attempts >= d) {
              r.status = "failed", r.nextAttemptAt = 0, p.put(r), u = { status: "failed", entry: r };
              return;
            }
            const i = s[Math.min(r.attempts - 1, s.length - 1)];
            r.status = "pending", r.nextAttemptAt = this.now() + i, p.put(r), u = { status: "retry", entry: r, delay: i };
          }
        }
      }, h.oncomplete = () => a(u), h.onerror = () => o(h.error || new Error("Queue nack transaction failed")), h.onabort = () => o(h.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, l) {
    return this._remapTransaction(e, null, n, l);
  }
  resolveCreate(e, n, l, f) {
    return this._remapTransaction(e, n, l, f);
  }
  _remapTransaction(e, n, l, f) {
    return this.open().then((d) => d ? new Promise((s, c) => {
      const a = d.transaction(rt, "readwrite"), o = a.objectStore(rt), h = o.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let p = { changed: [], deleted: [] };
      h.onerror = () => c(ft(h, "Queue remap read failed")), h.onsuccess = () => {
        p = cs(h.result || [], n, l, f, this.now());
        for (const g of p.deleted) o.delete(g);
        for (const g of p.changed) o.put(g);
      }, a.oncomplete = () => s(p.changed), a.onerror = () => c(a.error || new Error("Queue remap transaction failed")), a.onabort = () => c(a.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((l, f) => {
      const d = n.transaction(rt, "readwrite"), s = d.objectStore(rt), c = s.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let a = 0;
      c.onerror = () => f(ft(c, "Queue failed-entry read failed")), c.onsuccess = () => {
        for (const o of c.result || [])
          o.status === "failed" && (o.status = "pending", o.attempts = 0, o.nextAttemptAt = 0, o.updatedAt = this.now(), Gn(o), s.put(o), a++);
      }, d.oncomplete = () => l(a), d.onerror = () => f(d.error || new Error("Queue failed-entry reset failed")), d.onabort = () => f(d.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((l, f) => {
      const s = n.transaction(ct, "readonly").objectStore(ct).get(pe(e));
      s.onsuccess = () => {
        const c = s.result ? s.result.value : !1;
        l(c || !1);
      }, s.onerror = () => f(ft(s, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((l) => {
      if (l)
        return new Promise((f, d) => {
          const s = l.transaction(ct, "readwrite"), c = typeof n == "string" ? n : n ? "manual" : !1;
          s.objectStore(ct).put({ key: pe(e), value: c }), s.oncomplete = () => f(), s.onerror = () => d(s.error || new Error("Queue pause-state write failed")), s.onabort = () => d(s.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((l, f) => {
          const d = n.transaction([rt, ct], "readwrite"), c = d.objectStore(rt).index("by_scope_seq").openCursor(Ht(this.keyRange, e));
          c.onsuccess = (a) => {
            const o = a.target.result;
            o && (o.delete(), o.continue());
          }, c.onerror = () => f(ft(c, "Queue clear failed")), d.objectStore(ct).delete($n(e)), d.objectStore(ct).delete(pe(e)), d.oncomplete = () => l(), d.onerror = () => f(d.error || new Error("Queue clear transaction failed")), d.onabort = () => f(d.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, l) {
    return this.open().then((f) => f ? new Promise((d, s) => {
      const c = f.transaction(rt, "readwrite"), a = c.objectStore(rt), o = a.get(n);
      let h = null;
      o.onerror = () => s(ft(o, "Queue entry read failed")), o.onsuccess = () => {
        const p = o.result;
        !p || p.scope !== e || (h = l(p, a));
      }, c.oncomplete = () => d(h), c.onerror = () => s(c.error || new Error("Queue entry transaction failed")), c.onabort = () => s(c.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ln-api-queue", e = "lnApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], l = 8, f = 6e4;
  if (window[e] !== void 0) return;
  function d(o) {
    const h = o[e];
    h && h._drain();
  }
  const s = {
    "data-ln-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ln-api-queue-online": { effect: d, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, c = new ds({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: vt
  });
  function a(o) {
    this.dom = o, o[e] = this;
    const h = o.closest("[data-ln-data-coordinator]");
    this.scope = o.id || (h ? h.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = vt(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const p = this;
    return c.open().then((g) => g ? c.getPaused(p.scope) : (console.warn("[ln-api-queue] IndexedDB not available — queue disabled"), !1)).then((g) => {
      if (p._paused = !!g, p._paused) {
        const m = typeof g == "string" ? g : "auth";
        q(p.dom, "ln-api-queue:paused", { reason: m, restored: !0 });
      }
      return p._emitPendingCount();
    }).then(() => p._drain()).catch((g) => {
      console.error("[ln-api-queue] Initialization failed:", g), q(p.dom, "ln-api-queue:error", { operation: "initialize", error: g });
    }), this;
  }
  a.prototype._isOnline = function() {
    const o = this.dom.getAttribute("data-ln-api-queue-online");
    return o === "true" ? !0 : o === "false" ? !1 : navigator.onLine;
  }, a.prototype._emitPendingCount = function() {
    const o = this;
    return c.allForScope(o.scope).then((h) => (q(o.dom, "ln-api-queue:pending-count", { count: h.length, scope: o.scope }), h.length === 0 && q(o.dom, "ln-api-queue:drained", { scope: o.scope }), h));
  }, a.prototype._clearTimer = function(o) {
    const h = this._timers.get(o);
    h && (clearTimeout(h), this._timers.delete(o));
  }, a.prototype._scheduleTimer = function(o, h) {
    const p = Math.max(0, h), g = this._timers.get(o);
    g && clearTimeout(g);
    const m = this, u = setTimeout(() => {
      m._timers.delete(o), m._drain();
    }, p);
    this._timers.set(o, u);
  }, a.prototype._drain = function() {
    const o = this;
    return o._paused || !o._isOnline() ? Promise.resolve() : (o._drainPromise || (o._drainPromise = c.claimReady(o.scope, o._workerId, f).then((h) => {
      for (const p of h.wakeups)
        o._scheduleTimer(p.chainKey, p.at - Date.now());
      for (const p of h.entries)
        o._clearTimer(p.chainKey), q(o.dom, "ln-api-queue:send", {
          entryId: p.entryId,
          chainKey: p.chainKey,
          op: p.op,
          targetId: p.targetId,
          payload: p.payload,
          expectedVersion: p.expectedVersion,
          idempotencyKey: p.entryId,
          meta: p.meta
        });
    }).catch((h) => {
      console.error("[ln-api-queue] Drain failed:", h), q(o.dom, "ln-api-queue:error", { operation: "drain", error: h });
    }).finally(() => {
      o._drainPromise = null;
    })), o._drainPromise);
  }, a.prototype._onEnqueue = function(o) {
    const h = this;
    return c.enqueue(h.scope, o.detail || {}).then((p) => {
      if (p)
        return h._emitPendingCount().then((g) => (q(h.dom, "ln-api-queue:enqueued", {
          entryId: p.entryId,
          chainKey: p.chainKey,
          count: g.length
        }), h._drain()));
    }).catch((p) => {
      q(h.dom, "ln-api-queue:error", { operation: "enqueue", error: p });
    });
  }, a.prototype._onAck = function(o) {
    const h = this, p = o.detail || {};
    return c.ack(h.scope, p.entryId).then(() => h._emitPendingCount()).then(() => h._drain()).catch((g) => {
      q(h.dom, "ln-api-queue:error", { operation: "ack", entryId: p.entryId, error: g });
    });
  }, a.prototype._onNack = function(o) {
    const h = this, p = o.detail || {};
    return c.nack(h.scope, p.entryId, p.reason, {
      maxAttempts: l,
      backoff: n
    }).then((g) => {
      if (g)
        return g.status === "failed" ? q(h.dom, "ln-api-queue:failed", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey,
          attempts: g.entry.attempts
        }) : g.status === "retry" ? h._scheduleTimer(g.entry.chainKey, g.delay) : g.status === "auth" && (h._paused = !0, q(h.dom, "ln-api-queue:paused", { reason: "auth" }), q(h.dom, "ln-api-queue:auth-required", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey
        })), h._emitPendingCount().then(() => {
          if (g.status === "dropped") return h._drain();
        });
    }).catch((g) => {
      q(h.dom, "ln-api-queue:error", { operation: "nack", entryId: p.entryId, error: g });
    });
  }, a.prototype._onRemap = function(o) {
    const h = this, p = o.detail || {};
    return c.remap(h.scope, p.oldKey, p.newId).catch((g) => {
      q(h.dom, "ln-api-queue:error", { operation: "remap", error: g });
    });
  }, a.prototype._onResolveCreate = function(o) {
    const h = this, p = o.detail || {};
    return c.resolveCreate(h.scope, p.entryId, p.oldKey, p.newId).then(() => h._emitPendingCount()).then(() => h._drain()).catch((g) => {
      q(h.dom, "ln-api-queue:error", {
        operation: "resolve-create",
        entryId: p.entryId,
        error: g
      });
    });
  }, a.prototype._onResume = function() {
    const o = this;
    return c.setPaused(o.scope, !1).then(() => (o._paused = !1, q(o.dom, "ln-api-queue:resumed", {}), o._drain())).catch((h) => {
      q(o.dom, "ln-api-queue:error", { operation: "resume", error: h });
    });
  }, a.prototype._onPause = function() {
    const o = this;
    return c.setPaused(o.scope, "manual").then(() => {
      o._paused = !0, q(o.dom, "ln-api-queue:paused", { reason: "manual" });
    }).catch((h) => {
      q(o.dom, "ln-api-queue:error", { operation: "pause", error: h });
    });
  }, a.prototype._onDrain = function() {
    const o = this;
    return c.resetFailed(o.scope).then(() => {
      const h = o._drainPromise;
      return h ? h.then(() => o._drain()) : o._drain();
    }).catch((h) => {
      q(o.dom, "ln-api-queue:error", { operation: "manual-drain", error: h });
    });
  }, a.prototype._onClear = function() {
    const o = this;
    return o._timers.forEach((h) => clearTimeout(h)), o._timers.clear(), c.clear(o.scope).then(() => {
      o._paused = !1, q(o.dom, "ln-api-queue:pending-count", { count: 0, scope: o.scope }), q(o.dom, "ln-api-queue:drained", { scope: o.scope });
    }).catch((h) => {
      q(o.dom, "ln-api-queue:error", { operation: "clear", error: h });
    });
  }, a.prototype._bindEvents = function() {
    const o = this;
    o._handlers = {
      enqueue: (h) => o._onEnqueue(h),
      ack: (h) => o._onAck(h),
      nack: (h) => o._onNack(h),
      remap: (h) => o._onRemap(h),
      resolveCreate: (h) => o._onResolveCreate(h),
      resume: () => o._onResume(),
      pause: () => o._onPause(),
      drain: () => o._onDrain(),
      clear: () => o._onClear()
    }, o.dom.addEventListener("ln-api-queue:request-enqueue", o._handlers.enqueue), o.dom.addEventListener("ln-api-queue:ack", o._handlers.ack), o.dom.addEventListener("ln-api-queue:nack", o._handlers.nack), o.dom.addEventListener("ln-api-queue:request-remap", o._handlers.remap), o.dom.addEventListener("ln-api-queue:resolve-create", o._handlers.resolveCreate), o.dom.addEventListener("ln-api-queue:request-resume", o._handlers.resume), o.dom.addEventListener("ln-api-queue:request-pause", o._handlers.pause), o.dom.addEventListener("ln-api-queue:request-drain", o._handlers.drain), o.dom.addEventListener("ln-api-queue:request-clear", o._handlers.clear);
  }, a.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const o = this;
    o.dom.removeEventListener("ln-api-queue:request-enqueue", o._handlers.enqueue), o.dom.removeEventListener("ln-api-queue:ack", o._handlers.ack), o.dom.removeEventListener("ln-api-queue:nack", o._handlers.nack), o.dom.removeEventListener("ln-api-queue:request-remap", o._handlers.remap), o.dom.removeEventListener("ln-api-queue:resolve-create", o._handlers.resolveCreate), o.dom.removeEventListener("ln-api-queue:request-resume", o._handlers.resume), o.dom.removeEventListener("ln-api-queue:request-pause", o._handlers.pause), o.dom.removeEventListener("ln-api-queue:request-drain", o._handlers.drain), o.dom.removeEventListener("ln-api-queue:request-clear", o._handlers.clear), window.removeEventListener("online", o._onlineHandler), o._timers.forEach((h) => clearTimeout(h)), o._timers.clear(), delete o.dom[e];
  }, U(t, e, a, "ln-api-queue", {
    attributes: s
  });
})();
function tr(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Ut(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function us(t, e, n) {
  const l = tr(t);
  return l === null || l < 0 ? 0 : Math.min(l, Math.min(e, n) / 2);
}
function fs(t) {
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
function ps(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, l = e.xField || "label", f = e.yField || "value", d = e.includeZero !== !1, s = us(e.padding, n.width, n.height), c = Array.isArray(t) ? t : [], a = [];
  for (let C = 0; C < c.length; C++) {
    const x = c[C] || {}, v = tr(x[f]);
    v !== null && a.push({
      record: x,
      sourceIndex: C,
      label: x[l] == null ? String(C + 1) : String(x[l]),
      value: v
    });
  }
  if (a.length === 0)
    return {
      points: [],
      linePoints: "",
      areaPoints: "",
      count: 0,
      min: null,
      max: null,
      domainMin: 0,
      domainMax: 1,
      baselineY: n.y + n.height - s
    };
  let o = a[0].value, h = a[0].value;
  for (let C = 1; C < a.length; C++)
    a[C].value < o && (o = a[C].value), a[C].value > h && (h = a[C].value);
  let p = o, g = h;
  d && (p = Math.min(0, p), g = Math.max(0, g)), p === g && (g === 0 ? g = 1 : g > 0 ? p = 0 : g = 0);
  const m = Math.max(1, n.width - s * 2), u = Math.max(1, n.height - s * 2), r = g - p, i = n.y + n.height - s - (0 - p) / r * u, _ = [];
  for (let C = 0; C < a.length; C++) {
    const x = a[C], v = a.length === 1 ? 0.5 : C / (a.length - 1), A = n.x + s + v * m, S = n.y + n.height - s - (x.value - p) / r * u;
    _.push({
      record: x.record,
      sourceIndex: x.sourceIndex,
      label: x.label,
      value: x.value,
      x: A,
      y: S,
      pointString: Ut(A) + "," + Ut(S)
    });
  }
  const y = _.map((C) => C.pointString).join(" ");
  let T = "";
  if (_.length > 0) {
    const C = _[0], x = _[_.length - 1], v = Ut(C.x) + "," + Ut(i), A = Ut(x.x) + "," + Ut(i);
    T = v + " " + y + " " + A;
  }
  return {
    points: _,
    linePoints: y,
    areaPoints: T,
    count: _.length,
    min: o,
    max: h,
    domainMin: p,
    domainMax: g,
    baselineY: i
  };
}
(function() {
  const t = "data-ln-chart", e = "lnChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (window[e] !== void 0) return;
  function l(o) {
    const h = o[e];
    h && h.requestData();
  }
  function f(o) {
    const h = o[e];
    h && h._render();
  }
  const d = {
    "data-ln-chart": { prop: "name", type: "string", read: $, fallback: "", effect: f, description: "Chart instance name or identifier" },
    "data-ln-chart-source": { type: "string", effect: l, description: "Source store or coordinator identifier" },
    "data-ln-chart-sort": { type: "string", effect: l, description: "Field name to sort chart series data by" },
    "data-ln-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: f, description: "Visual chart render type" },
    "data-ln-chart-x": { type: "string", effect: f, description: "Field name mapping to X axis" },
    "data-ln-chart-y": { type: "string", effect: f, description: "Field name mapping to Y axis" },
    "data-ln-chart-padding": { type: "integer", fallback: 20, min: 0, effect: f, description: "Internal plot padding in pixels" },
    "data-ln-chart-zero": { type: "boolean", effect: f, description: "Forces Y axis scale to start at zero" }
  }, s = X(d);
  function c(o, h) {
    o && (o.textContent = h);
  }
  function a(o) {
    this.dom = o, Q(this, o, s), this.source = o.getAttribute("data-ln-chart-source") || this.name, this.plot = o.querySelector("[data-ln-chart-plot]"), this.line = o.querySelector("[data-ln-chart-line]"), this.area = o.querySelector("[data-ln-chart-area]"), this.labels = o.querySelector("[data-ln-chart-labels]"), this.empty = o.querySelector("[data-ln-chart-empty]"), this.minimum = o.querySelector("[data-ln-chart-min]"), this.maximum = o.querySelector("[data-ln-chart-max]"), this.count = o.querySelector("[data-ln-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const h = this;
    return this._onSetData = function(p) {
      const g = p.detail || {};
      h._data = Array.isArray(g.data) ? g.data : [], h.isLoaded = !0, h._setLoading(!1), h._render();
    }, this._onSetLoading = function(p) {
      h._setLoading(!!(p.detail && p.detail.loading));
    }, this._onRefresh = function() {
      h.requestData();
    }, o.addEventListener("ln-chart:set-data", this._onSetData), o.addEventListener("ln-chart:set-loading", this._onSetLoading), o.addEventListener("ln-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  a.prototype._readOptions = function() {
    const o = this.dom.getAttribute("data-ln-chart-padding"), h = o === null ? NaN : Number(o), p = (this.dom.getAttribute("data-ln-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ln-chart-x") || "label",
      yField: this.dom.getAttribute("data-ln-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ln-chart-zero") !== "false",
      padding: Number.isFinite(h) && h >= 0 ? h : 16,
      type: p === "area" || p === "polygon" ? "area" : "line",
      viewBox: this.plot && fs(this.plot.getAttribute("viewBox")) || n
    };
  }, a.prototype._setLoading = function(o) {
    this.dom.classList.toggle("ln-chart--loading", o), this.dom.setAttribute("aria-busy", o ? "true" : "false");
  }, a.prototype._renderLabels = function(o) {
    if (!this.labels || (this.labels.replaceChildren(), o.count === 0)) return;
    const h = this.name + "-label", p = '[data-ln-template="' + h + '"]';
    if (!this.dom.querySelector(p) && !document.querySelector(p)) return;
    const g = ot(this.dom, h, "ln-chart");
    if (!g) return;
    const m = tt(this.dom);
    for (const u of o.points) {
      const r = g.cloneNode(!0);
      an(r, {
        label: u.label,
        value: st(u.value, m)
      }), this.labels.appendChild(r);
    }
  }, a.prototype._render = function() {
    const o = this._readOptions(), h = ps(this._data, o);
    this.model = h, this.line && (this.line.setAttribute("points", h.linePoints), this.line.toggleAttribute("hidden", h.count === 0)), this.area && (this.area.setAttribute("points", h.areaPoints), this.area.toggleAttribute("hidden", h.count === 0 || o.type !== "area"));
    const p = h.count === 0;
    this.dom.classList.toggle("ln-chart--empty", p), this.empty && this.empty.toggleAttribute("hidden", !p);
    const g = tt(this.dom);
    c(this.minimum, st(h.min, g)), c(this.maximum, st(h.max, g)), c(this.count, st(h.count, g)), this._renderLabels(h), q(this.dom, "ln-chart:rendered", {
      chart: this.name,
      count: h.count,
      min: h.min,
      max: h.max
    });
  }, a.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ln-chart-source") || this.name, q(this.dom, "ln-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: hs(this.dom.getAttribute("data-ln-chart-sort")),
      filters: {},
      search: ""
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-chart:set-data", this._onSetData), this.dom.removeEventListener("ln-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, U(t, e, a, "ln-chart", {
    attributes: d
  });
})();
(function() {
  const t = "data-ln-options", e = "lnOptions";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-options": { prop: "_storeName", type: "string", read: $, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ln-options-value": { prop: "_valueField", type: "string", read: $, fallback: "id", description: "Field name used for option value attribute" },
    "data-ln-options-label": { prop: "_labelField", type: "string", read: $, fallback: "name", description: "Field name used for option visible label text" }
  }, l = X(n);
  function f(d) {
    this.dom = d, Q(this, d, l);
    const s = this;
    return this._onSetData = function(c) {
      c.detail && s._rebuild(c.detail.data || []);
    }, d.addEventListener("ln-options:set-data", this._onSetData), q(d, "ln-options:request-data", { options: this._storeName }), this;
  }
  f.prototype._rebuild = function(d) {
    const s = this.dom, c = this._valueField, a = this._labelField, o = s.getAttribute("data-ln-value") || s.value, h = s.querySelectorAll("option");
    for (let g = h.length - 1; g >= 0; g--)
      h[g].value !== "" && s.removeChild(h[g]);
    for (let g = 0; g < d.length; g++) {
      const m = d[g], u = document.createElement("option");
      u.value = String(m[c]), u.textContent = m[a] != null ? m[a] : "", s.appendChild(u);
    }
    const p = s.options;
    for (let g = 0; g < p.length; g++)
      if (p[g].value === String(o)) {
        s.value = String(o);
        break;
      }
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-options:set-data", this._onSetData), delete this.dom[e]);
  }, U(t, e, f, "ln-options", {
    attributes: n
  });
})();
function ms(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), l = t.slice(e + 1).trim();
  if (!n) return null;
  const f = {};
  return f[n] = [l], f;
}
function gs(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ln-stat", e = "lnStat";
  if (window[e] !== void 0) return;
  const n = {
    "data-ln-stat": { prop: "_storeName", type: "string", read: $, fallback: "", description: "Store or entity name to count" },
    "data-ln-stat-filter": { prop: "_filterRaw", type: "string", read: $, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, l = X(n);
  function f(d) {
    return this.dom = d, Q(this, d, l), this._onSetCount = function(s) {
      d.textContent = gs(s.detail && s.detail.count), d.classList.remove("is-loading");
    }, d.addEventListener("ln-stat:set-count", this._onSetCount), q(d, "ln-stat:request-count", {
      stat: this._storeName,
      filters: ms(this._filterRaw)
    }), this;
  }
  f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, U(t, e, f, "ln-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ln-icon-sprite", e = "#ln-icon-", n = "#ln-icon-custom-", l = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
  let d = null;
  const s = (window.LN_ICON_CDN || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), c = (window.LN_ICON_CUSTOM_CDN || "").replace(/\/$/, ""), a = "lni:", o = "lni:v", h = "1";
  function p() {
    try {
      if (localStorage.getItem(o) !== h) {
        for (let y = localStorage.length - 1; y >= 0; y--) {
          const T = localStorage.key(y);
          T && T.indexOf(a) === 0 && localStorage.removeItem(T);
        }
        localStorage.setItem(o, h);
      }
    } catch {
    }
  }
  p();
  function g() {
    return d || (d = document.getElementById(t), d || (d = document.createElementNS("http://www.w3.org/2000/svg", "svg"), d.id = t, d.setAttribute("hidden", ""), d.setAttribute("aria-hidden", "true"), d.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(d, document.body.firstChild))), d;
  }
  function m(y) {
    return y.indexOf(n) === 0 ? c + "/" + y.slice(n.length) + ".svg" : s + "/" + y.slice(e.length) + ".svg";
  }
  function u(y, T) {
    const C = T.match(/viewBox="([^"]+)"/), x = C ? C[1] : "0 0 24 24", v = T.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), A = v ? v[1].trim() : "", S = T.match(/<svg([^>]*)>/i), b = S ? S[1] : "", w = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    w.id = y, w.setAttribute("viewBox", x), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(E) {
      const k = b.match(new RegExp(E + '="([^"]*)"'));
      k && w.setAttribute(E, k[1]);
    }), w.innerHTML = A, g().querySelector("defs").appendChild(w);
  }
  function r(y) {
    if (l.has(y) || f.has(y)) return;
    if (y.indexOf(n) === 0 && !c) {
      console.warn("[ln-icon] Custom icon requested but no CUSTOM_CDN configured:", y);
      return;
    }
    const T = y.slice(1);
    try {
      const x = localStorage.getItem(a + T);
      if (x) {
        u(T, x), l.add(y);
        return;
      }
    } catch {
    }
    f.add(y);
    const C = m(y);
    fetch(C).then(function(x) {
      if (!x.ok) throw new Error(x.status);
      return x.text();
    }).then(function(x) {
      u(T, x), l.add(y), f.delete(y);
      try {
        localStorage.setItem(a + T, x);
      } catch {
      }
    }).catch(function(x) {
      console.error("[ln-icon] Fetch failed for:", T, x), f.delete(y);
    });
  }
  function i(y) {
    const T = 'use[href^="' + e + '"], use[href^="' + n + '"]', C = y.querySelectorAll ? y.querySelectorAll(T) : [];
    if (y.matches && y.matches(T)) {
      const x = y.getAttribute("href");
      x && r(x);
    }
    Array.prototype.forEach.call(C, function(x) {
      const v = x.getAttribute("href");
      v && r(v);
    });
  }
  function _() {
    i(document), yt(function() {
      hn({
        query: 'use[href^="#ln-icon-"]',
        onInit: function(y) {
          i(y);
        }
      }), se(["href"], function(y) {
        if ((y.tagName ? y.tagName.toLowerCase() : "") === "use") {
          const C = y.getAttribute("href");
          C && (C.indexOf(e) === 0 || C.indexOf(n) === 0) && r(C);
        }
      });
    }, "ln-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", _) : _();
})();
const yn = /* @__PURE__ */ new Set([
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
function _s(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let l = 0; l <= e.length; l++) n[l] = [l];
  for (let l = 0; l <= t.length; l++) n[0][l] = l;
  for (let l = 1; l <= e.length; l++)
    for (let f = 1; f <= t.length; f++)
      e.charAt(l - 1) === t.charAt(f - 1) ? n[l][f] = n[l - 1][f - 1] : n[l][f] = Math.min(
        n[l - 1][f - 1] + 1,
        n[l][f - 1] + 1,
        n[l - 1][f] + 1
      );
  return n[e.length][t.length];
}
function bs(t, e = yn) {
  if (e.has(t)) return null;
  let n = null, l = 1 / 0;
  const f = Math.max(3, Math.floor(t.length * 0.4));
  for (const d of e) {
    if (Math.abs(t.length - d.length) > 3 || Math.abs(t.length - d.length) >= l) continue;
    const s = _s(t, d);
    s < l && (l = s, n = d);
  }
  return l <= f ? n : null;
}
function er(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function ys(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const l = [], f = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < f.length; d++) {
    const s = f[d];
    if (s.attributes)
      for (let c = 0; c < s.attributes.length; c++) {
        const a = s.attributes[c];
        if (a.name.startsWith("data-ln-") && a.name.endsWith("-for")) {
          const o = (a.value || "").trim();
          if (!o) {
            l.push({
              type: "id-empty",
              element: s,
              attribute: a.name,
              targetId: "",
              message: `[ln-debug] Empty ID reference in <${s.tagName.toLowerCase()} ${a.name}="">.`
            });
            continue;
          }
          e.getElementById(o) || e.querySelector("#" + er(o)) || l.push({
            type: "id-unresolved",
            element: s,
            attribute: a.name,
            targetId: o,
            message: `[ln-debug] Unresolved ID reference: <${s.tagName.toLowerCase()} ${a.name}="${o}"> targets "#${o}", but no element with id="${o}" exists in the document.`
          });
        }
      }
  }
  return l;
}
function vs(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const l = [], f = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < f.length; d++) {
    const s = f[d];
    if (s.attributes)
      for (let c = 0; c < s.attributes.length; c++) {
        const a = s.attributes[c];
        if (a.name.startsWith("data-ln-") && (a.name.endsWith("-source") || a.name.endsWith("-store")) && a.name !== "data-ln-data-store") {
          const h = (a.value || "").trim();
          if (!h) {
            l.push({
              type: "store-empty",
              element: s,
              attribute: a.name,
              storeName: "",
              message: `[ln-debug] Empty store reference in <${s.tagName.toLowerCase()} ${a.name}="">.`
            });
            continue;
          }
          const p = er(h), g = e.querySelector(`[data-ln-data-store="${p}"], [data-ln-store="${p}"]`), m = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(h);
          !g && !m && l.push({
            type: "store-unresolved",
            element: s,
            attribute: a.name,
            storeName: h,
            message: `[ln-debug] Unresolved store reference: <${s.tagName.toLowerCase()} ${a.name}="${h}"> targets store "${h}", but no [data-ln-data-store="${h}"] exists in the document.`
          });
        }
      }
  }
  return l;
}
function ws(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], l = Array.from(e.querySelectorAll("[data-ln-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ln-data-store") && l.unshift(e);
  const f = /* @__PURE__ */ new Map();
  for (let d = 0; d < l.length; d++) {
    const s = l[d], c = (s.getAttribute("data-ln-data-store") || "").trim();
    c && (f.has(c) || f.set(c, []), f.get(c).push(s));
  }
  for (const [d, s] of f.entries())
    s.length > 1 && n.push({
      type: "store-duplicate",
      storeName: d,
      elements: s,
      message: `[ln-debug] Duplicate store name: Multiple elements declare data-ln-data-store="${d}". Store names must be unique across the document.`
    });
  return n;
}
function As(t = typeof document < "u" ? document : null, e = yn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const l = [], f = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < f.length; d++) {
    const s = f[d];
    if (s.attributes)
      for (let c = 0; c < s.attributes.length; c++) {
        const a = s.attributes[c];
        if (!a.name.startsWith("data-ln-") || e.has(a.name)) continue;
        const o = bs(a.name, e);
        l.push({
          type: "attribute-unknown",
          element: s,
          attribute: a.name,
          suggestion: o,
          message: `[ln-debug] Unknown attribute "${a.name}" on <${s.tagName.toLowerCase()}>.${o ? ` Did you mean "${o}"?` : ""}`
        });
      }
  }
  return l;
}
function Je(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || yn, l = ys(t), f = vs(t), d = ws(t), s = As(t, n), c = [
    ...l,
    ...f,
    ...d,
    ...s
  ];
  if (!e.silent)
    for (let a = 0; a < c.length; a++)
      console.warn(c[a].message);
  return {
    idIssues: l,
    storeIssues: f,
    uniquenessIssues: d,
    spellingIssues: s,
    total: c.length
  };
}
let Me = null;
function me(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !Kt()) return;
  clearTimeout(Me);
  const l = () => {
    Me = setTimeout(() => {
      Me = null;
      const f = Je(t);
      n && n(f);
    }, e);
  };
  if (fi() > 0) return ht(l);
  l();
}
function Es(t, e, n, l) {
  t === "event" ? (console.groupCollapsed("[ln-debug] event", e), console.log("target", n), console.log("detail", l), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ln-debug] attr", e), console.log("target", n), console.log("old → new", l.oldValue, "→", l.newValue), console.groupEnd());
}
let It = [];
function Ss() {
  It = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && It.push(document.body);
}
function nr(t) {
  if (t === window || t === document)
    return It.indexOf(document.body) !== -1;
  for (let e = 0; e < It.length; e++)
    if (It[e].contains(t)) return !0;
  return !1;
}
function Ts(t, e, n, l) {
  nr(n) && Es(t, e, n, l);
}
function Ze() {
  Ss(), dr(It.length > 0 ? Ts : null, It.length > 0 ? nr : null);
}
function Qn() {
  Ze();
}
function Cs() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, yt(function() {
    Ze(), se(["data-ln-debug"], Ze);
  }, "ln-debug")));
}
(function() {
  const t = "data-ln-debug", e = "lnDebug";
  if (typeof window < "u" && window[e] !== void 0) return;
  const n = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  Cs();
  function l(d) {
    return this.dom = d, me(d), Qn(), this;
  }
  l.prototype.verify = function(d, s) {
    return Je(d || (this.dom ? this.dom.ownerDocument || this.dom : document), s);
  }, l.prototype.destroy = function() {
    delete this.dom[e], Qn();
  };
  const f = U(t, e, l, "ln-debug", {
    attributes: n,
    onInit: (d) => me(d),
    onSubtreeChange: (d) => me(d)
  });
  f.verify = function(d, s) {
    return Je(d || document, s);
  }, f.schedule = function(d, s, c) {
    return me(d || document, s, c);
  };
})();
