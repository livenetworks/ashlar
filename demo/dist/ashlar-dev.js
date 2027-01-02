function et() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function V() {
  return et() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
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
function p(t, ...e) {
  let a = null;
  for (let r = 0; r < e.length; r++)
    if (e[r] && e[r].nodeType === 1) {
      a = e[r];
      break;
    }
  y(a) && console.warn(t, ...e);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {});
function Tt(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function at(t, e, a) {
  const r = a || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, r), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: r
  }));
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.dispatch = at);
function v(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      v(t, e);
    }), p("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
const Mt = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), Nt = /^(?:https?|mailto|tel):/i, Bt = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, Ut = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function rt(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function nt(t) {
  return !t || typeof t != "string" ? !1 : Mt.has(t.trim().toLowerCase());
}
function st(t, e) {
  if (t == null) return !0;
  const a = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!a || !Ut.test(a) || Nt.test(a)) return !0;
  const r = e ? String(e).trim().toLowerCase() : "";
  return !!((r === "src" || r === "poster") && Bt.test(a));
}
function jt(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function Wt(t, e) {
  const a = !!(e && e.typed), r = e && e.exclude, l = {}, o = t.elements, s = {};
  if (a)
    for (let i = 0; i < o.length; i++) {
      const n = o[i];
      n.name && n.type === "checkbox" && !n.disabled && (s[n.name] = (s[n.name] || 0) + 1);
    }
  for (let i = 0; i < o.length; i++) {
    const n = o[i];
    if (!(!n.name || n.disabled || n.type === "file" || n.type === "submit" || n.type === "button") && !(r && n.matches && n.matches(r)))
      if (n.type === "checkbox")
        a && s[n.name] === 1 ? l[n.name] = n.checked : (l[n.name] || (l[n.name] = []), n.checked && l[n.name].push(n.value));
      else if (n.type === "radio")
        n.checked && (l[n.name] = n.value);
      else if (n.type === "select-multiple") {
        l[n.name] = [];
        for (let d = 0; d < n.options.length; d++)
          n.options[d].selected && l[n.name].push(n.options[d].value);
      } else if (a && n.type === "hidden")
        l[n.name] = n.value;
      else if (a && (n.type === "number" || n.type === "range")) {
        const d = Number(n.value);
        l[n.name] = n.value === "" || isNaN(d) ? null : d;
      } else
        l[n.name] = n.value;
  }
  return l;
}
function lt(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function Vt(t, e) {
  const a = t.elements, r = [], l = {};
  for (let o = 0; o < a.length; o++) {
    const s = a[o];
    s.name && s.type === "checkbox" && (l[s.name] = (l[s.name] || 0) + 1);
  }
  for (let o = 0; o < a.length; o++) {
    const s = a[o];
    if (s.type === "file" || s.type === "submit" || s.type === "button") continue;
    const i = s.getAttribute("data-ashlar-fill-as") || s.name;
    if (!i || !(i in e)) continue;
    const n = e[i];
    if (s.type === "checkbox") {
      if (Array.isArray(n))
        s.checked = n.indexOf(s.value) !== -1;
      else if (l[s.name] > 1) {
        const d = String(n).split(",").map(function(c) {
          return c.trim();
        });
        s.checked = d.indexOf(s.value) !== -1;
      } else
        s.checked = lt(n);
      r.push(s);
    } else if (s.type === "radio")
      s.checked = s.value === String(n), r.push(s);
    else if (s.type === "select-multiple") {
      if (Array.isArray(n))
        for (let d = 0; d < s.options.length; d++)
          s.options[d].selected = n.indexOf(s.options[d].value) !== -1;
      r.push(s);
    } else
      s.value = n, s.tagName === "SELECT" && n != null && s.setAttribute("data-ashlar-value", n), r.push(s);
  }
  return r;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = lt, window.Ashlar.populateForm = Vt, window.Ashlar.serializeForm = Wt, window.Ashlar.resolveFormMethod = jt);
const ot = {};
function zt(t, e) {
  ot[t] = e;
}
function Ht(t) {
  return ot[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = zt, window.Ashlar.getDataMapper = Ht);
function Qt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, v(function() {
    new MutationObserver(function() {
      at(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const it = {};
function Gt(t, e) {
  if (!t || typeof e != "object") return;
  const a = t.toLowerCase().split("-")[0];
  it[a] = e;
}
function Kt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return it[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = Gt, window.Ashlar.getLocaleFallback = Kt, window.Ashlar.ensureLocaleObserver = Qt);
function Pt(t) {
  const e = t.length, a = new Int32Array(e), r = [];
  for (let s = 0; s < e; s++) {
    const i = t[s];
    let n = 0, d = r.length;
    for (; n < d; ) {
      const c = n + d >> 1;
      t[r[c]] < i ? n = c + 1 : d = c;
    }
    a[s] = n > 0 ? r[n - 1] : -1, r[n] = s;
  }
  const l = new Array(r.length);
  let o = r.length ? r[r.length - 1] : -1;
  for (let s = r.length - 1; s >= 0; s--)
    l[s] = t[o], o = a[o];
  return l;
}
function Jt(t, e, a) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, a) : t.insertBefore(e, a);
}
function Xt(t, e) {
  let a = t.firstChild, r = 0;
  for (; a && r < e.length && a === e[r]; )
    a = a.nextSibling, r++;
  if (!a && r === e.length) return;
  const l = /* @__PURE__ */ new Map();
  for (let h = 0; h < e.length; h++) l.set(e[h], h);
  const o = [];
  let s = !0, i = !1;
  for (let h = t.firstChild; h; h = h.nextSibling) {
    const w = l.get(h);
    if (w === void 0) {
      i = !0;
      continue;
    }
    o.length && w < o[o.length - 1] && (s = !1), o.push(w);
  }
  if (i)
    if (!o.length)
      t.textContent = "";
    else
      for (let h = t.firstChild; h; ) {
        const w = h.nextSibling;
        l.has(h) || t.removeChild(h), h = w;
      }
  const n = new Uint8Array(e.length), d = s ? o : Pt(o);
  for (let h = 0; h < d.length; h++) n[d[h]] = 1;
  let c = null, u = null, f = null;
  for (let h = e.length - 1; h >= 0; h--) {
    const w = e[h];
    if (w.parentNode !== t) {
      u || (u = document.createDocumentFragment()), u.insertBefore(w, u.firstChild), f = w;
      continue;
    }
    u && (t.insertBefore(u, c), u = null, c = f), !n[h] && w.nextSibling !== c && Jt(t, w, c), c = w;
  }
  u && t.insertBefore(u, c);
}
const _ = /* @__PURE__ */ new Map();
function Zt(t, e) {
  let a = _.has(t) ? _.get(t).deref() : void 0;
  return (!a || !a.isConnected || a.getAttribute("data-ashlar-template") !== t) && (a = document.querySelector('[data-ashlar-template="' + t + '"]'), a ? _.set(t, new WeakRef(a)) : _.delete(t)), a ? a.content.cloneNode(!0) : (p("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
const z = "[data-ashlar-fillable], [data-ashlar-render-key]";
function A(t, e) {
  const a = e.parentElement, r = a ? a.closest(z) : null;
  return r !== null && r !== t && t.contains(r);
}
function dt(t, e) {
  const a = e === null ? "" : String(e);
  t.textContent !== a && (t.textContent = a);
}
function ct(t, e) {
  if (!t || !e) return t;
  const a = t.querySelector(z) !== null, r = t.querySelectorAll("[data-ashlar-field]");
  for (let i = 0; i < r.length; i++) {
    const n = r[i], d = e[n.getAttribute("data-ashlar-field")];
    d === void 0 || a && A(t, n) || dt(n, d);
  }
  const l = t.querySelectorAll("[data-ashlar-attr]");
  for (let i = 0; i < l.length; i++) {
    const n = l[i];
    if (a && A(t, n)) continue;
    const d = n.getAttribute("data-ashlar-attr").split(",");
    for (let c = 0; c < d.length; c++) {
      const u = d[c].trim().split(":");
      if (u.length !== 2) continue;
      const f = u[0].trim();
      if (rt(f)) {
        p('[ashlar-core] Refusing to bind unsafe attribute "' + f + '" in data-ashlar-attr', n);
        continue;
      }
      const h = e[u[1].trim()];
      if (h !== void 0)
        if (h === null)
          n.hasAttribute(f) && n.removeAttribute(f), f === "value" && "value" in n && n.value !== "" && (n.value = "");
        else {
          const w = String(h);
          if (nt(f) && !st(w, f)) {
            p('[ashlar-core] Refusing unsafe URL for "' + f + '" in fill()', n), n.hasAttribute(f) && n.removeAttribute(f);
            continue;
          }
          n.getAttribute(f) !== w && (n.setAttribute(f, w), f === "value" && "value" in n && (n.value = w));
        }
    }
  }
  const o = t.querySelectorAll("[data-ashlar-show]");
  for (let i = 0; i < o.length; i++) {
    const n = o[i], d = n.getAttribute("data-ashlar-show");
    d in e && !(a && A(t, n)) && n.classList.toggle("hidden", !e[d]);
  }
  const s = t.querySelectorAll("[data-ashlar-class]");
  for (let i = 0; i < s.length; i++) {
    const n = s[i];
    if (a && A(t, n)) continue;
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
function Yt(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const a = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let r = 0; r < a.length; r++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", a[r], e ?? null), a[r].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      ct(t.target, t.detail);
    else {
      const e = t.target, a = e.querySelector(z) !== null, r = e.querySelectorAll("[data-ashlar-field]");
      for (let l = 0; l < r.length; l++)
        a && A(e, r[l]) || dt(r[l], null);
    }
})));
function ut(t, e) {
  if (!t || !e) return t;
  const a = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; a.nextNode(); ) {
    const o = a.currentNode;
    o.textContent.indexOf("{{") !== -1 && (o.textContent = o.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(s, i) {
        return e[i] != null ? e[i] : "";
      }
    ));
  }
  const r = function(o, s) {
    return e[s] != null ? e[s] : "";
  }, l = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && l.push(t);
  for (let o = 0; o < l.length; o++) {
    const s = l[o], i = Array.from(s.attributes);
    for (let n = 0; n < i.length; n++) {
      const d = i[n];
      if (d.value.indexOf("{{") !== -1) {
        if (rt(d.name)) {
          p('[ashlar-core] Refusing to interpolate unsafe attribute "' + d.name + '" in fillTemplate()', s);
          continue;
        }
        const c = d.value.replace(/\{\{\s*(\w+)\s*\}\}/g, r);
        if (nt(d.name) && !st(c, d.name)) {
          p('[ashlar-core] Refusing unsafe URL for "' + d.name + '" in fillTemplate()', s), s.removeAttribute(d.name);
          continue;
        }
        s.setAttribute(d.name, c);
      }
    }
  }
  return t;
}
function te(t, e, a, r, l) {
  const o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
  for (let n = 0; n < a.length; n++) {
    const d = a[n];
    d !== null && (o.has(d) ? s.add(d) : o.add(d));
  }
  if (!s.size || !y(r)) return;
  const i = l + ' "' + e + '"';
  p(
    "[" + t + "] " + i + ": duplicate keys " + Array.from(s).map(function(n) {
      return JSON.stringify(n);
    }).join(", "),
    r
  );
}
const X = "data-ashlar-render-key";
function ee() {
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
function ae(t, e, a, r, l, o) {
  const s = ee();
  for (let d = t.firstChild; d; d = d.nextSibling) {
    const c = d.nodeType === 1 ? d.getAttribute(X) : null;
    c !== null && s.add(c, d);
  }
  const i = [], n = [];
  for (let d = 0; d < e.length; d++) {
    const c = e[d], u = String(r(c));
    i.push(u);
    let f = s.take(u);
    if (!f) {
      const h = Zt(a, o);
      if (!h || (ut(h, c), f = h.firstElementChild, !f)) continue;
      f.setAttribute(X, u);
    }
    l(f, c, d), n.push(f);
  }
  Xt(t, n), te(o || "ashlar-core", a, i, t, "renderList");
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = ut, window.Ashlar.fill = ct, window.Ashlar.ashlarFill = Yt, window.Ashlar.renderList = ae);
function M(t, e, a) {
  const r = t.getAttribute(e);
  return r === null ? a : r;
}
function ht(t, e, a) {
  const r = parseInt(t.getAttribute(e), 10);
  return isNaN(r) ? a : r;
}
function ft(t, e, a = !1) {
  const r = t.getAttribute(e);
  if (r === null) return !!a;
  const l = r.trim().toLowerCase();
  return !(l === "false" || l === "0");
}
function wt(t, e) {
  return (t.getAttribute(e) || "").split(",").map((a) => a.trim()).filter(Boolean);
}
const $ = /* @__PURE__ */ new Map();
function pt(t, e) {
  const a = (t ? t.join("|") : "") + "::" + e;
  if ($.has(a)) return $.get(a);
  const r = new Set(t || []), l = function(o, s) {
    const i = o.getAttribute(s);
    return i !== null && r.has(i) ? i : e;
  };
  return $.set(a, l), l;
}
function bt(t, e, a) {
  const r = parseFloat(t.getAttribute(e));
  return isNaN(r) ? a : r;
}
function gt(t, e, a) {
  const r = t.getAttribute(e);
  if (!r) return a;
  try {
    return JSON.parse(r);
  } catch {
    return a;
  }
}
function mt(t, e, a, r, l) {
  if (!t || e === null) return !0;
  const o = r || "ashlar-component", s = t.type;
  if (s === "trigger" || s === "marker" || s === "string" || s === "list" || !s || e === "" && t.fallback !== void 0)
    return !0;
  const i = (n) => {
    l ? p(n, l) : p(n);
  };
  if (s === "boolean") {
    const n = e.trim().toLowerCase();
    return n !== "" && n !== "true" && n !== "false" && n !== "1" && n !== "0" ? (i(`[${o}] Invalid value "${e}" for boolean attribute "${a}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (s === "enum") {
    const n = t.values || [];
    return n.includes(e) ? !0 : (i(`[${o}] Invalid value "${e}" for attribute "${a}". Allowed: ${n.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (s === "integer") {
    if (!/^-?\d+$/.test(e))
      return i(`[${o}] Invalid integer "${e}" for attribute "${a}". Fallback: ${t.fallback}.`), !1;
    const n = parseInt(e, 10);
    return t.min !== void 0 && n < t.min ? (i(`[${o}] Value ${n} for attribute "${a}" is less than min (${t.min}).`), !1) : t.max !== void 0 && n > t.max ? (i(`[${o}] Value ${n} for attribute "${a}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (s === "float")
    return isNaN(Number(e)) ? (i(`[${o}] Invalid float "${e}" for attribute "${a}". Fallback: ${t.fallback}.`), !1) : !0;
  if (s === "json")
    try {
      return JSON.parse(e), !0;
    } catch (n) {
      return i(`[${o}] Invalid JSON for attribute "${a}": ${n.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function re(t, e, a) {
  for (const r in a) {
    const [l, o, s] = a[r];
    Object.defineProperty(t, r, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return l(e, o, s);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function ne(t) {
  const e = {};
  for (const a in t) {
    const r = t[a];
    if (!r || !r.prop) continue;
    let l = r.read;
    if (!l && r.type)
      switch (r.type) {
        case "enum":
          l = pt(r.values, r.fallback);
          break;
        case "integer":
          l = ht;
          break;
        case "float":
          l = bt;
          break;
        case "boolean":
          l = ft;
          break;
        case "list":
          l = wt;
          break;
        case "json":
          l = gt;
          break;
        case "string":
        default:
          l = M;
          break;
      }
    l || (l = M), e[r.prop] = [l, a, r.fallback];
  }
  return e;
}
function se(t) {
  const e = {};
  for (const a in t) {
    const r = t[a];
    r && r.effect && (e[a] = r.effect);
  }
  return Object.keys(e).length ? e : null;
}
function le(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const a in t.effects) e.add(a);
  if (t.onAttrChange && t.declared) for (const a of t.declared) e.add(a);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = re, window.Ashlar.attrSpec = ne, window.Ashlar.attrStr = M, window.Ashlar.attrInt = ht, window.Ashlar.attrBool = ft, window.Ashlar.attrList = wt, window.Ashlar.attrEnum = pt, window.Ashlar.attrFloat = bt, window.Ashlar.attrJson = gt);
const F = 100, N = /* @__PURE__ */ new Map();
let B = !1;
function oe() {
  N.clear(), B = !1;
}
function At() {
  return et() ? {} : null;
}
function yt(t, e, a, r) {
  let l = N.get(e);
  l || N.set(e, l = /* @__PURE__ */ new Map());
  let o = l.get(a);
  o || l.set(a, o = { count: 0, round: null }), o.round !== t && (o.round = t, B || (B = !0, setTimeout(oe, 0)), ++o.count === F && p(
    a ? "[ashlar-core] " + r + ': the effect for "' + a + '" ran ' + F + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + F + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function C(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (a) {
      console.error("[" + e.attribute + "] init failed", t, a);
    }
  }
}
function vt(t, e, a, r) {
  if (t.nodeType !== 1) return;
  const o = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", s = { selector: e, attribute: a, ComponentFn: r };
  if (t.matches && t.matches(o) && C(t, s), t.querySelectorAll) {
    const i = t.querySelectorAll(o);
    for (let n = 0; n < i.length; n++)
      C(i[n], s);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function St() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function _t(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function D() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function kt(t) {
  const e = D(), a = t.observed || [];
  for (let r = 0; r < a.length; r++) {
    const l = a[r];
    e.byAttr.has(l) || e.byAttr.set(l, []), e.byAttr.get(l).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const r in t.attributes) {
      e.byDeclaredAttr.has(r) || e.byDeclaredAttr.set(r, []);
      const l = e.byDeclaredAttr.get(r);
      l.some((o) => o.componentTag === t.componentTag) || l.push({
        spec: t.attributes[r],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const r = le(t);
    if (r === null)
      e.reactiveWildcard.push(t);
    else
      for (const l of r)
        e.byReactive.has(l) || e.byReactive.set(l, []), e.byReactive.get(l).push(t);
  }
  t.persist && e.persist.push(t), H();
}
function Ct() {
  if (V()) return null;
  const t = D();
  if (t.reactiveWildcard.length > 0) return null;
  const e = /* @__PURE__ */ new Set();
  for (const a of t.byAttr.keys()) e.add(a);
  for (const a of t.byReactive.keys()) e.add(a);
  if (t.byDeclaredAttr)
    for (const a of t.byDeclaredAttr.keys()) e.add(a);
  return e.size || e.add("data-ashlar-debug"), Array.from(e);
}
function xt(t) {
  const e = At();
  for (let a = 0; a < t.length; a++)
    try {
      de(t[a], e);
    } catch (r) {
      console.error("[ashlar-core] mutation handler failed", t[a].target, r);
    }
}
function ie() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const a = Ct(), r = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  a && (r.attributeFilter = a), t.observe(document.body, r), e.length && xt(e);
}
function H() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(ie));
}
function Z(t, e, a, r, l) {
  for (let o = 0; o < t.length; o++) {
    const s = t[o];
    if (!e[s.attribute]) continue;
    const n = s.effects && s.effects[a] || (s.onAttrChange && (!s.declared || s.declared.has(a)) ? s.onAttrChange : null);
    n && (l && yt(l, e, a, s.componentTag), n(e, a, r));
  }
}
function de(t, e) {
  const a = t.attributeName, r = a.indexOf("data-ashlar-") === 0, l = D(), o = l.byAttr.get(a), s = a.indexOf("data-") === 0 ? l.byReactive.get(a) : void 0, i = !!(l.byDeclaredAttr && l.byDeclaredAttr.has(a));
  if (!r && !o && !s && !(i && y(t.target)))
    return;
  const n = t.target;
  if (t.oldValue === n.getAttribute(a)) return;
  if (i && y(n)) {
    const c = l.byDeclaredAttr.get(a), u = n.getAttribute(a);
    for (let f = 0; f < c.length; f++)
      mt(c[f].spec, u, a, c[f].componentTag, n);
  }
  if (window.Ashlar._debugSink && (r || o || s) && window.Ashlar._debugSink("attr", a, n, { oldValue: t.oldValue, newValue: n.getAttribute(a) }), s && Z(s, n, a, t.oldValue, e), r && l.reactiveWildcard.length && Z(l.reactiveWildcard, n, a, t.oldValue, e), !o) return;
  const d = o.length > 1 ? o.slice() : o;
  for (let c = 0; c < d.length; c++) {
    const u = d[c];
    if (!u._ashlarDisposed) {
      if (u.handler) {
        u.handler(n, a, t.oldValue);
        continue;
      }
      u.onAttributeChange && n[u.attribute] ? u.onAttributeChange(n, a) : (vt(n, u.selector, u.attribute, u.ComponentFn), u.onInit && u.onInit(n));
    }
  }
}
function Et() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = H, v(function() {
    const t = new MutationObserver(xt);
    window.Ashlar._attrObserver = t;
    const e = Ct(), a = {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    };
    e && (a.attributeFilter = e), t.observe(document.body, a);
  }, "ashlar-core"));
}
function x() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function E() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function Y(t, e) {
  if (!document.contains(t))
    for (let a = 0; a < e.length; a++) {
      const r = e[a];
      if (!r._ashlarDisposed) {
        if (r.attribute) {
          const l = t[r.attribute];
          if (!l) continue;
          if (typeof l.destroy == "function")
            try {
              l.destroy();
            } catch (o) {
              console.error("[" + r.attribute + "] destroy failed", t, o);
            }
          if (delete t[r.attribute], document.contains(t)) return;
        } else if (r.onDestroy && r.query && t.matches && t.matches(r.query) && (r.onDestroy(t), document.contains(t)))
          return;
      }
    }
}
function Dt(t) {
  const e = x();
  if (!e.length) return;
  const a = t.target;
  if (a) {
    const s = a.nodeType === 1 ? a : a.parentElement;
    if (s && (s.isContentEditable || s.closest && s.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const r = e.slice(), l = E(), o = l.length ? l.slice() : l;
  if (t.target && o.length)
    for (let s = 0; s < o.length; s++) {
      const i = o[s];
      if (i._ashlarDisposed) continue;
      const n = i.query, d = t.target.nodeType === 1 ? t.target.matches && t.target.matches(n) ? t.target : t.target.closest ? t.target.closest(n) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(n) : null;
      d && i.onSubtreeChange(d, t);
    }
  for (let s = 0; s < t.addedNodes.length; s++) {
    const i = t.addedNodes[s];
    if (i.nodeType !== 1) continue;
    const n = !!(i.firstElementChild || i.children && i.children.length);
    for (let d = 0; d < r.length; d++) {
      const c = r[d];
      if (c._ashlarDisposed) continue;
      const u = c.query;
      if (u && (i.matches && i.matches(u) && (c.ComponentFn && C(i, c), c.onInit && c.onInit(i)), n && i.querySelectorAll)) {
        const f = i.querySelectorAll(u);
        for (let h = 0; h < f.length; h++)
          c.ComponentFn && C(f[h], c), c.onInit && c.onInit(f[h]);
      }
    }
  }
  for (let s = 0; s < t.removedNodes.length; s++) {
    const i = t.removedNodes[s];
    if (!(i.nodeType !== 1 || document.contains(i)) && (Y(i, r), (i.firstElementChild || i.children && i.children.length) && i.querySelectorAll)) {
      const n = i.querySelectorAll("*");
      for (let d = 0; d < n.length; d++) Y(n[d], r);
    }
  }
}
function U() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, v(function() {
    const t = new MutationObserver(function(e) {
      for (let a = 0; a < e.length; a++) {
        const r = e[a];
        if (r.type === "childList")
          try {
            Dt(r);
          } catch (l) {
            console.error("[ashlar-core] lifecycle handler failed", r.target, l);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function ce(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const a = e.takeRecords();
  for (let r = 0; r < a.length; r++) {
    const l = a[r];
    if (l.type === "childList")
      try {
        Dt(l);
      } catch (o) {
        console.error("[ashlar-core] lifecycle handler failed", l.target, o);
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
function It(t, e) {
  const a = t ? Array.from(t) : [], r = { observed: a, handler: e };
  kt(r), Et();
  let l = !1;
  return function() {
    if (l) return;
    l = !0, r._ashlarDisposed = !0;
    const s = D();
    for (let i = 0; i < a.length; i++) {
      const n = a[i], d = s.byAttr.get(n);
      if (d) {
        const c = d.indexOf(r);
        c !== -1 && d.splice(c, 1), d.length || s.byAttr.delete(n);
      }
    }
    H();
  };
}
function ue() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || /* @__PURE__ */ new WeakMap();
}
function he(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = x(), a = ue();
  if (e.indexOf(t) !== -1 && a.has(t))
    return U(), a.get(t);
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && E().push(t)), U();
  let r = !1;
  function l() {
    if (r) return;
    r = !0, a.get(t) === l && a.delete(t), t._ashlarDisposed = !0;
    const o = x(), s = o.indexOf(t);
    s !== -1 && o.splice(s, 1);
    const i = E(), n = i.indexOf(t);
    n !== -1 && i.splice(n, 1);
  }
  return a.set(t, l), l;
}
function qt(t, e, a, r, l = {}) {
  const o = l.extraAttributes || [], s = l.onAttributeChange || null, i = l.onSubtreeChange || null, n = l.onInit || null, d = l.onAttrChange || null, c = l.effects || null, u = l.attributes || null, f = u ? se(u) : c, h = u ? new Set(Object.keys(u)) : null, w = l.persist || null;
  function S(q) {
    const b = q || document.body;
    if (vt(b, t, e, a), u && V())
      for (const m in u) {
        const Ft = u[m], L = Array.from(b.querySelectorAll("[" + m + "]"));
        b.matches && b.matches("[" + m + "]") && L.push(b);
        for (let R = 0; R < L.length; R++) {
          const O = L[R];
          y(O) && mt(Ft, O.getAttribute(m), m, r, O);
        }
      }
    n && n(b);
  }
  const I = [];
  if (t.indexOf("[") !== -1) {
    const q = /\[([\w-]+)/g;
    let b;
    for (; (b = q.exec(t)) !== null; )
      I.push(b[1]);
  } else
    I.push(t);
  kt({
    selector: t,
    attribute: e,
    componentTag: r,
    attributes: u,
    ComponentFn: a,
    onInit: n,
    observed: I.concat(o),
    onAttributeChange: s,
    onAttrChange: d,
    effects: f,
    declared: h,
    persist: w
  }), Et();
  const $t = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, K = l.subtreeQuery || ($t ? t : "[" + t + "]"), P = {
    selector: t,
    attribute: e,
    ComponentFn: a,
    onInit: n,
    onSubtreeChange: i,
    query: K
  };
  x().push(P), i && K && E().push(P), U(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = S, window.Ashlar.registerComponent = qt, window.Ashlar.observeLifecycle = he, window.Ashlar.observeAttributes = It, window.Ashlar.withoutLifecycle = ce);
  function J() {
    St() > 0 ? _t(function() {
      S(document.body);
    }) : S(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", J) : J(), S;
}
function fe(t, e) {
  let a = !1;
  return function() {
    a || (a = !0, queueMicrotask(function() {
      a = !1;
      const l = At();
      l && yt(l, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = fe);
function Lt(t) {
  return (t || "").replace(/^#/, "");
}
function Q(t) {
  const e = t === void 0 ? location.hash : t, a = {}, r = Lt(e);
  if (!r) return a;
  const l = r.split("&");
  for (let o = 0; o < l.length; o++) {
    const s = l[o];
    if (!s) continue;
    const i = s.indexOf(":"), n = i > -1 ? s.slice(0, i) : s, d = i > -1 ? s.slice(i + 1) : "";
    if (n)
      try {
        a[n] = decodeURIComponent(d);
      } catch {
        a[n] = d;
      }
  }
  return a;
}
function we(t) {
  if (!t) return null;
  const e = Q();
  return t in e ? e[t] : null;
}
function pe(t, e) {
  if (!t) return;
  const a = Q();
  e == null ? delete a[t] : a[t] = String(e);
  const l = Object.keys(a).map(function(o) {
    const s = a[o];
    return s === "" ? o : o + ":" + encodeURIComponent(s);
  }).join("&");
  Lt(location.hash) !== l && (location.hash = l);
}
function be(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function ge(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const a = t.getAttribute("data-ashlar-hash");
  if (a && a.trim() !== "") return a.trim();
  const r = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return r ? e ? r + "-" + e : r : e || null;
}
function me(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ae(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function ye(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function ve(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const a = t.slice(0, e), r = t.slice(e + 1), l = r ? r.split(",").map(function(o) {
    try {
      return decodeURIComponent(o);
    } catch {
      return o;
    }
  }).filter(Boolean) : [];
  return { key: a, values: l };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = Q, window.Ashlar.hashGet = we, window.Ashlar.hashSet = pe, window.Ashlar.hashLinkClick = be, window.Ashlar.resolveHashNamespace = ge, window.Ashlar.hashSortEncode = me, window.Ashlar.hashSortDecode = Ae, window.Ashlar.hashFilterEncode = ye, window.Ashlar.hashFilterDecode = ve);
function Se(t) {
  return (t || "").replace(/^\?/, "");
}
function _e(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, a = {}, r = Se(e);
  if (!r) return a;
  const l = new URLSearchParams(r);
  for (const [o, s] of l.entries())
    a[o] = s;
  return a;
}
function ke(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function Ce(t, e) {
  if (!t || typeof window > "u") return;
  const a = new URL(window.location.href);
  if (e == null || e === "" ? a.searchParams.delete(t) : a.searchParams.set(t, String(e)), a.search === window.location.search) return;
  const r = a.pathname + a.search + a.hash;
  window.history.replaceState(window.history.state, "", r);
}
function xe(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const a = t.getAttribute("data-ashlar-query");
  if (a && a.trim() !== "") return a.trim();
  const r = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return r ? e ? r + "_" + e : r : e || null;
}
function Ee(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function De(t, e) {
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
function Ie(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function qe(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = _e, window.Ashlar.queryGet = ke, window.Ashlar.querySet = Ce, window.Ashlar.resolveQueryParam = xe, window.Ashlar.querySortEncode = Ee, window.Ashlar.querySortDecode = De, window.Ashlar.queryFilterEncode = Ie, window.Ashlar.queryFilterDecode = qe);
function Le() {
  const t = typeof crypto < "u" ? crypto : null;
  if (t && typeof t.randomUUID == "function")
    return t.randomUUID();
  if (!t || typeof t.getRandomValues != "function")
    throw new Error("[ashlar-core/crypto] uuid(): no cryptographically secure random source (crypto.getRandomValues) is available");
  const e = t.getRandomValues(new Uint8Array(16));
  e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
  const a = Array.from(e, (r) => r.toString(16).padStart(2, "0")).join("");
  return a.slice(0, 8) + "-" + a.slice(8, 12) + "-" + a.slice(12, 16) + "-" + a.slice(16, 20) + "-" + a.slice(20);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = Le);
const G = /* @__PURE__ */ new Set([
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
  "data-ashlar-table-col-sort",
  "data-ashlar-table-columns",
  "data-ashlar-table-columns-hidden",
  "data-ashlar-table-columns-toggle",
  "data-ashlar-table-coordinator",
  "data-ashlar-table-count",
  "data-ashlar-table-empty",
  "data-ashlar-table-empty-when",
  "data-ashlar-table-filter-col",
  "data-ashlar-table-filtered",
  "data-ashlar-table-loading",
  "data-ashlar-table-resize",
  "data-ashlar-table-resize-handle",
  "data-ashlar-table-resize-label",
  "data-ashlar-table-resize-max",
  "data-ashlar-table-resize-min",
  "data-ashlar-table-resize-widths",
  "data-ashlar-table-row",
  "data-ashlar-table-row-action",
  "data-ashlar-table-row-id",
  "data-ashlar-table-select",
  "data-ashlar-table-select-all",
  "data-ashlar-table-select-all-label",
  "data-ashlar-table-select-checked",
  "data-ashlar-table-select-count",
  "data-ashlar-table-select-row",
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
function Re(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const a = [];
  for (let r = 0; r <= e.length; r++) a[r] = [r];
  for (let r = 0; r <= t.length; r++) a[0][r] = r;
  for (let r = 1; r <= e.length; r++)
    for (let l = 1; l <= t.length; l++)
      e.charAt(r - 1) === t.charAt(l - 1) ? a[r][l] = a[r - 1][l - 1] : a[r][l] = Math.min(
        a[r - 1][l - 1] + 1,
        a[r][l - 1] + 1,
        a[r - 1][l] + 1
      );
  return a[e.length][t.length];
}
function Oe(t, e = G) {
  if (e.has(t)) return null;
  let a = null, r = 1 / 0;
  const l = Math.max(3, Math.floor(t.length * 0.4));
  for (const o of e) {
    if (Math.abs(t.length - o.length) > 3 || Math.abs(t.length - o.length) >= r) continue;
    const s = Re(t, o);
    s < r && (r = s, a = o);
  }
  return r <= l ? a : null;
}
function Rt(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function $e(t = document) {
  const e = t.ownerDocument || t, a = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!a) return [];
  const r = [], l = [a, ...a.querySelectorAll("*")];
  for (let o = 0; o < l.length; o++) {
    const s = l[o];
    if (s.attributes)
      for (let i = 0; i < s.attributes.length; i++) {
        const n = s.attributes[i];
        if (n.name.startsWith("data-ashlar-") && n.name.endsWith("-for")) {
          const d = (n.value || "").trim();
          if (!d) {
            r.push({
              type: "id-empty",
              element: s,
              attribute: n.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${s.tagName.toLowerCase()} ${n.name}="">.`
            });
            continue;
          }
          e.getElementById(d) || e.querySelector("#" + Rt(d)) || r.push({
            type: "id-unresolved",
            element: s,
            attribute: n.name,
            targetId: d,
            message: `[ashlar-debug] Unresolved ID reference: <${s.tagName.toLowerCase()} ${n.name}="${d}"> targets "#${d}", but no element with id="${d}" exists in the document.`
          });
        }
      }
  }
  return r;
}
function Fe(t = document) {
  const e = t.ownerDocument || t, a = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!a) return [];
  const r = [], l = [a, ...a.querySelectorAll("*")];
  for (let o = 0; o < l.length; o++) {
    const s = l[o];
    if (s.attributes)
      for (let i = 0; i < s.attributes.length; i++) {
        const n = s.attributes[i];
        if (n.name.startsWith("data-ashlar-") && (n.name.endsWith("-source") || n.name.endsWith("-store")) && n.name !== "data-ashlar-data-store") {
          const c = (n.value || "").trim();
          if (!c) {
            r.push({
              type: "store-empty",
              element: s,
              attribute: n.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${s.tagName.toLowerCase()} ${n.name}="">.`
            });
            continue;
          }
          const u = Rt(c), f = e.querySelector(`[data-ashlar-data-store="${u}"], [data-ashlar-store="${u}"]`), h = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(c);
          !f && !h && r.push({
            type: "store-unresolved",
            element: s,
            attribute: n.name,
            storeName: c,
            message: `[ashlar-debug] Unresolved store reference: <${s.tagName.toLowerCase()} ${n.name}="${c}"> targets store "${c}", but no [data-ashlar-data-store="${c}"] exists in the document.`
          });
        }
      }
  }
  return r;
}
function Te(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const a = [], r = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && r.unshift(e);
  const l = /* @__PURE__ */ new Map();
  for (let o = 0; o < r.length; o++) {
    const s = r[o], i = (s.getAttribute("data-ashlar-data-store") || "").trim();
    i && (l.has(i) || l.set(i, []), l.get(i).push(s));
  }
  for (const [o, s] of l.entries())
    s.length > 1 && a.push({
      type: "store-duplicate",
      storeName: o,
      elements: s,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${o}". Store names must be unique across the document.`
    });
  return a;
}
function Me(t = typeof document < "u" ? document : null, e = G) {
  const a = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!a) return [];
  const r = [], l = [a, ...a.querySelectorAll("*")];
  for (let o = 0; o < l.length; o++) {
    const s = l[o];
    if (s.attributes)
      for (let i = 0; i < s.attributes.length; i++) {
        const n = s.attributes[i];
        if (!n.name.startsWith("data-ashlar-") || e.has(n.name)) continue;
        const d = Oe(n.name, e);
        r.push({
          type: "attribute-unknown",
          element: s,
          attribute: n.name,
          suggestion: d,
          message: `[ashlar-debug] Unknown attribute "${n.name}" on <${s.tagName.toLowerCase()}>.${d ? ` Did you mean "${d}"?` : ""}`
        });
      }
  }
  return r;
}
function j(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const a = e.validAttributes || G, r = $e(t), l = Fe(t), o = Te(t), s = Me(t, a), i = [
    ...r,
    ...l,
    ...o,
    ...s
  ];
  if (!e.silent)
    for (let n = 0; n < i.length; n++)
      console.warn(i[n].message);
  return {
    idIssues: r,
    storeIssues: l,
    uniquenessIssues: o,
    spellingIssues: s,
    total: i.length
  };
}
let T = null;
function k(t = typeof document < "u" ? document : null, e = 50, a = null) {
  if (!t || !V()) return;
  clearTimeout(T);
  const r = () => {
    T = setTimeout(() => {
      T = null;
      const l = j(t);
      a && a(l);
    }, e);
  };
  if (St() > 0) return _t(r);
  r();
}
function Ne(t, e, a, r) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", a), console.log("detail", r), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", a), console.log("old → new", r.oldValue, "→", r.newValue), console.groupEnd());
}
let g = [];
function Be() {
  g = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && g.push(document.body);
}
function Ot(t) {
  if (t === window || t === document)
    return g.indexOf(document.body) !== -1;
  for (let e = 0; e < g.length; e++)
    if (g[e].contains(t)) return !0;
  return !1;
}
function Ue(t, e, a, r) {
  Ot(a) && Ne(t, e, a, r);
}
function W() {
  Be(), Tt(g.length > 0 ? Ue : null, g.length > 0 ? Ot : null);
}
function tt() {
  W();
}
function je() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, v(function() {
    W(), It(["data-ashlar-debug"], W);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  je();
  function r(o) {
    return this.dom = o, k(o), tt(), this;
  }
  r.prototype.verify = function(o, s) {
    return j(o || (this.dom ? this.dom.ownerDocument || this.dom : document), s);
  }, r.prototype.destroy = function() {
    delete this.dom[e], tt();
  };
  const l = qt(t, e, r, "ashlar-debug", {
    attributes: a,
    onInit: (o) => k(o),
    onSubtreeChange: (o) => k(o)
  });
  l.verify = function(o, s) {
    return j(o || document, s);
  }, l.schedule = function(o, s, i) {
    return k(o || document, s, i);
  };
})();
export {
  k as scheduleVerification,
  j as verifyDOM
};
