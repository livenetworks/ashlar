function X() {
  return typeof window > "u" ? !1 : window.lnDebug === !0 ? !0 : !!(window.lnCore && window.lnCore._debugSink);
}
function x() {
  if (X()) return !0;
  if (typeof document < "u") {
    if (document.documentElement && document.documentElement.hasAttribute("data-ln-debug")) return !0;
    if (document.body)
      return document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null;
  }
  return !1;
}
function N(e) {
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
      if (!N(a))
        return;
    }
    e.apply(console, t);
  };
}
function Ie(e, t) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = e, window.lnCore._debugIsContained = t || null;
}
function Y(e, t, n) {
  const a = n || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", t, e, a), e.dispatchEvent(new CustomEvent(t, {
    bubbles: !0,
    detail: a
  }));
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.dispatch = Y);
function y(e, t) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      y(e, t);
    }), console.warn("[" + t + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  e();
}
function qe(e) {
  const t = e.querySelector('input[name="_method"]');
  return ((t && t.value !== "" ? t.value : e.method) || "").toUpperCase();
}
function De(e, t) {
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
function Z(e) {
  if (typeof e != "string") return !!e;
  const t = e.trim().toLowerCase();
  return t !== "false" && t !== "0" && t !== "" && t !== "off" && t !== "no";
}
function Le(e, t) {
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
        l.checked = Z(o);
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
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = Z, window.lnCore.populateForm = Le, window.lnCore.serializeForm = De, window.lnCore.resolveFormMethod = qe);
const ee = {};
function $e(e, t) {
  ee[e] = t;
}
function Oe(e) {
  return ee[e] || { ingress: (t) => t, egress: (t) => t };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = $e, window.lnCore.getDataMapper = Oe);
function Te() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, y(function() {
    new MutationObserver(function() {
      Y(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const te = {};
function Me(e, t) {
  if (!e || typeof t != "object") return;
  const n = e.toLowerCase().split("-")[0];
  te[n] = t;
}
function Re(e) {
  if (!e) return null;
  const t = e.toLowerCase().split("-")[0];
  return te[t] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = Me, window.lnCore.getLocaleFallback = Re, window.lnCore.ensureLocaleObserver = Te);
function Fe(e) {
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
function Be(e, t, n) {
  e.isConnected && typeof e.moveBefore == "function" ? e.moveBefore(t, n) : e.insertBefore(t, n);
}
function Ne(e, t) {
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
  const l = new Uint8Array(t.length), d = r ? a : Fe(a);
  for (let c = 0; c < d.length; c++) l[d[c]] = 1;
  let o = null, s = null, u = null;
  for (let c = t.length - 1; c >= 0; c--) {
    const f = t[c];
    if (f.parentNode !== e) {
      s || (s = document.createDocumentFragment()), s.insertBefore(f, s.firstChild), u = f;
      continue;
    }
    s && (e.insertBefore(s, o), s = null, o = u), !l[c] && f.nextSibling !== o && Be(e, f, o), o = f;
  }
  s && e.insertBefore(s, o);
}
const A = /* @__PURE__ */ new Map();
function je(e, t) {
  let n = A.has(e) ? A.get(e).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ln-template") !== e) && (n = document.querySelector('[data-ln-template="' + e + '"]'), n ? A.set(e, new WeakRef(n)) : A.delete(e)), n ? n.content.cloneNode(!0) : (console.warn("[" + (t || "ln-core") + '] Template "' + e + '" not found'), null);
}
const j = "[data-ln-fillable], [data-ln-render-key]";
function m(e, t) {
  const n = t.parentElement, a = n ? n.closest(j) : null;
  return a !== null && a !== e && e.contains(a);
}
function ne(e, t) {
  const n = t === null ? "" : String(t);
  e.textContent !== n && (e.textContent = n);
}
function ae(e, t) {
  if (!e || !t) return e;
  const n = e.querySelector(j) !== null, a = e.querySelectorAll("[data-ln-field]");
  for (let d = 0; d < a.length; d++) {
    const o = a[d], s = t[o.getAttribute("data-ln-field")];
    s === void 0 || n && m(e, o) || ne(o, s);
  }
  const r = e.querySelectorAll("[data-ln-attr]");
  for (let d = 0; d < r.length; d++) {
    const o = r[d];
    if (n && m(e, o)) continue;
    const s = o.getAttribute("data-ln-attr").split(",");
    for (let u = 0; u < s.length; u++) {
      const c = s[u].trim().split(":");
      if (c.length !== 2) continue;
      const f = c[0].trim(), w = t[c[1].trim()];
      if (w !== void 0)
        if (w === null)
          o.hasAttribute(f) && (o.removeAttribute(f), f === "value" && "value" in o && (o.value = ""));
        else {
          const b = String(w);
          o.getAttribute(f) !== b && (o.setAttribute(f, b), f === "value" && "value" in o && (o.value = b));
        }
    }
  }
  const i = e.querySelectorAll("[data-ln-show]");
  for (let d = 0; d < i.length; d++) {
    const o = i[d], s = o.getAttribute("data-ln-show");
    s in t && !(n && m(e, o)) && o.classList.toggle("hidden", !t[s]);
  }
  const l = e.querySelectorAll("[data-ln-class]");
  for (let d = 0; d < l.length; d++) {
    const o = l[d];
    if (n && m(e, o)) continue;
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
function We(e, t) {
  e.matches && e.matches("[data-ln-form], [data-ln-fillable]") && (window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", e, t ?? null), e.dispatchEvent(new CustomEvent("ln-fill", { detail: t ?? null, bubbles: !0 })));
  const n = e.querySelectorAll("[data-ln-form], [data-ln-fillable]");
  for (let a = 0; a < n.length; a++)
    window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", n[a], t ?? null), n[a].dispatchEvent(new CustomEvent("ln-fill", { detail: t ?? null, bubbles: !0 }));
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._fillBound || (window.lnCore._fillBound = !0, document.addEventListener("ln-fill", function(e) {
  if (!(!e.target.matches || !e.target.matches("[data-ln-fillable]")))
    if (e.detail)
      ae(e.target, e.detail);
    else {
      const t = e.target, n = t.querySelector(j) !== null, a = t.querySelectorAll("[data-ln-field]");
      for (let r = 0; r < a.length; r++)
        n && m(t, a[r]) || ne(a[r], null);
    }
})));
function oe(e, t) {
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
const O = "data-ln-render-key";
function Ue(e, t) {
  const n = e.get(t);
  if (n === void 0) return;
  if (!Array.isArray(n))
    return e.delete(t), n;
  const a = n.shift();
  return n.length || e.delete(t), a;
}
function Ve(e, t, n, a) {
  const r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let l = 0; l < t.length; l++) {
    const d = t[l].getAttribute(O);
    r.has(d) ? i.add(d) : r.add(d);
  }
  i.size && console.warn(
    "[" + (a || "ln-core") + '] renderList "' + n + '": duplicate keys ' + Array.from(i).map(function(l) {
      return JSON.stringify(l);
    }).join(", "),
    e
  );
}
function He(e, t, n, a, r, i) {
  const l = /* @__PURE__ */ new Map();
  for (let o = e.firstChild; o; o = o.nextSibling) {
    const s = o.nodeType === 1 ? o.getAttribute(O) : null;
    if (s === null) continue;
    const u = l.get(s);
    u === void 0 ? l.set(s, o) : Array.isArray(u) ? u.push(o) : l.set(s, [u, o]);
  }
  const d = [];
  for (let o = 0; o < t.length; o++) {
    const s = t[o], u = String(a(s));
    let c = Ue(l, u);
    if (!c) {
      const f = je(n, i);
      if (!f || (oe(f, s), c = f.firstElementChild, !c)) continue;
      c.setAttribute(O, u);
    }
    r(c, s, o), d.push(c);
  }
  Ne(e, d), x() && Ve(e, d, n, i);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = oe, window.lnCore.fill = ae, window.lnCore.lnFill = We, window.lnCore.renderList = He);
function T(e, t, n) {
  const a = e.getAttribute(t);
  return a === null ? n : a;
}
function re(e, t, n) {
  const a = parseInt(e.getAttribute(t), 10);
  return isNaN(a) ? n : a;
}
function le(e, t, n = !1) {
  const a = e.getAttribute(t);
  if (a === null) return !!n;
  const r = a.trim().toLowerCase();
  return !(r === "false" || r === "0");
}
function ie(e, t) {
  return (e.getAttribute(t) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const D = /* @__PURE__ */ new Map();
function de(e, t) {
  const n = (e ? e.join("|") : "") + "::" + t;
  if (D.has(n)) return D.get(n);
  const a = new Set(e || []), r = function(i, l) {
    const d = i.getAttribute(l);
    return d !== null && a.has(d) ? d : t;
  };
  return D.set(n, r), r;
}
function se(e, t, n) {
  const a = parseFloat(e.getAttribute(t));
  return isNaN(a) ? n : a;
}
function ce(e, t, n) {
  const a = e.getAttribute(t);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function ue(e, t, n, a, r) {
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
function ze(e, t, n) {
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
function Ge(e) {
  const t = {};
  for (const n in e) {
    const a = e[n];
    if (!a || !a.prop) continue;
    let r = a.read;
    if (!r && a.type)
      switch (a.type) {
        case "enum":
          r = de(a.values, a.fallback);
          break;
        case "integer":
          r = re;
          break;
        case "float":
          r = se;
          break;
        case "boolean":
          r = le;
          break;
        case "list":
          r = ie;
          break;
        case "json":
          r = ce;
          break;
        case "string":
        default:
          r = T;
          break;
      }
    r || (r = T), t[a.prop] = [r, n, a.fallback];
  }
  return t;
}
function Qe(e) {
  const t = {};
  for (const n in e) {
    const a = e[n];
    a && a.effect && (t[n] = a.effect);
  }
  return Object.keys(t).length ? t : null;
}
function Je(e) {
  if (e.onAttrChange && !e.declared) return null;
  const t = /* @__PURE__ */ new Set();
  if (e.effects) for (const n in e.effects) t.add(n);
  if (e.onAttrChange && e.declared) for (const n of e.declared) t.add(n);
  return t;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = ze, window.lnCore.attrSpec = Ge, window.lnCore.attrStr = T, window.lnCore.attrInt = re, window.lnCore.attrBool = le, window.lnCore.attrList = ie, window.lnCore.attrEnum = de, window.lnCore.attrFloat = se, window.lnCore.attrJson = ce);
const L = 100, M = /* @__PURE__ */ new Map();
let R = !1;
function Ke() {
  M.clear(), R = !1;
}
function fe() {
  return X() ? {} : null;
}
function we(e, t, n, a) {
  let r = M.get(t);
  r || M.set(t, r = /* @__PURE__ */ new Map());
  let i = r.get(n);
  i || r.set(n, i = { count: 0, round: null }), i.round !== e && (i.round = e, R || (R = !0, setTimeout(Ke, 0)), ++i.count === L && console.warn(
    n ? "[ln-core] " + a + ': the effect for "' + n + '" ran ' + L + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ln-core] A render function ran " + L + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    t
  ));
}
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
function he(e, t, n, a) {
  if (e.nodeType !== 1) return;
  const i = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1 ? t : "[" + t + "]", l = { selector: t, attribute: n, ComponentFn: a };
  if (e.matches && e.matches(i) && S(e, l), e.querySelectorAll) {
    const d = e.querySelectorAll(i);
    for (let o = 0; o < d.length; o++)
      S(d[o], l);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function pe() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function be(e) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(e) : setTimeout(e, 0)) : e();
}
function ge() {
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return e.byReactive = e.byReactive || /* @__PURE__ */ new Map(), e.reactiveWildcard = e.reactiveWildcard || [], e;
}
function me(e) {
  const t = ge(), n = e.observed || [];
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
    const a = Je(e);
    if (a === null)
      t.reactiveWildcard.push(e);
    else
      for (const r of a)
        t.byReactive.has(r) || t.byReactive.set(r, []), t.byReactive.get(r).push(e);
  }
  e.persist && t.persist.push(e);
}
function J(e, t, n, a, r) {
  for (let i = 0; i < e.length; i++) {
    const l = e[i];
    if (!t[l.attribute]) continue;
    const o = l.effects && l.effects[n] || (l.onAttrChange && (!l.declared || l.declared.has(n)) ? l.onAttrChange : null);
    o && (r && we(r, t, n, l.componentTag), o(t, n, a));
  }
}
function Pe(e, t) {
  const n = e.attributeName, a = n.indexOf("data-ln-") === 0, r = ge(), i = r.byAttr.get(n), l = n.indexOf("data-") === 0 ? r.byReactive.get(n) : void 0, d = x() && r.byDeclaredAttr && r.byDeclaredAttr.has(n);
  if (!a && !i && !d && !l)
    return;
  const o = e.target;
  if (e.oldValue !== o.getAttribute(n)) {
    if (d && N(o)) {
      const s = r.byDeclaredAttr.get(n), u = o.getAttribute(n);
      for (let c = 0; c < s.length; c++)
        ue(s[c].spec, u, n, s[c].componentTag, o);
    }
    if (window.lnCore._debugSink && (a || i || l) && window.lnCore._debugSink("attr", n, o, { oldValue: e.oldValue, newValue: o.getAttribute(n) }), l && J(l, o, n, e.oldValue, t), a && r.reactiveWildcard.length && J(r.reactiveWildcard, o, n, e.oldValue, t), !!i)
      for (let s = 0; s < i.length; s++) {
        const u = i[s];
        if (u.handler) {
          u.handler(o, n, e.oldValue);
          continue;
        }
        u.onAttributeChange && o[u.attribute] ? u.onAttributeChange(o, n) : (he(o, u.selector, u.attribute, u.ComponentFn), u.onInit && u.onInit(o));
      }
  }
}
function ye() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, y(function() {
    new MutationObserver(function(t) {
      const n = fe();
      for (let a = 0; a < t.length; a++)
        try {
          Pe(t[a], n);
        } catch (r) {
          console.error("[ln-core] mutation handler failed", t[a].target, r);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ln-core"));
}
function W() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function U() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function K(e, t) {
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
function Ce(e) {
  const t = W();
  if (!t.length) return;
  const n = e.target;
  if (n) {
    const r = n.nodeType === 1 ? n : n.parentElement;
    if (r && (r.isContentEditable || r.closest && r.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = U();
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
      if (s && (i.matches && i.matches(s) && K(i, o), l && i.querySelectorAll)) {
        const u = i.querySelectorAll(s);
        for (let c = 0; c < u.length; c++) K(u[c], o);
      }
    }
  }
}
function Ae() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, y(function() {
    const e = new MutationObserver(function(t) {
      for (let n = 0; n < t.length; n++) {
        const a = t[n];
        if (a.type === "childList")
          try {
            Ce(a);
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
function Xe(e) {
  if (typeof window > "u") return e();
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._lifecycleObserver;
  if (!t) return e();
  const n = t.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const r = n[a];
    if (r.type === "childList")
      try {
        Ce(r);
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
function Ye(e, t) {
  me({ observed: e, handler: t }), ye();
}
function Ze(e) {
  if (!e || !e.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  W().push(e), e.onSubtreeChange && U().push(e), Ae();
}
function ve(e, t, n, a, r = {}) {
  const i = r.extraAttributes || [], l = r.onAttributeChange || null, d = r.onSubtreeChange || null, o = r.onInit || null, s = r.onAttrChange || null, u = r.effects || null, c = r.attributes || null, f = c ? Qe(c) : u, w = c ? new Set(Object.keys(c)) : null, b = r.persist || null;
  function C(_) {
    const h = _ || document.body;
    if (he(h, e, t, n), c && x())
      for (const g in c) {
        const Ee = c[g], E = Array.from(h.querySelectorAll("[" + g + "]"));
        h.matches && h.matches("[" + g + "]") && E.push(h);
        for (let I = 0; I < E.length; I++) {
          const q = E[I];
          N(q) && ue(Ee, q.getAttribute(g), g, a, q);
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
  me({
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
    persist: b
  }), ye();
  const _e = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1, z = r.subtreeQuery || (_e ? e : "[" + e + "]"), G = {
    selector: e,
    attribute: t,
    ComponentFn: n,
    onInit: o,
    onSubtreeChange: d,
    query: z
  };
  W().push(G), d && z && U().push(G), Ae(), window[t] = C, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = ve, window.lnCore.observeLifecycle = Ze, window.lnCore.withoutLifecycle = Xe);
  function Q() {
    pe() > 0 ? be(function() {
      C(document.body);
    }) : C(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", Q) : Q(), C;
}
function et(e, t) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const r = fe();
      r && we(r, e, ""), e(), t && t();
    }));
  };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.createBatcher = et);
function Se(e) {
  return (e || "").replace(/^#/, "");
}
function V(e) {
  const t = e === void 0 ? location.hash : e, n = {}, a = Se(t);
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
function tt(e) {
  if (!e) return null;
  const t = V();
  return e in t ? t[e] : null;
}
function nt(e, t) {
  if (!e) return;
  const n = V();
  t == null ? delete n[e] : n[e] = String(t);
  const r = Object.keys(n).map(function(i) {
    const l = n[i];
    return l === "" ? i : i + ":" + encodeURIComponent(l);
  }).join("&");
  Se(location.hash) !== r && (location.hash = r);
}
function at(e) {
  return e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey ? !1 : (e.preventDefault(), !0);
}
function ot(e, t) {
  if (!e || !e.hasAttribute("data-ln-hash")) return null;
  const n = e.getAttribute("data-ln-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = e.getAttribute("data-ln-sort") || e.getAttribute("data-ln-search-for") || e.getAttribute("data-ln-search") || e.getAttribute("data-ln-filter") || e.id;
  return a ? t ? a + "-" + t : a : t || null;
}
function rt(e, t) {
  return !t || t === "none" || e === null || e === void 0 ? null : String(e) + "." + t;
}
function lt(e) {
  return !e || typeof e != "string" ? null : e.endsWith(".asc") ? { fieldOrColumn: e.slice(0, -4), direction: "asc" } : e.endsWith(".desc") ? { fieldOrColumn: e.slice(0, -5), direction: "desc" } : null;
}
function it(e, t) {
  return !e || !Array.isArray(t) || t.length === 0 ? null : e + ":" + t.map(encodeURIComponent).join(",");
}
function dt(e) {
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
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = V, window.lnCore.hashGet = tt, window.lnCore.hashSet = nt, window.lnCore.hashLinkClick = at, window.lnCore.resolveHashNamespace = ot, window.lnCore.hashSortEncode = rt, window.lnCore.hashSortDecode = lt, window.lnCore.hashFilterEncode = it, window.lnCore.hashFilterDecode = dt);
function st(e) {
  return (e || "").replace(/^\?/, "");
}
function ct(e) {
  const t = e === void 0 ? typeof window < "u" ? window.location.search : "" : e, n = {}, a = st(t);
  if (!a) return n;
  const r = new URLSearchParams(a);
  for (const [i, l] of r.entries())
    n[i] = l;
  return n;
}
function ut(e) {
  if (!e || typeof window > "u") return null;
  const t = new URLSearchParams(window.location.search);
  return t.has(e) ? t.get(e) : null;
}
function ft(e, t) {
  if (!e || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (t == null || t === "" ? n.searchParams.delete(e) : n.searchParams.set(e, String(t)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function wt(e, t) {
  if (!e || !e.hasAttribute("data-ln-query")) return null;
  const n = e.getAttribute("data-ln-query");
  if (n && n.trim() !== "") return n.trim();
  const a = e.getAttribute("data-ln-sort") || e.getAttribute("data-ln-search-for") || e.getAttribute("data-ln-search") || e.getAttribute("data-ln-filter") || e.id;
  return a ? t ? a + "_" + t : a : t || null;
}
function ht(e, t) {
  return !t || t === "none" || e === null || e === void 0 ? null : String(e) + "." + t;
}
function pt(e, t) {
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
function bt(e) {
  return !Array.isArray(e) || e.length === 0 ? null : e.map(encodeURIComponent).join(",");
}
function gt(e) {
  return !e || typeof e != "string" ? [] : e.split(",").map(function(t) {
    try {
      return decodeURIComponent(t.trim());
    } catch {
      return t.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = ct, window.lnCore.queryGet = ut, window.lnCore.querySet = ft, window.lnCore.resolveQueryParam = wt, window.lnCore.querySortEncode = ht, window.lnCore.querySortDecode = pt, window.lnCore.queryFilterEncode = bt, window.lnCore.queryFilterDecode = gt);
function mt() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (e) => {
    const t = Math.random() * 16 | 0;
    return (e === "x" ? t : t & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = mt);
const H = /* @__PURE__ */ new Set([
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
function yt(e, t) {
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
function Ct(e, t = H) {
  if (t.has(e)) return null;
  let n = null, a = 1 / 0;
  const r = Math.max(3, Math.floor(e.length * 0.4));
  for (const i of t) {
    if (Math.abs(e.length - i.length) > 3 || Math.abs(e.length - i.length) >= a) continue;
    const l = yt(e, i);
    l < a && (a = l, n = i);
  }
  return a <= r ? n : null;
}
function xe(e) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(e) : e.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function At(e = document) {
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
          t.getElementById(s) || t.querySelector("#" + xe(s)) || a.push({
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
function vt(e = document) {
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
          const c = xe(u), f = t.querySelector(`[data-ln-data-store="${c}"], [data-ln-store="${c}"]`), w = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(u);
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
function St(e = document) {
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
function xt(e = typeof document < "u" ? document : null, t = H) {
  const n = e && (e.nodeType === 9 ? e.body || e.documentElement : e);
  if (!n) return [];
  const a = [], r = [n, ...n.querySelectorAll("*")];
  for (let i = 0; i < r.length; i++) {
    const l = r[i];
    if (l.attributes)
      for (let d = 0; d < l.attributes.length; d++) {
        const o = l.attributes[d];
        if (!o.name.startsWith("data-ln-") || t.has(o.name)) continue;
        const s = Ct(o.name, t);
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
function F(e = typeof document < "u" ? document : null, t = {}) {
  if (!e)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = t.validAttributes || H, a = At(e), r = vt(e), i = St(e), l = xt(e, n), d = [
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
let $ = null;
function v(e = typeof document < "u" ? document : null, t = 50, n = null) {
  if (!e || !x()) return;
  clearTimeout($);
  const a = () => {
    $ = setTimeout(() => {
      $ = null;
      const r = F(e);
      n && n(r);
    }, t);
  };
  if (pe() > 0) return be(a);
  a();
}
function kt(e, t, n, a) {
  e === "event" ? (console.groupCollapsed("[ln-debug] event", t), console.log("target", n), console.log("detail", a), console.groupEnd()) : e === "attr" && (console.groupCollapsed("[ln-debug] attr", t), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let p = [];
function _t() {
  p = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && p.push(document.body);
}
function ke(e) {
  if (e === window || e === document)
    return p.indexOf(document.body) !== -1;
  for (let t = 0; t < p.length; t++)
    if (p[t].contains(e)) return !0;
  return !1;
}
function Et(e, t, n, a) {
  ke(n) && kt(e, t, n, a);
}
function B() {
  _t(), Ie(p.length > 0 ? Et : null, p.length > 0 ? ke : null);
}
function P() {
  B();
}
function It() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, y(function() {
    B(), Ye(["data-ln-debug"], B);
  }, "ln-debug")));
}
(function() {
  const e = "data-ln-debug", t = "lnDebug";
  if (typeof window < "u" && window[t] !== void 0) return;
  const n = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  It();
  function a(i) {
    return this.dom = i, v(i), P(), this;
  }
  a.prototype.verify = function(i, l) {
    return F(i || (this.dom ? this.dom.ownerDocument || this.dom : document), l);
  }, a.prototype.destroy = function() {
    delete this.dom[t], P();
  };
  const r = ve(e, t, a, "ln-debug", {
    attributes: n,
    onInit: (i) => v(i),
    onSubtreeChange: (i) => v(i)
  });
  r.verify = function(i, l) {
    return F(i || document, l);
  }, r.schedule = function(i, l, d) {
    return v(i || document, l, d);
  };
})();
export {
  v as scheduleVerification,
  F as verifyDOM
};
