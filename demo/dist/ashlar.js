function ti() {
  return typeof window > "u" ? !1 : window.lnDebug === !0 ? !0 : !!(window.lnCore && window.lnCore._debugSink);
}
function nn() {
  return ti() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null : !1;
}
function Rt(t) {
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
      let s = null;
      for (let u = 1; u < e.length; u++)
        if (e[u] && e[u].nodeType === 1) {
          s = e[u];
          break;
        }
      if (!Rt(s))
        return;
    }
    t.apply(console, e);
  };
}
function pr(t, e) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = t, window.lnCore._debugIsContained = e || null;
}
function mr(t) {
  window.lnCore = window.lnCore || {}, window.lnCore._persistSink = t;
}
function q(t, e, i) {
  const s = i || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, s), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: s
  }));
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.dispatch = q);
function W(t, e, i) {
  const s = i || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, s);
  const u = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: s
  });
  return t.dispatchEvent(u), u;
}
function ei(t, e, i) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const s = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  s[i] = t.name, q(t.dom, e, s);
}
function Ht(t, e) {
  const i = e == null ? void 0 : e.queryGen;
  return i == null ? !1 : !Number.isSafeInteger(i) || i < 0 ? !0 : t._windowed ? i !== t._cache.queryGen : i < t._queryGen ? !0 : (t._queryGen = i, !1);
}
function bt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      bt(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function Yt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Dt(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function gr(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function rn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function _r(t, e) {
  return !t || !document.contains(t) || rn(t) || e && typeof t[e] != "function" ? !1 : Yt(t);
}
function ni(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const i = e.getAttribute("href");
  return !(!i || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || i.startsWith("mailto:") || i.startsWith("tel:") || i === "#" || i.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function wt(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ln-value") ? t.getAttribute("data-ln-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function st(t, e, i) {
  if (e) {
    if (!t.has(e)) {
      const s = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: s }), s && e.classList.remove("hidden");
    }
    e.hidden = i;
  }
}
function zt(t, e) {
  const i = t.get(e);
  i && (i.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", i.hidden), i.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function ii(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function on(t, e) {
  const i = !!(e && e.typed), s = e && e.exclude, u = {}, l = t.elements, o = {};
  if (i)
    for (let d = 0; d < l.length; d++) {
      const a = l[d];
      a.name && a.type === "checkbox" && !a.disabled && (o[a.name] = (o[a.name] || 0) + 1);
    }
  for (let d = 0; d < l.length; d++) {
    const a = l[d];
    if (!(!a.name || a.disabled || a.type === "file" || a.type === "submit" || a.type === "button") && !(s && a.matches && a.matches(s)))
      if (a.type === "checkbox")
        i && o[a.name] === 1 ? u[a.name] = a.checked : (u[a.name] || (u[a.name] = []), a.checked && u[a.name].push(a.value));
      else if (a.type === "radio")
        a.checked && (u[a.name] = a.value);
      else if (a.type === "select-multiple") {
        u[a.name] = [];
        for (let r = 0; r < a.options.length; r++)
          a.options[r].selected && u[a.name].push(a.options[r].value);
      } else if (i && a.type === "hidden")
        u[a.name] = a.value;
      else if (i && (a.type === "number" || a.type === "range")) {
        const r = Number(a.value);
        u[a.name] = a.value === "" || isNaN(r) ? null : r;
      } else
        u[a.name] = a.value;
  }
  return u;
}
function ge(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function sn(t, e) {
  const i = t.elements, s = [], u = {};
  for (let l = 0; l < i.length; l++) {
    const o = i[l];
    o.name && o.type === "checkbox" && (u[o.name] = (u[o.name] || 0) + 1);
  }
  for (let l = 0; l < i.length; l++) {
    const o = i[l];
    if (o.type === "file" || o.type === "submit" || o.type === "button") continue;
    const d = o.getAttribute("data-ln-fill-as") || o.name;
    if (!d || !(d in e)) continue;
    const a = e[d];
    if (o.type === "checkbox") {
      if (Array.isArray(a))
        o.checked = a.indexOf(o.value) !== -1;
      else if (u[o.name] > 1) {
        const r = String(a).split(",").map(function(f) {
          return f.trim();
        });
        o.checked = r.indexOf(o.value) !== -1;
      } else
        o.checked = ge(a);
      s.push(o);
    } else if (o.type === "radio")
      o.checked = o.value === String(a), s.push(o);
    else if (o.type === "select-multiple") {
      if (Array.isArray(a))
        for (let r = 0; r < o.options.length; r++)
          o.options[r].selected = a.indexOf(o.options[r].value) !== -1;
      s.push(o);
    } else
      o.value = a, o.tagName === "SELECT" && a != null && o.setAttribute("data-ln-value", a), s.push(o);
  }
  return s;
}
function an(t, e, { get: i, set: s }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return i ? i.call(this) : e.get.call(this);
    },
    set: function(u) {
      s ? s.call(this, u, (l) => e.set.call(this, l)) : e.set.call(this, u);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = ge, window.lnCore.populateForm = sn, window.lnCore.serializeForm = on, window.lnCore.resolveFormMethod = ii);
function St(...t) {
  return t.filter((e) => e != null && e !== "").map((e, i) => i === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Gt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function ri(t, e = "ln-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (i) {
    return console.error(`[${e}] Invalid headers JSON:`, i), {};
  }
}
const oi = {};
function br(t, e) {
  oi[t] = e;
}
function yr(t) {
  return oi[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = br, window.lnCore.getDataMapper = yr);
function X(t) {
  const e = t ? t.closest("[lang]") : null, i = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return i ? i.trim() : "en-US";
}
function jt() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, bt(function() {
    new MutationObserver(function() {
      q(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const si = {};
function ai(t, e) {
  if (!t || typeof e != "object") return;
  const i = t.toLowerCase().split("-")[0];
  si[i] = e;
}
function xt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return si[e] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = ai, window.lnCore.getLocaleFallback = xt, window.lnCore.ensureLocaleObserver = jt);
function vr(t) {
  const e = t.length, i = new Int32Array(e), s = [];
  for (let o = 0; o < e; o++) {
    const d = t[o];
    let a = 0, r = s.length;
    for (; a < r; ) {
      const f = a + r >> 1;
      t[s[f]] < d ? a = f + 1 : r = f;
    }
    i[o] = a > 0 ? s[a - 1] : -1, s[a] = o;
  }
  const u = new Array(s.length);
  let l = s.length ? s[s.length - 1] : -1;
  for (let o = s.length - 1; o >= 0; o--)
    u[o] = t[l], l = i[l];
  return u;
}
function wr(t, e, i) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, i) : t.insertBefore(e, i);
}
function Ut(t, e) {
  let i = t.firstChild, s = 0;
  for (; i && s < e.length && i === e[s]; )
    i = i.nextSibling, s++;
  if (!i && s === e.length) return;
  const u = /* @__PURE__ */ new Map();
  for (let h = 0; h < e.length; h++) u.set(e[h], h);
  const l = [];
  let o = !0, d = !1;
  for (let h = t.firstChild; h; h = h.nextSibling) {
    const c = u.get(h);
    if (c === void 0) {
      d = !0;
      continue;
    }
    l.length && c < l[l.length - 1] && (o = !1), l.push(c);
  }
  if (d)
    if (!l.length)
      t.textContent = "";
    else
      for (let h = t.firstChild; h; ) {
        const c = h.nextSibling;
        u.has(h) || t.removeChild(h), h = c;
      }
  const a = new Uint8Array(e.length), r = o ? l : vr(l);
  for (let h = 0; h < r.length; h++) a[r[h]] = 1;
  let f = null, _ = null, g = null;
  for (let h = e.length - 1; h >= 0; h--) {
    const c = e[h];
    if (c.parentNode !== t) {
      _ || (_ = document.createDocumentFragment()), _.insertBefore(c, _.firstChild), g = c;
      continue;
    }
    _ && (t.insertBefore(_, f), _ = null, f = g), !a[h] && c.nextSibling !== f && wr(t, c, f), f = c;
  }
  _ && t.insertBefore(_, f);
}
const ce = /* @__PURE__ */ new Map();
function _e(t, e) {
  let i = ce.has(t) ? ce.get(t).deref() : void 0;
  return (!i || !i.isConnected || i.getAttribute("data-ln-template") !== t) && (i = document.querySelector('[data-ln-template="' + t + '"]'), i ? ce.set(t, new WeakRef(i)) : ce.delete(t)), i ? i.content.cloneNode(!0) : (console.warn("[" + (e || "ln-core") + '] Template "' + t + '" not found'), null);
}
function it(t, e, i) {
  if (t) {
    const s = t.querySelector('[data-ln-template="' + e + '"]');
    if (s) return s.content.cloneNode(!0);
  }
  return _e(e, i);
}
const ln = "[data-ln-fillable], [data-ln-render-key]";
function Qt(t, e) {
  const i = e.parentElement, s = i ? i.closest(ln) : null;
  return s !== null && s !== t && t.contains(s);
}
function li(t, e) {
  const i = e === null ? "" : String(e);
  t.textContent !== i && (t.textContent = i);
}
function at(t, e) {
  if (!t || !e) return t;
  const i = t.querySelector(ln) !== null, s = t.querySelectorAll("[data-ln-field]");
  for (let d = 0; d < s.length; d++) {
    const a = s[d], r = e[a.getAttribute("data-ln-field")];
    r === void 0 || i && Qt(t, a) || li(a, r);
  }
  const u = t.querySelectorAll("[data-ln-attr]");
  for (let d = 0; d < u.length; d++) {
    const a = u[d];
    if (i && Qt(t, a)) continue;
    const r = a.getAttribute("data-ln-attr").split(",");
    for (let f = 0; f < r.length; f++) {
      const _ = r[f].trim().split(":");
      if (_.length !== 2) continue;
      const g = _[0].trim(), h = e[_[1].trim()];
      if (h !== void 0)
        if (h === null)
          a.hasAttribute(g) && a.removeAttribute(g), g === "value" && "value" in a && a.value !== "" && (a.value = "");
        else {
          const c = String(h);
          a.getAttribute(g) !== c && (a.setAttribute(g, c), g === "value" && "value" in a && (a.value = c));
        }
    }
  }
  const l = t.querySelectorAll("[data-ln-show]");
  for (let d = 0; d < l.length; d++) {
    const a = l[d], r = a.getAttribute("data-ln-show");
    r in e && !(i && Qt(t, a)) && a.classList.toggle("hidden", !e[r]);
  }
  const o = t.querySelectorAll("[data-ln-class]");
  for (let d = 0; d < o.length; d++) {
    const a = o[d];
    if (i && Qt(t, a)) continue;
    const r = a.getAttribute("data-ln-class").split(",");
    for (let f = 0; f < r.length; f++) {
      const _ = r[f].trim().split(":");
      if (_.length !== 2) continue;
      const g = _[0].trim(), h = _[1].trim();
      h in e && a.classList.toggle(g, !!e[h]);
    }
  }
  return t;
}
function Ar(t, e) {
  t.matches && t.matches("[data-ln-form], [data-ln-fillable]") && (window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 })));
  const i = t.querySelectorAll("[data-ln-form], [data-ln-fillable]");
  for (let s = 0; s < i.length; s++)
    window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", i[s], e ?? null), i[s].dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._fillBound || (window.lnCore._fillBound = !0, document.addEventListener("ln-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ln-fillable]")))
    if (t.detail)
      at(t.target, t.detail);
    else {
      const e = t.target, i = e.querySelector(ln) !== null, s = e.querySelectorAll("[data-ln-field]");
      for (let u = 0; u < s.length; u++)
        i && Qt(e, s[u]) || li(s[u], null);
    }
})));
function cn(t, e) {
  if (!t || !e) return t;
  const i = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; i.nextNode(); ) {
    const l = i.currentNode;
    l.textContent.indexOf("{{") !== -1 && (l.textContent = l.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(o, d) {
        return e[d] != null ? e[d] : "";
      }
    ));
  }
  const s = function(l, o) {
    return e[o] != null ? e[o] : "";
  }, u = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && u.push(t);
  for (let l = 0; l < u.length; l++) {
    const o = u[l], d = o.attributes;
    for (let a = 0; a < d.length; a++) {
      const r = d[a];
      r.value.indexOf("{{") !== -1 && o.setAttribute(r.name, r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, s));
    }
  }
  return t;
}
const Er = /\{\{\s*(\w+)\s*\}\}/g;
function Tn(t, e) {
  return t.replace(Er, function(i, s) {
    const u = e[s];
    return u ?? "";
  });
}
function ci(t) {
  const e = [], i = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; i.nextNode(); ) {
    const l = i.currentNode;
    if (l.nodeValue.indexOf("{{") === -1) continue;
    const o = l.parentNode;
    e.push({ node: l, el: o.childNodes.length === 1 ? o : null, raw: l.nodeValue, last: l.nodeValue });
  }
  const s = [], u = Array.from(t.querySelectorAll("*"));
  u.push(t);
  for (let l = 0; l < u.length; l++) {
    const o = u[l].attributes;
    for (let d = 0; d < o.length; d++)
      o[d].value.indexOf("{{") !== -1 && s.push({ el: u[l], name: o[d].name, raw: o[d].value, last: o[d].value });
  }
  return { texts: e, attrs: s };
}
function Be(t, e) {
  const i = t.texts;
  for (let u = 0; u < i.length; u++) {
    const l = i[u], o = Tn(l.raw, e);
    o !== l.last && (l.last = o, l.el ? l.el.textContent = o : l.node.nodeValue = o);
  }
  const s = t.attrs;
  for (let u = 0; u < s.length; u++) {
    const l = s[u], o = Tn(l.raw, e);
    o !== l.last && (l.last = o, l.el.setAttribute(l.name, o), l.name === "value" && "value" in l.el && (l.el.value = o));
  }
}
function be(t, e, i, s, u) {
  const l = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  for (let a = 0; a < i.length; a++) {
    const r = i[a];
    r !== null && (l.has(r) ? o.add(r) : l.add(r));
  }
  if (!o.size || !Rt(s)) return;
  const d = u ? u + ' "' + e + '"' : '"' + e + '"';
  console.warn(
    "[" + (t || "ln-core") + "] " + d + ": duplicate keys " + Array.from(o).map(function(a) {
      return JSON.stringify(a);
    }).join(", "),
    s
  );
}
const Cn = "data-ln-render-key";
function dn() {
  const t = /* @__PURE__ */ new Map();
  return {
    add: function(e, i) {
      const s = t.get(e);
      s === void 0 ? t.set(e, i) : Array.isArray(s) ? s.push(i) : t.set(e, [1, s, i]);
    },
    take: function(e) {
      const i = t.get(e);
      if (i === void 0) return;
      if (!Array.isArray(i))
        return t.delete(e), i;
      const s = i[i[0]++];
      return i[0] >= i.length && t.delete(e), s;
    }
  };
}
function Sr(t, e, i, s, u, l) {
  const o = dn();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const f = r.nodeType === 1 ? r.getAttribute(Cn) : null;
    f !== null && o.add(f, r);
  }
  const d = [], a = [];
  for (let r = 0; r < e.length; r++) {
    const f = e[r], _ = String(s(f));
    d.push(_);
    let g = o.take(_);
    if (!g) {
      const h = _e(i, l);
      if (!h || (cn(h, f), g = h.firstElementChild, !g)) continue;
      g.setAttribute(Cn, _);
    }
    u(g, f, r), a.push(g);
  }
  Ut(t, a), be(l || "ln-core", i, d, t, "renderList");
}
function un(t, e) {
  const i = {}, s = t.querySelectorAll("[" + e + "]");
  for (let u = 0; u < s.length; u++)
    i[s[u].getAttribute(e)] = s[u].textContent, s[u].remove();
  return i;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = cn, window.lnCore.fill = at, window.lnCore.lnFill = Ar, window.lnCore.renderList = Sr);
function V(t, e, i) {
  const s = t.getAttribute(e);
  return s === null ? i : s;
}
function Kt(t, e, i) {
  const s = parseInt(t.getAttribute(e), 10);
  return isNaN(s) ? i : s;
}
function Ct(t, e, i = !1) {
  const s = t.getAttribute(e);
  if (s === null) return !!i;
  const u = s.trim().toLowerCase();
  return !(u === "false" || u === "0");
}
function fn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((i) => i.trim()).filter(Boolean);
}
const Le = /* @__PURE__ */ new Map();
function di(t, e) {
  const i = (t ? t.join("|") : "") + "::" + e;
  if (Le.has(i)) return Le.get(i);
  const s = new Set(t || []), u = function(l, o) {
    const d = l.getAttribute(o);
    return d !== null && s.has(d) ? d : e;
  };
  return Le.set(i, u), u;
}
function ui(t, e, i) {
  const s = parseFloat(t.getAttribute(e));
  return isNaN(s) ? i : s;
}
function hn(t, e, i) {
  const s = t.getAttribute(e);
  if (!s) return i;
  try {
    return JSON.parse(s);
  } catch {
    return i;
  }
}
function fi(t, e, i, s, u) {
  if (!t || e === null) return !0;
  const l = s || "ln-component", o = t.type;
  if (o === "trigger" || o === "marker" || o === "string" || o === "list" || !o || e === "" && t.fallback !== void 0)
    return !0;
  const d = (a) => {
    u ? console.warn(a, u) : console.warn(a);
  };
  if (o === "boolean") {
    const a = e.trim().toLowerCase();
    return a !== "" && a !== "true" && a !== "false" && a !== "1" && a !== "0" ? (d(`[${l}] Invalid value "${e}" for boolean attribute "${i}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (o === "enum") {
    const a = t.values || [];
    return a.includes(e) ? !0 : (d(`[${l}] Invalid value "${e}" for attribute "${i}". Allowed: ${a.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (o === "integer") {
    if (!/^-?\d+$/.test(e))
      return d(`[${l}] Invalid integer "${e}" for attribute "${i}". Fallback: ${t.fallback}.`), !1;
    const a = parseInt(e, 10);
    return t.min !== void 0 && a < t.min ? (d(`[${l}] Value ${a} for attribute "${i}" is less than min (${t.min}).`), !1) : t.max !== void 0 && a > t.max ? (d(`[${l}] Value ${a} for attribute "${i}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (o === "float")
    return isNaN(Number(e)) ? (d(`[${l}] Invalid float "${e}" for attribute "${i}". Fallback: ${t.fallback}.`), !1) : !0;
  if (o === "json")
    try {
      return JSON.parse(e), !0;
    } catch (a) {
      return d(`[${l}] Invalid JSON for attribute "${i}": ${a.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function $(t, e, i) {
  for (const s in i) {
    const [u, l, o] = i[s];
    Object.defineProperty(t, s, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return u(e, l, o);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function Q(t) {
  const e = {};
  for (const i in t) {
    const s = t[i];
    if (!s || !s.prop) continue;
    let u = s.read;
    if (!u && s.type)
      switch (s.type) {
        case "enum":
          u = di(s.values, s.fallback);
          break;
        case "integer":
          u = Kt;
          break;
        case "float":
          u = ui;
          break;
        case "boolean":
          u = Ct;
          break;
        case "list":
          u = fn;
          break;
        case "json":
          u = hn;
          break;
        case "string":
        default:
          u = V;
          break;
      }
    u || (u = V), e[s.prop] = [u, i, s.fallback];
  }
  return e;
}
function Tr(t) {
  const e = {};
  for (const i in t) {
    const s = t[i];
    s && s.effect && (e[i] = s.effect);
  }
  return Object.keys(e).length ? e : null;
}
function Cr(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const i in t.effects) e.add(i);
  if (t.onAttrChange && t.declared) for (const i of t.declared) e.add(i);
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = $, window.lnCore.attrSpec = Q, window.lnCore.attrStr = V, window.lnCore.attrInt = Kt, window.lnCore.attrBool = Ct, window.lnCore.attrList = fn, window.lnCore.attrEnum = di, window.lnCore.attrFloat = ui, window.lnCore.attrJson = hn);
const xe = 100, Ue = /* @__PURE__ */ new Map();
let He = !1;
function kr() {
  Ue.clear(), He = !1;
}
function hi() {
  return ti() ? {} : null;
}
function pi(t, e, i, s) {
  let u = Ue.get(e);
  u || Ue.set(e, u = /* @__PURE__ */ new Map());
  let l = u.get(i);
  l || u.set(i, l = { count: 0, round: null }), l.round !== t && (l.round = t, He || (He = !0, setTimeout(kr, 0)), ++l.count === xe && console.warn(
    i ? "[ln-core] " + s + ': the effect for "' + i + '" ran ' + xe + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ln-core] A render function ran " + xe + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function ye(t, e) {
  if (!t[e.attribute]) {
    window.lnCore._persistSink && t.hasAttribute && t.hasAttribute("data-ln-persist") && window.lnCore._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (i) {
      console.error("[" + e.attribute + "] init failed", t, i);
    }
  }
}
function mi(t, e, i, s) {
  if (t.nodeType !== 1) return;
  const l = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", o = { selector: e, attribute: i, ComponentFn: s };
  if (t.matches && t.matches(l) && ye(t, o), t.querySelectorAll) {
    const d = t.querySelectorAll(l);
    for (let a = 0; a < d.length; a++)
      ye(d[a], o);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function Lr() {
  typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = (window.lnCore._bootHolds || 0) + 1);
}
function qe() {
  if (typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = Math.max(0, (window.lnCore._bootHolds || 0) - 1), window.lnCore._bootHolds === 0 && window.lnCore._bootQueue)) {
    const t = window.lnCore._bootQueue;
    window.lnCore._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function gi() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function ut(t) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function _i() {
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function bi(t) {
  const e = _i(), i = t.observed || [];
  for (let s = 0; s < i.length; s++) {
    const u = i[s];
    e.byAttr.has(u) || e.byAttr.set(u, []), e.byAttr.get(u).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const s in t.attributes) {
      e.byDeclaredAttr.has(s) || e.byDeclaredAttr.set(s, []);
      const u = e.byDeclaredAttr.get(s);
      u.some((l) => l.componentTag === t.componentTag) || u.push({
        spec: t.attributes[s],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const s = Cr(t);
    if (s === null)
      e.reactiveWildcard.push(t);
    else
      for (const u of s)
        e.byReactive.has(u) || e.byReactive.set(u, []), e.byReactive.get(u).push(t);
  }
  t.persist && e.persist.push(t);
}
function kn(t, e, i, s, u) {
  for (let l = 0; l < t.length; l++) {
    const o = t[l];
    if (!e[o.attribute]) continue;
    const a = o.effects && o.effects[i] || (o.onAttrChange && (!o.declared || o.declared.has(i)) ? o.onAttrChange : null);
    a && (u && pi(u, e, i, o.componentTag), a(e, i, s));
  }
}
function xr(t, e) {
  const i = t.attributeName, s = i.indexOf("data-ln-") === 0, u = _i(), l = u.byAttr.get(i), o = i.indexOf("data-") === 0 ? u.byReactive.get(i) : void 0, d = !!(u.byDeclaredAttr && u.byDeclaredAttr.has(i));
  if (!s && !l && !o && !(d && Rt(t.target)))
    return;
  const a = t.target;
  if (t.oldValue !== a.getAttribute(i)) {
    if (d && Rt(a)) {
      const r = u.byDeclaredAttr.get(i), f = a.getAttribute(i);
      for (let _ = 0; _ < r.length; _++)
        fi(r[_].spec, f, i, r[_].componentTag, a);
    }
    if (window.lnCore._debugSink && (s || l || o) && window.lnCore._debugSink("attr", i, a, { oldValue: t.oldValue, newValue: a.getAttribute(i) }), o && kn(o, a, i, t.oldValue, e), s && u.reactiveWildcard.length && kn(u.reactiveWildcard, a, i, t.oldValue, e), !!l)
      for (let r = 0; r < l.length; r++) {
        const f = l[r];
        if (f.handler) {
          f.handler(a, i, t.oldValue);
          continue;
        }
        f.onAttributeChange && a[f.attribute] ? f.onAttributeChange(a, i) : (mi(a, f.selector, f.attribute, f.ComponentFn), f.onInit && f.onInit(a));
      }
  }
}
function yi() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, bt(function() {
    new MutationObserver(function(e) {
      const i = hi();
      for (let s = 0; s < e.length; s++)
        try {
          xr(e[s], i);
        } catch (u) {
          console.error("[ln-core] mutation handler failed", e[s].target, u);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ln-core"));
}
function pn() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function mn() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function Ln(t, e) {
  if (!document.contains(t))
    if (e.attribute) {
      const i = t[e.attribute];
      if (i && typeof i.destroy == "function")
        try {
          i.destroy();
        } catch (s) {
          console.error("[" + e.attribute + "] destroy failed", t, s);
        }
      delete t[e.attribute];
    } else e.onDestroy && e.onDestroy(t);
}
function vi(t) {
  const e = pn();
  if (!e.length) return;
  const i = t.target;
  if (i) {
    const u = i.nodeType === 1 ? i : i.parentElement;
    if (u && (u.isContentEditable || u.closest && u.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const s = mn();
  if (t.target && s.length)
    for (let u = 0; u < s.length; u++) {
      const l = s[u], o = l.query, d = t.target.nodeType === 1 ? t.target.matches && t.target.matches(o) ? t.target : t.target.closest ? t.target.closest(o) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(o) : null;
      d && l.onSubtreeChange(d, t);
    }
  for (let u = 0; u < t.addedNodes.length; u++) {
    const l = t.addedNodes[u];
    if (l.nodeType !== 1) continue;
    const o = !!(l.firstElementChild || l.children && l.children.length);
    for (let d = 0; d < e.length; d++) {
      const a = e[d], r = a.query;
      if (r && (l.matches && l.matches(r) && (a.ComponentFn && ye(l, a), a.onInit && a.onInit(l)), o && l.querySelectorAll)) {
        const f = l.querySelectorAll(r);
        for (let _ = 0; _ < f.length; _++)
          a.ComponentFn && ye(f[_], a), a.onInit && a.onInit(f[_]);
      }
    }
  }
  for (let u = 0; u < t.removedNodes.length; u++) {
    const l = t.removedNodes[u];
    if (l.nodeType !== 1 || document.contains(l)) continue;
    const o = !!(l.firstElementChild || l.children && l.children.length);
    for (let d = 0; d < e.length; d++) {
      const a = e[d], r = a.query;
      if (r && (l.matches && l.matches(r) && Ln(l, a), o && l.querySelectorAll)) {
        const f = l.querySelectorAll(r);
        for (let _ = 0; _ < f.length; _++) Ln(f[_], a);
      }
    }
  }
}
function wi() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, bt(function() {
    const t = new MutationObserver(function(e) {
      for (let i = 0; i < e.length; i++) {
        const s = e[i];
        if (s.type === "childList")
          try {
            vi(s);
          } catch (u) {
            console.error("[ln-core] lifecycle handler failed", s.target, u);
          }
      }
    });
    window.lnCore._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ln-core"));
}
function Ai(t) {
  if (typeof window > "u") return t();
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._lifecycleObserver;
  if (!e) return t();
  const i = e.takeRecords();
  for (let s = 0; s < i.length; s++) {
    const u = i[s];
    if (u.type === "childList")
      try {
        vi(u);
      } catch (l) {
        console.error("[ln-core] lifecycle handler failed", u.target, l);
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
function oe(t, e) {
  bi({ observed: t, handler: e }), yi();
}
function gn(t) {
  if (!t || !t.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  pn().push(t), t.onSubtreeChange && mn().push(t), wi();
}
function U(t, e, i, s, u = {}) {
  const l = u.extraAttributes || [], o = u.onAttributeChange || null, d = u.onSubtreeChange || null, a = u.onInit || null, r = u.onAttrChange || null, f = u.effects || null, _ = u.attributes || null, g = _ ? Tr(_) : f, h = _ ? new Set(Object.keys(_)) : null, c = u.persist || null;
  function b(S) {
    const v = S || document.body;
    if (mi(v, t, e, i), _ && nn())
      for (const T in _) {
        const p = _[T], w = Array.from(v.querySelectorAll("[" + T + "]"));
        v.matches && v.matches("[" + T + "]") && w.push(v);
        for (let E = 0; E < w.length; E++) {
          const L = w[E];
          Rt(L) && fi(p, L.getAttribute(T), T, s, L);
        }
      }
    a && a(v);
  }
  const n = [];
  if (t.indexOf("[") !== -1) {
    const S = /\[([\w-]+)/g;
    let v;
    for (; (v = S.exec(t)) !== null; )
      n.push(v[1]);
  } else
    n.push(t);
  bi({
    selector: t,
    attribute: e,
    componentTag: s,
    attributes: _,
    ComponentFn: i,
    onInit: a,
    observed: n.concat(l),
    onAttributeChange: o,
    onAttrChange: r,
    effects: g,
    declared: h,
    persist: c
  }), yi();
  const m = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, y = u.subtreeQuery || (m ? t : "[" + t + "]"), A = {
    selector: t,
    attribute: e,
    ComponentFn: i,
    onInit: a,
    onSubtreeChange: d,
    query: y
  };
  pn().push(A), d && y && mn().push(A), wi(), window[e] = b, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = U, window.lnCore.observeLifecycle = gn, window.lnCore.withoutLifecycle = Ai);
  function C() {
    gi() > 0 ? ut(function() {
      b(document.body);
    }) : b(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", C) : C(), b;
}
function Ee(t) {
  let e = !1;
  for (let i = 0; i < t.length; i++) {
    const s = t[i];
    if (!(s === "" || s == null) && (e = !0, !Number.isFinite(Number(s))))
      return "string";
  }
  return e ? "number" : "string";
}
function Se(t, e, i, s) {
  if (i === "number") {
    const o = parseFloat(t), d = parseFloat(e);
    return (isNaN(o) ? 0 : o) - (isNaN(d) ? 0 : d);
  }
  const u = t != null ? String(t) : "", l = e != null ? String(e) : "";
  return s ? s.compare(u, l) : u < l ? -1 : u > l ? 1 : 0;
}
function Ot(t, e) {
  let i = !1;
  return function() {
    i || (i = !0, queueMicrotask(function() {
      i = !1;
      const u = hi();
      u && pi(u, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.createBatcher = Ot);
function Ei(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, i = t.pageSize > 0 ? t.pageSize : 200, s = t.threshold != null ? t.threshold : 25, u = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const l = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, o = typeof t.onChange == "function" ? t.onChange : function() {
  }, d = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let f = 0, _ = 0, g = t.queryGen ?? 0, h = { sort: null, filters: {}, search: "" }, c = null, b = 0, n = 0, m = 0, y = !1;
  function A(p) {
    a.set(p, ++b);
  }
  function C() {
    const p = Math.min(n, f), w = Math.min(m, f);
    if (w <= p) return [p, p];
    const E = Math.min(s, Math.floor(Math.max(0, e - (w - p)) / 2)), L = Math.max(0, p - E), k = Math.min(f, w + E);
    return [L, k];
  }
  function S() {
    return !!(h && (h.search || h.filters && Object.keys(h.filters).length));
  }
  function v() {
    const [p, w] = m > n ? C() : [0, Math.min(e, f)], E = Math.max(e, w - p);
    if (d.size <= E) return;
    const L = Array.from(d.keys()).sort(function(x, R) {
      const D = x >= p && x < w, N = R >= p && R < w;
      return D !== N ? D ? 1 : -1 : (a.get(x) || 0) - (a.get(R) || 0);
    });
    let k = 0;
    for (; d.size > E && k < L.length; )
      d.delete(L[k]), a.delete(L[k]), k++;
  }
  function T(p, w) {
    r.add(p), l(h, p, w);
  }
  return {
    get: function(p) {
      return d.get(p);
    },
    has: function(p) {
      return d.has(p);
    },
    peek: function() {
      return d.size ? d.values().next().value : void 0;
    },
    get logicalTotal() {
      return f;
    },
    get grandTotal() {
      return _;
    },
    get queryGen() {
      return g;
    },
    get size() {
      return d.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(p, w) {
      clearTimeout(c), n = p, m = w;
      for (let D = p; D < w; D++)
        d.has(D) && A(D);
      if (v(), f <= 0) return;
      const [E, L] = C();
      if (L <= E) return;
      const k = Math.floor(E / i), x = Math.floor(Math.max(0, L - 1) / i);
      let R = -1;
      for (let D = k; D <= x; D++) {
        const N = D * i, F = Math.min(i, f - N);
        let B = !1;
        const z = Math.max(N, E), K = Math.min(N + F, L);
        for (let G = z; G < K; G++)
          if (!d.has(G)) {
            B = !0;
            break;
          }
        if (B && !r.has(N)) {
          R = N;
          break;
        }
      }
      R !== -1 && (c = setTimeout(function() {
        T(R, i);
      }, u));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(p) {
      if (p = p || {}, p.queryGen != null && p.queryGen !== g) return !1;
      const w = p.offset || 0, E = p.data || [];
      let L = 0;
      for (let k = 0; k < E.length; k++)
        E[k] != null && L++;
      if (L === 0 && p.filtered > 0)
        return r.delete(w), !1;
      y && (d.clear(), a.clear(), y = !1), _ = p.total != null ? p.total : _, f = p.filtered != null ? p.filtered : p.data ? p.data.length : f;
      for (let k = 0; k < E.length; k++)
        E[k] != null && (d.set(w + k, E[k]), A(w + k));
      return r.delete(w), v(), o(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(p) {
      p && (h = p), T(0, i);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ln-table--loading is the refresh affordance).
    invalidate: function(p) {
      g++, r.clear(), clearTimeout(c), p && (h = p), y = !0, T(0, i);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      g++, r.clear(), clearTimeout(c), y = !0;
      const p = Math.max(0, Math.floor(n / i) * i);
      T(p, i);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(p) {
      r.delete(p);
    },
    destroy: function() {
      g++, clearTimeout(c), d.clear(), a.clear(), r.clear();
    },
    configure: function(p) {
      p = p || {};
      let w = !1;
      if (p.windowSize != null && p.windowSize > 0 && p.windowSize !== e) {
        const E = p.windowSize < e;
        e = p.windowSize, E && v(), w = !0;
      }
      p.pageSize != null && p.pageSize > 0 && (i = p.pageSize), p.threshold != null && p.threshold >= 0 && (s = p.threshold), p.fetchDebounce != null && p.fetchDebounce >= 0 && (u = p.fetchDebounce), this.ensure(n, m), w && o();
    },
    setGrandTotal: function(p) {
      p == null || isNaN(p) || p < 0 || (_ = p, S() || (f = p), o());
    }
  };
}
const ve = 200, Si = 15;
function ze(t, e, i, s, u = Si, l = 1) {
  if (s <= 0 || i <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const o = Math.ceil(s / l), d = Math.min(o, Math.floor(Math.max(0, t) / i)), a = Math.max(0, d - u), r = Math.min(o, a + Math.ceil(e / i) + 2 * u);
  return {
    start: a * l,
    end: Math.min(s, r * l),
    topPadding: a * i,
    bottomPadding: (o - r) * i
  };
}
function Ti(t) {
  const e = [];
  for (let i = t; i && i !== document.body && i !== document.documentElement; i = i.parentElement) {
    const s = getComputedStyle(i);
    if ((s.overflowY === "auto" || s.overflowY === "scroll") && e.push(i), s.position === "fixed") break;
  }
  return e;
}
function xn(t, e) {
  const i = Ti(t).concat(document.scrollingElement), s = i.map(function(u) {
    return u.scrollTop;
  });
  e(), i.forEach(function(u, l) {
    u.scrollTo({ top: s[l], behavior: "instant" });
  });
}
function Ci({ host: t, body: e, from: i = e, onFrame: s, onResize: u }) {
  let l = [], o = [], d = t.offsetWidth, a = !1, r = null;
  const f = new ResizeObserver(_);
  function _() {
    r === null && (r = requestAnimationFrame(h));
  }
  function g() {
    a = !0, _();
  }
  function h() {
    r = null;
    const n = d;
    d = t.offsetWidth, d && ((a || d !== n) && (a = !1, b(), c(), u()), s());
  }
  function c() {
    l = Ti(i), l.concat(window).forEach(function(n) {
      n.addEventListener("scroll", _, { passive: !0 });
    }), l.concat(t).forEach(function(n) {
      f.observe(n);
    }), o = l.filter(function(n) {
      return n !== t && t.contains(n);
    }).concat(t).map(function(n) {
      return { el: n, value: n.style.overflowAnchor };
    }), o.forEach(function(n) {
      n.el.style.overflowAnchor = "none";
    });
  }
  function b() {
    l.concat(window).forEach(function(n) {
      n.removeEventListener("scroll", _);
    }), f.disconnect(), o.forEach(function(n) {
      n.el.style.overflowAnchor = n.value;
    });
  }
  return c(), window.addEventListener("resize", g, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const n = l.map(function(A) {
        return { top: A.getBoundingClientRect().top + A.clientTop, height: A.clientHeight };
      });
      n.push({ top: 0, height: window.innerHeight });
      const m = n.reduce(function(A, C) {
        const S = Math.min(A.height, C.height), v = A.top + A.height - S;
        return { top: Math.max(A.top, Math.min(C.top, v)), height: S };
      }), y = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: m.top - y, height: m.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(n) {
      (l.find(function(y) {
        return y.scrollHeight > y.clientHeight;
      }) || window).scrollBy({ top: n, behavior: "instant" });
    },
    destroy: function() {
      b(), window.removeEventListener("resize", g), r !== null && cancelAnimationFrame(r);
    }
  };
}
function ki(t) {
  return (t || "").replace(/^#/, "");
}
function ee(t) {
  const e = t === void 0 ? location.hash : t, i = {}, s = ki(e);
  if (!s) return i;
  const u = s.split("&");
  for (let l = 0; l < u.length; l++) {
    const o = u[l];
    if (!o) continue;
    const d = o.indexOf(":"), a = d > -1 ? o.slice(0, d) : o, r = d > -1 ? o.slice(d + 1) : "";
    if (a)
      try {
        i[a] = decodeURIComponent(r);
      } catch {
        i[a] = r;
      }
  }
  return i;
}
function lt(t) {
  if (!t) return null;
  const e = ee();
  return t in e ? e[t] : null;
}
function gt(t, e) {
  if (!t) return;
  const i = ee();
  e == null ? delete i[t] : i[t] = String(e);
  const u = Object.keys(i).map(function(l) {
    const o = i[l];
    return o === "" ? l : l + ":" + encodeURIComponent(o);
  }).join("&");
  ki(location.hash) !== u && (location.hash = u);
}
function _n(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function At(t, e) {
  if (!t || !t.hasAttribute("data-ln-hash")) return null;
  const i = t.getAttribute("data-ln-hash");
  if (i && i.trim() !== "") return i.trim();
  const s = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return s ? e ? s + "-" + e : s : e || null;
}
function Li(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ke(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function xi(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function je(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const i = t.slice(0, e), s = t.slice(e + 1), u = s ? s.split(",").map(function(l) {
    try {
      return decodeURIComponent(l);
    } catch {
      return l;
    }
  }).filter(Boolean) : [];
  return { key: i, values: u };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = ee, window.lnCore.hashGet = lt, window.lnCore.hashSet = gt, window.lnCore.hashLinkClick = _n, window.lnCore.resolveHashNamespace = At, window.lnCore.hashSortEncode = Li, window.lnCore.hashSortDecode = Ke, window.lnCore.hashFilterEncode = xi, window.lnCore.hashFilterDecode = je);
function qr(t) {
  return (t || "").replace(/^\?/, "");
}
function We(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, i = {}, s = qr(e);
  if (!s) return i;
  const u = new URLSearchParams(s);
  for (const [l, o] of u.entries())
    i[l] = o;
  return i;
}
function Mt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function Te(t, e) {
  if (!t || typeof window > "u") return;
  const i = new URL(window.location.href);
  if (e == null || e === "" ? i.searchParams.delete(t) : i.searchParams.set(t, String(e)), i.search === window.location.search) return;
  const s = i.pathname + i.search + i.hash;
  window.history.replaceState(window.history.state, "", s);
}
function qt(t, e) {
  if (!t || !t.hasAttribute("data-ln-query")) return null;
  const i = t.getAttribute("data-ln-query");
  if (i && i.trim() !== "") return i.trim();
  const s = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return s ? e ? s + "_" + e : s : e || null;
}
function qi(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ve(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const i = e.sort_field || e.sort_by;
    if (i) {
      const s = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: i, direction: s };
    }
  }
  return null;
}
function Ii(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Ge(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = We, window.lnCore.queryGet = Mt, window.lnCore.querySet = Te, window.lnCore.resolveQueryParam = qt, window.lnCore.querySortEncode = qi, window.lnCore.querySortDecode = Ve, window.lnCore.queryFilterEncode = Ii, window.lnCore.queryFilterDecode = Ge);
function we(t, e, i, s) {
  const u = typeof s == "number" ? s : 4, l = window.innerWidth, o = window.innerHeight, d = e.width, a = e.height, r = (i || "bottom").split("-"), f = r[0], _ = r[1] === "start" || r[1] === "end" ? r[1] : "center", g = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, h = g[f] || g.bottom;
  function c(A) {
    return A === "top" || A === "bottom" ? _ === "start" ? t.left : _ === "end" ? t.right - d : t.left + (t.width - d) / 2 : _ === "start" ? t.top : _ === "end" ? t.bottom - a : t.top + (t.height - a) / 2;
  }
  function b(A) {
    let C, S, v = !0;
    return A === "top" ? (C = t.top - u - a, S = c(A), C < 0 && (v = !1)) : A === "bottom" ? (C = t.bottom + u, S = c(A), C + a > o && (v = !1)) : A === "left" ? (C = c(A), S = t.left - u - d, S < 0 && (v = !1)) : (C = c(A), S = t.right + u, S + d > l && (v = !1)), { top: C, left: S, side: A, fits: v };
  }
  let n = null;
  for (let A = 0; A < h.length; A++) {
    const C = b(h[A]);
    if (C.fits) {
      n = C;
      break;
    }
  }
  n || (n = b(h[0]));
  let m = n.top, y = n.left;
  return d >= l ? y = 0 : (y < 0 && (y = 0), y + d > l && (y = l - d)), a >= o ? m = 0 : (m < 0 && (m = 0), m + a > o && (m = o - a)), { top: m, left: y, placement: n.side };
}
function $e(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, i = e.visibility, s = e.display, u = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const l = t.offsetWidth, o = t.offsetHeight;
  return e.visibility = i, e.display = s, e.position = u, { width: l, height: o };
}
let Zt = null;
const Ir = "ln-ashlar:storage-salt:v1", qn = 32768;
function In(t) {
  let e = "";
  const i = t.byteLength;
  for (let s = 0; s < i; s += qn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(s, Math.min(s + qn, i))
    );
  return btoa(e);
}
function Rn(t) {
  const e = atob(t), i = e.length, s = new Uint8Array(i);
  for (let u = 0; u < i; u++)
    s[u] = e.charCodeAt(u);
  return s;
}
function Ri(t, e) {
  let i = Zt, s = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? i = t : t && typeof t == "object" && (s = t, typeof CryptoKey < "u" && s.key instanceof CryptoKey && (i = s.key)), { key: i, options: s };
}
async function Rr(t, e = {}) {
  if (!t)
    throw new Error("[ln-crypto] Key derivation failed: Secret string is required");
  const i = e.method || "pbkdf2", s = new TextEncoder();
  if (i === "sha256") {
    const a = await crypto.subtle.digest("SHA-256", s.encode(t));
    return crypto.subtle.importKey(
      "raw",
      a,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const u = e.salt || Ir, l = typeof u == "string" ? s.encode(u) : u, o = e.iterations || 1e5, d = await crypto.subtle.importKey(
    "raw",
    s.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: l,
      iterations: o,
      hash: "SHA-256"
    },
    d,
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
    const i = e.method || "sha256";
    Zt = await Rr(t, { ...e, method: i });
  } catch (i) {
    throw console.error("[ln-core/crypto] Key derivation failed:", i), Zt = null, i;
  }
}
function de() {
  return Zt;
}
async function Dr(t, e, i) {
  const { key: s } = Ri(e);
  if (t == null)
    return t;
  if (!s)
    throw new Error("[ln-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const u = new TextEncoder(), l = crypto.getRandomValues(new Uint8Array(12)), o = typeof t == "string" ? t : JSON.stringify(t), d = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: l },
      s,
      u.encode(o)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: In(l),
      data: In(new Uint8Array(d))
    };
  } catch (u) {
    throw console.error("[ln-core/crypto] Encryption failed:", u), new Error("[ln-crypto] Encryption failed: " + (u && u.message ? u.message : String(u)));
  }
}
async function Or(t, e, i) {
  const { key: s, options: u } = Ri(e), l = u.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!s) {
    if (l)
      return { ...t, decryptionError: !0 };
    throw new Error("[ln-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (l)
      return { ...t, decryptionError: !0 };
    throw new Error("[ln-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const o = new TextDecoder(), d = Rn(t.iv), a = Rn(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: d },
      s,
      a
    ), f = o.decode(r);
    try {
      return JSON.parse(f);
    } catch {
      return f;
    }
  } catch (o) {
    if (l)
      return { ...t, decryptionError: !0 };
    throw console.error("[ln-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", o), new Error("[ln-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (o && o.message ? o.message : String(o)));
  }
}
function mt() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = mt);
function Di(t, e = 100, i = 0) {
  const s = parseFloat(String(t)) || 0, u = parseFloat(String(e)) || 100, l = parseFloat(String(i)) || 0, o = Math.max(l, Math.min(s, u)), d = u - l;
  let a = 0;
  return d > 0 && (a = (o - l) / d * 100), a = Math.max(0, Math.min(100, a)), {
    value: s,
    min: l,
    max: u,
    clampedValue: o,
    percentage: a
  };
}
function ne() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function rt(t) {
  if (t == null || t === "") return null;
  if (t instanceof Date)
    return isNaN(t.getTime()) ? null : t;
  const e = Number(t);
  if (!isNaN(e) && e > 0) {
    const i = e < 1e11 ? e * 1e3 : e, s = new Date(i);
    return isNaN(s.getTime()) ? null : s;
  }
  if (typeof t == "string") {
    const i = t.trim();
    if (!i) return null;
    const s = /^(\d{4})-(\d{2})-(\d{2})$/.exec(i);
    if (s) {
      const l = +s[1], o = +s[2], d = +s[3], a = new Date(l, o - 1, d);
      return a.getFullYear() !== l || a.getMonth() !== o - 1 || a.getDate() !== d ? null : a;
    }
    const u = new Date(i);
    return isNaN(u.getTime()) ? null : u;
  }
  return null;
}
function Ft(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), i = String(t.getMonth() + 1).padStart(2, "0"), s = String(t.getDate()).padStart(2, "0");
  return e + "-" + i + "-" + s;
}
const vt = {};
function ie(t) {
  const e = t || "default";
  if (!vt[e]) {
    const i = new Intl.NumberFormat(t, { useGrouping: !0 }), s = i.formatToParts(1234.5);
    let u = "", l = ".";
    for (let o = 0; o < s.length; o++)
      s[o].type === "group" && (u = s[o].value), s[o].type === "decimal" && (l = s[o].value);
    vt[e] = { groupSep: u, decimalSep: l, fmt: i };
  }
  return vt[e];
}
function bn(t, e, i) {
  if (t == null || typeof t != "string") return "";
  let s = t.trim();
  return s === "" ? "" : (s = s.replace(/[$€£¥]/g, ""), e && (s = s.split(e).join("")), s = s.replace(/\s/g, ""), i && i !== "." && (s = s.replace(i, ".")), s = s.replace(/[^\d.-]/g, ""), s);
}
function Mr(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const i = t.trim();
  if (i === "" || i === "-") return NaN;
  const s = ie(e), u = bn(i, s.groupSep, s.decimalSep);
  if (u === "" || u === "-") return NaN;
  const l = parseFloat(u);
  return isNaN(l) ? NaN : l;
}
function nt(t, e, i = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const s = e || "default", u = i.maxDecimals != null ? parseInt(i.maxDecimals, 10) : null, l = i.userDecimals != null ? i.userDecimals : null;
  if (u !== null) {
    const o = s + "|max:" + u;
    return vt[o] || (vt[o] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: u
    })), vt[o].format(t);
  }
  if (l !== null && l > 0) {
    const o = s + "|exact:" + l;
    return vt[o] || (vt[o] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: l,
      maximumFractionDigits: l
    })), vt[o].format(t);
  }
  return ie(e).fmt.format(t);
}
function Xt(t) {
  return String(t || "").trim().toLowerCase();
}
function Qe(t) {
  const e = Xt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Nr(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((i) => i.trim()).filter(Boolean);
  return e.length ? e : null;
}
function Oi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const i = String(t).toLowerCase();
  for (let s = 0; s < e.length; s++)
    if (i.indexOf(e[s]) === -1) return !1;
  return !0;
}
function Fr(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function yn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const i = String(t).trim().toLowerCase();
  for (let s = 0; s < e.length; s++)
    if (String(e[s]).trim().toLowerCase() === i)
      return !0;
  return !1;
}
function Pr(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Br(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Ur(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Hr(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (window.lnHttp) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  function s(o, d) {
    d = d || {};
    const a = Pr(o), r = Br(o, d), f = Ur(a, r);
    Hr(r) && e.has(f) && (e.get(f).abort(), e.delete(f));
    const _ = new AbortController(), g = d.signal;
    let h = null;
    g && (g.aborted ? _.abort(g.reason) : (h = function() {
      _.abort(g.reason);
    }, g.addEventListener("abort", h, { once: !0 })));
    const c = Object.assign({}, d, { signal: _.signal });
    return e.set(f, _), t(o, c).finally(function() {
      g && h && g.removeEventListener("abort", h), e.get(f) === _ && e.delete(f);
    });
  }
  s.toString = function() {
    return "function fetch() { [ln-http wrapped] }";
  }, window.fetch = s;
  function u(o) {
    if (!o.detail || !o.detail.url) return;
    const d = o.target, a = (o.detail.method || (o.detail.body ? "POST" : "GET")).toUpperCase(), r = o.detail.key;
    r && i.has(r) && (i.get(r).abort(), i.delete(r));
    const f = new AbortController(), _ = o.detail.signal;
    let g = null;
    _ && (_.aborted ? f.abort(_.reason) : (g = function() {
      f.abort(_.reason);
    }, _.addEventListener("abort", g, { once: !0 }))), r && i.set(r, f);
    const h = { method: a, signal: f.signal };
    o.detail.body !== void 0 && (h.body = o.detail.body), window.fetch(o.detail.url, h).then(function(c) {
      _ && g && _.removeEventListener("abort", g), r && i.get(r) === f && i.delete(r), q(d, "ln-http:response", {
        ok: c.ok,
        status: c.status,
        response: c
      });
    }).catch(function(c) {
      _ && g && _.removeEventListener("abort", g), r && i.get(r) === f && i.delete(r), !(c && c.name === "AbortError") && q(d, "ln-http:error", {
        ok: !1,
        status: 0,
        error: c
      });
    });
  }
  function l(o) {
    const d = o.detail || {};
    d.all ? window.lnHttp.cancelAll() : d.key ? window.lnHttp.cancelByKey(d.key) : d.url && window.lnHttp.cancel(d.url);
  }
  document.addEventListener("ln-http:request", u), document.addEventListener("ln-http:cancel", l), window.lnHttp = {
    cancel: function(o) {
      let d = !1;
      return e.forEach(function(a, r) {
        r.endsWith(" " + o) && (a.abort(), e.delete(r), d = !0);
      }), d;
    },
    cancelByKey: function(o) {
      return i.has(o) ? (i.get(o).abort(), i.delete(o), !0) : !1;
    },
    cancelAll: function() {
      e.forEach(function(o) {
        o.abort();
      }), e.clear(), i.forEach(function(o) {
        o.abort();
      }), i.clear();
    },
    get inflight() {
      const o = [];
      return e.forEach(function(d, a) {
        const r = a.indexOf(" ");
        o.push({ method: a.slice(0, r), url: a.slice(r + 1) });
      }), i.forEach(function(d, a) {
        o.push({ key: a });
      }), o;
    },
    destroy: function() {
      window.lnHttp.cancelAll(), document.removeEventListener("ln-http:request", u), document.removeEventListener("ln-http:cancel", l), window.fetch = t, delete window.lnHttp;
    }
  };
})();
(function() {
  const t = "template[data-ln-include]", e = "lnInclude";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-include": { prop: "url", read: V, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, s = Q(i), u = /* @__PURE__ */ new Map();
  function l(o) {
    if (this.dom = o, $(this, o, s), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Lr(), this._held = !0;
    const d = this, a = this.url;
    let r = u.get(a);
    return r || (r = fetch(a).then(function(f) {
      if (!f.ok)
        throw new Error("HTTP error! status: " + f.status);
      return f.text();
    }).catch(function(f) {
      throw u.delete(a), f;
    }), u.set(a, r)), r.then(function(f) {
      if (d._destroyed) return;
      const _ = document.createElement("template");
      _.innerHTML = f, d.dom.content.appendChild(_.content), q(d.dom, "ln-include:loaded", { target: d.dom, url: d.url }), d._held && (d._held = !1, qe());
    }).catch(function(f) {
      d._destroyed || (console.error("[ln-include] Failed to fetch template from " + d.url + ":", f), q(d.dom, "ln-include:error", { target: d.dom, url: d.url, error: f }), d._held && (d._held = !1, qe()));
    }), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, qe()), delete this.dom[e]);
  }, U(t, e, l, "ln-include", {
    attributes: i
  });
})();
(function() {
  const t = "data-ln-form", e = "lnForm";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-form": { type: "marker", description: "Identifies the form element as an enhanced ln-form" },
    "data-ln-form-action-edit": { prop: "_actionEdit", type: "string", read: V, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ln-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, s = Q(i);
  function u(l) {
    this.dom = l, $(this, l, s), this._baseAction = l.getAttribute("action") || "";
    const o = this;
    function d() {
      const r = o.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let f = 0; f < r.length; f++)
        r[f].hasAttribute("data-ln-initial-value") || r[f].setAttribute("data-ln-initial-value", r[f].getAttribute("value") || "");
    }
    function a() {
      const r = o.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let f = 0; f < r.length; f++)
        r[f].value = r[f].getAttribute("data-ln-initial-value") || "";
    }
    return d(), this._onLnFill = function(r) {
      r.target === o.dom && (r.detail ? (d(), o.fill(r.detail), o._applyActionMode(r.detail)) : (o.dom.reset(), a()));
    }, this._onReset = function() {
      o._applyActionMode(null), a();
    }, l.addEventListener("ln-fill", this._onLnFill), l.addEventListener("reset", this._onReset), this;
  }
  u.prototype.fill = function(l) {
    const o = sn(this.dom, l);
    for (let d = 0; d < o.length; d++) {
      const a = o[d], r = a.tagName === "SELECT" || a.type === "checkbox" || a.type === "radio";
      a.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, u.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const l = this.dom.elements;
    for (let o = 0; o < l.length; o++) {
      const d = l[o], a = d.tagName === "SELECT" || d.type === "checkbox" || d.type === "radio";
      d.dispatchEvent(new Event(a ? "change" : "input", { bubbles: !0 }));
    }
  }, u.prototype._ensureMethodInput = function() {
    let l = this.dom.querySelector('input[name="_method"]');
    return l || (l = document.createElement("input"), l.type = "hidden", l.name = "_method", l.value = "", this.dom.appendChild(l)), l;
  }, u.prototype._applyActionMode = function(l) {
    if (!this.dom.hasAttribute("data-ln-form-action-edit")) return;
    const o = l && l.id != null && l.id !== "" ? l.id : null, d = this._ensureMethodInput();
    if (o !== null) {
      const a = this._actionEdit;
      a ? this.dom.setAttribute("action", a.replace(":id", encodeURIComponent(o))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(o)), d.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), d.value = "";
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, U(t, e, u, "ln-form", {
    attributes: i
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
function zr(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Kr(t, e) {
  const i = [];
  if (t) {
    const s = Object.keys(On);
    for (let u = 0; u < s.length; u++) {
      const l = s[u], o = On[l];
      t[o] && i.push(l);
    }
  }
  if (e) {
    const s = Array.from(e);
    for (let u = 0; u < s.length; u++)
      s[u] && i.indexOf(s[u]) === -1 && i.push(s[u]);
  }
  return i;
}
(function() {
  const t = "data-ln-validate", e = "lnValidate", i = "data-ln-validate-errors", s = "data-ln-validate-error", u = "ln-validate-valid", l = "ln-validate-invalid";
  if (window[e] !== void 0) return;
  const o = {
    "data-ln-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ln-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ln-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function d(a) {
    this.dom = a, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, f = a.tagName, _ = a.type, g = f === "SELECT" || _ === "checkbox" || _ === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(c) {
      const b = c.detail && c.detail.error;
      if (!b) return;
      r._customErrors.add(b), r._touched = !0;
      const n = r._getErrorItems();
      if (n)
        for (let m = 0; m < n.length; m++)
          n[m].key === b && n[m].el.classList.remove("hidden");
      a.classList.remove(u), a.classList.add(l), a.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(c) {
      const b = c.detail && c.detail.error, n = r._getErrorItems();
      if (b) {
        if (r._customErrors.delete(b), n)
          for (let m = 0; m < n.length; m++)
            n[m].key === b && n[m].el.classList.add("hidden");
      } else {
        if (n)
          for (let m = 0; m < n.length; m++)
            r._customErrors.has(n[m].key) && n[m].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, g || a.addEventListener("input", this._onInput), a.addEventListener("change", this._onChange), a.addEventListener("ln-validate:set-custom", this._onSetCustom), a.addEventListener("ln-validate:clear-custom", this._onClearCustom);
    const h = a.form;
    return h && (h.hasAttribute("novalidate") || h.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(c) {
      r._touched = !0, !r.validate() && c.detail && c.detail.invalidFields && c.detail.invalidFields.push(r.dom);
    }, h.addEventListener("reset", this._onFormReset), h.addEventListener("ln-validate:request-validate", this._onValidateRequest), h._lnValidateGateBound || (h._lnValidateGateBound = !0, h.addEventListener("submit", function(c) {
      const b = { invalidFields: [] };
      q(h, "ln-validate:request-validate", b), b.invalidFields.length > 0 && (c.preventDefault(), b.invalidFields.sort((n, m) => n.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), b.invalidFields[0].focus());
    }))), zr(a) && (this._touched = !0, this.validate()), this;
  }
  d.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const a = this.dom.closest(":has(> [" + i + "])");
    if (a) {
      const r = a.querySelector("[" + i + "]");
      if (r) {
        const f = r.querySelectorAll("[" + s + "]");
        this._errorItems = [];
        for (let _ = 0; _ < f.length; _++)
          this._errorItems.push({
            el: f[_],
            key: f[_].getAttribute(s)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, d.prototype.validate = function() {
    const a = this.dom, r = a.validity, f = Mn(r, this._customErrors.size), _ = Kr(r, this._customErrors), g = this._getErrorItems();
    if (g)
      for (let b = 0; b < g.length; b++) {
        const n = !_.includes(g[b].key);
        g[b].el.classList.contains("hidden") !== n && g[b].el.classList.toggle("hidden", n);
      }
    a.classList.contains(u) !== f && a.classList.toggle(u, f), a.classList.contains(l) === f && a.classList.toggle(l, !f);
    const h = f ? "false" : "true";
    return a.getAttribute("aria-invalid") !== h && a.setAttribute("aria-invalid", h), q(a, f ? "ln-validate:valid" : "ln-validate:invalid", { target: a, field: a.name, errors: _ }), f;
  }, d.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(u) && this.dom.classList.remove(u), this.dom.classList.contains(l) && this.dom.classList.remove(l), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const a = this._getErrorItems();
    if (a)
      for (let r = 0; r < a.length; r++)
        a[r].el.classList.contains("hidden") || a[r].el.classList.add("hidden");
  }, Object.defineProperty(d.prototype, "isValid", {
    get: function() {
      return Mn(this.dom.validity, this._customErrors.size);
    }
  }), d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ln-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ln-validate:clear-custom", this._onClearCustom);
    const a = this.dom.form;
    a && (this._onFormReset && a.removeEventListener("reset", this._onFormReset), this._onValidateRequest && a.removeEventListener("ln-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(u, l), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, U(t, e, d, "ln-validate", {
    attributes: o
  });
})();
(function() {
  const t = "data-ln-ajax", e = "lnAjax", i = "data-ln-data-coordinator-scope", s = 'button, input, select, textarea, label, summary, [role="button"], [data-ln-sortable-handle]';
  if (window[e] !== void 0) return;
  let u = null;
  const l = {
    "data-ln-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Excludes form from ln-ajax interception to let data coordinator handle submission" }
  };
  function o(c) {
    return this.dom = c, d(c), this;
  }
  o.prototype.destroy = function() {
    f(this.dom);
  };
  function d(c) {
    const b = g(c);
    a(b.links), r(b.forms);
  }
  function a(c) {
    for (const b of c) {
      if (b[e + "Trigger"] || b.hostname && b.hostname !== window.location.hostname) continue;
      const n = b.getAttribute("href");
      if (n && n.includes("#")) continue;
      const m = function(y) {
        if (!ni(y, b)) return;
        const A = y.target.closest(s);
        if (A && A !== b && b.contains(A)) return;
        y.preventDefault();
        const C = b.getAttribute("href");
        C && _("GET", C, null, b);
      };
      b.addEventListener("click", m), b[e + "Trigger"] = m;
    }
  }
  function r(c) {
    for (const b of c) {
      if (b[e + "Trigger"]) continue;
      if (b.hasAttribute(i)) {
        b[e + "ScopeWarned"] || (b[e + "ScopeWarned"] = !0, console.warn("[ln-ajax] Form has data-ln-data-coordinator-scope — the ln-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const n = function(m) {
        if (m.defaultPrevented) return;
        m.preventDefault();
        const y = b.method.toUpperCase(), A = b.action, C = new FormData(b);
        for (const S of b.querySelectorAll('button, input[type="submit"]'))
          S.disabled = !0;
        _(y, A, C, b, function() {
          for (const S of b.querySelectorAll('button, input[type="submit"]'))
            S.disabled = !1;
        });
      };
      b.addEventListener("submit", n), b[e + "Trigger"] = n;
    }
  }
  function f(c) {
    if (!c[e]) return;
    const b = g(c);
    for (const n of b.links)
      n[e + "Trigger"] && (n.removeEventListener("click", n[e + "Trigger"]), delete n[e + "Trigger"]);
    for (const n of b.forms)
      n[e + "Trigger"] && (n.removeEventListener("submit", n[e + "Trigger"]), delete n[e + "Trigger"]);
    delete c[e];
  }
  function _(c, b, n, m, y) {
    if (W(m, "ln-ajax:before-start", { method: c, url: b }).defaultPrevented) return;
    c === "GET" && u && u(), q(m, "ln-ajax:start", { method: c, url: b }), m.classList.add("ln-ajax--loading");
    const C = document.createElement("span");
    C.className = "ln-ajax-spinner", m.appendChild(C);
    function S() {
      m.classList.remove("ln-ajax--loading");
      const L = m.querySelector(".ln-ajax-spinner");
      L && L.remove(), y && y();
    }
    let v = b;
    const T = document.querySelector('meta[name="csrf-token"]'), p = T ? T.getAttribute("content") : null;
    n instanceof FormData && p && n.append("_token", p);
    const w = {
      method: c,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (p && (w.headers["X-CSRF-TOKEN"] = p), c === "GET" && n) {
      const L = new URLSearchParams(n);
      v = b + (b.includes("?") ? "&" : "?") + L.toString();
    } else c !== "GET" && n && (w.body = n);
    let E = null;
    if (c === "GET") {
      const L = new AbortController();
      w.signal = L.signal, E = function() {
        u = null, L.abort(), S(), q(m, "ln-ajax:aborted", { method: c, url: v });
      }, u = E;
    }
    fetch(v, w).then(function(L) {
      const k = L.ok, x = L.status;
      return L.text().then(function(R) {
        let D = null, N = null;
        if (R && R.trim())
          try {
            D = JSON.parse(R);
          } catch (F) {
            N = F;
          }
        return { ok: k, status: x, data: D, parseError: N };
      });
    }).then(function(L) {
      E && u === E && (u = null);
      const k = L.status, x = L.data, R = L.parseError;
      if (L.ok && !R) {
        if (x && x.title && (document.title = x.title), x && x.content)
          for (const D in x.content) {
            const N = document.getElementById(D);
            N && (N.innerHTML = x.content[D]);
          }
        if (m.tagName === "A") {
          const D = m.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else m.tagName === "FORM" && m.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", v);
        q(m, "ln-ajax:success", { method: c, url: v, data: x });
      } else
        q(m, "ln-ajax:error", {
          method: c,
          url: v,
          status: k,
          data: x,
          error: R || null
        });
      S(), q(m, "ln-ajax:complete", { method: c, url: v });
    }).catch(function(L) {
      L && L.name === "AbortError" || (E && u === E && (u = null), q(m, "ln-ajax:error", { method: c, url: v, status: 0, data: null, error: L }), S(), q(m, "ln-ajax:complete", { method: c, url: v }));
    });
  }
  function g(c) {
    const b = { links: [], forms: [] };
    return c.tagName === "A" && c.getAttribute(t) !== "false" ? b.links.push(c) : c.tagName === "FORM" && c.getAttribute(t) !== "false" ? b.forms.push(c) : (b.links = Array.from(c.querySelectorAll('a:not([data-ln-ajax="false"])')), b.forms = Array.from(c.querySelectorAll('form:not([data-ln-ajax="false"])'))), b;
  }
  const h = U(t, e, o, "ln-ajax", {
    attributes: l,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(c, b) {
      if (c.getAttribute(t) !== "false")
        for (const n of b.addedNodes)
          n.nodeType === 1 && d(n);
    }
  });
  h.destroy = f;
})();
function jr(t, { isHydration: e = !1, hasPrimaryRegion: i = !1, primaryMatch: s = null } = {}) {
  const u = i ? !s : !t.some((r) => r.match), l = [], o = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const f = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !f && r.targetEl && l.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || o.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  o.sort((r, f) => r.regionKey === "__primary__" ? -1 : f.regionKey === "__primary__" ? 1 : 0);
  const a = o.find((r) => r.regionKey === "__primary__") || o[0] || null;
  return { notFound: u, clears: l, swaps: o, owner: a };
}
function te(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Wr(t, e) {
  const i = te(e);
  if (!i) return t && t.replace(/\/+$/, "") || "/";
  const s = (t || "/").replace(/\/+$/, "") || "/";
  return s === i ? "/" : s.startsWith(i + "/") ? s.slice(i.length).replace(/\/+$/, "") || "/" : s;
}
function Mi(t, e) {
  const i = te(e);
  if (!i) return t || "/";
  const s = t || "/", u = s.indexOf("#"), l = u !== -1 ? s.slice(0, u) : s, o = u !== -1 ? s.slice(u) : "", d = l.indexOf("?"), a = d !== -1 ? l.slice(0, d) : l, r = d !== -1 ? l.slice(d) : "";
  let f;
  if (a === i)
    f = i + "/";
  else if (a.startsWith(i + "/"))
    f = a;
  else {
    const _ = a.startsWith("/") ? a : "/" + a;
    f = _ === "/" ? i + "/" : i + _;
  }
  return f + r + o;
}
function Xe() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ln-outlet]") || document.querySelector("[data-ln-router-base]");
  if (t && t.hasAttribute("data-ln-router-base"))
    return te(t.getAttribute("data-ln-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const i = new URL(e.getAttribute("href"), window.location.origin);
      return te(i.pathname);
    } catch {
      return te(e.getAttribute("href"));
    }
  return "";
}
const Ni = {
  navigate: function(t) {
    re(t, { historyAction: "push" });
  },
  replace: function(t) {
    re(t, { historyAction: "replace" });
  },
  base: function() {
    return Xe();
  },
  toUrl: function(t) {
    return Mi(t, Xe());
  },
  current: function() {
    return Ae === null ? null : {
      path: Ae,
      fullPath: Bi,
      base: Ui,
      params: Hi,
      query: zi,
      route: Ki,
      regions: Pi
    };
  }
}, vn = "data-ln-route", Fi = "lnRoute";
typeof window < "u" && (window.lnRouter = Ni);
function Ie(t) {
  $i(t), Gi(t), _t.size > 0 && Vi();
}
const Vr = {
  "data-ln-route": { effect: Ie, type: "string", description: "URL path pattern matched by this route template" },
  "data-ln-route-target": { effect: Ie, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ln-route-title": { effect: Ie, type: "string", description: "Document title template set when route is activated" },
  "data-ln-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ln-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ln-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, _t = /* @__PURE__ */ new Map(), Re = /* @__PURE__ */ new WeakMap();
let Pi = /* @__PURE__ */ new Map(), Nn = !1, Ae = null, Bi = null, Ui = "", Hi = {}, zi = {}, Ki = null, Je = !1;
function Fn(t, e, i) {
  Je ? queueMicrotask(function() {
    q(t, e, i);
  }) : q(t, e, i);
}
function wn(t) {
  try {
    const d = new URL(t, window.location.origin);
    t = d.pathname + d.search + d.hash;
  } catch {
  }
  let [e] = t.split("#"), [i, s] = e.split("?");
  const u = {};
  if (s) {
    const d = new URLSearchParams(s);
    for (const [a, r] of d.entries())
      u[a] = r;
  }
  const l = Xe();
  return { path: Wr(i, l), query: u, base: l };
}
function ji(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const i = t.segments, s = e.segments, u = Math.max(i.length, s.length);
  for (let l = 0; l < u; l++) {
    const o = i[l], d = s[l];
    if (o === void 0) return 1;
    if (d === void 0) return -1;
    if (o === "*") return 1;
    if (d === "*") return -1;
    const a = o.startsWith(":"), r = d.startsWith(":");
    if (a && !r) return 1;
    if (!a && r) return -1;
  }
  return 0;
}
function Wi(t, e) {
  const i = t.split("/").filter(Boolean);
  for (const s of e) {
    if (s.pattern === "*")
      return {
        route: s,
        params: { wildcard: t }
      };
    const u = s.segments, l = {};
    let o = !0;
    if (!(i.length > u.length && u[u.length - 1] !== "*")) {
      for (let d = 0; d < u.length; d++) {
        const a = u[d], r = i[d];
        if (a === "*") {
          l.wildcard = i.slice(d).join("/");
          break;
        }
        if (r === void 0) {
          o = !1;
          break;
        }
        if (a.startsWith(":"))
          l[a.slice(1)] = decodeURIComponent(r);
        else if (a !== r) {
          o = !1;
          break;
        }
      }
      if (o && (u.indexOf("*") !== -1 || i.length <= u.length))
        return { route: s, params: l };
    }
  }
  return null;
}
function Ye(t, e = {}) {
  const i = e.warn !== !1;
  if (t !== "__primary__") {
    const u = document.getElementById(t);
    return !u && i && console.warn(`[ln-router] Explicit target element #${t} not found in DOM`), u;
  }
  const s = document.querySelector("[data-ln-outlet]") || document.querySelector("main");
  return !s && i && console.warn("[ln-router] Default outlet (element with [data-ln-outlet] or <main>) not found in DOM"), s;
}
function Pn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), i = [t].concat(e);
  for (const u of i)
    for (const l of Object.keys(u))
      if (l.startsWith("ln") && u[l] && typeof u[l].destroy == "function")
        try {
          u[l].destroy();
        } catch (o) {
          console.error(`[ln-router] Error destroying component ${l} on element:`, u, o);
        }
  const s = document.querySelectorAll('[data-ln-popover="open"]');
  for (const u of s) {
    const l = u.lnPopover;
    if (l && l.trigger && t.contains(l.trigger))
      try {
        l.destroy();
      } catch (o) {
        console.error("[ln-router] Error destroying open popover:", o);
      }
  }
}
function re(t, e = {}) {
  const { path: i, query: s, base: u } = wn(t), l = Mi(t, u), o = /* @__PURE__ */ new Map();
  for (const [c, b] of _t)
    o.set(c, Wi(i, b.sorted));
  const d = o.get("__primary__") || null, a = Ye("__primary__", { warn: !!d }), r = _t.has("__primary__"), f = [];
  for (const [c, b] of o) {
    const n = c === "__primary__" ? a : Ye(c, { warn: !1 }), m = !n && !!(d && d.route && d.route.templateNode && d.route.templateNode.content && d.route.templateNode.content.querySelector("#" + CSS.escape(c)));
    !n && !m && b && console.warn(`[ln-router] Explicit target element #${c} not found in DOM`), f.push({
      regionKey: c,
      match: b,
      targetEl: n,
      isPending: m,
      hasKeep: !!n && n.hasAttribute("data-ln-route-keep"),
      hasHydrate: !!n && n.hasAttribute("data-ln-router-hydrate"),
      hasChildren: !!n && n.children.length > 0,
      mountedTemplate: n && Re.get(n) || null
    });
  }
  const _ = jr(f, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: r,
    primaryMatch: d
  });
  if (_.notFound) {
    Fn(document.body, "ln-router:not-found", { path: i });
    return;
  }
  if (W(a || document.body, "ln-router:before-navigate", {
    from: Ae,
    to: l,
    path: i,
    params: d ? d.params : {},
    query: s
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", l) : e.historyAction === "replace" && window.history.replaceState(null, "", l);
  const h = function() {
    for (const c of _.clears)
      Pn(c.targetEl), c.targetEl.replaceChildren(), Re.delete(c.targetEl);
    for (const c of _.swaps) {
      if ((c.isPending || !c.targetEl || !document.contains(c.targetEl)) && (c.targetEl = c.regionKey === "__primary__" ? a : document.getElementById(c.regionKey)), !c.targetEl) {
        console.warn(`[ln-router] Target element #${c.regionKey} could not be resolved`);
        continue;
      }
      if (c.skipMount || (Pn(c.targetEl), c.targetEl.replaceChildren(c.match.route.templateNode.content.cloneNode(!0))), Re.set(c.targetEl, c.match.route.templateNode), _.owner && c.regionKey === _.owner.regionKey) {
        if (c.match.route.title) {
          let b = c.match.route.title;
          if (c.match.params)
            for (const [n, m] of Object.entries(c.match.params))
              b = b.replace(new RegExp("\\{\\{\\s*" + n + "\\s*\\}\\}", "g"), m);
          document.title = b;
        }
        if (!e.isHydration) {
          c.targetEl.hasAttribute("tabindex") || c.targetEl.setAttribute("tabindex", "-1");
          const b = c.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          b ? (b.setAttribute("tabindex", "-1"), b.focus()) : c.targetEl.focus(), c.regionKey === "__primary__" && c.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Fn(c.targetEl, "ln-router:navigated", {
        path: i,
        fullPath: l,
        base: u,
        params: c.match.params,
        query: s,
        route: c.match.route,
        target: c.targetEl,
        region: c.regionKey
      });
    }
    Ae = i, Bi = l, Ui = u, zi = s, Ki = d ? d.route : null, Hi = d ? d.params : {}, Pi = new Map(
      Array.from(o.entries()).map(([c, b]) => [c, b ? { route: b.route, params: b.params } : null])
    );
  };
  document.startViewTransition && !e.isHydration ? document.startViewTransition(h) : h();
}
function Gr(t) {
  const e = t.target.closest("a");
  if (!e || !ni(t, e)) return;
  const i = e.getAttribute("href"), { path: s } = wn(i);
  for (const u of _t.values())
    if (Wi(s, u.sorted)) {
      t.preventDefault(), re(i, { historyAction: "push" });
      return;
    }
}
function $r(t, e) {
  const i = Object.keys(t), s = Object.keys(e);
  if (i.length !== s.length) return !1;
  for (let u = 0; u < i.length; u++) {
    const l = i[u];
    if (t[l] !== e[l]) return !1;
  }
  return !0;
}
function Qr() {
  const t = window.location.pathname + window.location.search, e = Ni.current();
  if (e && e.path != null) {
    const i = wn(t);
    if (e.path === i.path && $r(e.query, i.query))
      return;
  }
  re(t, { historyAction: "skip" });
}
function Vi() {
  Nn || (Nn = !0, bt(function() {
    document.addEventListener("click", Gr), window.addEventListener("popstate", Qr), Je = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    re(t, { historyAction: "replace", isHydration: !0 }), Je = !1;
  }, "ln-router"));
}
function Gi(t) {
  const e = t.getAttribute(vn);
  if (!e) return;
  const i = t.getAttribute("data-ln-route-target") || null;
  if (i === "__primary__") {
    console.warn(`[ln-router] "__primary__" is a reserved region key and cannot be used as data-ln-route-target. Route "${e}" rejected.`);
    return;
  }
  const s = i || "__primary__";
  _t.has(s) || _t.set(s, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const u = _t.get(s);
  if (u.routes.has(e)) {
    console.warn(`[ln-router] Duplicate route pattern registered: "${e}" in region "${s}"`);
    return;
  }
  const l = t.getAttribute("data-ln-route-title"), o = e.split("/").filter(Boolean), d = {
    pattern: e,
    segments: o,
    target: i,
    title: l,
    templateNode: t
  }, a = Ye(s);
  a && a.contains(t) && console.warn(`[ln-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), u.routes.set(e, d), u.sorted = Array.from(u.routes.values()).sort(ji);
}
function $i(t) {
  const e = t.getAttribute(vn);
  if (!e) return;
  const s = t.getAttribute("data-ln-route-target") || null || "__primary__", u = _t.get(s);
  u && (u.routes.delete(e), u.sorted = Array.from(u.routes.values()).sort(ji), u.routes.size === 0 && _t.delete(s));
}
function Qi(t) {
  return this.dom = t, Gi(t), this;
}
Qi.prototype.destroy = function() {
  $i(this.dom), delete this.dom[Fi];
};
U(vn, Fi, Qi, "ln-router", {
  attributes: Vr,
  onInit: function() {
    _t.size > 0 && Vi();
  }
});
(function() {
  const t = "data-ln-modal", e = "lnModal", i = "data-ln-modal-for", s = "data-ln-modal-close";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: f,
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
  }, l = /* @__PURE__ */ new Set();
  let o = null;
  function d() {
    o || (o = function(_) {
      if (Dt(_)) return;
      const g = _.target.closest("[" + i + "]");
      if (!g || rn(g)) return;
      const h = g.getAttribute(i);
      if (!h) return;
      const c = document.getElementById(h);
      !c || !c[e] || (_.preventDefault(), g.hasAttribute("data-ln-modal-mode") ? c.setAttribute("data-ln-modal-mode", g.getAttribute("data-ln-modal-mode")) : c.hasAttribute("data-ln-modal-mode") && c.setAttribute("data-ln-modal-mode", "new"), c.setAttribute(t, "open"));
    }, document.addEventListener("click", o));
  }
  function a() {
    l.size > 0 || !o || (document.removeEventListener("click", o), o = null);
  }
  function r(_) {
    this.dom = _, this.isOpen = _.getAttribute(t) === "open";
    const g = this;
    return this._onRequestOpen = function() {
      g.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      g.dom.setAttribute(t, "close");
    }, this._onCancel = function(h) {
      h.preventDefault(), g.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !g.isOpen || g.dom.getAttribute(t) !== "open" || g.dom.open || (g._isNativeClosing = !0, g.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(h) {
      const c = h.target.closest("[" + s + "]");
      c && g.dom.contains(c) && (h.preventDefault(), g.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ln-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), l.add(this), d(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ln-modal-open"), q(this.dom, "ln-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  r.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, r.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, r.prototype.toggle = function() {
    const _ = this.dom.getAttribute(t);
    this.dom.setAttribute(t, _ === "open" ? "close" : "open");
  }, r.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), l.delete(this), a(), this.isOpen) {
        const _ = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(h) {
            return h !== _;
          }
        ) || document.body.classList.remove("ln-modal-open");
      }
      delete this.dom[e];
    }
  };
  function f(_) {
    const g = _[e];
    if (!g) return;
    const h = !!g._isNativeClosing;
    g._isNativeClosing = !1;
    const b = _.getAttribute(t) === "open";
    if (b === g.isOpen) {
      b && _.isConnected && !_.open && typeof _.showModal == "function" && _.showModal();
      return;
    }
    if (b) {
      if (W(_, "ln-modal:before-open", { modalId: _.id, target: _ }).defaultPrevented) {
        _.setAttribute(t, "close");
        return;
      }
      g.isOpen = !0, document.body.classList.add("ln-modal-open"), typeof _.showModal == "function" && _.showModal();
      const m = _.querySelector("[autofocus]");
      if (m && Yt(m))
        m.focus();
      else {
        const y = _.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), A = Array.prototype.find.call(y, Yt);
        if (A) A.focus();
        else {
          const C = _.querySelectorAll("a[href], button:not([disabled])"), S = Array.prototype.find.call(C, Yt);
          S && S.focus();
        }
      }
      q(_, "ln-modal:open", { modalId: _.id, target: _ });
    } else {
      if (!h && W(_, "ln-modal:before-close", { modalId: _.id, target: _ }).defaultPrevented) {
        _.setAttribute(t, "open");
        return;
      }
      g.isOpen = !1, _.hasAttribute("data-ln-modal-mode") && _.setAttribute("data-ln-modal-mode", "new"), typeof _.close == "function" && _.open && _.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ln-modal-open"), q(_, "ln-modal:close", { modalId: _.id, target: _ });
    }
  }
  U(t, e, r, "ln-modal", {
    attributes: u
  });
})();
(function() {
  const t = "data-ln-ui-coordinator", e = "lnUiCoordinator";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-ui-coordinator": {
      type: "marker",
      description: "Mounts UI coordinator mediating global hash-routing, modals, and toasts"
    }
  };
  document.addEventListener("click", function(l) {
    if (l.ctrlKey || l.metaKey || l.button === 1) return;
    const o = l.target.closest('a[href^="#"]');
    if (!o) return;
    const d = o.getAttribute("href"), a = ee(d);
    for (const r in a) {
      const f = document.getElementById(r);
      if (f && f.lnModal) {
        if (!_n(l)) return;
        gt(r, a[r]), f.lnModal.isOpen || q(f, "ln-modal:request-open", {});
        return;
      }
    }
  });
  function s() {
    const l = location.hash;
    if (!l) return;
    const o = ee(l);
    for (const d in o) {
      const a = document.getElementById(d);
      a && a.lnModal && !a.lnModal.isOpen && q(a, "ln-modal:request-open", {});
    }
  }
  window.addEventListener("hashchange", s), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", s) : s(), document.addEventListener("ln-modal:close", function(l) {
    const o = l.target;
    o && o.id && lt(o.id) !== null && gt(o.id, null);
  }), document.addEventListener("ln-ajax:success", function(l) {
    const d = (l.detail || {}).data;
    if (d && d.message) {
      const r = d.message;
      q(window, "ln-toast:enqueue", {
        type: r.type || "success",
        title: r.title || "",
        message: typeof r == "string" ? r : r.body || ""
      });
    }
    const a = l.target.closest("[data-ln-modal]");
    a && a.lnModal && (a.id && lt(a.id) !== null && gt(a.id, null), q(a, "ln-modal:request-close", {}));
  }), document.addEventListener("ln-ajax:error", function(l) {
    const d = (l.detail || {}).data;
    if (d && d.message) {
      const a = d.message;
      q(window, "ln-toast:enqueue", {
        type: a.type || "error",
        title: a.title || "",
        message: typeof a == "string" ? a : a.body || ""
      });
    }
  }), document.addEventListener("ln-upload:error", function(l) {
    const o = l.detail || {};
    o.message && q(window, "ln-toast:enqueue", {
      type: "error",
      title: "",
      message: o.message
    });
  });
  function u(l) {
    return this.dom = l, this;
  }
  u.prototype.destroy = function() {
    delete this.dom[e];
  }, U(t, e, u, "ln-ui-coordinator", {
    attributes: i
  });
})();
function Xr(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let i = e, s = 0;
  for (let u = 0; u < t.length && i > 0; u++)
    s = u + 1, /[0-9]/.test(t[u]) && i--;
  return i > 0 && (s = t.length), s;
}
(function() {
  const t = "data-ln-number", e = "lnNumber";
  if (window[e] !== void 0) return;
  function i(f) {
    const _ = f[e];
    _ && (_.isTextElement ? _._initTextElement() : isNaN(_.value) || _._displayFormatted(_.value));
  }
  const s = {
    "data-ln-number": { type: "marker", effect: i, description: "Activates localized number formatting on input or text element" },
    "data-ln-value": { type: "float", effect: i, description: "Raw unformatted numeric value" },
    "data-ln-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: i, description: "Number of decimal fraction digits" },
    "data-ln-number-min": { type: "float", effect: i, description: "Minimum allowed numeric value" },
    "data-ln-number-max": { type: "float", effect: i, description: "Maximum allowed numeric value" }
  }, u = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), l = /* @__PURE__ */ new Set();
  let o = !1;
  function d() {
    jt(), !o && (o = !0, document.addEventListener("ln-core:locale-change", function() {
      l.forEach(function(f) {
        f.isTextElement ? f._formatTextContent() : isNaN(f.value) || f._displayFormatted(f.value);
      });
    }));
  }
  function a(f) {
    if (f[e]) return f[e];
    f[e] = this, this.dom = f;
    const _ = this;
    if (l.add(this), d(), f.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(c) {
        c.target === f && (_._animating = !0);
      }, this._onCountDone = function(c) {
        c.target === f && (_._animating = !1, _._formatTextContent());
      }, f.addEventListener("ln-count:start", this._onCountStart), f.addEventListener("ln-count:done", this._onCountDone), this._initTextElement(), this;
    const g = document.createElement("input");
    g.type = "hidden", g.name = f.name, f.removeAttribute("name"), f.hasAttribute("data-ln-fill-as") && g.setAttribute("data-ln-fill-as", f.getAttribute("data-ln-fill-as")), f.type = "text", f.setAttribute("inputmode", "decimal"), f.insertAdjacentElement("afterend", g), this._hidden = g, Object.defineProperty(g, "value", {
      get: function() {
        return u.get.call(g);
      },
      set: function(c) {
        if (u.set.call(g, c), c !== "" && !isNaN(parseFloat(c))) {
          const b = _.dom.getAttribute("data-ln-number-decimals");
          _._setDisplayRaw(nt(parseFloat(c), X(_.dom), { maxDecimals: b }));
        } else
          _._setDisplayRaw("");
        _.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), an(f, u, {
      get: function() {
        return u.get.call(f);
      },
      set: function(c) {
        if (c === "") {
          _._setDisplayRaw(""), _._setHiddenRaw(""), f.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const b = typeof c == "number" ? c : parseFloat(String(c));
        if (isNaN(b))
          _._setDisplayRaw(String(c)), _._setHiddenRaw("");
        else {
          _._setHiddenRaw(b);
          const n = f.getAttribute("data-ln-number-decimals");
          _._setDisplayRaw(nt(b, X(f), { maxDecimals: n }));
        }
        f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      _._handleInput();
    }, f.addEventListener("input", this._onInput), this._onKeyDown = function(c) {
      if (c.key !== "Backspace") return;
      const b = f.selectionStart, n = f.selectionEnd;
      if (b !== n || b === 0) return;
      const m = ie(X(f)), y = u.get.call(f), A = y[b - 1];
      if (A === m.groupSep || /\s/.test(A)) {
        c.preventDefault();
        const C = b - 2 >= 0 ? b - 2 : 0, S = y.slice(0, C) + y.slice(b);
        u.set.call(f, S), f.setSelectionRange(C, C), f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, f.addEventListener("keydown", this._onKeyDown), this._onPaste = function(c) {
      c.preventDefault();
      const b = (c.clipboardData || window.clipboardData).getData("text"), n = Mr(b, X(f));
      _.value = isNaN(n) ? NaN : n;
    }, f.addEventListener("paste", this._onPaste);
    const h = f.value;
    if (h !== "") {
      const c = parseFloat(h);
      if (!isNaN(c)) {
        const b = f.getAttribute("data-ln-number-decimals");
        this._setHiddenRaw(c), this._setDisplayRaw(nt(c, X(f), { maxDecimals: b })), f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return f.form && (this._onFormReset = function() {
      setTimeout(function() {
        const c = f.defaultValue;
        if (c !== "") {
          const b = parseFloat(c);
          if (!isNaN(b)) {
            const n = f.getAttribute("data-ln-number-decimals");
            _._setHiddenRaw(b), _._setDisplayRaw(nt(b, X(f), { maxDecimals: n })), f.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        _._setHiddenRaw(""), _._setDisplayRaw(""), f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, f.form.addEventListener("reset", this._onFormReset)), this;
  }
  a.prototype._initTextElement = function() {
    const f = this.dom;
    let _ = f.getAttribute("data-ln-value"), g = f.getAttribute("data-ln-number");
    const h = g !== null && g !== "" && g !== "true", c = this._autoValue && _ !== null && _ === this._mirrorValue;
    c && (h || f.textContent !== this._formattedText) && (_ = null);
    let b = null;
    const n = f.tagName === "DATA" ? f.getAttribute("value") : null;
    _ !== null && _ !== "" ? b = _ : n !== null && n !== "" ? b = n : h ? b = g : b = f.textContent.trim();
    const m = parseFloat(b);
    if (isNaN(m))
      this._rawValue = null;
    else {
      if (this._rawValue = m, !f.hasAttribute("data-ln-value") || c) {
        const y = String(m);
        this._autoValue = !0, this._mirrorValue = y, f.getAttribute("data-ln-value") !== y && f.setAttribute("data-ln-value", y);
      }
      this._formatTextContent();
    }
  }, a.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const f = this.dom.getAttribute("data-ln-number-decimals"), _ = nt(this._rawValue, X(this.dom), { maxDecimals: f });
      this._formattedText = _, this.dom.textContent !== _ && (this.dom.textContent = _);
    }
  }, a.prototype._handleInput = function() {
    const f = this.dom, _ = u.get.call(f);
    if (_ === "") {
      this._setHiddenRaw(""), q(f, "ln-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (_ === "-") {
      this._setHiddenRaw(""), q(f, "ln-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const g = f.selectionStart;
    let h = 0;
    for (let w = 0; w < g; w++)
      /[0-9]/.test(_[w]) && h++;
    const c = X(f), b = ie(c);
    let n = _, m = bn(_, b.groupSep, b.decimalSep), y = parseFloat(m);
    if (isNaN(y)) {
      this._setHiddenRaw(""), q(f, "ln-number:input", { value: NaN, formatted: _ });
      return;
    }
    const A = f.getAttribute("data-ln-number-decimals"), C = m.indexOf(".");
    if (A !== null && C !== -1) {
      const w = parseInt(A, 10), E = m.slice(C + 1);
      if (w === 0)
        m = m.slice(0, C), n = n.split(b.decimalSep)[0], y = parseFloat(m), this._setDisplayRaw(n);
      else if (E.length > w) {
        m = m.slice(0, C + 1 + w);
        const L = n.split(b.decimalSep);
        n = L[0] + b.decimalSep + L[1].slice(0, w), y = parseFloat(m), this._setDisplayRaw(n);
      }
    }
    const S = f.getAttribute("data-ln-number-max");
    if (S !== null && y > parseFloat(S)) {
      const w = parseFloat(S), E = nt(w, c, { maxDecimals: A });
      this._setDisplayRaw(E), this._setHiddenRaw(w), f.setSelectionRange(E.length, E.length), q(f, "ln-number:input", { value: w, formatted: E });
      return;
    }
    if (n.endsWith(b.decimalSep) || b.decimalSep !== "." && n.endsWith(".")) {
      this._setHiddenRaw(y), q(f, "ln-number:input", { value: y, formatted: n });
      return;
    }
    const v = m.indexOf(".");
    if (v !== -1 && m.slice(v + 1).endsWith("0")) {
      this._setHiddenRaw(y), q(f, "ln-number:input", { value: y, formatted: n });
      return;
    }
    let T;
    if (A !== null)
      T = nt(y, c, { maxDecimals: A });
    else {
      const w = v !== -1 ? m.slice(v + 1).length : 0;
      T = nt(y, c, { userDecimals: w });
    }
    this._setDisplayRaw(T);
    const p = Xr(T, h);
    f.setSelectionRange(p, p), this._setHiddenRaw(y), q(f, "ln-number:input", { value: y, formatted: T });
  }, a.prototype._setHiddenRaw = function(f) {
    this._hidden && u.set.call(this._hidden, String(f));
  }, a.prototype._setDisplayRaw = function(f) {
    this.isTextElement ? this.dom.textContent = String(f) : u.set.call(this.dom, String(f));
  }, a.prototype._displayFormatted = function(f) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const _ = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(nt(f, X(this.dom), { maxDecimals: _ }));
    }
  }, Object.defineProperty(a.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const f = u.get.call(this._hidden);
      return f === "" ? NaN : parseFloat(f);
    },
    set: function(f) {
      const _ = typeof f == "number" ? f : parseFloat(f);
      if (this.isTextElement) {
        isNaN(_) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = _, this.dom.setAttribute("data-ln-value", String(_)), this._formatTextContent());
        return;
      }
      if (isNaN(_)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(_);
      const g = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(nt(_, X(this.dom), { maxDecimals: g })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(a.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : u.get.call(this.dom);
    }
  }), a.prototype.destroy = function() {
    this.dom[e] && (l.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ln-count:start", this._onCountStart), this.dom.removeEventListener("ln-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(f) {
    const _ = f[e];
    !_ || !_.isTextElement || _._animating || f.textContent !== _._formattedText && (_._autoValue && f.removeAttribute("data-ln-value"), _._initTextElement());
  }
  U(t, e, a, "ln-number", {
    attributes: s,
    extraAttributes: ["lang"],
    onAttributeChange: i,
    onSubtreeChange: r
  });
})();
const Ze = /^(short|medium|long)(\s+datetime)?$/, Jr = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function Yr(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(Ze) ? Jr[t.trim()] : null;
}
function $t(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (e.length < 6) return null;
  let i, s;
  if (e.indexOf(".") !== -1)
    i = ".", s = e.split(".");
  else if (e.indexOf("/") !== -1)
    i = "/", s = e.split("/");
  else if (e.indexOf("-") !== -1)
    i = "-", s = e.split("-");
  else
    return null;
  if (s.length !== 3) return null;
  const u = [];
  for (let r = 0; r < 3; r++) {
    const f = parseInt(s[r], 10);
    if (isNaN(f)) return null;
    u.push(f);
  }
  let l, o, d;
  i === "." ? (l = u[0], o = u[1], d = u[2]) : i === "/" ? (o = u[0], l = u[1], d = u[2]) : s[0].length === 4 ? (d = u[0], o = u[1], l = u[2]) : (l = u[0], o = u[1], d = u[2]), d < 100 && (d += d < 50 ? 2e3 : 1900);
  const a = new Date(d, o - 1, l);
  return a.getFullYear() !== d || a.getMonth() !== o - 1 || a.getDate() !== l ? null : a;
}
function De(t, e, i, s) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const u = t.getDate(), l = t.getMonth(), o = t.getFullYear(), d = t.getHours(), a = t.getMinutes();
  let r, f;
  const _ = (i || "").toLowerCase().split("-")[0];
  let g = !1;
  try {
    const b = new Intl.DateTimeFormat(i, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    g = !!(s && b !== _);
  } catch {
    g = !!s;
  }
  if (g && s && s.monthsLong)
    r = s.monthsLong[l];
  else
    try {
      r = new Intl.DateTimeFormat(i, { month: "long" }).format(t);
    } catch {
      r = String(l + 1);
    }
  if (g && s && s.monthsShort)
    f = s.monthsShort[l];
  else
    try {
      f = new Intl.DateTimeFormat(i, { month: "short" }).format(t);
    } catch {
      f = String(l + 1);
    }
  const h = {
    yyyy: String(o),
    yy: String(o).slice(-2),
    MMMM: r,
    MMM: f,
    MM: String(l + 1).padStart(2, "0"),
    M: String(l + 1),
    dd: String(u).padStart(2, "0"),
    d: String(u),
    HH: String(d).padStart(2, "0"),
    mm: String(a).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(c) {
    return h[c] !== void 0 ? h[c] : c;
  });
}
function ue(t, e, i, s) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const u = Yr(e);
  if (u)
    try {
      const l = new Intl.DateTimeFormat(i, u), o = (i || "").toLowerCase().split("-")[0], d = l.resolvedOptions().locale.toLowerCase().split("-")[0];
      return s && d !== o ? De(t, "dd.MM.yyyy", i, s) : l.format(t);
    } catch {
      return De(t, "dd.MM.yyyy", i, s);
    }
  return De(t, e || "dd.MM.yyyy", i, s);
}
(function() {
  const t = "data-ln-date", e = "lnDate";
  if (window[e] !== void 0) return;
  function i(h) {
    const c = h[e];
    if (c) {
      if (c.isTextElement)
        c._initTextElement();
      else if (c.value) {
        const b = rt(c.value);
        b && c._displayFormatted(b);
      }
    }
  }
  const s = {
    "data-ln-date": { type: "enum", values: ["short", "medium", "long", "full", "iso"], fallback: "medium", effect: i, description: "Date display style preset or activator" },
    "data-ln-date-format": { type: "string", effect: i, description: "Custom Intl.DateTimeFormat pattern or options" },
    "data-ln-date-locale": { type: "string", effect: i, description: "BCP 47 language tag override for date formatting" },
    "data-ln-value": { type: "string", effect: i, description: "Raw ISO date string or timestamp for non-time elements (td, span)" },
    "data-ln-date-dict": { type: "marker", description: "Container for date translation dictionary" },
    "data-ln-date-dict-key": { type: "string", description: "Dictionary key for relative time or custom date formatting" },
    "data-ln-date-field": { type: "string", description: "Field name mapping for date record binding" },
    "data-ln-date-label": { type: "string", description: "Accessible label text for the date input" }
  }, u = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function l(h, c, b) {
    q(h.dom, "ln-date:change", {
      value: c,
      formatted: h.dom.value,
      date: b
    }), h.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function o(h, c, b, n) {
    h._setHiddenRaw(c), u.set.call(h._picker, c), h._lastISO = c, n !== void 0 ? (h._isFormatting = !0, h.dom.value = n, h._isFormatting = !1) : b && h._displayFormatted(b), l(h, c, b);
  }
  function d(h) {
    h._setHiddenRaw(""), u.set.call(h._picker, ""), h._isFormatting = !0, h.dom.value = "", h._isFormatting = !1, h._lastISO = "", l(h, "", null);
  }
  const a = /* @__PURE__ */ new Set();
  let r = !1;
  function f() {
    jt(), !r && (r = !0, document.addEventListener("ln-core:locale-change", function() {
      a.forEach(function(h) {
        if (h.isTextElement)
          h._formatTextContent();
        else if (h.value) {
          const c = rt(h.value);
          c && h._displayFormatted(c);
        }
      });
    }));
  }
  function _(h) {
    if (h[e]) return h[e];
    h[e] = this, this.dom = h;
    const c = this;
    if (a.add(this), f(), h.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const b = h.value, n = h.name, m = h.parentNode;
    if (m) {
      const T = m.querySelectorAll("[data-ln-date-dict]");
      for (let p = 0; p < T.length; p++) {
        const w = T[p].getAttribute("data-ln-date-dict");
        if (w) {
          const E = un(T[p], "data-ln-date-dict-key");
          E["months-long"] && (E.monthsLong = E["months-long"].split(",").map((L) => L.trim())), E["months-short"] && (E.monthsShort = E["months-short"].split(",").map((L) => L.trim())), ai(w, E);
        }
      }
    }
    const y = document.createElement("span");
    y.setAttribute("data-ln-date-field", ""), h.parentNode.insertBefore(y, h), y.appendChild(h), this._wrapper = y;
    const A = document.createElement("input");
    A.type = "hidden", A.name = n, h.removeAttribute("name"), h.hasAttribute("data-ln-fill-as") && A.setAttribute("data-ln-fill-as", h.getAttribute("data-ln-fill-as")), h.insertAdjacentElement("afterend", A), this._hidden = A;
    const C = document.createElement("input");
    C.type = "date", C.tabIndex = -1, C.setAttribute("tabindex", "-1"), C.setAttribute("aria-hidden", "true"), C.setAttribute("aria-label", h.getAttribute("data-ln-date-label") || "Date picker"), C.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", A.insertAdjacentElement("afterend", C), this._picker = C, h.type = "text";
    const S = document.createElement("button");
    S.type = "button", S.setAttribute("aria-label", h.getAttribute("data-ln-date-label") || "Open date picker"), S.innerHTML = '<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-calendar"></use></svg>', C.insertAdjacentElement("afterend", S), this._btn = S, this._lastISO = "", Object.defineProperty(A, "value", {
      get: function() {
        return u.get.call(A);
      },
      set: function(T) {
        if (u.set.call(A, T), T && T !== "") {
          const p = rt(T);
          p && o(c, T, p);
        } else T === "" && d(c);
      }
    }), an(h, u, {
      get: function() {
        return u.get.call(h);
      },
      set: function(T, p) {
        if (c._isFormatting) {
          p(T);
          return;
        }
        if (!T || T === "") {
          p(""), d(c);
          return;
        }
        const w = rt(T) || $t(T);
        if (w) {
          const E = Ft(w), L = h.getAttribute(t) || "", k = X(h), x = xt(k), R = ue(w, L, k, x);
          p(R), o(c, E, w, R);
        } else
          p(String(T)), d(c);
      }
    }), this._onPickerChange = function() {
      const T = C.value;
      if (T) {
        const p = rt(T);
        p && o(c, T, p);
      } else
        d(c);
    }, C.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const T = c.dom.value.trim();
      if (T === "") {
        c._lastISO !== "" && d(c);
        return;
      }
      if (c._lastISO) {
        const w = rt(c._lastISO);
        if (w) {
          const E = c.dom.getAttribute(t) || "", L = X(c.dom), k = xt(L);
          if (T === ue(w, E, L, k)) return;
        }
      }
      const p = $t(T);
      if (p) {
        const w = Ft(p);
        o(c, w, p);
      } else if (c._lastISO) {
        const w = rt(c._lastISO);
        w && c._displayFormatted(w);
      } else
        c.dom.value = "";
    }, h.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      c._openPicker();
    }, S.addEventListener("click", this._onBtnClick);
    const v = h.form;
    if (v && (this._form = v, this._onFormReset = function() {
      setTimeout(function() {
        const T = c.dom.value;
        if (T) {
          const p = rt(T) || $t(T);
          if (p) {
            const w = Ft(p);
            o(c, w, p);
            return;
          }
        }
        d(c);
      }, 0);
    }, v.addEventListener("reset", this._onFormReset)), b && b !== "") {
      const T = rt(b);
      T && o(c, b, T);
    }
    return this;
  }
  _.prototype._initTextElement = function() {
    const h = this.dom;
    let c = h.getAttribute("data-ln-value");
    const b = h.getAttribute("data-ln-date"), n = h.getAttribute("datetime");
    let m = null;
    n !== null && n !== "" ? m = n : b !== null && b !== "" && b !== "true" && !Ze.test(b) && (m = b);
    const y = this._autoValue && c !== null && c === this._mirrorValue;
    y && (m !== null || h.textContent !== this._formattedText) && (c = null);
    let A = null;
    h.tagName === "TIME" && n !== null && n !== "" ? A = n : c !== null && c !== "" ? A = c : m !== null ? A = m : A = h.textContent.trim();
    const C = rt(A) || $t(A);
    if (C && !isNaN(C.getTime())) {
      const S = Ft(C);
      this._rawValue = S, h.tagName !== "TIME" && (!h.hasAttribute("data-ln-value") || y) && (this._autoValue = !0, this._mirrorValue = S, h.getAttribute("data-ln-value") !== S && h.setAttribute("data-ln-value", S)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, _.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const h = rt(this._rawValue);
      if (h) {
        let b = this.dom.getAttribute("data-ln-date-format");
        if (!b) {
          const A = this.dom.getAttribute("data-ln-date");
          A && Ze.test(A) && (b = A);
        }
        const n = X(this.dom), m = xt(n), y = ue(h, b || "medium", n, m);
        this._formattedText = y, this.dom.textContent !== y && (this.dom.textContent = y);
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
  }, _.prototype._setHiddenRaw = function(h) {
    u.set.call(this._hidden, h);
  }, _.prototype._displayFormatted = function(h) {
    const c = this.dom.getAttribute(t) || "", b = X(this.dom), n = xt(b);
    this._isFormatting = !0, this.dom.value = ue(h, c, b, n), this._isFormatting = !1;
  }, Object.defineProperty(_.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : u.get.call(this._hidden);
    },
    set: function(h) {
      if (this.isTextElement) {
        if (!h || h === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ln-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const b = rt(h) || $t(h);
        if (!b) return;
        const n = Ft(b);
        this._rawValue = n, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", n) : this.dom.setAttribute("data-ln-value", n), this._formatTextContent();
        return;
      }
      if (!h || h === "") {
        d(this);
        return;
      }
      const c = rt(h);
      c && o(this, h, c);
    }
  }), Object.defineProperty(_.prototype, "date", {
    get: function() {
      const h = this.value;
      return h ? rt(h) : null;
    },
    set: function(h) {
      if (!h || !(h instanceof Date) || isNaN(h.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ft(h);
    }
  }), Object.defineProperty(_.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (a.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const h = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", h && (this.dom.value = h), delete this.dom[e];
  };
  function g(h) {
    const c = h[e];
    !c || !c.isTextElement || h.textContent !== c._formattedText && (c._autoValue && h.removeAttribute("data-ln-value"), c._initTextElement());
  }
  U(t, e, _, "ln-date", {
    attributes: s,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: i,
    onSubtreeChange: g
  });
})();
(function() {
  const t = "data-ln-nav", e = "lnNav";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-nav": { effect: o, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ln-nav-exact": { prop: "exact", read: Ct, effect: o, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, s = Q(i);
  if (history._lnNavCallbacks = history._lnNavCallbacks || [], !history._lnNavPatched) {
    const d = history.pushState;
    history.pushState = function() {
      d.apply(history, arguments);
      for (const r of history._lnNavCallbacks)
        r();
    };
    const a = history.replaceState;
    history.replaceState = function() {
      a.apply(history, arguments);
      for (const r of history._lnNavCallbacks)
        r();
    }, history._lnNavPatched = !0;
  }
  function u(d) {
    return this.dom = d, $(this, d, s), this.activeClass = d.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._lnNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  u.prototype.update = function() {
    if (!this.activeClass || W(this.dom, "ln-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const a = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, f = l(r), _ = [];
    for (const g of a) {
      const h = g.getAttribute("href");
      if (!h || h === "#" || h.startsWith("#") || h.startsWith("javascript:") || h.startsWith("mailto:") || h.startsWith("tel:")) {
        g.classList.remove(this.activeClass), g.removeAttribute("aria-current");
        continue;
      }
      if (g.hostname && g.hostname !== window.location.hostname) {
        g.classList.remove(this.activeClass), g.removeAttribute("aria-current");
        continue;
      }
      const c = l(h), b = c === f, n = !this.exact && c !== "/" && f.startsWith(c + "/");
      b || n ? (g.classList.add(this.activeClass), g.setAttribute("aria-current", "page"), _.push(g)) : (g.classList.remove(this.activeClass), g.removeAttribute("aria-current"));
    }
    q(this.dom, "ln-nav:update", { target: this.dom, activeLinks: _ });
  }, u.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const d = history._lnNavCallbacks.indexOf(this.updateHandler);
    d !== -1 && history._lnNavCallbacks.splice(d, 1), delete this.dom[e];
  };
  function l(d) {
    try {
      return new URL(d, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return d.replace(/\/$/, "") || "/";
    }
  }
  function o(d, a) {
    const r = d[e];
    if (r) {
      if (a === t) {
        if (!d.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const f = r.activeClass, _ = d.getAttribute(t) || "active";
        if (f !== _) {
          const g = d.querySelectorAll("a");
          for (const h of g)
            f && h.classList.remove(f);
          r.activeClass = _;
        }
      }
      r.update();
    }
  }
  U(t, e, u, "ln-nav", {
    attributes: i,
    onSubtreeChange: function(d) {
      d[e] && d[e].update();
    }
  });
})();
(function() {
  if (window.lnCore && window.lnCore._persistBound) return;
  window.lnCore = window.lnCore || {}, window.lnCore._persistBound = !0;
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(o, d) {
    const a = o.getAttribute("data-ln-persist"), r = a !== null && a !== "" ? a : o.id;
    return r ? o.getAttribute("data-ln-persist-scope") === "page" ? "ln:" + r + ":" + t() + ":" + d : "ln:" + r + ":" + d : (console.warn('[ln-persist] Element requires id or data-ln-persist="key"', o), null);
  }
  let i = null;
  function s() {
    if (i !== null) return i;
    try {
      if (typeof localStorage > "u") return i = !1;
      const o = "__ln_persist_test__";
      return localStorage.setItem(o, o), localStorage.removeItem(o), i = !0;
    } catch {
      return i = !1;
    }
  }
  const u = /* @__PURE__ */ new Set();
  function l(o, d) {
    const a = window.lnCore && window.lnCore._attrRegistry, r = a && a.persist || [];
    let f = null;
    for (let c = 0; c < r.length; c++)
      if (r[c].selector === d) {
        f = r[c];
        break;
      }
    if (!f) return;
    const _ = f.persist;
    if (u.has(_.attr) || (u.add(_.attr), oe([_.attr], function(c, b) {
      if (!c.hasAttribute("data-ln-persist") || _.hashActive && _.hashActive(c)) return;
      const n = e(c, b);
      if (!n || !s()) return;
      const m = c.getAttribute(b);
      try {
        m === null ? localStorage.removeItem(n) : localStorage.setItem(n, m);
      } catch {
      }
    })), _.hashActive && _.hashActive(o)) return;
    const g = e(o, _.attr);
    if (!g || !s()) return;
    const h = localStorage.getItem(g);
    h !== null && o.setAttribute(_.attr, h);
  }
  mr(l);
})();
function Bn(t, e, i, s) {
  const u = (t || "").toLowerCase().trim();
  if (u) return u;
  if ((e || "").toUpperCase() !== "A") return "";
  const l = i || "";
  if (!l.startsWith("#")) return "";
  const o = l.slice(1);
  if (!o) return "";
  const d = o.split("&"), a = (s || "").toLowerCase().trim();
  if (a)
    for (const _ of d) {
      const g = _.indexOf(":");
      if (g > 0 && _.slice(0, g).toLowerCase().trim() === a)
        return _.slice(g + 1).toLowerCase().trim();
    }
  const r = d[d.length - 1] || "", f = r.indexOf(":");
  return (f > 0 ? r.slice(f + 1) : r).toLowerCase().trim();
}
function Un(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const i = t.filter(
    (l) => (l.tagName || "").toUpperCase() === "A" && (l.href || "").startsWith("#")
  ), s = i.length > 0 && i.length === t.length, u = (e || "").toLowerCase().trim();
  return i.length > 0 && i.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : s && !u ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: s && !!u,
    warning: null
  };
}
function Hn(t, e, i) {
  const s = (t || "").toLowerCase().trim();
  return s && Array.isArray(e) && e.includes(s) ? s : (i || "").toLowerCase().trim();
}
(function() {
  const t = "data-ln-tabs", e = "lnTabs";
  if (window[e] !== void 0 && window[e] !== null) return;
  function i(a) {
    const r = a.getAttribute("data-ln-tabs-active");
    a[e] && a[e]._applyActive(r);
  }
  function s(a, r) {
    return (a.getAttribute(r) || a.id || "").toLowerCase().trim();
  }
  const u = {
    "data-ln-tabs": { type: "marker", description: "Mounts lnTabs component instance on tabs container" },
    "data-ln-tabs-active": { effect: i, type: "string", description: "Active tab key identifier" },
    "data-ln-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ln-tabs-focus": { prop: "autoFocus", read: Ct, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ln-tabs-key": { prop: "nsKey", read: s, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ln-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ln-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" }
  }, l = Q(u);
  function o(a) {
    return this.dom = a, $(this, a, l), this.activeKey = null, d.call(this), this;
  }
  function d() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ln-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ln-panel]"));
    const a = this.tabs.map((_) => ({
      tagName: _.tagName,
      href: _.getAttribute("href")
    })), r = Un(a, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? console.warn('[ln-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && console.warn("[ln-tabs] Anchor triggers need a hash namespace — add id or data-ln-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const _ of this.tabs) {
      const g = Bn(_.getAttribute("data-ln-tab"), _.tagName, _.getAttribute("href"), this.nsKey);
      g ? this.mapTabs[g] = _ : console.warn('[ln-tabs] Trigger has no resolvable key — needs `data-ln-tab="key"` or `<a href="#…">`.', _);
    }
    for (const _ of this.panels) {
      const g = (_.getAttribute("data-ln-panel") || "").toLowerCase().trim();
      g && (this.mapPanels[g] = _);
    }
    this.defaultKey = (this.dom.getAttribute("data-ln-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const f = this;
    this._clickHandlers = [];
    for (const _ of this.tabs) {
      if (_[e + "Trigger"]) continue;
      const g = function(h) {
        const c = _.tagName === "A";
        if (!c && (h.ctrlKey || h.metaKey || h.button === 1)) return;
        const b = Bn(_.getAttribute("data-ln-tab"), _.tagName, _.getAttribute("href"), f.nsKey);
        b && (c && !_n(h) || (f.hashEnabled ? lt(f.nsKey) === b ? f.dom.setAttribute("data-ln-tabs-active", b) : gt(f.nsKey, b) : f.dom.setAttribute("data-ln-tabs-active", b)));
      };
      _.addEventListener("click", g), _[e + "Trigger"] = g, f._clickHandlers.push({ el: _, handler: g });
    }
    if (this._onRequestSelect = function(_) {
      const g = _.detail && (_.detail.key || _.detail.tab);
      g && f.select(g);
    }, this.dom.addEventListener("ln-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!f.hashEnabled) return;
      const _ = lt(f.nsKey);
      f.dom.setAttribute("data-ln-tabs-active", _ !== null ? _ : f.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const _ = Hn(this.dom.getAttribute("data-ln-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ln-tabs-active", _);
    }
  }
  o.prototype.select = function(a) {
    const r = (a + "").toLowerCase().trim();
    r && (this.hashEnabled ? lt(this.nsKey) === r ? this.dom.setAttribute("data-ln-tabs-active", r) : gt(this.nsKey, r) : this.dom.setAttribute("data-ln-tabs-active", r));
  }, o.prototype._applyActive = function(a) {
    var f;
    if (a = Hn(a, Object.keys(this.mapPanels), this.defaultKey), a === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && W(this.dom, "ln-tabs:before-change", {
      key: a,
      previousKey: r,
      tab: this.mapTabs[a],
      panel: this.mapPanels[a],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ln-tabs-active", r), this.hashEnabled && lt(this.nsKey) !== r && gt(this.nsKey, r));
      return;
    }
    this.activeKey = a;
    for (const _ in this.mapTabs) {
      const g = this.mapTabs[_];
      _ === a ? (g.hasAttribute("data-active") || g.setAttribute("data-active", ""), g.getAttribute("aria-selected") !== "true" && g.setAttribute("aria-selected", "true")) : (g.hasAttribute("data-active") && g.removeAttribute("data-active"), g.getAttribute("aria-selected") !== "false" && g.setAttribute("aria-selected", "false"));
    }
    for (const _ in this.mapPanels) {
      const g = this.mapPanels[_], h = _ === a;
      g.hidden !== !h && (g.hidden = !h), g.classList.contains("hidden") !== !h && g.classList.toggle("hidden", !h);
      const c = h ? "false" : "true";
      g.getAttribute("aria-hidden") !== c && g.setAttribute("aria-hidden", c);
    }
    if (this.autoFocus) {
      const _ = (f = this.mapPanels[a]) == null ? void 0 : f.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      _ && setTimeout(() => _.focus({ preventScroll: !0 }), 0);
    }
    q(this.dom, "ln-tabs:change", {
      key: a,
      previousKey: r,
      tab: this.mapTabs[a],
      panel: this.mapPanels[a],
      target: this.dom
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ln-tabs:request-select", this._onRequestSelect);
      for (const { el: a, handler: r } of this._clickHandlers)
        a.removeEventListener("click", r), delete a[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, U(t, e, o, "ln-tabs", {
    attributes: u,
    persist: {
      attr: "data-ln-tabs-active",
      hashActive: function(a) {
        const r = Array.from(a.querySelectorAll("[data-ln-tab]")).map(function(_) {
          return { tagName: _.tagName, href: _.getAttribute("href") };
        }), f = (a.getAttribute("data-ln-tabs-key") || a.id || "").toLowerCase().trim();
        return Un(r, f).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ln-toggle", e = "lnToggle", i = "data-ln-toggle-for", s = "data-ln-toggle-action";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-toggle": { effect: g, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ln-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ln-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, l = /* @__PURE__ */ new Set();
  let o = null;
  function d(h, c) {
    return c === "open" ? "open" : c === "close" || h === "open" ? "close" : "open";
  }
  function a() {
    o || (o = function(h) {
      if (Dt(h)) return;
      const c = h.target.closest("[" + i + "]");
      if (!c || rn(c)) return;
      const b = c.getAttribute(i);
      if (!b) return;
      const n = document.getElementById(b);
      if (!n || !n[e]) return;
      h.preventDefault();
      const m = c.getAttribute(s) || "toggle", y = n.getAttribute(t);
      n.setAttribute(t, d(y, m));
    }, document.addEventListener("click", o));
  }
  function r() {
    l.size > 0 || !o || (document.removeEventListener("click", o), o = null);
  }
  function f(h, c) {
    if (!h || !h.id) return;
    const b = document.querySelectorAll(
      "[" + i + '="' + h.id + '"]'
    );
    for (let n = 0; n < b.length; n++)
      b[n].setAttribute("aria-expanded", c ? "true" : "false");
  }
  function _(h) {
    this.dom = h;
    const c = this;
    return this._onRequestOpen = function() {
      c.open();
    }, this._onRequestClose = function() {
      c.close();
    }, this._onRequestToggle = function() {
      c.toggle();
    }, this.dom.addEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ln-toggle:request-toggle", this._onRequestToggle), this.isOpen = h.getAttribute(t) === "open", this.isOpen && h.classList.add("open"), f(h, this.isOpen), l.add(this), a(), this;
  }
  _.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, _.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, _.prototype.toggle = function() {
    const h = this.dom.getAttribute(t);
    this.dom.setAttribute(t, d(h, "toggle"));
  }, _.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ln-toggle:request-toggle", this._onRequestToggle), l.delete(this), delete this.dom[e], r());
  };
  function g(h) {
    const c = h[e];
    if (!c) return;
    const n = h.getAttribute(t) === "open";
    if (n !== c.isOpen)
      if (n) {
        if (W(h, "ln-toggle:before-open", { target: h }).defaultPrevented) {
          h.setAttribute(t, "close");
          return;
        }
        c.isOpen = !0, h.classList.add("open"), f(h, !0), q(h, "ln-toggle:open", { target: h });
      } else {
        if (W(h, "ln-toggle:before-close", { target: h }).defaultPrevented) {
          h.setAttribute(t, "open");
          return;
        }
        c.isOpen = !1, h.classList.remove("open"), f(h, !1), q(h, "ln-toggle:close", { target: h });
      }
  }
  U(t, e, _, "ln-toggle", {
    attributes: u,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ln-accordion", e = "lnAccordion";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function s(u) {
    return this.dom = u, this._onToggleOpen = function(l) {
      if (!l.detail || !l.detail.target || l.detail.target.closest("[data-ln-accordion]") !== u) return;
      const o = u.querySelectorAll("[data-ln-toggle]");
      for (const d of o)
        d !== l.detail.target && d.closest("[data-ln-accordion]") === u && d.getAttribute("data-ln-toggle") === "open" && d.setAttribute("data-ln-toggle", "close");
      q(u, "ln-accordion:change", { target: l.detail.target });
    }, u.addEventListener("ln-toggle:open", this._onToggleOpen), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, U(t, e, s, "ln-accordion", {
    attributes: i
  });
})();
(function() {
  const t = "data-ln-dropdown", e = "lnDropdown", i = "bottom-end";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ln-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: i, description: "Preferred positioning anchor" },
    "data-ln-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ln-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" }
  }, u = Q(s);
  function l(o) {
    this.dom = o, $(this, o, u), this.toggleEl = o.querySelector("[data-ln-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ln-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = o.querySelector("[data-ln-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const d = this;
    return this._onRequestOpen = function() {
      d.toggleEl && d.toggleEl.setAttribute("data-ln-toggle", "open");
    }, this._onRequestClose = function() {
      d.toggleEl && d.toggleEl.setAttribute("data-ln-toggle", "close");
    }, this._onRequestToggle = function() {
      if (d.toggleEl) {
        const a = d.toggleEl.getAttribute("data-ln-toggle");
        d.toggleEl.setAttribute("data-ln-toggle", a === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(a) {
      const r = d.toggleEl && d.toggleEl.getAttribute("data-ln-toggle") === "open";
      if (a.key === "Escape") {
        r && (a.preventDefault(), a.stopPropagation(), d.toggleEl.setAttribute("data-ln-toggle", "close"), d.triggerBtn && d.triggerBtn.focus());
        return;
      }
      if (a.key === "Tab") {
        r && (d.triggerBtn && d.triggerBtn.focus(), d.toggleEl.setAttribute("data-ln-toggle", "close"));
        return;
      }
      const f = d._getMenuItems();
      if (f.length === 0) return;
      if (!r && (a.key === "ArrowDown" || a.key === "ArrowUp")) {
        a.preventDefault(), d.toggleEl.setAttribute("data-ln-toggle", "open"), setTimeout(function() {
          const g = d._getMenuItems();
          g.length > 0 && d._focusItem(g, a.key === "ArrowDown" ? 0 : g.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const _ = f.indexOf(document.activeElement);
      if (a.key === "ArrowDown") {
        a.preventDefault();
        const g = _ < f.length - 1 ? _ + 1 : 0;
        d._focusItem(f, g);
      } else if (a.key === "ArrowUp") {
        a.preventDefault();
        const g = _ > 0 ? _ - 1 : f.length - 1;
        d._focusItem(f, g);
      } else a.key === "Home" ? (a.preventDefault(), d._focusItem(f, 0)) : a.key === "End" && (a.preventDefault(), d._focusItem(f, f.length - 1));
    }, this.dom.addEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(a) {
      !a.detail || a.detail.target !== d.toggleEl || (d.triggerBtn && d.triggerBtn.setAttribute("aria-expanded", "true"), typeof d.toggleEl.showPopover == "function" && d.toggleEl.showPopover(), d._initMenuAria(), d._reposition(), d._addOutsideClickListener(), d._addScrollRepositionListener(), d._addResizeCloseListener(), q(o, "ln-dropdown:open", { target: a.detail.target }));
    }, this._onToggleClose = function(a) {
      !a.detail || a.detail.target !== d.toggleEl || (d.triggerBtn && d.triggerBtn.setAttribute("aria-expanded", "false"), d._removeOutsideClickListener(), d._removeScrollRepositionListener(), d._removeResizeCloseListener(), d.toggleEl.style.top = "", d.toggleEl.style.left = "", d.toggleEl.removeAttribute("data-ln-dropdown-placement"), typeof d.toggleEl.hidePopover == "function" && d.toggleEl.matches(":popover-open") && d.toggleEl.hidePopover(), q(o, "ln-dropdown:close", { target: a.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ln-toggle:close", this._onToggleClose)), this;
  }
  l.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const o = this.toggleEl.querySelectorAll("li");
    for (const a of o)
      a.setAttribute("role", "none");
    const d = this._getMenuItems();
    for (let a = 0; a < d.length; a++)
      d[a].setAttribute("role", "menuitem"), d[a].setAttribute("tabindex", a === 0 ? "0" : "-1");
  }, l.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, l.prototype._focusItem = function(o, d) {
    for (let a = 0; a < o.length; a++)
      o[a].setAttribute("tabindex", a === d ? "0" : "-1");
    o[d] && o[d].focus();
  }, l.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const o = this.triggerBtn.getBoundingClientRect(), d = $e(this.toggleEl), a = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || i, f = we(o, d, r, a), _ = f.top + "px", g = f.left + "px";
    this.toggleEl.style.top !== _ && (this.toggleEl.style.top = _), this.toggleEl.style.left !== g && (this.toggleEl.style.left = g), this.toggleEl.getAttribute("data-ln-dropdown-placement") !== f.placement && this.toggleEl.setAttribute("data-ln-dropdown-placement", f.placement);
  }, l.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const o = this;
    this._boundDocClick = function(d) {
      o.dom.contains(d.target) || o.toggleEl && o.toggleEl.contains(d.target) || o.toggleEl && o.toggleEl.getAttribute("data-ln-toggle") === "open" && o.toggleEl.setAttribute("data-ln-toggle", "close");
    }, o._docClickTimeout = setTimeout(function() {
      o._docClickTimeout = null, document.addEventListener("click", o._boundDocClick);
    }, 0);
  }, l.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, l.prototype._addScrollRepositionListener = function() {
    const o = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      o._scrollRepositionRaf || (o._scrollRepositionRaf = requestAnimationFrame(function() {
        o._scrollRepositionRaf = null, o._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, l.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, l.prototype._addResizeCloseListener = function() {
    const o = this;
    this._boundResizeClose = function() {
      o.toggleEl && o.toggleEl.getAttribute("data-ln-toggle") === "open" && o.toggleEl.setAttribute("data-ln-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, l.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ln-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ln-dropdown-placement"), this.toggleEl.removeEventListener("ln-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ln-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, U(t, e, l, "ln-dropdown", {
    attributes: s
  });
})();
(function() {
  const t = "data-ln-popover", e = "lnPopover", i = "data-ln-popover-for", s = "data-ln-popover-position";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: _, description: "Control state of the popover" },
    "data-ln-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ln-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ln-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, l = [];
  let o = null;
  function d() {
    o || (o = function(g) {
      if (g.key !== "Escape" || l.length === 0) return;
      l[l.length - 1].close();
    }, document.addEventListener("keydown", o));
  }
  function a() {
    l.length > 0 || o && (document.removeEventListener("keydown", o), o = null);
  }
  function r(g) {
    this.dom = g, this.isOpen = g.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const h = this;
    return this._onRequestOpen = function(c) {
      const b = c.detail && c.detail.trigger ? c.detail.trigger : null;
      h.open(b);
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function(c) {
      const b = c.detail && c.detail.trigger ? c.detail.trigger : null;
      h.toggle(b);
    }, this._onNativeToggle = function(c) {
      c.newState === "closed" && h.isOpen && (h._applyClose(), h.dom.setAttribute(t, "closed"));
    }, g.addEventListener("ln-popover:request-open", this._onRequestOpen), g.addEventListener("ln-popover:request-close", this._onRequestClose), g.addEventListener("ln-popover:request-toggle", this._onRequestToggle), g.addEventListener("toggle", this._onNativeToggle), g.hasAttribute("tabindex") || g.setAttribute("tabindex", "-1"), g.hasAttribute("role") || g.setAttribute("role", "dialog"), g.hasAttribute("popover") || g.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  r.prototype.open = function(g) {
    this.isOpen || (this.trigger = g || null, this.dom.setAttribute(t, "open"));
  }, r.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, r.prototype.toggle = function(g) {
    this.isOpen ? this.close() : this.open(g);
  }, r.prototype._applyOpen = function(g) {
    this.isOpen = !0, g && (this.trigger = g), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const h = $e(this.dom);
    if (this.trigger) {
      const m = this.trigger.getBoundingClientRect(), y = this.dom.getAttribute(s) || "bottom", A = we(m, h, y, 8);
      this.dom.style.top = A.top + "px", this.dom.style.left = A.left + "px", this.dom.setAttribute("data-ln-popover-placement", A.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const c = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), b = Array.prototype.find.call(c, Yt);
    b ? b.focus() : this.dom.focus();
    const n = this;
    this._boundDocClick = function(m) {
      n.dom.contains(m.target) || n.trigger && n.trigger.contains(m.target) || n.close();
    }, n._docClickTimeout = setTimeout(function() {
      n._docClickTimeout = null, document.addEventListener("click", n._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!n.trigger || !document.contains(n.dom)) return;
      const m = n.trigger.getBoundingClientRect(), y = $e(n.dom), A = n.dom.getAttribute(s) || "bottom", C = we(m, y, A, 8), S = C.top + "px", v = C.left + "px";
      n.dom.style.top !== S && (n.dom.style.top = S), n.dom.style.left !== v && (n.dom.style.left = v), n.dom.getAttribute("data-ln-popover-placement") !== C.placement && n.dom.setAttribute("data-ln-popover-placement", C.placement);
    }, this._boundReposition = function() {
      n._repositionRaf || (n._repositionRaf = requestAnimationFrame(function() {
        n._repositionRaf = null, n._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), l.push(this), d(), q(this.dom, "ln-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, r.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ln-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const g = l.indexOf(this);
    g !== -1 && l.splice(g, 1), a(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, q(this.dom, "ln-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ln-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function f(g) {
    this.dom = g;
    const h = g.getAttribute(i);
    return g.setAttribute("aria-haspopup", "dialog"), g.setAttribute("aria-expanded", "false"), g.setAttribute("aria-controls", h), this._onClick = function(c) {
      if (c.ctrlKey || c.metaKey || c.button === 1) return;
      c.preventDefault();
      const b = document.getElementById(h);
      if (!b) return;
      b[e] && (b[e].trigger = g);
      const n = b.getAttribute(t);
      b.setAttribute(t, n === "open" ? "closed" : "open");
    }, g.addEventListener("click", this._onClick), this;
  }
  f.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function _(g) {
    const h = g[e];
    if (!h) return;
    const b = g.getAttribute(t) === "open";
    if (b !== h.isOpen)
      if (b) {
        if (W(g, "ln-popover:before-open", {
          popoverId: g.id,
          target: g,
          trigger: h.trigger
        }).defaultPrevented) {
          g.setAttribute(t, "closed");
          return;
        }
        h._applyOpen(h.trigger);
      } else {
        if (W(g, "ln-popover:before-close", {
          popoverId: g.id,
          target: g,
          trigger: h.trigger
        }).defaultPrevented) {
          g.setAttribute(t, "open");
          return;
        }
        h._applyClose();
      }
  }
  U(t, e, r, "ln-popover", {
    attributes: u
  }), U(i, e + "Trigger", f, "ln-popover-trigger");
})();
(function() {
  const t = "data-ln-tooltip-enhance", e = "data-ln-tooltip", i = "data-ln-tooltip-position", s = "lnTooltipEnhance", u = "ln-tooltip-portal";
  if (window[s] !== void 0) return;
  const l = {
    "data-ln-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ln-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ln-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ln-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ln-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let o = 0, d = null, a = null, r = null, f = null, _ = null, g = null;
  function h() {
    return d && d.parentNode || (d = document.getElementById(u), d || (d = document.createElement("div"), d.id = u, document.body.appendChild(d)), d.hasAttribute("popover") || d.setAttribute("popover", "manual")), d;
  }
  function c() {
    g || (g = function(A) {
      A.key === "Escape" && m();
    }, document.addEventListener("keydown", g));
  }
  function b() {
    g && (document.removeEventListener("keydown", g), g = null);
  }
  function n(A) {
    if (r === A) return;
    m();
    const C = A.getAttribute(e) || A.getAttribute("title");
    if (!C) return;
    h(), typeof d.showPopover == "function" && d.showPopover(), A.hasAttribute("title") && (f = A.getAttribute("title"), A.removeAttribute("title"));
    const S = A.getAttribute("aria-describedby");
    S ? _ = S : _ = null;
    const v = document.createElement("div");
    v.className = "ln-tooltip", v.textContent = C, A[s + "Uid"] || (o += 1, A[s + "Uid"] = "ln-tooltip-" + o), v.id = A[s + "Uid"], d.appendChild(v);
    const T = v.offsetWidth, p = v.offsetHeight, w = A.getBoundingClientRect(), E = A.getAttribute(i) || "top", L = we(w, { width: T, height: p }, E, 6);
    v.style.top = L.top + "px", v.style.left = L.left + "px", v.setAttribute("data-ln-tooltip-placement", L.placement), _ ? A.setAttribute("aria-describedby", _ + " " + v.id) : A.setAttribute("aria-describedby", v.id), a = v, r = A, c();
  }
  function m() {
    if (!a) {
      b();
      return;
    }
    r && (_ !== null ? r.setAttribute("aria-describedby", _) : r.removeAttribute("aria-describedby"), _ = null, f !== null && r.setAttribute("title", f)), f = null, a.parentNode && a.parentNode.removeChild(a), a = null, r = null, d && typeof d.hidePopover == "function" && d.matches(":popover-open") && d.hidePopover(), b();
  }
  function y(A) {
    return this.dom = A, A.hasAttribute("data-ln-tooltip-enhanced") || (A.setAttribute("data-ln-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      n(A);
    }, this._onLeave = function() {
      r === A && !A.contains(document.activeElement) && m();
    }, this._onFocus = function() {
      n(A);
    }, this._onBlur = function() {
      r === A && !A.matches(":hover") && m();
    }, A.addEventListener("mouseenter", this._onEnter), A.addEventListener("mouseleave", this._onLeave), A.addEventListener("focus", this._onFocus, !0), A.addEventListener("blur", this._onBlur, !0), this;
  }
  y.prototype.destroy = function() {
    const A = this.dom;
    A.removeEventListener("mouseenter", this._onEnter), A.removeEventListener("mouseleave", this._onLeave), A.removeEventListener("focus", this._onFocus, !0), A.removeEventListener("blur", this._onBlur, !0), r === A && m(), this._addedEnhancedAttr && A.removeAttribute("data-ln-tooltip-enhanced"), delete A[s], delete A[s + "Uid"];
  }, U(
    "[" + t + "], [data-ln-tooltip-enhanced], [" + e + "][title]",
    s,
    y,
    "ln-tooltip",
    {
      attributes: l
    }
  );
})();
(function() {
  const t = "data-ln-toast", e = "lnToast", i = "ln-toast-item";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ln-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Kt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ln-toast-max": { prop: "max", type: "integer", read: Kt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ln-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ln-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, u = Q(s);
  function l(n) {
    if (!(!n || !(n instanceof HTMLElement)) && (n.hasAttribute("popover") || n.setAttribute("popover", "manual"), typeof n.showPopover == "function")) {
      if (n.matches(":popover-open"))
        try {
          n.hidePopover();
        } catch {
        }
      try {
        n.showPopover();
      } catch {
      }
    }
  }
  function o(n) {
    if (!n || !(n instanceof HTMLElement)) return;
    if (n.querySelectorAll("[data-ln-toast-item]").length === 0 && typeof n.hidePopover == "function" && n.matches(":popover-open"))
      try {
        n.hidePopover();
      } catch {
      }
  }
  function d(n) {
    this.dom = n, $(this, n, u);
    const m = Array.from(n.querySelectorAll("[data-ln-toast-item]"));
    for (; m.length > this.max; ) n.removeChild(m.shift());
    for (const y of m) h(y, this);
    return m.length > 0 && l(n), this;
  }
  d.prototype.enqueue = function(n) {
    if (!n) return;
    const m = a(n, this.dom);
    if (!m) return;
    const y = Number.isFinite(n.timeout) ? n.timeout : this.timeoutDefault;
    f(this, m), y > 0 && (m._timer = setTimeout(() => _(m), y));
  }, d.prototype.clear = function() {
    for (const n of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
      _(n);
  }, d.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const n of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
        _(n);
      o(this.dom), delete this.dom[e];
    }
  };
  function a(n, m) {
    const y = ((n.type || "") + "").trim().toLowerCase(), A = it(m, i, "ln-toast");
    if (!A)
      return console.warn('[ln-toast] Template "' + i + '" not found'), null;
    at(A, {
      type: y,
      title: n.title,
      message: typeof n.message == "string" ? n.message : void 0
    });
    const C = A.firstElementChild;
    if (!C) return null;
    C.hasAttribute("data-ln-toast-item") || C.setAttribute("data-ln-toast-item", ""), C.classList.add("ln-enter");
    const S = C.querySelector('[data-ln-field="message"]');
    S && r(S, n);
    const v = C.querySelector("[data-ln-toast-close]");
    return v && v.addEventListener("click", function() {
      _(C);
    }), C;
  }
  function r(n, m) {
    if (Array.isArray(m.message)) {
      const y = document.createElement("ul");
      for (const A of m.message) {
        const C = document.createElement("li");
        C.textContent = A, y.appendChild(C);
      }
      n.appendChild(y);
    }
    if (m.data && m.data.errors) {
      const y = document.createElement("ul");
      for (const A of Object.values(m.data.errors).flat()) {
        const C = document.createElement("li");
        C.textContent = A, y.appendChild(C);
      }
      n.appendChild(y);
    }
  }
  function f(n, m) {
    const y = Array.from(n.dom.querySelectorAll("[data-ln-toast-item]"));
    for (; y.length >= n.max && y.length > 0; ) n.dom.removeChild(y.shift());
    n.dom.appendChild(m), l(n.dom), requestAnimationFrame(() => m.classList.remove("ln-enter"));
  }
  function _(n) {
    if (!n || !n.parentNode) return;
    const m = n.parentNode;
    clearTimeout(n._timer), n.classList.remove("ln-enter"), n.classList.add("ln-out"), setTimeout(() => {
      n.parentNode && (n.parentNode.removeChild(n), o(m));
    }, 200);
  }
  function g(n) {
    let m = n && n.container;
    return typeof m == "string" && (m = document.querySelector(m)), m instanceof HTMLElement || (m = document.querySelector("[" + t + "]") || document.getElementById("ln-toast-container")), m || null;
  }
  function h(n, m) {
    if (n._lnToastHydrated) return;
    n._lnToastHydrated = !0;
    const y = n.querySelector("[data-ln-toast-close]");
    y && y.addEventListener("click", function() {
      _(n);
    });
    const A = +(n.getAttribute("data-ln-toast-timeout") ?? m.timeoutDefault);
    A > 0 && (n._timer = setTimeout(function() {
      _(n);
    }, A));
  }
  function c(n) {
    const m = n.detail || {}, y = g(m);
    if (!y) {
      console.warn("[ln-toast] No toast container found");
      return;
    }
    (y[e] || (y[e] = new d(y))).enqueue(m);
  }
  function b(n) {
    const m = n && n.detail || {};
    if (m.container) {
      const y = g(m);
      y && (y[e] || (y[e] = new d(y))).clear();
    } else {
      const y = document.querySelectorAll("[" + t + "]");
      for (const A of Array.from(y))
        (A[e] || (A[e] = new d(A))).clear();
    }
  }
  bt(function() {
    window.addEventListener("ln-toast:enqueue", c), window.addEventListener("ln-toast:clear", b), window.addEventListener("ln-modal:open", function() {
      const n = document.querySelectorAll("[" + t + "], #ln-toast-container");
      for (const m of Array.from(n))
        m.querySelectorAll("[data-ln-toast-item]").length > 0 && l(m);
    });
  }, "ln-toast"), U(t, e, d, "ln-toast", {
    attributes: s
  });
})();
function Zr(t) {
  if (!t) return null;
  const e = String(t).split(",").map((i) => i.trim().toLowerCase()).filter(Boolean).map((i) => i.startsWith(".") ? i.slice(1) : i);
  return e.length ? e : null;
}
function Xi(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function to(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const i = Xi(t.name), s = String(t.type || "").toLowerCase();
  return e.some((u) => {
    if (u.includes("/")) {
      if (u.endsWith("/*")) {
        const l = u.slice(0, -1);
        return s.startsWith(l);
      }
      return s === u;
    }
    return i === u;
  });
}
function eo(t, e = "en", i = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (i["unit-b"] || "B");
  const s = 1024, u = [
    i["unit-b"] || "B",
    i["unit-kb"] || "KB",
    i["unit-mb"] || "MB",
    i["unit-gb"] || "GB"
  ], l = Math.floor(Math.log(t) / Math.log(s)), o = Math.min(l, u.length - 1), d = t / Math.pow(s, o);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(d) + " " + u[o];
}
(function() {
  const t = "data-ln-upload", e = "lnUpload", i = "file", s = "file_ids[]";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-upload": { prop: "uploadUrl", read: V, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ln-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ln-upload-delete": { prop: "deleteUrlPattern", read: V, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ln-upload-max-size": { prop: "maxSize", read: Kt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ln-upload-max-files": { prop: "maxFiles", read: Kt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ln-upload-file-field": { prop: "fileFieldName", read: V, type: "string", fallback: i, description: "Form data field name used for file payloads" },
    "data-ln-upload-ids-field": { prop: "idsFieldName", read: V, type: "string", fallback: s, description: "Form field name for submitting uploaded file IDs" },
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
  }, l = Q(u);
  function o(r, f, _) {
    return eo(r, f, _);
  }
  function d() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function a(r) {
    this.dom = r, $(this, r, l), this.dict = un(r, "data-ln-upload-dict"), this.locale = X(r), this.zone = r.querySelector("[data-ln-upload-zone]") || r, this.list = r.querySelector("[data-ln-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || console.warn('[ln-upload] Missing <input type="file"> in container:', r);
    const f = r.getAttribute("data-ln-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = Zr(f), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  a.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const f = this.list.querySelectorAll("[data-ln-upload-item]");
    for (let g = 0; g < f.length; g++) {
      const h = f[g], c = h.getAttribute("data-ln-upload-id"), b = "file-" + ++r.fileIdCounter;
      h.setAttribute("data-ln-upload-local-id", b);
      const n = h.querySelector('[data-ln-field="name"]'), m = h.querySelector('[data-ln-field="sizeText"]'), y = h.getAttribute("data-ln-upload-size"), A = y ? parseInt(y, 10) : null;
      r.uploadedFiles.set(b, {
        serverId: c || null,
        name: n ? n.textContent.trim() : "",
        size: A !== null && !isNaN(A) ? A : m ? m.textContent.trim() : ""
      });
    }
    const _ = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < _.length; g++) {
      const h = _[g];
      if (h.name === r.idsFieldName && h.value && !Array.from(r.uploadedFiles.values()).some(function(b) {
        return String(b.serverId) === String(h.value);
      })) {
        const b = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(b, {
          serverId: h.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, a.prototype._syncHiddenInputs = function() {
    const r = this, f = this.dom.querySelectorAll('input[type="hidden"]');
    for (let _ = 0; _ < f.length; _++)
      f[_].name === r.idsFieldName && f[_].remove();
    for (const [, _] of this.uploadedFiles)
      if (_.serverId) {
        const g = document.createElement("input");
        g.type = "hidden", g.name = r.idsFieldName, g.value = _.serverId, r.dom.appendChild(g);
      }
  }, a.prototype._bindEvents = function() {
    const r = this;
    this._onZoneClick = function(f) {
      r.zone === r.dom && f.target.closest("[data-ln-upload-list], [data-ln-upload-action], input, button, a") || r.input && f.target !== r.input && r.input.click();
    }, this._onInputChange = function() {
      r.input && r.input.files && (r.upload(r.input.files), r.input.value = "");
    }, this._onDragEnter = function(f) {
      f.preventDefault(), f.stopPropagation(), r._dragDepth++, r.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragOver = function(f) {
      f.preventDefault(), f.stopPropagation(), r.zone.setAttribute("data-ln-upload-state", "dragover");
    }, this._onDragLeave = function(f) {
      f.preventDefault(), f.stopPropagation(), r._dragDepth--, r._dragDepth <= 0 && (r._dragDepth = 0, r.zone.removeAttribute("data-ln-upload-state"));
    }, this._onDrop = function(f) {
      f.preventDefault(), f.stopPropagation(), r._dragDepth = 0, r.zone.removeAttribute("data-ln-upload-state"), f.dataTransfer && f.dataTransfer.files && r.upload(f.dataTransfer.files);
    }, this._onListClick = function(f) {
      const _ = f.target.closest('[data-ln-upload-action="remove"]');
      if (!_ || !r.list || !r.list.contains(_) || _.disabled) return;
      const g = _.closest("[data-ln-upload-item]");
      if (g) {
        const h = g.getAttribute("data-ln-upload-local-id");
        h && r.remove(h);
      }
    }, this._onRequestUpload = function(f) {
      f.detail && f.detail.files && r.upload(f.detail.files);
    }, this._onRequestRemove = function(f) {
      if (f.detail) {
        const _ = f.detail.localId !== void 0 ? f.detail.localId : f.detail.serverId;
        _ !== void 0 && r.remove(_);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ln-upload:request-clear", this._onRequestClear);
  }, a.prototype.upload = function(r) {
    const f = this, _ = Array.from(r);
    for (let g = 0; g < _.length; g++) {
      const h = _[g];
      if (f.maxFiles > 0 && f.uploadedFiles.size >= f.maxFiles) {
        q(f.dom, "ln-upload:invalid", {
          file: h,
          reason: "max-files"
        });
        continue;
      }
      if (!to(h, f.allowedExts)) {
        q(f.dom, "ln-upload:invalid", {
          file: h,
          reason: "accept"
        });
        continue;
      }
      if (f.maxSize > 0 && h.size > f.maxSize) {
        q(f.dom, "ln-upload:invalid", {
          file: h,
          reason: "max-size"
        });
        continue;
      }
      W(f.dom, "ln-upload:before-upload", { file: h }).defaultPrevented || f._uploadSingleFile(h);
    }
  }, a.prototype._uploadSingleFile = function(r) {
    const f = this, _ = "file-" + ++f.fileIdCounter, g = Xi(r.name);
    let h = null;
    if (this.list) {
      const y = it(this.dom, "ln-upload-item", "ln-upload");
      if (y && (h = y.firstElementChild, h)) {
        h.setAttribute("data-ln-upload-item", ""), h.setAttribute("data-ln-upload-local-id", _), h.setAttribute("data-ln-upload-ext", g), h.setAttribute("data-ln-upload-state", "uploading"), at(h, {
          name: r.name,
          sizeText: "0%",
          removeLabel: f.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const A = h.querySelector('[data-ln-upload-action="remove"]');
        A && (A.disabled = !0);
        const C = h.querySelector("[data-ln-progress]");
        C && C.setAttribute("data-ln-progress", "0"), f.list.appendChild(h);
      }
    }
    const c = new FormData();
    c.append(f.fileFieldName, r);
    const b = this.dom.querySelectorAll("input, select, textarea");
    for (let y = 0; y < b.length; y++) {
      const A = b[y];
      !A.name || A.name === f.idsFieldName || A.type === "file" || (A.type === "checkbox" || A.type === "radio") && !A.checked || c.append(A.name, A.value);
    }
    const n = new XMLHttpRequest();
    f.uploadedFiles.set(_, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: n
    }), n.upload.addEventListener("progress", function(y) {
      if (y.lengthComputable) {
        const A = Math.round(y.loaded / y.total * 100);
        if (h) {
          const C = h.querySelector("[data-ln-progress]");
          C && C.setAttribute("data-ln-progress", String(A)), at(h, { sizeText: A + "%" });
        }
        q(f.dom, "ln-upload:progress", {
          localId: _,
          file: r,
          percent: A,
          loaded: y.loaded,
          total: y.total
        });
      }
    }), n.addEventListener("load", function() {
      const y = f.uploadedFiles.get(_);
      if (y && delete y.xhr, n.status >= 200 && n.status < 300) {
        let A;
        try {
          A = JSON.parse(n.responseText);
        } catch (S) {
          m(f.dict.error || "Error", n.status, S);
          return;
        }
        const C = A.id || A.serverId;
        if (h) {
          h.removeAttribute("data-ln-upload-state"), C && h.setAttribute("data-ln-upload-id", String(C)), at(h, {
            sizeText: o(A.size || r.size, f.locale, f.dict),
            uploading: !1
          });
          const S = h.querySelector('[data-ln-upload-action="remove"]');
          S && (S.disabled = !1);
        }
        y && (y.serverId = C, y.size = A.size || r.size, y.name = A.name || r.name), f._syncHiddenInputs(), q(f.dom, "ln-upload:uploaded", {
          localId: _,
          serverId: C,
          name: A.name || r.name,
          size: A.size || r.size,
          response: A
        });
      } else {
        let A = "";
        try {
          A = JSON.parse(n.responseText).message || "";
        } catch {
        }
        m(A, n.status, null);
      }
    }), n.addEventListener("error", function() {
      const y = f.uploadedFiles.get(_);
      y && delete y.xhr, m("", 0, null);
    });
    function m(y, A, C) {
      if (h) {
        h.setAttribute("data-ln-upload-state", "error"), at(h, {
          sizeText: f.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const S = h.querySelector('[data-ln-upload-action="remove"]');
        S && (S.disabled = !1);
      }
      q(f.dom, "ln-upload:error", {
        file: r,
        message: y,
        status: A,
        error: C
      });
    }
    f.uploadUrl ? (n.open("POST", f.uploadUrl), n.setRequestHeader("X-CSRF-TOKEN", d()), n.setRequestHeader("X-Requested-With", "XMLHttpRequest"), n.setRequestHeader("Accept", "application/json"), n.send(c)) : console.warn("[ln-upload] No upload URL configured (missing data-ln-upload)");
  }, a.prototype.remove = function(r) {
    const f = this;
    let _ = null, g = null;
    if (f.uploadedFiles.has(r))
      _ = r, g = f.uploadedFiles.get(r);
    else
      for (const [n, m] of f.uploadedFiles)
        if (String(m.serverId) === String(r)) {
          _ = n, g = m;
          break;
        }
    if (!_ || !g || W(f.dom, "ln-upload:before-remove", {
      localId: _,
      serverId: g.serverId
    }).defaultPrevented) return;
    const c = f.list ? f.list.querySelector('[data-ln-upload-local-id="' + _ + '"]') : null;
    if (g.xhr && typeof g.xhr.abort == "function" && g.xhr.abort(), !g.serverId) {
      c && c.remove(), f.uploadedFiles.delete(_), f._syncHiddenInputs(), q(f.dom, "ln-upload:removed", { localId: _, serverId: null });
      return;
    }
    let b = null;
    if (f.deleteUrlPattern ? b = f.deleteUrlPattern.replace("{id}", encodeURIComponent(g.serverId)) : f.uploadUrl && f.uploadUrl.includes("{id}") && (b = f.uploadUrl.replace("{id}", encodeURIComponent(g.serverId))), !b) {
      c && c.remove(), f.uploadedFiles.delete(_), f._syncHiddenInputs(), q(f.dom, "ln-upload:removed", { localId: _, serverId: g.serverId });
      return;
    }
    c && (c.setAttribute("data-ln-upload-state", "deleting"), at(c, { deleting: !0 })), fetch(b, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": d(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(n) {
      n.ok ? (c && c.remove(), f.uploadedFiles.delete(_), f._syncHiddenInputs(), q(f.dom, "ln-upload:removed", {
        localId: _,
        serverId: g.serverId
      })) : (c && (c.removeAttribute("data-ln-upload-state"), at(c, { deleting: !1 })), q(f.dom, "ln-upload:error", {
        file: g,
        message: "",
        status: n.status
      }));
    }).catch(function(n) {
      c && (c.removeAttribute("data-ln-upload-state"), at(c, { deleting: !1 })), q(f.dom, "ln-upload:error", {
        file: g,
        message: "",
        status: 0,
        error: n
      });
    });
  }, a.prototype.clear = function() {
    const r = this;
    if (!W(r.dom, "ln-upload:before-clear", {}).defaultPrevented) {
      for (const [, _] of this.uploadedFiles)
        if (_.xhr && typeof _.xhr.abort == "function" && _.xhr.abort(), _.serverId) {
          let g = null;
          r.deleteUrlPattern ? g = r.deleteUrlPattern.replace("{id}", encodeURIComponent(_.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (g = r.uploadUrl.replace("{id}", encodeURIComponent(_.serverId))), g && fetch(g, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": d(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      r.uploadedFiles.clear(), r.list && (r.list.innerHTML = ""), r._syncHiddenInputs(), q(r.dom, "ln-upload:cleared", {});
    }
  }, a.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return r.serverId;
    }).filter(Boolean);
  }, a.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return {
        serverId: r.serverId,
        name: r.name,
        size: r.size
      };
    });
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, r] of this.uploadedFiles)
        r.xhr && typeof r.xhr.abort == "function" && r.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, U(t, e, a, "ln-upload", {
    attributes: u
  });
})();
function Ji(t, e) {
  if (t.length !== 1) return t;
  const i = t.charCodeAt(0);
  if (i >= 65 && i <= 90) {
    const s = ((i - 65 + e) % 26 + 26) % 26;
    return String.fromCharCode(65 + s);
  }
  if (i >= 97 && i <= 122) {
    const s = ((i - 97 + e) % 26 + 26) % 26;
    return String.fromCharCode(97 + s);
  }
  if (i >= 48 && i <= 57) {
    const s = ((i - 48 + e) % 10 + 10) % 10;
    return String.fromCharCode(48 + s);
  }
  return t;
}
function Yi(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const i = new TextEncoder().encode(e);
    let s = "";
    const u = i.length;
    for (let l = 0; l < u; l++)
      s += String.fromCharCode(i[l]);
    return btoa(s);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Zi(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const i = atob(e), s = new Uint8Array(i.length);
      for (let u = 0; u < i.length; u++)
        s[u] = i.charCodeAt(u);
      return new TextDecoder().decode(s);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function tr(t, e) {
  const i = String(e || "ln-ashlar");
  let s;
  typeof TextEncoder < "u" ? s = new TextEncoder().encode(i) : typeof Buffer < "u" ? s = Buffer.from(i, "utf-8") : s = [108, 110];
  const u = s.length || 1, l = new Uint8Array(t.length);
  for (let o = 0; o < t.length; o++)
    l[o] = t[o] ^ s[o % u];
  return l;
}
function er(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  const i = String(t);
  let s;
  if (typeof TextEncoder < "u")
    s = new TextEncoder().encode(i);
  else if (typeof Buffer < "u")
    s = Buffer.from(i, "utf-8");
  else
    return "";
  const u = tr(s, e);
  let l = "";
  for (let o = 0; o < u.length; o++)
    l += String.fromCharCode(u[o]);
  return typeof btoa < "u" ? btoa(l) : typeof Buffer < "u" ? Buffer.from(u).toString("base64") : "";
}
function nr(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  try {
    const i = String(t).trim();
    let s = "";
    if (typeof atob < "u")
      s = atob(i);
    else if (typeof Buffer < "u")
      s = Buffer.from(i, "base64").toString("binary");
    else
      return t;
    const u = new Uint8Array(s.length);
    for (let o = 0; o < s.length; o++)
      u[o] = s.charCodeAt(o);
    const l = tr(u, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(l);
    if (typeof Buffer < "u")
      return Buffer.from(l).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function ir(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ln-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), i = e === "xor" || e === "base64" ? e : "rot", s = Number(t.shift) || 13, u = t.key || "ln-ashlar";
    return { codec: i, shift: s, key: u };
  }
  return { codec: "rot", shift: 13, key: "ln-ashlar" };
}
function no(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const i = ir(e);
  return i.codec === "base64" ? Yi(t) : i.codec === "xor" ? er(t, i.key) : t.replace(/[a-zA-Z0-9]/g, (s) => Ji(s, i.shift));
}
function Oe(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const i = ir(e);
  return i.codec === "base64" ? Zi(t) : i.codec === "xor" ? nr(t, i.key) : t.replace(/[a-zA-Z0-9]/g, (s) => Ji(s, -i.shift));
}
(function() {
  const t = "data-ln-obfuscator", e = "lnObfuscator";
  if (window[e] !== void 0) return;
  function i(o) {
    const d = o[e];
    d && d.deobfuscate();
  }
  const s = {
    "data-ln-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: i, description: "Codec used to deobfuscate text or links" },
    "data-ln-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: i, description: "Explicit codec override attribute" },
    "data-ln-obfuscator-key": { type: "string", effect: i, description: "Encryption or masking key for XOR codec" }
  };
  function u(o) {
    return o[e] ? o[e] : (o[e] = this, this.dom = o, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  u.prototype.deobfuscate = function() {
    const o = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && o && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((n) => !this.dom.contains(n.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const n = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(m) {
          return m.parentElement && m.parentElement.hasAttribute("data-ln-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; n.nextNode(); )
        this._originalTextNodes.push({
          node: n.currentNode,
          raw: n.currentNode.nodeValue
        });
    }
    const a = this.dom.getAttribute(t), r = parseInt(a, 10), f = isNaN(r) ? 13 : r, _ = (this.dom.getAttribute("data-ln-obfuscator-codec") || "").toLowerCase().trim(), g = this.dom.getAttribute("data-ln-obfuscator-key");
    let h = "rot";
    _ === "xor" || _ === "base64" ? h = _ : g && (h = "xor");
    const c = g || "ln-ashlar", b = { codec: h, shift: f, key: c };
    if (this._originalTextNodes)
      for (let n = 0; n < this._originalTextNodes.length; n++) {
        const m = this._originalTextNodes[n];
        m.node && m.raw && m.raw.length > 0 && (m.node.nodeValue = Oe(m.raw, b));
      }
    if (o && this._originalHref) {
      const n = Oe(this._originalHref, b);
      this.dom.setAttribute("href", n);
    }
    q(this.dom, "ln-obfuscator:deobfuscated", {
      target: this.dom,
      codec: h,
      shift: f,
      key: h === "xor" ? c : null
    });
  }, u.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let o = 0; o < this._originalTextNodes.length; o++) {
          const d = this._originalTextNodes[o];
          d.node && d.raw && (d.node.nodeValue = d.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const l = U(t, e, u, "ln-obfuscator", {
    attributes: s
  });
  l.obfuscate = no, l.deobfuscate = Oe, l.utf8ToBase64 = Yi, l.base64ToUtf8 = Zi, l.xorObfuscate = er, l.xorDeobfuscate = nr;
})();
(function() {
  const t = "a[href], area[href]", e = "lnExternalLinks";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ln-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ln-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function s(d) {
    return d.isContentEditable ? !1 : (d.protocol === "http:" || d.protocol === "https:") && d.hostname !== window.location.hostname;
  }
  function u(d) {
    return ((d.closest("[data-ln-external-links-label]") || document.documentElement).getAttribute("data-ln-external-links-label") || "").trim() || i["data-ln-external-links-label"].fallback;
  }
  function l(d) {
    return this.dom = d, this._added = null, this.sync(), this;
  }
  l.prototype.sync = function() {
    const d = s(this.dom);
    d && !this._added ? this._decorate() : !d && this._added && this._restore();
  }, l.prototype._decorate = function() {
    const d = this.dom;
    if (d.getAttribute("data-ln-external-link") === "processed") return;
    const a = ["noopener", "noreferrer"].filter((f) => !d.relList.contains(f)), r = document.createElement("span");
    r.setAttribute("data-ln-external-links-hint", ""), r.textContent = u(d), this._added = { target: d.getAttribute("target"), rel: a, hint: r }, d.target = "_blank", d.relList.add(...a), d.appendChild(r), d.setAttribute("data-ln-external-link", "processed"), q(d, "ln-external-links:processed", {
      link: d,
      href: d.href
    });
  }, l.prototype._restore = function() {
    const d = this.dom, a = this._added;
    a && (this._added = null, a.hint.remove(), a.target === null ? d.removeAttribute("target") : d.setAttribute("target", a.target), d.relList.remove(...a.rel), d.relList.length || d.removeAttribute("rel"), d.removeAttribute("data-ln-external-link"));
  }, l.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const o = U(t, e, l, "ln-external-links", {
    attributes: i,
    onAttributeChange: function(d) {
      d[e].sync();
    }
  });
  o.process = function(d) {
    const a = d || document.body;
    o(a);
    for (const r of a.querySelectorAll(t)) r[e].sync();
  }, jt(), document.addEventListener("ln-core:locale-change", function() {
    for (const d of document.querySelectorAll("[data-ln-external-links-hint]"))
      d.textContent = u(d.parentElement);
  }), bt(function() {
    document.body.addEventListener("click", function(d) {
      const a = d.target.closest("a, area");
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
  let i = null;
  function s() {
    i = document.createElement("div"), i.className = "ln-link-status", document.body.appendChild(i);
  }
  function u(m) {
    i && (i.textContent = m, i.classList.add("ln-link-status--visible"));
  }
  function l() {
    i && i.classList.remove("ln-link-status--visible");
  }
  function o(m, y) {
    if (y.target.closest("a, button, input, select, textarea")) return;
    const A = m.querySelector("a");
    if (!A) return;
    const C = A.getAttribute("href");
    if (!C) return;
    if (y.ctrlKey || y.metaKey || y.button === 1) {
      window.open(C, "_blank", "noopener,noreferrer");
      return;
    }
    W(m, "ln-link:navigate", { target: m, href: C, link: A }).defaultPrevented || A.click();
  }
  function d(m) {
    const y = m.querySelector("a");
    if (!y) return;
    const A = y.getAttribute("href");
    A && u(A);
  }
  function a() {
    l();
  }
  function r(m) {
    m[e + "Row"] || !m.querySelector("a") || (m[e + "Row"] = !0, m._lnLinkClick = function(A) {
      o(m, A);
    }, m._lnLinkEnter = function() {
      d(m);
    }, m.addEventListener("click", m._lnLinkClick), m.addEventListener("mouseenter", m._lnLinkEnter), m.addEventListener("mouseleave", a));
  }
  function f(m) {
    m[e + "Row"] && (m._lnLinkClick && m.removeEventListener("click", m._lnLinkClick), m._lnLinkEnter && m.removeEventListener("mouseenter", m._lnLinkEnter), m.removeEventListener("mouseleave", a), delete m._lnLinkClick, delete m._lnLinkEnter, delete m[e + "Row"]);
  }
  function _(m) {
    if (!m[e + "Init"]) return;
    const y = m.tagName;
    if (y === "TABLE" || y === "TBODY") {
      const A = y === "TABLE" && m.querySelector("tbody") || m;
      for (const C of A.querySelectorAll("tr"))
        f(C);
    } else
      f(m);
    delete m[e + "Init"];
  }
  function g(m) {
    if (m[e + "Init"]) return;
    m[e + "Init"] = !0;
    const y = m.tagName;
    if (y === "TABLE" || y === "TBODY") {
      const A = y === "TABLE" && m.querySelector("tbody") || m;
      for (const C of A.querySelectorAll("tr"))
        r(C);
    } else
      r(m);
  }
  function h(m) {
    m.hasAttribute && m.hasAttribute(t) && g(m);
    const y = m.querySelectorAll ? m.querySelectorAll("[" + t + "]") : [];
    for (const A of y)
      g(A);
  }
  function c() {
    bt(function() {
      gn({
        query: "[" + t + "]",
        onInit: function(m) {
          h(m);
        },
        onSubtreeChange: function(m, y) {
          for (let A = 0; A < y.addedNodes.length; A++) {
            const C = y.addedNodes[A];
            if (C.nodeType === 1) {
              if (C.tagName === "TR")
                r(C);
              else if (C.querySelectorAll) {
                const S = C.querySelectorAll("tr");
                for (let v = 0; v < S.length; v++)
                  r(S[v]);
              }
            }
          }
        }
      }), oe([t], function(m) {
        m.hasAttribute && m.hasAttribute(t) ? h(m) : _(m);
      });
    }, "ln-link");
  }
  function b(m) {
    h(m);
  }
  window[e] = { init: b, destroy: _ };
  function n() {
    s(), c(), b(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", n) : n();
})();
(function() {
  const t = "data-ln-scroll", e = "lnScroll";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-scroll": { effect: null, type: "string", description: "Target element ID or CSS selector to scroll into view" },
    "data-ln-scroll-behavior": { effect: null, type: "enum", values: ["smooth", "auto"], fallback: "smooth", description: "Scroll animation behavior transition" },
    "data-ln-scroll-block": { effect: null, type: "enum", values: ["start", "center", "end", "nearest"], fallback: "start", description: "Vertical alignment positioning of scrolled target" },
    "data-ln-scroll-set": { effect: null, type: "string", description: "Optional state attribute assignment on target after scroll (e.g. data-ln-toggle=open)" },
    "data-ln-scroll-focus": { effect: null, type: "string", description: 'CSS selector of element to focus after scroll, or "false" to disable' },
    "data-ln-scroll-delay": { effect: null, type: "integer", fallback: 450, min: 0, description: "Delay in milliseconds before shifting keyboard focus" },
    "data-ln-scroll-update-hash": { effect: null, type: "boolean", fallback: !1, description: "Whether to update URL hash with target ID" }
  };
  function s(u) {
    if (u[e]) return u[e];
    if (!(!u || u.tagName !== "A" && u.tagName !== "BUTTON"))
      return u[e] = this, this.dom = u, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  s.prototype._handleClick = function(u) {
    if (this.dom.tagName === "A" && (u.ctrlKey || u.metaKey || u.shiftKey || u.altKey || u.button !== 0))
      return;
    let l = (this.dom.getAttribute("data-ln-scroll") || "").trim();
    if (l || (l = (this.dom.getAttribute("href") || "").trim()), !l || l === "#")
      return;
    !l.startsWith("#") && !l.startsWith(".") && !l.startsWith("[") && (l = "#" + l);
    let o = null;
    try {
      o = document.querySelector(l);
    } catch {
      const c = l.replace(/^#/, "");
      o = document.getElementById(c);
    }
    if (!o) return;
    u.preventDefault();
    const d = this.dom.getAttribute("data-ln-scroll-set");
    if (d) {
      const h = d.indexOf(":");
      if (h !== -1) {
        const c = d.slice(0, h).trim(), b = d.slice(h + 1).trim();
        try {
          const n = document.querySelector(c);
          n && (n.value = b, n.dispatchEvent(new Event("input", { bubbles: !0 })), n.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (W(this.dom, "ln-scroll:before-scroll", {
      target: o,
      link: this.dom,
      href: l
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ln-scroll-behavior") || "smooth", f = this.dom.getAttribute("data-ln-scroll-block") || "start";
    if (o.scrollIntoView({ behavior: r, block: f }), Ct(this.dom, "data-ln-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", l);
      } catch {
      }
    const g = this.dom.getAttribute("data-ln-scroll-focus");
    if (g !== "false" && g !== "0") {
      const h = parseInt(this.dom.getAttribute("data-ln-scroll-delay"), 10), c = isNaN(h) ? 450 : h;
      window.setTimeout(function() {
        let b = null;
        if (g && g !== "true" && g !== "1")
          try {
            b = document.querySelector(g);
          } catch {
          }
        b || (b = o.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !b && o.getAttribute("tabindex") !== null && (b = o), b && typeof b.focus == "function" && b.focus({ preventScroll: !0 });
      }, c);
    }
    q(this.dom, "ln-scroll:scrolled", {
      target: o,
      link: this.dom,
      href: l
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, U(t, e, s, "ln-scroll", {
    attributes: i
  });
})();
function io(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let i = t.length - 1; i >= 0; i--)
    if (t[i].inZone) return t[i].id;
  return "";
}
function ro(t) {
  if (!t || t.charAt(0) !== "#" || t.length < 2) return "";
  try {
    return decodeURIComponent(t.slice(1));
  } catch {
    return t.slice(1);
  }
}
(function() {
  const t = "data-ln-scrollspy", e = "lnScrollspy", i = "location";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-scrollspy": { effect: d, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, u = "0px 0px -60% 0px";
  function l(a) {
    this.dom = a, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = a.getAttribute(t) || "";
    const r = a.querySelectorAll('a[href^="#"]');
    for (let _ = 0; _ < r.length; _++) {
      const g = ro(r[_].getAttribute("href")), h = g ? document.getElementById(g) : null;
      h && (this._links.has(g) || (this._links.set(g, []), this._sections.push(h), this._geometry.set(g, { inZone: !1, fullyVisible: !1 })), this._links.get(g).push(r[_]));
    }
    if (this._sections.sort(function(_, g) {
      return _.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), o(this, this._committed, !0), !this._sections.length) return this;
    const f = this;
    this._zone = new IntersectionObserver(function(_) {
      for (let g = 0; g < _.length; g++)
        f._geometry.get(_[g].target.id).inZone = _[g].isIntersecting;
      f._update();
    }, { rootMargin: u, threshold: 0 }), this._end = new IntersectionObserver(function(_) {
      for (let g = 0; g < _.length; g++)
        f._geometry.get(_[g].target.id).fullyVisible = _[g].intersectionRatio >= 0.98;
      f._update();
    }, { threshold: [0.98, 1] });
    for (let _ = 0; _ < this._sections.length; _++) this._zone.observe(this._sections[_]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  l.prototype._update = function() {
    const a = this, r = io(this._sections.map(function(f) {
      const _ = a._geometry.get(f.id);
      return { id: f.id, inZone: _.inZone, fullyVisible: _.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, l.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), o(this, this._committed, !1), delete this.dom[e]);
  };
  function o(a, r, f) {
    const _ = r ? a._links.get(r) : null;
    if (_)
      for (let g = 0; g < _.length; g++)
        f ? _[g].setAttribute("aria-current", i) : _[g].removeAttribute("aria-current");
  }
  function d(a) {
    const r = a[e];
    if (!r) return;
    const f = r._committed, _ = a.getAttribute(t) || "";
    if (_ === f) return;
    if (W(a, "ln-scrollspy:before-change", { from: f, to: _ }).defaultPrevented) {
      a.setAttribute(t, f);
      return;
    }
    o(r, f, !1), o(r, _, !0), r._committed = _;
    const h = _ ? r._links.get(_) : null;
    q(a, "ln-scrollspy:change", { from: f, to: _, link: h ? h[0] : null });
  }
  U(t, e, l, "ln-scrollspy", {
    attributes: s
  });
})();
function oo(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function so(t, e, i, s) {
  const l = t != null && String(t).trim() !== "" ? String(t).trim() : bn(String(e || ""), i, s);
  if (!/^-?\d+(\.\d+)?$/.test(l)) return null;
  const o = l.indexOf(".");
  return {
    value: parseFloat(l),
    decimals: o === -1 ? 0 : l.length - o - 1
  };
}
function ao(t, e, i) {
  const s = Math.pow(10, i);
  return Math.round(t * oo(e) * s) / s;
}
(function() {
  const t = "data-ln-count", e = "lnCount";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-count": { effect: c, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ln-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, s = Q(i), u = /* @__PURE__ */ new Set();
  let l = null;
  function o(b) {
    for (let n = 0; n < b.length; n++) {
      const m = b[n];
      if (!m.isIntersecting) continue;
      const y = m.target[e];
      a(y, m.target), y && y._run();
    }
  }
  function d(b) {
    l || (l = new IntersectionObserver(o, { threshold: 0.4 })), u.add(b), l.observe(b.dom);
  }
  function a(b, n) {
    b && u.delete(b), l && l.unobserve(n), l && u.size === 0 && (l.disconnect(), l = null);
  }
  function r(b) {
    return b.getAttribute(t) === "done" ? "done" : "idle";
  }
  const f = /* @__PURE__ */ new Set();
  let _ = !1;
  function g() {
    jt(), !_ && (_ = !0, document.addEventListener("ln-core:locale-change", function() {
      f.forEach(function(b) {
        b._onLocaleChange();
      });
    }));
  }
  function h(b) {
    return this.dom = b, $(this, b, s), this.isRunning = !1, this._frame = 0, this._authored = b.textContent, this._parsed = this._target(), this._committed = r(b), f.add(this), g(), this._committed === "idle" && this._arm(), this;
  }
  h.prototype._target = function() {
    const b = this.dom.getAttribute("value") || this.dom.getAttribute("data-ln-value"), n = ie(X(this.dom));
    return so(b, this._authored, n.groupSep, n.decimalSep);
  }, h.prototype._onLocaleChange = function() {
    const b = this._target() || this._parsed;
    if (!b) return;
    this._parsed = b;
    const n = nt(b.value, X(this.dom), { maxDecimals: b.decimals });
    this._authored = n, this.isRunning || (this.dom.textContent = n);
  }, h.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const b = this._target();
      b && (this._parsed = b);
    }
    d(this);
  }, h.prototype._run = function() {
    const b = this.dom, n = this._target() || this._parsed;
    if (!n) {
      b.setAttribute(t, "done");
      return;
    }
    if (this._parsed = n, W(b, "ln-count:before-start", { value: n.value }).defaultPrevented || ne() || !(this.duration > 0)) {
      b.setAttribute(t, "done");
      return;
    }
    const y = this, A = this.duration, C = performance.now();
    this.isRunning = !0, q(b, "ln-count:start", { value: n.value });
    function S(v) {
      if (!document.body.contains(b)) {
        y.isRunning = !1, y._frame = 0;
        return;
      }
      const T = (v - C) / A;
      if (T >= 1) {
        y._frame = 0, b.setAttribute(t, "done");
        return;
      }
      b.textContent = nt(ao(n.value, T, n.decimals), X(b), { maxDecimals: n.decimals }), y._frame = requestAnimationFrame(S);
    }
    this._frame = requestAnimationFrame(S);
  }, h.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, h.prototype.destroy = function() {
    this.dom[e] && (f.delete(this), this._stop(), a(this, this.dom), delete this.dom[e]);
  };
  function c(b) {
    const n = b[e];
    if (!n) return;
    const m = r(b);
    if (m === n._committed) return;
    if (n._committed = m, m === "idle") {
      n._arm();
      return;
    }
    a(n, b), n._stop(), b.textContent = n._authored;
    const y = n._target();
    q(b, "ln-count:done", { value: y ? y.value : null });
  }
  U(t, e, h, "ln-count", {
    attributes: i
  });
})();
function lo(t, e, i) {
  return e <= 0 || t < i ? "shown" : "idle";
}
function co(t, e, i) {
  return Math.min(Math.max(0, t) * e, i);
}
(function() {
  const t = "data-ln-reveal", e = "lnReveal";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-reveal": { effect: c, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, s = 700, u = "cubic-bezier(0.2, 0.7, 0.2, 1)", l = 90, o = 450, d = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], a = /* @__PURE__ */ new Set();
  let r = null;
  function f(b) {
    let n = 0;
    for (let m = 0; m < b.length; m++) {
      const y = b[m], A = y.target[e];
      if (A) {
        if (A._committed === "auto") {
          const C = y.boundingClientRect, S = lo(C.top, C.bottom, window.innerHeight);
          S === "shown" && g(A), A._quiet = S === "shown", y.target.setAttribute(t, S);
          continue;
        }
        y.isIntersecting && (A._delay = co(n++, l, o), y.target.setAttribute(t, "shown"));
      }
    }
  }
  function _(b) {
    r || (r = new IntersectionObserver(f, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), a.add(b), r.observe(b.dom);
  }
  function g(b) {
    a.delete(b) && (r && r.unobserve(b.dom), r && a.size === 0 && (r.disconnect(), r = null));
  }
  function h(b) {
    this.dom = b, this._animation = null, this._delay = 0, this._quiet = !1;
    const n = b.getAttribute(t);
    return this._committed = n === "idle" || n === "shown" ? n : "auto", ne() && this._committed !== "shown" ? (this._committed = "shown", b.setAttribute(t, "shown"), this) : (this._committed !== "shown" && _(this), this);
  }
  h.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ne()) return;
    const b = this;
    this._animation = this.dom.animate(d, {
      duration: s,
      delay: this._delay,
      easing: u,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      b._animation = null;
    };
  }, h.prototype.destroy = function() {
    this.dom[e] && (g(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function c(b) {
    const n = b[e];
    if (!n) return;
    const m = b.getAttribute(t) === "idle" ? "idle" : "shown";
    if (m === n._committed) return;
    if (m === "idle") {
      n._animation && n._animation.cancel(), n._animation = null, n._committed = "idle", _(n);
      return;
    }
    if (n._quiet) {
      n._quiet = !1, n._committed = "shown";
      return;
    }
    if (W(b, "ln-reveal:before-show", { target: b }).defaultPrevented) {
      b.setAttribute(t, "idle");
      return;
    }
    g(n), n._committed = "shown", n._play(), n._delay = 0, q(b, "ln-reveal:show", { target: b });
  }
  U(t, e, h, "ln-reveal", {
    attributes: i
  });
})();
function uo(t, e, i) {
  const s = t.index;
  if (t.phase === "hold")
    return { state: { index: s, chars: t.chars, phase: "erase" }, wait: i.erase };
  if (t.phase === "erase") {
    const l = t.chars - 1;
    return l <= 0 ? { state: { index: (s + 1) % e.length, chars: 0, phase: "type" }, wait: i.gap } : { state: { index: s, chars: l, phase: "erase" }, wait: i.erase };
  }
  const u = t.chars + 1;
  return u >= e[s] ? { state: { index: s, chars: e[s], phase: "hold" }, wait: i.hold } : { state: { index: s, chars: u, phase: "type" }, wait: i.type };
}
function fo(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ln-typewriter", e = "lnTypewriter";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-typewriter": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ln-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ln-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, s = Q(i), u = 350, l = 300;
  function o(a) {
    this.dom = a, $(this, a, s), this._items = [];
    for (let f = 0; f < a.children.length; f++)
      a.children[f].tagName === "LI" && this._items.push(a.children[f]);
    if (this._texts = this._items.map(function(f) {
      return f.textContent;
    }), this._lengths = this._texts.map(function(f) {
      return Array.from(f).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || ne(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(f) {
      f.type === "focusout" && a.contains(f.relatedTarget) || (r._held = !1);
    }, a.addEventListener("pointerenter", this._onHold), a.addEventListener("pointerleave", this._onRelease), a.addEventListener("focusin", this._onHold), a.addEventListener("focusout", this._onRelease), this._committed = a.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (a.getAttribute(t) !== "running" && a.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  o.prototype._timing = function() {
    const a = this.speed;
    return { type: a, erase: Math.round(a / 2), hold: this.hold, gap: u };
  }, o.prototype._render = function() {
    const a = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const f = this._items[r];
      r === a.index ? (f.removeAttribute("hidden"), f.textContent = fo(this._texts[r], a.chars)) : (f.setAttribute("hidden", ""), f.textContent = this._texts[r]);
    }
  }, o.prototype._schedule = function(a) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, a);
  }, o.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(l);
      return;
    }
    const a = uo(this._state, this._lengths, this._timing());
    this._state = a.state, this._render(), this._schedule(a.wait);
  }, o.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const a = this._state.index;
    this._state = { index: a, chars: this._lengths[a], phase: "hold" }, this._render();
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let a = 0; a < this._items.length; a++)
          this._items[a].removeAttribute("hidden"), this._items[a].textContent = this._texts[a];
      }
      delete this.dom[e];
    }
  };
  function d(a) {
    const r = a[e];
    if (!r || r._inert) return;
    const f = r._committed, _ = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (_ === f) return;
    const g = _ === "paused";
    if ((g ? W(a, "ln-typewriter:before-pause", { index: r._state.index }) : W(a, "ln-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      a.setAttribute(t, f);
      return;
    }
    r._committed = _, r._complete(), g ? q(a, "ln-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(a, "ln-typewriter:resume", { index: r._state.index }));
  }
  U(t, e, o, "ln-typewriter", {
    attributes: i
  });
})();
function ho(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ln-marquee", e = "lnMarquee", i = "data-ln-marquee-clone";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-marquee": { effect: l, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function u(o) {
    this.dom = o, this._originals = [];
    for (let a = 0; a < o.children.length; a++)
      o.children[a].tagName === "LI" && this._originals.push(o.children[a]);
    if (this._clones = [], this._inert = !this._originals.length || !o.parentElement || ne(), this._inert) return this;
    this._committed = o.getAttribute(t) === "paused" ? "paused" : "running";
    const d = this;
    return this._resize = new ResizeObserver(function() {
      d._fill();
    }), this._resize.observe(o.parentElement), this;
  }
  u.prototype._fill = function() {
    const o = 1 + this._clones.length / this._originals.length, d = this.dom.scrollWidth / o, a = ho(d, this.dom.parentElement.clientWidth);
    for (let r = o; r < a; r++)
      for (let f = 0; f < this._originals.length; f++) {
        const _ = this._originals[f].cloneNode(!0);
        _.setAttribute(i, ""), _.setAttribute("aria-hidden", "true"), _.setAttribute("inert", "");
        const g = _.querySelectorAll("[id]");
        for (let h = 0; h < g.length; h++) g[h].removeAttribute("id");
        _.removeAttribute("id"), this.dom.appendChild(_), this._clones.push(_);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, u.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let o = 0; o < this._clones.length; o++) this._clones[o].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function l(o) {
    const d = o[e];
    if (!d || d._inert) return;
    const a = d._committed, r = o.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === a) return;
    const f = r === "paused";
    if ((f ? W(o, "ln-marquee:before-pause", { target: o }) : W(o, "ln-marquee:before-resume", { target: o })).defaultPrevented) {
      o.setAttribute(t, a);
      return;
    }
    d._committed = r, f ? q(o, "ln-marquee:pause", { target: o }) : q(o, "ln-marquee:resume", { target: o });
  }
  U(t, e, u, "ln-marquee", {
    attributes: s
  });
})();
const Jt = ["Ctrl", "Alt", "Shift", "Meta"], po = {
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
function rr(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const i = po[e.toLowerCase()];
  return i || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function or(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const i = e.split("+"), s = /* @__PURE__ */ new Set();
  let u = "";
  for (let o = 0; o < i.length; o++) {
    const d = rr(i[o]);
    if (!d) return "";
    if (Jt.indexOf(d) !== -1) {
      s.add(d);
      continue;
    }
    if (u) return "";
    u = d;
  }
  if (!u) return "";
  const l = [];
  for (let o = 0; o < Jt.length; o++)
    s.has(Jt[o]) && l.push(Jt[o]);
  return l.push(u), l.join("+");
}
function mo(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const i = e.split(/[\s,]+/), s = [];
  for (let u = 0; u < i.length; u++) {
    const l = or(i[u]);
    l && s.indexOf(l) === -1 && s.push(l);
  }
  return s;
}
function go(t, e) {
  const i = String(e || "").trim();
  if (!i || /[\s,]/.test(i)) return "";
  const s = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(s) ? "" : or(s ? s + "+" + i : i);
}
function _o(t) {
  if (!t) return "";
  const e = rr(t.key);
  if (!e || Jt.indexOf(e) !== -1) return "";
  const i = [];
  return t.ctrlKey && i.push("Ctrl"), t.altKey && i.push("Alt"), t.shiftKey && i.push("Shift"), t.metaKey && i.push("Meta"), i.push(e), i.join("+");
}
function bo(t) {
  if (!t || !t.tagName) return null;
  const e = String(t.tagName).toLowerCase();
  if (e === "button" || e === "a" && t.hasAttribute && t.hasAttribute("href")) return "click";
  if (e === "input" || e === "textarea" || e === "select" || t.isContentEditable) return "focus";
  if (t.hasAttribute && t.hasAttribute("contenteditable")) {
    const i = t.getAttribute("contenteditable");
    if (i === "" || String(i).toLowerCase() !== "false") return "focus";
  }
  return null;
}
function yo(t, e, i, s) {
  if (!t || !e || i !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const u = String(e.tagName || "").toLowerCase();
  return u === "button" ? s === "Enter" || s === "Space" : u === "a" && e.hasAttribute && e.hasAttribute("href") && s === "Enter";
}
(function() {
  const t = "data-ln-key", e = "lnKey", i = "data-ln-key-target", s = "data-ln-key-allow-input", u = "data-ln-key-modifier", l = "data-ln-key-for", o = "lnKeyFor";
  if (window[e] !== void 0) return;
  function d(y) {
    const A = y[e];
    if (A) {
      if (!y.hasAttribute(t)) {
        A.destroy();
        return;
      }
      A.sync();
    }
  }
  function a(y) {
    const A = y[o];
    A && !y.hasAttribute(l) && A.destroy();
  }
  const r = {
    "data-ln-key": { type: "string", effect: d, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ln-key-target": { type: "string", effect: d, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ln-key-allow-input": { type: "boolean", effect: d, description: "Permits shortcut execution even when focused inside an editable input" }
  }, f = {
    "data-ln-key-for": { type: "string", effect: a, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ln-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ln-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, _ = /* @__PURE__ */ new Set();
  let g = null;
  function h() {
    g || (g = function(y) {
      if (y.defaultPrevented || y.isComposing || y.repeat) return;
      const A = _o(y);
      if (!A) return;
      const C = gr(y.target), S = document.querySelectorAll("[" + t + "], [" + l + "]");
      let v = null, T = !1, p = !1;
      for (let L = 0; L < S.length; L++) {
        const k = S[L], x = k[e] || k[o];
        if (!x || !x.matches(A) || C && !x.allowsInput()) continue;
        const R = x.resolveTarget(), D = bo(R);
        if (!(!D || !_r(R, D))) {
          if (yo(y, R, D, A)) {
            p = !0;
            continue;
          }
          v ? T = !0 : v = { host: k, target: R, action: D };
        }
      }
      if (p || !v) return;
      T && console.warn('[ln-key] Duplicate active shortcut "' + A + '"; first DOM match wins.');
      const w = {
        source: v.host,
        target: v.target,
        action: v.action,
        key: A,
        event: y
      };
      W(v.host, "ln-key:before-trigger", w).defaultPrevented || (y.preventDefault(), v.target[v.action](), q(v.host, "ln-key:trigger", w));
    }, document.addEventListener("keydown", g));
  }
  function c() {
    _.size > 0 || !g || (document.removeEventListener("keydown", g), g = null);
  }
  function b(y) {
    return this.dom = y, this.shortcuts = [], _.add(this), this.sync(), h(), this;
  }
  b.prototype.sync = function() {
    this.shortcuts = mo(this.dom.getAttribute(t));
  }, b.prototype.matches = function(y) {
    return this.shortcuts.indexOf(y) !== -1;
  }, b.prototype.allowsInput = function() {
    return this.dom.hasAttribute(s);
  }, b.prototype.resolveTarget = function() {
    const y = this.dom.getAttribute(i);
    return y ? m(y, i) : this.dom;
  }, b.prototype.destroy = function() {
    this.dom[e] && (_.delete(this), delete this.dom[e], c());
  };
  function n(y) {
    return this.dom = y, _.add(this), h(), this;
  }
  n.prototype._modifierContext = function() {
    return this.dom.closest("[" + u + "], [data-ln-key-map]");
  }, n.prototype.shortcut = function() {
    const y = this._modifierContext(), A = y && (y.getAttribute(u) || y.getAttribute("data-ln-key-map")) || "";
    return go(A, this.dom.textContent);
  }, n.prototype.matches = function(y) {
    return this.shortcut() === y;
  }, n.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(s)) return !0;
    const y = this._modifierContext();
    return !!(y && y.hasAttribute(s));
  }, n.prototype.resolveTarget = function() {
    return m(this.dom.getAttribute(l), l);
  }, n.prototype.destroy = function() {
    this.dom[o] && (_.delete(this), delete this.dom[o], c());
  };
  function m(y, A) {
    if (!y) return null;
    try {
      const C = document.querySelector(y) || document.getElementById(y);
      return C || console.warn("[ln-key] Target not found for " + A + ' selector or ID "' + y + '".'), C;
    } catch {
      const S = document.getElementById(y);
      return S || (console.warn("[ln-key] Invalid " + A + ' selector "' + y + '".'), null);
    }
  }
  U(t, e, b, "ln-key", {
    attributes: r
  }), U(l, o, n, "ln-key-for", {
    attributes: f
  });
})();
function vo(t, e, i = 100) {
  if (e != null && e !== "") {
    const s = parseFloat(String(e));
    if (!isNaN(s) && s > 0) return s;
  }
  if (t != null && t !== "") {
    const s = parseFloat(String(t));
    if (!isNaN(s) && s > 0) return s;
  }
  return i;
}
(function() {
  const t = "[data-ln-progress]", e = "lnProgress";
  if (window[e] !== void 0) return;
  function i(o) {
    const d = o[e];
    d && l.call(d);
  }
  const s = {
    "data-ln-progress": { type: "float", fallback: 0, min: 0, effect: i, description: "Current progress value" },
    "data-ln-progress-max": { type: "float", fallback: 100, min: 0, effect: i, description: "Maximum progress scale value" }
  };
  function u(o) {
    return this.dom = o, this._parentObserver = null, l.call(this), this;
  }
  u.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function l() {
    const o = this.dom.getAttribute("data-ln-progress"), d = this.dom.parentElement, a = d ? d.getAttribute("data-ln-progress-max") : null, r = this.dom.getAttribute("data-ln-progress-max"), f = vo(r, a, 100), _ = Di(o, f);
    this.dom.style.width = _.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(_.min)), this.dom.setAttribute("aria-valuemax", String(_.max)), this.dom.setAttribute("aria-valuenow", String(_.clampedValue)), q(this.dom, "ln-progress:change", {
      target: this.dom,
      value: _.value,
      max: _.max,
      percentage: _.percentage
    });
  }
  U(
    t,
    e,
    u,
    "ln-progress",
    {
      attributes: s
    }
  ), oe(["data-ln-progress-max"], function(o) {
    const d = o.querySelectorAll ? o.querySelectorAll(t) : [];
    for (let a = 0; a < d.length; a++) {
      const r = d[a][e];
      r && l.call(r);
    }
  });
})();
function wo(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let i = 0; i < t.length; i++)
    if (t[i] !== e[i]) return !0;
  return !1;
}
function Ao(t, e, i) {
  if (!e || typeof e != "object") return !0;
  const s = Object.keys(e);
  if (s.length === 0) return !0;
  for (let u = 0; u < s.length; u++) {
    const l = e[s[u]];
    let o = "";
    if (l.col !== null && l.col !== void 0 ? o = t[l.col] || "" : l.attr && i && typeof i.getAttribute == "function" && (o = i.getAttribute(l.attr) || ""), !yn(o, l.values))
      return !1;
  }
  return !0;
}
function zn(t, e, i, s) {
  if (s != null && !isNaN(s))
    return parseInt(s, 10);
  if (e && typeof e.getAttribute == "function") {
    const u = e.getAttribute("data-ln-filter-col");
    if (u !== null && !isNaN(parseInt(u, 10)))
      return parseInt(u, 10);
    if (typeof e.closest == "function") {
      const l = e.closest("th");
      if (l && typeof l.cellIndex == "number")
        return l.cellIndex;
      const o = e.closest("[data-ln-popover], [id]");
      if (o && o.id) {
        const d = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (d && typeof d.querySelector == "function") {
          const a = d.querySelector('[data-ln-popover-for="' + o.id + '"]');
          if (a && typeof a.closest == "function") {
            const r = a.closest("th");
            if (r && typeof r.cellIndex == "number")
              return r.cellIndex;
          }
        }
      }
    }
  }
  if (t && i && typeof t.querySelectorAll == "function") {
    const u = t.querySelectorAll("thead th, tr:first-child th"), l = String(i).trim().toLowerCase();
    for (let o = 0; o < u.length; o++) {
      const d = u[o], a = d.getAttribute("data-ln-table-filter-col") || d.getAttribute("data-ln-filter-col") || d.getAttribute("data-ln-filter-key") || d.getAttribute("data-ln-table-col") || d.getAttribute("data-ln-col") || d.getAttribute("data-ln-field");
      if (a && a.trim().toLowerCase() === l)
        return typeof d.cellIndex == "number" ? d.cellIndex : o;
    }
    if (e) {
      const o = e.closest ? e.closest("[data-ln-popover], [id]") : null, d = o && o.id || e.id || null;
      if (d)
        for (let a = 0; a < u.length; a++) {
          const r = u[a];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ln-popover-for="' + d + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : a;
        }
    }
    for (let o = 0; o < u.length; o++) {
      const d = u[o], r = Array.from(d.childNodes || []).filter((_) => _.nodeType === 3), f = (r.length > 0 ? r.map((_) => _.textContent.trim()).join(" ") : d.textContent || "").trim().toLowerCase();
      if (f && f === l)
        return typeof d.cellIndex == "number" ? d.cellIndex : o;
    }
  }
  return null;
}
function Eo(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const i = [];
  for (let s = 0; s < t.length; s++) {
    const u = t[s];
    !e && u.key && (e = u.key), u.checked && !u.isReset && u.value && i.push(u.value);
  }
  return { key: e, values: i };
}
function So(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Kn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ln-filter", e = "lnFilter", i = "data-ln-filter-key", s = "data-ln-filter-value", u = "data-ln-filter-hide", l = "data-ln-filter-reset", o = "data-ln-filter-col", d = "data-ln-hash", a = "data-ln-query", r = "data-ln-filter-values", f = "data-ln-filter-target", _ = /* @__PURE__ */ new WeakMap();
  if (window[e] !== void 0) return;
  const g = {
    "data-ln-filter": { prop: "targetId", type: "string", read: V, fallback: null, effect: S, description: "Target table or list element ID to filter" },
    "data-ln-hash": { type: "string", effect: S, description: "URL hash routing key for filter state persistence" },
    "data-ln-query": { type: "string", effect: S, description: "URL query parameter name for filter state synchronization" },
    "data-ln-filter-values": { type: "string", effect: S, description: "Encoded active filter values" },
    "data-ln-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ln-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ln-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ln-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ln-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-filter-target": { type: "marker", description: "Marker on target container or table observed by ln-filter" }
  }, h = Q(g);
  function c(v) {
    if (!v.hasAttribute(a)) return null;
    const T = v.getAttribute(a);
    if (T && T.trim() !== "") return T.trim();
    const p = v.getAttribute(o);
    if (p && isNaN(parseInt(p, 10))) return p.trim();
    const w = v.querySelector("[" + i + "]");
    if (w) {
      const E = w.getAttribute(i);
      if (E && E.trim() !== "") return E.trim();
    }
    return qt(v, "filter");
  }
  function b(v) {
    return v.hasAttribute(l) || !v.getAttribute(s);
  }
  function n(v) {
    const T = v.dom.querySelectorAll("[" + i + "]"), p = [];
    for (let E = 0; E < T.length; E++) {
      const L = T[E];
      p.push({
        key: L.getAttribute(i),
        value: L.getAttribute(s) || "",
        checked: L.checked,
        isReset: b(L)
      });
    }
    const w = Eo(p);
    return { key: w.key, values: w.values, targetId: v.targetId };
  }
  function m(v, T, p) {
    const w = v.querySelectorAll("[" + i + "]"), E = Array.isArray(p) && p.length > 0;
    for (let L = 0; L < w.length; L++) {
      const k = w[L];
      b(k) ? k.checked = !E : E && k.getAttribute(i) === T && p.indexOf(k.getAttribute(s)) !== -1 ? k.checked = !0 : k.checked = !1;
    }
  }
  function y(v) {
    this.dom = v, $(this, v, h);
    const T = v.getAttribute(o);
    this.colIndex = T !== null ? parseInt(T, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = At(v, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = c(v), this.queryEnabled = !!this.queryParam;
    const p = this, w = Ot(function() {
      p._destroyed || p._render();
    });
    this._queueRender = w;
    const E = Ot(function() {
      !p._destroyed && !p._delegated && p._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = E;
    function L() {
      if (!p.targetId) return;
      const x = document.getElementById(p.targetId);
      x && !x.hasAttribute(f) && x.setAttribute(f, p.targetId);
    }
    this._ensureTargetMarked = L, L(), ut(function() {
      p._destroyed || L();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (p._destroyed || !p.hashEnabled) return;
      const x = lt(p.nsKey), R = je(x);
      R && R.key && R.values.length > 0 ? m(p.dom, R.key, R.values) : m(p.dom, null, []), p._render();
    }, this._onPopState = function() {
      if (p._destroyed || !p.queryEnabled) return;
      const x = Mt(p.queryParam), R = Ge(x), D = p.dom.querySelector("[" + i + "]"), N = D ? D.getAttribute(i) : p.queryParam;
      m(p.dom, N, R), p._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let k = !1;
    if (this.hashEnabled) {
      const x = lt(this.nsKey), R = je(x);
      R && R.key && R.values.length > 0 && (m(v, R.key, R.values), ut(function() {
        p._destroyed || p._render();
      }), k = !0);
    } else if (this.queryEnabled) {
      const x = Mt(this.queryParam), R = Ge(x);
      if (R.length > 0) {
        const D = v.querySelector("[" + i + "]"), N = D ? D.getAttribute(i) : p.queryParam;
        m(v, N, R), ut(function() {
          p._destroyed || p._render();
        }), k = !0;
      }
    }
    if (!k) {
      const x = Kn(v.getAttribute(r));
      if (x.length > 0) {
        const R = v.querySelector("[" + i + "]"), D = R ? R.getAttribute(i) : null;
        D && (m(v, D, x), ut(function() {
          p._destroyed || p._render();
        }), k = !0);
      }
    }
    if (!k) {
      const x = v.querySelectorAll("[" + i + "]");
      for (let R = 0; R < x.length; R++)
        if (x[R].checked && !b(x[R])) {
          ut(function() {
            p._destroyed || p._render();
          });
          break;
        }
    }
    return this;
  }
  y.prototype._attachHandlers = function() {
    const v = this;
    this._onDomChange = function(T) {
      const p = T.target;
      if (!p || !p.hasAttribute || !p.hasAttribute(i)) return;
      const w = Array.from(v.dom.querySelectorAll("[" + i + "]"));
      if (b(p)) {
        for (let E = 0; E < w.length; E++)
          b(w[E]) || (w[E].checked = !1);
        p.checked = !0, v._queueRender();
        return;
      }
      if (p.checked) {
        for (let L = 0; L < w.length; L++)
          b(w[L]) && (w[L].checked = !1);
        let E = !1;
        for (let L = 0; L < w.length; L++)
          if (b(w[L])) {
            E = !0;
            break;
          }
        if (E) {
          let L = !0;
          for (let k = 0; k < w.length; k++)
            if (!b(w[k]) && !w[k].checked) {
              L = !1;
              break;
            }
          if (L)
            for (let k = 0; k < w.length; k++)
              b(w[k]) ? w[k].checked = !0 : w[k].checked = !1;
        }
      } else {
        let E = !1;
        for (let L = 0; L < w.length; L++)
          if (!b(w[L]) && w[L].checked) {
            E = !0;
            break;
          }
        if (!E)
          for (let L = 0; L < w.length; L++)
            b(w[L]) && (w[L].checked = !0);
      }
      v._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, y.prototype._render = function() {
    const v = this, T = n(this), p = this._lastSnapshot;
    if (!(!p || p.key !== T.key || wo(p.values, T.values))) return;
    T.key === null || T.values.length;
    const E = document.getElementById(v.targetId), L = {
      key: T.key,
      values: T.values.slice(),
      targetId: v.targetId
    };
    q(v.dom, "ln-filter:change", L);
    let k = !1;
    E && E !== v.dom && W(E, "ln-filter:change", L).defaultPrevented && (k = !0);
    const x = p && p.values.length > 0, R = T.values.length === 0;
    if (x && R) {
      const N = { targetId: v.targetId };
      q(v.dom, "ln-filter:reset", N), E && E !== v.dom && q(E, "ln-filter:reset", N);
    }
    this._lastSnapshot = { key: T.key, values: T.values.slice() };
    const D = So(T.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const N = xi(T.key, T.values);
      gt(this.nsKey, N);
    } else if (this.queryEnabled) {
      const N = Ii(T.values), F = this.queryParam || T.key;
      F && Te(F, N);
    }
    this._delegated = k, !k && v._applyDomFilter(E);
  }, y.prototype._applyDomFilter = function(v) {
    const T = v || document.getElementById(this.targetId);
    if (!T) return;
    const p = n(this), w = p.key === null || p.values.length === 0, E = T.tagName === "TABLE" ? T : T.querySelector ? T.querySelector("table") : null;
    if (E)
      this._filterTableRows(p, E);
    else {
      const L = T.children;
      for (let k = 0; k < L.length; k++) {
        const x = L[k], R = w ? null : x.getAttribute("data-" + p.key), D = !w && R !== null && !yn(R, p.values), N = x.hasAttribute(u);
        D && !N ? x.setAttribute(u, "true") : !D && N && x.removeAttribute(u);
      }
    }
  };
  function A(v) {
    if (!v) return "";
    const T = v.querySelector ? v.querySelector("[data-ln-value]") : null;
    return wt(T || v);
  }
  function C(v) {
    return !!(!v || typeof v != "object" || v.tagName === "TEMPLATE" || typeof v.hasAttribute == "function" && (v.hasAttribute("data-ln-sort-exclude") || v.hasAttribute("data-ln-table-empty") || v.hasAttribute("hidden")) || v.classList && v.classList.contains("hidden") || v.style && v.style.display === "none");
  }
  y.prototype._filterTableRows = function(v, T) {
    if (!T) {
      const x = document.getElementById(this.targetId);
      if (!x || (T = x.tagName === "TABLE" ? x : x.querySelector ? x.querySelector("table") : null, !T)) return;
    }
    const p = zn(T, this.dom, v.key, this.colIndex), w = v.key || this.dom.getAttribute("data-ln-filter-key") || (p !== null ? "col" + p : "attr-filter"), E = v.values;
    _.has(T) || _.set(T, {});
    const L = _.get(T);
    w && E.length > 0 ? L[w] = {
      col: p,
      values: E.slice(),
      attr: "data-" + w
    } : w && delete L[w];
    const k = T.tBodies;
    for (let x = 0; x < k.length; x++) {
      const R = k[x].rows;
      for (let D = 0; D < R.length; D++) {
        const N = R[D];
        if (C(N)) continue;
        const F = {};
        for (let K = 0; K < N.cells.length; K++)
          F[K] = A(N.cells[K]);
        const B = !Ao(F, L, N), z = N.hasAttribute(u);
        B && !z ? N.setAttribute(u, "true") : !B && z && N.removeAttribute(u);
      }
    }
  }, y.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const v = document.getElementById(this.targetId);
    if (v) {
      const T = v.tagName === "TABLE" ? v : v.querySelector ? v.querySelector("table") : null;
      if (T && _.has(T)) {
        const p = _.get(T), w = zn(T, this.dom, this.dom.getAttribute("data-ln-filter-key"), this.colIndex), E = this.dom.getAttribute("data-ln-filter-key") || (w !== null ? "col" + w : this.colIndex !== null ? "col" + this.colIndex : null);
        E && p[E] && (delete p[E], this._filterTableRows({ key: null, values: [] }, T)), Object.keys(p).length === 0 && _.delete(T);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && v.removeAttribute(f);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function S(v, T) {
    const p = v[e];
    if (!(!p || p._destroyed))
      if (T === d)
        p.hashEnabled && p._onHashChange && window.removeEventListener("hashchange", p._onHashChange), p.nsKey = At(v, "filter"), p.hashEnabled = !!p.nsKey, p.hashEnabled && window.addEventListener("hashchange", p._onHashChange);
      else if (T === a)
        p.queryEnabled && p._onPopState && window.removeEventListener("popstate", p._onPopState), p.queryParam = c(v), p.queryEnabled = !!p.queryParam, p.queryEnabled && window.addEventListener("popstate", p._onPopState);
      else if (T === r) {
        const w = Kn(v.getAttribute(r)), E = v.querySelector("[" + i + "]"), L = E ? E.getAttribute(i) : null;
        L && (m(v, L, w), p._render());
      } else T === t && (p.targetId = v.getAttribute(t) || null, p._ensureTargetMarked(), p._render());
  }
  U(t, e, y, "ln-filter", {
    attributes: g,
    subtreeQuery: "[" + t + "], [" + f + "]",
    onSubtreeChange: function(v, T) {
      if (T.addedNodes.length === 0 && T.removedNodes.length === 0) return;
      let p = null, w = null;
      if (v.hasAttribute(f) ? (w = v, p = v.getAttribute(f) || v.id) : v.hasAttribute(t) && (p = v.getAttribute(t), w = p ? document.getElementById(p) : null), !p || !w) return;
      const E = document.querySelectorAll("[" + t + '="' + p + '"]');
      for (let L = 0; L < E.length; L++) {
        const k = E[L][e];
        k && !k._destroyed && !k._delegated && n(k).values.length > 0 && k._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(v) {
        return !!At(v, "filter") || !!c(v);
      }
    }
  });
})();
(function() {
  const t = "data-ln-search", e = "lnSearch", i = "data-ln-search-for", s = "lnSearchControl", u = "data-ln-search-items", l = "data-ln-search-fields", o = "data-ln-search-exclude", d = "data-ln-search-hide", a = "data-ln-hash", r = "data-ln-query";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-search": { type: "string", effect: S, description: "Active search query term on target element or container" },
    "data-ln-hash": { type: "string", effect: S, description: "URL hash routing key for search state persistence" },
    "data-ln-query": { type: "string", effect: S, description: "URL query parameter name for search query state synchronization" },
    "data-ln-search-for": { prop: "targetId", type: "string", read: V, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ln-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ln-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ln-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ln-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, _ = Q(f);
  function g(v) {
    const T = At(v, "search");
    if (T) return T;
    if (v.id) {
      const p = document.querySelector("[" + i + '="' + v.id + '"]');
      if (p) {
        const w = At(p, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function h(v) {
    const T = qt(v, "search");
    if (T) return T;
    if (v.id) {
      const p = document.querySelector("[" + i + '="' + v.id + '"]');
      if (p) {
        const w = qt(p, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function c(v) {
    return v.matches("input, textarea") ? v : v.querySelector("input, textarea");
  }
  function b(v, T) {
    const p = v.childNodes;
    for (let w = 0; w < p.length; w++) {
      const E = p[w];
      if (E.nodeType === 3) {
        T.push(E.nodeValue);
        continue;
      }
      E.nodeType === 1 && (E.hasAttribute(o) || b(E, T));
    }
  }
  function n(v) {
    if (v._lnSearchText !== void 0) return v._lnSearchText;
    const T = [];
    b(v, T);
    const p = Fr(T);
    return v._lnSearchText = p, p;
  }
  function m(v, T) {
    if (!v.id) return;
    const p = document.querySelectorAll("[" + i + '="' + v.id + '"]');
    for (const w of p) {
      const E = c(w);
      E && E.value !== T && (E.value = T);
    }
  }
  function y(v) {
    this.dom = v, this.term = v.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const T = this;
    return this.nsKey = g(v), this.hashEnabled = !!this.nsKey, this.queryParam = h(v), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ot(function() {
      !T._destroyed && !T._delegated && T._applyDomFilter();
    }), this._onHashChange = function() {
      if (T._destroyed || !T.hashEnabled) return;
      const p = lt(T.nsKey), w = T.dom.getAttribute(t) || "";
      p !== null && p !== w ? T.dom.setAttribute(t, p) : p === null && w !== "" && T.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (T._destroyed || !T.queryEnabled) return;
      const p = Mt(T.queryParam) || "", w = T.dom.getAttribute(t) || "";
      p !== w && T.dom.setAttribute(t, p);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), ut(function() {
      if (!T._destroyed) {
        if (T.hashEnabled) {
          const p = lt(T.nsKey);
          if (p !== null && p !== T.term) {
            T.term = p, T.dom.setAttribute(t, p), m(T.dom, p), T._apply();
            return;
          }
        } else if (T.queryEnabled) {
          const p = Mt(T.queryParam);
          if (p !== null && p !== T.term) {
            T.term = p, T.dom.setAttribute(t, p), m(T.dom, p), T._apply();
            return;
          }
        }
        Xt(T.term) && (m(T.dom, T.term), T._apply());
      }
    }), this;
  }
  y.prototype._apply = function() {
    const v = this.dom, T = Xt(this.term), p = Qe(T);
    this.hashEnabled ? gt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && Te(this.queryParam, this.term ? this.term : null);
    const w = Nr(v.getAttribute(l)), E = W(v, "ln-search:change", {
      term: T,
      tokens: p,
      targetId: v.id,
      fields: w
    });
    this._delegated = E.defaultPrevented, !E.defaultPrevented && this._applyDomFilter(p);
  }, y.prototype._applyDomFilter = function(v) {
    const T = this.dom, p = v !== void 0 ? v : Qe(Xt(this.term)), w = T.getAttribute(u), E = w ? T.querySelectorAll(w) : T.children;
    for (let L = 0; L < E.length; L++) {
      const k = E[L];
      if (k.hasAttribute(o)) {
        k.hasAttribute(d) && k.removeAttribute(d);
        continue;
      }
      const x = p.length > 0 && !Oi(n(k), p), R = k.hasAttribute(d);
      x && !R ? k.setAttribute(d, "true") : !x && R && k.removeAttribute(d);
    }
  }, y.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function A(v) {
    if (this.dom = v, $(this, v, _), this.input = c(v), this._attachHandler(), this.input && this.input.value.trim()) {
      const T = this;
      ut(function() {
        const p = document.getElementById(T.targetId);
        p && ((p.getAttribute(t) || "").trim() || T._write(T.input.value));
      });
    }
    return this;
  }
  A.prototype._write = function(v) {
    const T = document.getElementById(this.targetId);
    T && T.getAttribute(t) !== v && T.setAttribute(t, v);
  }, A.prototype._attachHandler = function() {
    if (!this.input) return;
    const v = this;
    this._onInput = function() {
      v._write(v.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, A.prototype.destroy = function() {
    this.dom[s] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[s]);
  };
  function C(v) {
    const T = v.getAttribute("data-ln-search-clear-for");
    if (T) {
      const k = document.getElementById(T), x = document.querySelector("[" + i + '="' + T + '"]'), R = x ? c(x) : null;
      return { target: k, input: R };
    }
    const p = v.closest("[" + t + "]");
    if (p) {
      const k = p.id ? document.querySelector("[" + i + '="' + p.id + '"]') : null, x = k ? c(k) : null;
      return { target: p, input: x };
    }
    const w = v.closest("[data-ln-table-source], [data-ln-list-source]");
    if (w) {
      const k = w.getAttribute("data-ln-table-source") || w.getAttribute("data-ln-list-source"), x = k ? document.getElementById(k) : null;
      if (x && x.hasAttribute(t)) {
        const R = document.querySelector("[" + i + '="' + k + '"]'), D = R ? c(R) : null;
        return { target: x, input: D };
      }
    }
    const E = v.closest("[" + i + "]");
    if (E) {
      const k = E.getAttribute(i), x = k ? document.getElementById(k) : null, R = c(E);
      return { target: x, input: R };
    }
    const L = v.parentElement;
    if (L) {
      const k = L.querySelector("[" + i + "]");
      if (k) {
        const x = k.getAttribute(i), R = x ? document.getElementById(x) : null, D = c(k);
        return { target: R, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(v) {
    const T = v.target.closest("[data-ln-search-clear], [data-ln-search-clear-for]");
    if (!T) return;
    const p = C(T);
    !p.target && !p.input || (v.preventDefault(), p.input && (p.input.value = "", p.input.focus()), p.target && p.target.setAttribute(t, ""));
  });
  function S(v, T) {
    const p = v[e];
    if (!p || p._destroyed) return;
    if (T === a) {
      p._onHashChange && window.removeEventListener("hashchange", p._onHashChange), p.nsKey = g(v), p.hashEnabled = !!p.nsKey, p.hashEnabled && window.addEventListener("hashchange", p._onHashChange);
      return;
    }
    if (T === r) {
      p._onPopState && window.removeEventListener("popstate", p._onPopState), p.queryParam = h(v), p.queryEnabled = !!p.queryParam, p.queryEnabled && window.addEventListener("popstate", p._onPopState);
      return;
    }
    const w = v.getAttribute(t) || "";
    w !== p.term && (p.term = w, m(v, w), p._apply());
  }
  U(t, e, y, "ln-search", {
    attributes: f,
    onSubtreeChange: function(v, T) {
      const p = T.target;
      p && p._lnSearchText !== void 0 && delete p._lnSearchText, p && p.parentElement && p.parentElement._lnSearchText !== void 0 && delete p.parentElement._lnSearchText;
      const w = v[e];
      if (w && !w._destroyed && !w._delegated && Xt(w.term) && (T.addedNodes.length > 0 || T.removedNodes.length > 0)) {
        for (let E = 0; E < T.addedNodes.length; E++) {
          const L = T.addedNodes[E];
          L._lnSearchText !== void 0 && delete L._lnSearchText;
        }
        w._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(v) {
        return !!g(v) || !!h(v);
      }
    }
  }), U(i, s, A, "ln-search-control");
})();
function Tt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function To(t) {
  const e = Tt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function Co(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function ko(t, e, i, s) {
  const u = Tt(t);
  if (u === "none") return () => 0;
  const l = u === "desc" ? -1 : 1, o = typeof s == "function" ? s : (d) => d;
  return function(d, a) {
    const r = o(d), f = o(a);
    return Se(r, f, e, i) * l;
  };
}
function Me(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ln-sort-exclude") || t.hasAttribute("data-ln-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Lo(t, e) {
  if (!t || typeof t != "object" || t.nodeType !== 1) return [];
  const i = e || (typeof t.getAttribute == "function" ? t.getAttribute("data-ln-sort-items") : null) || null;
  if (i && typeof t.querySelectorAll == "function")
    return Array.from(t.querySelectorAll(i));
  if (t.tagName === "TABLE") {
    const s = t.tBodies && t.tBodies.length ? t.tBodies[0] : typeof t.querySelector == "function" ? t.querySelector("tbody") : null;
    if (s)
      return Array.from(s.children || []);
    if (typeof t.querySelectorAll == "function")
      return Array.from(t.querySelectorAll("tbody tr, tr"));
  }
  return Array.from(t.children || []);
}
(function() {
  const t = "data-ln-sort", e = "lnSort", i = "data-ln-sort-field", s = "data-ln-sort-state", u = "data-ln-sort-dir", l = "data-ln-hash", o = "data-ln-query";
  if (window[e] !== void 0) return;
  function d(c, b) {
    return c.getAttribute(b) || null;
  }
  const a = {
    "data-ln-sort": { prop: "targetId", type: "string", read: V, fallback: null, description: "Target table or list element ID to sort" },
    "data-ln-sort-field": { prop: "field", type: "string", read: d, effect: h, description: "Field name or column key to sort by" },
    "data-ln-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ln-sort-items": { prop: "itemsSelector", type: "string", read: d, description: "CSS selector matching sortable child items" },
    "data-ln-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: h, description: "Active sort state applied to column or control" },
    "data-ln-hash": { type: "string", effect: h, description: "URL hash routing key for sort state persistence" },
    "data-ln-query": { type: "string", effect: h, description: "URL query parameter name for sort state persistence" }
  }, r = Q(a), f = /* @__PURE__ */ new WeakMap();
  function _(c, b, n) {
    if (b) {
      const m = c.querySelector('[data-ln-field="' + b + '"]');
      return m ? wt(m) : "";
    }
    return n != null && c.cells && c.cells[n] ? wt(c.cells[n]) : wt(c);
  }
  function g(c) {
    this.dom = c, $(this, c, r);
    const b = c.closest("th");
    this.column = !this.field && b ? b.cellIndex : null, this._state = Tt(c.getAttribute(s)), c.hasAttribute(s) || c.setAttribute(s, this._state), this._destroyed = !1, this.nsKey = At(c, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = qt(c, "sort"), this.queryEnabled = !!this.queryParam;
    const n = this;
    this._onClick = function(y) {
      const A = y.target.closest("[" + u + "]");
      if (!A) return;
      const C = Tt(A.getAttribute(u));
      n._apply(C);
    }, c.addEventListener("click", this._onClick), this._onSortChange = function(y) {
      if (n._destroyed || !y.detail) return;
      const A = n._resolveTarget();
      if (!(A && (y.target === A || A.contains(y.target)) || y.detail.targetId && y.detail.targetId === n.targetId)) return;
      if (Co(
        { field: n.field, column: n.column },
        { field: y.detail.field, column: y.detail.column }
      )) {
        const v = Tt(y.detail.direction);
        v && c.getAttribute(s) !== v && (n._state = v, c.setAttribute(s, v), n._updateAriaSort(v));
        return;
      }
      c.getAttribute(s) !== "none" && (n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none"));
    }, document.addEventListener("ln-sort:change", this._onSortChange), this._onHashChange = function() {
      if (n._destroyed || !n.hashEnabled) return;
      const y = lt(n.nsKey), A = Ke(y);
      if (A)
        n.field !== null && A.fieldOrColumn === n.field || n.column !== null && String(n.column) === A.fieldOrColumn ? n._state !== A.direction && n._apply(A.direction, !0) : n._state !== "none" && (n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none"));
      else if (n._state !== "none") {
        n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none");
        const C = n._resolveTarget();
        C && (W(C, "ln-sort:change", {
          field: n.field,
          column: n.column,
          direction: "none",
          targetId: n.targetId
        }).defaultPrevented || n._defaultSort(C, "none"));
      }
    }, this._onPopState = function() {
      if (n._destroyed || !n.queryEnabled) return;
      const y = Mt(n.queryParam), A = We(), C = Ve(y, A);
      if (C)
        n.field !== null && C.fieldOrColumn === n.field || n.column !== null && String(n.column) === C.fieldOrColumn ? n._state !== C.direction && n._apply(C.direction, !0) : n._state !== "none" && (n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none"));
      else if (n._state !== "none") {
        n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none");
        const S = n._resolveTarget();
        S && (W(S, "ln-sort:change", {
          field: n.field,
          column: n.column,
          direction: "none",
          targetId: n.targetId
        }).defaultPrevented || n._defaultSort(S, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let m = !1;
    if (this.hashEnabled) {
      const y = lt(this.nsKey), A = Ke(y);
      A && ((n.field !== null && A.fieldOrColumn === n.field || n.column !== null && String(n.column) === A.fieldOrColumn) && ut(function() {
        n._destroyed || n._apply(A.direction, !0);
      }), m = !0);
    } else if (this.queryEnabled) {
      const y = Mt(this.queryParam), A = We(), C = Ve(y, A);
      C && ((n.field !== null && C.fieldOrColumn === n.field || n.column !== null && String(n.column) === C.fieldOrColumn) && ut(function() {
        n._destroyed || n._apply(C.direction, !0);
      }), m = !0);
    }
    if (!m) {
      const y = Tt(c.getAttribute(s));
      y && y !== "none" && ut(function() {
        n._destroyed || n._apply(y, !0);
      });
    }
    return this;
  }
  g.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, g.prototype._updateAriaSort = function(c) {
    const b = this.dom.closest("th");
    b && b.setAttribute("aria-sort", To(c));
  }, g.prototype._apply = function(c, b) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const C = this.dom.closest("th");
      C && C.cellIndex !== void 0 && (this.column = C.cellIndex);
    }
    const n = Tt(c);
    this._state = n, this.dom.getAttribute(s) !== n && this.dom.setAttribute(s, n), this._updateAriaSort(n);
    const m = this._resolveTarget();
    if (!m) return;
    const y = {
      field: this.field,
      column: this.column,
      direction: n,
      targetId: this.targetId
    };
    if (!b) {
      if (this.hashEnabled) {
        const C = Li(this.field !== null ? this.field : this.column, n);
        gt(this.nsKey, C);
      } else if (this.queryEnabled) {
        const C = qi(this.field !== null ? this.field : this.column, n);
        Te(this.queryParam, C);
      }
    }
    W(m, "ln-sort:change", y).defaultPrevented || this._defaultSort(m, n);
  }, g.prototype._defaultSort = function(c, b) {
    const n = Lo(c, this.itemsSelector);
    if (!n.length) return;
    const m = n[0].parentNode, y = n.filter(function(C) {
      return !Me(C);
    });
    if (!y.length) return;
    f.has(c) || f.set(c, y.slice());
    let A;
    if (b === "none") {
      const C = f.get(c) || y;
      f.delete(c), A = C.filter(function(S) {
        return S.parentNode === m && !Me(S);
      });
    } else {
      const C = this.field, S = this.column, v = y.map(function(E) {
        return { el: E, val: _(E, C, S) };
      }), T = Ee(v.map(function(E) {
        return E.val;
      })), p = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base", numeric: !0 }) : null, w = ko(b, T, p, function(E) {
        return E.val;
      });
      v.sort(w), A = v.map(function(E) {
        return E.el;
      });
    }
    Ai(function() {
      const C = document.createDocumentFragment();
      let S = 0;
      for (let v = 0; v < n.length; v++) {
        const T = n[v];
        Me(T) ? C.appendChild(T) : S < A.length && C.appendChild(A[S++]);
      }
      m.appendChild(C);
    });
  }, g.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ln-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function h(c, b) {
    const n = c[e];
    if (!(!n || n._destroyed))
      if (b === i) {
        const m = c.closest("th");
        n.column = !n.field && m ? m.cellIndex : null;
      } else if (b === s) {
        const m = Tt(c.getAttribute(s));
        m !== n._state && n._apply(m);
      } else b === l ? (n.hashEnabled && n._onHashChange && window.removeEventListener("hashchange", n._onHashChange), n.nsKey = At(c, "sort"), n.hashEnabled = !!n.nsKey, n.hashEnabled && window.addEventListener("hashchange", n._onHashChange)) : b === o && (n.queryEnabled && n._onPopState && window.removeEventListener("popstate", n._onPopState), n.queryParam = qt(c, "sort"), n.queryEnabled = !!n.queryParam, n.queryEnabled && window.addEventListener("popstate", n._onPopState));
  }
  U(t, e, g, "ln-sort", {
    attributes: a,
    persist: {
      attr: s,
      hashActive: function(c) {
        return !!At(c, "sort") || !!qt(c, "sort");
      }
    }
  });
})();
function xo(t, e) {
  const i = Array.isArray(t) ? t.length : 0, s = e instanceof Set ? e : new Set(e || []);
  let u = 0;
  if (Array.isArray(t))
    for (let d = 0; d < t.length; d++)
      s.has(t[d]) && u++;
  else
    u = s.size;
  const l = i > 0 && u === i, o = u > 0 && u < i;
  return { totalCount: i, selectedCount: u, isAllSelected: l, isIndeterminate: o };
}
function jn(t, e, i) {
  const s = new Set(t);
  return e == null || ((i !== void 0 ? i : !s.has(e)) ? s.add(e) : s.delete(e)), s;
}
function Ne(t, e, i) {
  const s = new Set(t);
  if (!Array.isArray(e)) return s;
  if (i)
    for (let u = 0; u < e.length; u++)
      e[u] != null && s.add(e[u]);
  else
    for (let u = 0; u < e.length; u++)
      s.delete(e[u]);
  return s;
}
(function() {
  const t = "data-ln-table", e = "lnTable";
  if (window[e] !== void 0) return;
  function o(p) {
    var w;
    (w = p[e]) == null || w._syncSource();
  }
  function d(p) {
    const w = p[e];
    w && (w._selectable ? w._enableSelection() : w._disableSelection());
  }
  function a(p) {
    const w = p[e];
    if (!w || !w.isDataDriven || p.getAttribute("data-ln-table-source") !== w._boundSource) return;
    const E = p.hasAttribute("data-ln-table-window");
    E && !w._windowed ? (clearTimeout(w._initialRequestTimer), w._queryGen++, w._data = [], w._filteredData = [], w._hasInitialSeed = !1, w._enterWindowedMode(), w._kickWindowInitial()) : !E && w._windowed ? (clearTimeout(w._initialRequestTimer), w._exitWindowedMode()) : E && w._cache.configure({ windowSize: w._windowSize });
  }
  function r(p) {
    const w = p[e];
    !w || !w._windowed || w._cache.configure({ pageSize: w._windowPage });
  }
  function f(p) {
    const w = p[e];
    !w || !w._windowed || w._cache.configure({ threshold: w._windowThreshold });
  }
  function _(p) {
    const w = p[e];
    !w || !w._windowed || !(w._declaredTotal >= 0) || w._cache.setGrandTotal(w._declaredTotal);
  }
  const g = {
    "data-ln-table": { prop: "name", type: "string", read: V, fallback: "", description: "Table instance name or identifier" },
    "data-ln-table-source": { prop: "source", type: "string", read: V, fallback: "", effect: o, description: "Source store or coordinator addressing" },
    "data-ln-table-selectable": { prop: "_selectable", type: "boolean", read: Ct, effect: d, description: "Enables row selection check controls" },
    "data-ln-table-row": { type: "marker", description: "Table row template element" },
    "data-ln-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ln-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ln-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ln-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ln-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ln-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ln-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ln-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ln-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Rows requested per page in windowed mode" },
    "data-ln-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: f, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ln-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: _, description: "Declared unfiltered grand total for a windowed table" }
  }, h = Q(g), c = /* @__PURE__ */ Object.create(null);
  function b(p) {
    if (typeof Intl > "u") return null;
    const w = X(p) || "";
    return c[w] ?? (c[w] = new Intl.Collator(w || void 0, { sensitivity: "base" }));
  }
  function n(p, w) {
    if (!p) return;
    if (w == null || isNaN(w)) {
      p.removeAttribute("data-ln-value"), "value" in p && p.tagName === "DATA" && (p.value = ""), p.lnNumber ? p.lnNumber.value = NaN : p.textContent = "";
      return;
    }
    const E = String(w);
    p.setAttribute("data-ln-value", E), "value" in p && p.tagName === "DATA" && (p.value = E), p.lnNumber ? p.lnNumber.value = w : p.textContent = E;
  }
  function m(p, w, E) {
    if (E === null) {
      if (!p.hasAttribute(w)) return;
      p.removeAttribute(w);
    } else {
      if (p.getAttribute(w) === E) return;
      p.setAttribute(w, E);
    }
    w === "value" && "value" in p && (p.value = E === null ? "" : E);
  }
  function y(p) {
    return p.id == null ? null : String(p.id);
  }
  function A(p) {
    const w = [];
    for (let E = p.firstElementChild; E; E = E.nextElementSibling)
      E._lnBindings && E._lnRecord && w.push(E);
    return w;
  }
  function C(p) {
    const w = dn();
    for (let E = 0; E < p.length; E++) {
      const L = p[E], k = L._lnBindings.tokens;
      L.style.display === "none" || !k.texts.length && !k.attrs.length || w.add(y(L._lnRecord), L);
    }
    return w;
  }
  function S(p) {
    const w = document.createElement("tbody");
    return w.innerHTML = p.html, w.firstElementChild;
  }
  function v(p) {
    const w = document.createElement("tr");
    w.className = "ln-table__spacer", w.setAttribute("aria-hidden", "true");
    const E = document.createElement("td");
    return E.setAttribute("colspan", p), E.style.padding = "0", E.style.border = "none", w.appendChild(E), w;
  }
  function T(p) {
    var L;
    this.dom = p, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, p, h), this.table = p.querySelector("table"), this.tbody = p.querySelector("[data-ln-table-body]") || p.querySelector("tbody"), this.thead = p.querySelector("thead");
    const w = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = w ? Array.from(w.querySelectorAll("th")) : [], this._totalSpan = p.querySelector("[data-ln-table-total]"), this._filteredSpan = p.querySelector("[data-ln-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== p ? this._filteredSpan.parentElement : null), this._selectedSpan = p.querySelector("[data-ln-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== p ? this._selectedSpan.parentElement : null), this._loadingIndicator = p.querySelector("[data-ln-table-loading]"), this._loadingIndicator && st(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = p.getAttribute("data-ln-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const E = this;
    return this._onSetSearch = function(k) {
      const x = (k.detail && k.detail.query != null ? k.detail.query : k.detail && k.detail.term != null ? k.detail.term : "").trim();
      if (E.isDataDriven)
        E.currentSearch = x, q(p, "ln-table:search", {
          table: E.name,
          query: E.currentSearch
        }), E._requestData();
      else {
        const R = x.toLowerCase();
        if (R === E._searchTerm) return;
        E._searchTerm = R, E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(p, "ln-table:filter", {
          term: E._searchTerm,
          matched: E._filteredData.length,
          total: E._data.length
        });
      }
    }, p.addEventListener("ln-table:set-search", this._onSetSearch), this._onSearchChange = function(k) {
      k.preventDefault(), E._onSetSearch(k);
    }, p.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      E.isDataDriven ? (E.currentFilters = {}, E.currentSearch = "", q(p, "ln-table:clear-filters", { table: E.name }), E._requestData()) : (E._searchTerm = "", E._columnFilters = {}, E._applyFilterAndSort(), E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(p, "ln-table:filter", {
        term: "",
        matched: E._filteredData.length,
        total: E._data.length
      }));
    }, p.addEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      E._selectableActive && (E.selectedIds = Ne(E.selectedIds, Array.from(E.selectedIds), !1), E.selectedCount = 0, E._restoreSelection(), E._updateFooter(), q(p, "ln-table:select", { table: E.name, selectedIds: E.selectedIds, count: 0 }));
    }, p.addEventListener("ln-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._serverMarkup = ((L = this.tbody) == null ? void 0 : L.innerHTML) ?? ""), this._bindSourceMode(!0), this;
  }
  T.prototype._bindSourceMode = function(p) {
    const w = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ln-table-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const k = L.detail || {};
      if (E.getAttribute("data-ln-table-source") !== w._boundSource || Ht(w, k)) return;
      const x = k.data || [], R = k.total != null ? k.total : x.length;
      if (w._hasInitialSeed && !w.isLoaded && x.length === 0 && R === 0)
        return;
      const D = typeof k.search == "string" ? k.search : w.currentSearch;
      if (w._windowed) {
        w._cache.ingest(k) && (w._resultSearch = D, E.classList.remove("ln-table--loading"), E.setAttribute("aria-busy", "false"), w._loadingIndicator && st(w._authoredVisibility, w._loadingIndicator, !0));
        return;
      }
      w._resultSearch = D, w._data = x, w._lastTotal = R, w._lastFiltered = k.filtered != null ? k.filtered : w._data.length, w.totalCount = w._lastTotal, w.visibleCount = w._lastFiltered, w.isLoaded = !0, w._initialLoaded = !0, w._hasInitialSeed = !1, E.classList.remove("ln-table--loading"), E.setAttribute("aria-busy", "false"), w._loadingIndicator && st(w._authoredVisibility, w._loadingIndicator, !0), w._vStart = -1, w._vEnd = -1, w._applyFilterAndSort(), w._render(), w._updateFooter(), q(E, "ln-table:rendered", {
        table: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      });
    }, E.addEventListener("ln-table:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (E.getAttribute("data-ln-table-source") !== w._boundSource || Ht(w, L.detail)) return;
      const k = !!(L.detail && L.detail.loading);
      k && w._windowed && w._initialLoaded || (E.classList.toggle("ln-table--loading", k), E.setAttribute("aria-busy", k ? "true" : "false"), k && !w._initialLoaded && (w.isLoaded = !1, w._showLoadingState()), w._loadingIndicator && st(w._authoredVisibility, w._loadingIndicator, !(k && w._initialLoaded)));
    }, E.addEventListener("ln-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      w._windowed && w._cache.revalidate();
    }, E.addEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(L) {
      E.getAttribute("data-ln-table-source") !== w._boundSource || Ht(w, L.detail) || w._windowed && w._cache.release(L.detail && L.detail.offset);
    }, E.addEventListener("ln-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      w._windowed && w._requestData();
    }, E.addEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), w.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, w._requestData());
    }, E.addEventListener("ln-sort:change", this._onSort), this._onRowClick = function(L) {
      if (L.target.closest("[data-ln-table-row-select]") || L.target.closest("[data-ln-table-row-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const k = L.target.closest("[data-ln-table-row]");
      if (!k) return;
      const x = k.getAttribute("data-ln-table-row-id"), R = k._lnRecord || {};
      q(E, "ln-table:row-click", {
        table: w.name,
        id: x,
        record: R
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(L) {
      const k = L.target.closest("[data-ln-table-row-action]");
      if (!k) return;
      const x = k.closest("[data-ln-table-row]");
      if (!x) return;
      const R = k.getAttribute("data-ln-table-row-action"), D = x.getAttribute("data-ln-table-row-id"), N = x._lnRecord || {};
      q(E, "ln-table:row-action", {
        table: w.name,
        id: D,
        action: R,
        record: N
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), p && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), E.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!w.dom[e] || !document.contains(w.dom) || E.getAttribute("data-ln-table-source") !== w._boundSource)) {
        if (w._windowed) {
          w._kickWindowInitial();
          return;
        }
        q(E, "ln-table:request-data", {
          queryGen: w._queryGen,
          table: w.name,
          sort: w.currentSort,
          filters: w.currentFilters,
          search: w.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      w.tbody.rows.length > 0 && (w._emptyTbodyObserver.disconnect(), w._emptyTbodyObserver = null, w._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(L) {
      if (!L.detail || L.detail.column == null && L.detail.field == null) return;
      L.preventDefault();
      const k = L.detail.direction === "none" ? null : L.detail.direction;
      let x = L.detail.column;
      if (x == null && L.detail.field != null) {
        for (let R = 0; R < w.ths.length; R++)
          if (w.ths[R].getAttribute("data-ln-table-col") === L.detail.field) {
            x = R;
            break;
          }
      }
      w._sortCol = k === null || x == null ? -1 : x, w._sortDir = k, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), q(E, "ln-table:sorted", {
        column: x,
        direction: L.detail.direction,
        matched: w._filteredData.length,
        total: w._data.length
      });
    }, E.addEventListener("ln-sort:change", this._onSort), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const k = L.detail.key, x = L.detail.values || [];
      if (k) {
        if (x.length === 0)
          delete w._columnFilters[k];
        else {
          const R = [];
          for (let D = 0; D < x.length; D++)
            R.push(x[D].toLowerCase());
          w._columnFilters[k] = R;
        }
        w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(E, "ln-table:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, E.addEventListener("ln-filter:change", this._onFilterChange));
  }, T.prototype._syncSource = function() {
    const p = this.dom.getAttribute("data-ln-table-source");
    p !== this._boundSource && (this.isDataDriven || (this._serverMarkup = this._data.map(function(w) {
      return w.html;
    }).join("")), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = p, this.isDataDriven = p !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), st(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && (this.tbody.innerHTML = this.isDataDriven ? "" : this._serverMarkup), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._serverMarkup = null));
  }, T.prototype._parseRows = function() {
    const p = this.tbody.rows, w = this.ths;
    this._data = [], p.length > 0 && (this._rowHeight = p[0].offsetHeight || 40), this._lockColumnWidths();
    for (let E = 0; E < p.length; E++) {
      const L = p[E], k = [], x = [], R = [];
      for (let F = 0; F < L.cells.length; F++) {
        const B = L.cells[F], z = B.textContent.trim();
        k[F] = wt(B), x[F] = z.toLowerCase(), B.querySelector("[data-ln-table-row-action]") || R.push(z.toLowerCase());
      }
      let D = null;
      if (this.isDataDriven) {
        D = {};
        const F = L.getAttribute("data-ln-table-row-id");
        F != null && (D.id = F);
        for (let B = 0; B < w.length; B++) {
          const z = w[B].getAttribute("data-ln-table-col");
          if (z) {
            const K = B;
            if (K < L.cells.length) {
              const G = L.cells[K];
              D[z] = wt(G);
            }
          }
        }
      }
      const N = {};
      for (let F = 0; F < L.attributes.length; F++) {
        const B = L.attributes[F];
        if (B.name.startsWith("data-") && !B.name.startsWith("data-ln-")) {
          const z = B.name.slice(5);
          z && (N[z] = B.value.toLowerCase());
        }
      }
      this._data.push({
        values: k,
        rawTexts: x,
        attrs: N,
        html: L.outerHTML,
        searchText: R.join(" "),
        id: this.isDataDriven && D ? D.id : void 0,
        ...D
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ln-table:ready", {
      total: this._data.length
    });
  }, T.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const p = this._data || [], w = this._searchTerm, E = w ? w.split(/\s+/).filter(Boolean) : [], L = this._columnFilters || {}, k = Object.keys(L), x = k.length > 0, R = {};
    if (x)
      for (let D = 0; D < k.length; D++) {
        const N = k[D];
        let F = -1;
        for (let B = 0; B < this.ths.length; B++) {
          const z = this.ths[B];
          if ((z.getAttribute("data-ln-table-filter-col") || z.getAttribute("data-ln-filter-col") || z.getAttribute("data-ln-filter-key") || z.getAttribute("data-ln-table-col")) === N) {
            F = B;
            break;
          }
        }
        R[N] = F;
      }
    if (E.length === 0 && !x ? this._filteredData = p.slice() : this._filteredData = p.filter(function(D) {
      if (E.length > 0) {
        for (let N = 0; N < E.length; N++)
          if (!D.searchText || D.searchText.indexOf(E[N]) === -1) return !1;
      }
      if (x)
        for (let N = 0; N < k.length; N++) {
          const F = k[N], B = L[F];
          if (!B || B.length === 0) continue;
          const z = R[F];
          let K = !1;
          if (z !== -1) {
            const G = D.rawTexts && D.rawTexts[z] != null ? D.rawTexts[z] : "", J = D.values && D.values[z] != null ? String(D.values[z]).toLowerCase() : "";
            (B.indexOf(G) !== -1 || B.indexOf(J) !== -1) && (K = !0);
          }
          if (!K && D.attrs && D.attrs[F] !== void 0 && B.indexOf(D.attrs[F]) !== -1 && (K = !0), !K) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const D = this._sortCol, N = this._sortDir === "desc" ? -1 : 1, F = b(this.dom), B = this._filteredData.map(function(K) {
        return K.values ? K.values[D] : void 0;
      }), z = Ee(B);
      this._filteredData.sort(function(K, G) {
        const J = K.values ? K.values[D] : void 0, ft = G.values ? G.values[D] : void 0;
        return Se(J, ft, z, F) * N;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, T.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const p = this.table.querySelector(":scope > colgroup");
    if (p) {
      this._colgroup = p;
      return;
    }
    if (getComputedStyle(this.table).tableLayout === "fixed" || this.ths.length && !this.ths[0].offsetWidth) return;
    const w = this.dom ? this.dom.clientWidth : 0, E = this.ths.map(function(R) {
      return R.offsetWidth;
    }), L = E.reduce(function(R, D) {
      return R + D;
    }, 0), k = w > 0 && L > 0 && L <= w + 1, x = document.createElement("colgroup");
    this.ths.forEach(function(R, D) {
      const N = document.createElement("col");
      N.style.width = k ? (E[D] / L * 100).toFixed(3) + "%" : E[D] + "px", x.appendChild(N);
    }), this.table.insertBefore(x, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = x, this._colgroupOwned = !0;
  }, T.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const p = this._lastTotal, w = this.visibleCount;
        if (p === 0) {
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
        this._filteredData.length > ve ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const p = this._filteredData.length;
        p === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : p > ve ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, T.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const p = this._filteredData;
    if (this.isDataDriven || p.length > 0 && !p[0].html)
      Ut(this.tbody, this._rowsFor(p)), this._selectable && this._updateSelectAll();
    else {
      const w = [];
      for (let E = 0; E < p.length; E++) w.push(p[E].html);
      this.tbody.innerHTML = w.join(""), this._selectable && this._restoreSelection();
    }
  }, T.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const p = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let w = null;
        this.isDataDriven && this._data.length > 0 && (w = this._buildRow(this._data[0])), w && this.tbody && (this.tbody.appendChild(w), this._rowHeight = w.offsetHeight || 40, w.remove());
      }
    this._scroll = Ci({
      host: this.dom,
      body: this.tbody,
      from: this.table.parentElement,
      onFrame: function() {
        p._windowed ? p._renderWindowed() : p._renderVirtual();
      },
      // A lock deferred while the header row had no box happens here, before the re-measure.
      onResize: function() {
        p._lockColumnWidths(), p._vResized = !0;
      }
    });
  }, T.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null);
  }, T.prototype._compileRowBindings = function(p) {
    const w = [], E = Array.from(p.querySelectorAll("[data-ln-table-cell-attr]"));
    p.hasAttribute("data-ln-table-cell-attr") && E.push(p);
    for (let L = 0; L < E.length; L++) {
      const k = E[L].getAttribute("data-ln-table-cell-attr").split(",");
      for (let x = 0; x < k.length; x++) {
        const R = k[x].trim().split(":");
        if (R.length !== 2) continue;
        const D = R[1].trim(), N = E[L].getAttribute(D);
        w.push({ el: E[L], field: R[0].trim(), attr: D, base: N, last: N });
      }
    }
    return p._lnBindings = { tokens: ci(p), cellAttrs: w }, p._lnBindings;
  }, T.prototype._cloneRow = function() {
    let p = it(this.dom, this.name + "-row", "ln-table");
    if (!p) {
      const E = this.dom.querySelector("template[data-ln-table-row]");
      E && (p = document.importNode(E.content, !0));
    }
    const w = p ? p.querySelector("[data-ln-table-row]") || p.firstElementChild : null;
    return w && this._compileRowBindings(w), w;
  }, T.prototype._createTemplateRow = function() {
    const p = this._cloneRow();
    return !p && Rt(this.dom) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`, this.dom), p;
  }, T.prototype._updateRow = function(p, w) {
    w && (p._lnBindings || this._compileRowBindings(p), this._bindRow(p, w));
  }, T.prototype._bindRow = function(p, w) {
    p._lnRecord = w;
    const E = p._lnBindings;
    if (E) {
      Be(E.tokens, w);
      for (let k = 0; k < E.cellAttrs.length; k++) {
        const x = E.cellAttrs[k], R = w[x.field], D = R == null ? x.base : String(R);
        D !== x.last && (x.last = D, m(x.el, x.attr, D));
      }
      if (E.tokens.texts.length === 0 && E.tokens.attrs.length === 0) {
        E.columns ?? (E.columns = this.ths.flatMap(function(k, x) {
          const R = k.getAttribute("data-ln-table-col"), D = p.cells[x];
          return R && D ? [{ field: R, cell: D, initial: Array.from(D.childNodes, function(N) {
            return N.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const k of E.columns) {
          const x = w[k.field], R = x == null ? null : String(x);
          R !== k.last && (k.last = R, R !== null ? k.cell.textContent = R : k.cell.replaceChildren(...k.initial.map(function(D) {
            return D.cloneNode(!0);
          })));
        }
      }
    }
    const L = w.id == null ? null : String(w.id);
    if (m(p, "data-ln-table-row-id", L), this._selectable) {
      const k = L !== null && this.selectedIds.has(L);
      p.classList.toggle("ln-row-selected", k);
      const x = p.querySelector("[data-ln-table-row-select]");
      x && x.checked !== k && (x.checked = k);
    }
  }, T.prototype._ensureSpacers = function(p) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(p) && (this._topTd.setAttribute("colspan", p), this._bottomTd.setAttribute("colspan", p));
      return;
    }
    this._topSpacer = v(p), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = v(p), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, T.prototype._setSpacers = function(p, w) {
    this._topTd.style.height = p > 0 ? p + "px" : "0px", this._topSpacer.style.display = p > 0 ? "" : "none", this._bottomTd.style.height = w > 0 ? w + "px" : "0px", this._bottomSpacer.style.display = w > 0 ? "" : "none";
  }, T.prototype._growPool = function(p) {
    for (; this._rowPool.length < p; ) {
      const w = this._createTemplateRow();
      if (!w) break;
      this._rowPool.push(w), this.tbody.insertBefore(w, this._bottomSpacer);
    }
  }, T.prototype._assignPool = function(p, w, E) {
    const L = Math.min(E, p.length - w), k = A(this.tbody), x = C(k), R = [], D = [], N = /* @__PURE__ */ new Set();
    for (let K = 0; K < L; K++) {
      const G = y(p[w + K]);
      R.push(G);
      const J = x.take(G);
      J && N.add(J), D.push(J);
    }
    be("ln-table", this.name, R, this.tbody);
    const F = k.filter(function(K) {
      return !N.has(K);
    });
    let B = 0;
    const z = [];
    for (let K = 0; K < L; K++) {
      const G = D[K] || F[B++] || this._createTemplateRow();
      if (!G) break;
      z.push(G);
    }
    this._rowPool = z, Ut(this.tbody, [this._topSpacer].concat(z, [this._bottomSpacer]));
  }, T.prototype._showServerRows = function(p) {
    const w = new Map(this._rowPool.map(function(E) {
      return [E._lnRecord, E];
    }));
    this._rowPool = p.map(function(E) {
      const L = w.get(E) || S(E);
      return L._lnRecord = E, L;
    }), Ut(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, T.prototype._shiftRowPool = function(p) {
    const w = this._rowPool, E = Math.abs(p);
    if (!(E === 0 || E >= w.length))
      if (p > 0) {
        const L = w.splice(0, E);
        for (let k = 0; k < E; k++) this.tbody.insertBefore(L[k], this._bottomSpacer);
        w.push(...L);
      } else {
        const L = w.splice(w.length - E, E), k = w[0];
        for (let x = 0; x < E; x++) this.tbody.insertBefore(L[x], k);
        w.unshift(...L);
      }
  }, T.prototype._renderVirtual = function() {
    const p = this._filteredData, w = p.length;
    if (!this._rowHeight || !w) return;
    const E = this._scroll.metrics();
    let L = E.offset;
    if (this._vResized) {
      this._vResized = !1;
      const G = this._vEnd - this._vStart, J = this._rowPool && this._rowPool[G - 1], ft = J ? (J.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / G : 0;
      ft && ft !== this._rowHeight && (this._rowHeight = ft, this._vStart = -1, this._vTop > 0 && (L = this._vTop * ft));
    }
    const k = this._rowHeight;
    this._vTop = L / k;
    const x = ze(L, E.height, k, w), R = x.start, D = x.end;
    if (R === this._vStart && D === this._vEnd) return;
    const N = this._vStart, F = N >= 0;
    this._vStart = R, this._vEnd = D;
    const B = this.ths.length || 1, z = D - R;
    this._ensureSpacers(B), this._rowPool || (this._rowPool = []);
    const K = this._hasInitialSeed;
    K ? this._showServerRows(p.slice(R, D)) : F ? (this._growPool(z), this._shiftRowPool(R - N)) : this._assignPool(p, R, z), this._setSpacers(x.topPadding, x.bottomPadding);
    for (let G = 0; G < this._rowPool.length; G++) {
      const J = this._rowPool[G], ft = R + G;
      if (G < z && ft < w) {
        J.style.display && (J.style.display = "");
        const se = p[ft];
        if ((K || F) && J._lnRecord === se) continue;
        this._updateRow(J, se);
      } else J.style.display !== "none" && (J.style.display = "none");
    }
    this._selectable && (K ? this._restoreSelection() : this._updateSelectAll()), L !== E.offset && this._scroll.scrollBy(L - E.offset);
  }, T.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const p = this.ths.length || 1;
    let w = null, E = it(this.dom, this.name + "-loading", "ln-table") || it(this.dom, "table-loading", "ln-table");
    if (!E) {
      const L = this.dom.querySelector("template[data-ln-table-loading]");
      L && (E = document.importNode(L.content, !0));
    }
    if (E)
      if (E.tagName === "TR")
        w = E;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(p)), L.appendChild(E);
        const k = document.createElement("tr");
        k.appendChild(L), w = k;
      }
    w ? (w.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(w)) : this.tbody.replaceChildren();
  }, T.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const p = this.ths.length || 1;
    let w = null, E = null;
    if (this.isDataDriven) {
      const L = this._lastTotal != null ? this._lastTotal : this._data.length, x = this.visibleCount === 0 && L > 0, R = x ? this.name + "-empty-filtered" : this.name + "-empty";
      if (E = it(this.dom, R, "ln-table") || it(this.dom, x ? "table-empty-filtered" : "table-empty", "ln-table"), !E) {
        const D = this.dom.querySelector("template[data-ln-table-empty]");
        if (D) {
          const N = x ? "search" : "initial", F = D.content.querySelector('[data-ln-table-empty-when="' + N + '"]') || D.content.firstElementChild;
          F && (E = document.importNode(F, !0));
        }
      }
    } else if (E = it(this.dom, this.name + "-empty", "ln-table") || it(this.dom, "table-empty", "ln-table"), !E) {
      const L = this.dom.querySelector("template[data-ln-table-empty]");
      L && (E = document.importNode(L.content, !0));
    }
    if (E)
      if (E.tagName === "TR")
        w = E;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(p)), L.appendChild(E);
        const k = document.createElement("tr");
        k.appendChild(L), w = k;
      }
    w ? (w.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(w)) : this.tbody.replaceChildren(), q(this.dom, "ln-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, T.prototype._buildRow = function(p) {
    const w = this._cloneRow() || (p && p.html ? S(p) : null);
    return w ? (this._bindRow(w, p), w) : (Rt(this.dom) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`, this.dom), null);
  }, T.prototype._rowsFor = function(p, w) {
    const E = C(A(this.tbody)), L = [], k = [];
    for (let x = 0; x < p.length; x++) {
      const R = p[x];
      if (R === null) {
        k.push(this._buildPlaceholderRow(w));
        continue;
      }
      const D = y(R);
      L.push(D);
      let N = E.take(D);
      N ? this._bindRow(N, R) : N = this._buildRow(R), N && k.push(N);
    }
    return be("ln-table", this.name, L, this.tbody), k;
  }, T.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    ei(this, "ln-table:request-data", "table");
  }, T.prototype._enterWindowedMode = function() {
    const p = this, w = this.dom;
    this._onCacheChange = function() {
      p._cache !== E || w.getAttribute("data-ln-table-source") !== p._boundSource || (p.totalCount = p._cache.grandTotal, p.visibleCount = p._cache.logicalTotal, p._lastTotal = p._cache.grandTotal, p.isLoaded = !0, p._initialLoaded = !0, p._vStart = -1, p._vEnd = -1, p._render(), p._updateFooter(), q(w, "ln-table:rendered", {
        table: p.name,
        total: p.totalCount,
        visible: p.visibleCount
      }));
    }, this._renderBatch = Ot(this._onCacheChange);
    const E = this._cache = Ei({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, k, x) {
        w.getAttribute("data-ln-table-source") === p._boundSource && q(w, "ln-table:request-data", {
          table: p.name,
          sort: L.sort,
          filters: L.filters,
          search: L.search,
          offset: k,
          limit: x,
          queryGen: p._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && st(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, T.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const p = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: p, filtered: p });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, T.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && zt(this._authoredVisibility, this._selectAllCheckbox);
  }, T.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, T.prototype._measureWindowedRow = function() {
    const p = this._cache.peek(), w = p ? this._buildRow(p) : null;
    if (!w || !this.tbody) return 0;
    this.tbody.appendChild(w);
    const E = w.offsetHeight || 40;
    return w.remove(), E;
  }, T.prototype._buildPlaceholderRow = function(p) {
    const w = document.createElement("tr");
    w.className = "ln-table__placeholder", w.setAttribute("aria-hidden", "true"), w.style.height = this._rowHeight + "px";
    const E = document.createElement("td");
    return E.setAttribute("colspan", p), w.appendChild(E), w;
  }, T.prototype._renderWindowed = function() {
    const p = this._cache;
    if (this.isLoaded && p.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const R = this._measureWindowedRow();
      R && R !== this._rowHeight && (this._rowHeight = R, this._vStart = -1);
    }
    const w = p.logicalTotal;
    if (!this._rowHeight || !w) return;
    const E = this._scroll.metrics(), L = ze(E.offset, E.height, this._rowHeight, w);
    if (L.start === this._vStart && L.end === this._vEnd) return;
    this._vStart = L.start, this._vEnd = L.end;
    const k = this.ths.length || 1, x = [];
    for (let R = L.start; R < L.end; R++) x.push(p.has(R) ? p.get(R) : null);
    this._ensureSpacers(k), this._setSpacers(L.topPadding, L.bottomPadding), Ut(this.tbody, [this._topSpacer].concat(this._rowsFor(x, k), [this._bottomSpacer])), this._lockColumnWidths(), p.ensure(L.start, L.end);
  }, T.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const p = this.tbody.querySelectorAll("[data-ln-table-row]"), w = [];
    for (let L = 0; L < p.length; L++) {
      const k = p[L].getAttribute("data-ln-table-row-id");
      k != null && w.push(k);
    }
    const E = xo(w, this.selectedIds);
    this._selectAllCheckbox.checked = E.isAllSelected, this._selectAllCheckbox.indeterminate = E.isIndeterminate;
  }, T.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const p = this.tbody.querySelectorAll("[data-ln-table-row]");
    for (let w = 0; w < p.length; w++) {
      const E = p[w].getAttribute("data-ln-table-row-id"), L = E != null && this.selectedIds.has(E);
      p[w].classList.toggle("ln-row-selected", L);
      const k = p[w].querySelector("[data-ln-table-row-select]");
      k && (k.checked = L);
    }
    this._updateSelectAll();
  }, Object.defineProperty(T.prototype, "selectedCount", {
    get: function() {
      return this.selectedIds.size;
    },
    set: function() {
    }
  }), T.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const p = this;
    if (this._onSelectionChange = function(w) {
      const E = w.target.closest("[data-ln-table-row-select]");
      if (!E) return;
      const L = E.closest("[data-ln-table-row]");
      if (!L) return;
      const k = L.getAttribute("data-ln-table-row-id");
      if (k == null) {
        E.checked = !1;
        return;
      }
      p.selectedIds = jn(p.selectedIds, k, E.checked), L.classList.toggle("ln-row-selected", E.checked), p.selectedCount = p.selectedIds.size, p._updateSelectAll(), p._updateFooter(), q(p.dom, "ln-table:select", {
        table: p.name,
        selectedIds: p.selectedIds,
        count: p.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ln-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ln-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const w = document.createElement("input");
      w.type = "checkbox";
      const E = p.dom.querySelector('[data-ln-table-dict="select-all"]'), L = p.dom.getAttribute("data-ln-table-select-all-label") || (E ? E.textContent.trim() : null) || "Select all";
      w.setAttribute("aria-label", L), this._selectAllCheckbox.appendChild(w), this._selectAllCheckbox = w, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const w = p._selectAllCheckbox.checked, E = p.tbody ? p.tbody.querySelectorAll("[data-ln-table-row]") : [], L = [];
      for (let k = 0; k < E.length; k++) {
        const x = E[k].getAttribute("data-ln-table-row-id"), R = E[k].querySelector("[data-ln-table-row-select]");
        x != null && (L.push(x), E[k].classList.toggle("ln-row-selected", w), R && (R.checked = w));
      }
      p.selectedIds = Ne(p.selectedIds, L, w), p.selectedCount = p.selectedIds.size, q(p.dom, "ln-table:select-all", {
        table: p.name,
        selected: w
      }), q(p.dom, "ln-table:select", {
        table: p.name,
        selectedIds: p.selectedIds,
        count: p.selectedCount
      }), p._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && st(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const w = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let E = 0; E < w.length; E++) {
        const L = w[E].querySelector("[data-ln-table-row-select]"), k = w[E].getAttribute("data-ln-table-row-id");
        L && L.checked && k != null && (p.selectedIds = jn(p.selectedIds, k, !0), w[E].classList.add("ln-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, T.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), zt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = Ne(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const p = this.tbody.querySelectorAll("[data-ln-table-row]");
        for (let w = 0; w < p.length; w++) {
          p[w].classList.remove("ln-row-selected");
          const E = p[w].querySelector("[data-ln-table-row-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, T.prototype._updateFooter = function() {
    let p = 0, w = 0;
    this.isDataDriven ? (p = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount) : (p = this._data.length, w = this._filteredData.length);
    const E = w < p;
    if (this._totalSpan && n(this._totalSpan, p), this._filteredSpan && n(this._filteredSpan, E ? w : null), this._filteredWrap && st(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      n(this._selectedSpan, L > 0 ? L : null), this._selectedWrap && st(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, T.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ln-table:set-data", this._onSetData), this.dom.removeEventListener("ln-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ln-sort:change", this._onSort), this.dom.removeEventListener("ln-filter:change", this._onFilterChange));
  }, T.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const p = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), p && this._renderAll(), this.dom.removeEventListener("ln-table:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ln-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const w of Array.from(this._authoredVisibility.keys())) zt(this._authoredVisibility, w);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, U(t, e, T, "ln-table", {
    attributes: g
  });
})();
(function() {
  const t = "data-ln-table-coordinator", e = "lnTableCoordinator";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(_) {
    if (_.key !== "/" || _.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const g = document.querySelector("[" + t + "] [data-ln-search-for]") || document.querySelector("[data-ln-search-for]");
    if (!g) return;
    const h = g.tagName === "INPUT" || g.tagName === "TEXTAREA" ? g : g.querySelector('input[type="search"], input[type="text"], input');
    h && (_.preventDefault(), h.focus());
  });
  function s(_) {
    return !(_.hasAttribute("data-ln-search-hide") || _.hasAttribute("data-ln-filter-hide") || _.hidden || _.classList && _.classList.contains("hidden") || _.style && _.style.display === "none");
  }
  function u(_) {
    if (_._emptyEl) return _._emptyEl;
    const g = _.dom.querySelector("template[data-ln-table-empty]");
    if (!g) return null;
    const h = g.content.firstElementChild;
    if (!h) return null;
    const c = document.importNode(h, !0);
    c.setAttribute("data-ln-table-empty", ""), c.classList.add("hidden"), c.hidden = !0;
    const b = _.dom.querySelector("table");
    return b ? ((b.closest(".table-container") || b).insertAdjacentElement("afterend", c), _._emptyEl = c, c) : null;
  }
  function l(_) {
    const g = _.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ln-table") || g.parentElement && g.parentElement.hasAttribute("data-ln-table") || !_.dom.querySelector("template[data-ln-table-empty]")) return;
    const c = u(_);
    if (!c) return;
    const b = g.querySelectorAll("tbody tr");
    let n = !1;
    for (let y = 0; y < b.length; y++) {
      const A = b[y];
      if (!A.hasAttribute("data-ln-table-empty") && s(A)) {
        n = !0;
        break;
      }
    }
    b.length > 0 && !n ? (c.classList.remove("hidden"), c.hidden = !1) : (c.classList.add("hidden"), c.hidden = !0);
  }
  function o(_) {
    const g = _.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ln-table") || g.parentElement && g.parentElement.hasAttribute("data-ln-table") || !_.dom.querySelector("template[data-ln-table-empty]")) return;
    const c = g.querySelector("tbody") || g, b = new MutationObserver(function() {
      l(_);
    });
    b.observe(c, {
      attributes: !0,
      attributeFilter: ["data-ln-search-hide", "data-ln-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), _._emptyObserver = b, l(_);
  }
  function d(_) {
    return this.dom = _, this._emptyEl = null, this._emptyObserver = null, f(this), o(this), this;
  }
  function a(_, g) {
    const h = g ? '[data-ln-search-for="' + g + '"]' : "[data-ln-search-for]", c = _.querySelector(h) || document.querySelector(h);
    return c ? c.tagName === "INPUT" || c.tagName === "TEXTAREA" ? c : c.querySelector("input, textarea") : null;
  }
  function r(_, g) {
    if (g) {
      const c = _.querySelectorAll('[data-ln-filter="' + g + '"]');
      if (c.length > 0) return c;
      const b = document.querySelectorAll('[data-ln-filter="' + g + '"]');
      if (b.length > 0) return b;
    }
    const h = _.querySelectorAll("[data-ln-filter]");
    return h.length > 0 ? h : document.querySelectorAll("[data-ln-filter]");
  }
  function f(_) {
    const g = _.dom;
    function h(c) {
      const b = c.target;
      if (b && b.hasAttribute && (b.hasAttribute("data-ln-table") || b.tagName === "TABLE")) return b;
      const n = c.detail && c.detail.targetId || b && b.id;
      if (!n) return null;
      const m = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(n) : n.replace(/(["\\])/g, "\\$1");
      return g.querySelector('[data-ln-table-source="' + m + '"]') || g.querySelector('[data-ln-table="' + m + '"]') || (g.id === n ? g : null) || document.getElementById(n);
    }
    _._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ln-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ln-table never sets this class itself.
      filter: function(c) {
        if (!c.detail) return;
        const b = h(c);
        if (!b) return;
        const n = c.detail.key, m = c.detail.values || [], y = b.querySelectorAll("th");
        for (let A = 0; A < y.length; A++)
          if ((y[A].getAttribute("data-ln-table-filter-col") || y[A].getAttribute("data-ln-filter-col") || y[A].getAttribute("data-ln-filter-key") || y[A].getAttribute("data-ln-field")) === n) {
            const S = y[A].querySelector("[data-ln-table-col-filter]");
            S && S.classList.toggle("ln-filter-active", m.length > 0);
            break;
          }
        l(_);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(c) {
        const b = c.target.closest("[data-ln-table-clear], [data-ln-table-clear-all]");
        if (!b) return;
        const n = b.closest("[data-ln-table], table") || g.querySelector("[data-ln-table], table");
        if (!n) return;
        const m = n.lnTable && n.lnTable.name || n.id, y = n.querySelectorAll("th");
        for (let T = 0; T < y.length; T++) {
          const p = y[T].querySelector("[data-ln-table-col-filter]");
          p && p.classList.remove("ln-filter-active");
        }
        const A = n.getAttribute("data-ln-table-source") || n.id, C = A ? document.getElementById(A) || g.querySelector('[data-ln-data-coordinator="' + A + '"]') : null;
        if (C && C.hasAttribute("data-ln-search"))
          C.setAttribute("data-ln-search", "");
        else {
          const T = a(g, A);
          T && T.value !== "" && (T.value = "", T.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const S = C && C.hasAttribute("data-ln-data-coordinator") ? C : C && C.closest ? C.closest("[data-ln-data-coordinator]") : null;
        S && S.getAttribute("data-ln-data-coordinator-search") && S.setAttribute("data-ln-data-coordinator-search", "");
        const v = r(g, A);
        for (let T = 0; T < v.length; T++) {
          const p = v[T].querySelector("[data-ln-filter-reset]");
          if (!p) continue;
          const w = v[T].querySelectorAll("input:not([data-ln-filter-reset]):checked").length > 0;
          (!p.checked || w) && (p.checked = !0, p.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        n.lnTable && !n.hasAttribute("data-ln-table-source") && q(n, "ln-table:request-clear-filters", { table: m }), l(_);
      }
    }, g.addEventListener("ln-filter:change", _._handlers.filter), g.addEventListener("click", _._handlers.clear);
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ln-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, U(t, e, d, "ln-table-coordinator", {
    attributes: i
  });
})();
(function() {
  const t = "data-ln-list", e = "lnList", i = "data-ln-list-empty";
  if (window[e] !== void 0) return;
  function o(S) {
    var v;
    (v = S[e]) == null || v._syncSource();
  }
  function d(S) {
    const v = S[e];
    v && (v._selectable ? v._enableSelection() : v._disableSelection());
  }
  function a(S) {
    const v = S[e];
    if (!v || !v.isDataDriven || S.getAttribute("data-ln-list-source") !== v._boundSource) return;
    const T = S.hasAttribute("data-ln-list-window");
    T && !v._windowed ? (v._queryGen++, v._data = [], v._filteredData = [], v._hasInitialSeed = !1, v._enterWindowedMode(), v._kickWindowInitial()) : !T && v._windowed ? v._exitWindowedMode() : T && v._windowed && v._cache.configure({ windowSize: v._windowSize });
  }
  function r(S) {
    const v = S[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ pageSize: v._windowPage });
  }
  function f(S) {
    const v = S[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ threshold: v._windowThreshold });
  }
  function _(S) {
    const v = S[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || !(v._declaredTotal >= 0) || v._cache.setGrandTotal(v._declaredTotal);
  }
  const g = {
    "data-ln-list": { prop: "name", type: "string", read: V, fallback: "", description: "List instance name or identifier" },
    "data-ln-list-source": { prop: "source", type: "string", read: V, fallback: "", effect: o, description: "Source store or coordinator addressing" },
    "data-ln-list-selectable": { prop: "_selectable", type: "boolean", read: Ct, effect: d, description: "Enables item selection controls" },
    "data-ln-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Virtual scrolling window size in items" },
    "data-ln-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ln-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: f, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ln-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: _, description: "Total item count override for virtual scrollbar calculation" },
    "data-ln-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ln-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, h = Q(g);
  function c(S, v) {
    if (S == null || isNaN(S)) return "";
    try {
      return new Intl.NumberFormat(X(v)).format(S);
    } catch {
      return String(S);
    }
  }
  function b(S) {
    if (!S) return 0;
    const v = getComputedStyle(S), T = parseFloat(v.marginTop) || 0, p = parseFloat(v.marginBottom) || 0;
    return S.offsetHeight + T + p;
  }
  function n(S) {
    return Array.from(S.children).filter((v) => v.tagName === "TEMPLATE");
  }
  function m(S) {
    return Array.from(S.children).filter((v) => v.tagName !== "TEMPLATE" && !v.classList.contains("ln-list__spacer"));
  }
  function y(S) {
    return S.id == null ? null : String(S.id);
  }
  function A(S, v) {
    let T = null;
    for (const p in v)
      (!(p in S) || S[p] !== v[p]) && (T || (T = {}), T[p] = v[p]);
    for (const p in S)
      if (!(p in v) || v[p] === void 0 && S[p] !== void 0) return !1;
    return T;
  }
  function C(S) {
    this.dom = S, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, S, h), this.tbody = S.querySelector("[data-ln-list-body]") || S, this._boundSource = S.getAttribute("data-ln-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = S.querySelector("[data-ln-list-total]"), this._filteredSpan = S.querySelector("[data-ln-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== S ? this._filteredSpan.parentElement : null), this._selectedSpan = S.querySelector("[data-ln-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== S ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const v = this;
    return this._onSetSearch = function(T) {
      const p = (T.detail && T.detail.query != null ? T.detail.query : T.detail && T.detail.term != null ? T.detail.term : "").trim();
      if (v.isDataDriven)
        v.currentSearch = p, q(S, "ln-list:search", {
          list: v.name,
          query: v.currentSearch
        }), v._requestData();
      else {
        const w = p.toLowerCase();
        if (w === v._searchTerm) return;
        v._searchTerm = w, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(S, "ln-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, S.addEventListener("ln-list:set-search", this._onSetSearch), this._onSearchChange = function(T) {
      T.preventDefault(), v._onSetSearch(T);
    }, S.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      v.isDataDriven ? (v.currentFilters = {}, v.currentSearch = "", q(S, "ln-list:clear-filters", { list: v.name }), v._requestData()) : (v._searchTerm = "", v._filters = {}, v._sortField = null, v._sortDir = null, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(S, "ln-list:filter", {
        term: "",
        matched: v._filteredData.length,
        total: v._data.length
      }));
    }, S.addEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      v._selectableActive && (v.selectedIds.clear(), v._restoreSelection(), v._updateFooter(), q(S, "ln-list:select", { list: v.name, selectedIds: v.selectedIds, count: 0 }));
    }, S.addEventListener("ln-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._serverMarkup = m(this.tbody).map(function(T) {
      return T.outerHTML;
    }).join("")), this._bindSourceMode(!0), this;
  }
  C.prototype._bindSourceMode = function(S) {
    const v = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ln-list-window") && this._enterWindowedMode(), this._onSetData = function(p) {
      const w = p.detail || {};
      if (T.getAttribute("data-ln-list-source") !== v._boundSource || Ht(v, w)) return;
      const E = w.data || [], L = w.total != null ? w.total : E.length;
      if (v._hasInitialSeed && !v.isLoaded && E.length === 0 && L === 0)
        return;
      const k = typeof w.search == "string" ? w.search : v.currentSearch;
      if (v._windowed) {
        v._cache.ingest(w) && (v._resultSearch = k, T.classList.remove("ln-list--loading"), T.setAttribute("aria-busy", "false"));
        return;
      }
      v._resultSearch = k, v._data = E, v._lastTotal = L, v._lastFiltered = w.filtered != null ? w.filtered : v._data.length, v.totalCount = v._lastTotal, v.visibleCount = v._lastFiltered, v.isLoaded = !0, v._initialLoaded = !0, v._hasInitialSeed = !1, T.classList.remove("ln-list--loading"), T.setAttribute("aria-busy", "false"), v._vStart = -1, v._vEnd = -1, v._applyFilterAndSort(), v._render(), v._updateFooter(), q(T, "ln-list:rendered", {
        list: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      });
    }, T.addEventListener("ln-list:set-data", this._onSetData), this._onSetLoading = function(p) {
      if (T.getAttribute("data-ln-list-source") !== v._boundSource || Ht(v, p.detail)) return;
      const w = !!(p.detail && p.detail.loading);
      w && v._windowed && v._initialLoaded || (T.classList.toggle("ln-list--loading", w), T.setAttribute("aria-busy", w ? "true" : "false"), w && !v._initialLoaded && (v.isLoaded = !1));
    }, T.addEventListener("ln-list:set-loading", this._onSetLoading), this._onPageFailed = function(p) {
      T.getAttribute("data-ln-list-source") !== v._boundSource || Ht(v, p.detail) || !v._windowed || !v._cache || v._cache.release(p.detail && p.detail.offset);
    }, T.addEventListener("ln-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !v._windowed || !v._cache || v._cache.revalidate();
    }, T.addEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !v._windowed || !v._cache || v._requestData();
    }, T.addEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(p) {
      !p.detail || p.detail.field == null || (p.preventDefault(), v.currentSort = p.detail.direction === "none" ? null : { field: p.detail.field, direction: p.detail.direction }, v._requestData());
    }, T.addEventListener("ln-sort:change", this._onSort), this._onItemClick = function(p) {
      if (p.target.closest("[data-ln-item-select]") || p.target.closest("[data-ln-item-action]") || p.target.closest("a") || p.target.closest("button") || p.ctrlKey || p.metaKey || p.button === 1) return;
      const w = p.target.closest("[data-ln-item]");
      if (!w) return;
      const E = w.getAttribute("data-ln-item-id"), L = w._lnRecord || {};
      q(T, "ln-list:item-click", {
        list: v.name,
        id: E,
        record: L
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(p) {
      const w = p.target.closest("[data-ln-item-action]");
      if (!w) return;
      const E = w.closest("[data-ln-item]");
      if (!E) return;
      const L = w.getAttribute("data-ln-item-action"), k = E.getAttribute("data-ln-item-id"), x = E._lnRecord || {};
      q(T, "ln-list:item-action", {
        list: v.name,
        id: k,
        action: L,
        record: x
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), S && m(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(T, "ln-list:request-data", {
      queryGen: v._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, m(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      m(v.tbody).length > 0 && (v._emptyObserver.disconnect(), v._emptyObserver = null, v._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(p) {
      if (p.preventDefault(), !p.detail) return;
      const w = p.detail.key, E = p.detail.values || [];
      if (w) {
        if (E.length === 0)
          delete v._filters[w];
        else {
          const L = [];
          for (let k = 0; k < E.length; k++)
            L.push(E[k].toLowerCase());
          v._filters[w] = L;
        }
        v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(T, "ln-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, T.addEventListener("ln-filter:change", this._onFilterChange), this._onSort = function(p) {
      if (!p.detail || p.detail.field == null) return;
      p.preventDefault();
      const w = p.detail.direction === "none" ? null : p.detail.direction;
      v._sortField = w === null ? null : p.detail.field, v._sortDir = w, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(T, "ln-list:sorted", {
        field: v._sortField,
        direction: p.detail && p.detail.direction,
        matched: v._filteredData.length,
        total: v._data.length
      });
    }, T.addEventListener("ln-sort:change", this._onSort));
  }, C.prototype._syncSource = function() {
    const S = this.dom.getAttribute("data-ln-list-source");
    S !== this._boundSource && (this.isDataDriven || (this._serverMarkup = this._data.map(function(v) {
      return v.html;
    }).join("")), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = S, this.isDataDriven = S !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ln-list--loading"), this.dom.removeAttribute("aria-busy"), this._replaceItemsHTML(this.isDataDriven ? "" : this._serverMarkup), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._serverMarkup = null));
  }, C.prototype._parseChildren = function() {
    const S = m(this.tbody);
    this._data = [], S.length > 0 && (this._itemHeight = b(S[0]) || 50);
    for (let v = 0; v < S.length; v++) {
      const T = S[v], p = T.getAttribute("data-ln-item-id") || T.getAttribute("id"), w = T.textContent.trim().toLowerCase();
      let E = null;
      if (this.isDataDriven) {
        E = {}, p != null && (E.id = p);
        const x = T.querySelectorAll("[data-ln-list-field]");
        for (let R = 0; R < x.length; R++) {
          const D = x[R], N = D.getAttribute("data-ln-list-field");
          N && (E[N] = wt(D));
        }
      }
      const L = {}, k = T.querySelectorAll("[data-ln-list-field], [data-ln-field]");
      for (let x = 0; x < k.length; x++) {
        const R = k[x], D = R.getAttribute("data-ln-list-field") || R.getAttribute("data-ln-field");
        D && (L[D] = wt(R));
      }
      for (let x = 0; x < T.attributes.length; x++) {
        const R = T.attributes[x];
        if (R.name.startsWith("data-") && !R.name.startsWith("data-ln-")) {
          const D = R.name.slice(5);
          D && (L[D] = R.value);
        }
      }
      this._data.push({
        html: T.outerHTML,
        id: p,
        searchText: w,
        fields: L,
        ...E || {}
      });
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ln-list:ready", {
      total: this._data.length
    });
  }, C.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const S = this._searchTerm, v = S ? S.split(/\s+/).filter(Boolean) : [], T = this._filters || {}, p = Object.keys(T).length > 0;
      if (v.length === 0 && !p ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(w) {
        if (v.length > 0 && !v.every(function(L) {
          return w.searchText && w.searchText.indexOf(L) !== -1;
        }))
          return !1;
        if (p)
          for (const E in T) {
            const L = T[E];
            if (L && L.length > 0) {
              const k = w.fields && w.fields[E] !== void 0 ? w.fields[E] : w[E] !== void 0 ? w[E] : null, x = k != null ? String(k).toLowerCase() : "";
              if (L.indexOf(x) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const w = this._sortField, E = this._sortDir === "desc" ? -1 : 1, L = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(R) {
          return R.fields && R.fields[w] !== void 0 ? R.fields[w] : R[w];
        }), x = Ee(k);
        this._filteredData.sort(function(R, D) {
          const N = R.fields && R.fields[w] !== void 0 ? R.fields[w] : R[w], F = D.fields && D.fields[w] !== void 0 ? D.fields[w] : D[w];
          return Se(N, F, x, L) * E;
        });
      }
    }
  }, C.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const S = this._lastTotal, v = this.visibleCount;
        if (S === 0 || this._filteredData.length === 0 || v === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > ve ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const S = this._filteredData.length;
        S === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : S > ve ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, C.prototype._renderAll = function() {
    const S = this;
    if (this.isDataDriven) {
      const v = this._itemsFor(this._filteredData);
      xn(this.tbody, function() {
        S._mount(v, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const v = [], T = this._filteredData;
      for (let p = 0; p < T.length; p++) v.push(T[p].html);
      xn(this.tbody, function() {
        S._replaceItemsHTML(v.join(""));
      }), this._selectable && this._restoreSelection();
    }
  }, C.prototype._spacer = function(S, v) {
    if (v <= 0) return null;
    let T = this[S];
    return T || (T = this[S] = document.createElement(this.isUl ? "li" : "div"), T.className = "ln-list__spacer", T.setAttribute("aria-hidden", "true")), T.style.height = v + "px", T;
  }, C.prototype._replaceItemsHTML = function(S) {
    this.tbody.replaceChildren(...n(this.tbody)), S && this.tbody.insertAdjacentHTML("beforeend", S);
  }, C.prototype._mount = function(S, v, T) {
    const p = n(this.tbody), w = this._spacer("_spacerTop", v), E = this._spacer("_spacerBottom", T);
    w && p.push(w);
    for (let L = 0; L < S.length; L++) p.push(S[L]);
    E && p.push(E), Ut(this.tbody, p);
  }, C.prototype._readGridLayout = function() {
    const S = getComputedStyle(this.tbody), v = S.gridTemplateColumns;
    let T = 1;
    if (v && v !== "none") {
      const w = v.trim().split(/\s+/).filter(Boolean);
      w.length > 0 && (T = w.length);
    }
    const p = parseFloat(S.rowGap);
    return { columns: T, rowGap: isNaN(p) ? 0 : p };
  }, C.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let S = this.tbody.querySelector("[data-ln-item]");
      if (S) {
        this._itemHeight = b(S) || 50;
        return;
      }
      const v = this._windowed ? this._cache.peek() : this._data[0];
      v ? S = this._buildItem(v) : this._windowed && (S = this._buildPlaceholderItem()), S && (this._mount([S], 0, 0), this._itemHeight = b(S) || 50, this._mount([], 0, 0));
    } else {
      const S = this.tbody.querySelector(":scope > :not(.ln-list__spacer)");
      S && (this._itemHeight = b(S) || 50);
    }
  }, C.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const S = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = Ci({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        S._windowed ? S._renderWindowed() : S._renderVirtual();
      },
      onResize: function() {
        S._itemHeight = 0, S._measureItemHeight(), S._vStart = -1, S._vEnd = -1;
      }
    });
  }, C.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, C.prototype._nextWindow = function(S) {
    const v = this._scroll.metrics(), T = this._readGridLayout(), p = ze(v.offset, v.height, this._itemHeight + T.rowGap, S, Si, T.columns);
    return p.start === this._vStart && p.end === this._vEnd ? null : (this._vStart = p.start, this._vEnd = p.end, p);
  }, C.prototype._renderVirtual = function() {
    const S = this._filteredData;
    if (!this._itemHeight || !S.length) return;
    const v = this._nextWindow(S.length);
    if (v)
      if (this.isDataDriven)
        this._mount(this._itemsFor(S.slice(v.start, v.end)), v.topPadding, v.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        let T = "";
        v.topPadding > 0 && (T += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${v.topPadding}px"></${this.isUl ? "li" : "div"}>`);
        for (let p = v.start; p < v.end; p++)
          T += S[p].html;
        v.bottomPadding > 0 && (T += `<${this.isUl ? "li" : "div"} class="ln-list__spacer" aria-hidden="true" style="height:${v.bottomPadding}px"></${this.isUl ? "li" : "div"}>`), this._replaceItemsHTML(T), this._selectable && this._restoreSelection();
      }
  }, C.prototype._buildPlaceholderItem = function() {
    const S = document.createElement(this.isUl ? "li" : "div");
    return S.className = "ln-list__placeholder", S.setAttribute("aria-hidden", "true"), S.style.height = this._itemHeight + "px", S;
  }, C.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const S = this._nextWindow(this._cache.logicalTotal);
    if (!S) return;
    const v = [];
    for (let T = S.start; T < S.end; T++) v.push(this._cache.has(T) ? this._cache.get(T) : null);
    this._mount(this._itemsFor(v), S.topPadding, S.bottomPadding), this._cache.ensure(S.start, S.end);
  }, C.prototype._showEmptyState = function() {
    let S = null;
    if (this.isDataDriven) {
      const v = this._lastTotal != null ? this._lastTotal : this._data.length, p = this.visibleCount === 0 && v > 0, w = p ? this.name + "-empty-filtered" : this.name + "-empty";
      if (S = it(this.dom, w, "ln-list"), !S) {
        const E = this.dom.querySelector("template[data-ln-empty], template[data-ln-list-empty]");
        if (E) {
          const L = p ? "search" : "initial", k = E.content.querySelector(`[data-ln-empty-when="${L}"]`) || E.content.firstElementChild;
          k && (S = document.importNode(k, !0));
        }
      }
    } else {
      const v = this.dom.querySelector(`template[${i}]`);
      if (v) {
        const T = v.content.firstElementChild;
        T && (S = document.importNode(T, !0));
      }
    }
    if (S)
      if (S.tagName === "LI" || S.tagName === "TR")
        this._mount([S], 0, 0);
      else {
        const v = document.createElement(this.isUl ? "li" : "div");
        v.appendChild(S), this._mount([v], 0, 0);
      }
    else
      this._mount([], 0, 0);
    q(this.dom, "ln-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, C.prototype._itemsFor = function(S) {
    const v = dn();
    for (let w = this.tbody.firstElementChild; w; w = w.nextElementSibling)
      w._lnTokens && v.add(y(w._lnSeen), w);
    const T = [], p = [];
    for (let w = 0; w < S.length; w++) {
      const E = S[w];
      if (E === null) {
        p.push(this._buildPlaceholderItem());
        continue;
      }
      const L = y(E);
      T.push(L);
      const k = v.take(L);
      p.push(k && this._reuseItem(k, E) || this._buildItem(E));
    }
    return be("ln-list", this.name, T, this.tbody), p;
  }, C.prototype._reuseItem = function(S, v) {
    const T = A(S._lnSeen, v);
    return T === !1 ? null : (T !== null && (Be(S._lnTokens, v), at(S, T)), this._markItem(S, v), S);
  }, C.prototype._buildItem = function(S) {
    let v = it(this.dom, this.name + "-row", "ln-list");
    if (!v) {
      const p = this.dom.querySelector("template[data-ln-item]");
      p && (v = document.importNode(p.content, !0));
    }
    let T = v ? v.querySelector("[data-ln-item]") || v.firstElementChild : null;
    if (T)
      T._lnTokens = ci(T), Be(T._lnTokens, S), at(T, S);
    else if (S && S.html) {
      const p = document.createElement(this.isUl ? "ul" : "div");
      p.innerHTML = S.html, T = p.firstElementChild;
    } else if (T = document.createElement(this.isUl ? "li" : "div"), T.setAttribute("data-ln-item", ""), S && typeof S == "object") {
      for (const p in S)
        if (p !== "html" && S[p] != null) {
          const w = document.createElement("span");
          w.setAttribute("data-ln-field", p), w.textContent = String(S[p]), T.appendChild(w);
        }
    }
    return this._markItem(T, S), T;
  }, C.prototype._markItem = function(S, v) {
    S._lnRecord = v, S._lnTokens && (S._lnSeen = Object.assign({}, v));
    const T = y(v);
    if (T === null ? S.removeAttribute("data-ln-item-id") : S.getAttribute("data-ln-item-id") !== T && S.setAttribute("data-ln-item-id", T), this._selectable) {
      const p = T !== null && this.selectedIds.has(T);
      S.classList.toggle("ln-item-selected", p);
      const w = S.querySelector("[data-ln-item-select]");
      w && w.checked !== p && (w.checked = p);
    }
  }, C.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const S = this.tbody.querySelectorAll("[data-ln-item]");
    for (let v = 0; v < S.length; v++) {
      const T = S[v].getAttribute("data-ln-item-id"), p = T != null && this.selectedIds.has(String(T));
      S[v].classList.toggle("ln-item-selected", p);
      const w = S[v].querySelector("[data-ln-item-select]");
      w && (w.checked = p);
    }
    this._updateSelectAll();
  }, C.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const S = this;
    this._onSelectionChange = function(v) {
      const T = v.target.closest("[data-ln-item-select]");
      if (!T) return;
      const p = T.closest("[data-ln-item]");
      if (!p) return;
      const w = p.getAttribute("data-ln-item-id");
      if (w == null) {
        T.checked = !1;
        return;
      }
      T.checked ? (S.selectedIds.add(String(w)), p.classList.add("ln-item-selected")) : (S.selectedIds.delete(String(w)), p.classList.remove("ln-item-selected")), S._updateSelectAll(), S._updateFooter(), q(S.dom, "ln-list:select", {
        list: S.name,
        selectedIds: S.selectedIds,
        count: S.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ln-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const v = S._selectAllCheckbox.checked, T = S.tbody.querySelectorAll("[data-ln-item]");
      for (let p = 0; p < T.length; p++) {
        const w = T[p], E = w.getAttribute("data-ln-item-id"), L = w.querySelector("[data-ln-item-select]");
        E != null && (v ? (S.selectedIds.add(String(E)), w.classList.add("ln-item-selected")) : (S.selectedIds.delete(String(E)), w.classList.remove("ln-item-selected")), L && (L.checked = v));
      }
      q(S.dom, "ln-list:select-all", { list: S.name, selected: v }), q(S.dom, "ln-list:select", {
        list: S.name,
        selectedIds: S.selectedIds,
        count: S.selectedIds.size
      }), S._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && st(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, C.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), zt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const S = this.tbody.querySelectorAll("[data-ln-item]");
        for (let v = 0; v < S.length; v++) {
          S[v].classList.remove("ln-item-selected");
          const T = S[v].querySelector("[data-ln-item-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, C.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const S = this.tbody.querySelectorAll("[data-ln-item]");
    let v = !0, T = !1;
    for (let p = 0; p < S.length; p++) {
      const w = S[p].getAttribute("data-ln-item-id");
      if (w != null && (T = !0, !this.selectedIds.has(w))) {
        v = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = T && v;
  }, C.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    ei(this, "ln-list:request-data", "list");
  }, C.prototype._enterWindowedMode = function() {
    const S = this, v = this.dom;
    this._onCacheChange = function() {
      S._cache !== T || v.getAttribute("data-ln-list-source") !== S._boundSource || (S.totalCount = S._cache.grandTotal, S.visibleCount = S._cache.logicalTotal, S._lastTotal = S._cache.grandTotal, S.isLoaded = !0, S._initialLoaded = !0, S._vStart = -1, S._vEnd = -1, S._render(), S._updateFooter(), q(v, "ln-list:rendered", {
        list: S.name,
        total: S.totalCount,
        visible: S.visibleCount
      }));
    }, this._renderBatch = Ot(this._onCacheChange);
    const T = this._cache = Ei({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(p, w, E) {
        v.getAttribute("data-ln-list-source") === S._boundSource && q(v, "ln-list:request-data", {
          list: S.name,
          sort: p.sort,
          filters: p.filters,
          search: p.search,
          offset: w,
          limit: E,
          queryGen: S._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && st(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, C.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const S = this._declaredTotal, v = S > 0 ? S : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: v,
        filtered: v
      });
    } else
      this.dom.classList.add("ln-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, C.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && zt(this._authoredVisibility, this._selectAllCheckbox);
  }, C.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ln-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, C.prototype._updateFooter = function() {
    let S = 0, v = 0;
    this.isDataDriven ? (S = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount) : (S = this._data.length, v = this._filteredData.length);
    const T = v < S;
    if (this._totalSpan && (this._totalSpan.textContent = c(S, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = T ? c(v, this.dom) : ""), this._filteredWrap && st(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const p = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = p > 0 ? c(p, this.dom) : "", this._selectedWrap && st(this._authoredVisibility, this._selectedWrap, p === 0);
    }
  }, C.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ln-list:set-data", this._onSetData), this.dom.removeEventListener("ln-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ln-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ln-sort:change", this._onSort));
  }, C.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const S = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), S && this._renderAll(), this.dom.removeEventListener("ln-list:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ln-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ln-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const v of Array.from(this._authoredVisibility.keys())) zt(this._authoredVisibility, v);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, U(t, e, C, "ln-list", {
    attributes: g
  });
})();
(function() {
  const t = "data-ln-circular-progress", e = "lnCircularProgress";
  if (window[e] !== void 0) return;
  function i(g) {
    const h = g[e];
    h && _.call(h);
  }
  const s = {
    "data-ln-circular-progress": { type: "float", fallback: 0, min: 0, effect: i, description: "Current circular progress value" },
    "data-ln-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: i, description: "Maximum circular progress scale value" },
    "data-ln-circular-progress-label": { type: "string", effect: i, description: "Text label format or template inside circular progress" }
  }, u = "http://www.w3.org/2000/svg", l = 36, o = 16, d = 2 * Math.PI * o;
  function a(g) {
    return this.dom = g, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, f.call(this), _.call(this), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(g, h) {
    const c = document.createElementNS(u, g);
    for (const [b, n] of Object.entries(h))
      c.setAttribute(b, n);
    return c;
  }
  function f() {
    this.svg = r("svg", {
      viewBox: "0 0 " + l + " " + l,
      width: l,
      height: l
    }), this.svg.classList.add("ln-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: l / 2,
      cy: l / 2,
      r: o,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ln-circular-progress__track"), this.progressCircle = r("circle", {
      cx: l / 2,
      cy: l / 2,
      r: o,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": d,
      "stroke-dashoffset": d,
      transform: "rotate(-90 " + l / 2 + " " + l / 2 + ")"
    }), this.progressCircle.classList.add("ln-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ln-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function _() {
    const g = this.dom.getAttribute("data-ln-circular-progress"), h = this.dom.getAttribute("data-ln-circular-progress-max"), c = Di(g, h || 100), b = d - c.percentage / 100 * d;
    this.progressCircle.setAttribute("stroke-dashoffset", b);
    const n = this.dom.getAttribute("data-ln-circular-progress-label"), m = n !== null ? n : Math.round(c.percentage) + "%";
    this.labelEl.textContent = m, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(c.min)), this.dom.setAttribute("aria-valuemax", String(c.max)), this.dom.setAttribute("aria-valuenow", String(c.clampedValue)), this.dom.setAttribute("aria-valuetext", m), q(this.dom, "ln-circular-progress:change", {
      target: this.dom,
      value: c.value,
      max: c.max,
      percentage: c.percentage
    });
  }
  U(t, e, a, "ln-circular-progress", {
    attributes: s
  });
})();
(function() {
  const t = "data-ln-sortable", e = "lnSortable", i = "data-ln-sortable-handle";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-sortable": { effect: l, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ln-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function u(o) {
    this.dom = o, this.isEnabled = o.getAttribute(t) !== "disabled", this._dragging = null, o.setAttribute("aria-roledescription", "sortable list");
    const d = this;
    return this._onPointerDown = function(a) {
      d.isEnabled && d._handlePointerDown(a);
    }, o.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(a) {
      const r = a.target.closest("[" + i + "]");
      !r || !o.contains(r) || (a.preventDefault(), a.stopPropagation());
    }, o.addEventListener("click", this._onHandleClick, !0), this;
  }
  u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, u.prototype._handlePointerDown = function(o) {
    let d = o.target.closest("[" + i + "]"), a;
    if (d) {
      for (a = d; a && a.parentElement !== this.dom; )
        a = a.parentElement;
      if (!a || a.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + i + "]")) return;
      for (a = o.target; a && a.parentElement !== this.dom; )
        a = a.parentElement;
      if (!a || a.parentElement !== this.dom) return;
      d = a;
    }
    const f = Array.from(this.dom.children).indexOf(a);
    if (W(this.dom, "ln-sortable:before-drag", {
      item: a,
      index: f
    }).defaultPrevented) return;
    o.preventDefault(), o.stopPropagation(), o.stopImmediatePropagation(), d.setPointerCapture(o.pointerId), this._dragging = a, a.classList.add("ln-sortable--dragging"), a.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ln-sortable--active"), q(this.dom, "ln-sortable:drag-start", {
      item: a,
      index: f
    });
    const g = this;
    let h = null, c = null;
    const b = function(m) {
      c = m, !h && (h = requestAnimationFrame(function() {
        h = null, c && g._handlePointerMove(c);
      }));
    }, n = function(m) {
      h && (cancelAnimationFrame(h), h = null), g._handlePointerEnd(m), d.removeEventListener("pointermove", b), d.removeEventListener("pointerup", n), d.removeEventListener("pointercancel", n);
    };
    d.addEventListener("pointermove", b), d.addEventListener("pointerup", n), d.addEventListener("pointercancel", n);
  }, u.prototype._handlePointerMove = function(o) {
    if (!this._dragging) return;
    o && (o.preventDefault(), o.stopPropagation(), o.stopImmediatePropagation());
    const d = Array.from(this.dom.children), a = this._dragging;
    let r = null, f = null;
    for (let _ = 0; _ < d.length; _++) {
      const g = d[_];
      if (g === a) continue;
      const h = g.getBoundingClientRect(), c = h.top + h.height / 2;
      if (o.clientY >= h.top && o.clientY < c) {
        r = g, f = "before";
        break;
      } else if (o.clientY >= c && o.clientY <= h.bottom) {
        r = g, f = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === f)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = f;
      for (let _ = 0; _ < d.length; _++) {
        const g = d[_];
        g !== r && (g.classList.contains("ln-sortable--drop-before") && g.classList.remove("ln-sortable--drop-before"), g.classList.contains("ln-sortable--drop-after") && g.classList.remove("ln-sortable--drop-after"));
      }
      if (r) {
        const _ = f === "before" ? "ln-sortable--drop-before" : "ln-sortable--drop-after", g = f === "before" ? "ln-sortable--drop-after" : "ln-sortable--drop-before";
        r.classList.contains(g) && r.classList.remove(g), r.classList.contains(_) || r.classList.add(_);
      }
    }
  }, u.prototype._handlePointerEnd = function(o) {
    if (!this._dragging) return;
    o && (o.preventDefault(), o.stopPropagation(), o.stopImmediatePropagation());
    const d = this._dragging, a = Array.from(this.dom.children), r = a.indexOf(d);
    let f = null, _ = null;
    for (const g of a) {
      if (g.classList.contains("ln-sortable--drop-before")) {
        f = g, _ = "before";
        break;
      }
      if (g.classList.contains("ln-sortable--drop-after")) {
        f = g, _ = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const g of a)
      g.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after");
    if (d.classList.remove("ln-sortable--dragging"), d.removeAttribute("aria-grabbed"), this.dom.classList.remove("ln-sortable--active"), f && f !== d) {
      _ === "before" ? this.dom.insertBefore(d, f) : this.dom.insertBefore(d, f.nextElementSibling);
      const h = Array.from(this.dom.children).indexOf(d);
      q(this.dom, "ln-sortable:reordered", {
        item: d,
        oldIndex: r,
        newIndex: h
      });
    }
    this._dragging = null;
  };
  function l(o) {
    const d = o[e];
    if (!d) return;
    const a = o.getAttribute(t) !== "disabled";
    a !== d.isEnabled && (d.isEnabled = a, q(o, a ? "ln-sortable:enabled" : "ln-sortable:disabled", { target: o }));
  }
  U(t, e, u, "ln-sortable", {
    attributes: s
  });
})();
(function() {
  const t = "data-ln-picklist", e = "lnPicklist", i = "data-ln-picklist-list", s = "data-ln-picklist-max";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: d, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ln-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: a, description: "Maximum selectable items in the selected list" },
    "data-ln-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function l(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = o(r), this.available = r.querySelector("[" + i + '="available"]'), this.selected = r.querySelector("[" + i + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ln-picklist] requires both [" + i + '="available"] and [' + i + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const f of [this.available, this.selected])
      for (const _ of f.children)
        this._initial.push(_);
    return this.sync(), this._form = r.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, l.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, l.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, l.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let _ = 0; _ < r.length; _++)
      this._initial.includes(r[_]) || this._initial.push(r[_]);
    let f = 0;
    for (let _ = 0; _ < this._initial.length; _++) {
      const g = this._initial[_];
      if (!g.isConnected) continue;
      const h = g.querySelector('input[type="checkbox"]');
      if (!h) continue;
      let c;
      h.checked ? this.max === null || f < this.max ? (c = this.selected, f++) : (h.checked = !1, c = this.available) : c = this.available, c.appendChild(g);
    }
  }, l.prototype._onFormReset = function(r) {
    const f = this;
    setTimeout(function() {
      f._destroyed || r.defaultPrevented || f.sync();
    }, 0);
  }, l.prototype._onChange = function(r) {
    const f = r.target.closest('input[type="checkbox"]');
    if (!f) return;
    const _ = f.closest("li");
    if (!_) return;
    const g = _.parentElement;
    if (g !== this.available && g !== this.selected) return;
    if (!this.isEnabled) {
      f.checked = !f.checked;
      return;
    }
    const h = f.checked ? this.selected : this.available;
    if (g === h) return;
    if (h === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      f.checked = !f.checked, q(this.dom, "ln-picklist:max-reached", {
        max: this.max,
        item: _,
        checkbox: f,
        count: this.selected.children.length
      });
      return;
    }
    const c = { item: _, from: g, to: h, checkbox: f };
    if (W(this.dom, "ln-picklist:before-move", c).defaultPrevented) {
      f.checked = !f.checked;
      return;
    }
    const b = document.activeElement === f;
    h.appendChild(_), b && f.focus(), q(this.dom, "ln-picklist:move", c);
  };
  function o(r) {
    const f = r.getAttribute(s);
    if (f === null || f === "") return null;
    const _ = parseInt(f, 10);
    return isNaN(_) || _ < 0 ? null : _;
  }
  function d(r) {
    const f = r[e];
    if (!f) return;
    const _ = r.getAttribute(t) !== "disabled";
    _ !== f.isEnabled && (f.isEnabled = _, q(r, _ ? "ln-picklist:enabled" : "ln-picklist:disabled", { target: r }));
  }
  function a(r) {
    const f = r[e];
    f && (f.max = o(r));
  }
  U(t, e, l, "ln-picklist", {
    attributes: u
  });
})();
(function() {
  const t = "data-ln-confirm", e = "lnConfirm", i = "data-ln-confirm-state", s = "data-ln-confirm-announcer";
  if (window[e] !== void 0) return;
  function l(_, g, h) {
    return _.getAttribute(g) || h;
  }
  function o(_, g, h) {
    const c = parseFloat(_.getAttribute(g));
    return isNaN(c) || c <= 0 ? h : c;
  }
  function d(_) {
    const g = document.createElement("span");
    return g.setAttribute(s, ""), g.setAttribute("role", "alert"), g.textContent = _, g;
  }
  const a = {
    "data-ln-confirm": { prop: "confirmText", type: "string", read: l, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ln-confirm-timeout": { prop: "timeout", type: "float", read: o, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ln-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (_, g) => _.getAttribute(g) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Q(a);
  function f(_) {
    this.dom = _, $(this, _, r), this.revertTimer = null, this._submitted = !1, this.idleEl = _.querySelector("[data-ln-confirm-idle]"), this.activeEl = _.querySelector("[data-ln-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : _.textContent.trim();
    const g = this;
    return this._onClick = function(h) {
      if (!Dt(h))
        if (!g.confirming)
          h.preventDefault(), h.stopImmediatePropagation(), g._enterConfirm();
        else {
          if (g._submitted) return;
          g._submitted = !0, g._reset();
        }
    }, _.addEventListener("click", this._onClick), this;
  }
  f.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(i, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const _ = this.activeEl ? this.activeEl.textContent.trim() : "";
      _ && (this.dom.setAttribute("aria-label", _), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const _ = this.dom.querySelector("svg.ln-icon use");
      _ && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = _.getAttribute("href"), _.setAttribute("href", "#ln-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(d(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ln-confirm:waiting", { target: this.dom });
  }, f.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const _ = this, g = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      _._reset();
    }, g);
  }, f.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(i), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const _ = this.dom.querySelector("svg.ln-icon use");
      _ && this.originalIconHref && _.setAttribute("href", this.originalIconHref);
      const g = this.dom.querySelector("[" + s + "]");
      g && g.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, U(t, e, f, "ln-confirm", {
    attributes: a
  });
})();
function Wn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function fe(t, e) {
  if (typeof t != "string") return "";
  const i = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(i + 1)).replaceAll("{index}", String(i));
}
function qo(t, e) {
  const i = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let s = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(s) && s < i && (s = i), { min: i, max: s };
}
function Vn(t, e) {
  return t < e;
}
function Gn(t, e) {
  return t > e;
}
function Io(t, e = 0) {
  let i = -1;
  if (Array.isArray(t)) {
    const u = /\[(\d+)\]/g;
    for (let l = 0; l < t.length; l++) {
      const o = t[l];
      if (typeof o != "string") continue;
      u.lastIndex = 0;
      let d;
      for (; (d = u.exec(o)) !== null; ) {
        const a = parseInt(d[1], 10);
        a > i && (i = a);
      }
    }
  }
  const s = Math.max(0, Math.floor(Number(e) || 0));
  return i >= 0 ? Math.max(i + 1, s) : s;
}
function Ro(t) {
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
function Do(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let s = e.length - 1; s >= 0; s--) {
    const u = e[s].slice(1, -1);
    if (u !== "" && !/^\d+$/.test(u))
      return u;
  }
  const i = t.indexOf("[");
  return i > 0 ? t.slice(0, i) : t;
}
function Oo(t, e, i) {
  if (typeof t != "string" || e === i) return t || "";
  const s = "[" + e + "]", u = t.indexOf(s);
  return u === -1 ? t : t.slice(0, u) + "[" + i + "]" + t.slice(u + s.length);
}
(function() {
  const t = "data-ln-repeater", e = "lnRepeater", i = "data-ln-repeater-list", s = "data-ln-repeater-item", u = "data-ln-repeater-add", l = "data-ln-repeater-add-for", o = "data-ln-repeater-remove";
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ln-fill array field key" },
    "data-ln-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: _, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ln-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: _, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ln-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ln-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ln-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ln-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ln-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ln-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, a = Q(d), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function f(g) {
    this.dom = g, $(this, g, a), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const h = this;
    return this._onClick = function(c) {
      if (Dt(c)) return;
      const b = c.target.closest("[" + u + "]");
      if (b && h._ownsElement(b)) {
        if (b.disabled) return;
        c.preventDefault(), h.add(null, { focus: !0 });
        return;
      }
      const n = c.target.closest("[" + o + "]");
      if (n && h._ownsElement(n)) {
        if (n.disabled) return;
        c.preventDefault();
        const m = h._resolveItemFromDescendant(n);
        m && h.remove(m, { focusNeighbor: !0 });
      }
    }, g.addEventListener("click", this._onClick), this._onRequestAdd = function(c) {
      if (c.target !== h.dom) return;
      const b = c.detail || {};
      h.add(b.values !== void 0 ? b.values : null, {
        focus: !!b.focus
      });
    }, this._onRequestRemove = function(c) {
      if (c.target !== h.dom || !c.detail) return;
      const b = c.detail.item !== void 0 ? c.detail.item : c.detail.index;
      b != null && h.remove(b, { focusNeighbor: !!c.detail.focusNeighbor });
    }, g.addEventListener("ln-repeater:request-add", this._onRequestAdd), g.addEventListener("ln-repeater:request-remove", this._onRequestRemove), this._onReordered = function(c) {
      c.target === h.listEl && (h.reindex && h._reindexItems(), h._syncControls());
    }, this.listEl.addEventListener("ln-sortable:reordered", this._onReordered), this._onFill = function(c) {
      if (c.target === h.dom) {
        h._handleFill(c.detail);
        return;
      }
      h._form && c.target === h._form && !h.dom.hasAttribute("data-ln-fillable") && h._handleFill(c.detail);
    }, g.addEventListener("ln-fill", this._onFill), this._form = g.closest("form"), this._form && this._form !== g && this._form.addEventListener("ln-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(f.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(f.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), f.prototype._ownsElement = function(g) {
    return !!g && g.closest("[" + t + "]") === this.dom;
  }, f.prototype._getBounds = function() {
    return qo(this._minRaw, this._maxRaw);
  }, f.prototype._resolveList = function() {
    const g = this.dom.querySelectorAll("[" + i + "]");
    for (let h = 0; h < g.length; h++)
      if (this._ownsElement(g[h])) return g[h];
    return this.dom;
  }, f.prototype._getItems = function() {
    const g = this.listEl.children, h = [], c = this.listEl === this.dom;
    for (let b = 0; b < g.length; b++) {
      const n = g[b];
      n.tagName !== "TEMPLATE" && (c && !n.hasAttribute(s) || h.push(n));
    }
    return h;
  }, f.prototype._resolveItemFromDescendant = function(g) {
    let h = g;
    for (; h && h.parentElement !== this.listEl; )
      h = h.parentElement;
    return !h || h.parentElement !== this.listEl || h.tagName === "TEMPLATE" || this.listEl === this.dom && !h.hasAttribute(s) ? null : h;
  }, f.prototype._detectInitialNextIndex = function() {
    const g = this._getItems(), h = [];
    for (let c = 0; c < g.length; c++) {
      const b = g[c];
      b.hasAttribute(s) || b.setAttribute(s, "");
      const n = b.querySelectorAll("[name]");
      for (let m = 0; m < n.length; m++) {
        const y = n[m].getAttribute("name");
        y && h.push(y);
      }
      this._itemIndices.set(b, c);
    }
    return Io(h, g.length);
  }, f.prototype._cloneRow = function() {
    const g = this.templateName;
    if (g) {
      const c = this.dom.querySelectorAll('template[data-ln-template="' + g + '"]');
      for (let b = 0; b < c.length; b++)
        if (this._ownsElement(c[b]))
          return c[b].content.cloneNode(!0);
      return it(this.dom, g, "ln-repeater");
    }
    const h = this.dom.querySelectorAll("template");
    for (let c = 0; c < h.length; c++)
      if (this._ownsElement(h[c]))
        return h[c].content.cloneNode(!0);
    return nn() && console.warn("[ln-repeater] No <template> found for repeater", this.dom), null;
  }, f.prototype._applyTokens = function(g, h) {
    const c = Array.from(g.querySelectorAll("*"));
    c.unshift(g);
    for (let b = 0; b < c.length; b++) {
      const n = c[b], m = n.attributes;
      let y = null;
      for (let A = 0; A < m.length; A++) {
        const C = m[A];
        Wn(C.value) && (y || (y = /* @__PURE__ */ new Map()), y.set(C.name, C.value), n.setAttribute(C.name, fe(C.value, h)));
      }
      y && this._attrTemplates.set(n, y), n.id && (!y || !y.has("id")) && document.getElementById(n.id) && n.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const b = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      for (; b.nextNode(); ) {
        const n = b.currentNode;
        Wn(n.textContent) && (this._textTemplates.set(n, n.textContent), n.textContent = fe(n.textContent, h));
      }
    }
    this._itemIndices.set(g, h);
  }, f.prototype._populateRow = function(g, h) {
    if (h == null) return;
    const c = g.querySelectorAll("input, textarea, select");
    if (typeof h != "object") {
      for (let b = 0; b < c.length; b++) {
        const n = c[b];
        if (!(n.type === "hidden" || n.type === "button" || n.type === "submit" || n.type === "file")) {
          n.type === "checkbox" ? n.checked = ge(h) : n.value = String(h);
          break;
        }
      }
      return;
    }
    for (let b = 0; b < c.length; b++) {
      const n = c[b];
      if (n.type === "button" || n.type === "submit" || n.type === "file") continue;
      const m = n.getAttribute("data-ln-fill-as");
      let y = null;
      if (m && m in h)
        y = m;
      else if (n.name && n.name in h)
        y = n.name;
      else if (n.name) {
        const C = Do(n.name);
        C && C in h && (y = C);
      }
      if (y === null) continue;
      const A = h[y];
      if (n.type === "checkbox")
        Array.isArray(A) ? n.checked = A.indexOf(n.value) !== -1 : n.checked = ge(A);
      else if (n.type === "radio")
        n.checked = n.value === String(A);
      else if (n.type === "select-multiple" && Array.isArray(A))
        for (let C = 0; C < n.options.length; C++)
          n.options[C].selected = A.indexOf(n.options[C].value) !== -1;
      else
        n.value = A == null ? "" : String(A), n.tagName === "SELECT" && A != null && n.setAttribute("data-ln-value", String(A));
    }
    at(g, h);
  }, f.prototype._reindexItems = function() {
    const g = this._getItems();
    for (let h = 0; h < g.length; h++) {
      const c = g[h], b = this._itemIndices.has(c) ? this._itemIndices.get(c) : h, n = Array.from(c.querySelectorAll("*"));
      n.unshift(c);
      for (let m = 0; m < n.length; m++) {
        const y = n[m], A = this._attrTemplates.get(y);
        if (A)
          A.forEach(function(C, S) {
            y.setAttribute(S, fe(C, h));
          });
        else if (b !== h) {
          const C = y.getAttribute("name");
          C && C.indexOf("[" + b + "]") !== -1 && y.setAttribute("name", Oo(C, b, h));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const m = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        for (; m.nextNode(); ) {
          const y = m.currentNode, A = this._textTemplates.get(y);
          A !== void 0 && (y.textContent = fe(A, h));
        }
      }
      this._itemIndices.set(c, h);
    }
    this._nextIndex = g.length, q(this.dom, "ln-repeater:reindexed", {
      target: this.dom,
      count: g.length
    });
  }, f.prototype._getAddTriggers = function() {
    const g = [], h = this.dom.querySelectorAll("[" + u + "]");
    for (let c = 0; c < h.length; c++)
      this._ownsElement(h[c]) && g.push(h[c]);
    if (this.dom.id) {
      const c = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, b = document.querySelectorAll("[" + l + '="' + c + '"]');
      for (let n = 0; n < b.length; n++)
        g.push(b[n]);
    }
    return g;
  }, f.prototype._snapshotTrigger = function(g) {
    this._triggerSnapshots.has(g) || this._triggerSnapshots.set(g, {
      disabled: g.disabled,
      ariaDisabled: g.getAttribute("aria-disabled")
    });
  }, f.prototype._restoreTrigger = function(g) {
    const h = this._triggerSnapshots.get(g);
    h && (g.disabled = h.disabled, h.ariaDisabled !== null ? g.setAttribute("aria-disabled", h.ariaDisabled) : g.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(g));
  }, f.prototype._syncControls = function() {
    const g = this._getBounds(), h = this._getItems(), c = h.length, b = Vn(c, g.max), n = Gn(c, g.min), m = this._getAddTriggers();
    for (let y = 0; y < m.length; y++) {
      const A = m[y];
      this._snapshotTrigger(A), A.disabled = !b, b ? A.removeAttribute("aria-disabled") : A.setAttribute("aria-disabled", "true");
    }
    for (let y = 0; y < h.length; y++) {
      const A = h[y].querySelectorAll("[" + o + "]");
      for (let C = 0; C < A.length; C++) {
        const S = A[C];
        this._ownsElement(S) && (this._snapshotTrigger(S), S.disabled = !n, n ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true"));
      }
    }
  }, f.prototype._ensureMin = function() {
    const g = this._getBounds();
    let h = g.min;
    for (; this._getItems().length < g.min && h-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, f.prototype._handleFill = function(g) {
    if (g == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const h = this.templateName;
    if (!h || !(h in g)) return;
    const c = Ro(g[h]);
    if (c === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const b = this._getBounds(), n = Math.min(c.length, b.max);
    for (let m = 0; m < n; m++)
      this.add(c[m], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, f.prototype._focusFirstControl = function(g) {
    if (!g) return;
    const h = g.querySelector(r);
    h && typeof h.focus == "function" && h.focus();
  }, f.prototype._focusAfterRemove = function(g) {
    const h = this._getItems();
    if (h.length > 0) {
      const b = h[Math.min(g, h.length - 1)], n = b.querySelector(r) || b.querySelector("[" + o + "]:not(:disabled)");
      if (n && typeof n.focus == "function") {
        n.focus();
        return;
      }
    }
    const c = this._getAddTriggers();
    for (let b = 0; b < c.length; b++)
      if (!c[b].disabled && typeof c[b].focus == "function") {
        c[b].focus();
        return;
      }
  }, f.prototype.add = function(g, h) {
    if (this._destroyed) return null;
    const c = h || {}, b = this._getBounds(), n = this._getItems().length;
    if (!Vn(n, b.max))
      return q(this.dom, "ln-repeater:max-reached", {
        target: this.dom,
        max: b.max,
        count: n
      }), null;
    const m = this.reindex ? n : this._nextIndex;
    if (!c._silent && W(this.dom, "ln-repeater:before-add", {
      target: this.dom,
      index: m,
      count: n
    }).defaultPrevented)
      return null;
    const y = this._cloneRow();
    if (!y) return null;
    const A = y.firstElementChild;
    return A ? (A.hasAttribute(s) || A.setAttribute(s, ""), this._applyTokens(A, m), this._populateRow(A, g), this.listEl.appendChild(A), this._nextIndex = Math.max(this._nextIndex + 1, m + 1), this._syncControls(), c.focus && this._focusFirstControl(A), c._silent || q(this.dom, "ln-repeater:added", {
      target: this.dom,
      item: A,
      index: m,
      count: this._getItems().length
    }), A) : null;
  }, f.prototype.remove = function(g, h) {
    if (this._destroyed) return !1;
    const c = h || {}, b = this._getBounds(), n = this._getItems();
    let m = null, y = -1;
    if (typeof g == "number" ? (y = g, m = n[y] || null) : (m = g, y = n.indexOf(m)), !m || y === -1) return !1;
    if (!c.force && !Gn(n.length, b.min))
      return q(this.dom, "ln-repeater:min-reached", {
        target: this.dom,
        min: b.min,
        count: n.length
      }), !1;
    const A = this._itemIndices.has(m) ? this._itemIndices.get(m) : y;
    if (!c._silent && W(this.dom, "ln-repeater:before-remove", {
      target: this.dom,
      item: m,
      index: A,
      count: n.length
    }).defaultPrevented)
      return !1;
    const C = !!(document.activeElement && m.contains(document.activeElement));
    return m.parentNode && m.parentNode.removeChild(m), this.reindex && !c._skipReindex && this._reindexItems(), this._syncControls(), c.focusNeighbor && C && this._focusAfterRemove(y), c._silent || q(this.dom, "ln-repeater:removed", {
      target: this.dom,
      item: m,
      index: A,
      count: this._getItems().length
    }), !0;
  }, f.prototype.clear = function(g) {
    if (this._destroyed) return;
    const h = g || {}, c = this._getItems();
    for (let b = c.length - 1; b >= 0 && this.remove(c[b], {
      force: !!h.force,
      _silent: !!h._silent,
      _skipReindex: !0
    }); b--)
      ;
    this.reindex && !h._silent && this._reindexItems(), this._syncControls();
  }, f.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ln-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.listEl.removeEventListener("ln-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ln-fill", this._onFill);
      for (const g of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(g);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function _(g) {
    const h = g[e];
    h && (h._ensureMin(), h._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(g) {
    if (Dt(g)) return;
    const h = g.target.closest("[" + l + "]");
    if (!h || h.disabled) return;
    const c = h.getAttribute(l);
    if (!c) return;
    const b = document.getElementById(c);
    b && (g.preventDefault(), q(b, "ln-repeater:request-add", { focus: !0 }));
  }), U(t, e, f, "ln-repeater", {
    attributes: d
  });
})();
function Mo(t, e, i = "") {
  return !t || !e ? "" : i ? `${i}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function No(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Fo(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function $n(t, e = {}) {
  if (!t) return { ...e };
  if (typeof t == "object" && t !== null && !Array.isArray(t))
    return { ...t };
  if (typeof t == "string")
    try {
      const i = JSON.parse(t);
      if (typeof i == "object" && i !== null && !Array.isArray(i))
        return i;
    } catch {
    }
  return { ...e };
}
function Fe(t, e = {}, i = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const u = new Intl.DisplayNames(i ? [i] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (u) return u;
    } catch {
    }
  return t;
}
function Po(t, e, i = "") {
  if (!t || typeof t != "object") return [];
  const s = e instanceof Set ? e : new Set(e || []), u = (i || "").toLowerCase().trim(), l = [];
  for (const [o, d] of Object.entries(t)) {
    const a = o.toLowerCase().trim();
    !s.has(o) && !s.has(a) && (!u || a !== u) && l.push([o, d]);
  }
  return l;
}
function Bo(t, e, i = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (i) {
    const s = i.replace(/\]/g, "").split("[").filter(Boolean);
    let u = t;
    for (let d = 0; d < s.length; d++) {
      if (u == null || typeof u != "object") {
        u = void 0;
        break;
      }
      u = u[s[d]];
    }
    if (u && typeof u == "object" && u[e] !== void 0 && u[e] !== null)
      return String(u[e]);
    const l = `${i}[${e}]`;
    if (t[l] !== void 0 && t[l] !== null)
      return String(t[l]);
    const o = `${i}.${e}`;
    return t[o] !== void 0 && t[o] !== null ? String(t[o]) : "";
  }
  return t[e] !== void 0 && t[e] !== null ? String(t[e]) : "";
}
(function() {
  const t = "data-ln-translations", e = "lnTranslations";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-translations": { type: "marker", description: "Mounts multi-language translation coordinator on form container" },
    "data-ln-translations-default": { prop: "defaultLang", read: V, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ln-translations-placeholder": { prop: "placeholderLabel", read: V, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ln-translations-remove-label": { prop: "removeLabel", read: V, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ln-translations-locales": { prop: "_localesRaw", read: hn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ln-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ln-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ln-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ln-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ln-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ln-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ln-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ln-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, s = Q(i);
  function u(l) {
    this.dom = l, $(this, l, s), this.dict = un(l, "data-ln-translations-dict"), this.locale = X(l), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = l.querySelector("[data-ln-translations-active]"), this.menuEl = l.querySelector("[data-ln-translations-menu]") || l.querySelector("[data-ln-dropdown] > [data-ln-toggle]"), this.locales = $n(this._localesRaw, {}), this._applyDefaultLang();
    const o = this;
    return this.menuEl && (this._boundMenuClick = function(d) {
      if (Dt(d)) return;
      const a = d.target.closest("button[data-ln-translations-lang]");
      if (!a || !o.menuEl.contains(a)) return;
      d.preventDefault(), d.stopPropagation();
      const r = a.getAttribute("data-ln-translations-lang");
      o.menuEl.getAttribute("data-ln-toggle") === "open" && o.menuEl.setAttribute("data-ln-toggle", "close"), r && o.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(d) {
      if (Dt(d)) return;
      const a = d.target.closest("button");
      if (!a || !o.badgesEl.contains(a)) return;
      const r = a.closest("[data-ln-translations-lang]"), f = r ? r.getAttribute("data-ln-translations-lang") : null;
      f && (d.preventDefault(), d.stopPropagation(), o.removeLanguage(f));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(d) {
      d.detail && d.detail.lang && o.addLanguage(d.detail.lang, d.detail.values);
    }, this._onRequestRemove = function(d) {
      d.detail && d.detail.lang && o.removeLanguage(d.detail.lang);
    }, l.addEventListener("ln-translations:request-add", this._onRequestAdd), l.addEventListener("ln-translations:request-remove", this._onRequestRemove), this._onFill = function(d) {
      if (d.target !== o.dom || (o._clearLanguages(), !d.detail)) return;
      const a = $n(d.detail.trans);
      for (const r of Object.keys(a))
        o.addLanguage(r, a[r]);
    }, l.addEventListener("ln-fill", this._onFill), this._detectExisting(), this;
  }
  u.prototype._applyDefaultLangToWrapper = function(l) {
    if (!this.defaultLang || !l) return;
    const o = l.querySelectorAll("input:not([data-ln-translatable-lang]), textarea:not([data-ln-translatable-lang]), select:not([data-ln-translatable-lang])");
    for (const d of o)
      d.setAttribute("data-ln-translatable-lang", this.defaultLang), this._flaggedOriginals.add(d);
  }, u.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const l = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const o of l)
      this._applyDefaultLangToWrapper(o);
  }, u.prototype._cloneForWrapper = function(l, o, d) {
    if (!l || !o || l.querySelector('[data-ln-translatable-lang="' + o + '"]')) return;
    const a = l.getAttribute("data-ln-translatable"), r = l.getAttribute("data-ln-translations-prefix") || "", f = l.querySelector('[data-ln-translatable-lang="' + this.defaultLang + '"]') || l.querySelector("input, textarea, select");
    if (!f) return;
    const _ = Fe(o, this.locales, this.locale), g = this.dict && this.dict.placeholder || this.placeholderLabel, h = No(g, _), c = f.cloneNode(f.tagName === "SELECT");
    c.name = Mo(a, o, r), c.value = d ? Bo(d, a, r) : "", c.removeAttribute("id"), "placeholder" in c && (c.placeholder = h), c.setAttribute("aria-label", h), c.setAttribute("data-ln-translatable-lang", o);
    const b = l.querySelectorAll("[data-ln-translatable-lang]"), n = b.length > 0 ? b[b.length - 1] : f;
    n.parentNode.insertBefore(c, n.nextSibling), this._clonedFields.add(c);
  }, u.prototype._syncWrapper = function(l) {
    if (l) {
      this._applyDefaultLangToWrapper(l);
      for (const o of this.activeLanguages)
        this._cloneForWrapper(l, o, null);
    }
  }, u.prototype._onSubtreeChange = function(l) {
    if (!(!l || !l.addedNodes || !l.addedNodes.length))
      for (let o = 0; o < l.addedNodes.length; o++) {
        const d = l.addedNodes[o];
        if (d.nodeType === 1 && (d.matches && d.matches("[data-ln-translatable]") && this._syncWrapper(d), d.querySelectorAll)) {
          const a = d.querySelectorAll("[data-ln-translatable]");
          for (let r = 0; r < a.length; r++)
            this._syncWrapper(a[r]);
        }
      }
  }, u.prototype._detectExisting = function() {
    const l = this.dom.querySelectorAll("[data-ln-translatable-lang]");
    for (const o of l) {
      const d = o.getAttribute("data-ln-translatable-lang");
      d && d !== this.defaultLang && this.activeLanguages.add(d);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, u.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const l = Po(this.locales, this.activeLanguages, this.defaultLang);
    for (let d = 0; d < l.length; d++) {
      const [a, r] = l[d], f = it(this.dom, "ln-translations-menu-item") || _e("ln-translations-menu-item", "ln-translations");
      if (!f) return;
      const _ = f.querySelector("[data-ln-translations-lang]");
      _ && (_.setAttribute("data-ln-translations-lang", a), _.textContent = r, this.menuEl.appendChild(f));
    }
    const o = this.dom.querySelector("[data-ln-translations-add]");
    o && (this._triggerHiddenSnapshots.has(o) || this._triggerHiddenSnapshots.set(o, o.hidden), o.hidden = l.length === 0);
  }, u.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const l = this, o = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(d) {
      const a = it(l.dom, "ln-translations-badge") || _e("ln-translations-badge", "ln-translations");
      if (!a) return;
      const r = a.querySelector("[data-ln-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ln-translations-lang", d);
      const f = Fe(d, l.locales, l.locale), _ = r.querySelector("span");
      _ && (_.textContent = f);
      const g = r.querySelector("button");
      g && g.setAttribute("aria-label", Fo(o, f)), l.badgesEl.appendChild(a);
    });
  }, u.prototype._removeLanguageFields = function(l) {
    const o = this.dom.querySelectorAll('[data-ln-translatable-lang="' + l + '"]');
    for (const d of o)
      this._clonedFields.delete(d), d.parentNode.removeChild(d);
    this.activeLanguages.delete(l);
  }, u.prototype._clearLanguages = function() {
    for (const l of Array.from(this.activeLanguages))
      this._removeLanguageFields(l);
    this._updateDropdown(), this._updateBadges();
  }, u.prototype.addLanguage = function(l, o) {
    if (!l || l === this.defaultLang || this.activeLanguages.has(l)) return;
    const d = Fe(l, this.locales, this.locale);
    if (W(this.dom, "ln-translations:before-add", {
      target: this.dom,
      lang: l,
      langName: d
    }).defaultPrevented) return;
    this.activeLanguages.add(l), o = o || {};
    const r = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const f of r)
      this._cloneForWrapper(f, l, o);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ln-translations:added", {
      target: this.dom,
      lang: l,
      langName: d
    });
  }, u.prototype.sync = function() {
    const l = this.dom.querySelectorAll("[data-ln-translatable]");
    for (const o of l)
      this._syncWrapper(o);
  }, u.prototype.removeLanguage = function(l) {
    !l || l === this.defaultLang || !this.activeLanguages.has(l) || W(this.dom, "ln-translations:before-remove", {
      target: this.dom,
      lang: l
    }).defaultPrevented || (this._removeLanguageFields(l), this._updateDropdown(), this._updateBadges(), q(this.dom, "ln-translations:removed", {
      target: this.dom,
      lang: l
    }));
  }, u.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, u.prototype.hasLanguage = function(l) {
    return this.activeLanguages.has(l);
  }, u.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const o of this._clonedFields)
      o.parentNode && o.parentNode.removeChild(o);
    this._clonedFields.clear();
    for (const o of this._flaggedOriginals)
      o.removeAttribute("data-ln-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const l = this.dom.querySelector("[data-ln-translations-add]");
    l && this._triggerHiddenSnapshots.has(l) && (l.hidden = this._triggerHiddenSnapshots.get(l), this._triggerHiddenSnapshots.delete(l)), this.dom.removeEventListener("ln-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, U(t, e, u, "ln-translations", {
    attributes: i,
    onSubtreeChange: function(l, o) {
      l[e] && l[e]._onSubtreeChange(o);
    }
  });
})();
const Uo = "ln-autosave:", Ho = 1e3;
function zo(t, e) {
  return e ? Uo + (t || "") + ":" + e : null;
}
function Ko(t, e = Ho) {
  if (t == null) return 0;
  if (t === "") return e;
  const i = parseInt(String(t), 10);
  return isNaN(i) || i < 0 ? e : i;
}
(function() {
  const t = "data-ln-autosave", e = "lnAutosave", i = "data-ln-autosave-clear", s = "data-ln-autosave-debounce-input", u = '[data-ln-autosave-exclude], input[type="password"]';
  if (window[e] !== void 0) return;
  const l = {
    "data-ln-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ln-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ln-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ln-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function o(a) {
    const r = a.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function d(a) {
    const f = a.getAttribute(t) || a.id, _ = zo(window.location.pathname, f);
    if (!_) {
      console.warn("ln-autosave: form needs an id or data-ln-autosave value", a);
      return;
    }
    this.dom = a, this.key = _;
    let g = null;
    function h() {
      const m = on(a, { exclude: u });
      try {
        localStorage.setItem(_, JSON.stringify(m));
      } catch {
        return;
      }
      q(a, "ln-autosave:saved", { target: a, data: m });
    }
    function c() {
      let m;
      try {
        m = localStorage.getItem(_);
      } catch {
        return;
      }
      if (!m) return;
      let y;
      try {
        y = JSON.parse(m);
      } catch {
        return;
      }
      if (W(a, "ln-autosave:before-restore", { target: a, data: y }).defaultPrevented) return;
      const C = sn(a, y);
      for (let S = 0; S < C.length; S++)
        C[S].dispatchEvent(new Event("input", { bubbles: !0 })), C[S].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(a, "ln-autosave:restored", { target: a, data: y });
    }
    function b() {
      try {
        localStorage.removeItem(_);
      } catch {
        return;
      }
      q(a, "ln-autosave:cleared", { target: a });
    }
    this._onFocusout = function(m) {
      const y = m.target;
      o(y) && y.name && !y.matches(u) && h();
    }, this._onChange = function(m) {
      const y = m.target;
      o(y) && y.name && !y.matches(u) && h();
    }, this._onSubmit = function() {
      b();
    }, this._onReset = function() {
      b();
    }, this._onClearClick = function(m) {
      m.target.closest("[" + i + "]") && b();
    }, a.addEventListener("focusout", this._onFocusout), a.addEventListener("change", this._onChange), a.addEventListener("submit", this._onSubmit), a.addEventListener("reset", this._onReset), a.addEventListener("click", this._onClearClick);
    const n = Ko(a.getAttribute(s));
    return n > 0 && (this._onInput = function(m) {
      const y = m.target;
      !o(y) || !y.name || y.matches(u) || (g !== null && clearTimeout(g), g = setTimeout(h, n));
    }, a.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return g;
    }, c(), this;
  }
  d.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const a = this._getInputTimer();
        a !== null && clearTimeout(a);
      }
      delete this.dom[e];
    }
  }, U(t, e, d, "ln-autosave", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-editor", e = "lnEditor";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-editor": { type: "marker", description: "Mounts rich text editor instance on container" },
    "data-ln-editor-action": { type: "enum", values: ["bold", "italic", "underline", "strikethrough", "heading-2", "heading-3", "heading-4", "blockquote", "code", "paragraph", "ordered-list", "unordered-list", "link", "unlink", "clear", "confirm-link", "cancel-link"], description: "Rich text toolbar formatting action" },
    "data-ln-editor-source": { type: "string", description: "Selector or ID of backing textarea synchronized with editor content" }
  }, s = {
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
  }, u = {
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
  }, o = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let d = 0;
  function a(m) {
    return !!(u[m] || l[m] || o[m] || m === "link");
  }
  function r(m) {
    this.dom = m;
    const y = this;
    if (this._textarea = m.querySelector("textarea"), !this._textarea)
      return console.warn("[ln-editor] No <textarea> found inside", m), this;
    const A = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ln-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ln-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), A && this._surface.setAttribute("data-placeholder", A);
    const C = this._textarea.id;
    if (C) {
      const p = m.querySelector('label[for="' + C + '"]');
      p && (p.id || (p.id = C + "-label"), this._surface.setAttribute("aria-labelledby", p.id));
    }
    this._surface.id = C ? C + "-surface" : "ln-editor-surface-" + ++d;
    const S = this._textarea.value.trim();
    S && (this._surface.innerHTML = S);
    const v = m.querySelector('[role="toolbar"]');
    if (v && v.nextSibling ? m.insertBefore(this._surface, v.nextSibling) : m.appendChild(this._surface), v) {
      v.setAttribute("aria-controls", this._surface.id);
      const p = v.querySelectorAll("[data-ln-editor-action]");
      for (let w = 0; w < p.length; w++) {
        const E = p[w].getAttribute("data-ln-editor-action");
        a(E) && p[w].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      y._syncToTextarea(), q(y.dom, "ln-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      });
    }, this._onMousedownToolbar = function(p) {
      p.target.closest("[data-ln-editor-action]") && p.preventDefault();
    }, this._onClickToolbar = function(p) {
      const w = p.target.closest("[data-ln-editor-action]");
      if (!w) return;
      const E = w.getAttribute("data-ln-editor-action");
      y._execAction(E);
    }, this._onPaste = function(p) {
      g(y, p);
    }, this._onKeydown = function(p) {
      b(y, p);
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
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), v && (v.addEventListener("mousedown", this._onMousedownToolbar), v.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(p) {
      const w = p.detail && p.detail.html;
      w !== void 0 && (y._surface.innerHTML = w, y._syncToTextarea(), q(y.dom, "ln-editor:changed", {
        html: y._textarea.value,
        target: y.dom
      }));
    }, m.addEventListener("ln-editor:set-content", this._onSetContent);
    const T = this._textarea.form;
    return T && (this._onFormReset = function() {
      setTimeout(function() {
        y._surface.innerHTML = y._textarea.value, q(m, "ln-editor:changed", {
          html: y._textarea.value,
          target: m
        });
      }, 0);
    }, T.addEventListener("reset", this._onFormReset)), this;
  }
  r.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, r.prototype._execAction = function(m) {
    if (!(!m || W(this.dom, "ln-editor:before-change", {
      action: m,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), u[m])
        document.execCommand(u[m], !1, null);
      else if (l[m]) {
        const A = l[m], C = f(this._surface);
        C && C.toLowerCase() === A ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + A + ">");
      } else o[m] ? document.execCommand(o[m], !1, null) : m === "link" ? n(this) : m === "unlink" ? document.execCommand("unlink", !1, null) : m === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, r.prototype._updateActiveStates = function() {
    const m = this.dom.querySelector('[role="toolbar"]');
    if (!m) return;
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return;
    const A = y.anchorNode;
    if (!A || !this._surface.contains(A)) return;
    const C = m.querySelectorAll("[data-ln-editor-action]");
    for (let S = 0; S < C.length; S++) {
      const v = C[S], T = v.getAttribute("data-ln-editor-action");
      let p = !1;
      if (u[T])
        try {
          p = document.queryCommandState(u[T]);
        } catch {
        }
      else if (l[T]) {
        const w = f(this._surface);
        p = w && w.toLowerCase() === l[T];
      } else if (o[T])
        try {
          p = document.queryCommandState(o[T]);
        } catch {
        }
      else T === "link" && (p = !!_(y.anchorNode, "A", this._surface));
      if (a(T)) {
        const w = String(p);
        v.getAttribute("aria-pressed") !== w && v.setAttribute("aria-pressed", w);
      }
      p ? v.classList.contains("ln-editor-active") || v.classList.add("ln-editor-active") : v.classList.contains("ln-editor-active") && v.classList.remove("ln-editor-active");
    }
  }, r.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, r.prototype.setHTML = function(m) {
    this._surface && (this._surface.innerHTML = m, this._syncToTextarea(), q(this.dom, "ln-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, r.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const m = this.dom.querySelector('[role="toolbar"]');
    m && (m.removeEventListener("mousedown", this._onMousedownToolbar), m.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ln-editor:set-content", this._onSetContent);
    const y = this._textarea ? this._textarea.form : null;
    if (y && this._onFormReset && y.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ln-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const A = this.dom.querySelector(".ln-editor__link-popover");
      A && A.remove();
    }
    delete this.dom[e];
  };
  function f(m) {
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return null;
    let A = y.anchorNode;
    if (!A) return null;
    for (; A && A !== m; ) {
      if (A.nodeType === 1) {
        const C = A.tagName;
        if (C === "H2" || C === "H3" || C === "H4" || C === "BLOCKQUOTE" || C === "PRE" || C === "P")
          return C;
      }
      A = A.parentNode;
    }
    return null;
  }
  function _(m, y, A) {
    for (; m && m !== A; ) {
      if (m.nodeType === 1 && m.tagName === y)
        return m;
      m = m.parentNode;
    }
    return null;
  }
  function g(m, y) {
    y.preventDefault();
    let A = "";
    if (y.clipboardData && (A = y.clipboardData.getData("text/html"), !A)) {
      const S = y.clipboardData.getData("text/plain");
      S && (A = S.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), A = "<p>" + A + "</p>");
    }
    if (!A) return;
    const C = h(A);
    C && document.execCommand("insertHTML", !1, C);
  }
  function h(m) {
    const y = document.createElement("div");
    return y.innerHTML = m, c(y), y.innerHTML;
  }
  function c(m) {
    const y = Array.from(m.childNodes);
    for (let A = 0; A < y.length; A++) {
      const C = y[A];
      if (C.nodeType !== 3) {
        if (C.nodeType !== 1) {
          m.removeChild(C);
          continue;
        }
        if (s[C.tagName]) {
          const S = Array.from(C.attributes);
          for (let v = 0; v < S.length; v++) {
            const T = S[v].name;
            if (C.tagName === "A" && T === "href") {
              const p = C.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(p) || C.removeAttribute("href");
            } else
              C.removeAttribute(T);
          }
          C.tagName === "A" && C.setAttribute("rel", "noopener noreferrer"), c(C);
        } else {
          for (; C.firstChild; )
            m.insertBefore(C.firstChild, C);
          m.removeChild(C);
        }
      }
    }
  }
  function b(m, y) {
    if (!(y.ctrlKey || y.metaKey)) return;
    let A = null;
    switch (y.key.toLowerCase()) {
      case "b":
        A = "bold";
        break;
      case "i":
        A = "italic";
        break;
      case "u":
        A = "underline";
        break;
      case "k":
        A = "link";
        break;
    }
    A && (y.preventDefault(), m._execAction(A));
  }
  function n(m) {
    const y = window.getSelection();
    if (!y || y.rangeCount === 0) return;
    const A = _(y.anchorNode, "A", m._surface), C = y.getRangeAt(0).cloneRange();
    m._closeLinkPopover && m._closeLinkPopover();
    const S = it(m.dom, "ln-editor-link-popover", "ln-editor");
    if (!S) return;
    const v = S.firstElementChild;
    if (!v) return;
    const T = v.querySelector('input[type="url"]'), p = v.querySelector('[data-ln-editor-action="confirm-link"]'), w = v.querySelector('[data-ln-editor-action="cancel-link"]');
    A && (T.value = A.getAttribute("href") || "");
    const E = m.dom.querySelector('[role="toolbar"]');
    E ? E.after(v) : m.dom.insertBefore(v, m._surface), T.focus();
    function L() {
      const F = window.getSelection();
      F.removeAllRanges(), F.addRange(C);
    }
    function k() {
      document.removeEventListener("mousedown", N), m._closeLinkPopover = null, v.remove();
    }
    function x() {
      const F = T.value.trim();
      if (k(), L(), m._surface.focus(), F)
        if (A)
          A.setAttribute("href", F), A.setAttribute("rel", "noopener noreferrer"), m._syncToTextarea(), q(m.dom, "ln-editor:changed", {
            html: m._textarea.value,
            target: m.dom
          });
        else {
          document.execCommand("createLink", !1, F);
          const B = window.getSelection();
          if (B && B.anchorNode) {
            const z = _(B.anchorNode, "A", m._surface);
            z && (z.setAttribute("rel", "noopener noreferrer"), m._syncToTextarea());
          }
        }
      else A && document.execCommand("unlink", !1, null);
    }
    function R() {
      k(), L(), m._surface.focus();
    }
    function D() {
      k();
    }
    function N(F) {
      const B = m.dom.contains(F.target) && F.target.closest('[data-ln-editor-action="link"]');
      !v.contains(F.target) && !B && D();
    }
    m._closeLinkPopover = k, p.addEventListener("click", x), w.addEventListener("click", R), T.addEventListener("keydown", function(F) {
      F.key === "Enter" ? (F.preventDefault(), x()) : F.key === "Escape" && (F.preventDefault(), R());
    }), document.addEventListener("mousedown", N);
  }
  U(t, e, r, "ln-editor", {
    attributes: i
  });
})();
(function() {
  const t = "lnFill";
  if (window[t] !== void 0) return;
  const e = { lnFillForm: !0, lnFillStore: !0 };
  function i(u) {
    const l = {}, o = u.dataset;
    for (const d in o) {
      if (!d.startsWith("lnFill") || e[d]) continue;
      const a = d.slice(6);
      a && (l[a.charAt(0).toLowerCase() + a.slice(1)] = o[d]);
    }
    return l;
  }
  function s(u, l) {
    const o = window.CSS && CSS.escape ? CSS.escape(l) : l, d = document.querySelectorAll('[data-ln-fill-id="' + o + '"]');
    if (d.length === 0) return null;
    for (let a = 0; a < d.length; a++) {
      const r = d[a].getAttribute("data-ln-fill-form");
      if (r) {
        const f = document.getElementById(r);
        if (f && u.contains(f)) return d[a];
      }
    }
    return d[0];
  }
  document.addEventListener("click", function(u) {
    if (u.ctrlKey || u.metaKey || u.button === 1) return;
    const l = u.target.closest("[data-ln-fill-form]");
    if (!l) return;
    const o = l.getAttribute("data-ln-fill-form"), d = document.getElementById(o);
    if (!d) return;
    const a = i(l), r = Object.keys(a).length > 0;
    window.lnCore.lnFill(d, r ? a : null);
  }), document.addEventListener("ln-fill:request", function(u) {
    const l = u.detail;
    if (!l) return;
    const o = u.target, d = l.id;
    if (d == null) {
      window.lnCore.lnFill(o, null);
      return;
    }
    const a = s(o, d);
    if (!a) return;
    const r = i(a);
    window.lnCore.lnFill(o, r);
  }), window[t] = !0;
})();
function jo(t, e = "-") {
  if (t == null) return "";
  const i = e || "-", s = i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, i).replace(new RegExp(`${s}+`, "g"), i).replace(new RegExp(`^${s}+|${s}+$`, "g"), "");
}
(function() {
  const t = "data-ln-slug-from", e = "lnSlug";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-slug-from": { prop: "sourceName", type: "string", read: V, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, s = Q(i), u = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function l(o) {
    if (o.tagName !== "INPUT")
      return console.warn("[ln-slug] Can only be applied to <input>, got:", o.tagName), this;
    const d = o.form;
    if (!d)
      return console.warn("[ln-slug] Slug input is not inside a <form>:", o), this;
    $(this, o, s);
    const a = d.elements[this.sourceName];
    if (!a)
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" not found in form:', o), this;
    if (typeof a.addEventListener != "function")
      return console.warn('[ln-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', o), this;
    this.dom = o, this.form = d, this.source = a, this._pristine = o.value === "", this._mirroring = !1;
    const r = this;
    return an(o, u, {
      get: function() {
        return u.get.call(o);
      },
      set: function(f) {
        u.set.call(o, f), r._mirroring || (r._pristine = f === "" || f === null || f === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = r.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        r._pristine = r.dom.value === "";
      }, 0);
    }, a.addEventListener("input", this._onSource), o.addEventListener("input", this._onSlug), d.addEventListener("reset", this._onFormReset), this._pristine && a.value && a.value.trim() !== "" && this._mirror(), this;
  }
  l.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = jo(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", u), delete this.dom[e]);
  }, U(t, e, l, "ln-slug", {
    attributes: i
  });
})();
function Wo(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const i = typeof e == "number" ? e : e.getTime(), s = t.getTime(), u = Math.floor((s - i) / 1e3), l = Math.abs(u);
  return l < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : l < 60 ? { value: u, unit: "second", isOlderThanMonth: !1 } : l < 3600 ? { value: Math.round(u / 60), unit: "minute", isOlderThanMonth: !1 } : l < 86400 ? { value: Math.round(u / 3600), unit: "hour", isOlderThanMonth: !1 } : l < 604800 ? { value: Math.round(u / 86400), unit: "day", isOlderThanMonth: !1 } : l < 2592e3 ? { value: Math.round(u / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(u / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function he(t, e, i = /* @__PURE__ */ new Date()) {
  switch (t) {
    case "full":
      return { dateStyle: "long", timeStyle: "short" };
    case "date":
      return { dateStyle: "medium" };
    case "time":
      return { timeStyle: "short" };
    case "short":
    default: {
      const s = { month: "short", day: "numeric" };
      return e && e.getFullYear() !== i.getFullYear() && (s.year = "numeric"), s;
    }
  }
}
(function() {
  const t = "data-ln-time", e = "lnTime";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: T, description: "Time format style preset or activator" },
    "data-ln-time-locale": { type: "string", effect: T, description: "BCP 47 language tag override for time formatting" }
  }, s = {}, u = {};
  function l(E) {
    return E.getAttribute("data-ln-time-locale") || X(E);
  }
  function o(E, L) {
    const k = (E || "") + "|" + JSON.stringify(L);
    return s[k] || (s[k] = new Intl.DateTimeFormat(E, L)), s[k];
  }
  function d(E) {
    const L = E || "";
    return u[L] || (u[L] = new Intl.RelativeTimeFormat(E, { numeric: "auto", style: "narrow" })), u[L];
  }
  const a = /* @__PURE__ */ new Set();
  let r = null;
  function f() {
    r || (r = setInterval(g, 6e4));
  }
  function _() {
    r && (clearInterval(r), r = null);
  }
  function g() {
    for (const E of a) {
      if (!document.body.contains(E.dom)) {
        a.delete(E);
        continue;
      }
      y(E);
    }
    a.size === 0 && _();
  }
  function h(E, L) {
    const k = xt(L), x = (L || "").toLowerCase().split("-")[0], R = o(L, he("full", E)), D = R.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && D !== x && k.monthsLong) {
      const N = k.monthsLong[E.getMonth()], F = E.getDate(), B = E.getFullYear(), z = String(E.getHours()).padStart(2, "0"), K = String(E.getMinutes()).padStart(2, "0");
      return `${F} ${N} ${B}, ${z}:${K}`;
    }
    return R.format(E);
  }
  function c(E, L) {
    const k = he("short", E), x = xt(L), R = (L || "").toLowerCase().split("-")[0], D = o(L, k), N = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (x && N !== R && x.monthsShort) {
      const F = x.monthsShort[E.getMonth()], B = E.getDate(), z = k.year ? " " + E.getFullYear() : "";
      return `${B} ${F}${z}`;
    }
    return D.format(E);
  }
  function b(E, L) {
    return o(L, he("date", E)).format(E);
  }
  function n(E, L) {
    return o(L, he("time", E)).format(E);
  }
  function m(E, L) {
    const k = Wo(E);
    return k.isOlderThanMonth ? c(E, L) : d(L).format(k.value, k.unit);
  }
  function y(E) {
    const L = E.dom.getAttribute("datetime");
    if (!L) return;
    const k = rt(L);
    if (!k) return;
    const x = E.dom.getAttribute(t) || "short", R = l(E.dom);
    let D;
    switch (x) {
      case "relative":
        D = m(k, R);
        break;
      case "full":
        D = h(k, R);
        break;
      case "date":
        D = b(k, R);
        break;
      case "time":
        D = n(k, R);
        break;
      default:
        D = c(k, R);
        break;
    }
    E._formattedText = D, E.dom.textContent !== D && (E.dom.textContent = D), x !== "full" && (E.dom.title = h(k, R));
  }
  const A = /* @__PURE__ */ new Set();
  let C = !1;
  function S() {
    jt(), !C && (C = !0, document.addEventListener("ln-core:locale-change", function() {
      A.forEach(function(E) {
        y(E);
      });
    }));
  }
  function v(E) {
    return this.dom = E, A.add(this), S(), y(this), E.getAttribute(t) === "relative" && (a.add(this), f()), this;
  }
  v.prototype.render = function() {
    y(this);
  }, v.prototype.destroy = function() {
    A.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), a.delete(this), a.size === 0 && _(), delete this.dom[e];
  };
  function T(E) {
    const L = E[e];
    if (!L) return;
    E.getAttribute(t) === "relative" ? (a.add(L), f()) : (a.delete(L), a.size === 0 && _()), y(L);
  }
  function p(E) {
    E.nodeType === 1 && E.hasAttribute && E.hasAttribute(t) && E[e] && y(E[e]);
  }
  function w(E) {
    const L = E[e];
    L && E.textContent !== L._formattedText && y(L);
  }
  U(t, e, v, "ln-time", {
    attributes: i,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: T,
    onSubtreeChange: w,
    onInit: p
  });
})();
function Vo(t, e, i) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: s, direction: u } = e, l = u === "desc", o = t.map((a) => a ? a[s] : void 0), d = Ee(o);
  return [...t].sort((a, r) => {
    const f = a ? a[s] : void 0, _ = r ? r[s] : void 0, g = Se(f, _, d, i);
    return l ? -g : g;
  });
}
function sr(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const i = Object.keys(e).filter((s) => Array.isArray(e[s]) && e[s].length > 0);
  return i.length ? t.filter((s) => s ? i.every((u) => yn(s[u], e[u])) : !1) : t;
}
function Go(t, e, i) {
  if (!Array.isArray(t) || !e || !i || !i.length) return t;
  const s = Qe(e);
  return s.length ? t.filter((u) => u ? s.every(
    (l) => i.some((o) => {
      const d = u[o];
      return d != null && Oi(String(d), [l]);
    })
  ) : !1) : t;
}
function $o(t, e, i) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (i === "count") return t.length;
  const s = t.map((l) => l && l[e] != null ? parseFloat(l[e]) : NaN).filter((l) => Number.isFinite(l)), u = s.reduce((l, o) => l + o, 0);
  return i === "sum" ? u : i === "avg" && s.length ? u / s.length : 0;
}
function Qo(t, e = {}, i = [], s) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const u = t.length;
  let l = t;
  e.filters && (l = sr(l, e.filters)), e.search && (l = Go(l, e.search, i));
  const o = l.length;
  if (e.sort && (l = Vo(l, e.sort, s)), e.offset || e.limit) {
    const d = e.offset || 0, a = e.limit || l.length;
    l = l.slice(d, d + a);
  }
  return { records: l, total: u, filtered: o };
}
function Xo(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((i) => {
    if (!i) return null;
    const s = { ...i };
    for (const [u, l] of Object.entries(e))
      if (typeof l == "function")
        try {
          s[u] = l(i);
        } catch {
          s[u] = void 0;
        }
    return s;
  });
}
function Jo(t, e, i, s = "_meta") {
  if (!Array.isArray(t) || !t.includes(s)) return !0;
  for (const u of Object.keys(e || {})) {
    if (!t.includes(u)) return !0;
    const l = e[u] && e[u].indexes || [], o = i && i[u] || [];
    if (l.some((d) => !o.includes(d))) return !0;
  }
  return !1;
}
function Qn(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function Yo(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const i = JSON.parse(e);
    if (!Array.isArray(i)) return null;
    const s = /* @__PURE__ */ new Map();
    for (const u of i) {
      const l = u == null ? void 0 : u.id;
      if (typeof l != "string" && typeof l != "number") return null;
      s.set(l, u);
    }
    return Array.from(s.values()).sort((u, l) => typeof u.id != typeof l.id ? typeof u.id == "number" ? -1 : 1 : u.id < l.id ? -1 : u.id > l.id ? 1 : 0);
  } catch {
    return null;
  }
}
(function() {
  const t = "data-ln-data-store", e = "lnDataStore";
  if (window[e] !== void 0) return;
  function i(I, O, M) {
    const H = I.getAttribute(O);
    if (H === "never" || H === "-1") return -1;
    const P = parseInt(H, 10);
    return isNaN(P) ? M : P;
  }
  const s = {
    "data-ln-data-store": { type: "marker", effect: Sn, description: "Identifies the element as a data-store definition container" },
    "data-ln-data-store-indexes": { type: "list", effect: Sn, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ln-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ln-data-store-stale": { prop: "_staleThreshold", type: "integer", read: i, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ln-data-store-search-fields": { prop: "_searchFields", type: "list", read: fn, description: "Record fields to index for client-side search" },
    "data-ln-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Ct, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ln-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, u = Q(s), l = "ln_app_cache", o = "_meta", d = "1.0";
  let a = null, r = null;
  const f = /* @__PURE__ */ Object.create(null);
  function _(I) {
    I && I.name === "QuotaExceededError" && q(document, "ln-data-store:quota-exceeded", { error: I });
  }
  function g() {
    const I = {};
    for (const O of document.querySelectorAll(`[${t}]`)) {
      const M = O.id;
      if (M) {
        const H = O.getAttribute("data-ln-data-store-indexes") || "";
        I[M] = {
          indexes: H.split(",").map((P) => P.trim()).filter(Boolean)
        };
      }
    }
    return I;
  }
  function h() {
    return r || (r = new Promise((I) => {
      if (typeof indexedDB > "u")
        return console.warn("[ln-data-store] IndexedDB is not available in this environment"), I(null);
      const O = g(), M = Object.keys(O), H = indexedDB.open(l);
      H.onerror = () => {
        console.warn("[ln-data-store] IndexedDB open failed"), I(null);
      }, H.onsuccess = (P) => {
        const j = P.target.result, ht = Array.from(j.objectStoreNames), Et = M.filter((tt) => ht.includes(tt));
        let yt = {};
        if (Et.length > 0) {
          const tt = j.transaction(Et, "readonly");
          for (const et of Et)
            yt[et] = Array.from(tt.objectStore(et).indexNames);
        }
        if (!Jo(ht, O, yt, o))
          return c(j), a = j, I(j);
        const pt = j.version;
        j.close();
        const kt = indexedDB.open(l, pt + 1);
        let Z = !1, ct = null;
        kt.onblocked = () => {
          console.warn("[ln-data-store] Database upgrade blocked — waiting for other tabs to close connection"), q(document, "ln-data-store:blocked", { db: l }), ct || (ct = setTimeout(() => {
            Z || (console.warn("[ln-data-store] Database upgrade timed out while blocked"), Z = !0, r = null, I(null));
          }, 5e3));
        }, kt.onerror = () => {
          Z || (ct && clearTimeout(ct), Z = !0, r = null, console.warn("[ln-data-store] Database upgrade failed"), I(null));
        }, kt.onupgradeneeded = (tt) => {
          const et = tt.target.result, ke = tt.target.transaction;
          et.objectStoreNames.contains(o) || et.createObjectStore(o, { keyPath: "key" });
          for (const Vt of M)
            if (et.objectStoreNames.contains(Vt)) {
              const le = ke.objectStore(Vt);
              for (const Nt of O[Vt].indexes)
                le.indexNames.contains(Nt) || le.createIndex(Nt, Nt, { unique: !1 });
            } else {
              const le = et.createObjectStore(Vt, { keyPath: "id" });
              for (const Nt of O[Vt].indexes)
                le.createIndex(Nt, Nt, { unique: !1 });
            }
        }, kt.onsuccess = (tt) => {
          if (Z) {
            tt.target.result && tt.target.result.close();
            return;
          }
          ct && clearTimeout(ct), Z = !0;
          const et = tt.target.result;
          c(et), a = et, I(et);
        };
      };
    }), r);
  }
  function c(I) {
    I.onversionchange = () => {
      I.close(), a = null, r = null;
    };
  }
  function b() {
    return a ? Promise.resolve(a) : (r = null, h());
  }
  async function n(I) {
    if (!de() || !I) return I;
    const O = { ...I }, M = O.id, H = await Dr(O);
    return !H || !H.encrypted ? I : {
      ...H,
      id: M
    };
  }
  async function m(I) {
    return !I || !I.encrypted || !de() ? I : Or(I, { silent: !0 });
  }
  const y = (I, O) => b().then((M) => M ? M.transaction(I, O).objectStore(I) : null);
  function A(I) {
    return new Promise((O, M) => {
      I.onsuccess = () => O(I.result), I.onerror = () => M(I.error);
    });
  }
  const C = (I) => y(I, "readonly").then((O) => O ? A(O.getAll()) : []).then((O) => de() ? Promise.all(O.map((M) => m(M))) : O), S = (I) => {
    if (typeof I == "string" && I.trim() !== "") {
      const O = Number(I);
      return Number.isFinite(O) && String(O) === I.trim() ? O : void 0;
    }
    if (typeof I == "number" && Number.isFinite(I)) return String(I);
  }, v = (I, O) => y(I, "readonly").then((M) => M ? A(M.get(O)).then((H) => {
    if (H !== void 0) return H;
    const P = S(O);
    return P === void 0 ? null : A(M.get(P));
  }) : null).then((M) => M ? m(M) : null), T = (I) => y(I, "readonly").then((O) => O ? A(O.count()) : 0), p = (I) => y(o, "readonly").then((O) => O ? A(O.get(I)) : null);
  function w(I) {
    if (I._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function E(I, {
    records: O = [],
    ids: M = [],
    resolveIds: H = !1,
    reset: P = !1,
    snapshot: j = !0,
    syncedAt: ht = I.lastSyncedAt,
    total: Et
  } = {}) {
    w(I);
    const yt = de() ? await Promise.all(O.map(n)) : O, Wt = await b();
    if (w(I), !Wt) throw new Error("IndexedDB is unavailable");
    const pt = I._writing = Wt.transaction(j ? [I._name, o] : I._name, "readwrite"), kt = new Promise((Z, ct) => {
      pt.oncomplete = Z, pt.onabort = () => ct(pt.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const Z = pt.objectStore(I._name);
      P && Z.clear();
      for (const tt of yt) Z.put(tt);
      if (H && M.length) {
        const tt = await Promise.all(M.map((et) => A(Z.getKey(et))));
        M = M.map((et, ke) => tt[ke] === void 0 ? S(et) : et);
      }
      for (const tt of M) tt !== void 0 && Z.delete(tt);
      const ct = Et !== void 0 ? Et : await A(Z.count());
      return j && pt.objectStore(o).put({
        key: I._name,
        schema_version: d,
        last_synced_at: ht,
        has_cache: !P || ht !== null,
        record_count: ct
      }), await kt, w(I), ct;
    } catch (Z) {
      try {
        pt.abort();
      } catch {
      }
      throw await kt.catch(() => {
      }), I._destroyed || _(pt.error || Z), pt.error || Z;
    } finally {
      I._writing = null;
    }
  }
  function L(I) {
    return this.dom = I, this._name = I.id, this._name || console.warn("[ln-data-store] missing id — the store cannot be addressed", I), $(this, I, u), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), f[this._name] = this, k(this), this.ready = G(this), this;
  }
  function k(I) {
    I._handlers = {
      create: (O) => R(I, "create", O.detail, () => N(I, O.detail)),
      update: (O) => R(I, "update", O.detail, () => F(I, O.detail)),
      delete: (O) => R(I, "delete", O.detail, () => B(I, O.detail)),
      "bulk-delete": (O) => R(I, "bulk-delete", O.detail, () => z(I, O.detail)),
      "force-sync": () => I.forceSync(),
      "apply-query": (O) => {
        const M = O.detail;
        if (!Array.isArray(M == null ? void 0 : M.records)) return;
        const H = I.applyQuery(M.records, M.meta);
        typeof M.respondWith == "function" && M.respondWith(H);
      },
      "apply-sync": (O) => {
        const M = O.detail;
        if (!Array.isArray(M == null ? void 0 : M.records) || !Array.isArray(M.deletedIds)) return;
        const H = I.applySync(M.records, M.deletedIds, M.syncedAt, M.meta);
        typeof M.respondWith == "function" && M.respondWith(H);
      },
      "sync-failed": (O) => {
        I.isSyncing = !1, q(I.dom, "ln-data-store:sync-error", {
          store: I._name,
          error: O.detail && O.detail.error,
          status: O.detail && O.detail.status
        });
      }
    };
    for (const [O, M] of Object.entries(I._handlers))
      I.dom.addEventListener(`ln-data-store:request-${O}`, M);
  }
  function x(I, O) {
    const M = I._mutationChain.then(async () => (w(I), await I.ready, w(I), O()));
    return I._mutationChain = M.then(() => {
    }, () => {
    }), M;
  }
  function R(I, O, M, H) {
    return x(I, async () => {
      if (await I._population, w(I), I.initializationError) throw I.initializationError;
      return H();
    }).catch((P) => {
      I._destroyed || (console.error("[ln-data-store] " + O + " failed:", P), q(I.dom, "ln-data-store:mutation-error", {
        store: I._name,
        action: O,
        requestId: M && M.requestId,
        error: P
      }));
    });
  }
  async function D(I, O) {
    const M = await E(I, O);
    w(I), I.totalCount = M, I.hasCache = I.isLoaded = I.canServe = !0;
  }
  async function N(I, { tempId: O, data: M = {}, requestId: H } = {}) {
    const P = { ...M, id: O };
    await D(I, { records: [P] }), I._destroyed || q(I.dom, "ln-data-store:created", { store: I._name, record: P, tempId: O, requestId: H });
  }
  async function F(I, { id: O, data: M = {}, requestId: H } = {}) {
    const P = await v(I._name, O);
    if (!P) throw new Error(`Record not found: ${O}`);
    const j = { ...P, ...M, id: M.id === void 0 ? P.id : M.id };
    await D(I, { records: [j], ids: j.id !== P.id ? [P.id] : [] }), I._destroyed || q(I.dom, "ln-data-store:updated", { store: I._name, record: j, previous: P, requestId: H });
  }
  async function B(I, { id: O, requestId: M } = {}) {
    const H = await v(I._name, O);
    H && await D(I, { ids: [H.id] }), I._destroyed || q(I.dom, "ln-data-store:deleted", {
      store: I._name,
      id: H ? H.id : O,
      requestId: M,
      ...!H && { missing: !0 }
    });
  }
  async function z(I, { ids: O = [], requestId: M } = {}) {
    const P = (await Promise.all(O.map((j) => v(I._name, j)))).filter(Boolean).map((j) => j.id);
    P.length && await D(I, { ids: P }), I._destroyed || q(I.dom, "ln-data-store:deleted", { store: I._name, ids: P, requestId: M });
  }
  function K(I) {
    let O = null;
    const M = I.dom.getAttribute("data-ln-data-store-seed");
    if (M && (O = document.getElementById(M), !O))
      try {
        O = document.querySelector(M);
      } catch {
      }
    return O || (O = I.dom.querySelector('script[type="application/json"]') || I.dom.querySelector("script")), O && O.textContent ? Yo(O.textContent) : null;
  }
  function G(I) {
    const O = K(I);
    return I._seedRecords = O, I._population = Promise.resolve(), O ? (I.lastSyncedAt = Math.floor(Date.now() / 1e3), I.totalCount = O.length, I.hasCache = !0, I.isLoaded = !0, I.canServe = !0, I.isInitialized = !0, I._readyTimer = setTimeout(() => {
      I._destroyed || (q(I.dom, "ln-data-store:ready", { store: I._name, count: I.totalCount, source: "seed" }), I._destroyed || q(I.dom, "ln-data-store:initialized", { store: I._name, hasCache: !0, lastSyncedAt: I.lastSyncedAt, count: I.totalCount, source: "seed" }));
    }, 0), I._population = h().then((M) => {
      if (!M) throw new Error("IndexedDB is unavailable");
      return E(I, { records: O, reset: !0 });
    }).then(() => {
      I._destroyed || (I._seedRecords = null);
    }), I._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : h().then((M) => {
      if (!M) throw new Error("IndexedDB is unavailable");
      return p(I._name);
    }).then(async (M) => {
      if (!I._destroyed) {
        if (M && M.schema_version !== d) {
          if (await E(I, { reset: !0 }), I._destroyed) return;
          M = null;
        }
        I.lastSyncedAt = (M == null ? void 0 : M.last_synced_at) || null, I.totalCount = (M == null ? void 0 : M.record_count) || 0, I.hasCache = (M == null ? void 0 : M.has_cache) === !0 || I.totalCount > 0, !(I.hasCache && (I.isLoaded = I.canServe = !0, q(I.dom, "ln-data-store:ready", { store: I._name, count: I.totalCount, source: "cache" }), I._destroyed)) && (I.isInitialized = !0, q(I.dom, "ln-data-store:initialized", { store: I._name, hasCache: I.hasCache, lastSyncedAt: I.lastSyncedAt, count: I.totalCount }));
      }
    }).catch((M) => {
      if (!I._destroyed)
        return I.isInitialized = !0, I.isLoaded = !1, I.canServe = !1, I.hasCache = !1, I.isSyncing = !1, I.initializationError = M, q(I.dom, "ln-data-store:initialization-error", { store: I._name, error: M }), { ok: !1, error: M };
    });
  }
  function J(I) {
    I.isSyncing = !0, q(I.dom, "ln-data-store:request-remote-sync", { since: I.lastSyncedAt });
  }
  const ft = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function se(I, O, M) {
    return $o(I, O, M);
  }
  function ae(I, O) {
    return Xo(O, I.presenters && I.presenters.computed);
  }
  function dr(I, O, M) {
    return Qo(O, M, I._searchFields, ft);
  }
  const Ce = (I) => I._seedRecords ? Promise.resolve(I._seedRecords) : C(I._name), ur = (I, O) => {
    if (!I._seedRecords) return v(I._name, O);
    const M = S(O), H = I._seedRecords.find((P) => P.id === O) || (M === void 0 ? null : I._seedRecords.find((P) => P.id === M));
    return Promise.resolve(H || null);
  };
  function En(I) {
    I._seedRecords = null, I._population = Promise.resolve();
  }
  L.prototype.getAll = function(I = {}) {
    const O = this;
    return Ce(O).then((M) => {
      const H = dr(O, M, I);
      return {
        data: ae(O, H.records),
        total: H.total,
        filtered: H.filtered
      };
    });
  }, L.prototype.getById = function(I) {
    return ur(this, I).then((O) => O ? ae(this, [O])[0] : null);
  }, L.prototype.count = function(I) {
    return !(I && Object.keys(I).length > 0) && !this._seedRecords ? T(this._name) : Ce(this).then((M) => sr(M, I).length);
  }, L.prototype.aggregate = function(I, O) {
    return Ce(this).then((M) => se(M, I, O));
  }, L.prototype.setPresenters = function(I) {
    this.presenters = I;
  }, Object.defineProperty(L.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), L.prototype.applySync = function(I, O, M, H) {
    H = H || {};
    const P = this;
    return x(P, async () => {
      await P._population;
      const j = await E(P, { records: I, ids: O, resolveIds: !0, syncedAt: M, total: H.total });
      w(P), P.totalCount = j, P.hasCache = !0;
      const ht = !P.isLoaded;
      return P.isLoaded = !0, P.canServe = !0, P.isSyncing = !1, P.lastSyncedAt = M, ht ? (q(P.dom, "ln-data-store:loaded", { store: P._name, count: P.totalCount, meta: H }), P._destroyed || q(P.dom, "ln-data-store:ready", { store: P._name, count: P.totalCount, source: "server", meta: H })) : q(P.dom, "ln-data-store:synced", {
        store: P._name,
        added: I.length,
        deleted: O.length,
        changed: !0,
        meta: H
      }), { ok: !0 };
    }).catch((j) => {
      if (P._destroyed) return Qn(j);
      P.isSyncing = !1;
      const ht = j && j.message ? j.message : String(j);
      return console.error("[ln-data-store] applySync failed:", j), q(P.dom, "ln-data-store:sync-error", {
        store: P._name,
        error: ht
      }), Qn(j);
    });
  }, L.prototype.applyQuery = function(I, O) {
    O = O || {};
    const M = this;
    return x(M, async () => {
      try {
        await M._population;
      } catch {
        return M._destroyed ? [] : ae(M, I);
      }
      const H = await E(M, { records: I, snapshot: !1, total: O.total });
      return w(M), M.totalCount = H, I.length > 0 && (M.canServe = !0), ae(M, I);
    }).catch((H) => (M._destroyed || console.error("[ln-data-store] applyQuery failed:", H), []));
  }, L.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || J(this);
  }, L.prototype.fullReload = function() {
    const I = this;
    return x(I, async () => {
      await I._population.catch(() => {
      }), await E(I, { reset: !0, syncedAt: null }), En(I), I.isLoaded = I.hasCache = I.canServe = !1, I.lastSyncedAt = null, I.totalCount = 0, J(I);
    }).catch((O) => {
      if (!I._destroyed) throw O;
    });
  }, L.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [I, O] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ln-data-store:request-${I}`, O);
        this._handlers = null;
      }
      f[this._name] === this && delete f[this._name], delete this.dom[e];
    }
  };
  function fr() {
    const I = Object.values(f);
    for (const P of I) clearTimeout(P._readyTimer);
    const O = I.map((P) => Promise.all([P.ready, P._population.catch(() => {
    }), P._mutationChain])), M = Promise.all(O).then(() => b()).then((P) => {
      if (!P) return !1;
      const j = Array.from(P.objectStoreNames);
      return new Promise((ht, Et) => {
        const yt = P.transaction(j, "readwrite");
        j.forEach((Wt) => yt.objectStore(Wt).clear()), yt.oncomplete = () => ht(!0), yt.onabort = () => Et(yt.error);
      });
    }).then((P) => {
      P && I.forEach((j) => {
        j._destroyed || (En(j), j.isLoaded = !1, j.canServe = !1, j.isInitialized = !0, j.initializationError = null, j.hasCache = !1, j.isSyncing = !1, j.lastSyncedAt = null, j.totalCount = 0);
      });
    }), H = M.catch(() => {
    });
    for (const P of I) P._mutationChain = H;
    return M;
  }
  const hr = "data-ln-data-store-frozen";
  function Sn(I, O) {
    I.setAttribute(hr, O);
  }
  U(t, e, L, "ln-data-store", {
    attributes: s
  }), window[e].clearAll = fr, window[e].init = window[e], window[e].setStorageKey = Dn, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.setStorageKey = Dn);
})();
const Zo = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Lt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, i) => {
    const s = String(e);
    return i === 0 ? s.replace(/\/+$/, "") : s.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function ts(t, e) {
  if (!t || typeof t != "object") return "";
  const i = Object.assign({}, Zo);
  if (e && typeof e == "object")
    for (const u in e)
      e[u] !== void 0 && e[u] !== null && e[u] !== "" && (i[u] = e[u]);
  const s = new URLSearchParams();
  return t.search && s.append(i.search, t.search), t.offset != null && s.append(i.offset, t.offset), t.limit != null && s.append(i.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (s.append(i.sortField, t.sort.field), s.append(i.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((u) => {
    const l = t.filters[u];
    Array.isArray(l) && l.length > 0 && s.append(u, l.join(","));
  }), s.toString();
}
function es(t, e, i) {
  let s = Lt(t, e);
  return i && (s += (s.indexOf("?") !== -1 ? "&" : "?") + i), s;
}
function Xn(t) {
  const e = t && t.content !== void 0 ? t.content : t, i = t && t.message ? t.message : null;
  return { record: e, message: i };
}
(function() {
  const t = "data-ln-api-connector", e = "lnApiConnector", i = "lnConnector";
  if (window[e] !== void 0) return;
  function s(h) {
    const c = h[e];
    c && c.refreshConfig();
  }
  function u(h) {
    return h.getAttribute("data-ln-api-path") || h.getAttribute("data-ln-api-endpoint") || "";
  }
  const l = {
    "data-ln-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ln-api-base-url": { prop: "baseUrl", read: V, type: "string", fallback: "", effect: s, description: "Base URL endpoint for API requests" },
    "data-ln-api-path": { prop: "path", read: u, type: "string", fallback: "", effect: s, description: "Resource path appended to base URL" },
    "data-ln-api-endpoint": { read: u, type: "string", fallback: "", effect: s, description: "Alias for data-ln-api-path" },
    "data-ln-api-headers": { prop: "rawHeaders", read: V, type: "json", fallback: null, effect: s, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ln-api-param-offset": { effect: s, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ln-api-param-limit": { effect: s, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ln-api-param-search": { effect: s, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ln-api-param-sort-field": { effect: s, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ln-api-param-sort-dir": { effect: s, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ln-api-connector-query-debounce": { effect: s, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, o = Q(l);
  function d(h) {
    return h.ok ? h.status === 204 ? null : h.json() : h.json().catch(() => null).then((c) => {
      const b = new Error("HTTP " + h.status + ": " + h.statusText);
      throw b.status = h.status, b.data = c, b;
    });
  }
  const a = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function f(h, c) {
    return !h || c == null ? h || "query" : (a.has(h) || a.set(h, ++r), "page:" + a.get(h) + ":" + c);
  }
  function _(h) {
    return this.dom = h, $(this, h, o), h[e] = this, h[i] = this, this.namespace = "ln-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, g(this), this;
  }
  _.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin", this.headers = ri(this.rawHeaders);
    const c = {}, b = h.getAttribute("data-ln-api-param-offset");
    b && (c.offset = b);
    const n = h.getAttribute("data-ln-api-param-limit");
    n && (c.limit = n);
    const m = h.getAttribute("data-ln-api-param-search");
    m && (c.search = m);
    const y = h.getAttribute("data-ln-api-param-sort-field");
    y && (c.sortField = y);
    const A = h.getAttribute("data-ln-api-param-sort-dir");
    A && (c.sortDir = A), this.paramKeys = c;
    const C = h.getAttribute("data-ln-api-connector-query-debounce");
    this.queryDebounce = C !== null ? +C : 200, q(this.dom, "ln-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, _.prototype._reqHeaders = function(h) {
    const c = Object.assign({}, this.headers);
    return !c.Accept && !c.accept && (c.Accept = "application/json"), !c["Content-Type"] && !c["content-type"] && (c["Content-Type"] = "application/json"), h && (c["X-Idempotency-Key"] = h), c;
  }, _.prototype.cancel = function(h) {
    return h && this._inflight.has(h) ? (this._inflight.get(h).abort(), this._inflight.delete(h), !0) : !1;
  }, _.prototype.fetchDelta = function(h, c) {
    const b = this;
    let n = Lt(b.baseUrl, b.path);
    h != null && h !== "" && (n += (n.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(h));
    const m = c || "sync";
    b._inflight.has(m) && b._inflight.get(m).abort();
    const y = new AbortController();
    return b._inflight.set(m, y), window.fetch(n, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: y.signal
    }).then(d).finally(function() {
      b._inflight.get(m) === y && b._inflight.delete(m);
    });
  }, _.prototype.query = function(h, c) {
    const b = this, n = ts(h, b.paramKeys), m = es(b.baseUrl, b.path, n), y = f(c, h && h.offset);
    b._inflight.has(y) && b._inflight.get(y).abort();
    const A = new AbortController();
    return b._inflight.set(y, A), window.fetch(m, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: A.signal
    }).then(d).finally(function() {
      b._inflight.get(y) === A && b._inflight.delete(y);
    });
  }, _.prototype.create = function(h, c, b) {
    const n = this;
    return window.fetch(Lt(n.baseUrl, c || n.path), {
      method: "POST",
      headers: n._reqHeaders(b),
      credentials: n.credentials,
      body: JSON.stringify(h)
    }).then(d);
  }, _.prototype.update = function(h, c, b, n, m) {
    const y = this;
    b != null && (c = Object.assign({}, c, { expected_version: b }));
    const A = n ? Lt(y.baseUrl, n) : Lt(y.baseUrl, y.path, h);
    return window.fetch(A, {
      method: "PUT",
      headers: y._reqHeaders(m),
      credentials: y.credentials,
      body: JSON.stringify(c)
    }).then(d);
  }, _.prototype.delete = function(h, c, b) {
    const n = this;
    return window.fetch(Lt(n.baseUrl, c || n.path, h), {
      method: "DELETE",
      headers: n._reqHeaders(b),
      credentials: n.credentials
    }).then(d);
  }, _.prototype.bulkDelete = function(h, c, b) {
    const n = this;
    return window.fetch(Lt(n.baseUrl, c || n.path, "bulk-delete"), {
      method: "DELETE",
      headers: n._reqHeaders(b),
      credentials: n.credentials,
      body: JSON.stringify({ ids: h })
    }).then(d);
  };
  function g(h) {
    h._handlers = {
      sync: function(c) {
        const b = c.detail || {}, n = b.meta && b.meta.targetEl ? b.meta.targetEl : null;
        h.fetchDelta(b.since, n).then(function(m) {
          q(h.dom, "ln-api-connector:fetched", { data: m, since: b.since, meta: b.meta || null });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "sync",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            since: b.since,
            meta: b.meta || null
          });
        });
      },
      query: function(c) {
        const b = c.detail || {}, n = b.query || b, m = b.meta && b.meta.targetEl ? b.meta.targetEl : null, y = f(m, n.offset), A = h.queryDebounce;
        function C(v, T, p) {
          h.query(T, p).then(function(w) {
            const E = w || {};
            q(h.dom, "ln-api-connector:fetched", {
              data: E.data || (Array.isArray(E) ? E : []),
              total: E.total,
              filtered: E.filtered,
              offset: T.offset,
              queryGen: T.queryGen,
              meta: v.meta || null
            });
          }).catch(function(w) {
            w && w.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
              action: "query",
              error: w.message,
              status: w.status || 0,
              data: w.data || null,
              meta: v.meta || null
            });
          });
        }
        if (A === 0) {
          C(b, n, m);
          return;
        }
        h._queryTimers.has(y) && clearTimeout(h._queryTimers.get(y));
        const S = setTimeout(function() {
          h._queryTimers.delete(y), C(b, n, m);
        }, A);
        h._queryTimers.set(y, S);
      },
      cancel: function(c) {
        const b = c.detail || {}, n = b.meta && b.meta.targetEl ? b.meta.targetEl : b.targetEl || b.key;
        n && h.cancel(n);
      },
      create: function(c) {
        const b = c.detail || {};
        h.create(b.data, b.url, b.idempotencyKey).then(function(n) {
          const m = Xn(n);
          q(h.dom, "ln-api-connector:created", {
            record: m.record,
            tempId: b.tempId,
            message: m.message,
            meta: b.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "create",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            tempId: b.tempId,
            meta: b.meta || null
          });
        });
      },
      update: function(c) {
        const b = c.detail || {};
        h.update(b.id, b.data, b.expected_version, b.url, b.idempotencyKey).then(function(n) {
          const m = Xn(n);
          q(h.dom, "ln-api-connector:updated", {
            record: m.record,
            id: b.id,
            message: m.message,
            meta: b.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "update",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            id: b.id,
            conflictData: n.status === 409 ? n.data : null,
            meta: b.meta || null
          });
        });
      },
      delete: function(c) {
        const b = c.detail || {};
        h.delete(b.id, b.url, b.idempotencyKey).then(function(n) {
          const m = n && n.message ? n.message : null;
          q(h.dom, "ln-api-connector:deleted", {
            response: n,
            id: b.id,
            message: m,
            meta: b.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "delete",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            id: b.id,
            meta: b.meta || null
          });
        });
      },
      bulkDelete: function(c) {
        const b = c.detail || {};
        h.bulkDelete(b.ids, b.url, b.idempotencyKey).then(function(n) {
          const m = n && n.message ? n.message : null;
          q(h.dom, "ln-api-connector:bulk-deleted", {
            response: n,
            ids: b.ids,
            message: m,
            meta: b.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "bulk-delete",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            ids: b.ids,
            meta: b.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ln-api-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ln-api-connector:request-query", h._handlers.query), h.dom.addEventListener("ln-api-connector:request-cancel", h._handlers.cancel), h.dom.addEventListener("ln-api-connector:request-create", h._handlers.create), h.dom.addEventListener("ln-api-connector:request-update", h._handlers.update), h.dom.addEventListener("ln-api-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ln-api-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._inflight && (h._inflight.forEach(function(c) {
      c.abort();
    }), h._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(c) {
      c && clearTimeout(c);
    }), this._queryTimers.clear()), this._handlers && (h.dom.removeEventListener("ln-api-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ln-api-connector:request-query", h._handlers.query), h.dom.removeEventListener("ln-api-connector:request-cancel", h._handlers.cancel), h.dom.removeEventListener("ln-api-connector:request-create", h._handlers.create), h.dom.removeEventListener("ln-api-connector:request-update", h._handlers.update), h.dom.removeEventListener("ln-api-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ln-api-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[i];
  }, U(t, e, _, "ln-api-connector", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-couchdb-connector", e = "lnCouchDbConnector", i = "lnConnector";
  if (window[e] !== void 0) return;
  function s(c) {
    const b = c[e];
    b && b.refreshConfig();
  }
  const u = {
    "data-ln-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ln-couchdb-url": { prop: "url", read: V, type: "string", fallback: "", effect: s, description: "CouchDB server base endpoint URL" },
    "data-ln-couchdb-db": { prop: "db", read: V, type: "string", fallback: "", effect: s, description: "Target CouchDB database name" },
    "data-ln-couchdb-auth": { prop: "auth", read: V, type: "string", fallback: "", effect: s, description: "Authentication credentials for CouchDB requests" },
    "data-ln-couchdb-headers": { effect: s, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, l = Q(u);
  function o(c) {
    const b = c && c.content !== void 0 ? c.content : c, n = c && c.message ? c.message : null;
    return { content: b, message: n };
  }
  function d(c) {
    return this.dom = c, $(this, c, l), c[e] = this, c[i] = this, this.namespace = "ln-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, h(this), this;
  }
  d.prototype.refreshConfig = function() {
    const c = this.dom;
    this.credentials = "same-origin";
    const b = c.getAttribute("data-ln-couchdb-headers") || "";
    this.headers = ri(b, "ln-couchdb-connector"), this.auth && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), b.toLowerCase().includes("authorization") && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(c, "ln-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function a(c, b, n) {
    const m = Object.assign({}, Gt(c.headers, c.auth), n || {});
    return b && (m["Idempotency-Key"] = b), m;
  }
  d.prototype.fetchDelta = function(c) {
    const b = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const n = this._deltaController.signal, m = ["include_docs=true", "feed=normal"];
    c && m.push("since=" + encodeURIComponent(c));
    const y = St(b.url, b.db, "_changes") + "?" + m.join("&");
    return window.fetch(y, { method: "GET", headers: Gt(b.headers, b.auth), credentials: b.credentials, signal: n }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const C = A.results || [];
      return {
        data: C.filter((S) => !S.deleted && S.doc).map((S) => Object.assign({}, S.doc, { id: S.doc._id })),
        deleted: C.filter((S) => S.deleted).map((S) => S.id),
        synced_at: A.last_seq || c || ""
      };
    }).finally(() => {
      b._deltaController && b._deltaController.signal === n && (b._deltaController = null);
    });
  };
  function r(c, b, n) {
    const m = Object.assign({ _id: b.id }, b);
    return m._id || delete m._id, window.fetch(St(c.url, c.db), {
      method: "POST",
      headers: a(c, n),
      credentials: c.credentials,
      body: JSON.stringify(m)
    }).then((y) => {
      if (!y.ok) throw new Error("HTTP " + y.status + ": " + y.statusText);
      return y.json();
    }).then((y) => {
      const A = o(y), C = A.content;
      return { record: Object.assign({}, m, { id: C.id, _id: C.id, _rev: C.rev }), message: A.message };
    });
  }
  d.prototype.create = function(c, b) {
    return r(this, c, b).then((n) => n.record);
  };
  function f(c, b, n, m) {
    const y = Object.assign({ id: String(b), _id: String(b) }, n), A = y._rev || y.rev;
    return (A ? Promise.resolve(A) : window.fetch(St(c.url, c.db, null, b), { method: "GET", headers: Gt(c.headers, c.auth), credentials: c.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision mapping");
      return S.json().then((v) => v._rev);
    })).then((S) => {
      const v = Object.assign({}, y, { _rev: S });
      delete v.rev;
      const T = a(c, m, { "If-Match": S });
      return window.fetch(St(c.url, c.db, null, b), {
        method: "PUT",
        headers: T,
        credentials: c.credentials,
        body: JSON.stringify(v)
      }).then((p) => {
        if (p.ok) return p.json().then((w) => {
          const E = o(w);
          return { record: Object.assign({}, v, { _rev: E.content.rev }), message: E.message };
        });
        if (p.status === 409) return p.json().then((w) => {
          const E = new Error("Conflict");
          throw E.status = 409, E.data = w, E;
        });
        throw new Error("HTTP " + p.status + ": " + p.statusText);
      });
    });
  }
  d.prototype.update = function(c, b, n) {
    return f(this, c, b, n).then((m) => m.record);
  };
  function _(c, b, n, m) {
    return (n ? Promise.resolve(n) : window.fetch(St(c.url, c.db, null, b), { method: "GET", headers: Gt(c.headers, c.auth), credentials: c.credentials }).then((A) => {
      if (!A.ok) throw new Error("Could not retrieve document for revision delete");
      return A.json().then((C) => C._rev);
    })).then((A) => {
      const C = St(c.url, c.db, null, b) + "?rev=" + encodeURIComponent(A);
      return window.fetch(C, { method: "DELETE", headers: a(c, m), credentials: c.credentials }).then((S) => {
        if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
        return S.json();
      }).then((S) => {
        const v = o(S);
        return { response: v.content, message: v.message };
      });
    });
  }
  d.prototype.delete = function(c, b, n) {
    return _(this, c, b, n).then((m) => m.response);
  };
  function g(c, b, n) {
    return !b || b.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(St(c.url, c.db, "_all_docs"), {
      method: "POST",
      headers: Gt(c.headers, c.auth),
      credentials: c.credentials,
      body: JSON.stringify({ keys: b })
    }).then((m) => {
      if (!m.ok) throw new Error("HTTP " + m.status + ": " + m.statusText);
      return m.json();
    }).then((m) => {
      const A = (m.rows || []).filter((C) => !C.error && C.value && C.value.rev).map((C) => ({ _id: C.id, _rev: C.value.rev, _deleted: !0 }));
      return A.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(St(c.url, c.db, "_bulk_docs"), {
        method: "POST",
        headers: a(c, n),
        credentials: c.credentials,
        body: JSON.stringify({ docs: A })
      }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const S = o(C);
        return { response: { ok: !0, results: S.content, deletedCount: A.length }, message: S.message };
      });
    });
  }
  d.prototype.bulkDelete = function(c, b) {
    return g(this, c, b).then((n) => n.response);
  };
  function h(c) {
    c._handlers = {
      sync: function(b) {
        const n = b.detail || {};
        c.fetchDelta(n.since).then(function(m) {
          q(c.dom, "ln-couchdb-connector:fetched", { data: m, since: n.since, meta: n.meta || null });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(c.dom, "ln-couchdb-connector:error", {
            action: "sync",
            error: m.message,
            status: m.status || 0,
            since: n.since,
            meta: n.meta || null
          });
        });
      },
      create: function(b) {
        const n = b.detail || {};
        r(c, n.data, n.idempotencyKey).then(function(m) {
          q(c.dom, "ln-couchdb-connector:created", { record: m.record, tempId: n.tempId, message: m.message, meta: n.meta || null });
        }).catch(function(m) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "create",
            error: m.message,
            status: m.status || 0,
            tempId: n.tempId,
            meta: n.meta || null
          });
        });
      },
      update: function(b) {
        const n = b.detail || {}, m = Object.assign({}, n.data);
        n.expected_version !== void 0 && (m._rev = n.expected_version), f(c, n.id, m, n.idempotencyKey).then(function(y) {
          q(c.dom, "ln-couchdb-connector:updated", { record: y.record, id: n.id, message: y.message, meta: n.meta || null });
        }).catch(function(y) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "update",
            error: y.message,
            status: y.status || 0,
            id: n.id,
            data: y.status === 409 ? y.data : null,
            conflictData: y.status === 409 ? y.data : null,
            meta: n.meta || null
          });
        });
      },
      delete: function(b) {
        const n = b.detail || {};
        _(c, n.id, n.rev, n.idempotencyKey).then(function(m) {
          q(c.dom, "ln-couchdb-connector:deleted", { response: m.response, id: n.id, message: m.message, meta: n.meta || null });
        }).catch(function(m) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "delete",
            error: m.message,
            status: m.status || 0,
            id: n.id,
            meta: n.meta || null
          });
        });
      },
      bulkDelete: function(b) {
        const n = b.detail || {};
        g(c, n.ids, n.idempotencyKey).then(function(m) {
          q(c.dom, "ln-couchdb-connector:bulk-deleted", { response: m.response, ids: n.ids, message: m.message, meta: n.meta || null });
        }).catch(function(m) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "bulk-delete",
            error: m.message,
            status: m.status || 0,
            ids: n.ids,
            meta: n.meta || null
          });
        });
      }
    }, c.dom.addEventListener("ln-couchdb-connector:request-sync", c._handlers.sync), c.dom.addEventListener("ln-couchdb-connector:request-create", c._handlers.create), c.dom.addEventListener("ln-couchdb-connector:request-update", c._handlers.update), c.dom.addEventListener("ln-couchdb-connector:request-delete", c._handlers.delete), c.dom.addEventListener("ln-couchdb-connector:request-bulk-delete", c._handlers.bulkDelete);
  }
  d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const c = this;
    c._deltaController && (c._deltaController.abort(), c._deltaController = null), c._handlers && (c.dom.removeEventListener("ln-couchdb-connector:request-sync", c._handlers.sync), c.dom.removeEventListener("ln-couchdb-connector:request-create", c._handlers.create), c.dom.removeEventListener("ln-couchdb-connector:request-update", c._handlers.update), c.dom.removeEventListener("ln-couchdb-connector:request-delete", c._handlers.delete), c.dom.removeEventListener("ln-couchdb-connector:request-bulk-delete", c._handlers.bulkDelete), c._handlers = null), delete this.dom[e], delete this.dom[i];
  }, U(t, e, d, "ln-couchdb-connector", {
    attributes: u
  });
})();
(function() {
  const t = "data-ln-websocket-connector", e = "lnWebsocketConnector", i = "lnConnector";
  if (window[e] !== void 0) return;
  const s = 1e3, u = 3e4;
  function l(g) {
    const h = g[e];
    h && (h.command === "connect" ? h._open() : h._disconnect());
  }
  function o(g) {
    const h = g[e];
    !h || h.command !== "connect" || (h._drop("url-changed"), h._open());
  }
  const d = {
    "data-ln-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: l, description: "Connection command set from outside: connect or disconnect" },
    "data-ln-websocket-connector-url": { prop: "url", read: V, type: "string", fallback: "", effect: o, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, a = Q(d), r = {
    "ln-websocket-connector:request-sync": "sync",
    "ln-websocket-connector:request-query": "query",
    "ln-websocket-connector:request-create": "create",
    "ln-websocket-connector:request-update": "update",
    "ln-websocket-connector:request-delete": "delete",
    "ln-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function f(g, h) {
    return g === "sync" ? { since: h.since } : g === "query" ? { query: h.query || {} } : g === "create" ? { data: h.data, idempotencyKey: h.idempotencyKey } : g === "update" ? { id: h.id, data: h.data, expected_version: h.expected_version, idempotencyKey: h.idempotencyKey } : g === "delete" ? { id: h.id, idempotencyKey: h.idempotencyKey } : { ids: h.ids, idempotencyKey: h.idempotencyKey };
  }
  function _(g) {
    this.dom = g, $(this, g, a), g[e] = this, g[i] = this, this.namespace = "ln-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const h = this;
    this._onRequest = function(c) {
      h._request(r[c.type], c.detail || {});
    };
    for (const c in r) g.addEventListener(c, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  _.prototype._open = function() {
    if (this._socket || this._timer) return;
    const g = this, h = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ln-websocket-connector:connecting", { url: h, attempt: this._attempt });
    let c;
    try {
      c = new WebSocket(h);
    } catch (b) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, b.message), this._held = [], q(this.dom, "ln-websocket-connector:disconnected", { url: h, code: 0, reason: b.message, willReconnect: !1 });
      return;
    }
    this._socket = c, c.onopen = function() {
      g._status = "connected", g._attempt = 0, q(g.dom, "ln-websocket-connector:connected", { url: h });
      const b = g._held;
      g._held = [];
      for (let n = 0; n < b.length; n++) g._send(b[n]);
    }, c.onmessage = function(b) {
      g._receive(b.data);
    }, c.onclose = function(b) {
      g._socket = null, g._status = "disconnected", g._failPending("connection closed");
      const n = g.command === "connect";
      q(g.dom, "ln-websocket-connector:disconnected", { url: h, code: b.code, reason: b.reason, willReconnect: n }), n && g._scheduleReconnect();
    };
  }, _.prototype._scheduleReconnect = function() {
    const g = this, h = Math.min(s * Math.pow(2, Math.max(0, this._attempt - 1)), u);
    this._timer = setTimeout(function() {
      g._timer = null, g._open();
    }, h);
  }, _.prototype._drop = function(g) {
    const h = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, g), this._socket = null), h && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ln-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: g, willReconnect: !1 }));
  }, _.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, _.prototype._request = function(g, h) {
    const c = { ref: String(++this._seq), type: g, detail: h };
    this._status === "connected" ? this._send(c) : this.command === "connect" ? this._held.push(c) : this._fail(c, 0, "disconnected", null);
  }, _.prototype._send = function(g) {
    this._pending.set(g.ref, g), this._socket.send(JSON.stringify(Object.assign({ ref: g.ref, type: g.type }, f(g.type, g.detail))));
  }, _.prototype._receive = function(g) {
    let h;
    try {
      h = JSON.parse(g);
    } catch {
      console.warn("[ln-websocket-connector] Ignored a frame that is not JSON:", g);
      return;
    }
    if (h.ref !== void 0) {
      const c = this._pending.get(String(h.ref));
      if (!c) return;
      this._pending.delete(c.ref), h.ok ? this._resolve(c, h.content, h.message || null) : this._fail(c, h.status || 0, h.error, h.data);
      return;
    }
    h.type === "changes" && q(this.dom, "ln-websocket-connector:fetched", {
      data: { data: h.data || [], deleted: h.deleted || [], synced_at: h.synced_at },
      since: null,
      meta: null
    });
  }, _.prototype._resolve = function(g, h, c) {
    const b = g.detail, n = b.meta || null, m = this.dom;
    if (g.type === "sync")
      q(m, "ln-websocket-connector:fetched", { data: h, since: b.since, meta: n });
    else if (g.type === "query") {
      const y = b.query || {}, A = h || {};
      q(m, "ln-websocket-connector:fetched", {
        data: A.data || [],
        total: A.total,
        filtered: A.filtered,
        offset: y.offset,
        queryGen: y.queryGen,
        meta: n
      });
    } else g.type === "create" ? q(m, "ln-websocket-connector:created", { record: h, tempId: b.tempId, message: c, meta: n }) : g.type === "update" ? q(m, "ln-websocket-connector:updated", { record: h, id: b.id, message: c, meta: n }) : g.type === "delete" ? q(m, "ln-websocket-connector:deleted", { response: h, id: b.id, message: c, meta: n }) : q(m, "ln-websocket-connector:bulk-deleted", { response: h, ids: b.ids, message: c, meta: n });
  }, _.prototype._fail = function(g, h, c, b) {
    const n = g.detail;
    q(this.dom, "ln-websocket-connector:error", {
      action: g.type,
      error: c,
      status: h,
      data: b || null,
      conflictData: h === 409 && b || null,
      since: n.since,
      id: n.id,
      ids: n.ids,
      tempId: n.tempId,
      meta: n.meta || null
    });
  }, _.prototype._failAll = function(g, h) {
    for (let c = 0; c < g.length; c++) this._fail(g[c], 0, h, null);
  }, _.prototype._failPending = function(g) {
    const h = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(h, g);
  }, _.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const g in r) this.dom.removeEventListener(g, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[i];
    }
  }, U(t, e, _, "ln-websocket-connector", {
    attributes: d
  });
})();
function ns(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function is(t, e) {
  const i = !t || !!t.initializationError, s = !!(t && t.noLocalQuery);
  return e && (i || !t.canServe || s) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function rs(t, e) {
  const i = t || {}, s = e || {}, u = i.filters && typeof i.filters == "object" ? i.filters : {}, l = s.filters && typeof s.filters == "object" ? s.filters : {};
  return {
    offset: i.offset,
    limit: i.limit,
    queryGen: i.queryGen,
    filters: Object.assign({}, u, l),
    search: s.search || i.search || "",
    sort: s.sort || i.sort || null
  };
}
class os {
  constructor() {
    this._pending = /* @__PURE__ */ new Map();
  }
  wait(e) {
    return new Promise((i, s) => {
      this._pending.set(e, { resolve: i, reject: s });
    });
  }
  resolve(e) {
    return this._settle(e, !1);
  }
  reject(e) {
    return this._settle(e, !0);
  }
  close(e) {
    const i = e || new Error("Mutation receipt registry closed");
    for (const s of this._pending.values()) s.reject(i);
    this._pending.clear();
  }
  _settle(e, i) {
    const s = e && e.requestId;
    if (!s) return !1;
    const u = this._pending.get(s);
    return u ? (this._pending.delete(s), i ? u.reject(e.error || new Error("Store mutation failed")) : u.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ln-data-coordinator", e = "lnDataCoordinator", i = "data-ln-data-coordinator-scope";
  if (window[e] !== void 0) return;
  const s = "data-ln-data-coordinator-search", u = "data-ln-data-coordinator-filters", l = "data-ln-data-coordinator-sort-field", o = "data-ln-data-coordinator-sort-direction", d = {
    "data-ln-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ln-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ln-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ln-data-coordinator-mapper": { type: "string", effect: b, description: "Name of the registered data mapper transform" },
    "data-ln-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: b, description: "Active search query term" },
    "data-ln-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: b, description: "Active encoded filter parameters" },
    "data-ln-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: b, description: "Sort field name" },
    "data-ln-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: b, description: "Sort direction" },
    "data-ln-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ln-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, a = Q(d), r = [
    ["[data-ln-table-source]", "data-ln-table-source", "table"],
    ["[data-ln-list-source]", "data-ln-list-source", "list"],
    ["[data-ln-chart-source]", "data-ln-chart-source", "chart"],
    ["[data-ln-options]", "data-ln-options", "options"],
    ["[data-ln-stat]", "data-ln-stat", "stat"]
  ];
  function f(n) {
    const m = n.getAttribute("data-ln-data-coordinator-connector");
    if (m) return n.querySelector(m) || document.querySelector(m) || document.getElementById(m);
    const y = n.querySelector("[data-ln-connector], [data-ln-api-connector], [data-ln-couchdb-connector], [data-ln-websocket-connector]");
    if (y) return y;
    for (const A of n.querySelectorAll("*")) {
      if (A.lnConnector) return A;
      for (const C of A.attributes) if (C.name.startsWith("data-ln-") && C.name.endsWith("-connector")) return A;
    }
    return null;
  }
  function _(n) {
    var y;
    if (!n) return "ln-connector";
    if ((y = n.lnConnector) != null && y.namespace) return n.lnConnector.namespace;
    const m = n.getAttribute("data-ln-connector");
    if (m && m !== "true") return m.startsWith("ln-") ? m : "ln-" + m + (m.endsWith("-connector") ? "" : "-connector");
    for (const A of n.attributes) if (A.name.startsWith("data-ln-") && A.name.endsWith("-connector")) return A.name.replace(/^data-/, "");
    return "ln-connector";
  }
  function g(n) {
    const m = this;
    return this.dom = n, $(this, n, a), this._name || console.warn("[ln-data-coordinator] missing id — the coordinator cannot be addressed", n), n[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new os(), this._delivering = !1, this._queueQueryRefresh = Ot(() => {
      m._destroyed || m._refreshAll(null, !0);
    }), this.refreshMapper(), h(this), this._checkInitialSync(), this;
  }
  g.prototype._noAutosync = function(n) {
    var m;
    return this.dom.hasAttribute("data-ln-data-coordinator-no-autosync") || !!((m = n.storeEl) != null && m.hasAttribute("data-ln-data-store-no-autosync"));
  }, g.prototype._isStale = function(n) {
    var y, A;
    const m = this.dom.getAttribute("data-ln-data-coordinator-stale") || ((y = n.storeEl) == null ? void 0 : y.getAttribute("data-ln-data-store-stale"));
    return m === "never" || m === "-1" ? !1 : !((A = n.store) != null && A.lastSyncedAt) || Date.now() / 1e3 - n.store.lastSyncedAt > (parseInt(m, 10) || 300);
  }, g.prototype._checkInitialSync = function() {
    const n = this, m = this.findChildren();
    m.store && Promise.resolve(m.store.ready).then(() => {
      if (n._destroyed) return;
      const y = n.findChildren();
      y.store && y.connector && !n._noAutosync(y) && !y.store.isSyncing && (!y.store.hasCache || n._isStale(y)) && q(y.storeEl, "ln-data-store:request-force-sync");
    }).catch((y) => n._reportError("store-initialize", y, null));
  }, g.prototype.refreshMapper = function() {
    var y, A;
    const n = this.dom.getAttribute("data-ln-data-coordinator-mapper") || this.dom.id, m = n && ((A = (y = window.lnCore) == null ? void 0 : y.getDataMapper) == null ? void 0 : A.call(y, n)) || null;
    this.mapper = { ingress: (m == null ? void 0 : m.ingress) || ((C) => C), egress: (m == null ? void 0 : m.egress) || ((C) => C) };
  }, g.prototype.findChildren = function() {
    const n = this.dom.querySelector("[data-ln-data-store]"), m = f(this.dom), y = this.dom.querySelector("[data-ln-api-queue]");
    return { storeEl: n, connectorEl: m, queueEl: y, store: (n == null ? void 0 : n.lnDataStore) || null, connector: (m == null ? void 0 : m.lnConnector) || (m == null ? void 0 : m.lnApiConnector) || (m == null ? void 0 : m.lnCouchDbConnector) || (m == null ? void 0 : m.lnWebsocketConnector) || null, queue: (y == null ? void 0 : y.lnApiQueue) || null };
  }, g.prototype._fanOutRemote = function(n, m, y, A) {
    this._destroyed || (this.refreshMapper(), n.queue ? q(n.queueEl, "ln-api-queue:request-enqueue", y) : n.connector && q(n.connectorEl, _(n.connectorEl) + ":request-" + m, A));
  }, g.prototype._fanOutCreate = function(n, m, y) {
    const A = "_temp_" + mt(), C = this.mapper.egress(m);
    n.storeEl && q(n.storeEl, "ln-data-store:request-create", { tempId: A, data: C }), this._fanOutRemote(n, "create", { chainKey: A, op: "create", targetId: null, payload: C, expectedVersion: null, meta: { tempId: A, action: y } }, { data: C, url: y, meta: { entryId: mt(), queued: !1, op: "create", tempId: A } });
  }, g.prototype._fanOutUpdate = function(n, m, y, A, C) {
    const S = this, v = (T) => {
      if (S._destroyed) return;
      const p = S.mapper.egress(y);
      n.storeEl && q(n.storeEl, "ln-data-store:request-update", { id: m, data: p }), S._fanOutRemote(n, "update", { chainKey: m, op: "update", targetId: m, payload: p, expectedVersion: A, meta: { id: m, action: C, snapshot: T } }, { id: m, data: p, expected_version: A, url: C, meta: { entryId: mt(), queued: !1, op: "update", id: m, snapshot: T } });
    };
    n.store && typeof n.store.getById == "function" ? n.store.getById(m).then((T) => v(T ? Object.assign({}, T) : null)).catch(() => v(null)) : v(null);
  }, g.prototype._fanOutDelete = function(n, m) {
    const y = this, A = (C) => {
      y._destroyed || (n.storeEl && q(n.storeEl, "ln-data-store:request-delete", { id: m }), y._fanOutRemote(n, "delete", { chainKey: m, op: "delete", targetId: m, payload: null, expectedVersion: null, meta: { id: m, snapshot: C } }, { id: m, meta: { entryId: mt(), queued: !1, op: "delete", id: m, snapshot: C } }));
    };
    n.store && typeof n.store.getById == "function" ? n.store.getById(m).then((C) => A(C ? Object.assign({}, C) : null)).catch(() => A(null)) : A(null);
  }, g.prototype._fanOutBulkDelete = function(n, m) {
    const y = m.join(",");
    n.storeEl && q(n.storeEl, "ln-data-store:request-bulk-delete", { ids: m }), this._fanOutRemote(n, "bulk-delete", { chainKey: y, op: "bulk-delete", targetId: null, payload: { ids: m }, expectedVersion: null, meta: { bulkKey: y, ids: m } }, { ids: m, meta: { entryId: mt(), queued: !1, op: "bulk-delete", bulkKey: y } });
  }, g.prototype._requestStoreMutation = function(n, m, y) {
    if (!n.storeEl) return Promise.reject(new Error("Store element not found"));
    const A = mt(), C = this._mutationReceipts.wait(A);
    return q(n.storeEl, "ln-data-store:request-" + m, Object.assign({}, y, { requestId: A })), C;
  }, g.prototype._reportError = function(n, m, y) {
    this._destroyed || q(this.dom, "ln-data-coordinator:error", { operation: n, error: m, meta: y || null });
  }, g.prototype._owns = function(n) {
    var y;
    const m = this._name || ((y = this.findChildren().storeEl) == null ? void 0 : y.id);
    return !!n && n === m;
  }, g.prototype._currentQuery = function() {
    const n = this.dom.getAttribute(l), m = this.dom.getAttribute(o), y = new URLSearchParams(this.dom.getAttribute(u) || ""), A = {};
    for (const C of new Set(y.keys())) A[C] = y.getAll(C);
    return { search: this.dom.getAttribute(s) || "", filters: A, sort: n && m ? { field: n, direction: m } : null };
  }, g.prototype._refreshAll = function(n, m) {
    for (const [y, A, C] of r)
      for (const S of this.dom.ownerDocument.querySelectorAll(y))
        if (this._owns(S.getAttribute(A))) {
          if ((C === "table" || C === "list") && S.hasAttribute(C === "table" ? "data-ln-table-window" : "data-ln-list-window")) {
            q(S, "ln-" + C + (m ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(S, C, null, n);
        }
  }, g.prototype._deliverWrites = function() {
    var m;
    if (this._delivering) return;
    this._delivering = !0;
    const n = this;
    Promise.resolve((m = this.findChildren().store) == null ? void 0 : m.settled).then(() => {
      n._delivering = !1, n._destroyed || n._refreshAll(null, !1);
    });
  }, g.prototype._currentRead = function(n) {
    if (this._destroyed || !n.targetEl) return !1;
    const m = this._boundQueries.get(n.targetEl);
    return m && !this._owns(n.targetEl.getAttribute(m.attr)) ? !1 : n.requestId != null ? (m == null ? void 0 : m.requestId) === n.requestId : n.queryGen == null || (m == null ? void 0 : m.queryGen) == null || m.queryGen === n.queryGen;
  }, g.prototype._deliverRows = function(n, m, y, A) {
    const { targetEl: C, kind: S, offset: v, queryGen: T } = n;
    if (this._currentRead(n) && (v == null && q(C, "ln-" + S + ":set-loading", { loading: !1, queryGen: T }), this._currentRead(n))) {
      const p = { data: m, total: y, filtered: A, offset: v, queryGen: T };
      (S === "list" || S === "table") && typeof n.search == "string" && (p.search = n.search), q(C, "ln-" + S + ":set-data", p);
    }
  }, g.prototype._serveElement = function(n, m, y, A) {
    const C = this.findChildren(), S = C.store, v = this._boundQueries.get(n), T = y || v || {}, p = y ? y.queryGen : void 0, E = T.offset != null && (v == null ? void 0 : v.offset) != null && p === v.queryGen ? v.requestId : mt(), L = r.find(([, , N]) => N === m)[1];
    this._boundQueries.set(n, { ...T, queryGen: p, attr: L, requestId: E });
    const k = rs(T, this._currentQuery()), x = { targetEl: n, kind: m, offset: T.offset, limit: T.limit, queryGen: p, requestId: E };
    (m === "list" || m === "table") && (x.search = k.search);
    const R = () => this._currentRead(x), D = this;
    return Promise.resolve(S == null ? void 0 : S.ready).then(() => {
      if (!R()) return;
      const N = is(S, C.connector);
      if (m === "table" || m === "list" || m === "chart") {
        if (N === "remote") {
          q(n, "ln-" + m + ":set-loading", { loading: !0, queryGen: x.queryGen }), R() && q(C.connectorEl, _(C.connectorEl) + ":request-query", { query: k, meta: x });
          return;
        }
        return N !== "store" ? q(n, "ln-" + m + ":set-loading", { loading: !1, queryGen: x.queryGen }) : S.getAll(k).then((F) => D._deliverRows(x, F.data, (A == null ? void 0 : A.total) ?? F.total, (A == null ? void 0 : A.filtered) ?? F.filtered));
      }
      if (m === "options") {
        if (N === "remote") return q(C.connectorEl, _(C.connectorEl) + ":request-query", { query: {}, meta: x });
        if (N === "store") return S.getAll({}).then((F) => R() && q(n, "ln-options:set-data", { data: F.data }));
      }
      if (m === "stat") {
        let F = y == null ? void 0 : y.filters;
        if (!F) {
          const B = n.getAttribute("data-ln-stat-filter");
          if (B != null && B.includes(":")) {
            const z = B.split(":");
            F = { [z[0].trim()]: [z.slice(1).join(":").trim()] };
          }
        }
        if (N === "remote") return q(C.connectorEl, _(C.connectorEl) + ":request-query", { query: { filters: F }, meta: x });
        if (N === "store") return S.count(F).then((B) => R() && q(n, "ln-stat:set-count", { count: B }));
      }
    }).catch((N) => {
      R() && (c(x), D._reportError(m + "-query", N, { targetEl: n, kind: m }));
    });
  };
  function h(n) {
    const m = n._unsubs = [], y = (k, x, R) => {
      k.addEventListener(x, R), m.push(() => k.removeEventListener(x, R));
    };
    y(n.dom, "ln-data-store:request-remote-sync", (k) => {
      var R;
      n.refreshMapper();
      const x = n.findChildren();
      x.store && x.connector && q(x.connectorEl, _(x.connectorEl) + ":request-sync", { since: (R = k.detail) == null ? void 0 : R.since, meta: { op: "sync" } });
    });
    const A = (k) => typeof k == "string" || Number.isFinite(k), C = (k) => k && typeof k == "object" && !Array.isArray(k);
    y(n.dom, "ln-data-coordinator:request-create", ({ detail: k }) => {
      C(k == null ? void 0 : k.data) && n._fanOutCreate(n.findChildren(), k.data, k.action);
    }), y(n.dom, "ln-data-coordinator:request-update", ({ detail: k }) => {
      A(k == null ? void 0 : k.id) && C(k.data) && n._fanOutUpdate(n.findChildren(), k.id, k.data, k.expected_version, k.action);
    }), y(n.dom, "ln-data-coordinator:request-delete", ({ detail: k }) => {
      A(k == null ? void 0 : k.id) && n._fanOutDelete(n.findChildren(), k.id);
    }), y(n.dom, "ln-data-coordinator:request-bulk-delete", ({ detail: k }) => {
      Array.isArray(k == null ? void 0 : k.ids) && k.ids.length && k.ids.every(A) && n._fanOutBulkDelete(n.findChildren(), k.ids);
    }), y(n.dom, "ln-api-queue:send", (k) => n._onQueueSend(k.detail || {})), y(n.dom, "ln-api-queue:failed", (k) => {
      var x;
      return n._reportError("queue-failed", ((x = k == null ? void 0 : k.detail) == null ? void 0 : x.error) || new Error("Queue failed"), (k == null ? void 0 : k.detail) || null);
    }), y(n.dom, "ln-data-store:initialized", (k) => {
      var R;
      const x = n.findChildren();
      x.store && !x.store.initializationError && x.connector && !n._noAutosync(x) && !x.store.isSyncing && (!((R = k.detail) != null && R.hasCache) || n._isStale(x)) && q(x.storeEl, "ln-data-store:request-force-sync");
    });
    const S = () => {
      const k = n.findChildren();
      k.store && !k.store.initializationError && k.connector && !n._noAutosync(k) && k.store.isInitialized && !k.store.isSyncing && q(k.storeEl, "ln-data-store:request-force-sync");
    };
    y(n.dom, "ln-websocket-connector:connected", S), y(document, "submit", (k) => n._onFormSubmit(k));
    const v = (k, x, R) => {
      var D;
      n._owns(k.target.getAttribute(R)) && n._serveElement(k.target, x, x === "stat" ? { filters: ((D = k.detail) == null ? void 0 : D.filters) || null } : x === "options" ? null : ns(k.detail || {}), null);
    };
    y(document, "ln-table:request-data", (k) => v(k, "table", "data-ln-table-source")), y(document, "ln-list:request-data", (k) => v(k, "list", "data-ln-list-source")), y(document, "ln-chart:request-data", (k) => v(k, "chart", "data-ln-chart-source")), y(document, "ln-options:request-data", (k) => v(k, "options", "data-ln-options")), y(document, "ln-stat:request-count", (k) => v(k, "stat", "data-ln-stat"));
    const T = (k) => {
      n._mutationReceipts.resolve(k.detail), n._refreshAll(null, !1);
    }, p = (k) => {
      n._mutationReceipts.resolve(k.detail), n._deliverWrites();
    };
    y(n.dom, "ln-data-store:ready", T), y(n.dom, "ln-data-store:created", p), y(n.dom, "ln-data-store:updated", p), y(n.dom, "ln-data-store:deleted", p), y(n.dom, "ln-data-store:mutation-error", (k) => n._mutationReceipts.reject(k.detail)), y(n.dom, "ln-data-store:synced", (k) => {
      var x;
      (x = k.detail) != null && x.changed && n._refreshAll(k.detail.meta, !1);
    }), y(n.dom, "ln-search:change", (k) => {
      var R;
      k.preventDefault();
      const x = ((R = k.detail) == null ? void 0 : R.term) != null ? k.detail.term : "";
      x !== (n.dom.getAttribute(s) || "") && n.dom.setAttribute(s, x);
    }), y(n.dom, "ln-filter:change", (k) => {
      var z;
      k.preventDefault();
      const x = (z = k.detail) == null ? void 0 : z.key;
      if (!x) return;
      const R = (k.detail.values || []).slice(), D = n._currentQuery().filters, N = D[x];
      if (N ? N.length === R.length && N.every((K, G) => K === R[G]) : !R.length) return;
      R.length ? D[x] = R : delete D[x];
      const F = new URLSearchParams();
      Object.keys(D).forEach((K) => D[K].forEach((G) => F.append(K, G)));
      const B = F.toString();
      B ? n.dom.setAttribute(u, B) : n.dom.removeAttribute(u);
    }), y(n.dom, "ln-sort:change", (k) => {
      var F, B;
      k.preventDefault();
      const x = (F = k.detail) == null ? void 0 : F.field, R = (B = k.detail) == null ? void 0 : B.direction, D = x && R && R !== "none" ? { field: x, direction: R } : null, N = n._currentQuery().sort;
      !N && !D || N && D && N.field === D.field && N.direction === D.direction || (D ? (n.dom.setAttribute(l, D.field), n.dom.setAttribute(o, D.direction)) : (n.dom.removeAttribute(l), n.dom.removeAttribute(o)));
    });
    const w = /* @__PURE__ */ new Set(["ln-api-connector", "ln-couchdb-connector", "ln-websocket-connector", "ln-connector"]), E = n.findChildren().connectorEl;
    if (E) {
      const k = _(E);
      w.add(k), y(n.dom, k + ":connected", S);
    }
    const L = () => {
      const k = n.findChildren().store;
      (!k || k.initializationError) && n._refreshAll(null, !1);
    };
    w.forEach((k) => {
      y(n.dom, k + ":fetched", (x) => n._reconcileServerFetch(x.detail).catch((R) => {
        var N;
        const D = (N = x.detail) == null ? void 0 : N.meta;
        if (D != null && D.kind) {
          if (!n._currentRead(D)) return;
          c(D);
        }
        n._reportError("connector-fetch", R, D);
      })), y(n.dom, k + ":created", (x) => n._reconcileServerMutation("create", x.detail)), y(n.dom, k + ":updated", (x) => n._reconcileServerMutation("update", x.detail)), y(n.dom, k + ":deleted", (x) => n._reconcileServerMutation("ack", x.detail)), y(n.dom, k + ":bulk-deleted", (x) => n._reconcileServerMutation("ack", x.detail)), y(n.dom, k + ":created", L), y(n.dom, k + ":updated", L), y(n.dom, k + ":deleted", L), y(n.dom, k + ":bulk-deleted", L), y(n.dom, k + ":error", (x) => n._reconcileServerMutation("error", x.detail));
    });
  }
  g.prototype._onQueueSend = function(n) {
    this.refreshMapper();
    const m = this.findChildren();
    if (!m.connector || !m.queue) return;
    const y = n.meta || {}, A = _(m.connectorEl), C = n.idempotencyKey || n.entryId, S = {
      create: () => q(m.connectorEl, A + ":request-create", { data: n.payload, url: y.action || null, idempotencyKey: C, meta: { entryId: n.entryId, queued: !0, op: "create", tempId: y.tempId } }),
      update: () => q(m.connectorEl, A + ":request-update", { id: n.targetId, data: n.payload, expected_version: n.expectedVersion, url: y.action || null, idempotencyKey: C, meta: { entryId: n.entryId, queued: !0, op: "update", id: n.targetId } }),
      delete: () => q(m.connectorEl, A + ":request-delete", { id: n.targetId, idempotencyKey: C, meta: { entryId: n.entryId, queued: !0, op: "delete", id: n.targetId } }),
      "bulk-delete": () => {
        var v;
        return q(m.connectorEl, A + ":request-bulk-delete", { ids: ((v = n.payload) == null ? void 0 : v.ids) || [], idempotencyKey: C, meta: { entryId: n.entryId, queued: !0, op: "bulk-delete", bulkKey: y.bulkKey } });
      }
    };
    S[n.op] && S[n.op]();
  }, g.prototype._onFormSubmit = function(n) {
    const m = n.target;
    if (n.defaultPrevented) return;
    const y = m.hasAttribute(i) ? m.getAttribute(i) : null;
    if (y === null || (y ? !this._owns(y) : m.closest("[" + t + "]") !== this.dom)) return;
    const A = ii(m);
    if (A !== "POST" && A !== "PUT" && A !== "PATCH") return;
    n.preventDefault();
    const C = on(m);
    delete C._method, delete C._token;
    const S = C.id, v = C.expected_version, T = m.getAttribute("action") || "", p = this.findChildren();
    delete C.id, delete C.expected_version, A === "POST" ? this._fanOutCreate(p, C, T) : this._fanOutUpdate(p, S, C, v, T);
  };
  function c({ targetEl: n, kind: m, offset: y, queryGen: A }) {
    m !== "table" && m !== "list" && m !== "chart" || (y != null && q(n, "ln-" + m + ":page-failed", { offset: y, queryGen: A }), q(n, "ln-" + m + ":set-loading", { loading: !1, queryGen: A }));
  }
  g.prototype._reconcileServerFetch = async function(n) {
    if (!n) return;
    const m = n.meta || {}, y = this.findChildren(), A = n.data;
    if (m.kind && !this._currentRead(m)) return;
    this.refreshMapper();
    const C = Array.isArray(A) ? A : (A == null ? void 0 : A.data) || [];
    if (!Array.isArray(C)) return;
    const S = Array.isArray(A == null ? void 0 : A.deleted) ? A.deleted : [], v = Array.isArray(A) ? Math.floor(Date.now() / 1e3) : (A == null ? void 0 : A.synced_at) ?? (A == null ? void 0 : A.since) ?? Math.floor(Date.now() / 1e3), T = C.map((x) => this.mapper.ingress(x)), p = !y.store || y.store.initializationError;
    if (p && !m.kind) return;
    if (!m.kind) return q(y.storeEl, "ln-data-store:request-apply-sync", {
      records: T,
      deletedIds: S,
      syncedAt: v,
      meta: { total: n.total, filtered: n.filtered }
    });
    const { targetEl: w, kind: E } = m;
    let L = T;
    p || q(y.storeEl, "ln-data-store:request-apply-query", {
      records: T,
      meta: { total: n.total },
      respondWith: (x) => {
        L = x;
      }
    });
    const k = await L;
    if (this._currentRead(m))
      if (E === "table" || E === "list" || E === "chart")
        this._deliverRows({ ...m, offset: n.offset ?? m.offset }, k, n.total ?? k.length, n.filtered ?? k.length);
      else if (E === "options") {
        const x = p ? k : (await y.store.getAll({})).data;
        this._currentRead(m) && q(w, "ln-options:set-data", { data: x });
      } else E === "stat" && q(w, "ln-stat:set-count", { count: n.filtered ?? n.total ?? T.length });
  }, g.prototype._reconcileServerMutation = function(n, m) {
    var C;
    if (!m) return;
    const y = this.findChildren(), A = m.meta || {};
    if (n === "create") {
      if (!m.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), A);
      const S = this.mapper.ingress(m.record);
      (y.storeEl ? this._requestStoreMutation(y, "update", { id: A.tempId, data: S }) : Promise.resolve()).then(() => {
        !this._destroyed && A.queued && y.queue && q(y.queueEl, "ln-api-queue:resolve-create", { entryId: A.entryId, oldKey: A.tempId, newId: S.id });
      }).catch((v) => this._reportError("create-reconcile", v, A));
    } else if (n === "update") {
      const S = m.record ? this.mapper.ingress(m.record) : null;
      (y.storeEl && S ? this._requestStoreMutation(y, "update", { id: A.id, data: S }) : Promise.resolve()).then(() => {
        !this._destroyed && A.queued && y.queue && q(y.queueEl, "ln-api-queue:ack", { entryId: A.entryId });
      }).catch((v) => this._reportError("update-reconcile", v, A));
    } else if (n === "ack")
      A.queued && y.queue && q(y.queueEl, "ln-api-queue:ack", { entryId: A.entryId });
    else if (n === "error") {
      const S = m.status || ((C = m.error) == null ? void 0 : C.status) || 0;
      if (A.kind)
        return this._currentRead(A) ? (c(A), this._reportError("connector-error", m.error || m, A)) : void 0;
      A.queued && y.queue && q(y.queueEl, "ln-api-queue:nack", { entryId: A.entryId, reason: S === 401 || S === 419 ? "auth" : S === 0 || S >= 500 ? "retry" : "drop" }), y.storeEl && (q(y.storeEl, "ln-data-store:request-sync-failed", { error: m.error || m, status: S }), A.queued || (A.op === "update" && A.snapshot ? q(y.storeEl, "ln-data-store:request-update", { id: A.id, data: A.snapshot }) : A.op === "create" && A.tempId ? q(y.storeEl, "ln-data-store:request-delete", { id: A.tempId }) : A.op === "delete" && A.snapshot && q(y.storeEl, "ln-data-store:request-create", { tempId: A.id, data: A.snapshot }))), this._reportError("connector-error", m.error || m, A);
    }
  }, g.prototype.destroy = function() {
    var n;
    if (this.dom[e]) {
      for (this._destroyed = !0; (n = this._unsubs) != null && n.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function b(n, m) {
    const y = n[e];
    if (y) {
      if (m === "data-ln-data-coordinator-mapper") y.refreshMapper();
      else if (m === s || m === u || m === l || m === o) {
        if (m === s) {
          const A = n.getAttribute(s) || "";
          n.hasAttribute("data-ln-search") && n.getAttribute("data-ln-search") !== A && n.setAttribute("data-ln-search", A);
        }
        y._queueQueryRefresh();
      }
    }
  }
  U(t, e, g, "ln-data-coordinator", {
    attributes: d
  }), window[e].init = window[e];
})();
const ss = "ln_api_queue", as = 2, Y = "outbox", ot = "_queue_meta";
function dt(t, e) {
  return t.error || new Error(e);
}
function Pt(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function Jn(t) {
  return "seq:" + t;
}
function pe(t) {
  return "paused:" + t;
}
function Yn(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function ls(t, e, i) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(i);
}
function cs(t, e, i, s) {
  const u = /* @__PURE__ */ new Map(), l = [], o = [];
  for (const d of t || [])
    u.has(d.chainKey) || u.set(d.chainKey, []), u.get(d.chainKey).push(d);
  return u.forEach((d, a) => {
    d.sort((f, _) => f.seq - _.seq);
    const r = d[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > s) {
        o.push({ chainKey: a, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > s) {
        o.push({ chainKey: a, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = s + i, r.updatedAt = s, l.push(r);
    }
  }), { entries: l, wakeups: o };
}
function ds(t, e, i, s, u) {
  const l = [], o = [];
  for (const d of t || []) {
    if (d.entryId === e) {
      o.push(d.entryId);
      continue;
    }
    d.chainKey === i && (d.chainKey = s, d.targetId === i && (d.targetId = s), d.meta && d.meta.id === i && (d.meta.id = s), d.meta && typeof d.meta.action == "string" && (d.meta.action = ls(d.meta.action, i, s)), d.updatedAt = u, l.push(d));
  }
  return { changed: l, deleted: o };
}
class us {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || ss, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, i) => {
      const s = this.indexedDB.open(this.dbName, as);
      s.onupgradeneeded = (u) => {
        const l = u.target.result;
        let o;
        l.objectStoreNames.contains(Y) ? o = u.target.transaction.objectStore(Y) : o = l.createObjectStore(Y, { keyPath: "entryId" }), o.indexNames.contains("by_scope_chain") || o.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), o.indexNames.contains("by_scope_seq") || o.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), l.objectStoreNames.contains(ot) || l.createObjectStore(ot, { keyPath: "key" });
      }, s.onerror = () => i(dt(s, "Queue database open failed")), s.onsuccess = (u) => {
        this._db = u.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, i) => {
      const s = this.indexedDB.deleteDatabase(this.dbName);
      s.onsuccess = () => e(), s.onerror = () => i(dt(s, "Queue database delete failed")), s.onblocked = () => i(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((i) => i ? new Promise((s, u) => {
      const o = i.transaction(Y, "readonly").objectStore(Y).index("by_scope_seq").getAll(Pt(this.keyRange, e));
      o.onsuccess = () => s(o.result || []), o.onerror = () => u(dt(o, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, i) {
    return i = i || {}, this.open().then((s) => s ? new Promise((u, l) => {
      const o = s.transaction([ot, Y], "readwrite"), d = o.objectStore(ot), a = o.objectStore(Y), r = Jn(e);
      let f = null;
      const _ = (h) => {
        const c = h + 1;
        f = {
          entryId: this.uuid(),
          scope: e,
          chainKey: i.chainKey,
          seq: c,
          op: i.op,
          targetId: i.targetId !== void 0 ? i.targetId : null,
          payload: i.payload,
          expectedVersion: i.expectedVersion !== void 0 ? i.expectedVersion : null,
          meta: i.meta || {},
          attempts: 0,
          nextAttemptAt: 0,
          status: "pending",
          leaseOwner: null,
          leaseUntil: 0,
          createdAt: this.now(),
          updatedAt: this.now()
        }, d.put({ key: r, value: c }), a.put(f);
      }, g = d.get(r);
      g.onerror = () => l(dt(g, "Queue sequence read failed")), g.onsuccess = () => {
        const h = g.result;
        if (h && typeof h.value == "number") {
          _(h.value);
          return;
        }
        const c = a.index("by_scope_seq").getAll(Pt(this.keyRange, e));
        c.onerror = () => l(dt(c, "Queue sequence migration failed")), c.onsuccess = () => {
          const b = (c.result || []).reduce((n, m) => Math.max(n, m.seq || 0), 0);
          _(b);
        };
      }, o.oncomplete = () => u(f), o.onerror = () => l(o.error || new Error("Queue enqueue transaction failed")), o.onabort = () => l(o.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, i, s) {
    return this.open().then((u) => u ? new Promise((l, o) => {
      const d = u.transaction(Y, "readwrite"), a = d.objectStore(Y), r = a.index("by_scope_seq").getAll(Pt(this.keyRange, e)), f = this.now();
      let _ = { entries: [], wakeups: [] };
      r.onerror = () => o(dt(r, "Queue claim read failed")), r.onsuccess = () => {
        _ = cs(r.result || [], i, s, f);
        for (const g of _.entries) a.put(g);
      }, d.oncomplete = () => l(_), d.onerror = () => o(d.error || new Error("Queue claim transaction failed")), d.onabort = () => o(d.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, i) {
    return this._updateEntry(e, i, (s, u) => (u.delete(s.entryId), { status: "acked", entry: s }));
  }
  nack(e, i, s, u) {
    u = u || {};
    const l = u.maxAttempts || 8, o = u.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((d) => d ? new Promise((a, r) => {
      const f = d.transaction([Y, ot], "readwrite"), _ = f.objectStore(Y), g = f.objectStore(ot), h = _.get(i);
      let c = null;
      h.onerror = () => r(dt(h, "Queue nack read failed")), h.onsuccess = () => {
        const b = h.result;
        if (!(!b || b.scope !== e)) {
          if (s === "drop") {
            _.delete(b.entryId), c = { status: "dropped", entry: b };
            return;
          }
          if (Yn(b), b.updatedAt = this.now(), s === "auth") {
            b.status = "pending", _.put(b), g.put({ key: pe(e), value: "auth" }), c = { status: "auth", entry: b };
            return;
          }
          if (s === "retry") {
            if (b.attempts = (b.attempts || 0) + 1, b.attempts >= l) {
              b.status = "failed", b.nextAttemptAt = 0, _.put(b), c = { status: "failed", entry: b };
              return;
            }
            const n = o[Math.min(b.attempts - 1, o.length - 1)];
            b.status = "pending", b.nextAttemptAt = this.now() + n, _.put(b), c = { status: "retry", entry: b, delay: n };
          }
        }
      }, f.oncomplete = () => a(c), f.onerror = () => r(f.error || new Error("Queue nack transaction failed")), f.onabort = () => r(f.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, i, s) {
    return this._remapTransaction(e, null, i, s);
  }
  resolveCreate(e, i, s, u) {
    return this._remapTransaction(e, i, s, u);
  }
  _remapTransaction(e, i, s, u) {
    return this.open().then((l) => l ? new Promise((o, d) => {
      const a = l.transaction(Y, "readwrite"), r = a.objectStore(Y), f = r.index("by_scope_seq").getAll(Pt(this.keyRange, e));
      let _ = { changed: [], deleted: [] };
      f.onerror = () => d(dt(f, "Queue remap read failed")), f.onsuccess = () => {
        _ = ds(f.result || [], i, s, u, this.now());
        for (const g of _.deleted) r.delete(g);
        for (const g of _.changed) r.put(g);
      }, a.oncomplete = () => o(_.changed), a.onerror = () => d(a.error || new Error("Queue remap transaction failed")), a.onabort = () => d(a.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((i) => i ? new Promise((s, u) => {
      const l = i.transaction(Y, "readwrite"), o = l.objectStore(Y), d = o.index("by_scope_seq").getAll(Pt(this.keyRange, e));
      let a = 0;
      d.onerror = () => u(dt(d, "Queue failed-entry read failed")), d.onsuccess = () => {
        for (const r of d.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), Yn(r), o.put(r), a++);
      }, l.oncomplete = () => s(a), l.onerror = () => u(l.error || new Error("Queue failed-entry reset failed")), l.onabort = () => u(l.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((i) => i ? new Promise((s, u) => {
      const o = i.transaction(ot, "readonly").objectStore(ot).get(pe(e));
      o.onsuccess = () => {
        const d = o.result ? o.result.value : !1;
        s(d || !1);
      }, o.onerror = () => u(dt(o, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, i) {
    return this.open().then((s) => {
      if (s)
        return new Promise((u, l) => {
          const o = s.transaction(ot, "readwrite"), d = typeof i == "string" ? i : i ? "manual" : !1;
          o.objectStore(ot).put({ key: pe(e), value: d }), o.oncomplete = () => u(), o.onerror = () => l(o.error || new Error("Queue pause-state write failed")), o.onabort = () => l(o.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((i) => {
      if (i)
        return new Promise((s, u) => {
          const l = i.transaction([Y, ot], "readwrite"), d = l.objectStore(Y).index("by_scope_seq").openCursor(Pt(this.keyRange, e));
          d.onsuccess = (a) => {
            const r = a.target.result;
            r && (r.delete(), r.continue());
          }, d.onerror = () => u(dt(d, "Queue clear failed")), l.objectStore(ot).delete(Jn(e)), l.objectStore(ot).delete(pe(e)), l.oncomplete = () => s(), l.onerror = () => u(l.error || new Error("Queue clear transaction failed")), l.onabort = () => u(l.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, i, s) {
    return this.open().then((u) => u ? new Promise((l, o) => {
      const d = u.transaction(Y, "readwrite"), a = d.objectStore(Y), r = a.get(i);
      let f = null;
      r.onerror = () => o(dt(r, "Queue entry read failed")), r.onsuccess = () => {
        const _ = r.result;
        !_ || _.scope !== e || (f = s(_, a));
      }, d.oncomplete = () => l(f), d.onerror = () => o(d.error || new Error("Queue entry transaction failed")), d.onabort = () => o(d.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ln-api-queue", e = "lnApiQueue", i = [2e3, 5e3, 15e3, 6e4, 3e5], s = 8, u = 6e4;
  if (window[e] !== void 0) return;
  function l(r) {
    const f = r[e];
    f && f._drain();
  }
  const o = {
    "data-ln-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ln-api-queue-online": { effect: l, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, d = new us({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: mt
  });
  function a(r) {
    this.dom = r, r[e] = this;
    const f = r.closest("[data-ln-data-coordinator]");
    this.scope = r.id || (f ? f.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = mt(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const _ = this;
    return d.open().then((g) => g ? d.getPaused(_.scope) : (console.warn("[ln-api-queue] IndexedDB not available — queue disabled"), !1)).then((g) => {
      if (_._paused = !!g, _._paused) {
        const h = typeof g == "string" ? g : "auth";
        q(_.dom, "ln-api-queue:paused", { reason: h, restored: !0 });
      }
      return _._emitPendingCount();
    }).then(() => _._drain()).catch((g) => {
      console.error("[ln-api-queue] Initialization failed:", g), q(_.dom, "ln-api-queue:error", { operation: "initialize", error: g });
    }), this;
  }
  a.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ln-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, a.prototype._emitPendingCount = function() {
    const r = this;
    return d.allForScope(r.scope).then((f) => (q(r.dom, "ln-api-queue:pending-count", { count: f.length, scope: r.scope }), f.length === 0 && q(r.dom, "ln-api-queue:drained", { scope: r.scope }), f));
  }, a.prototype._clearTimer = function(r) {
    const f = this._timers.get(r);
    f && (clearTimeout(f), this._timers.delete(r));
  }, a.prototype._scheduleTimer = function(r, f) {
    const _ = Math.max(0, f), g = this._timers.get(r);
    g && clearTimeout(g);
    const h = this, c = setTimeout(() => {
      h._timers.delete(r), h._drain();
    }, _);
    this._timers.set(r, c);
  }, a.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = d.claimReady(r.scope, r._workerId, u).then((f) => {
      for (const _ of f.wakeups)
        r._scheduleTimer(_.chainKey, _.at - Date.now());
      for (const _ of f.entries)
        r._clearTimer(_.chainKey), q(r.dom, "ln-api-queue:send", {
          entryId: _.entryId,
          chainKey: _.chainKey,
          op: _.op,
          targetId: _.targetId,
          payload: _.payload,
          expectedVersion: _.expectedVersion,
          idempotencyKey: _.entryId,
          meta: _.meta
        });
    }).catch((f) => {
      console.error("[ln-api-queue] Drain failed:", f), q(r.dom, "ln-api-queue:error", { operation: "drain", error: f });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, a.prototype._onEnqueue = function(r) {
    const f = this;
    return d.enqueue(f.scope, r.detail || {}).then((_) => {
      if (_)
        return f._emitPendingCount().then((g) => (q(f.dom, "ln-api-queue:enqueued", {
          entryId: _.entryId,
          chainKey: _.chainKey,
          count: g.length
        }), f._drain()));
    }).catch((_) => {
      q(f.dom, "ln-api-queue:error", { operation: "enqueue", error: _ });
    });
  }, a.prototype._onAck = function(r) {
    const f = this, _ = r.detail || {};
    return d.ack(f.scope, _.entryId).then(() => f._emitPendingCount()).then(() => f._drain()).catch((g) => {
      q(f.dom, "ln-api-queue:error", { operation: "ack", entryId: _.entryId, error: g });
    });
  }, a.prototype._onNack = function(r) {
    const f = this, _ = r.detail || {};
    return d.nack(f.scope, _.entryId, _.reason, {
      maxAttempts: s,
      backoff: i
    }).then((g) => {
      if (g)
        return g.status === "failed" ? q(f.dom, "ln-api-queue:failed", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey,
          attempts: g.entry.attempts
        }) : g.status === "retry" ? f._scheduleTimer(g.entry.chainKey, g.delay) : g.status === "auth" && (f._paused = !0, q(f.dom, "ln-api-queue:paused", { reason: "auth" }), q(f.dom, "ln-api-queue:auth-required", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey
        })), f._emitPendingCount().then(() => {
          if (g.status === "dropped") return f._drain();
        });
    }).catch((g) => {
      q(f.dom, "ln-api-queue:error", { operation: "nack", entryId: _.entryId, error: g });
    });
  }, a.prototype._onRemap = function(r) {
    const f = this, _ = r.detail || {};
    return d.remap(f.scope, _.oldKey, _.newId).catch((g) => {
      q(f.dom, "ln-api-queue:error", { operation: "remap", error: g });
    });
  }, a.prototype._onResolveCreate = function(r) {
    const f = this, _ = r.detail || {};
    return d.resolveCreate(f.scope, _.entryId, _.oldKey, _.newId).then(() => f._emitPendingCount()).then(() => f._drain()).catch((g) => {
      q(f.dom, "ln-api-queue:error", {
        operation: "resolve-create",
        entryId: _.entryId,
        error: g
      });
    });
  }, a.prototype._onResume = function() {
    const r = this;
    return d.setPaused(r.scope, !1).then(() => (r._paused = !1, q(r.dom, "ln-api-queue:resumed", {}), r._drain())).catch((f) => {
      q(r.dom, "ln-api-queue:error", { operation: "resume", error: f });
    });
  }, a.prototype._onPause = function() {
    const r = this;
    return d.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, q(r.dom, "ln-api-queue:paused", { reason: "manual" });
    }).catch((f) => {
      q(r.dom, "ln-api-queue:error", { operation: "pause", error: f });
    });
  }, a.prototype._onDrain = function() {
    const r = this;
    return d.resetFailed(r.scope).then(() => {
      const f = r._drainPromise;
      return f ? f.then(() => r._drain()) : r._drain();
    }).catch((f) => {
      q(r.dom, "ln-api-queue:error", { operation: "manual-drain", error: f });
    });
  }, a.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((f) => clearTimeout(f)), r._timers.clear(), d.clear(r.scope).then(() => {
      r._paused = !1, q(r.dom, "ln-api-queue:pending-count", { count: 0, scope: r.scope }), q(r.dom, "ln-api-queue:drained", { scope: r.scope });
    }).catch((f) => {
      q(r.dom, "ln-api-queue:error", { operation: "clear", error: f });
    });
  }, a.prototype._bindEvents = function() {
    const r = this;
    r._handlers = {
      enqueue: (f) => r._onEnqueue(f),
      ack: (f) => r._onAck(f),
      nack: (f) => r._onNack(f),
      remap: (f) => r._onRemap(f),
      resolveCreate: (f) => r._onResolveCreate(f),
      resume: () => r._onResume(),
      pause: () => r._onPause(),
      drain: () => r._onDrain(),
      clear: () => r._onClear()
    }, r.dom.addEventListener("ln-api-queue:request-enqueue", r._handlers.enqueue), r.dom.addEventListener("ln-api-queue:ack", r._handlers.ack), r.dom.addEventListener("ln-api-queue:nack", r._handlers.nack), r.dom.addEventListener("ln-api-queue:request-remap", r._handlers.remap), r.dom.addEventListener("ln-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.addEventListener("ln-api-queue:request-resume", r._handlers.resume), r.dom.addEventListener("ln-api-queue:request-pause", r._handlers.pause), r.dom.addEventListener("ln-api-queue:request-drain", r._handlers.drain), r.dom.addEventListener("ln-api-queue:request-clear", r._handlers.clear);
  }, a.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ln-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ln-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ln-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ln-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ln-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ln-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ln-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ln-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ln-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((f) => clearTimeout(f)), r._timers.clear(), delete r.dom[e];
  }, U(t, e, a, "ln-api-queue", {
    attributes: o
  });
})();
function ar(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Bt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function fs(t, e, i) {
  const s = ar(t);
  return s === null || s < 0 ? 0 : Math.min(s, Math.min(e, i) / 2);
}
function hs(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((i) => !Number.isFinite(i)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function ps(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), i = e[0].trim();
  return i ? {
    field: i,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function ms(t, e) {
  e = e || {};
  const i = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, s = e.xField || "label", u = e.yField || "value", l = e.includeZero !== !1, o = fs(e.padding, i.width, i.height), d = Array.isArray(t) ? t : [], a = [];
  for (let C = 0; C < d.length; C++) {
    const S = d[C] || {}, v = ar(S[u]);
    v !== null && a.push({
      record: S,
      sourceIndex: C,
      label: S[s] == null ? String(C + 1) : String(S[s]),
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
      baselineY: i.y + i.height - o
    };
  let r = a[0].value, f = a[0].value;
  for (let C = 1; C < a.length; C++)
    a[C].value < r && (r = a[C].value), a[C].value > f && (f = a[C].value);
  let _ = r, g = f;
  l && (_ = Math.min(0, _), g = Math.max(0, g)), _ === g && (g === 0 ? g = 1 : g > 0 ? _ = 0 : g = 0);
  const h = Math.max(1, i.width - o * 2), c = Math.max(1, i.height - o * 2), b = g - _, n = i.y + i.height - o - (0 - _) / b * c, m = [];
  for (let C = 0; C < a.length; C++) {
    const S = a[C], v = a.length === 1 ? 0.5 : C / (a.length - 1), T = i.x + o + v * h, p = i.y + i.height - o - (S.value - _) / b * c;
    m.push({
      record: S.record,
      sourceIndex: S.sourceIndex,
      label: S.label,
      value: S.value,
      x: T,
      y: p,
      pointString: Bt(T) + "," + Bt(p)
    });
  }
  const y = m.map((C) => C.pointString).join(" ");
  let A = "";
  if (m.length > 0) {
    const C = m[0], S = m[m.length - 1], v = Bt(C.x) + "," + Bt(n), T = Bt(S.x) + "," + Bt(n);
    A = v + " " + y + " " + T;
  }
  return {
    points: m,
    linePoints: y,
    areaPoints: A,
    count: m.length,
    min: r,
    max: f,
    domainMin: _,
    domainMax: g,
    baselineY: n
  };
}
(function() {
  const t = "data-ln-chart", e = "lnChart", i = { x: 0, y: 0, width: 1e3, height: 320 };
  if (window[e] !== void 0) return;
  function s(r) {
    const f = r[e];
    f && f.requestData();
  }
  function u(r) {
    const f = r[e];
    f && f._render();
  }
  const l = {
    "data-ln-chart": { prop: "name", type: "string", read: V, fallback: "", effect: u, description: "Chart instance name or identifier" },
    "data-ln-chart-source": { type: "string", effect: s, description: "Source store or coordinator identifier" },
    "data-ln-chart-sort": { type: "string", effect: s, description: "Field name to sort chart series data by" },
    "data-ln-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: u, description: "Visual chart render type" },
    "data-ln-chart-x": { type: "string", effect: u, description: "Field name mapping to X axis" },
    "data-ln-chart-y": { type: "string", effect: u, description: "Field name mapping to Y axis" },
    "data-ln-chart-padding": { type: "integer", fallback: 20, min: 0, effect: u, description: "Internal plot padding in pixels" },
    "data-ln-chart-zero": { type: "boolean", effect: u, description: "Forces Y axis scale to start at zero" }
  }, o = Q(l);
  function d(r, f) {
    r && (r.textContent = f);
  }
  function a(r) {
    this.dom = r, $(this, r, o), this.source = r.getAttribute("data-ln-chart-source") || this.name, this.plot = r.querySelector("[data-ln-chart-plot]"), this.line = r.querySelector("[data-ln-chart-line]"), this.area = r.querySelector("[data-ln-chart-area]"), this.labels = r.querySelector("[data-ln-chart-labels]"), this.empty = r.querySelector("[data-ln-chart-empty]"), this.minimum = r.querySelector("[data-ln-chart-min]"), this.maximum = r.querySelector("[data-ln-chart-max]"), this.count = r.querySelector("[data-ln-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const f = this;
    return this._onSetData = function(_) {
      const g = _.detail || {};
      f._data = Array.isArray(g.data) ? g.data : [], f.isLoaded = !0, f._setLoading(!1), f._render();
    }, this._onSetLoading = function(_) {
      f._setLoading(!!(_.detail && _.detail.loading));
    }, this._onRefresh = function() {
      f.requestData();
    }, r.addEventListener("ln-chart:set-data", this._onSetData), r.addEventListener("ln-chart:set-loading", this._onSetLoading), r.addEventListener("ln-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  a.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ln-chart-padding"), f = r === null ? NaN : Number(r), _ = (this.dom.getAttribute("data-ln-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ln-chart-x") || "label",
      yField: this.dom.getAttribute("data-ln-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ln-chart-zero") !== "false",
      padding: Number.isFinite(f) && f >= 0 ? f : 16,
      type: _ === "area" || _ === "polygon" ? "area" : "line",
      viewBox: this.plot && hs(this.plot.getAttribute("viewBox")) || i
    };
  }, a.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ln-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, a.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const f = this.name + "-label", _ = '[data-ln-template="' + f + '"]';
    if (!this.dom.querySelector(_) && !document.querySelector(_)) return;
    const g = it(this.dom, f, "ln-chart");
    if (!g) return;
    const h = X(this.dom);
    for (const c of r.points) {
      const b = g.cloneNode(!0);
      cn(b, {
        label: c.label,
        value: nt(c.value, h)
      }), this.labels.appendChild(b);
    }
  }, a.prototype._render = function() {
    const r = this._readOptions(), f = ms(this._data, r);
    this.model = f, this.line && (this.line.setAttribute("points", f.linePoints), this.line.toggleAttribute("hidden", f.count === 0)), this.area && (this.area.setAttribute("points", f.areaPoints), this.area.toggleAttribute("hidden", f.count === 0 || r.type !== "area"));
    const _ = f.count === 0;
    this.dom.classList.toggle("ln-chart--empty", _), this.empty && this.empty.toggleAttribute("hidden", !_);
    const g = X(this.dom);
    d(this.minimum, nt(f.min, g)), d(this.maximum, nt(f.max, g)), d(this.count, nt(f.count, g)), this._renderLabels(f), q(this.dom, "ln-chart:rendered", {
      chart: this.name,
      count: f.count,
      min: f.min,
      max: f.max
    });
  }, a.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ln-chart-source") || this.name, q(this.dom, "ln-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: ps(this.dom.getAttribute("data-ln-chart-sort")),
      filters: {},
      search: ""
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-chart:set-data", this._onSetData), this.dom.removeEventListener("ln-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, U(t, e, a, "ln-chart", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-options", e = "lnOptions";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-options": { prop: "_storeName", type: "string", read: V, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ln-options-value": { prop: "_valueField", type: "string", read: V, fallback: "id", description: "Field name used for option value attribute" },
    "data-ln-options-label": { prop: "_labelField", type: "string", read: V, fallback: "name", description: "Field name used for option visible label text" }
  }, s = Q(i);
  function u(l) {
    this.dom = l, $(this, l, s);
    const o = this;
    return this._onSetData = function(d) {
      d.detail && o._rebuild(d.detail.data || []);
    }, l.addEventListener("ln-options:set-data", this._onSetData), q(l, "ln-options:request-data", { options: this._storeName }), this;
  }
  u.prototype._rebuild = function(l) {
    const o = this.dom, d = this._valueField, a = this._labelField, r = o.getAttribute("data-ln-value") || o.value, f = o.querySelectorAll("option");
    for (let g = f.length - 1; g >= 0; g--)
      f[g].value !== "" && o.removeChild(f[g]);
    for (let g = 0; g < l.length; g++) {
      const h = l[g], c = document.createElement("option");
      c.value = String(h[d]), c.textContent = h[a] != null ? h[a] : "", o.appendChild(c);
    }
    const _ = o.options;
    for (let g = 0; g < _.length; g++)
      if (_[g].value === String(r)) {
        o.value = String(r);
        break;
      }
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-options:set-data", this._onSetData), delete this.dom[e]);
  }, U(t, e, u, "ln-options", {
    attributes: i
  });
})();
function gs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const i = t.slice(0, e).trim(), s = t.slice(e + 1).trim();
  if (!i) return null;
  const u = {};
  return u[i] = [s], u;
}
function _s(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ln-stat", e = "lnStat";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-stat": { prop: "_storeName", type: "string", read: V, fallback: "", description: "Store or entity name to count" },
    "data-ln-stat-filter": { prop: "_filterRaw", type: "string", read: V, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, s = Q(i);
  function u(l) {
    return this.dom = l, $(this, l, s), this._onSetCount = function(o) {
      l.textContent = _s(o.detail && o.detail.count), l.classList.remove("is-loading");
    }, l.addEventListener("ln-stat:set-count", this._onSetCount), q(l, "ln-stat:request-count", {
      stat: this._storeName,
      filters: gs(this._filterRaw)
    }), this;
  }
  u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, U(t, e, u, "ln-stat", {
    attributes: i
  });
})();
(function() {
  const t = "ln-icon-sprite", e = "#ln-icon-", i = "#ln-icon-custom-", s = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set();
  let l = null;
  const o = (window.LN_ICON_CDN || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), d = (window.LN_ICON_CUSTOM_CDN || "").replace(/\/$/, ""), a = "lni:", r = "lni:v", f = "1";
  function _() {
    try {
      if (localStorage.getItem(r) !== f) {
        for (let y = localStorage.length - 1; y >= 0; y--) {
          const A = localStorage.key(y);
          A && A.indexOf(a) === 0 && localStorage.removeItem(A);
        }
        localStorage.setItem(r, f);
      }
    } catch {
    }
  }
  _();
  function g() {
    return l || (l = document.getElementById(t), l || (l = document.createElementNS("http://www.w3.org/2000/svg", "svg"), l.id = t, l.setAttribute("hidden", ""), l.setAttribute("aria-hidden", "true"), l.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(l, document.body.firstChild))), l;
  }
  function h(y) {
    return y.indexOf(i) === 0 ? d + "/" + y.slice(i.length) + ".svg" : o + "/" + y.slice(e.length) + ".svg";
  }
  function c(y, A) {
    const C = A.match(/viewBox="([^"]+)"/), S = C ? C[1] : "0 0 24 24", v = A.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), T = v ? v[1].trim() : "", p = A.match(/<svg([^>]*)>/i), w = p ? p[1] : "", E = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    E.id = y, E.setAttribute("viewBox", S), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(L) {
      const k = w.match(new RegExp(L + '="([^"]*)"'));
      k && E.setAttribute(L, k[1]);
    }), E.innerHTML = T, g().querySelector("defs").appendChild(E);
  }
  function b(y) {
    if (s.has(y) || u.has(y)) return;
    if (y.indexOf(i) === 0 && !d) {
      console.warn("[ln-icon] Custom icon requested but no CUSTOM_CDN configured:", y);
      return;
    }
    const A = y.slice(1);
    try {
      const S = localStorage.getItem(a + A);
      if (S) {
        c(A, S), s.add(y);
        return;
      }
    } catch {
    }
    u.add(y);
    const C = h(y);
    fetch(C).then(function(S) {
      if (!S.ok) throw new Error(S.status);
      return S.text();
    }).then(function(S) {
      c(A, S), s.add(y), u.delete(y);
      try {
        localStorage.setItem(a + A, S);
      } catch {
      }
    }).catch(function(S) {
      console.error("[ln-icon] Fetch failed for:", A, S), u.delete(y);
    });
  }
  function n(y) {
    const A = 'use[href^="' + e + '"], use[href^="' + i + '"]', C = y.querySelectorAll ? y.querySelectorAll(A) : [];
    if (y.matches && y.matches(A)) {
      const S = y.getAttribute("href");
      S && b(S);
    }
    Array.prototype.forEach.call(C, function(S) {
      const v = S.getAttribute("href");
      v && b(v);
    });
  }
  function m() {
    n(document), bt(function() {
      gn({
        query: 'use[href^="#ln-icon-"]',
        onInit: function(y) {
          n(y);
        }
      }), oe(["href"], function(y) {
        if ((y.tagName ? y.tagName.toLowerCase() : "") === "use") {
          const C = y.getAttribute("href");
          C && (C.indexOf(e) === 0 || C.indexOf(i) === 0) && b(C);
        }
      });
    }, "ln-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", m) : m();
})();
const An = /* @__PURE__ */ new Set([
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
function bs(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const i = [];
  for (let s = 0; s <= e.length; s++) i[s] = [s];
  for (let s = 0; s <= t.length; s++) i[0][s] = s;
  for (let s = 1; s <= e.length; s++)
    for (let u = 1; u <= t.length; u++)
      e.charAt(s - 1) === t.charAt(u - 1) ? i[s][u] = i[s - 1][u - 1] : i[s][u] = Math.min(
        i[s - 1][u - 1] + 1,
        i[s][u - 1] + 1,
        i[s - 1][u] + 1
      );
  return i[e.length][t.length];
}
function ys(t, e = An) {
  if (e.has(t)) return null;
  let i = null, s = 1 / 0;
  const u = Math.max(3, Math.floor(t.length * 0.4));
  for (const l of e) {
    if (Math.abs(t.length - l.length) > 3 || Math.abs(t.length - l.length) >= s) continue;
    const o = bs(t, l);
    o < s && (s = o, i = l);
  }
  return s <= u ? i : null;
}
function lr(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function vs(t = document) {
  const e = t.ownerDocument || t, i = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!i) return [];
  const s = [], u = [i, ...i.querySelectorAll("*")];
  for (let l = 0; l < u.length; l++) {
    const o = u[l];
    if (o.attributes)
      for (let d = 0; d < o.attributes.length; d++) {
        const a = o.attributes[d];
        if (a.name.startsWith("data-ln-") && a.name.endsWith("-for")) {
          const r = (a.value || "").trim();
          if (!r) {
            s.push({
              type: "id-empty",
              element: o,
              attribute: a.name,
              targetId: "",
              message: `[ln-debug] Empty ID reference in <${o.tagName.toLowerCase()} ${a.name}="">.`
            });
            continue;
          }
          e.getElementById(r) || e.querySelector("#" + lr(r)) || s.push({
            type: "id-unresolved",
            element: o,
            attribute: a.name,
            targetId: r,
            message: `[ln-debug] Unresolved ID reference: <${o.tagName.toLowerCase()} ${a.name}="${r}"> targets "#${r}", but no element with id="${r}" exists in the document.`
          });
        }
      }
  }
  return s;
}
function ws(t = document) {
  const e = t.ownerDocument || t, i = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!i) return [];
  const s = [], u = [i, ...i.querySelectorAll("*")];
  for (let l = 0; l < u.length; l++) {
    const o = u[l];
    if (o.attributes)
      for (let d = 0; d < o.attributes.length; d++) {
        const a = o.attributes[d];
        if (a.name.startsWith("data-ln-") && (a.name.endsWith("-source") || a.name.endsWith("-store")) && a.name !== "data-ln-data-store") {
          const f = (a.value || "").trim();
          if (!f) {
            s.push({
              type: "store-empty",
              element: o,
              attribute: a.name,
              storeName: "",
              message: `[ln-debug] Empty store reference in <${o.tagName.toLowerCase()} ${a.name}="">.`
            });
            continue;
          }
          const _ = lr(f), g = e.querySelector(`[data-ln-data-store="${_}"], [data-ln-store="${_}"]`), h = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(f);
          !g && !h && s.push({
            type: "store-unresolved",
            element: o,
            attribute: a.name,
            storeName: f,
            message: `[ln-debug] Unresolved store reference: <${o.tagName.toLowerCase()} ${a.name}="${f}"> targets store "${f}", but no [data-ln-data-store="${f}"] exists in the document.`
          });
        }
      }
  }
  return s;
}
function As(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const i = [], s = Array.from(e.querySelectorAll("[data-ln-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ln-data-store") && s.unshift(e);
  const u = /* @__PURE__ */ new Map();
  for (let l = 0; l < s.length; l++) {
    const o = s[l], d = (o.getAttribute("data-ln-data-store") || "").trim();
    d && (u.has(d) || u.set(d, []), u.get(d).push(o));
  }
  for (const [l, o] of u.entries())
    o.length > 1 && i.push({
      type: "store-duplicate",
      storeName: l,
      elements: o,
      message: `[ln-debug] Duplicate store name: Multiple elements declare data-ln-data-store="${l}". Store names must be unique across the document.`
    });
  return i;
}
function Es(t = typeof document < "u" ? document : null, e = An) {
  const i = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!i) return [];
  const s = [], u = [i, ...i.querySelectorAll("*")];
  for (let l = 0; l < u.length; l++) {
    const o = u[l];
    if (o.attributes)
      for (let d = 0; d < o.attributes.length; d++) {
        const a = o.attributes[d];
        if (!a.name.startsWith("data-ln-") || e.has(a.name)) continue;
        const r = ys(a.name, e);
        s.push({
          type: "attribute-unknown",
          element: o,
          attribute: a.name,
          suggestion: r,
          message: `[ln-debug] Unknown attribute "${a.name}" on <${o.tagName.toLowerCase()}>.${r ? ` Did you mean "${r}"?` : ""}`
        });
      }
  }
  return s;
}
function tn(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const i = e.validAttributes || An, s = vs(t), u = ws(t), l = As(t), o = Es(t, i), d = [
    ...s,
    ...u,
    ...l,
    ...o
  ];
  if (!e.silent)
    for (let a = 0; a < d.length; a++)
      console.warn(d[a].message);
  return {
    idIssues: s,
    storeIssues: u,
    uniquenessIssues: l,
    spellingIssues: o,
    total: d.length
  };
}
let Pe = null;
function me(t = typeof document < "u" ? document : null, e = 50, i = null) {
  if (!t || !nn()) return;
  clearTimeout(Pe);
  const s = () => {
    Pe = setTimeout(() => {
      Pe = null;
      const u = tn(t);
      i && i(u);
    }, e);
  };
  if (gi() > 0) return ut(s);
  s();
}
function Ss(t, e, i, s) {
  t === "event" ? (console.groupCollapsed("[ln-debug] event", e), console.log("target", i), console.log("detail", s), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ln-debug] attr", e), console.log("target", i), console.log("old → new", s.oldValue, "→", s.newValue), console.groupEnd());
}
let It = [];
function Ts() {
  It = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && It.push(document.body);
}
function cr(t) {
  if (t === window || t === document)
    return It.indexOf(document.body) !== -1;
  for (let e = 0; e < It.length; e++)
    if (It[e].contains(t)) return !0;
  return !1;
}
function Cs(t, e, i, s) {
  cr(i) && Ss(t, e, i, s);
}
function en() {
  Ts(), pr(It.length > 0 ? Cs : null, It.length > 0 ? cr : null);
}
function Zn() {
  en();
}
function ks() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, bt(function() {
    en(), oe(["data-ln-debug"], en);
  }, "ln-debug")));
}
(function() {
  const t = "data-ln-debug", e = "lnDebug";
  if (typeof window < "u" && window[e] !== void 0) return;
  const i = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  ks();
  function s(l) {
    return this.dom = l, me(l), Zn(), this;
  }
  s.prototype.verify = function(l, o) {
    return tn(l || (this.dom ? this.dom.ownerDocument || this.dom : document), o);
  }, s.prototype.destroy = function() {
    delete this.dom[e], Zn();
  };
  const u = U(t, e, s, "ln-debug", {
    attributes: i,
    onInit: (l) => me(l),
    onSubtreeChange: (l) => me(l)
  });
  u.verify = function(l, o) {
    return tn(l || document, o);
  }, u.schedule = function(l, o, d) {
    return me(l || document, o, d);
  };
})();
