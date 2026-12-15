function P() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function X() {
  return P() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function y(t) {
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
      let r = null;
      for (let s = 1; s < e.length; s++)
        if (e[s] && e[s].nodeType === 1) {
          r = e[s];
          break;
        }
      if (!y(r))
        return;
    }
    t.apply(console, e);
  };
}
function qt(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null;
}
function Y(t, e, a) {
  const r = a || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, r), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: r
  }));
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.dispatch = Y);
function A(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      A(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function Dt(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function Lt(t, e) {
  const a = !!(e && e.typed), r = e && e.exclude, s = {}, o = t.elements, l = {};
  if (a)
    for (let i = 0; i < o.length; i++) {
      const n = o[i];
      n.name && n.type === "checkbox" && !n.disabled && (l[n.name] = (l[n.name] || 0) + 1);
    }
  for (let i = 0; i < o.length; i++) {
    const n = o[i];
    if (!(!n.name || n.disabled || n.type === "file" || n.type === "submit" || n.type === "button") && !(r && n.matches && n.matches(r)))
      if (n.type === "checkbox")
        a && l[n.name] === 1 ? s[n.name] = n.checked : (s[n.name] || (s[n.name] = []), n.checked && s[n.name].push(n.value));
      else if (n.type === "radio")
        n.checked && (s[n.name] = n.value);
      else if (n.type === "select-multiple") {
        s[n.name] = [];
        for (let d = 0; d < n.options.length; d++)
          n.options[d].selected && s[n.name].push(n.options[d].value);
      } else if (a && n.type === "hidden")
        s[n.name] = n.value;
      else if (a && (n.type === "number" || n.type === "range")) {
        const d = Number(n.value);
        s[n.name] = n.value === "" || isNaN(d) ? null : d;
      } else
        s[n.name] = n.value;
  }
  return s;
}
function Z(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function $t(t, e) {
  const a = t.elements, r = [], s = {};
  for (let o = 0; o < a.length; o++) {
    const l = a[o];
    l.name && l.type === "checkbox" && (s[l.name] = (s[l.name] || 0) + 1);
  }
  for (let o = 0; o < a.length; o++) {
    const l = a[o];
    if (l.type === "file" || l.type === "submit" || l.type === "button") continue;
    const i = l.getAttribute("data-ashlar-fill-as") || l.name;
    if (!i || !(i in e)) continue;
    const n = e[i];
    if (l.type === "checkbox") {
      if (Array.isArray(n))
        l.checked = n.indexOf(l.value) !== -1;
      else if (s[l.name] > 1) {
        const d = String(n).split(",").map(function(c) {
          return c.trim();
        });
        l.checked = d.indexOf(l.value) !== -1;
      } else
        l.checked = Z(n);
      r.push(l);
    } else if (l.type === "radio")
      l.checked = l.value === String(n), r.push(l);
    else if (l.type === "select-multiple") {
      if (Array.isArray(n))
        for (let d = 0; d < l.options.length; d++)
          l.options[d].selected = n.indexOf(l.options[d].value) !== -1;
      r.push(l);
    } else
      l.value = n, l.tagName === "SELECT" && n != null && l.setAttribute("data-ashlar-value", n), r.push(l);
  }
  return r;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = Z, window.Ashlar.populateForm = $t, window.Ashlar.serializeForm = Lt, window.Ashlar.resolveFormMethod = Dt);
const tt = {};
function Ot(t, e) {
  tt[t] = e;
}
function Tt(t) {
  return tt[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = Ot, window.Ashlar.getDataMapper = Tt);
function Mt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, A(function() {
    new MutationObserver(function() {
      Y(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const et = {};
function Rt(t, e) {
  if (!t || typeof e != "object") return;
  const a = t.toLowerCase().split("-")[0];
  et[a] = e;
}
function Ft(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return et[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = Rt, window.Ashlar.getLocaleFallback = Ft, window.Ashlar.ensureLocaleObserver = Mt);
function Bt(t) {
  const e = t.length, a = new Int32Array(e), r = [];
  for (let l = 0; l < e; l++) {
    const i = t[l];
    let n = 0, d = r.length;
    for (; n < d; ) {
      const c = n + d >> 1;
      t[r[c]] < i ? n = c + 1 : d = c;
    }
    a[l] = n > 0 ? r[n - 1] : -1, r[n] = l;
  }
  const s = new Array(r.length);
  let o = r.length ? r[r.length - 1] : -1;
  for (let l = r.length - 1; l >= 0; l--)
    s[l] = t[o], o = a[o];
  return s;
}
function Nt(t, e, a) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, a) : t.insertBefore(e, a);
}
function jt(t, e) {
  let a = t.firstChild, r = 0;
  for (; a && r < e.length && a === e[r]; )
    a = a.nextSibling, r++;
  if (!a && r === e.length) return;
  const s = /* @__PURE__ */ new Map();
  for (let h = 0; h < e.length; h++) s.set(e[h], h);
  const o = [];
  let l = !0, i = !1;
  for (let h = t.firstChild; h; h = h.nextSibling) {
    const w = s.get(h);
    if (w === void 0) {
      i = !0;
      continue;
    }
    o.length && w < o[o.length - 1] && (l = !1), o.push(w);
  }
  if (i)
    if (!o.length)
      t.textContent = "";
    else
      for (let h = t.firstChild; h; ) {
        const w = h.nextSibling;
        s.has(h) || t.removeChild(h), h = w;
      }
  const n = new Uint8Array(e.length), d = l ? o : Bt(o);
  for (let h = 0; h < d.length; h++) n[d[h]] = 1;
  let c = null, u = null, f = null;
  for (let h = e.length - 1; h >= 0; h--) {
    const w = e[h];
    if (w.parentNode !== t) {
      u || (u = document.createDocumentFragment()), u.insertBefore(w, u.firstChild), f = w;
      continue;
    }
    u && (t.insertBefore(u, c), u = null, c = f), !n[h] && w.nextSibling !== c && Nt(t, w, c), c = w;
  }
  u && t.insertBefore(u, c);
}
const x = /* @__PURE__ */ new Map();
function Wt(t, e) {
  let a = x.has(t) ? x.get(t).deref() : void 0;
  return (!a || !a.isConnected || a.getAttribute("data-ashlar-template") !== t) && (a = document.querySelector('[data-ashlar-template="' + t + '"]'), a ? x.set(t, new WeakRef(a)) : x.delete(t)), a ? a.content.cloneNode(!0) : (console.warn("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
const B = "[data-ashlar-fillable], [data-ashlar-render-key]";
function m(t, e) {
  const a = e.parentElement, r = a ? a.closest(B) : null;
  return r !== null && r !== t && t.contains(r);
}
function at(t, e) {
  const a = e === null ? "" : String(e);
  t.textContent !== a && (t.textContent = a);
}
function rt(t, e) {
  if (!t || !e) return t;
  const a = t.querySelector(B) !== null, r = t.querySelectorAll("[data-ashlar-field]");
  for (let i = 0; i < r.length; i++) {
    const n = r[i], d = e[n.getAttribute("data-ashlar-field")];
    d === void 0 || a && m(t, n) || at(n, d);
  }
  const s = t.querySelectorAll("[data-ashlar-attr]");
  for (let i = 0; i < s.length; i++) {
    const n = s[i];
    if (a && m(t, n)) continue;
    const d = n.getAttribute("data-ashlar-attr").split(",");
    for (let c = 0; c < d.length; c++) {
      const u = d[c].trim().split(":");
      if (u.length !== 2) continue;
      const f = u[0].trim(), h = e[u[1].trim()];
      if (h !== void 0)
        if (h === null)
          n.hasAttribute(f) && n.removeAttribute(f), f === "value" && "value" in n && n.value !== "" && (n.value = "");
        else {
          const w = String(h);
          n.getAttribute(f) !== w && (n.setAttribute(f, w), f === "value" && "value" in n && (n.value = w));
        }
    }
  }
  const o = t.querySelectorAll("[data-ashlar-show]");
  for (let i = 0; i < o.length; i++) {
    const n = o[i], d = n.getAttribute("data-ashlar-show");
    d in e && !(a && m(t, n)) && n.classList.toggle("hidden", !e[d]);
  }
  const l = t.querySelectorAll("[data-ashlar-class]");
  for (let i = 0; i < l.length; i++) {
    const n = l[i];
    if (a && m(t, n)) continue;
    const d = n.getAttribute("data-ashlar-class").split(",");
    for (let c = 0; c < d.length; c++) {
      const u = d[c].trim().split(":");
      if (u.length !== 2) continue;
      const f = u[0].trim(), h = u[1].trim();
      h in e && n.classList.toggle(f, !!e[h]);
    }
  }
  return t;
}
function Ut(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const a = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let r = 0; r < a.length; r++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", a[r], e ?? null), a[r].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      rt(t.target, t.detail);
    else {
      const e = t.target, a = e.querySelector(B) !== null, r = e.querySelectorAll("[data-ashlar-field]");
      for (let s = 0; s < r.length; s++)
        a && m(e, r[s]) || at(r[s], null);
    }
})));
function nt(t, e) {
  if (!t || !e) return t;
  const a = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; a.nextNode(); ) {
    const o = a.currentNode;
    o.textContent.indexOf("{{") !== -1 && (o.textContent = o.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(l, i) {
        return e[i] != null ? e[i] : "";
      }
    ));
  }
  const r = function(o, l) {
    return e[l] != null ? e[l] : "";
  }, s = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && s.push(t);
  for (let o = 0; o < s.length; o++) {
    const l = s[o], i = l.attributes;
    for (let n = 0; n < i.length; n++) {
      const d = i[n];
      d.value.indexOf("{{") !== -1 && l.setAttribute(d.name, d.value.replace(/\{\{\s*(\w+)\s*\}\}/g, r));
    }
  }
  return t;
}
function Vt(t, e, a, r, s) {
  const o = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set();
  for (let n = 0; n < a.length; n++) {
    const d = a[n];
    d !== null && (o.has(d) ? l.add(d) : o.add(d));
  }
  if (!l.size || !y(r)) return;
  const i = s + ' "' + e + '"';
  console.warn(
    "[" + t + "] " + i + ": duplicate keys " + Array.from(l).map(function(n) {
      return JSON.stringify(n);
    }).join(", "),
    r
  );
}
const G = "data-ashlar-render-key";
function Ht() {
  const t = /* @__PURE__ */ new Map();
  return {
    add: function(e, a) {
      const r = t.get(e);
      r === void 0 ? t.set(e, a) : Array.isArray(r) ? r.push(a) : t.set(e, [1, r, a]);
    },
    take: function(e) {
      const a = t.get(e);
      if (a === void 0) return;
      if (!Array.isArray(a))
        return t.delete(e), a;
      const r = a[a[0]++];
      return a[0] >= a.length && t.delete(e), r;
    }
  };
}
function zt(t, e, a, r, s, o) {
  const l = Ht();
  for (let d = t.firstChild; d; d = d.nextSibling) {
    const c = d.nodeType === 1 ? d.getAttribute(G) : null;
    c !== null && l.add(c, d);
  }
  const i = [], n = [];
  for (let d = 0; d < e.length; d++) {
    const c = e[d], u = String(r(c));
    i.push(u);
    let f = l.take(u);
    if (!f) {
      const h = Wt(a, o);
      if (!h || (nt(h, c), f = h.firstElementChild, !f)) continue;
      f.setAttribute(G, u);
    }
    s(f, c, d), n.push(f);
  }
  jt(t, n), Vt(o || "ashlar-core", a, i, t, "renderList");
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = nt, window.Ashlar.fill = rt, window.Ashlar.ashlarFill = Ut, window.Ashlar.renderList = zt);
function O(t, e, a) {
  const r = t.getAttribute(e);
  return r === null ? a : r;
}
function st(t, e, a) {
  const r = parseInt(t.getAttribute(e), 10);
  return isNaN(r) ? a : r;
}
function lt(t, e, a = !1) {
  const r = t.getAttribute(e);
  if (r === null) return !!a;
  const s = r.trim().toLowerCase();
  return !(s === "false" || s === "0");
}
function ot(t, e) {
  return (t.getAttribute(e) || "").split(",").map((a) => a.trim()).filter(Boolean);
}
const D = /* @__PURE__ */ new Map();
function it(t, e) {
  const a = (t ? t.join("|") : "") + "::" + e;
  if (D.has(a)) return D.get(a);
  const r = new Set(t || []), s = function(o, l) {
    const i = o.getAttribute(l);
    return i !== null && r.has(i) ? i : e;
  };
  return D.set(a, s), s;
}
function dt(t, e, a) {
  const r = parseFloat(t.getAttribute(e));
  return isNaN(r) ? a : r;
}
function ct(t, e, a) {
  const r = t.getAttribute(e);
  if (!r) return a;
  try {
    return JSON.parse(r);
  } catch {
    return a;
  }
}
function ut(t, e, a, r, s) {
  if (!t || e === null) return !0;
  const o = r || "ashlar-component", l = t.type;
  if (l === "trigger" || l === "marker" || l === "string" || l === "list" || !l || e === "" && t.fallback !== void 0)
    return !0;
  const i = (n) => {
    s ? console.warn(n, s) : console.warn(n);
  };
  if (l === "boolean") {
    const n = e.trim().toLowerCase();
    return n !== "" && n !== "true" && n !== "false" && n !== "1" && n !== "0" ? (i(`[${o}] Invalid value "${e}" for boolean attribute "${a}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (l === "enum") {
    const n = t.values || [];
    return n.includes(e) ? !0 : (i(`[${o}] Invalid value "${e}" for attribute "${a}". Allowed: ${n.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (l === "integer") {
    if (!/^-?\d+$/.test(e))
      return i(`[${o}] Invalid integer "${e}" for attribute "${a}". Fallback: ${t.fallback}.`), !1;
    const n = parseInt(e, 10);
    return t.min !== void 0 && n < t.min ? (i(`[${o}] Value ${n} for attribute "${a}" is less than min (${t.min}).`), !1) : t.max !== void 0 && n > t.max ? (i(`[${o}] Value ${n} for attribute "${a}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (l === "float")
    return isNaN(Number(e)) ? (i(`[${o}] Invalid float "${e}" for attribute "${a}". Fallback: ${t.fallback}.`), !1) : !0;
  if (l === "json")
    try {
      return JSON.parse(e), !0;
    } catch (n) {
      return i(`[${o}] Invalid JSON for attribute "${a}": ${n.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function Gt(t, e, a) {
  for (const r in a) {
    const [s, o, l] = a[r];
    Object.defineProperty(t, r, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return s(e, o, l);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function Qt(t) {
  const e = {};
  for (const a in t) {
    const r = t[a];
    if (!r || !r.prop) continue;
    let s = r.read;
    if (!s && r.type)
      switch (r.type) {
        case "enum":
          s = it(r.values, r.fallback);
          break;
        case "integer":
          s = st;
          break;
        case "float":
          s = dt;
          break;
        case "boolean":
          s = lt;
          break;
        case "list":
          s = ot;
          break;
        case "json":
          s = ct;
          break;
        case "string":
        default:
          s = O;
          break;
      }
    s || (s = O), e[r.prop] = [s, a, r.fallback];
  }
  return e;
}
function Kt(t) {
  const e = {};
  for (const a in t) {
    const r = t[a];
    r && r.effect && (e[a] = r.effect);
  }
  return Object.keys(e).length ? e : null;
}
function Jt(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const a in t.effects) e.add(a);
  if (t.onAttrChange && t.declared) for (const a of t.declared) e.add(a);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = Gt, window.Ashlar.attrSpec = Qt, window.Ashlar.attrStr = O, window.Ashlar.attrInt = st, window.Ashlar.attrBool = lt, window.Ashlar.attrList = ot, window.Ashlar.attrEnum = it, window.Ashlar.attrFloat = dt, window.Ashlar.attrJson = ct);
const L = 100, T = /* @__PURE__ */ new Map();
let M = !1;
function Pt() {
  T.clear(), M = !1;
}
function ht() {
  return P() ? {} : null;
}
function ft(t, e, a, r) {
  let s = T.get(e);
  s || T.set(e, s = /* @__PURE__ */ new Map());
  let o = s.get(a);
  o || s.set(a, o = { count: 0, round: null }), o.round !== t && (o.round = t, M || (M = !0, setTimeout(Pt, 0)), ++o.count === L && console.warn(
    a ? "[ashlar-core] " + r + ': the effect for "' + a + '" ran ' + L + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + L + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function k(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (a) {
      console.error("[" + e.attribute + "] init failed", t, a);
    }
  }
}
function wt(t, e, a, r) {
  if (t.nodeType !== 1) return;
  const o = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", l = { selector: e, attribute: a, ComponentFn: r };
  if (t.matches && t.matches(o) && k(t, l), t.querySelectorAll) {
    const i = t.querySelectorAll(o);
    for (let n = 0; n < i.length; n++)
      k(i[n], l);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function pt() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function bt(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function gt() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function mt(t) {
  const e = gt(), a = t.observed || [];
  for (let r = 0; r < a.length; r++) {
    const s = a[r];
    e.byAttr.has(s) || e.byAttr.set(s, []), e.byAttr.get(s).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const r in t.attributes) {
      e.byDeclaredAttr.has(r) || e.byDeclaredAttr.set(r, []);
      const s = e.byDeclaredAttr.get(r);
      s.some((o) => o.componentTag === t.componentTag) || s.push({
        spec: t.attributes[r],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const r = Jt(t);
    if (r === null)
      e.reactiveWildcard.push(t);
    else
      for (const s of r)
        e.byReactive.has(s) || e.byReactive.set(s, []), e.byReactive.get(s).push(t);
  }
  t.persist && e.persist.push(t);
}
function Q(t, e, a, r, s) {
  for (let o = 0; o < t.length; o++) {
    const l = t[o];
    if (!e[l.attribute]) continue;
    const n = l.effects && l.effects[a] || (l.onAttrChange && (!l.declared || l.declared.has(a)) ? l.onAttrChange : null);
    n && (s && ft(s, e, a, l.componentTag), n(e, a, r));
  }
}
function Xt(t, e) {
  const a = t.attributeName, r = a.indexOf("data-ashlar-") === 0, s = gt(), o = s.byAttr.get(a), l = a.indexOf("data-") === 0 ? s.byReactive.get(a) : void 0, i = !!(s.byDeclaredAttr && s.byDeclaredAttr.has(a));
  if (!r && !o && !l && !(i && y(t.target)))
    return;
  const n = t.target;
  if (t.oldValue !== n.getAttribute(a)) {
    if (i && y(n)) {
      const d = s.byDeclaredAttr.get(a), c = n.getAttribute(a);
      for (let u = 0; u < d.length; u++)
        ut(d[u].spec, c, a, d[u].componentTag, n);
    }
    if (window.Ashlar._debugSink && (r || o || l) && window.Ashlar._debugSink("attr", a, n, { oldValue: t.oldValue, newValue: n.getAttribute(a) }), l && Q(l, n, a, t.oldValue, e), r && s.reactiveWildcard.length && Q(s.reactiveWildcard, n, a, t.oldValue, e), !!o)
      for (let d = 0; d < o.length; d++) {
        const c = o[d];
        if (c.handler) {
          c.handler(n, a, t.oldValue);
          continue;
        }
        c.onAttributeChange && n[c.attribute] ? c.onAttributeChange(n, a) : (wt(n, c.selector, c.attribute, c.ComponentFn), c.onInit && c.onInit(n));
      }
  }
}
function yt() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, A(function() {
    new MutationObserver(function(e) {
      const a = ht();
      for (let r = 0; r < e.length; r++)
        try {
          Xt(e[r], a);
        } catch (s) {
          console.error("[ashlar-core] mutation handler failed", e[r].target, s);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ashlar-core"));
}
function N() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function j() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function K(t, e) {
  if (!document.contains(t))
    if (e.attribute) {
      const a = t[e.attribute];
      if (a && typeof a.destroy == "function")
        try {
          a.destroy();
        } catch (r) {
          console.error("[" + e.attribute + "] destroy failed", t, r);
        }
      delete t[e.attribute];
    } else e.onDestroy && e.onDestroy(t);
}
function At(t) {
  const e = N();
  if (!e.length) return;
  const a = t.target;
  if (a) {
    const s = a.nodeType === 1 ? a : a.parentElement;
    if (s && (s.isContentEditable || s.closest && s.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const r = j();
  if (t.target && r.length)
    for (let s = 0; s < r.length; s++) {
      const o = r[s], l = o.query, i = t.target.nodeType === 1 ? t.target.matches && t.target.matches(l) ? t.target : t.target.closest ? t.target.closest(l) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(l) : null;
      i && o.onSubtreeChange(i, t);
    }
  for (let s = 0; s < t.addedNodes.length; s++) {
    const o = t.addedNodes[s];
    if (o.nodeType !== 1) continue;
    const l = !!(o.firstElementChild || o.children && o.children.length);
    for (let i = 0; i < e.length; i++) {
      const n = e[i], d = n.query;
      if (d && (o.matches && o.matches(d) && (n.ComponentFn && k(o, n), n.onInit && n.onInit(o)), l && o.querySelectorAll)) {
        const c = o.querySelectorAll(d);
        for (let u = 0; u < c.length; u++)
          n.ComponentFn && k(c[u], n), n.onInit && n.onInit(c[u]);
      }
    }
  }
  for (let s = 0; s < t.removedNodes.length; s++) {
    const o = t.removedNodes[s];
    if (o.nodeType !== 1 || document.contains(o)) continue;
    const l = !!(o.firstElementChild || o.children && o.children.length);
    for (let i = 0; i < e.length; i++) {
      const n = e[i], d = n.query;
      if (d && (o.matches && o.matches(d) && K(o, n), l && o.querySelectorAll)) {
        const c = o.querySelectorAll(d);
        for (let u = 0; u < c.length; u++) K(c[u], n);
      }
    }
  }
}
function vt() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, A(function() {
    const t = new MutationObserver(function(e) {
      for (let a = 0; a < e.length; a++) {
        const r = e[a];
        if (r.type === "childList")
          try {
            At(r);
          } catch (s) {
            console.error("[ashlar-core] lifecycle handler failed", r.target, s);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function Yt(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const a = e.takeRecords();
  for (let r = 0; r < a.length; r++) {
    const s = a[r];
    if (s.type === "childList")
      try {
        At(s);
      } catch (o) {
        console.error("[ashlar-core] lifecycle handler failed", s.target, o);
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
function xt(t, e) {
  mt({ observed: t, handler: e }), yt();
}
function Zt(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  N().push(t), t.onSubtreeChange && j().push(t), vt();
}
function St(t, e, a, r, s = {}) {
  const o = s.extraAttributes || [], l = s.onAttributeChange || null, i = s.onSubtreeChange || null, n = s.onInit || null, d = s.onAttrChange || null, c = s.effects || null, u = s.attributes || null, f = u ? Kt(u) : c, h = u ? new Set(Object.keys(u)) : null, w = s.persist || null;
  function v(C) {
    const p = C || document.body;
    if (wt(p, t, e, a), u && X())
      for (const g in u) {
        const It = u[g], E = Array.from(p.querySelectorAll("[" + g + "]"));
        p.matches && p.matches("[" + g + "]") && E.push(p);
        for (let I = 0; I < E.length; I++) {
          const q = E[I];
          y(q) && ut(It, q.getAttribute(g), g, r, q);
        }
      }
    n && n(p);
  }
  const _ = [];
  if (t.indexOf("[") !== -1) {
    const C = /\[([\w-]+)/g;
    let p;
    for (; (p = C.exec(t)) !== null; )
      _.push(p[1]);
  } else
    _.push(t);
  mt({
    selector: t,
    attribute: e,
    componentTag: r,
    attributes: u,
    ComponentFn: a,
    onInit: n,
    observed: _.concat(o),
    onAttributeChange: l,
    onAttrChange: d,
    effects: f,
    declared: h,
    persist: w
  }), yt();
  const Et = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, V = s.subtreeQuery || (Et ? t : "[" + t + "]"), H = {
    selector: t,
    attribute: e,
    ComponentFn: a,
    onInit: n,
    onSubtreeChange: i,
    query: V
  };
  N().push(H), i && V && j().push(H), vt(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = v, window.Ashlar.registerComponent = St, window.Ashlar.observeLifecycle = Zt, window.Ashlar.observeAttributes = xt, window.Ashlar.withoutLifecycle = Yt);
  function z() {
    pt() > 0 ? bt(function() {
      v(document.body);
    }) : v(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", z) : z(), v;
}
function te(t, e) {
  let a = !1;
  return function() {
    a || (a = !0, queueMicrotask(function() {
      a = !1;
      const s = ht();
      s && ft(s, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = te);
function kt(t) {
  return (t || "").replace(/^#/, "");
}
function W(t) {
  const e = t === void 0 ? location.hash : t, a = {}, r = kt(e);
  if (!r) return a;
  const s = r.split("&");
  for (let o = 0; o < s.length; o++) {
    const l = s[o];
    if (!l) continue;
    const i = l.indexOf(":"), n = i > -1 ? l.slice(0, i) : l, d = i > -1 ? l.slice(i + 1) : "";
    if (n)
      try {
        a[n] = decodeURIComponent(d);
      } catch {
        a[n] = d;
      }
  }
  return a;
}
function ee(t) {
  if (!t) return null;
  const e = W();
  return t in e ? e[t] : null;
}
function ae(t, e) {
  if (!t) return;
  const a = W();
  e == null ? delete a[t] : a[t] = String(e);
  const s = Object.keys(a).map(function(o) {
    const l = a[o];
    return l === "" ? o : o + ":" + encodeURIComponent(l);
  }).join("&");
  kt(location.hash) !== s && (location.hash = s);
}
function re(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function ne(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const a = t.getAttribute("data-ashlar-hash");
  if (a && a.trim() !== "") return a.trim();
  const r = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return r ? e ? r + "-" + e : r : e || null;
}
function se(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function le(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function oe(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function ie(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const a = t.slice(0, e), r = t.slice(e + 1), s = r ? r.split(",").map(function(o) {
    try {
      return decodeURIComponent(o);
    } catch {
      return o;
    }
  }).filter(Boolean) : [];
  return { key: a, values: s };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = W, window.Ashlar.hashGet = ee, window.Ashlar.hashSet = ae, window.Ashlar.hashLinkClick = re, window.Ashlar.resolveHashNamespace = ne, window.Ashlar.hashSortEncode = se, window.Ashlar.hashSortDecode = le, window.Ashlar.hashFilterEncode = oe, window.Ashlar.hashFilterDecode = ie);
function de(t) {
  return (t || "").replace(/^\?/, "");
}
function ce(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, a = {}, r = de(e);
  if (!r) return a;
  const s = new URLSearchParams(r);
  for (const [o, l] of s.entries())
    a[o] = l;
  return a;
}
function ue(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function he(t, e) {
  if (!t || typeof window > "u") return;
  const a = new URL(window.location.href);
  if (e == null || e === "" ? a.searchParams.delete(t) : a.searchParams.set(t, String(e)), a.search === window.location.search) return;
  const r = a.pathname + a.search + a.hash;
  window.history.replaceState(window.history.state, "", r);
}
function fe(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const a = t.getAttribute("data-ashlar-query");
  if (a && a.trim() !== "") return a.trim();
  const r = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return r ? e ? r + "_" + e : r : e || null;
}
function we(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function pe(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const a = e.sort_field || e.sort_by;
    if (a) {
      const r = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: a, direction: r };
    }
  }
  return null;
}
function be(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function ge(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = ce, window.Ashlar.queryGet = ue, window.Ashlar.querySet = he, window.Ashlar.resolveQueryParam = fe, window.Ashlar.querySortEncode = we, window.Ashlar.querySortDecode = pe, window.Ashlar.queryFilterEncode = be, window.Ashlar.queryFilterDecode = ge);
function me() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = me);
const U = /* @__PURE__ */ new Set([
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
  "data-ashlar-chip",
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
function ye(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const a = [];
  for (let r = 0; r <= e.length; r++) a[r] = [r];
  for (let r = 0; r <= t.length; r++) a[0][r] = r;
  for (let r = 1; r <= e.length; r++)
    for (let s = 1; s <= t.length; s++)
      e.charAt(r - 1) === t.charAt(s - 1) ? a[r][s] = a[r - 1][s - 1] : a[r][s] = Math.min(
        a[r - 1][s - 1] + 1,
        a[r][s - 1] + 1,
        a[r - 1][s] + 1
      );
  return a[e.length][t.length];
}
function Ae(t, e = U) {
  if (e.has(t)) return null;
  let a = null, r = 1 / 0;
  const s = Math.max(3, Math.floor(t.length * 0.4));
  for (const o of e) {
    if (Math.abs(t.length - o.length) > 3 || Math.abs(t.length - o.length) >= r) continue;
    const l = ye(t, o);
    l < r && (r = l, a = o);
  }
  return r <= s ? a : null;
}
function _t(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function ve(t = document) {
  const e = t.ownerDocument || t, a = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!a) return [];
  const r = [], s = [a, ...a.querySelectorAll("*")];
  for (let o = 0; o < s.length; o++) {
    const l = s[o];
    if (l.attributes)
      for (let i = 0; i < l.attributes.length; i++) {
        const n = l.attributes[i];
        if (n.name.startsWith("data-ashlar-") && n.name.endsWith("-for")) {
          const d = (n.value || "").trim();
          if (!d) {
            r.push({
              type: "id-empty",
              element: l,
              attribute: n.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${l.tagName.toLowerCase()} ${n.name}="">.`
            });
            continue;
          }
          e.getElementById(d) || e.querySelector("#" + _t(d)) || r.push({
            type: "id-unresolved",
            element: l,
            attribute: n.name,
            targetId: d,
            message: `[ashlar-debug] Unresolved ID reference: <${l.tagName.toLowerCase()} ${n.name}="${d}"> targets "#${d}", but no element with id="${d}" exists in the document.`
          });
        }
      }
  }
  return r;
}
function xe(t = document) {
  const e = t.ownerDocument || t, a = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!a) return [];
  const r = [], s = [a, ...a.querySelectorAll("*")];
  for (let o = 0; o < s.length; o++) {
    const l = s[o];
    if (l.attributes)
      for (let i = 0; i < l.attributes.length; i++) {
        const n = l.attributes[i];
        if (n.name.startsWith("data-ashlar-") && (n.name.endsWith("-source") || n.name.endsWith("-store")) && n.name !== "data-ashlar-data-store") {
          const c = (n.value || "").trim();
          if (!c) {
            r.push({
              type: "store-empty",
              element: l,
              attribute: n.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${l.tagName.toLowerCase()} ${n.name}="">.`
            });
            continue;
          }
          const u = _t(c), f = e.querySelector(`[data-ashlar-data-store="${u}"], [data-ashlar-store="${u}"]`), h = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(c);
          !f && !h && r.push({
            type: "store-unresolved",
            element: l,
            attribute: n.name,
            storeName: c,
            message: `[ashlar-debug] Unresolved store reference: <${l.tagName.toLowerCase()} ${n.name}="${c}"> targets store "${c}", but no [data-ashlar-data-store="${c}"] exists in the document.`
          });
        }
      }
  }
  return r;
}
function Se(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const a = [], r = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && r.unshift(e);
  const s = /* @__PURE__ */ new Map();
  for (let o = 0; o < r.length; o++) {
    const l = r[o], i = (l.getAttribute("data-ashlar-data-store") || "").trim();
    i && (s.has(i) || s.set(i, []), s.get(i).push(l));
  }
  for (const [o, l] of s.entries())
    l.length > 1 && a.push({
      type: "store-duplicate",
      storeName: o,
      elements: l,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${o}". Store names must be unique across the document.`
    });
  return a;
}
function ke(t = typeof document < "u" ? document : null, e = U) {
  const a = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!a) return [];
  const r = [], s = [a, ...a.querySelectorAll("*")];
  for (let o = 0; o < s.length; o++) {
    const l = s[o];
    if (l.attributes)
      for (let i = 0; i < l.attributes.length; i++) {
        const n = l.attributes[i];
        if (!n.name.startsWith("data-ashlar-") || e.has(n.name)) continue;
        const d = Ae(n.name, e);
        r.push({
          type: "attribute-unknown",
          element: l,
          attribute: n.name,
          suggestion: d,
          message: `[ashlar-debug] Unknown attribute "${n.name}" on <${l.tagName.toLowerCase()}>.${d ? ` Did you mean "${d}"?` : ""}`
        });
      }
  }
  return r;
}
function R(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const a = e.validAttributes || U, r = ve(t), s = xe(t), o = Se(t), l = ke(t, a), i = [
    ...r,
    ...s,
    ...o,
    ...l
  ];
  if (!e.silent)
    for (let n = 0; n < i.length; n++)
      console.warn(i[n].message);
  return {
    idIssues: r,
    storeIssues: s,
    uniquenessIssues: o,
    spellingIssues: l,
    total: i.length
  };
}
let $ = null;
function S(t = typeof document < "u" ? document : null, e = 50, a = null) {
  if (!t || !X()) return;
  clearTimeout($);
  const r = () => {
    $ = setTimeout(() => {
      $ = null;
      const s = R(t);
      a && a(s);
    }, e);
  };
  if (pt() > 0) return bt(r);
  r();
}
function _e(t, e, a, r) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", a), console.log("detail", r), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", a), console.log("old → new", r.oldValue, "→", r.newValue), console.groupEnd());
}
let b = [];
function Ce() {
  b = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && b.push(document.body);
}
function Ct(t) {
  if (t === window || t === document)
    return b.indexOf(document.body) !== -1;
  for (let e = 0; e < b.length; e++)
    if (b[e].contains(t)) return !0;
  return !1;
}
function Ee(t, e, a, r) {
  Ct(a) && _e(t, e, a, r);
}
function F() {
  Ce(), qt(b.length > 0 ? Ee : null, b.length > 0 ? Ct : null);
}
function J() {
  F();
}
function Ie() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, A(function() {
    F(), xt(["data-ashlar-debug"], F);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  Ie();
  function r(o) {
    return this.dom = o, S(o), J(), this;
  }
  r.prototype.verify = function(o, l) {
    return R(o || (this.dom ? this.dom.ownerDocument || this.dom : document), l);
  }, r.prototype.destroy = function() {
    delete this.dom[e], J();
  };
  const s = St(t, e, r, "ashlar-debug", {
    attributes: a,
    onInit: (o) => S(o),
    onSubtreeChange: (o) => S(o)
  });
  s.verify = function(o, l) {
    return R(o || document, l);
  }, s.schedule = function(o, l, i) {
    return S(o || document, l, i);
  };
})();
export {
  S as scheduleVerification,
  R as verifyDOM
};
