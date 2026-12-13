function x() {
  if (typeof window > "u") return !1;
  if (window.lnDebug === !0 || window.lnCore && window.lnCore._debugSink) return !0;
  if (typeof document < "u") {
    if (document.documentElement && document.documentElement.hasAttribute("data-ln-debug")) return !0;
    if (document.body)
      return document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null;
  }
  return !1;
}
function F(e) {
  if (typeof window > "u") return !1;
  if (window.lnDebug === !0) return !0;
  if (window.lnCore && window.lnCore._debugIsContained)
    return e ? window.lnCore._debugIsContained(e) : window.lnCore._debugSink !== null;
  if (e && e.closest) {
    const t = e.closest("[data-ln-debug]");
    return !(!t || typeof document < "u" && t === document.documentElement);
  }
  return typeof document < "u" && document.body ? document.body.hasAttribute("data-ln-debug") : !1;
}
if (typeof window < "u" && (window.lnCore = window.lnCore || {}, !window.lnCore._warnBound)) {
  window.lnCore._warnBound = !0;
  const e = console.warn;
  console.warn = function(...t) {
    if (typeof t[0] == "string" && (t[0].startsWith("[ln-") || t[0].startsWith("[lnCore"))) {
      let a = null;
      for (let r = 1; r < t.length; r++)
        if (t[r] && t[r].nodeType === 1) {
          a = t[r];
          break;
        }
      if (!F(a))
        return;
    }
    e.apply(console, t);
  };
}
function Ae(e, t) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = e, window.lnCore._debugIsContained = t || null;
}
function ve(e, t, n) {
  const a = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", t, e, a), e.dispatchEvent(new CustomEvent(t, {
    bubbles: !0,
    detail: a
  }));
}
function m(e, t) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      m(e, t);
    }), console.warn("[" + t + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  e();
}
function Se(e) {
  const t = e.querySelector('input[name="_method"]');
  return ((t && t.value !== "" ? t.value : e.method) || "").toUpperCase();
}
function xe(e, t) {
  const n = !!(t && t.typed), a = t && t.exclude, r = {}, i = e.elements, l = {};
  if (n)
    for (let d = 0; d < i.length; d++) {
      const o = i[d];
      o.name && o.type === "checkbox" && !o.disabled && (l[o.name] = (l[o.name] || 0) + 1);
    }
  for (let d = 0; d < i.length; d++) {
    const o = i[d];
    if (!(!o.name || o.disabled || o.type === "file" || o.type === "submit" || o.type === "button") && !(a && o.matches && o.matches(a)))
      if (o.type === "checkbox")
        n && l[o.name] === 1 ? r[o.name] = o.checked : (r[o.name] || (r[o.name] = []), o.checked && r[o.name].push(o.value));
      else if (o.type === "radio")
        o.checked && (r[o.name] = o.value);
      else if (o.type === "select-multiple") {
        r[o.name] = [];
        for (let s = 0; s < o.options.length; s++)
          o.options[s].selected && r[o.name].push(o.options[s].value);
      } else if (n && o.type === "hidden")
        r[o.name] = o.value;
      else if (n && (o.type === "number" || o.type === "range")) {
        const s = Number(o.value);
        r[o.name] = o.value === "" || isNaN(s) ? null : s;
      } else
        r[o.name] = o.value;
  }
  return r;
}
function J(e) {
  if (typeof e != "string") return !!e;
  const t = e.trim().toLowerCase();
  return t !== "false" && t !== "0" && t !== "" && t !== "off" && t !== "no";
}
function ke(e, t) {
  const n = e.elements, a = [], r = {};
  for (let i = 0; i < n.length; i++) {
    const l = n[i];
    l.name && l.type === "checkbox" && (r[l.name] = (r[l.name] || 0) + 1);
  }
  for (let i = 0; i < n.length; i++) {
    const l = n[i];
    if (l.type === "file" || l.type === "submit" || l.type === "button") continue;
    const d = l.getAttribute("data-ln-fill-as") || l.name;
    if (!d || !(d in t)) continue;
    const o = t[d];
    if (l.type === "checkbox") {
      if (Array.isArray(o))
        l.checked = o.indexOf(l.value) !== -1;
      else if (r[l.name] > 1) {
        const s = String(o).split(",").map(function(u) {
          return u.trim();
        });
        l.checked = s.indexOf(l.value) !== -1;
      } else
        l.checked = J(o);
      a.push(l);
    } else if (l.type === "radio")
      l.checked = l.value === String(o), a.push(l);
    else if (l.type === "select-multiple") {
      if (Array.isArray(o))
        for (let s = 0; s < l.options.length; s++)
          l.options[s].selected = o.indexOf(l.options[s].value) !== -1;
      a.push(l);
    } else
      l.value = o, l.tagName === "SELECT" && o != null && l.setAttribute("data-ln-value", o), a.push(l);
  }
  return a;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = J, window.lnCore.populateForm = ke, window.lnCore.serializeForm = xe, window.lnCore.resolveFormMethod = Se);
const K = {};
function _e(e, t) {
  K[e] = t;
}
function Ee(e) {
  return K[e] || { ingress: (t) => t, egress: (t) => t };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = _e, window.lnCore.getDataMapper = Ee);
function qe() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, m(function() {
    new MutationObserver(function() {
      ve(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const P = {};
function De(e, t) {
  if (!e || typeof t != "object") return;
  const n = e.toLowerCase().split("-")[0];
  P[n] = t;
}
function Ie(e) {
  if (!e) return null;
  const t = e.toLowerCase().split("-")[0];
  return P[t] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = De, window.lnCore.getLocaleFallback = Ie, window.lnCore.ensureLocaleObserver = qe);
function Le(e) {
  const t = e.length, n = new Int32Array(t), a = [];
  for (let l = 0; l < t; l++) {
    const d = e[l];
    let o = 0, s = a.length;
    for (; o < s; ) {
      const u = o + s >> 1;
      e[a[u]] < d ? o = u + 1 : s = u;
    }
    n[l] = o > 0 ? a[o - 1] : -1, a[o] = l;
  }
  const r = new Array(a.length);
  let i = a.length ? a[a.length - 1] : -1;
  for (let l = a.length - 1; l >= 0; l--)
    r[l] = e[i], i = n[i];
  return r;
}
function $e(e, t, n) {
  e.isConnected && typeof e.moveBefore == "function" ? e.moveBefore(t, n) : e.insertBefore(t, n);
}
function Oe(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (let c = 0; c < t.length; c++) n.set(t[c], c);
  const a = [];
  let r = !0, i = !1;
  for (let c = e.firstChild; c; c = c.nextSibling) {
    const f = n.get(c);
    if (f === void 0) {
      i = !0;
      continue;
    }
    a.length && f < a[a.length - 1] && (r = !1), a.push(f);
  }
  if (i)
    if (!a.length)
      e.textContent = "";
    else
      for (let c = e.firstChild; c; ) {
        const f = c.nextSibling;
        n.has(c) || e.removeChild(c), c = f;
      }
  const l = new Uint8Array(t.length), d = r ? a : Le(a);
  for (let c = 0; c < d.length; c++) l[d[c]] = 1;
  let o = null, s = null, u = null;
  for (let c = t.length - 1; c >= 0; c--) {
    const f = t[c];
    if (f.parentNode !== e) {
      s || (s = document.createDocumentFragment()), s.insertBefore(f, s.firstChild), u = f;
      continue;
    }
    s && (e.insertBefore(s, o), s = null, o = u), !l[c] && f.nextSibling !== o && $e(e, f, o), o = f;
  }
  s && e.insertBefore(s, o);
}
const A = /* @__PURE__ */ new Map();
function Te(e, t) {
  let n = A.has(e) ? A.get(e).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ln-template") !== e) && (n = document.querySelector('[data-ln-template="' + e + '"]'), n ? A.set(e, new WeakRef(n)) : A.delete(e)), n ? n.content.cloneNode(!0) : (console.warn("[" + (t || "ln-core") + '] Template "' + e + '" not found'), null);
}
const M = "[data-ln-fillable], [data-ln-render-key]";
function g(e, t) {
  const n = t.parentElement, a = n ? n.closest(M) : null;
  return a !== null && a !== e && e.contains(a);
}
function X(e, t) {
  const n = t === null ? "" : String(t);
  e.textContent !== n && (e.textContent = n);
}
function Y(e, t) {
  if (!e || !t) return e;
  const n = e.querySelector(M) !== null, a = e.querySelectorAll("[data-ln-field]");
  for (let d = 0; d < a.length; d++) {
    const o = a[d], s = t[o.getAttribute("data-ln-field")];
    s === void 0 || n && g(e, o) || X(o, s);
  }
  const r = e.querySelectorAll("[data-ln-attr]");
  for (let d = 0; d < r.length; d++) {
    const o = r[d];
    if (n && g(e, o)) continue;
    const s = o.getAttribute("data-ln-attr").split(",");
    for (let u = 0; u < s.length; u++) {
      const c = s[u].trim().split(":");
      if (c.length !== 2) continue;
      const f = c[0].trim(), w = t[c[1].trim()];
      if (w !== void 0)
        if (w === null)
          o.removeAttribute(f);
        else {
          const y = String(w);
          o.getAttribute(f) !== y && o.setAttribute(f, y);
        }
    }
  }
  const i = e.querySelectorAll("[data-ln-show]");
  for (let d = 0; d < i.length; d++) {
    const o = i[d], s = o.getAttribute("data-ln-show");
    s in t && !(n && g(e, o)) && o.classList.toggle("hidden", !t[s]);
  }
  const l = e.querySelectorAll("[data-ln-class]");
  for (let d = 0; d < l.length; d++) {
    const o = l[d];
    if (n && g(e, o)) continue;
    const s = o.getAttribute("data-ln-class").split(",");
    for (let u = 0; u < s.length; u++) {
      const c = s[u].trim().split(":");
      if (c.length !== 2) continue;
      const f = c[0].trim(), w = c[1].trim();
      w in t && o.classList.toggle(f, !!t[w]);
    }
  }
  return e;
}
function Re(e, t) {
  e.matches && e.matches("[data-ln-form], [data-ln-fillable]") && (window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", e, t ?? null), e.dispatchEvent(new CustomEvent("ln-fill", { detail: t ?? null, bubbles: !0 })));
  const n = e.querySelectorAll("[data-ln-form], [data-ln-fillable]");
  for (let a = 0; a < n.length; a++)
    window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", n[a], t ?? null), n[a].dispatchEvent(new CustomEvent("ln-fill", { detail: t ?? null, bubbles: !0 }));
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._fillBound || (window.lnCore._fillBound = !0, document.addEventListener("ln-fill", function(e) {
  if (!(!e.target.matches || !e.target.matches("[data-ln-fillable]")))
    if (e.detail)
      Y(e.target, e.detail);
    else {
      const t = e.target, n = t.querySelector(M) !== null, a = t.querySelectorAll("[data-ln-field]");
      for (let r = 0; r < a.length; r++)
        n && g(t, a[r]) || X(a[r], null);
    }
})));
function Z(e, t) {
  if (!e || !t) return e;
  const n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const i = n.currentNode;
    i.textContent.indexOf("{{") !== -1 && (i.textContent = i.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(l, d) {
        return t[d] != null ? t[d] : "";
      }
    ));
  }
  const a = function(i, l) {
    return t[l] != null ? t[l] : "";
  }, r = Array.from(e.querySelectorAll("*"));
  e.nodeType === 1 && r.push(e);
  for (let i = 0; i < r.length; i++) {
    const l = r[i], d = l.attributes;
    for (let o = 0; o < d.length; o++) {
      const s = d[o];
      s.value.indexOf("{{") !== -1 && l.setAttribute(s.name, s.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a));
    }
  }
  return e;
}
const $ = "data-ln-render-key";
function Fe(e, t) {
  const n = e.get(t);
  if (n === void 0) return;
  if (!Array.isArray(n))
    return e.delete(t), n;
  const a = n.shift();
  return n.length || e.delete(t), a;
}
function Me(e, t, n, a) {
  const r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let l = 0; l < t.length; l++) {
    const d = t[l].getAttribute($);
    r.has(d) ? i.add(d) : r.add(d);
  }
  i.size && console.warn(
    "[" + (a || "ln-core") + '] renderList "' + n + '": duplicate keys ' + Array.from(i).map(function(l) {
      return JSON.stringify(l);
    }).join(", "),
    e
  );
}
function Ne(e, t, n, a, r, i) {
  const l = /* @__PURE__ */ new Map();
  for (let o = e.firstChild; o; o = o.nextSibling) {
    const s = o.nodeType === 1 ? o.getAttribute($) : null;
    if (s === null) continue;
    const u = l.get(s);
    u === void 0 ? l.set(s, o) : Array.isArray(u) ? u.push(o) : l.set(s, [u, o]);
  }
  const d = [];
  for (let o = 0; o < t.length; o++) {
    const s = t[o], u = String(a(s));
    let c = Fe(l, u);
    if (!c) {
      const f = Te(n, i);
      if (!f || (Z(f, s), c = f.firstElementChild, !c)) continue;
      c.setAttribute($, u);
    }
    r(c, s, o), d.push(c);
  }
  Oe(e, d), x() && Me(e, d, n, i);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = Z, window.lnCore.fill = Y, window.lnCore.lnFill = Re, window.lnCore.renderList = Ne);
function O(e, t, n) {
  const a = e.getAttribute(t);
  return a === null ? n : a;
}
function ee(e, t, n) {
  const a = parseInt(e.getAttribute(t), 10);
  return isNaN(a) ? n : a;
}
function te(e, t, n = !1) {
  const a = e.getAttribute(t);
  if (a === null) return !!n;
  const r = a.trim().toLowerCase();
  return !(r === "false" || r === "0");
}
function ne(e, t) {
  return (e.getAttribute(t) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const I = /* @__PURE__ */ new Map();
function ae(e, t) {
  const n = (e ? e.join("|") : "") + "::" + t;
  if (I.has(n)) return I.get(n);
  const a = new Set(e || []), r = function(i, l) {
    const d = i.getAttribute(l);
    return d !== null && a.has(d) ? d : t;
  };
  return I.set(n, r), r;
}
function oe(e, t, n) {
  const a = parseFloat(e.getAttribute(t));
  return isNaN(a) ? n : a;
}
function re(e, t, n) {
  const a = e.getAttribute(t);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function le(e, t, n, a, r) {
  if (!e || t === null) return !0;
  const i = a || "ln-component", l = e.type;
  if (l === "trigger" || l === "marker" || l === "string" || l === "list" || !l || t === "" && e.fallback !== void 0)
    return !0;
  const d = (o) => {
    r ? console.warn(o, r) : console.warn(o);
  };
  if (l === "boolean") {
    const o = t.trim().toLowerCase();
    return o !== "" && o !== "true" && o !== "false" && o !== "1" && o !== "0" ? (d(`[${i}] Invalid value "${t}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (l === "enum") {
    const o = e.values || [];
    return o.includes(t) ? !0 : (d(`[${i}] Invalid value "${t}" for attribute "${n}". Allowed: ${o.join(", ")}. Fallback: "${e.fallback}".`), !1);
  }
  if (l === "integer") {
    if (!/^-?\d+$/.test(t))
      return d(`[${i}] Invalid integer "${t}" for attribute "${n}". Fallback: ${e.fallback}.`), !1;
    const o = parseInt(t, 10);
    return e.min !== void 0 && o < e.min ? (d(`[${i}] Value ${o} for attribute "${n}" is less than min (${e.min}).`), !1) : e.max !== void 0 && o > e.max ? (d(`[${i}] Value ${o} for attribute "${n}" is greater than max (${e.max}).`), !1) : !0;
  }
  if (l === "float")
    return isNaN(Number(t)) ? (d(`[${i}] Invalid float "${t}" for attribute "${n}". Fallback: ${e.fallback}.`), !1) : !0;
  if (l === "json")
    try {
      return JSON.parse(t), !0;
    } catch (o) {
      return d(`[${i}] Invalid JSON for attribute "${n}": ${o.message}. Fallback: ${e.fallback}.`), !1;
    }
  return !0;
}
function Be(e, t, n) {
  for (const a in n) {
    const [r, i, l] = n[a];
    Object.defineProperty(e, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return r(t, i, l);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return e;
}
function je(e) {
  const t = {};
  for (const n in e) {
    const a = e[n];
    if (!a || !a.prop) continue;
    let r = a.read;
    if (!r && a.type)
      switch (a.type) {
        case "enum":
          r = ae(a.values, a.fallback);
          break;
        case "integer":
          r = ee;
          break;
        case "float":
          r = oe;
          break;
        case "boolean":
          r = te;
          break;
        case "list":
          r = ne;
          break;
        case "json":
          r = re;
          break;
        case "string":
        default:
          r = O;
          break;
      }
    r || (r = O), t[a.prop] = [r, n, a.fallback];
  }
  return t;
}
function We(e) {
  const t = {};
  for (const n in e) {
    const a = e[n];
    a && a.effect && (t[n] = a.effect);
  }
  return Object.keys(t).length ? t : null;
}
function Ue(e) {
  if (e.onAttrChange && !e.declared) return null;
  const t = /* @__PURE__ */ new Set();
  if (e.effects) for (const n in e.effects) t.add(n);
  if (e.onAttrChange && e.declared) for (const n of e.declared) t.add(n);
  return t;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = Be, window.lnCore.attrSpec = je, window.lnCore.attrStr = O, window.lnCore.attrInt = ee, window.lnCore.attrBool = te, window.lnCore.attrList = ne, window.lnCore.attrEnum = ae, window.lnCore.attrFloat = oe, window.lnCore.attrJson = re);
function S(e, t) {
  if (!e[t.attribute]) {
    window.lnCore._persistSink && e.hasAttribute && e.hasAttribute("data-ln-persist") && window.lnCore._persistSink(e, t.selector);
    try {
      e[t.attribute] = new t.ComponentFn(e);
    } catch (n) {
      console.error("[" + t.attribute + "] init failed", e, n);
    }
  }
}
function ie(e, t, n, a) {
  if (e.nodeType !== 1) return;
  const i = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1 ? t : "[" + t + "]", l = { selector: t, attribute: n, ComponentFn: a };
  if (e.matches && e.matches(i) && S(e, l), e.querySelectorAll) {
    const d = e.querySelectorAll(i);
    for (let o = 0; o < d.length; o++)
      S(d[o], l);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function de() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function se(e) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(e) : setTimeout(e, 0)) : e();
}
function ce() {
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return e.byReactive = e.byReactive || /* @__PURE__ */ new Map(), e.reactiveWildcard = e.reactiveWildcard || [], e;
}
function ue(e) {
  const t = ce(), n = e.observed || [];
  for (let a = 0; a < n.length; a++) {
    const r = n[a];
    t.byAttr.has(r) || t.byAttr.set(r, []), t.byAttr.get(r).push(e);
  }
  if (t.byDeclaredAttr = t.byDeclaredAttr || /* @__PURE__ */ new Map(), e.attributes)
    for (const a in e.attributes) {
      t.byDeclaredAttr.has(a) || t.byDeclaredAttr.set(a, []);
      const r = t.byDeclaredAttr.get(a);
      r.some((i) => i.componentTag === e.componentTag) || r.push({
        spec: e.attributes[a],
        componentTag: e.componentTag
      });
    }
  if (e.onAttrChange || e.effects) {
    t.reactive.push(e);
    const a = Ue(e);
    if (a === null)
      t.reactiveWildcard.push(e);
    else
      for (const r of a)
        t.byReactive.has(r) || t.byReactive.set(r, []), t.byReactive.get(r).push(e);
  }
  e.persist && t.persist.push(e);
}
function z(e, t, n, a) {
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    if (!t[i.attribute]) continue;
    const l = i.effects && i.effects[n];
    l ? l(t, n, a) : i.onAttrChange && (!i.declared || i.declared.has(n)) && i.onAttrChange(t, n, a);
  }
}
function Ve(e) {
  const t = e.attributeName, n = t.indexOf("data-ln-") === 0, a = ce(), r = a.byAttr.get(t), i = x() && a.byDeclaredAttr && a.byDeclaredAttr.has(t);
  if (!n && !r && !i)
    return;
  const l = e.target;
  if (e.oldValue !== l.getAttribute(t)) {
    if (i && F(l)) {
      const d = a.byDeclaredAttr.get(t), o = l.getAttribute(t);
      for (let s = 0; s < d.length; s++)
        le(d[s].spec, o, t, d[s].componentTag, l);
    }
    if (window.lnCore._debugSink && (n || r) && window.lnCore._debugSink("attr", t, l, { oldValue: e.oldValue, newValue: l.getAttribute(t) }), n) {
      const d = a.byReactive.get(t);
      d && z(d, l, t, e.oldValue), a.reactiveWildcard.length && z(a.reactiveWildcard, l, t, e.oldValue);
    }
    if (r)
      for (let d = 0; d < r.length; d++) {
        const o = r[d];
        if (o.handler) {
          o.handler(l, t, e.oldValue);
          continue;
        }
        o.onAttributeChange && l[o.attribute] ? o.onAttributeChange(l, t) : (ie(l, o.selector, o.attribute, o.ComponentFn), o.onInit && o.onInit(l));
      }
  }
}
function fe() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, m(function() {
    new MutationObserver(function(t) {
      for (let n = 0; n < t.length; n++)
        try {
          Ve(t[n]);
        } catch (a) {
          console.error("[ln-core] mutation handler failed", t[n].target, a);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ln-core"));
}
function N() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function B() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function G(e, t) {
  if (!document.contains(e))
    if (t.attribute) {
      const n = e[t.attribute];
      if (n && typeof n.destroy == "function")
        try {
          n.destroy();
        } catch (a) {
          console.error("[" + t.attribute + "] destroy failed", e, a);
        }
      delete e[t.attribute];
    } else t.onDestroy && t.onDestroy(e);
}
function we(e) {
  const t = N();
  if (!t.length) return;
  const n = e.target;
  if (n) {
    const r = n.nodeType === 1 ? n : n.parentElement;
    if (r && (r.isContentEditable || r.closest && r.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = B();
  if (e.target && a.length)
    for (let r = 0; r < a.length; r++) {
      const i = a[r], l = i.query, d = e.target.nodeType === 1 ? e.target.matches && e.target.matches(l) ? e.target : e.target.closest ? e.target.closest(l) : null : e.target.parentElement && e.target.parentElement.closest ? e.target.parentElement.closest(l) : null;
      d && i.onSubtreeChange(d, e);
    }
  for (let r = 0; r < e.addedNodes.length; r++) {
    const i = e.addedNodes[r];
    if (i.nodeType !== 1) continue;
    const l = !!(i.firstElementChild || i.children && i.children.length);
    for (let d = 0; d < t.length; d++) {
      const o = t[d], s = o.query;
      if (s && (i.matches && i.matches(s) && (o.ComponentFn && S(i, o), o.onInit && o.onInit(i)), l && i.querySelectorAll)) {
        const u = i.querySelectorAll(s);
        for (let c = 0; c < u.length; c++)
          o.ComponentFn && S(u[c], o), o.onInit && o.onInit(u[c]);
      }
    }
  }
  for (let r = 0; r < e.removedNodes.length; r++) {
    const i = e.removedNodes[r];
    if (i.nodeType !== 1 || document.contains(i)) continue;
    const l = !!(i.firstElementChild || i.children && i.children.length);
    for (let d = 0; d < t.length; d++) {
      const o = t[d], s = o.query;
      if (s && (i.matches && i.matches(s) && G(i, o), l && i.querySelectorAll)) {
        const u = i.querySelectorAll(s);
        for (let c = 0; c < u.length; c++) G(u[c], o);
      }
    }
  }
}
function he() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, m(function() {
    const e = new MutationObserver(function(t) {
      for (let n = 0; n < t.length; n++) {
        const a = t[n];
        if (a.type === "childList")
          try {
            we(a);
          } catch (r) {
            console.error("[ln-core] lifecycle handler failed", a.target, r);
          }
      }
    });
    window.lnCore._lifecycleObserver = e, e.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ln-core"));
}
function He(e) {
  if (typeof window > "u") return e();
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._lifecycleObserver;
  if (!t) return e();
  const n = t.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const r = n[a];
    if (r.type === "childList")
      try {
        we(r);
      } catch (i) {
        console.error("[ln-core] lifecycle handler failed", r.target, i);
      }
  }
  t.disconnect();
  try {
    return e();
  } finally {
    t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }
}
function ze(e, t) {
  ue({ observed: e, handler: t }), fe();
}
function Ge(e) {
  if (!e || !e.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  N().push(e), e.onSubtreeChange && B().push(e), he();
}
function pe(e, t, n, a, r = {}) {
  const i = r.extraAttributes || [], l = r.onAttributeChange || null, d = r.onSubtreeChange || null, o = r.onInit || null, s = r.onAttrChange || null, u = r.effects || null, c = r.attributes || null, f = c ? We(c) : u, w = c ? new Set(Object.keys(c)) : null, y = r.persist || null;
  function C(_) {
    const h = _ || document.body;
    if (ie(h, e, t, n), c && x())
      for (const b in c) {
        const Ce = c[b], E = Array.from(h.querySelectorAll("[" + b + "]"));
        h.matches && h.matches("[" + b + "]") && E.push(h);
        for (let q = 0; q < E.length; q++) {
          const D = E[q];
          F(D) && le(Ce, D.getAttribute(b), b, a, D);
        }
      }
    o && o(h);
  }
  const k = [];
  if (e.indexOf("[") !== -1) {
    const _ = /\[([\w-]+)/g;
    let h;
    for (; (h = _.exec(e)) !== null; )
      k.push(h[1]);
  } else
    k.push(e);
  ue({
    selector: e,
    attribute: t,
    componentTag: a,
    attributes: c,
    ComponentFn: n,
    onInit: o,
    observed: k.concat(i),
    onAttributeChange: l,
    onAttrChange: s,
    effects: f,
    declared: w,
    persist: y
  }), fe();
  const ye = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1, U = r.subtreeQuery || (ye ? e : "[" + e + "]"), V = {
    selector: e,
    attribute: t,
    ComponentFn: n,
    onInit: o,
    onSubtreeChange: d,
    query: U
  };
  N().push(V), d && U && B().push(V), he(), window[t] = C, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = pe, window.lnCore.observeLifecycle = Ge, window.lnCore.withoutLifecycle = He);
  function H() {
    de() > 0 ? se(function() {
      C(document.body);
    }) : C(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", H) : H(), C;
}
function be(e) {
  return (e || "").replace(/^#/, "");
}
function j(e) {
  const t = e === void 0 ? location.hash : e, n = {}, a = be(t);
  if (!a) return n;
  const r = a.split("&");
  for (let i = 0; i < r.length; i++) {
    const l = r[i];
    if (!l) continue;
    const d = l.indexOf(":"), o = d > -1 ? l.slice(0, d) : l, s = d > -1 ? l.slice(d + 1) : "";
    if (o)
      try {
        n[o] = decodeURIComponent(s);
      } catch {
        n[o] = s;
      }
  }
  return n;
}
function Qe(e) {
  if (!e) return null;
  const t = j();
  return e in t ? t[e] : null;
}
function Je(e, t) {
  if (!e) return;
  const n = j();
  t == null ? delete n[e] : n[e] = String(t);
  const r = Object.keys(n).map(function(i) {
    const l = n[i];
    return l === "" ? i : i + ":" + encodeURIComponent(l);
  }).join("&");
  be(location.hash) !== r && (location.hash = r);
}
function Ke(e) {
  return e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey ? !1 : (e.preventDefault(), !0);
}
function Pe(e, t) {
  if (!e || !e.hasAttribute("data-ln-hash")) return null;
  const n = e.getAttribute("data-ln-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = e.getAttribute("data-ln-sort") || e.getAttribute("data-ln-search-for") || e.getAttribute("data-ln-search") || e.getAttribute("data-ln-filter") || e.id;
  return a ? t ? a + "-" + t : a : t || null;
}
function Xe(e, t) {
  return !t || t === "none" || e === null || e === void 0 ? null : String(e) + "." + t;
}
function Ye(e) {
  return !e || typeof e != "string" ? null : e.endsWith(".asc") ? { fieldOrColumn: e.slice(0, -4), direction: "asc" } : e.endsWith(".desc") ? { fieldOrColumn: e.slice(0, -5), direction: "desc" } : null;
}
function Ze(e, t) {
  return !e || !Array.isArray(t) || t.length === 0 ? null : e + ":" + t.map(encodeURIComponent).join(",");
}
function et(e) {
  if (!e || typeof e != "string") return null;
  const t = e.indexOf(":");
  if (t === -1) return null;
  const n = e.slice(0, t), a = e.slice(t + 1), r = a ? a.split(",").map(function(i) {
    try {
      return decodeURIComponent(i);
    } catch {
      return i;
    }
  }).filter(Boolean) : [];
  return { key: n, values: r };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = j, window.lnCore.hashGet = Qe, window.lnCore.hashSet = Je, window.lnCore.hashLinkClick = Ke, window.lnCore.resolveHashNamespace = Pe, window.lnCore.hashSortEncode = Xe, window.lnCore.hashSortDecode = Ye, window.lnCore.hashFilterEncode = Ze, window.lnCore.hashFilterDecode = et);
function tt(e) {
  return (e || "").replace(/^\?/, "");
}
function nt(e) {
  const t = e === void 0 ? typeof window < "u" ? window.location.search : "" : e, n = {}, a = tt(t);
  if (!a) return n;
  const r = new URLSearchParams(a);
  for (const [i, l] of r.entries())
    n[i] = l;
  return n;
}
function at(e) {
  if (!e || typeof window > "u") return null;
  const t = new URLSearchParams(window.location.search);
  return t.has(e) ? t.get(e) : null;
}
function ot(e, t) {
  if (!e || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (t == null || t === "" ? n.searchParams.delete(e) : n.searchParams.set(e, String(t)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function rt(e, t) {
  if (!e || !e.hasAttribute("data-ln-query")) return null;
  const n = e.getAttribute("data-ln-query");
  if (n && n.trim() !== "") return n.trim();
  const a = e.getAttribute("data-ln-sort") || e.getAttribute("data-ln-search-for") || e.getAttribute("data-ln-search") || e.getAttribute("data-ln-filter") || e.id;
  return a ? t ? a + "_" + t : a : t || null;
}
function lt(e, t) {
  return !t || t === "none" || e === null || e === void 0 ? null : String(e) + "." + t;
}
function it(e, t) {
  if (e && typeof e == "string") {
    if (e.endsWith(".asc"))
      return { fieldOrColumn: e.slice(0, -4), direction: "asc" };
    if (e.endsWith(".desc"))
      return { fieldOrColumn: e.slice(0, -5), direction: "desc" };
  }
  if (t && typeof t == "object") {
    const n = t.sort_field || t.sort_by;
    if (n) {
      const a = t.sort_dir && String(t.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: n, direction: a };
    }
  }
  return null;
}
function dt(e) {
  return !Array.isArray(e) || e.length === 0 ? null : e.map(encodeURIComponent).join(",");
}
function st(e) {
  return !e || typeof e != "string" ? [] : e.split(",").map(function(t) {
    try {
      return decodeURIComponent(t.trim());
    } catch {
      return t.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = nt, window.lnCore.queryGet = at, window.lnCore.querySet = ot, window.lnCore.resolveQueryParam = rt, window.lnCore.querySortEncode = lt, window.lnCore.querySortDecode = it, window.lnCore.queryFilterEncode = dt, window.lnCore.queryFilterDecode = st);
function ct() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (e) => {
    const t = Math.random() * 16 | 0;
    return (e === "x" ? t : t & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = ct);
const W = /* @__PURE__ */ new Set([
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
function ut(e, t) {
  if (e === t) return 0;
  if (!e.length) return t.length;
  if (!t.length) return e.length;
  const n = [];
  for (let a = 0; a <= t.length; a++) n[a] = [a];
  for (let a = 0; a <= e.length; a++) n[0][a] = a;
  for (let a = 1; a <= t.length; a++)
    for (let r = 1; r <= e.length; r++)
      t.charAt(a - 1) === e.charAt(r - 1) ? n[a][r] = n[a - 1][r - 1] : n[a][r] = Math.min(
        n[a - 1][r - 1] + 1,
        n[a][r - 1] + 1,
        n[a - 1][r] + 1
      );
  return n[t.length][e.length];
}
function ft(e, t = W) {
  if (t.has(e)) return null;
  let n = null, a = 1 / 0;
  const r = Math.max(3, Math.floor(e.length * 0.4));
  for (const i of t) {
    if (Math.abs(e.length - i.length) > 3 || Math.abs(e.length - i.length) >= a) continue;
    const l = ut(e, i);
    l < a && (a = l, n = i);
  }
  return a <= r ? n : null;
}
function ge(e) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(e) : e.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function wt(e = document) {
  const t = e.ownerDocument || e, n = e.nodeType === 9 ? e.body || e.documentElement : e;
  if (!n) return [];
  const a = [], r = [n, ...n.querySelectorAll("*")];
  for (let i = 0; i < r.length; i++) {
    const l = r[i];
    if (l.attributes)
      for (let d = 0; d < l.attributes.length; d++) {
        const o = l.attributes[d];
        if (o.name.startsWith("data-ln-") && o.name.endsWith("-for")) {
          const s = (o.value || "").trim();
          if (!s) {
            a.push({
              type: "id-empty",
              element: l,
              attribute: o.name,
              targetId: "",
              message: `[ln-debug] Empty ID reference in <${l.tagName.toLowerCase()} ${o.name}="">.`
            });
            continue;
          }
          t.getElementById(s) || t.querySelector("#" + ge(s)) || a.push({
            type: "id-unresolved",
            element: l,
            attribute: o.name,
            targetId: s,
            message: `[ln-debug] Unresolved ID reference: <${l.tagName.toLowerCase()} ${o.name}="${s}"> targets "#${s}", but no element with id="${s}" exists in the document.`
          });
        }
      }
  }
  return a;
}
function ht(e = document) {
  const t = e.ownerDocument || e, n = e.nodeType === 9 ? e.body || e.documentElement : e;
  if (!n) return [];
  const a = [], r = [n, ...n.querySelectorAll("*")];
  for (let i = 0; i < r.length; i++) {
    const l = r[i];
    if (l.attributes)
      for (let d = 0; d < l.attributes.length; d++) {
        const o = l.attributes[d];
        if (o.name.startsWith("data-ln-") && (o.name.endsWith("-source") || o.name.endsWith("-store")) && o.name !== "data-ln-data-store") {
          const u = (o.value || "").trim();
          if (!u) {
            a.push({
              type: "store-empty",
              element: l,
              attribute: o.name,
              storeName: "",
              message: `[ln-debug] Empty store reference in <${l.tagName.toLowerCase()} ${o.name}="">.`
            });
            continue;
          }
          const c = ge(u), f = t.querySelector(`[data-ln-data-store="${c}"], [data-ln-store="${c}"]`), w = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(u);
          !f && !w && a.push({
            type: "store-unresolved",
            element: l,
            attribute: o.name,
            storeName: u,
            message: `[ln-debug] Unresolved store reference: <${l.tagName.toLowerCase()} ${o.name}="${u}"> targets store "${u}", but no [data-ln-data-store="${u}"] exists in the document.`
          });
        }
      }
  }
  return a;
}
function pt(e = document) {
  e.ownerDocument;
  const t = e.nodeType === 9 ? e.body || e.documentElement : e;
  if (!t) return [];
  const n = [], a = Array.from(t.querySelectorAll("[data-ln-data-store]"));
  t.hasAttribute && t.hasAttribute("data-ln-data-store") && a.unshift(t);
  const r = /* @__PURE__ */ new Map();
  for (let i = 0; i < a.length; i++) {
    const l = a[i], d = (l.getAttribute("data-ln-data-store") || "").trim();
    d && (r.has(d) || r.set(d, []), r.get(d).push(l));
  }
  for (const [i, l] of r.entries())
    l.length > 1 && n.push({
      type: "store-duplicate",
      storeName: i,
      elements: l,
      message: `[ln-debug] Duplicate store name: Multiple elements declare data-ln-data-store="${i}". Store names must be unique across the document.`
    });
  return n;
}
function bt(e = typeof document < "u" ? document : null, t = W) {
  const n = e && (e.nodeType === 9 ? e.body || e.documentElement : e);
  if (!n) return [];
  const a = [], r = [n, ...n.querySelectorAll("*")];
  for (let i = 0; i < r.length; i++) {
    const l = r[i];
    if (l.attributes)
      for (let d = 0; d < l.attributes.length; d++) {
        const o = l.attributes[d];
        if (!o.name.startsWith("data-ln-") || t.has(o.name)) continue;
        const s = ft(o.name, t);
        a.push({
          type: "attribute-unknown",
          element: l,
          attribute: o.name,
          suggestion: s,
          message: `[ln-debug] Unknown attribute "${o.name}" on <${l.tagName.toLowerCase()}>.${s ? ` Did you mean "${s}"?` : ""}`
        });
      }
  }
  return a;
}
function T(e = typeof document < "u" ? document : null, t = {}) {
  if (!e)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = t.validAttributes || W, a = wt(e), r = ht(e), i = pt(e), l = bt(e, n), d = [
    ...a,
    ...r,
    ...i,
    ...l
  ];
  if (!t.silent)
    for (let o = 0; o < d.length; o++)
      console.warn(d[o].message);
  return {
    idIssues: a,
    storeIssues: r,
    uniquenessIssues: i,
    spellingIssues: l,
    total: d.length
  };
}
let L = null;
function v(e = typeof document < "u" ? document : null, t = 50, n = null) {
  if (!e || !x()) return;
  clearTimeout(L);
  const a = () => {
    L = setTimeout(() => {
      L = null;
      const r = T(e);
      n && n(r);
    }, t);
  };
  if (de() > 0) return se(a);
  a();
}
function gt(e, t, n, a) {
  e === "event" ? (console.groupCollapsed("[ln-debug] event", t), console.log("target", n), console.log("detail", a), console.groupEnd()) : e === "attr" && (console.groupCollapsed("[ln-debug] attr", t), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let p = [];
function mt() {
  p = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && p.push(document.body);
}
function me(e) {
  if (e === window || e === document)
    return p.indexOf(document.body) !== -1;
  for (let t = 0; t < p.length; t++)
    if (p[t].contains(e)) return !0;
  return !1;
}
function yt(e, t, n, a) {
  me(n) && gt(e, t, n, a);
}
function R() {
  mt(), Ae(p.length > 0 ? yt : null, p.length > 0 ? me : null);
}
function Q() {
  R();
}
function Ct() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, m(function() {
    R(), ze(["data-ln-debug"], R);
  }, "ln-debug")));
}
(function() {
  const e = "data-ln-debug", t = "lnDebug";
  if (typeof window < "u" && window[t] !== void 0) return;
  const n = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  Ct();
  function a(i) {
    return this.dom = i, v(i), Q(), this;
  }
  a.prototype.verify = function(i, l) {
    return T(i || (this.dom ? this.dom.ownerDocument || this.dom : document), l);
  }, a.prototype.destroy = function() {
    delete this.dom[t], Q();
  };
  const r = pe(e, t, a, "ln-debug", {
    attributes: n,
    onInit: (i) => v(i),
    onSubtreeChange: (i) => v(i)
  });
  r.verify = function(i, l) {
    return T(i || document, l);
  }, r.schedule = function(i, l, d) {
    return v(i || document, l, d);
  };
})();
export {
  v as scheduleVerification,
  T as verifyDOM
};
