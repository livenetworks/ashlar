function ir() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function ln() {
  return ir() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function xt(t) {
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
      for (let c = 1; c < e.length; c++)
        if (e[c] && e[c].nodeType === 1) {
          i = e[c];
          break;
        }
      if (!xt(i))
        return;
    }
    t.apply(console, e);
  };
}
function ba(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null;
}
function ya(t) {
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
function V(t, e, n) {
  const i = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, i);
  const c = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: i
  });
  return t.dispatchEvent(c), c;
}
function sr(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const i = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  i[n] = t.name, I(t.dom, e, i);
}
function zt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function wt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      wt(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function ne(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Nt(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function wa(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function cn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function va(t, e) {
  return !t || !document.contains(t) || cn(t) || e && typeof t[e] != "function" ? !1 : ne(t);
}
function or(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  return !(!n || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || n.startsWith("mailto:") || n.startsWith("tel:") || n === "#" || n.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function St(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ashlar-value") ? t.getAttribute("data-ashlar-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function ct(t, e, n) {
  if (e) {
    if (!t.has(e)) {
      const i = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: i }), i && e.classList.remove("hidden");
    }
    e.hidden = n;
  }
}
function Wt(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function lr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function dn(t, e) {
  const n = !!(e && e.typed), i = e && e.exclude, c = {}, o = t.elements, a = {};
  if (n)
    for (let d = 0; d < o.length; d++) {
      const s = o[d];
      s.name && s.type === "checkbox" && !s.disabled && (a[s.name] = (a[s.name] || 0) + 1);
    }
  for (let d = 0; d < o.length; d++) {
    const s = o[d];
    if (!(!s.name || s.disabled || s.type === "file" || s.type === "submit" || s.type === "button") && !(i && s.matches && s.matches(i)))
      if (s.type === "checkbox")
        n && a[s.name] === 1 ? c[s.name] = s.checked : (c[s.name] || (c[s.name] = []), s.checked && c[s.name].push(s.value));
      else if (s.type === "radio")
        s.checked && (c[s.name] = s.value);
      else if (s.type === "select-multiple") {
        c[s.name] = [];
        for (let r = 0; r < s.options.length; r++)
          s.options[r].selected && c[s.name].push(s.options[r].value);
      } else if (n && s.type === "hidden")
        c[s.name] = s.value;
      else if (n && (s.type === "number" || s.type === "range")) {
        const r = Number(s.value);
        c[s.name] = s.value === "" || isNaN(r) ? null : r;
      } else
        c[s.name] = s.value;
  }
  return c;
}
function ye(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function un(t, e) {
  const n = t.elements, i = [], c = {};
  for (let o = 0; o < n.length; o++) {
    const a = n[o];
    a.name && a.type === "checkbox" && (c[a.name] = (c[a.name] || 0) + 1);
  }
  for (let o = 0; o < n.length; o++) {
    const a = n[o];
    if (a.type === "file" || a.type === "submit" || a.type === "button") continue;
    const d = a.getAttribute("data-ashlar-fill-as") || a.name;
    if (!d || !(d in e)) continue;
    const s = e[d];
    if (a.type === "checkbox") {
      if (Array.isArray(s))
        a.checked = s.indexOf(a.value) !== -1;
      else if (c[a.name] > 1) {
        const r = String(s).split(",").map(function(p) {
          return p.trim();
        });
        a.checked = r.indexOf(a.value) !== -1;
      } else
        a.checked = ye(s);
      i.push(a);
    } else if (a.type === "radio")
      a.checked = a.value === String(s), i.push(a);
    else if (a.type === "select-multiple") {
      if (Array.isArray(s))
        for (let r = 0; r < a.options.length; r++)
          a.options[r].selected = s.indexOf(a.options[r].value) !== -1;
      i.push(a);
    } else
      a.value = s, a.tagName === "SELECT" && s != null && a.setAttribute("data-ashlar-value", s), i.push(a);
  }
  return i;
}
function hn(t, e, { get: n, set: i }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(c) {
      i ? i.call(this, c, (o) => e.set.call(this, o)) : e.set.call(this, c);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = ye, window.Ashlar.populateForm = un, window.Ashlar.serializeForm = dn, window.Ashlar.resolveFormMethod = lr);
function Ct(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Jt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function cr(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const dr = {};
function Aa(t, e) {
  dr[t] = e;
}
function Ea(t) {
  return dr[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = Aa, window.Ashlar.getDataMapper = Ea);
function X(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Gt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, wt(function() {
    new MutationObserver(function() {
      I(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const ur = {};
function hr(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  ur[n] = e;
}
function Dt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return ur[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = hr, window.Ashlar.getLocaleFallback = Dt, window.Ashlar.ensureLocaleObserver = Gt);
function Sa(t) {
  const e = t.length, n = new Int32Array(e), i = [];
  for (let a = 0; a < e; a++) {
    const d = t[a];
    let s = 0, r = i.length;
    for (; s < r; ) {
      const p = s + r >> 1;
      t[i[p]] < d ? s = p + 1 : r = p;
    }
    n[a] = s > 0 ? i[s - 1] : -1, i[s] = a;
  }
  const c = new Array(i.length);
  let o = i.length ? i[i.length - 1] : -1;
  for (let a = i.length - 1; a >= 0; a--)
    c[a] = t[o], o = n[o];
  return c;
}
function Ta(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function At(t, e) {
  let n = t.firstChild, i = 0;
  for (; n && i < e.length && n === e[i]; )
    n = n.nextSibling, i++;
  if (!n && i === e.length) return;
  const c = /* @__PURE__ */ new Map();
  for (let f = 0; f < e.length; f++) c.set(e[f], f);
  const o = [];
  let a = !0, d = !1;
  for (let f = t.firstChild; f; f = f.nextSibling) {
    const l = c.get(f);
    if (l === void 0) {
      d = !0;
      continue;
    }
    o.length && l < o[o.length - 1] && (a = !1), o.push(l);
  }
  if (d)
    if (!o.length)
      t.textContent = "";
    else
      for (let f = t.firstChild; f; ) {
        const l = f.nextSibling;
        c.has(f) || t.removeChild(f), f = l;
      }
  const s = new Uint8Array(e.length), r = a ? o : Sa(o);
  for (let f = 0; f < r.length; f++) s[r[f]] = 1;
  let p = null, g = null, m = null;
  for (let f = e.length - 1; f >= 0; f--) {
    const l = e[f];
    if (l.parentNode !== t) {
      g || (g = document.createDocumentFragment()), g.insertBefore(l, g.firstChild), m = l;
      continue;
    }
    g && (t.insertBefore(g, p), g = null, p = m), !s[f] && l.nextSibling !== p && Ta(t, l, p), p = l;
  }
  g && t.insertBefore(g, p);
}
const he = /* @__PURE__ */ new Map();
function we(t, e) {
  let n = he.has(t) ? he.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? he.set(t, new WeakRef(n)) : he.delete(t)), n ? n.content.cloneNode(!0) : (console.warn("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function at(t, e, n) {
  if (t) {
    const i = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (i) return i.content.cloneNode(!0);
  }
  return we(e, n);
}
const fn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function Zt(t, e) {
  const n = e.parentElement, i = n ? n.closest(fn) : null;
  return i !== null && i !== t && t.contains(i);
}
function fr(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function st(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(fn) !== null, i = t.querySelectorAll("[data-ashlar-field]");
  for (let d = 0; d < i.length; d++) {
    const s = i[d], r = e[s.getAttribute("data-ashlar-field")];
    r === void 0 || n && Zt(t, s) || fr(s, r);
  }
  const c = t.querySelectorAll("[data-ashlar-attr]");
  for (let d = 0; d < c.length; d++) {
    const s = c[d];
    if (n && Zt(t, s)) continue;
    const r = s.getAttribute("data-ashlar-attr").split(",");
    for (let p = 0; p < r.length; p++) {
      const g = r[p].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), f = e[g[1].trim()];
      if (f !== void 0)
        if (f === null)
          s.hasAttribute(m) && s.removeAttribute(m), m === "value" && "value" in s && s.value !== "" && (s.value = "");
        else {
          const l = String(f);
          s.getAttribute(m) !== l && (s.setAttribute(m, l), m === "value" && "value" in s && (s.value = l));
        }
    }
  }
  const o = t.querySelectorAll("[data-ashlar-show]");
  for (let d = 0; d < o.length; d++) {
    const s = o[d], r = s.getAttribute("data-ashlar-show");
    r in e && !(n && Zt(t, s)) && s.classList.toggle("hidden", !e[r]);
  }
  const a = t.querySelectorAll("[data-ashlar-class]");
  for (let d = 0; d < a.length; d++) {
    const s = a[d];
    if (n && Zt(t, s)) continue;
    const r = s.getAttribute("data-ashlar-class").split(",");
    for (let p = 0; p < r.length; p++) {
      const g = r[p].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), f = g[1].trim();
      f in e && s.classList.toggle(m, !!e[f]);
    }
  }
  return t;
}
function ka(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let i = 0; i < n.length; i++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[i], e ?? null), n[i].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      st(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(fn) !== null, i = e.querySelectorAll("[data-ashlar-field]");
      for (let c = 0; c < i.length; c++)
        n && Zt(e, i[c]) || fr(i[c], null);
    }
})));
function pn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const o = n.currentNode;
    o.textContent.indexOf("{{") !== -1 && (o.textContent = o.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(a, d) {
        return e[d] != null ? e[d] : "";
      }
    ));
  }
  const i = function(o, a) {
    return e[a] != null ? e[a] : "";
  }, c = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && c.push(t);
  for (let o = 0; o < c.length; o++) {
    const a = c[o], d = a.attributes;
    for (let s = 0; s < d.length; s++) {
      const r = d[s];
      r.value.indexOf("{{") !== -1 && a.setAttribute(r.name, r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, i));
    }
  }
  return t;
}
const Ca = /\{\{\s*(\w+)\s*\}\}/g;
function xn(t, e) {
  return t.replace(Ca, function(n, i) {
    const c = e[i];
    return c ?? "";
  });
}
function pr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const o = n.currentNode;
    if (o.nodeValue.indexOf("{{") === -1) continue;
    const a = o.parentNode;
    e.push({ node: o, el: a.childNodes.length === 1 ? a : null, raw: o.nodeValue, last: o.nodeValue });
  }
  const i = [], c = Array.from(t.querySelectorAll("*"));
  c.push(t);
  for (let o = 0; o < c.length; o++) {
    const a = c[o].attributes;
    for (let d = 0; d < a.length; d++)
      a[d].value.indexOf("{{") !== -1 && i.push({ el: c[o], name: a[d].name, raw: a[d].value, last: a[d].value });
  }
  return { texts: e, attrs: i };
}
function We(t, e) {
  const n = t.texts;
  for (let c = 0; c < n.length; c++) {
    const o = n[c], a = xn(o.raw, e);
    a !== o.last && (o.last = a, o.el ? o.el.textContent = a : o.node.nodeValue = a);
  }
  const i = t.attrs;
  for (let c = 0; c < i.length; c++) {
    const o = i[c], a = xn(o.raw, e);
    a !== o.last && (o.last = a, o.el.setAttribute(o.name, a), o.name === "value" && "value" in o.el && (o.el.value = a));
  }
}
function ve(t, e, n, i, c) {
  const o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const r = n[s];
    r !== null && (o.has(r) ? a.add(r) : o.add(r));
  }
  if (!a.size || !xt(i)) return;
  const d = c ? c + ' "' + e + '"' : '"' + e + '"';
  console.warn(
    "[" + (t || "ashlar-core") + "] " + d + ": duplicate keys " + Array.from(a).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    i
  );
}
const qn = "data-ashlar-render-key", In = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function Rn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const i = t.indexOf(">", n);
  if (i === -1) return null;
  const c = t.slice(n, i), o = e.toLowerCase();
  In.lastIndex = 0;
  let a;
  for (; (a = In.exec(c)) !== null; )
    if (a[1].toLowerCase() === o) {
      const d = a[2] !== void 0 ? a[2] : a[3] !== void 0 ? a[3] : a[4] !== void 0 ? a[4] : "";
      return d !== "" ? d : null;
    }
  return null;
}
function Ae(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && Rn(t.html, e) || Rn(t.html, "id") : null : null;
}
function jt() {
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
function La(t, e, n, i, c, o) {
  const a = jt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const p = r.nodeType === 1 ? r.getAttribute(qn) : null;
    p !== null && a.add(p, r);
  }
  const d = [], s = [];
  for (let r = 0; r < e.length; r++) {
    const p = e[r], g = String(i(p));
    d.push(g);
    let m = a.take(g);
    if (!m) {
      const f = we(n, o);
      if (!f || (pn(f, p), m = f.firstElementChild, !m)) continue;
      m.setAttribute(qn, g);
    }
    c(m, p, r), s.push(m);
  }
  At(t, s), ve(o || "ashlar-core", n, d, t, "renderList");
}
function mn(t, e) {
  const n = {}, i = t.querySelectorAll("[" + e + "]");
  for (let c = 0; c < i.length; c++)
    n[i[c].getAttribute(e)] = i[c].textContent, i[c].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = pn, window.Ashlar.fill = st, window.Ashlar.ashlarFill = ka, window.Ashlar.renderList = La);
function G(t, e, n) {
  const i = t.getAttribute(e);
  return i === null ? n : i;
}
function Vt(t, e, n) {
  const i = parseInt(t.getAttribute(e), 10);
  return isNaN(i) ? n : i;
}
function qt(t, e, n = !1) {
  const i = t.getAttribute(e);
  if (i === null) return !!n;
  const c = i.trim().toLowerCase();
  return !(c === "false" || c === "0");
}
function gn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const De = /* @__PURE__ */ new Map();
function mr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (De.has(n)) return De.get(n);
  const i = new Set(t || []), c = function(o, a) {
    const d = o.getAttribute(a);
    return d !== null && i.has(d) ? d : e;
  };
  return De.set(n, c), c;
}
function gr(t, e, n) {
  const i = parseFloat(t.getAttribute(e));
  return isNaN(i) ? n : i;
}
function _n(t, e, n) {
  const i = t.getAttribute(e);
  if (!i) return n;
  try {
    return JSON.parse(i);
  } catch {
    return n;
  }
}
function _r(t, e, n, i, c) {
  if (!t || e === null) return !0;
  const o = i || "ashlar-component", a = t.type;
  if (a === "trigger" || a === "marker" || a === "string" || a === "list" || !a || e === "" && t.fallback !== void 0)
    return !0;
  const d = (s) => {
    c ? console.warn(s, c) : console.warn(s);
  };
  if (a === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (d(`[${o}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (a === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (d(`[${o}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (a === "integer") {
    if (!/^-?\d+$/.test(e))
      return d(`[${o}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (d(`[${o}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (d(`[${o}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (a === "float")
    return isNaN(Number(e)) ? (d(`[${o}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (a === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return d(`[${o}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function $(t, e, n) {
  for (const i in n) {
    const [c, o, a] = n[i];
    Object.defineProperty(t, i, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return c(e, o, a);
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
    const i = t[n];
    if (!i || !i.prop) continue;
    let c = i.read;
    if (!c && i.type)
      switch (i.type) {
        case "enum":
          c = mr(i.values, i.fallback);
          break;
        case "integer":
          c = Vt;
          break;
        case "float":
          c = gr;
          break;
        case "boolean":
          c = qt;
          break;
        case "list":
          c = gn;
          break;
        case "json":
          c = _n;
          break;
        case "string":
        default:
          c = G;
          break;
      }
    c || (c = G), e[i.prop] = [c, n, i.fallback];
  }
  return e;
}
function xa(t) {
  const e = {};
  for (const n in t) {
    const i = t[n];
    i && i.effect && (e[n] = i.effect);
  }
  return Object.keys(e).length ? e : null;
}
function qa(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = $, window.Ashlar.attrSpec = Q, window.Ashlar.attrStr = G, window.Ashlar.attrInt = Vt, window.Ashlar.attrBool = qt, window.Ashlar.attrList = gn, window.Ashlar.attrEnum = mr, window.Ashlar.attrFloat = gr, window.Ashlar.attrJson = _n);
const Oe = 100, je = /* @__PURE__ */ new Map();
let Ve = !1;
function Ia() {
  je.clear(), Ve = !1;
}
function br() {
  return ir() ? {} : null;
}
function yr(t, e, n, i) {
  let c = je.get(e);
  c || je.set(e, c = /* @__PURE__ */ new Map());
  let o = c.get(n);
  o || c.set(n, o = { count: 0, round: null }), o.round !== t && (o.round = t, Ve || (Ve = !0, setTimeout(Ia, 0)), ++o.count === Oe && console.warn(
    n ? "[ashlar-core] " + i + ': the effect for "' + n + '" ran ' + Oe + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + Oe + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Ee(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function wr(t, e, n, i) {
  if (t.nodeType !== 1) return;
  const o = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", a = { selector: e, attribute: n, ComponentFn: i };
  if (t.matches && t.matches(o) && Ee(t, a), t.querySelectorAll) {
    const d = t.querySelectorAll(o);
    for (let s = 0; s < d.length; s++)
      Ee(d[s], a);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function Ra() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function Me() {
  if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1), window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue)) {
    const t = window.Ashlar._bootQueue;
    window.Ashlar._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function vr() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function pt(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function Ar() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function Er(t) {
  const e = Ar(), n = t.observed || [];
  for (let i = 0; i < n.length; i++) {
    const c = n[i];
    e.byAttr.has(c) || e.byAttr.set(c, []), e.byAttr.get(c).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const i in t.attributes) {
      e.byDeclaredAttr.has(i) || e.byDeclaredAttr.set(i, []);
      const c = e.byDeclaredAttr.get(i);
      c.some((o) => o.componentTag === t.componentTag) || c.push({
        spec: t.attributes[i],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const i = qa(t);
    if (i === null)
      e.reactiveWildcard.push(t);
    else
      for (const c of i)
        e.byReactive.has(c) || e.byReactive.set(c, []), e.byReactive.get(c).push(t);
  }
  t.persist && e.persist.push(t);
}
function Dn(t, e, n, i, c) {
  for (let o = 0; o < t.length; o++) {
    const a = t[o];
    if (!e[a.attribute]) continue;
    const s = a.effects && a.effects[n] || (a.onAttrChange && (!a.declared || a.declared.has(n)) ? a.onAttrChange : null);
    s && (c && yr(c, e, n, a.componentTag), s(e, n, i));
  }
}
function Da(t, e) {
  const n = t.attributeName, i = n.indexOf("data-ashlar-") === 0, c = Ar(), o = c.byAttr.get(n), a = n.indexOf("data-") === 0 ? c.byReactive.get(n) : void 0, d = !!(c.byDeclaredAttr && c.byDeclaredAttr.has(n));
  if (!i && !o && !a && !(d && xt(t.target)))
    return;
  const s = t.target;
  if (t.oldValue !== s.getAttribute(n)) {
    if (d && xt(s)) {
      const r = c.byDeclaredAttr.get(n), p = s.getAttribute(n);
      for (let g = 0; g < r.length; g++)
        _r(r[g].spec, p, n, r[g].componentTag, s);
    }
    if (window.Ashlar._debugSink && (i || o || a) && window.Ashlar._debugSink("attr", n, s, { oldValue: t.oldValue, newValue: s.getAttribute(n) }), a && Dn(a, s, n, t.oldValue, e), i && c.reactiveWildcard.length && Dn(c.reactiveWildcard, s, n, t.oldValue, e), !!o)
      for (let r = 0; r < o.length; r++) {
        const p = o[r];
        if (p.handler) {
          p.handler(s, n, t.oldValue);
          continue;
        }
        p.onAttributeChange && s[p.attribute] ? p.onAttributeChange(s, n) : (wr(s, p.selector, p.attribute, p.ComponentFn), p.onInit && p.onInit(s));
      }
  }
}
function Sr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, wt(function() {
    new MutationObserver(function(e) {
      const n = br();
      for (let i = 0; i < e.length; i++)
        try {
          Da(e[i], n);
        } catch (c) {
          console.error("[ashlar-core] mutation handler failed", e[i].target, c);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ashlar-core"));
}
function bn() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function yn() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function On(t, e) {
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
function Tr(t) {
  const e = bn();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const c = n.nodeType === 1 ? n : n.parentElement;
    if (c && (c.isContentEditable || c.closest && c.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const i = yn();
  if (t.target && i.length)
    for (let c = 0; c < i.length; c++) {
      const o = i[c], a = o.query, d = t.target.nodeType === 1 ? t.target.matches && t.target.matches(a) ? t.target : t.target.closest ? t.target.closest(a) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(a) : null;
      d && o.onSubtreeChange(d, t);
    }
  for (let c = 0; c < t.addedNodes.length; c++) {
    const o = t.addedNodes[c];
    if (o.nodeType !== 1) continue;
    const a = !!(o.firstElementChild || o.children && o.children.length);
    for (let d = 0; d < e.length; d++) {
      const s = e[d], r = s.query;
      if (r && (o.matches && o.matches(r) && (s.ComponentFn && Ee(o, s), s.onInit && s.onInit(o)), a && o.querySelectorAll)) {
        const p = o.querySelectorAll(r);
        for (let g = 0; g < p.length; g++)
          s.ComponentFn && Ee(p[g], s), s.onInit && s.onInit(p[g]);
      }
    }
  }
  for (let c = 0; c < t.removedNodes.length; c++) {
    const o = t.removedNodes[c];
    if (o.nodeType !== 1 || document.contains(o)) continue;
    const a = !!(o.firstElementChild || o.children && o.children.length);
    for (let d = 0; d < e.length; d++) {
      const s = e[d], r = s.query;
      if (r && (o.matches && o.matches(r) && On(o, s), a && o.querySelectorAll)) {
        const p = o.querySelectorAll(r);
        for (let g = 0; g < p.length; g++) On(p[g], s);
      }
    }
  }
}
function kr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, wt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const i = e[n];
        if (i.type === "childList")
          try {
            Tr(i);
          } catch (c) {
            console.error("[ashlar-core] lifecycle handler failed", i.target, c);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function Cr(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let i = 0; i < n.length; i++) {
    const c = n[i];
    if (c.type === "childList")
      try {
        Tr(c);
      } catch (o) {
        console.error("[ashlar-core] lifecycle handler failed", c.target, o);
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
function $t(t, e) {
  Er({ observed: t, handler: e }), Sr();
}
function wn(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  bn().push(t), t.onSubtreeChange && yn().push(t), kr();
}
function K(t, e, n, i, c = {}) {
  const o = c.extraAttributes || [], a = c.onAttributeChange || null, d = c.onSubtreeChange || null, s = c.onInit || null, r = c.onAttrChange || null, p = c.effects || null, g = c.attributes || null, m = g ? xa(g) : p, f = g ? new Set(Object.keys(g)) : null, l = c.persist || null;
  function b(x) {
    const v = x || document.body;
    if (wr(v, t, e, n), g && ln())
      for (const A in g) {
        const E = g[A], w = Array.from(v.querySelectorAll("[" + A + "]"));
        v.matches && v.matches("[" + A + "]") && w.push(v);
        for (let y = 0; y < w.length; y++) {
          const T = w[y];
          xt(T) && _r(E, T.getAttribute(A), A, i, T);
        }
      }
    s && s(v);
  }
  const h = [];
  if (t.indexOf("[") !== -1) {
    const x = /\[([\w-]+)/g;
    let v;
    for (; (v = x.exec(t)) !== null; )
      h.push(v[1]);
  } else
    h.push(t);
  Er({
    selector: t,
    attribute: e,
    componentTag: i,
    attributes: g,
    ComponentFn: n,
    onInit: s,
    observed: h.concat(o),
    onAttributeChange: a,
    onAttrChange: r,
    effects: m,
    declared: f,
    persist: l
  }), Sr();
  const u = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, _ = c.subtreeQuery || (u ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: d,
    query: _
  };
  bn().push(S), d && _ && yn().push(S), kr(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = b, window.Ashlar.registerComponent = K, window.Ashlar.observeLifecycle = wn, window.Ashlar.observeAttributes = $t, window.Ashlar.withoutLifecycle = Cr);
  function k() {
    vr() > 0 ? pt(function() {
      b(document.body);
    }) : b(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", k) : k(), b;
}
function Le(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const i = t[n];
    if (!(i === "" || i == null) && (e = !0, !Number.isFinite(Number(i))))
      return "string";
  }
  return e ? "number" : "string";
}
function xe(t, e, n, i) {
  if (n === "number") {
    const a = parseFloat(t), d = parseFloat(e);
    return (isNaN(a) ? 0 : a) - (isNaN(d) ? 0 : d);
  }
  const c = t != null ? String(t) : "", o = e != null ? String(e) : "";
  return i ? i.compare(c, o) : c < o ? -1 : c > o ? 1 : 0;
}
function Ft(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const c = br();
      c && yr(c, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Ft);
function Lr(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, i = t.threshold != null ? t.threshold : 25, c = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const o = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, a = typeof t.onChange == "function" ? t.onChange : function() {
  }, d = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let p = 0, g = 0, m = t.queryGen ?? 0, f = { sort: null, filters: {}, search: "" }, l = null, b = 0, h = 0, u = 0, _ = !1;
  function S(E) {
    s.set(E, ++b);
  }
  function k() {
    const E = Math.min(h, p), w = Math.min(u, p);
    if (w <= E) return [E, E];
    const y = Math.min(i, Math.floor(Math.max(0, e - (w - E)) / 2)), T = Math.max(0, E - y), L = Math.min(p, w + y);
    return [T, L];
  }
  function x() {
    return !!(f && (f.search || f.filters && Object.keys(f.filters).length));
  }
  function v() {
    const [E, w] = u > h ? k() : [0, Math.min(e, p)], y = Math.max(e, w - E);
    if (d.size <= y) return;
    const T = Array.from(d.keys()).sort(function(C, q) {
      const D = C >= E && C < w, O = q >= E && q < w;
      return D !== O ? D ? 1 : -1 : (s.get(C) || 0) - (s.get(q) || 0);
    });
    let L = 0;
    for (; d.size > y && L < T.length; )
      d.delete(T[L]), s.delete(T[L]), L++;
  }
  function A(E, w) {
    r.add(E), o(f, E, w);
  }
  return {
    get: function(E) {
      return d.get(E);
    },
    has: function(E) {
      return d.has(E);
    },
    peek: function() {
      return d.size ? d.values().next().value : void 0;
    },
    get logicalTotal() {
      return p;
    },
    get grandTotal() {
      return g;
    },
    get queryGen() {
      return m;
    },
    get size() {
      return d.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, w) {
      clearTimeout(l), h = E, u = w;
      for (let D = E; D < w; D++)
        d.has(D) && S(D);
      if (v(), p <= 0) return;
      const [y, T] = k();
      if (T <= y) return;
      const L = Math.floor(y / n), C = Math.floor(Math.max(0, T - 1) / n);
      let q = -1;
      for (let D = L; D <= C; D++) {
        const O = D * n, F = Math.min(n, p - O);
        let P = !1;
        const H = Math.max(O, y), U = Math.min(O + F, T);
        for (let W = H; W < U; W++)
          if (!d.has(W)) {
            P = !0;
            break;
          }
        if (P && !r.has(O)) {
          q = O;
          break;
        }
      }
      q !== -1 && (l = setTimeout(function() {
        A(q, n);
      }, c));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== m) return !1;
      const w = E.offset || 0, y = E.data || [];
      let T = 0;
      for (let L = 0; L < y.length; L++)
        y[L] != null && T++;
      if (T === 0 && E.filtered > 0)
        return r.delete(w), !1;
      _ && (d.clear(), s.clear(), _ = !1), g = E.total != null ? E.total : g, p = E.filtered != null ? E.filtered : E.data ? E.data.length : p;
      for (let L = 0; L < y.length; L++)
        y[L] != null && (d.set(w + L, y[L]), S(w + L));
      return r.delete(w), v(), a(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (f = E), A(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(E) {
      m++, r.clear(), clearTimeout(l), E && (f = E), _ = !0, A(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      m++, r.clear(), clearTimeout(l), _ = !0;
      const E = Math.max(0, Math.floor(h / n) * n);
      A(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      m++, clearTimeout(l), d.clear(), s.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let w = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const y = E.windowSize < e;
        e = E.windowSize, y && v(), w = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (i = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (c = E.fetchDebounce), this.ensure(h, u), w && a();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (g = E, x() || (p = E), a());
    }
  };
}
const Se = 200, xr = 15;
function Ge(t, e, n, i, c = xr, o = 1) {
  if (i <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const a = Math.ceil(i / o), d = Math.min(a, Math.floor(Math.max(0, t) / n)), s = Math.max(0, d - c), r = Math.min(a, s + Math.ceil(e / n) + 2 * c);
  return {
    start: s * o,
    end: Math.min(i, r * o),
    topPadding: s * n,
    bottomPadding: (a - r) * n
  };
}
function qr(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const i = getComputedStyle(n);
    if ((i.overflowY === "auto" || i.overflowY === "scroll") && e.push(n), i.position === "fixed") break;
  }
  return e;
}
function Te(t, e) {
  const n = qr(t).concat(document.scrollingElement), i = n.map(function(c) {
    return c.scrollTop;
  });
  e(), n.forEach(function(c, o) {
    c.scrollTo({ top: i[o], behavior: "instant" });
  });
}
function Ir({ host: t, body: e, from: n = e, onFrame: i, onResize: c }) {
  let o = [], a = [], d = t.offsetWidth, s = !1, r = null;
  const p = new ResizeObserver(g);
  function g() {
    r === null && (r = requestAnimationFrame(f));
  }
  function m() {
    s = !0, g();
  }
  function f() {
    r = null;
    const h = d;
    d = t.offsetWidth, d && ((s || d !== h) && (s = !1, b(), l(), c()), i());
  }
  function l() {
    o = qr(n), o.concat(window).forEach(function(h) {
      h.addEventListener("scroll", g, { passive: !0 });
    }), o.concat(t).forEach(function(h) {
      p.observe(h);
    }), a = o.filter(function(h) {
      return h !== t && t.contains(h);
    }).concat(t).map(function(h) {
      return { el: h, value: h.style.overflowAnchor };
    }), a.forEach(function(h) {
      h.el.style.overflowAnchor = "none";
    });
  }
  function b() {
    o.concat(window).forEach(function(h) {
      h.removeEventListener("scroll", g);
    }), p.disconnect(), a.forEach(function(h) {
      h.el.style.overflowAnchor = h.value;
    });
  }
  return l(), window.addEventListener("resize", m, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const h = o.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      h.push({ top: 0, height: window.innerHeight });
      const u = h.reduce(function(S, k) {
        const x = Math.min(S.height, k.height), v = S.top + S.height - x;
        return { top: Math.max(S.top, Math.min(k.top, v)), height: x };
      }), _ = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: u.top - _, height: u.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(h) {
      (o.find(function(_) {
        return _.scrollHeight > _.clientHeight;
      }) || window).scrollBy({ top: h, behavior: "instant" });
    },
    destroy: function() {
      b(), window.removeEventListener("resize", m), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Rr(t) {
  return (t || "").replace(/^#/, "");
}
function ie(t) {
  const e = t === void 0 ? location.hash : t, n = {}, i = Rr(e);
  if (!i) return n;
  const c = i.split("&");
  for (let o = 0; o < c.length; o++) {
    const a = c[o];
    if (!a) continue;
    const d = a.indexOf(":"), s = d > -1 ? a.slice(0, d) : a, r = d > -1 ? a.slice(d + 1) : "";
    if (s)
      try {
        n[s] = decodeURIComponent(r);
      } catch {
        n[s] = r;
      }
  }
  return n;
}
function dt(t) {
  if (!t) return null;
  const e = ie();
  return t in e ? e[t] : null;
}
function bt(t, e) {
  if (!t) return;
  const n = ie();
  e == null ? delete n[t] : n[t] = String(e);
  const c = Object.keys(n).map(function(o) {
    const a = n[o];
    return a === "" ? o : o + ":" + encodeURIComponent(a);
  }).join("&");
  Rr(location.hash) !== c && (location.hash = c);
}
function vn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function Tt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const i = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return i ? e ? i + "-" + e : i : e || null;
}
function Dr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function $e(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Or(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function Qe(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), i = t.slice(e + 1), c = i ? i.split(",").map(function(o) {
    try {
      return decodeURIComponent(o);
    } catch {
      return o;
    }
  }).filter(Boolean) : [];
  return { key: n, values: c };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = ie, window.Ashlar.hashGet = dt, window.Ashlar.hashSet = bt, window.Ashlar.hashLinkClick = vn, window.Ashlar.resolveHashNamespace = Tt, window.Ashlar.hashSortEncode = Dr, window.Ashlar.hashSortDecode = $e, window.Ashlar.hashFilterEncode = Or, window.Ashlar.hashFilterDecode = Qe);
function Oa(t) {
  return (t || "").replace(/^\?/, "");
}
function Xe(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, i = Oa(e);
  if (!i) return n;
  const c = new URLSearchParams(i);
  for (const [o, a] of c.entries())
    n[o] = a;
  return n;
}
function Pt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function qe(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const i = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", i);
}
function Ot(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const i = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return i ? e ? i + "_" + e : i : e || null;
}
function Mr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Je(t, e) {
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
function Nr(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Ye(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = Xe, window.Ashlar.queryGet = Pt, window.Ashlar.querySet = qe, window.Ashlar.resolveQueryParam = Ot, window.Ashlar.querySortEncode = Mr, window.Ashlar.querySortDecode = Je, window.Ashlar.queryFilterEncode = Nr, window.Ashlar.queryFilterDecode = Ye);
function ke(t, e, n, i) {
  const c = typeof i == "number" ? i : 4, o = window.innerWidth, a = window.innerHeight, d = e.width, s = e.height, r = (n || "bottom").split("-"), p = r[0], g = r[1] === "start" || r[1] === "end" ? r[1] : "center", m = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, f = m[p] || m.bottom;
  function l(S) {
    return S === "top" || S === "bottom" ? g === "start" ? t.left : g === "end" ? t.right - d : t.left + (t.width - d) / 2 : g === "start" ? t.top : g === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function b(S) {
    let k, x, v = !0;
    return S === "top" ? (k = t.top - c - s, x = l(S), k < 0 && (v = !1)) : S === "bottom" ? (k = t.bottom + c, x = l(S), k + s > a && (v = !1)) : S === "left" ? (k = l(S), x = t.left - c - d, x < 0 && (v = !1)) : (k = l(S), x = t.right + c, x + d > o && (v = !1)), { top: k, left: x, side: S, fits: v };
  }
  let h = null;
  for (let S = 0; S < f.length; S++) {
    const k = b(f[S]);
    if (k.fits) {
      h = k;
      break;
    }
  }
  h || (h = b(f[0]));
  let u = h.top, _ = h.left;
  return d >= o ? _ = 0 : (_ < 0 && (_ = 0), _ + d > o && (_ = o - d)), s >= a ? u = 0 : (u < 0 && (u = 0), u + s > a && (u = a - s)), { top: u, left: _, placement: h.side };
}
function Ze(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, i = e.display, c = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const o = t.offsetWidth, a = t.offsetHeight;
  return e.visibility = n, e.display = i, e.position = c, { width: o, height: a };
}
let re = null;
const Ma = "ashlar:storage-salt:v1", Mn = 32768;
function Nn(t) {
  let e = "";
  const n = t.byteLength;
  for (let i = 0; i < n; i += Mn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(i, Math.min(i + Mn, n))
    );
  return btoa(e);
}
function Fn(t) {
  const e = atob(t), n = e.length, i = new Uint8Array(n);
  for (let c = 0; c < n; c++)
    i[c] = e.charCodeAt(c);
  return i;
}
function Fr(t, e) {
  let n = re, i = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (i = t, typeof CryptoKey < "u" && i.key instanceof CryptoKey && (n = i.key)), { key: n, options: i };
}
async function Na(t, e = {}) {
  if (!t)
    throw new Error("[ashlar-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", i = new TextEncoder();
  if (n === "sha256") {
    const s = await crypto.subtle.digest("SHA-256", i.encode(t));
    return crypto.subtle.importKey(
      "raw",
      s,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const c = e.salt || Ma, o = typeof c == "string" ? i.encode(c) : c, a = e.iterations || 1e5, d = await crypto.subtle.importKey(
    "raw",
    i.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: o,
      iterations: a,
      hash: "SHA-256"
    },
    d,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function Pn(t, e = {}) {
  if (!t) {
    re = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    re = await Na(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), re = null, n;
  }
}
function fe() {
  return re;
}
async function Fa(t, e, n) {
  const { key: i } = Fr(e);
  if (t == null)
    return t;
  if (!i)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const c = new TextEncoder(), o = crypto.getRandomValues(new Uint8Array(12)), a = typeof t == "string" ? t : JSON.stringify(t), d = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: o },
      i,
      c.encode(a)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Nn(o),
      data: Nn(new Uint8Array(d))
    };
  } catch (c) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", c), new Error("[ashlar-crypto] Encryption failed: " + (c && c.message ? c.message : String(c)));
  }
}
async function Pa(t, e, n) {
  const { key: i, options: c } = Fr(e), o = c.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!i) {
    if (o)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (o)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const a = new TextDecoder(), d = Fn(t.iv), s = Fn(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: d },
      i,
      s
    ), p = a.decode(r);
    try {
      return JSON.parse(p);
    } catch {
      return p;
    }
  } catch (a) {
    if (o)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", a), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (a && a.message ? a.message : String(a)));
  }
}
function _t() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = _t);
function Pr(t, e = 100, n = 0) {
  const i = parseFloat(String(t)) || 0, c = parseFloat(String(e)) || 100, o = parseFloat(String(n)) || 0, a = Math.max(o, Math.min(i, c)), d = c - o;
  let s = 0;
  return d > 0 && (s = (a - o) / d * 100), s = Math.max(0, Math.min(100, s)), {
    value: i,
    min: o,
    max: c,
    clampedValue: a,
    percentage: s
  };
}
function se() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function it(t) {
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
      const o = +i[1], a = +i[2], d = +i[3], s = new Date(o, a - 1, d);
      return s.getFullYear() !== o || s.getMonth() !== a - 1 || s.getDate() !== d ? null : s;
    }
    const c = new Date(n);
    return isNaN(c.getTime()) ? null : c;
  }
  return null;
}
function Ut(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), i = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + i;
}
const Et = {};
function oe(t) {
  const e = t || "default";
  if (!Et[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), i = n.formatToParts(1234.5);
    let c = "", o = ".";
    for (let a = 0; a < i.length; a++)
      i[a].type === "group" && (c = i[a].value), i[a].type === "decimal" && (o = i[a].value);
    Et[e] = { groupSep: c, decimalSep: o, fmt: n };
  }
  return Et[e];
}
function An(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let i = t.trim();
  return i === "" ? "" : (i = i.replace(/[$€£¥]/g, ""), e && (i = i.split(e).join("")), i = i.replace(/\s/g, ""), n && n !== "." && (i = i.replace(n, ".")), i = i.replace(/[^\d.-]/g, ""), i);
}
function Ba(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const i = oe(e), c = An(n, i.groupSep, i.decimalSep);
  if (c === "" || c === "-") return NaN;
  const o = parseFloat(c);
  return isNaN(o) ? NaN : o;
}
function rt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const i = e || "default", c = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, o = n.userDecimals != null ? n.userDecimals : null;
  if (c !== null) {
    const a = i + "|max:" + c;
    return Et[a] || (Et[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: c
    })), Et[a].format(t);
  }
  if (o !== null && o > 0) {
    const a = i + "|exact:" + o;
    return Et[a] || (Et[a] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: o,
      maximumFractionDigits: o
    })), Et[a].format(t);
  }
  return oe(e).fmt.format(t);
}
function te(t) {
  return String(t || "").trim().toLowerCase();
}
function tn(t) {
  const e = te(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Ua(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function Br(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let i = 0; i < e.length; i++)
    if (n.indexOf(e[i]) === -1) return !1;
  return !0;
}
function Ha(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function En(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let i = 0; i < e.length; i++)
    if (String(e[i]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Ka(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function za(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Wa(t, e) {
  return (e || "GET") + " " + (t || "");
}
function ja(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function i(a, d) {
    d = d || {};
    const s = Ka(a), r = za(a, d), p = Wa(s, r);
    ja(r) && e.has(p) && (e.get(p).abort(), e.delete(p));
    const g = new AbortController(), m = d.signal;
    let f = null;
    m && (m.aborted ? g.abort(m.reason) : (f = function() {
      g.abort(m.reason);
    }, m.addEventListener("abort", f, { once: !0 })));
    const l = Object.assign({}, d, { signal: g.signal });
    return e.set(p, g), t(a, l).finally(function() {
      m && f && m.removeEventListener("abort", f), e.get(p) === g && e.delete(p);
    });
  }
  i.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = i;
  function c(a) {
    if (!a.detail || !a.detail.url) return;
    const d = a.target, s = (a.detail.method || (a.detail.body ? "POST" : "GET")).toUpperCase(), r = a.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const p = new AbortController(), g = a.detail.signal;
    let m = null;
    g && (g.aborted ? p.abort(g.reason) : (m = function() {
      p.abort(g.reason);
    }, g.addEventListener("abort", m, { once: !0 }))), r && n.set(r, p);
    const f = { method: s, signal: p.signal };
    a.detail.body !== void 0 && (f.body = a.detail.body), window.fetch(a.detail.url, f).then(function(l) {
      g && m && g.removeEventListener("abort", m), r && n.get(r) === p && n.delete(r), I(d, "ashlar-http:response", {
        ok: l.ok,
        status: l.status,
        response: l
      });
    }).catch(function(l) {
      g && m && g.removeEventListener("abort", m), r && n.get(r) === p && n.delete(r), !(l && l.name === "AbortError") && I(d, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: l
      });
    });
  }
  function o(a) {
    const d = a.detail || {};
    d.all ? window.Ashlar.http.cancelAll() : d.key ? window.Ashlar.http.cancelByKey(d.key) : d.url && window.Ashlar.http.cancel(d.url);
  }
  document.addEventListener("ashlar-http:request", c), document.addEventListener("ashlar-http:cancel", o), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(a) {
      let d = !1;
      return e.forEach(function(s, r) {
        r.endsWith(" " + a) && (s.abort(), e.delete(r), d = !0);
      }), d;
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
      return e.forEach(function(d, s) {
        const r = s.indexOf(" ");
        a.push({ method: s.slice(0, r), url: s.slice(r + 1) });
      }), n.forEach(function(d, s) {
        a.push({ key: s });
      }), a;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", c), document.removeEventListener("ashlar-http:cancel", o), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: G, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, i = Q(n), c = /* @__PURE__ */ new Map();
  function o(a) {
    if (this.dom = a, $(this, a, i), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Ra(), this._held = !0;
    const d = this, s = this.url;
    let r = c.get(s);
    return r || (r = fetch(s).then(function(p) {
      if (!p.ok)
        throw new Error("HTTP error! status: " + p.status);
      return p.text();
    }).catch(function(p) {
      throw c.delete(s), p;
    }), c.set(s, r)), r.then(function(p) {
      if (d._destroyed) return;
      const g = document.createElement("template");
      g.innerHTML = p, d.dom.content.appendChild(g.content), I(d.dom, "ashlar-include:loaded", { target: d.dom, url: d.url }), d._held && (d._held = !1, Me());
    }).catch(function(p) {
      d._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + d.url + ":", p), I(d.dom, "ashlar-include:error", { target: d.dom, url: d.url, error: p }), d._held && (d._held = !1, Me()));
    }), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Me()), delete this.dom[e]);
  }, K(t, e, o, "ashlar-include", {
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
  }, i = Q(n);
  function c(o) {
    this.dom = o, $(this, o, i), this._baseAction = o.getAttribute("action") || "";
    const a = this;
    function d() {
      const r = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let p = 0; p < r.length; p++)
        r[p].hasAttribute("data-ashlar-initial-value") || r[p].setAttribute("data-ashlar-initial-value", r[p].getAttribute("value") || "");
    }
    function s() {
      const r = a.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let p = 0; p < r.length; p++)
        r[p].value = r[p].getAttribute("data-ashlar-initial-value") || "";
    }
    return d(), this._onLnFill = function(r) {
      r.target === a.dom && (r.detail ? (d(), a.fill(r.detail), a._applyActionMode(r.detail)) : (a.dom.reset(), s()));
    }, this._onReset = function() {
      a._applyActionMode(null), s();
    }, o.addEventListener("ashlar-fill", this._onLnFill), o.addEventListener("reset", this._onReset), this;
  }
  c.prototype.fill = function(o) {
    const a = un(this.dom, o);
    for (let d = 0; d < a.length; d++) {
      const s = a[d], r = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, c.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const o = this.dom.elements;
    for (let a = 0; a < o.length; a++) {
      const d = o[a], s = d.tagName === "SELECT" || d.type === "checkbox" || d.type === "radio";
      d.dispatchEvent(new Event(s ? "change" : "input", { bubbles: !0 }));
    }
  }, c.prototype._ensureMethodInput = function() {
    let o = this.dom.querySelector('input[name="_method"]');
    return o || (o = document.createElement("input"), o.type = "hidden", o.name = "_method", o.value = "", this.dom.appendChild(o)), o;
  }, c.prototype._applyActionMode = function(o) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const a = o && o.id != null && o.id !== "" ? o.id : null, d = this._ensureMethodInput();
    if (a !== null) {
      const s = this._actionEdit;
      s ? this.dom.setAttribute("action", s.replace(":id", encodeURIComponent(a))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(a)), d.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), d.value = "";
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, K(t, e, c, "ashlar-form", {
    attributes: n
  });
})();
const Bn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function Un(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Va(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Ga(t, e) {
  const n = [];
  if (t) {
    const i = Object.keys(Bn);
    for (let c = 0; c < i.length; c++) {
      const o = i[c], a = Bn[o];
      t[a] && n.push(o);
    }
  }
  if (e) {
    const i = Array.from(e);
    for (let c = 0; c < i.length; c++)
      i[c] && n.indexOf(i[c]) === -1 && n.push(i[c]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", i = "data-ashlar-validate-error", c = "ashlar-validate-valid", o = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function d(s) {
    this.dom = s, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, p = s.tagName, g = s.type, m = p === "SELECT" || g === "checkbox" || g === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(l) {
      const b = l.detail && l.detail.error;
      if (!b) return;
      r._customErrors.add(b), r._touched = !0;
      const h = r._getErrorItems();
      if (h)
        for (let u = 0; u < h.length; u++)
          h[u].key === b && h[u].el.classList.remove("hidden");
      s.classList.remove(c), s.classList.add(o), s.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(l) {
      const b = l.detail && l.detail.error, h = r._getErrorItems();
      if (b) {
        if (r._customErrors.delete(b), h)
          for (let u = 0; u < h.length; u++)
            h[u].key === b && h[u].el.classList.add("hidden");
      } else {
        if (h)
          for (let u = 0; u < h.length; u++)
            r._customErrors.has(h[u].key) && h[u].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, m || s.addEventListener("input", this._onInput), s.addEventListener("change", this._onChange), s.addEventListener("ashlar-validate:set-custom", this._onSetCustom), s.addEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const f = s.form;
    return f && (f.hasAttribute("novalidate") || f.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(l) {
      r._touched = !0, !r.validate() && l.detail && l.detail.invalidFields && l.detail.invalidFields.push(r.dom);
    }, f.addEventListener("reset", this._onFormReset), f.addEventListener("ashlar-validate:request-validate", this._onValidateRequest), f._ashlarValidateGateBound || (f._ashlarValidateGateBound = !0, f.addEventListener("submit", function(l) {
      const b = { invalidFields: [] };
      I(f, "ashlar-validate:request-validate", b), b.invalidFields.length > 0 && (l.preventDefault(), b.invalidFields.sort((h, u) => h.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), b.invalidFields[0].focus());
    }))), Va(s) && (this._touched = !0, this.validate()), this;
  }
  d.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const s = this.dom.closest(":has(> [" + n + "])");
    if (s) {
      const r = s.querySelector("[" + n + "]");
      if (r) {
        const p = r.querySelectorAll("[" + i + "]");
        this._errorItems = [];
        for (let g = 0; g < p.length; g++)
          this._errorItems.push({
            el: p[g],
            key: p[g].getAttribute(i)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, d.prototype.validate = function() {
    const s = this.dom, r = s.validity, p = Un(r, this._customErrors.size), g = Ga(r, this._customErrors), m = this._getErrorItems();
    if (m)
      for (let b = 0; b < m.length; b++) {
        const h = !g.includes(m[b].key);
        m[b].el.classList.contains("hidden") !== h && m[b].el.classList.toggle("hidden", h);
      }
    s.classList.contains(c) !== p && s.classList.toggle(c, p), s.classList.contains(o) === p && s.classList.toggle(o, !p);
    const f = p ? "false" : "true";
    return s.getAttribute("aria-invalid") !== f && s.setAttribute("aria-invalid", f), I(s, p ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: s, field: s.name, errors: g }), p;
  }, d.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(c) && this.dom.classList.remove(c), this.dom.classList.contains(o) && this.dom.classList.remove(o), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const s = this._getErrorItems();
    if (s)
      for (let r = 0; r < s.length; r++)
        s[r].el.classList.contains("hidden") || s[r].el.classList.add("hidden");
  }, Object.defineProperty(d.prototype, "isValid", {
    get: function() {
      return Un(this.dom.validity, this._customErrors.size);
    }
  }), d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const s = this.dom.form;
    s && (this._onFormReset && s.removeEventListener("reset", this._onFormReset), this._onValidateRequest && s.removeEventListener("ashlar-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(c, o), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, K(t, e, d, "ashlar-validate", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", i = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let c = null;
  const o = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function a(l) {
    return this.dom = l, d(l), this;
  }
  a.prototype.destroy = function() {
    p(this.dom);
  };
  function d(l) {
    const b = m(l);
    s(b.links), r(b.forms);
  }
  function s(l) {
    for (const b of l) {
      if (b[e + "Trigger"] || b.hostname && b.hostname !== window.location.hostname) continue;
      const h = b.getAttribute("href");
      if (h && h.includes("#")) continue;
      const u = function(_) {
        if (!or(_, b)) return;
        const S = _.target.closest(i);
        if (S && S !== b && b.contains(S)) return;
        _.preventDefault();
        const k = b.getAttribute("href");
        k && g("GET", k, null, b);
      };
      b.addEventListener("click", u), b[e + "Trigger"] = u;
    }
  }
  function r(l) {
    for (const b of l) {
      if (b[e + "Trigger"]) continue;
      if (b.hasAttribute(n)) {
        b[e + "ScopeWarned"] || (b[e + "ScopeWarned"] = !0, console.warn("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const h = function(u) {
        if (u.defaultPrevented) return;
        u.preventDefault();
        const _ = b.method.toUpperCase(), S = b.action, k = new FormData(b);
        for (const x of b.querySelectorAll('button, input[type="submit"]'))
          x.disabled = !0;
        g(_, S, k, b, function() {
          for (const x of b.querySelectorAll('button, input[type="submit"]'))
            x.disabled = !1;
        });
      };
      b.addEventListener("submit", h), b[e + "Trigger"] = h;
    }
  }
  function p(l) {
    if (!l[e]) return;
    const b = m(l);
    for (const h of b.links)
      h[e + "Trigger"] && (h.removeEventListener("click", h[e + "Trigger"]), delete h[e + "Trigger"]);
    for (const h of b.forms)
      h[e + "Trigger"] && (h.removeEventListener("submit", h[e + "Trigger"]), delete h[e + "Trigger"]);
    delete l[e];
  }
  function g(l, b, h, u, _) {
    if (V(u, "ashlar-ajax:before-start", { method: l, url: b }).defaultPrevented) return;
    l === "GET" && c && c(), I(u, "ashlar-ajax:start", { method: l, url: b }), u.classList.add("ashlar-ajax--loading");
    const k = document.createElement("span");
    k.className = "ashlar-ajax-spinner", u.appendChild(k);
    function x() {
      u.classList.remove("ashlar-ajax--loading");
      const T = u.querySelector(".ashlar-ajax-spinner");
      T && T.remove(), _ && _();
    }
    let v = b;
    const A = document.querySelector('meta[name="csrf-token"]'), E = A ? A.getAttribute("content") : null;
    h instanceof FormData && E && h.append("_token", E);
    const w = {
      method: l,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (w.headers["X-CSRF-TOKEN"] = E), l === "GET" && h) {
      const T = new URLSearchParams(h);
      v = b + (b.includes("?") ? "&" : "?") + T.toString();
    } else l !== "GET" && h && (w.body = h);
    let y = null;
    if (l === "GET") {
      const T = new AbortController();
      w.signal = T.signal, y = function() {
        c = null, T.abort(), x(), I(u, "ashlar-ajax:aborted", { method: l, url: v });
      }, c = y;
    }
    fetch(v, w).then(function(T) {
      const L = T.ok, C = T.status;
      return T.text().then(function(q) {
        let D = null, O = null;
        if (q && q.trim())
          try {
            D = JSON.parse(q);
          } catch (F) {
            O = F;
          }
        return { ok: L, status: C, data: D, parseError: O };
      });
    }).then(function(T) {
      y && c === y && (c = null);
      const L = T.status, C = T.data, q = T.parseError;
      if (T.ok && !q) {
        if (C && C.title && (document.title = C.title), C && C.content)
          for (const D in C.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = C.content[D]);
          }
        if (u.tagName === "A") {
          const D = u.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else u.tagName === "FORM" && u.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", v);
        I(u, "ashlar-ajax:success", { method: l, url: v, data: C });
      } else
        I(u, "ashlar-ajax:error", {
          method: l,
          url: v,
          status: L,
          data: C,
          error: q || null
        });
      x(), I(u, "ashlar-ajax:complete", { method: l, url: v });
    }).catch(function(T) {
      T && T.name === "AbortError" || (y && c === y && (c = null), I(u, "ashlar-ajax:error", { method: l, url: v, status: 0, data: null, error: T }), x(), I(u, "ashlar-ajax:complete", { method: l, url: v }));
    });
  }
  function m(l) {
    const b = { links: [], forms: [] };
    return l.tagName === "A" && l.getAttribute(t) !== "false" ? b.links.push(l) : l.tagName === "FORM" && l.getAttribute(t) !== "false" ? b.forms.push(l) : (b.links = Array.from(l.querySelectorAll('a:not([data-ashlar-ajax="false"])')), b.forms = Array.from(l.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), b;
  }
  const f = K(t, e, a, "ashlar-ajax", {
    attributes: o,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(l, b) {
      if (l.getAttribute(t) !== "false")
        for (const h of b.addedNodes)
          h.nodeType === 1 && d(h);
    }
  });
  f.destroy = p;
})();
function $a(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: i = null } = {}) {
  const c = n ? !i : !t.some((r) => r.match), o = [], a = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const p = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !p && r.targetEl && o.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || a.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  a.sort((r, p) => r.regionKey === "__primary__" ? -1 : p.regionKey === "__primary__" ? 1 : 0);
  const s = a.find((r) => r.regionKey === "__primary__") || a[0] || null;
  return { notFound: c, clears: o, swaps: a, owner: s };
}
function ae(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Qa(t, e) {
  const n = ae(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const i = (t || "/").replace(/\/+$/, "") || "/";
  return i === n ? "/" : i.startsWith(n + "/") ? i.slice(n.length).replace(/\/+$/, "") || "/" : i;
}
function Ur(t, e) {
  const n = ae(e);
  if (!n) return t || "/";
  const i = t || "/", c = i.indexOf("#"), o = c !== -1 ? i.slice(0, c) : i, a = c !== -1 ? i.slice(c) : "", d = o.indexOf("?"), s = d !== -1 ? o.slice(0, d) : o, r = d !== -1 ? o.slice(d) : "";
  let p;
  if (s === n)
    p = n + "/";
  else if (s.startsWith(n + "/"))
    p = s;
  else {
    const g = s.startsWith("/") ? s : "/" + s;
    p = g === "/" ? n + "/" : n + g;
  }
  return p + r + a;
}
function en() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return ae(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return ae(n.pathname);
    } catch {
      return ae(e.getAttribute("href"));
    }
  return "";
}
const Hr = {
  navigate: function(t) {
    le(t, { historyAction: "push" });
  },
  replace: function(t) {
    le(t, { historyAction: "replace" });
  },
  base: function() {
    return en();
  },
  toUrl: function(t) {
    return Ur(t, en());
  },
  current: function() {
    return Ce === null ? null : {
      path: Ce,
      fullPath: Wr,
      base: jr,
      params: Vr,
      query: Gr,
      route: $r,
      regions: zr
    };
  }
}, Sn = "data-ashlar-route", Kr = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = Hr);
function Ne(t) {
  Zr(t), Yr(t), yt.size > 0 && Jr();
}
const Xa = {
  "data-ashlar-route": { effect: Ne, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: Ne, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: Ne, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, yt = /* @__PURE__ */ new Map(), Fe = /* @__PURE__ */ new WeakMap();
let zr = /* @__PURE__ */ new Map(), Hn = !1, Ce = null, Wr = null, jr = "", Vr = {}, Gr = {}, $r = null, nn = !1;
function Kn(t, e, n) {
  nn ? queueMicrotask(function() {
    I(t, e, n);
  }) : I(t, e, n);
}
function Tn(t) {
  try {
    const d = new URL(t, window.location.origin);
    t = d.pathname + d.search + d.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, i] = e.split("?");
  const c = {};
  if (i) {
    const d = new URLSearchParams(i);
    for (const [s, r] of d.entries())
      c[s] = r;
  }
  const o = en();
  return { path: Qa(n, o), query: c, base: o };
}
function Qr(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, i = e.segments, c = Math.max(n.length, i.length);
  for (let o = 0; o < c; o++) {
    const a = n[o], d = i[o];
    if (a === void 0) return 1;
    if (d === void 0) return -1;
    if (a === "*") return 1;
    if (d === "*") return -1;
    const s = a.startsWith(":"), r = d.startsWith(":");
    if (s && !r) return 1;
    if (!s && r) return -1;
  }
  return 0;
}
function Xr(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const i of e) {
    if (i.pattern === "*")
      return {
        route: i,
        params: { wildcard: t }
      };
    const c = i.segments, o = {};
    let a = !0;
    if (!(n.length > c.length && c[c.length - 1] !== "*")) {
      for (let d = 0; d < c.length; d++) {
        const s = c[d], r = n[d];
        if (s === "*") {
          o.wildcard = n.slice(d).join("/");
          break;
        }
        if (r === void 0) {
          a = !1;
          break;
        }
        if (s.startsWith(":"))
          o[s.slice(1)] = decodeURIComponent(r);
        else if (s !== r) {
          a = !1;
          break;
        }
      }
      if (a && (c.indexOf("*") !== -1 || n.length <= c.length))
        return { route: i, params: o };
    }
  }
  return null;
}
function rn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const c = document.getElementById(t);
    return !c && n && console.warn(`[ashlar-router] Explicit target element #${t} not found in DOM`), c;
  }
  const i = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !i && n && console.warn("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), i;
}
function zn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const c of n)
    for (const o of Object.keys(c))
      if (o.startsWith("ashlar") && c[o] && typeof c[o].destroy == "function")
        try {
          c[o].destroy();
        } catch (a) {
          console.error(`[ashlar-router] Error destroying component ${o} on element:`, c, a);
        }
  const i = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const c of i) {
    const o = c.ashlarPopover;
    if (o && o.trigger && t.contains(o.trigger))
      try {
        o.destroy();
      } catch (a) {
        console.error("[ashlar-router] Error destroying open popover:", a);
      }
  }
}
function le(t, e = {}) {
  const { path: n, query: i, base: c } = Tn(t), o = Ur(t, c), a = /* @__PURE__ */ new Map();
  for (const [l, b] of yt)
    a.set(l, Xr(n, b.sorted));
  const d = a.get("__primary__") || null, s = rn("__primary__", { warn: !!d }), r = yt.has("__primary__"), p = [];
  for (const [l, b] of a) {
    const h = l === "__primary__" ? s : rn(l, { warn: !1 }), u = !h && !!(d && d.route && d.route.templateNode && d.route.templateNode.content && d.route.templateNode.content.querySelector("#" + CSS.escape(l)));
    !h && !u && b && console.warn(`[ashlar-router] Explicit target element #${l} not found in DOM`), p.push({
      regionKey: l,
      match: b,
      targetEl: h,
      isPending: u,
      hasKeep: !!h && h.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!h && h.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!h && h.children.length > 0,
      mountedTemplate: h && Fe.get(h) || null
    });
  }
  const g = $a(p, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: r,
    primaryMatch: d
  });
  if (g.notFound) {
    Kn(document.body, "ashlar-router:not-found", { path: n });
    return;
  }
  if (V(s || document.body, "ashlar-router:before-navigate", {
    from: Ce,
    to: o,
    path: n,
    params: d ? d.params : {},
    query: i
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", o) : e.historyAction === "replace" && window.history.replaceState(null, "", o);
  const f = function() {
    for (const l of g.clears)
      zn(l.targetEl), l.targetEl.replaceChildren(), Fe.delete(l.targetEl);
    for (const l of g.swaps) {
      if ((l.isPending || !l.targetEl || !document.contains(l.targetEl)) && (l.targetEl = l.regionKey === "__primary__" ? s : document.getElementById(l.regionKey)), !l.targetEl) {
        console.warn(`[ashlar-router] Target element #${l.regionKey} could not be resolved`);
        continue;
      }
      if (l.skipMount || (zn(l.targetEl), l.targetEl.replaceChildren(l.match.route.templateNode.content.cloneNode(!0))), Fe.set(l.targetEl, l.match.route.templateNode), g.owner && l.regionKey === g.owner.regionKey) {
        if (l.match.route.title) {
          let b = l.match.route.title;
          if (l.match.params)
            for (const [h, u] of Object.entries(l.match.params))
              b = b.replace(new RegExp("\\{\\{\\s*" + h + "\\s*\\}\\}", "g"), u);
          document.title = b;
        }
        if (!e.isHydration) {
          l.targetEl.hasAttribute("tabindex") || l.targetEl.setAttribute("tabindex", "-1");
          const b = l.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          b ? (b.setAttribute("tabindex", "-1"), b.focus()) : l.targetEl.focus(), l.regionKey === "__primary__" && l.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Kn(l.targetEl, "ashlar-router:navigated", {
        path: n,
        fullPath: o,
        base: c,
        params: l.match.params,
        query: i,
        route: l.match.route,
        target: l.targetEl,
        region: l.regionKey
      });
    }
    Ce = n, Wr = o, jr = c, Gr = i, $r = d ? d.route : null, Vr = d ? d.params : {}, zr = new Map(
      Array.from(a.entries()).map(([l, b]) => [l, b ? { route: b.route, params: b.params } : null])
    );
  };
  document.startViewTransition && !e.isHydration ? document.startViewTransition(f) : f();
}
function Ja(t) {
  const e = t.target.closest("a");
  if (!e || !or(t, e)) return;
  const n = e.getAttribute("href"), { path: i } = Tn(n);
  for (const c of yt.values())
    if (Xr(i, c.sorted)) {
      t.preventDefault(), le(n, { historyAction: "push" });
      return;
    }
}
function Ya(t, e) {
  const n = Object.keys(t), i = Object.keys(e);
  if (n.length !== i.length) return !1;
  for (let c = 0; c < n.length; c++) {
    const o = n[c];
    if (t[o] !== e[o]) return !1;
  }
  return !0;
}
function Za() {
  const t = window.location.pathname + window.location.search, e = Hr.current();
  if (e && e.path != null) {
    const n = Tn(t);
    if (e.path === n.path && Ya(e.query, n.query))
      return;
  }
  le(t, { historyAction: "skip" });
}
function Jr() {
  Hn || (Hn = !0, wt(function() {
    document.addEventListener("click", Ja), window.addEventListener("popstate", Za), nn = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    le(t, { historyAction: "replace", isHydration: !0 }), nn = !1;
  }, "ashlar-router"));
}
function Yr(t) {
  const e = t.getAttribute(Sn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    console.warn(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const i = n || "__primary__";
  yt.has(i) || yt.set(i, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const c = yt.get(i);
  if (c.routes.has(e)) {
    console.warn(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${i}"`);
    return;
  }
  const o = t.getAttribute("data-ashlar-route-title"), a = e.split("/").filter(Boolean), d = {
    pattern: e,
    segments: a,
    target: n,
    title: o,
    templateNode: t
  }, s = rn(i);
  s && s.contains(t) && console.warn(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), c.routes.set(e, d), c.sorted = Array.from(c.routes.values()).sort(Qr);
}
function Zr(t) {
  const e = t.getAttribute(Sn);
  if (!e) return;
  const i = t.getAttribute("data-ashlar-route-target") || null || "__primary__", c = yt.get(i);
  c && (c.routes.delete(e), c.sorted = Array.from(c.routes.values()).sort(Qr), c.routes.size === 0 && yt.delete(i));
}
function ta(t) {
  return this.dom = t, Yr(t), this;
}
ta.prototype.destroy = function() {
  Zr(this.dom), delete this.dom[Kr];
};
K(Sn, Kr, ta, "ashlar-router", {
  attributes: Xa,
  onInit: function() {
    yt.size > 0 && Jr();
  }
});
(function() {
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", i = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: p,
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
  }, o = /* @__PURE__ */ new Set();
  let a = null;
  function d() {
    a || (a = function(g) {
      if (Nt(g)) return;
      const m = g.target.closest("[" + n + "]");
      if (!m || cn(m)) return;
      const f = m.getAttribute(n);
      if (!f) return;
      const l = document.getElementById(f);
      !l || !l[e] || (g.preventDefault(), m.hasAttribute("data-ashlar-modal-mode") ? l.setAttribute("data-ashlar-modal-mode", m.getAttribute("data-ashlar-modal-mode")) : l.hasAttribute("data-ashlar-modal-mode") && l.setAttribute("data-ashlar-modal-mode", "new"), l.setAttribute(t, "open"));
    }, document.addEventListener("click", a));
  }
  function s() {
    o.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function r(g) {
    this.dom = g, this.isOpen = g.getAttribute(t) === "open";
    const m = this;
    return this._onRequestOpen = function() {
      m.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      m.dom.setAttribute(t, "close");
    }, this._onCancel = function(f) {
      f.preventDefault(), m.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !m.isOpen || m.dom.getAttribute(t) !== "open" || m.dom.open || (m._isNativeClosing = !0, m.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(f) {
      const l = f.target.closest("[" + i + "]");
      l && m.dom.contains(l) && (f.preventDefault(), m.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), o.add(this), d(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), I(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  r.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, r.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, r.prototype.toggle = function() {
    const g = this.dom.getAttribute(t);
    this.dom.setAttribute(t, g === "open" ? "close" : "open");
  }, r.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), o.delete(this), s(), this.isOpen) {
        const g = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(f) {
            return f !== g;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function p(g) {
    const m = g[e];
    if (!m) return;
    const f = !!m._isNativeClosing;
    m._isNativeClosing = !1;
    const b = g.getAttribute(t) === "open";
    if (b === m.isOpen) {
      b && g.isConnected && !g.open && typeof g.showModal == "function" && g.showModal();
      return;
    }
    if (b) {
      if (V(g, "ashlar-modal:before-open", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "close");
        return;
      }
      m.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof g.showModal == "function" && g.showModal();
      const u = g.querySelector("[autofocus]");
      if (u && ne(u))
        u.focus();
      else {
        const _ = g.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(_, ne);
        if (S) S.focus();
        else {
          const k = g.querySelectorAll("a[href], button:not([disabled])"), x = Array.prototype.find.call(k, ne);
          x && x.focus();
        }
      }
      I(g, "ashlar-modal:open", { modalId: g.id, target: g });
    } else {
      if (!f && V(g, "ashlar-modal:before-close", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "open");
        return;
      }
      m.isOpen = !1, g.hasAttribute("data-ashlar-modal-mode") && g.setAttribute("data-ashlar-modal-mode", "new"), typeof g.close == "function" && g.open && g.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), I(g, "ashlar-modal:close", { modalId: g.id, target: g });
    }
  }
  K(t, e, r, "ashlar-modal", {
    attributes: c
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
  document.addEventListener("click", function(o) {
    if (o.ctrlKey || o.metaKey || o.button === 1) return;
    const a = o.target.closest('a[href^="#"]');
    if (!a) return;
    const d = a.getAttribute("href"), s = ie(d);
    for (const r in s) {
      const p = document.getElementById(r);
      if (p && p.ashlarModal) {
        if (!vn(o)) return;
        bt(r, s[r]), p.ashlarModal.isOpen || I(p, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function i() {
    const o = location.hash;
    if (!o) return;
    const a = ie(o);
    for (const d in a) {
      const s = document.getElementById(d);
      s && s.ashlarModal && !s.ashlarModal.isOpen && I(s, "ashlar-modal:request-open", {});
    }
  }
  window.addEventListener("hashchange", i), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", i) : i(), document.addEventListener("ashlar-modal:close", function(o) {
    const a = o.target;
    a && a.id && dt(a.id) !== null && bt(a.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(o) {
    const d = (o.detail || {}).data;
    if (d && d.message) {
      const r = d.message;
      I(window, "ashlar-toast:enqueue", {
        type: r.type || "success",
        title: r.title || "",
        message: typeof r == "string" ? r : r.body || ""
      });
    }
    const s = o.target.closest("[data-ashlar-modal]");
    s && s.ashlarModal && (s.id && dt(s.id) !== null && bt(s.id, null), I(s, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(o) {
    const d = (o.detail || {}).data;
    if (d && d.message) {
      const s = d.message;
      I(window, "ashlar-toast:enqueue", {
        type: s.type || "error",
        title: s.title || "",
        message: typeof s == "string" ? s : s.body || ""
      });
    }
  }), document.addEventListener("ashlar-upload:error", function(o) {
    const a = o.detail || {};
    a.message && I(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: a.message
    });
  });
  function c(o) {
    return this.dom = o, this;
  }
  c.prototype.destroy = function() {
    delete this.dom[e];
  }, K(t, e, c, "ashlar-ui-coordinator", {
    attributes: n
  });
})();
function ti(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, i = 0;
  for (let c = 0; c < t.length && n > 0; c++)
    i = c + 1, /[0-9]/.test(t[c]) && n--;
  return n > 0 && (i = t.length), i;
}
(function() {
  const t = "data-ashlar-number", e = "ashlarNumber";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(p) {
    const g = p[e];
    g && (g.isTextElement ? g._initTextElement() : isNaN(g.value) || g._displayFormatted(g.value));
  }
  const i = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, c = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), o = /* @__PURE__ */ new Set();
  let a = !1;
  function d() {
    Gt(), !a && (a = !0, document.addEventListener("ashlar-core:locale-change", function() {
      o.forEach(function(p) {
        p.isTextElement ? p._formatTextContent() : isNaN(p.value) || p._displayFormatted(p.value);
      });
    }));
  }
  function s(p) {
    if (p[e]) return p[e];
    p[e] = this, this.dom = p;
    const g = this;
    if (o.add(this), d(), p.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(l) {
        l.target === p && (g._animating = !0);
      }, this._onCountDone = function(l) {
        l.target === p && (g._animating = !1, g._formatTextContent());
      }, p.addEventListener("ashlar-count:start", this._onCountStart), p.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const m = document.createElement("input");
    m.type = "hidden", m.name = p.name, p.removeAttribute("name"), p.hasAttribute("data-ashlar-fill-as") && m.setAttribute("data-ashlar-fill-as", p.getAttribute("data-ashlar-fill-as")), p.type = "text", p.setAttribute("inputmode", "decimal"), p.insertAdjacentElement("afterend", m), this._hidden = m, Object.defineProperty(m, "value", {
      get: function() {
        return c.get.call(m);
      },
      set: function(l) {
        if (c.set.call(m, l), l !== "" && !isNaN(parseFloat(l))) {
          const b = g.dom.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(rt(parseFloat(l), X(g.dom), { maxDecimals: b }));
        } else
          g._setDisplayRaw("");
        g.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), hn(p, c, {
      get: function() {
        return c.get.call(p);
      },
      set: function(l) {
        if (l === "") {
          g._setDisplayRaw(""), g._setHiddenRaw(""), p.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const b = typeof l == "number" ? l : parseFloat(String(l));
        if (isNaN(b))
          g._setDisplayRaw(String(l)), g._setHiddenRaw("");
        else {
          g._setHiddenRaw(b);
          const h = p.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(rt(b, X(p), { maxDecimals: h }));
        }
        p.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      g._handleInput();
    }, p.addEventListener("input", this._onInput), this._onKeyDown = function(l) {
      if (l.key !== "Backspace") return;
      const b = p.selectionStart, h = p.selectionEnd;
      if (b !== h || b === 0) return;
      const u = oe(X(p)), _ = c.get.call(p), S = _[b - 1];
      if (S === u.groupSep || /\s/.test(S)) {
        l.preventDefault();
        const k = b - 2 >= 0 ? b - 2 : 0, x = _.slice(0, k) + _.slice(b);
        c.set.call(p, x), p.setSelectionRange(k, k), p.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, p.addEventListener("keydown", this._onKeyDown), this._onPaste = function(l) {
      l.preventDefault();
      const b = (l.clipboardData || window.clipboardData).getData("text"), h = Ba(b, X(p));
      g.value = isNaN(h) ? NaN : h;
    }, p.addEventListener("paste", this._onPaste);
    const f = p.value;
    if (f !== "") {
      const l = parseFloat(f);
      if (!isNaN(l)) {
        const b = p.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(l), this._setDisplayRaw(rt(l, X(p), { maxDecimals: b })), p.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return p.form && (this._onFormReset = function() {
      setTimeout(function() {
        const l = p.defaultValue;
        if (l !== "") {
          const b = parseFloat(l);
          if (!isNaN(b)) {
            const h = p.getAttribute("data-ashlar-number-decimals");
            g._setHiddenRaw(b), g._setDisplayRaw(rt(b, X(p), { maxDecimals: h })), p.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        g._setHiddenRaw(""), g._setDisplayRaw(""), p.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, p.form.addEventListener("reset", this._onFormReset)), this;
  }
  s.prototype._initTextElement = function() {
    const p = this.dom;
    let g = p.getAttribute("data-ashlar-value"), m = p.getAttribute("data-ashlar-number");
    const f = m !== null && m !== "" && m !== "true", l = this._autoValue && g !== null && g === this._mirrorValue;
    l && (f || p.textContent !== this._formattedText) && (g = null);
    let b = null;
    const h = p.tagName === "DATA" ? p.getAttribute("value") : null;
    g !== null && g !== "" ? b = g : h !== null && h !== "" ? b = h : f ? b = m : b = p.textContent.trim();
    const u = parseFloat(b);
    if (isNaN(u))
      this._rawValue = null;
    else {
      if (this._rawValue = u, !p.hasAttribute("data-ashlar-value") || l) {
        const _ = String(u);
        this._autoValue = !0, this._mirrorValue = _, p.getAttribute("data-ashlar-value") !== _ && p.setAttribute("data-ashlar-value", _);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const p = this.dom.getAttribute("data-ashlar-number-decimals"), g = rt(this._rawValue, X(this.dom), { maxDecimals: p });
      this._formattedText = g, this.dom.textContent !== g && (this.dom.textContent = g);
    }
  }, s.prototype._handleInput = function() {
    const p = this.dom, g = c.get.call(p);
    if (g === "") {
      this._setHiddenRaw(""), I(p, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (g === "-") {
      this._setHiddenRaw(""), I(p, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const m = p.selectionStart;
    let f = 0;
    for (let w = 0; w < m; w++)
      /[0-9]/.test(g[w]) && f++;
    const l = X(p), b = oe(l);
    let h = g, u = An(g, b.groupSep, b.decimalSep), _ = parseFloat(u);
    if (isNaN(_)) {
      this._setHiddenRaw(""), I(p, "ashlar-number:input", { value: NaN, formatted: g });
      return;
    }
    const S = p.getAttribute("data-ashlar-number-decimals"), k = u.indexOf(".");
    if (S !== null && k !== -1) {
      const w = parseInt(S, 10), y = u.slice(k + 1);
      if (w === 0)
        u = u.slice(0, k), h = h.split(b.decimalSep)[0], _ = parseFloat(u), this._setDisplayRaw(h);
      else if (y.length > w) {
        u = u.slice(0, k + 1 + w);
        const T = h.split(b.decimalSep);
        h = T[0] + b.decimalSep + T[1].slice(0, w), _ = parseFloat(u), this._setDisplayRaw(h);
      }
    }
    const x = p.getAttribute("data-ashlar-number-max");
    if (x !== null && _ > parseFloat(x)) {
      const w = parseFloat(x), y = rt(w, l, { maxDecimals: S });
      this._setDisplayRaw(y), this._setHiddenRaw(w), p.setSelectionRange(y.length, y.length), I(p, "ashlar-number:input", { value: w, formatted: y });
      return;
    }
    if (h.endsWith(b.decimalSep) || b.decimalSep !== "." && h.endsWith(".")) {
      this._setHiddenRaw(_), I(p, "ashlar-number:input", { value: _, formatted: h });
      return;
    }
    const v = u.indexOf(".");
    if (v !== -1 && u.slice(v + 1).endsWith("0")) {
      this._setHiddenRaw(_), I(p, "ashlar-number:input", { value: _, formatted: h });
      return;
    }
    let A;
    if (S !== null)
      A = rt(_, l, { maxDecimals: S });
    else {
      const w = v !== -1 ? u.slice(v + 1).length : 0;
      A = rt(_, l, { userDecimals: w });
    }
    this._setDisplayRaw(A);
    const E = ti(A, f);
    p.setSelectionRange(E, E), this._setHiddenRaw(_), I(p, "ashlar-number:input", { value: _, formatted: A });
  }, s.prototype._setHiddenRaw = function(p) {
    this._hidden && c.set.call(this._hidden, String(p));
  }, s.prototype._setDisplayRaw = function(p) {
    this.isTextElement ? this.dom.textContent = String(p) : c.set.call(this.dom, String(p));
  }, s.prototype._displayFormatted = function(p) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const g = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(rt(p, X(this.dom), { maxDecimals: g }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const p = c.get.call(this._hidden);
      return p === "" ? NaN : parseFloat(p);
    },
    set: function(p) {
      const g = typeof p == "number" ? p : parseFloat(p);
      if (this.isTextElement) {
        isNaN(g) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = g, this.dom.setAttribute("data-ashlar-value", String(g)), this._formatTextContent());
        return;
      }
      if (isNaN(g)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(g);
      const m = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(rt(g, X(this.dom), { maxDecimals: m })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(s.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : c.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    this.dom[e] && (o.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(p) {
    const g = p[e];
    !g || !g.isTextElement || g._animating || p.textContent !== g._formattedText && (g._autoValue && p.removeAttribute("data-ashlar-value"), g._initTextElement());
  }
  K(t, e, s, "ashlar-number", {
    attributes: i,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const an = /^(short|medium|long)(\s+datetime)?$/, ei = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function ni(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(an) ? ei[t.trim()] : null;
}
function Yt(t) {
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
  const c = [];
  for (let r = 0; r < 3; r++) {
    const p = parseInt(i[r], 10);
    if (isNaN(p)) return null;
    c.push(p);
  }
  let o, a, d;
  n === "." ? (o = c[0], a = c[1], d = c[2]) : n === "/" ? (a = c[0], o = c[1], d = c[2]) : i[0].length === 4 ? (d = c[0], a = c[1], o = c[2]) : (o = c[0], a = c[1], d = c[2]), d < 100 && (d += d < 50 ? 2e3 : 1900);
  const s = new Date(d, a - 1, o);
  return s.getFullYear() !== d || s.getMonth() !== a - 1 || s.getDate() !== o ? null : s;
}
function Pe(t, e, n, i) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const c = t.getDate(), o = t.getMonth(), a = t.getFullYear(), d = t.getHours(), s = t.getMinutes();
  let r, p;
  const g = (n || "").toLowerCase().split("-")[0];
  let m = !1;
  try {
    const b = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    m = !!(i && b !== g);
  } catch {
    m = !!i;
  }
  if (m && i && i.monthsLong)
    r = i.monthsLong[o];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(o + 1);
    }
  if (m && i && i.monthsShort)
    p = i.monthsShort[o];
  else
    try {
      p = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      p = String(o + 1);
    }
  const f = {
    yyyy: String(a),
    yy: String(a).slice(-2),
    MMMM: r,
    MMM: p,
    MM: String(o + 1).padStart(2, "0"),
    M: String(o + 1),
    dd: String(c).padStart(2, "0"),
    d: String(c),
    HH: String(d).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(l) {
    return f[l] !== void 0 ? f[l] : l;
  });
}
function pe(t, e, n, i) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const c = ni(e);
  if (c)
    try {
      const o = new Intl.DateTimeFormat(n, c), a = (n || "").toLowerCase().split("-")[0], d = o.resolvedOptions().locale.toLowerCase().split("-")[0];
      return i && d !== a ? Pe(t, "dd.MM.yyyy", n, i) : o.format(t);
    } catch {
      return Pe(t, "dd.MM.yyyy", n, i);
    }
  return Pe(t, e || "dd.MM.yyyy", n, i);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(f) {
    const l = f[e];
    if (l) {
      if (l.isTextElement)
        l._initTextElement();
      else if (l.value) {
        const b = it(l.value);
        b && l._displayFormatted(b);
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
  }, c = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function o(f, l, b) {
    I(f.dom, "ashlar-date:change", {
      value: l,
      formatted: f.dom.value,
      date: b
    }), f.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function a(f, l, b, h) {
    f._setHiddenRaw(l), c.set.call(f._picker, l), f._lastISO = l, h !== void 0 ? (f._isFormatting = !0, f.dom.value = h, f._isFormatting = !1) : b && f._displayFormatted(b), o(f, l, b);
  }
  function d(f) {
    f._setHiddenRaw(""), c.set.call(f._picker, ""), f._isFormatting = !0, f.dom.value = "", f._isFormatting = !1, f._lastISO = "", o(f, "", null);
  }
  const s = /* @__PURE__ */ new Set();
  let r = !1;
  function p() {
    Gt(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      s.forEach(function(f) {
        if (f.isTextElement)
          f._formatTextContent();
        else if (f.value) {
          const l = it(f.value);
          l && f._displayFormatted(l);
        }
      });
    }));
  }
  function g(f) {
    if (f[e]) return f[e];
    f[e] = this, this.dom = f;
    const l = this;
    if (s.add(this), p(), f.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const b = f.value, h = f.name, u = f.parentNode;
    if (u) {
      const A = u.querySelectorAll("[data-ashlar-date-dict]");
      for (let E = 0; E < A.length; E++) {
        const w = A[E].getAttribute("data-ashlar-date-dict");
        if (w) {
          const y = mn(A[E], "data-ashlar-date-dict-key");
          y["months-long"] && (y.monthsLong = y["months-long"].split(",").map((T) => T.trim())), y["months-short"] && (y.monthsShort = y["months-short"].split(",").map((T) => T.trim())), hr(w, y);
        }
      }
    }
    const _ = document.createElement("span");
    _.setAttribute("data-ashlar-date-field", ""), f.parentNode.insertBefore(_, f), _.appendChild(f), this._wrapper = _;
    const S = document.createElement("input");
    S.type = "hidden", S.name = h, f.removeAttribute("name"), f.hasAttribute("data-ashlar-fill-as") && S.setAttribute("data-ashlar-fill-as", f.getAttribute("data-ashlar-fill-as")), f.insertAdjacentElement("afterend", S), this._hidden = S;
    const k = document.createElement("input");
    k.type = "date", k.tabIndex = -1, k.setAttribute("tabindex", "-1"), k.setAttribute("aria-hidden", "true"), k.setAttribute("aria-label", f.getAttribute("data-ashlar-date-label") || "Date picker"), k.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", k), this._picker = k, f.type = "text";
    const x = document.createElement("button");
    x.type = "button", x.setAttribute("aria-label", f.getAttribute("data-ashlar-date-label") || "Open date picker"), x.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', k.insertAdjacentElement("afterend", x), this._btn = x, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return c.get.call(S);
      },
      set: function(A) {
        if (c.set.call(S, A), A && A !== "") {
          const E = it(A);
          E && a(l, A, E);
        } else A === "" && d(l);
      }
    }), hn(f, c, {
      get: function() {
        return c.get.call(f);
      },
      set: function(A, E) {
        if (l._isFormatting) {
          E(A);
          return;
        }
        if (!A || A === "") {
          E(""), d(l);
          return;
        }
        const w = it(A) || Yt(A);
        if (w) {
          const y = Ut(w), T = f.getAttribute(t) || "", L = X(f), C = Dt(L), q = pe(w, T, L, C);
          E(q), a(l, y, w, q);
        } else
          E(String(A)), d(l);
      }
    }), this._onPickerChange = function() {
      const A = k.value;
      if (A) {
        const E = it(A);
        E && a(l, A, E);
      } else
        d(l);
    }, k.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const A = l.dom.value.trim();
      if (A === "") {
        l._lastISO !== "" && d(l);
        return;
      }
      if (l._lastISO) {
        const w = it(l._lastISO);
        if (w) {
          const y = l.dom.getAttribute(t) || "", T = X(l.dom), L = Dt(T);
          if (A === pe(w, y, T, L)) return;
        }
      }
      const E = Yt(A);
      if (E) {
        const w = Ut(E);
        a(l, w, E);
      } else if (l._lastISO) {
        const w = it(l._lastISO);
        w && l._displayFormatted(w);
      } else
        l.dom.value = "";
    }, f.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      l._openPicker();
    }, x.addEventListener("click", this._onBtnClick);
    const v = f.form;
    if (v && (this._form = v, this._onFormReset = function() {
      setTimeout(function() {
        const A = l.dom.value;
        if (A) {
          const E = it(A) || Yt(A);
          if (E) {
            const w = Ut(E);
            a(l, w, E);
            return;
          }
        }
        d(l);
      }, 0);
    }, v.addEventListener("reset", this._onFormReset)), b && b !== "") {
      const A = it(b);
      A && a(l, b, A);
    }
    return this;
  }
  g.prototype._initTextElement = function() {
    const f = this.dom;
    let l = f.getAttribute("data-ashlar-value");
    const b = f.getAttribute("data-ashlar-date"), h = f.getAttribute("datetime");
    let u = null;
    h !== null && h !== "" ? u = h : b !== null && b !== "" && b !== "true" && !an.test(b) && (u = b);
    const _ = this._autoValue && l !== null && l === this._mirrorValue;
    _ && (u !== null || f.textContent !== this._formattedText) && (l = null);
    let S = null;
    f.tagName === "TIME" && h !== null && h !== "" ? S = h : l !== null && l !== "" ? S = l : u !== null ? S = u : S = f.textContent.trim();
    const k = it(S) || Yt(S);
    if (k && !isNaN(k.getTime())) {
      const x = Ut(k);
      this._rawValue = x, f.tagName !== "TIME" && (!f.hasAttribute("data-ashlar-value") || _) && (this._autoValue = !0, this._mirrorValue = x, f.getAttribute("data-ashlar-value") !== x && f.setAttribute("data-ashlar-value", x)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, g.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const f = it(this._rawValue);
      if (f) {
        let b = this.dom.getAttribute("data-ashlar-date-format");
        if (!b) {
          const S = this.dom.getAttribute("data-ashlar-date");
          S && an.test(S) && (b = S);
        }
        const h = X(this.dom), u = Dt(h), _ = pe(f, b || "medium", h, u);
        this._formattedText = _, this.dom.textContent !== _ && (this.dom.textContent = _);
      }
    }
  }, g.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, g.prototype._setHiddenRaw = function(f) {
    c.set.call(this._hidden, f);
  }, g.prototype._displayFormatted = function(f) {
    const l = this.dom.getAttribute(t) || "", b = X(this.dom), h = Dt(b);
    this._isFormatting = !0, this.dom.value = pe(f, l, b, h), this._isFormatting = !1;
  }, Object.defineProperty(g.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : c.get.call(this._hidden);
    },
    set: function(f) {
      if (this.isTextElement) {
        if (!f || f === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const b = it(f) || Yt(f);
        if (!b) return;
        const h = Ut(b);
        this._rawValue = h, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", h) : this.dom.setAttribute("data-ashlar-value", h), this._formatTextContent();
        return;
      }
      if (!f || f === "") {
        d(this);
        return;
      }
      const l = it(f);
      l && a(this, f, l);
    }
  }), Object.defineProperty(g.prototype, "date", {
    get: function() {
      const f = this.value;
      return f ? it(f) : null;
    },
    set: function(f) {
      if (!f || !(f instanceof Date) || isNaN(f.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ut(f);
    }
  }), Object.defineProperty(g.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (s.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const f = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", f && (this.dom.value = f), delete this.dom[e];
  };
  function m(f) {
    const l = f[e];
    !l || !l.isTextElement || f.textContent !== l._formattedText && (l._autoValue && f.removeAttribute("data-ashlar-value"), l._initTextElement());
  }
  K(t, e, g, "ashlar-date", {
    attributes: i,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: m
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: a, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: qt, effect: a, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, i = Q(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const d = history.pushState;
    history.pushState = function() {
      d.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    };
    const s = history.replaceState;
    history.replaceState = function() {
      s.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    }, history._ashlarNavPatched = !0;
  }
  function c(d) {
    return this.dom = d, $(this, d, i), this.activeClass = d.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  c.prototype.update = function() {
    if (!this.activeClass || V(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, p = o(r), g = [];
    for (const m of s) {
      const f = m.getAttribute("href");
      if (!f || f === "#" || f.startsWith("#") || f.startsWith("javascript:") || f.startsWith("mailto:") || f.startsWith("tel:")) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      if (m.hostname && m.hostname !== window.location.hostname) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      const l = o(f), b = l === p, h = !this.exact && l !== "/" && p.startsWith(l + "/");
      b || h ? (m.classList.add(this.activeClass), m.setAttribute("aria-current", "page"), g.push(m)) : (m.classList.remove(this.activeClass), m.removeAttribute("aria-current"));
    }
    I(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: g });
  }, c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const d = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    d !== -1 && history._ashlarNavCallbacks.splice(d, 1), delete this.dom[e];
  };
  function o(d) {
    try {
      return new URL(d, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return d.replace(/\/$/, "") || "/";
    }
  }
  function a(d, s) {
    const r = d[e];
    if (r) {
      if (s === t) {
        if (!d.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const p = r.activeClass, g = d.getAttribute(t) || "active";
        if (p !== g) {
          const m = d.querySelectorAll("a");
          for (const f of m)
            p && f.classList.remove(p);
          r.activeClass = g;
        }
      }
      r.update();
    }
  }
  K(t, e, c, "ashlar-nav", {
    attributes: n,
    onSubtreeChange: function(d) {
      d[e] && d[e].update();
    }
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._persistBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._persistBound = !0);
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(a, d) {
    const s = a.getAttribute("data-ashlar-persist"), r = s !== null && s !== "" ? s : a.id;
    return r ? a.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + d : "ashlar:" + r + ":" + d : (console.warn('[ashlar-persist] Element requires id or data-ashlar-persist="key"', a), null);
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
  const c = /* @__PURE__ */ new Set();
  function o(a, d) {
    const s = window.Ashlar && window.Ashlar._attrRegistry, r = s && s.persist || [];
    let p = null;
    for (let l = 0; l < r.length; l++)
      if (r[l].selector === d) {
        p = r[l];
        break;
      }
    if (!p) return;
    const g = p.persist;
    if (c.has(g.attr) || (c.add(g.attr), $t([g.attr], function(l, b) {
      if (!l.hasAttribute("data-ashlar-persist") || g.hashActive && g.hashActive(l)) return;
      const h = e(l, b);
      if (!h || !i()) return;
      const u = l.getAttribute(b);
      try {
        u === null ? localStorage.removeItem(h) : localStorage.setItem(h, u);
      } catch {
      }
    })), g.hashActive && g.hashActive(a)) return;
    const m = e(a, g.attr);
    if (!m || !i()) return;
    const f = localStorage.getItem(m);
    f !== null && a.setAttribute(g.attr, f);
  }
  ya(o);
})();
function Wn(t, e, n, i) {
  const c = (t || "").toLowerCase().trim();
  if (c) return c;
  if ((e || "").toUpperCase() !== "A") return "";
  const o = n || "";
  if (!o.startsWith("#")) return "";
  const a = o.slice(1);
  if (!a) return "";
  const d = a.split("&"), s = (i || "").toLowerCase().trim();
  if (s)
    for (const g of d) {
      const m = g.indexOf(":");
      if (m > 0 && g.slice(0, m).toLowerCase().trim() === s)
        return g.slice(m + 1).toLowerCase().trim();
    }
  const r = d[d.length - 1] || "", p = r.indexOf(":");
  return (p > 0 ? r.slice(p + 1) : r).toLowerCase().trim();
}
function jn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (o) => (o.tagName || "").toUpperCase() === "A" && (o.href || "").startsWith("#")
  ), i = n.length > 0 && n.length === t.length, c = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : i && !c ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: i && !!c,
    warning: null
  };
}
function Vn(t, e, n) {
  const i = (t || "").toLowerCase().trim();
  return i && Array.isArray(e) && e.includes(i) ? i : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ashlar-tabs", e = "ashlarTabs";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(s) {
    const r = s.getAttribute("data-ashlar-tabs-active");
    s[e] && s[e]._applyActive(r);
  }
  function i(s, r) {
    return (s.getAttribute(r) || s.id || "").toLowerCase().trim();
  }
  const c = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: qt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: i, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, o = Q(c);
  function a(s) {
    return this.dom = s, $(this, s, o), this.activeKey = null, d.call(this), this;
  }
  function d() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const s = this.tabs.map((g) => ({
      tagName: g.tagName,
      href: g.getAttribute("href")
    })), r = jn(s, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? console.warn('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && console.warn("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const g of this.tabs) {
      const m = Wn(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), this.nsKey);
      m ? this.mapTabs[m] = g : console.warn('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', g);
    }
    for (const g of this.panels) {
      const m = (g.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      m && (this.mapPanels[m] = g);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const p = this;
    this._clickHandlers = [];
    for (const g of this.tabs) {
      if (g[e + "Trigger"]) continue;
      const m = function(f) {
        const l = g.tagName === "A";
        if (!l && (f.ctrlKey || f.metaKey || f.button === 1)) return;
        const b = Wn(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), p.nsKey);
        b && (l && !vn(f) || (p.hashEnabled ? dt(p.nsKey) === b ? p.dom.setAttribute("data-ashlar-tabs-active", b) : bt(p.nsKey, b) : p.dom.setAttribute("data-ashlar-tabs-active", b)));
      };
      g.addEventListener("click", m), g[e + "Trigger"] = m, p._clickHandlers.push({ el: g, handler: m });
    }
    if (this._onRequestSelect = function(g) {
      const m = g.detail && (g.detail.key || g.detail.tab);
      m && p.select(m);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!p.hashEnabled) return;
      const g = dt(p.nsKey);
      p.dom.setAttribute("data-ashlar-tabs-active", g !== null ? g : p.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const g = Vn(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", g);
    }
  }
  a.prototype.select = function(s) {
    const r = (s + "").toLowerCase().trim();
    r && (this.hashEnabled ? dt(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : bt(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, a.prototype._applyActive = function(s) {
    var p;
    if (s = Vn(s, Object.keys(this.mapPanels), this.defaultKey), s === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && V(this.dom, "ashlar-tabs:before-change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && dt(this.nsKey) !== r && bt(this.nsKey, r));
      return;
    }
    this.activeKey = s;
    for (const g in this.mapTabs) {
      const m = this.mapTabs[g];
      g === s ? (m.hasAttribute("data-ashlar-active") || m.setAttribute("data-ashlar-active", ""), m.getAttribute("aria-selected") !== "true" && m.setAttribute("aria-selected", "true")) : (m.hasAttribute("data-ashlar-active") && m.removeAttribute("data-ashlar-active"), m.getAttribute("aria-selected") !== "false" && m.setAttribute("aria-selected", "false"));
    }
    for (const g in this.mapPanels) {
      const m = this.mapPanels[g], f = g === s;
      m.hidden !== !f && (m.hidden = !f), m.classList.contains("hidden") !== !f && m.classList.toggle("hidden", !f);
      const l = f ? "false" : "true";
      m.getAttribute("aria-hidden") !== l && m.setAttribute("aria-hidden", l);
    }
    if (this.autoFocus) {
      const g = (p = this.mapPanels[s]) == null ? void 0 : p.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      g && setTimeout(() => g.focus({ preventScroll: !0 }), 0);
    }
    I(this.dom, "ashlar-tabs:change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    });
  }, a.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ashlar-tabs:request-select", this._onRequestSelect);
      for (const { el: s, handler: r } of this._clickHandlers)
        s.removeEventListener("click", r), delete s[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, K(t, e, a, "ashlar-tabs", {
    attributes: c,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(s) {
        const r = Array.from(s.querySelectorAll("[data-ashlar-tab]")).map(function(g) {
          return { tagName: g.tagName, href: g.getAttribute("href") };
        }), p = (s.getAttribute("data-ashlar-tabs-key") || s.id || "").toLowerCase().trim();
        return jn(r, p).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", i = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-toggle": { effect: m, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, o = /* @__PURE__ */ new Set();
  let a = null;
  function d(f, l) {
    return l === "open" ? "open" : l === "close" || f === "open" ? "close" : "open";
  }
  function s() {
    a || (a = function(f) {
      if (Nt(f)) return;
      const l = f.target.closest("[" + n + "]");
      if (!l || cn(l)) return;
      const b = l.getAttribute(n);
      if (!b) return;
      const h = document.getElementById(b);
      if (!h || !h[e]) return;
      f.preventDefault();
      const u = l.getAttribute(i) || "toggle", _ = h.getAttribute(t);
      h.setAttribute(t, d(_, u));
    }, document.addEventListener("click", a));
  }
  function r() {
    o.size > 0 || !a || (document.removeEventListener("click", a), a = null);
  }
  function p(f, l) {
    if (!f || !f.id) return;
    const b = document.querySelectorAll(
      "[" + n + '="' + f.id + '"]'
    );
    for (let h = 0; h < b.length; h++)
      b[h].setAttribute("aria-expanded", l ? "true" : "false");
  }
  function g(f) {
    this.dom = f;
    const l = this;
    return this._onRequestOpen = function() {
      l.open();
    }, this._onRequestClose = function() {
      l.close();
    }, this._onRequestToggle = function() {
      l.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = f.getAttribute(t) === "open", this.isOpen && f.classList.add("open"), p(f, this.isOpen), o.add(this), s(), this;
  }
  g.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, g.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, g.prototype.toggle = function() {
    const f = this.dom.getAttribute(t);
    this.dom.setAttribute(t, d(f, "toggle"));
  }, g.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), o.delete(this), delete this.dom[e], r());
  };
  function m(f) {
    const l = f[e];
    if (!l) return;
    const h = f.getAttribute(t) === "open";
    if (h !== l.isOpen)
      if (h) {
        if (V(f, "ashlar-toggle:before-open", { target: f }).defaultPrevented) {
          f.setAttribute(t, "close");
          return;
        }
        l.isOpen = !0, f.classList.add("open"), p(f, !0), I(f, "ashlar-toggle:open", { target: f });
      } else {
        if (V(f, "ashlar-toggle:before-close", { target: f }).defaultPrevented) {
          f.setAttribute(t, "open");
          return;
        }
        l.isOpen = !1, f.classList.remove("open"), p(f, !1), I(f, "ashlar-toggle:close", { target: f });
      }
  }
  K(t, e, g, "ashlar-toggle", {
    attributes: c,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-accordion", e = "ashlarAccordion";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function i(c) {
    return this.dom = c, this._onToggleOpen = function(o) {
      if (!o.detail || !o.detail.target || o.detail.target.closest("[data-ashlar-accordion]") !== c) return;
      const a = c.querySelectorAll("[data-ashlar-toggle]");
      for (const d of a)
        d !== o.detail.target && d.closest("[data-ashlar-accordion]") === c && d.getAttribute("data-ashlar-toggle") === "open" && d.setAttribute("data-ashlar-toggle", "close");
      I(c, "ashlar-accordion:change", { target: o.detail.target });
    }, c.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  i.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, K(t, e, i, "ashlar-accordion", {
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
  }, c = Q(i);
  function o(a) {
    this.dom = a, $(this, a, c), this.toggleEl = a.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = a.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const d = this;
    return this._onRequestOpen = function() {
      d.toggleEl && d.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      d.toggleEl && d.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (d.toggleEl) {
        const s = d.toggleEl.getAttribute("data-ashlar-toggle");
        d.toggleEl.setAttribute("data-ashlar-toggle", s === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(s) {
      const r = d.toggleEl && d.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (s.key === "Escape") {
        r && (s.preventDefault(), s.stopPropagation(), d.toggleEl.setAttribute("data-ashlar-toggle", "close"), d.triggerBtn && d.triggerBtn.focus());
        return;
      }
      if (s.key === "Tab") {
        r && (d.triggerBtn && d.triggerBtn.focus(), d.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const p = d._getMenuItems();
      if (p.length === 0) return;
      if (!r && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        s.preventDefault(), d.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const m = d._getMenuItems();
          m.length > 0 && d._focusItem(m, s.key === "ArrowDown" ? 0 : m.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const g = p.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const m = g < p.length - 1 ? g + 1 : 0;
        d._focusItem(p, m);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const m = g > 0 ? g - 1 : p.length - 1;
        d._focusItem(p, m);
      } else s.key === "Home" ? (s.preventDefault(), d._focusItem(p, 0)) : s.key === "End" && (s.preventDefault(), d._focusItem(p, p.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== d.toggleEl || (d.triggerBtn && d.triggerBtn.setAttribute("aria-expanded", "true"), typeof d.toggleEl.showPopover == "function" && d.toggleEl.showPopover(), d._initMenuAria(), d._reposition(), d._addOutsideClickListener(), d._addScrollRepositionListener(), d._addResizeCloseListener(), I(a, "ashlar-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      !s.detail || s.detail.target !== d.toggleEl || (d.triggerBtn && d.triggerBtn.setAttribute("aria-expanded", "false"), d._removeOutsideClickListener(), d._removeScrollRepositionListener(), d._removeResizeCloseListener(), d.toggleEl.style.top = "", d.toggleEl.style.left = "", d.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof d.toggleEl.hidePopover == "function" && d.toggleEl.matches(":popover-open") && d.toggleEl.hidePopover(), I(a, "ashlar-dropdown:close", { target: s.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose)), this;
  }
  o.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const a = this.toggleEl.querySelectorAll("li");
    for (const s of a)
      s.setAttribute("role", "none");
    const d = this._getMenuItems();
    for (let s = 0; s < d.length; s++)
      d[s].setAttribute("role", "menuitem"), d[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, o.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, o.prototype._focusItem = function(a, d) {
    for (let s = 0; s < a.length; s++)
      a[s].setAttribute("tabindex", s === d ? "0" : "-1");
    a[d] && a[d].focus();
  }, o.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const a = this.triggerBtn.getBoundingClientRect(), d = Ze(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, p = ke(a, d, r, s), g = p.top + "px", m = p.left + "px";
    this.toggleEl.style.top !== g && (this.toggleEl.style.top = g), this.toggleEl.style.left !== m && (this.toggleEl.style.left = m), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== p.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", p.placement);
  }, o.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const a = this;
    this._boundDocClick = function(d) {
      a.dom.contains(d.target) || a.toggleEl && a.toggleEl.contains(d.target) || a.toggleEl && a.toggleEl.getAttribute("data-ashlar-toggle") === "open" && a.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, a._docClickTimeout = setTimeout(function() {
      a._docClickTimeout = null, document.addEventListener("click", a._boundDocClick);
    }, 0);
  }, o.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, o.prototype._addScrollRepositionListener = function() {
    const a = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      a._scrollRepositionRaf || (a._scrollRepositionRaf = requestAnimationFrame(function() {
        a._scrollRepositionRaf = null, a._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, o.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, o.prototype._addResizeCloseListener = function() {
    const a = this;
    this._boundResizeClose = function() {
      a.toggleEl && a.toggleEl.getAttribute("data-ashlar-toggle") === "open" && a.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, o.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, K(t, e, o, "ashlar-dropdown", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", i = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: g, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, o = [];
  let a = null;
  function d() {
    a || (a = function(m) {
      if (m.key !== "Escape" || o.length === 0) return;
      o[o.length - 1].close();
    }, document.addEventListener("keydown", a));
  }
  function s() {
    o.length > 0 || a && (document.removeEventListener("keydown", a), a = null);
  }
  function r(m) {
    this.dom = m, this.isOpen = m.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const f = this;
    return this._onRequestOpen = function(l) {
      const b = l.detail && l.detail.trigger ? l.detail.trigger : null;
      f.open(b);
    }, this._onRequestClose = function() {
      f.close();
    }, this._onRequestToggle = function(l) {
      const b = l.detail && l.detail.trigger ? l.detail.trigger : null;
      f.toggle(b);
    }, this._onNativeToggle = function(l) {
      l.newState === "closed" && f.isOpen && (f._applyClose(), f.dom.setAttribute(t, "closed"));
    }, m.addEventListener("ashlar-popover:request-open", this._onRequestOpen), m.addEventListener("ashlar-popover:request-close", this._onRequestClose), m.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), m.addEventListener("toggle", this._onNativeToggle), m.hasAttribute("tabindex") || m.setAttribute("tabindex", "-1"), m.hasAttribute("role") || m.setAttribute("role", "dialog"), m.hasAttribute("popover") || m.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  r.prototype.open = function(m) {
    this.isOpen || (this.trigger = m || null, this.dom.setAttribute(t, "open"));
  }, r.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, r.prototype.toggle = function(m) {
    this.isOpen ? this.close() : this.open(m);
  }, r.prototype._applyOpen = function(m) {
    this.isOpen = !0, m && (this.trigger = m), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const f = Ze(this.dom);
    if (this.trigger) {
      const u = this.trigger.getBoundingClientRect(), _ = this.dom.getAttribute(i) || "bottom", S = ke(u, f, _, 8);
      this.dom.style.top = S.top + "px", this.dom.style.left = S.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", S.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const l = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), b = Array.prototype.find.call(l, ne);
    b ? b.focus() : this.dom.focus();
    const h = this;
    this._boundDocClick = function(u) {
      h.dom.contains(u.target) || h.trigger && h.trigger.contains(u.target) || h.close();
    }, h._docClickTimeout = setTimeout(function() {
      h._docClickTimeout = null, document.addEventListener("click", h._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!h.trigger || !document.contains(h.dom)) return;
      const u = h.trigger.getBoundingClientRect(), _ = Ze(h.dom), S = h.dom.getAttribute(i) || "bottom", k = ke(u, _, S, 8), x = k.top + "px", v = k.left + "px";
      h.dom.style.top !== x && (h.dom.style.top = x), h.dom.style.left !== v && (h.dom.style.left = v), h.dom.getAttribute("data-ashlar-popover-placement") !== k.placement && h.dom.setAttribute("data-ashlar-popover-placement", k.placement);
    }, this._boundReposition = function() {
      h._repositionRaf || (h._repositionRaf = requestAnimationFrame(function() {
        h._repositionRaf = null, h._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), o.push(this), d(), I(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, r.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const m = o.indexOf(this);
    m !== -1 && o.splice(m, 1), s(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, I(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function p(m) {
    this.dom = m;
    const f = m.getAttribute(n);
    return m.setAttribute("aria-haspopup", "dialog"), m.setAttribute("aria-expanded", "false"), m.setAttribute("aria-controls", f), this._onClick = function(l) {
      if (l.ctrlKey || l.metaKey || l.button === 1) return;
      l.preventDefault();
      const b = document.getElementById(f);
      if (!b) return;
      b[e] && (b[e].trigger = m);
      const h = b.getAttribute(t);
      b.setAttribute(t, h === "open" ? "closed" : "open");
    }, m.addEventListener("click", this._onClick), this;
  }
  p.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function g(m) {
    const f = m[e];
    if (!f) return;
    const b = m.getAttribute(t) === "open";
    if (b !== f.isOpen)
      if (b) {
        if (V(m, "ashlar-popover:before-open", {
          popoverId: m.id,
          target: m,
          trigger: f.trigger
        }).defaultPrevented) {
          m.setAttribute(t, "closed");
          return;
        }
        f._applyOpen(f.trigger);
      } else {
        if (V(m, "ashlar-popover:before-close", {
          popoverId: m.id,
          target: m,
          trigger: f.trigger
        }).defaultPrevented) {
          m.setAttribute(t, "open");
          return;
        }
        f._applyClose();
      }
  }
  K(t, e, r, "ashlar-popover", {
    attributes: c
  }), K(n, e + "Trigger", p, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", i = "ashlarTooltipEnhance", c = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[i] !== void 0) return;
  const o = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let a = 0, d = null, s = null, r = null, p = null, g = null, m = null;
  function f() {
    return d && d.parentNode || (d = document.getElementById(c), d || (d = document.createElement("div"), d.id = c, document.body.appendChild(d)), d.hasAttribute("popover") || d.setAttribute("popover", "manual")), d;
  }
  function l() {
    m || (m = function(S) {
      S.key === "Escape" && u();
    }, document.addEventListener("keydown", m));
  }
  function b() {
    m && (document.removeEventListener("keydown", m), m = null);
  }
  function h(S) {
    if (r === S) return;
    u();
    const k = S.getAttribute(e) || S.getAttribute("title");
    if (!k) return;
    f(), typeof d.showPopover == "function" && d.showPopover(), S.hasAttribute("title") && (p = S.getAttribute("title"), S.removeAttribute("title"));
    const x = S.getAttribute("aria-describedby");
    x ? g = x : g = null;
    const v = document.createElement("div");
    v.className = "ashlar-tooltip", v.textContent = k, S[i + "Uid"] || (a += 1, S[i + "Uid"] = "ashlar-tooltip-" + a), v.id = S[i + "Uid"], d.appendChild(v);
    const A = v.offsetWidth, E = v.offsetHeight, w = S.getBoundingClientRect(), y = S.getAttribute(n) || "top", T = ke(w, { width: A, height: E }, y, 6);
    v.style.top = T.top + "px", v.style.left = T.left + "px", v.setAttribute("data-ashlar-tooltip-placement", T.placement), g ? S.setAttribute("aria-describedby", g + " " + v.id) : S.setAttribute("aria-describedby", v.id), s = v, r = S, l();
  }
  function u() {
    if (!s) {
      b();
      return;
    }
    r && (g !== null ? r.setAttribute("aria-describedby", g) : r.removeAttribute("aria-describedby"), g = null, p !== null && r.setAttribute("title", p)), p = null, s.parentNode && s.parentNode.removeChild(s), s = null, r = null, d && typeof d.hidePopover == "function" && d.matches(":popover-open") && d.hidePopover(), b();
  }
  function _(S) {
    return this.dom = S, S.hasAttribute("data-ashlar-tooltip-enhanced") || (S.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      h(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && u();
    }, this._onFocus = function() {
      h(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && u();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  _.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && u(), this._addedEnhancedAttr && S.removeAttribute("data-ashlar-tooltip-enhanced"), delete S[i], delete S[i + "Uid"];
  }, K(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    i,
    _,
    "ashlar-tooltip",
    {
      attributes: o
    }
  );
})();
(function() {
  const t = "data-ashlar-toast", e = "ashlarToast", n = "ashlar-toast-item";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Vt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Vt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, c = Q(i);
  function o(h) {
    if (!(!h || !(h instanceof HTMLElement)) && (h.hasAttribute("popover") || h.setAttribute("popover", "manual"), typeof h.showPopover == "function")) {
      if (h.matches(":popover-open"))
        try {
          h.hidePopover();
        } catch {
        }
      try {
        h.showPopover();
      } catch {
      }
    }
  }
  function a(h) {
    if (!h || !(h instanceof HTMLElement)) return;
    if (h.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof h.hidePopover == "function" && h.matches(":popover-open"))
      try {
        h.hidePopover();
      } catch {
      }
  }
  function d(h) {
    this.dom = h, $(this, h, c);
    const u = Array.from(h.querySelectorAll("[data-ashlar-toast-item]"));
    for (; u.length > this.max; ) h.removeChild(u.shift());
    for (const _ of u) f(_, this);
    return u.length > 0 && o(h), this;
  }
  d.prototype.enqueue = function(h) {
    if (!h) return;
    const u = s(h, this.dom);
    if (!u) return;
    const _ = Number.isFinite(h.timeout) ? h.timeout : this.timeoutDefault;
    p(this, u), _ > 0 && (u._timer = setTimeout(() => g(u), _));
  }, d.prototype.clear = function() {
    for (const h of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      g(h);
  }, d.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const h of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        g(h);
      a(this.dom), delete this.dom[e];
    }
  };
  function s(h, u) {
    const _ = ((h.type || "") + "").trim().toLowerCase(), S = at(u, n, "ashlar-toast");
    if (!S)
      return console.warn('[ashlar-toast] Template "' + n + '" not found'), null;
    st(S, {
      type: _,
      title: h.title,
      message: typeof h.message == "string" ? h.message : void 0
    });
    const k = S.firstElementChild;
    if (!k) return null;
    k.hasAttribute("data-ashlar-toast-item") || k.setAttribute("data-ashlar-toast-item", ""), k.classList.add("ashlar-enter");
    const x = k.querySelector('[data-ashlar-field="message"]');
    x && r(x, h);
    const v = k.querySelector("[data-ashlar-toast-close]");
    return v && v.addEventListener("click", function() {
      g(k);
    }), k;
  }
  function r(h, u) {
    if (Array.isArray(u.message)) {
      const _ = document.createElement("ul");
      for (const S of u.message) {
        const k = document.createElement("li");
        k.textContent = S, _.appendChild(k);
      }
      h.appendChild(_);
    }
    if (u.data && u.data.errors) {
      const _ = document.createElement("ul");
      for (const S of Object.values(u.data.errors).flat()) {
        const k = document.createElement("li");
        k.textContent = S, _.appendChild(k);
      }
      h.appendChild(_);
    }
  }
  function p(h, u) {
    const _ = Array.from(h.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; _.length >= h.max && _.length > 0; ) h.dom.removeChild(_.shift());
    h.dom.appendChild(u), o(h.dom), requestAnimationFrame(() => u.classList.remove("ashlar-enter"));
  }
  function g(h) {
    if (!h || !h.parentNode) return;
    const u = h.parentNode;
    clearTimeout(h._timer), h.classList.remove("ashlar-enter"), h.classList.add("ashlar-out"), setTimeout(() => {
      h.parentNode && (h.parentNode.removeChild(h), a(u));
    }, 200);
  }
  function m(h) {
    let u = h && h.container;
    return typeof u == "string" && (u = document.querySelector(u)), u instanceof HTMLElement || (u = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), u || null;
  }
  function f(h, u) {
    if (h._ashlarToastHydrated) return;
    h._ashlarToastHydrated = !0;
    const _ = h.querySelector("[data-ashlar-toast-close]");
    _ && _.addEventListener("click", function() {
      g(h);
    });
    const S = +(h.getAttribute("data-ashlar-toast-timeout") ?? u.timeoutDefault);
    S > 0 && (h._timer = setTimeout(function() {
      g(h);
    }, S));
  }
  function l(h) {
    const u = h.detail || {}, _ = m(u);
    if (!_) {
      console.warn("[ashlar-toast] No toast container found");
      return;
    }
    (_[e] || (_[e] = new d(_))).enqueue(u);
  }
  function b(h) {
    const u = h && h.detail || {};
    if (u.container) {
      const _ = m(u);
      _ && (_[e] || (_[e] = new d(_))).clear();
    } else {
      const _ = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(_))
        (S[e] || (S[e] = new d(S))).clear();
    }
  }
  wt(function() {
    window.addEventListener("ashlar-toast:enqueue", l), window.addEventListener("ashlar-toast:clear", b), window.addEventListener("ashlar-modal:open", function() {
      const h = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const u of Array.from(h))
        u.querySelectorAll("[data-ashlar-toast-item]").length > 0 && o(u);
    });
  }, "ashlar-toast"), K(t, e, d, "ashlar-toast", {
    attributes: i
  });
})();
function ri(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function ea(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function ai(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = ea(t.name), i = String(t.type || "").toLowerCase();
  return e.some((c) => {
    if (c.includes("/")) {
      if (c.endsWith("/*")) {
        const o = c.slice(0, -1);
        return i.startsWith(o);
      }
      return i === c;
    }
    return n === c;
  });
}
function ii(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const i = 1024, c = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], o = Math.floor(Math.log(t) / Math.log(i)), a = Math.min(o, c.length - 1), d = t / Math.pow(i, a);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(d) + " " + c[a];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", i = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-upload": { prop: "uploadUrl", read: G, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: G, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Vt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Vt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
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
  }, o = Q(c);
  function a(r, p, g) {
    return ii(r, p, g);
  }
  function d() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function s(r) {
    this.dom = r, $(this, r, o), this.dict = mn(r, "data-ashlar-upload-dict"), this.locale = X(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || console.warn('[ashlar-upload] Missing <input type="file"> in container:', r);
    const p = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = ri(p), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const p = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let m = 0; m < p.length; m++) {
      const f = p[m], l = f.getAttribute("data-ashlar-upload-id"), b = "file-" + ++r.fileIdCounter;
      f.setAttribute("data-ashlar-upload-local-id", b);
      const h = f.querySelector('[data-ashlar-field="name"]'), u = f.querySelector('[data-ashlar-field="sizeText"]'), _ = f.getAttribute("data-ashlar-upload-size"), S = _ ? parseInt(_, 10) : null;
      r.uploadedFiles.set(b, {
        serverId: l || null,
        name: h ? h.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : u ? u.textContent.trim() : ""
      });
    }
    const g = this.dom.querySelectorAll('input[type="hidden"]');
    for (let m = 0; m < g.length; m++) {
      const f = g[m];
      if (f.name === r.idsFieldName && f.value && !Array.from(r.uploadedFiles.values()).some(function(b) {
        return String(b.serverId) === String(f.value);
      })) {
        const b = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(b, {
          serverId: f.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const r = this, p = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < p.length; g++)
      p[g].name === r.idsFieldName && p[g].remove();
    for (const [, g] of this.uploadedFiles)
      if (g.serverId) {
        const m = document.createElement("input");
        m.type = "hidden", m.name = r.idsFieldName, m.value = g.serverId, r.dom.appendChild(m);
      }
  }, s.prototype._bindEvents = function() {
    const r = this;
    this._onZoneClick = function(p) {
      r.zone === r.dom && p.target.closest("[data-ashlar-upload-list], [data-ashlar-upload-action], input, button, a") || r.input && p.target !== r.input && r.input.click();
    }, this._onInputChange = function() {
      r.input && r.input.files && (r.upload(r.input.files), r.input.value = "");
    }, this._onDragEnter = function(p) {
      p.preventDefault(), p.stopPropagation(), r._dragDepth++, r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragOver = function(p) {
      p.preventDefault(), p.stopPropagation(), r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragLeave = function(p) {
      p.preventDefault(), p.stopPropagation(), r._dragDepth--, r._dragDepth <= 0 && (r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"));
    }, this._onDrop = function(p) {
      p.preventDefault(), p.stopPropagation(), r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"), p.dataTransfer && p.dataTransfer.files && r.upload(p.dataTransfer.files);
    }, this._onListClick = function(p) {
      const g = p.target.closest('[data-ashlar-upload-action="remove"]');
      if (!g || !r.list || !r.list.contains(g) || g.disabled) return;
      const m = g.closest("[data-ashlar-upload-item]");
      if (m) {
        const f = m.getAttribute("data-ashlar-upload-local-id");
        f && r.remove(f);
      }
    }, this._onRequestUpload = function(p) {
      p.detail && p.detail.files && r.upload(p.detail.files);
    }, this._onRequestRemove = function(p) {
      if (p.detail) {
        const g = p.detail.localId !== void 0 ? p.detail.localId : p.detail.serverId;
        g !== void 0 && r.remove(g);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(r) {
    const p = this, g = Array.from(r);
    for (let m = 0; m < g.length; m++) {
      const f = g[m];
      if (p.maxFiles > 0 && p.uploadedFiles.size >= p.maxFiles) {
        I(p.dom, "ashlar-upload:invalid", {
          file: f,
          reason: "max-files"
        });
        continue;
      }
      if (!ai(f, p.allowedExts)) {
        I(p.dom, "ashlar-upload:invalid", {
          file: f,
          reason: "accept"
        });
        continue;
      }
      if (p.maxSize > 0 && f.size > p.maxSize) {
        I(p.dom, "ashlar-upload:invalid", {
          file: f,
          reason: "max-size"
        });
        continue;
      }
      V(p.dom, "ashlar-upload:before-upload", { file: f }).defaultPrevented || p._uploadSingleFile(f);
    }
  }, s.prototype._uploadSingleFile = function(r) {
    const p = this, g = "file-" + ++p.fileIdCounter, m = ea(r.name);
    let f = null;
    if (this.list) {
      const _ = at(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (_ && (f = _.firstElementChild, f)) {
        f.setAttribute("data-ashlar-upload-item", ""), f.setAttribute("data-ashlar-upload-local-id", g), f.setAttribute("data-ashlar-upload-ext", m), f.setAttribute("data-ashlar-upload-state", "uploading"), st(f, {
          name: r.name,
          sizeText: "0%",
          removeLabel: p.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = f.querySelector('[data-ashlar-upload-action="remove"]');
        S && (S.disabled = !0);
        const k = f.querySelector("[data-ashlar-progress]");
        k && k.setAttribute("data-ashlar-progress", "0"), p.list.appendChild(f);
      }
    }
    const l = new FormData();
    l.append(p.fileFieldName, r);
    const b = this.dom.querySelectorAll("input, select, textarea");
    for (let _ = 0; _ < b.length; _++) {
      const S = b[_];
      !S.name || S.name === p.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || l.append(S.name, S.value);
    }
    const h = new XMLHttpRequest();
    p.uploadedFiles.set(g, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: h
    }), h.upload.addEventListener("progress", function(_) {
      if (_.lengthComputable) {
        const S = Math.round(_.loaded / _.total * 100);
        if (f) {
          const k = f.querySelector("[data-ashlar-progress]");
          k && k.setAttribute("data-ashlar-progress", String(S)), st(f, { sizeText: S + "%" });
        }
        I(p.dom, "ashlar-upload:progress", {
          localId: g,
          file: r,
          percent: S,
          loaded: _.loaded,
          total: _.total
        });
      }
    }), h.addEventListener("load", function() {
      const _ = p.uploadedFiles.get(g);
      if (_ && delete _.xhr, h.status >= 200 && h.status < 300) {
        let S;
        try {
          S = JSON.parse(h.responseText);
        } catch (x) {
          u(p.dict.error || "Error", h.status, x);
          return;
        }
        const k = S.id || S.serverId;
        if (f) {
          f.removeAttribute("data-ashlar-upload-state"), k && f.setAttribute("data-ashlar-upload-id", String(k)), st(f, {
            sizeText: a(S.size || r.size, p.locale, p.dict),
            uploading: !1
          });
          const x = f.querySelector('[data-ashlar-upload-action="remove"]');
          x && (x.disabled = !1);
        }
        _ && (_.serverId = k, _.size = S.size || r.size, _.name = S.name || r.name), p._syncHiddenInputs(), I(p.dom, "ashlar-upload:uploaded", {
          localId: g,
          serverId: k,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(h.responseText).message || "";
        } catch {
        }
        u(S, h.status, null);
      }
    }), h.addEventListener("error", function() {
      const _ = p.uploadedFiles.get(g);
      _ && delete _.xhr, u("", 0, null);
    });
    function u(_, S, k) {
      if (f) {
        f.setAttribute("data-ashlar-upload-state", "error"), st(f, {
          sizeText: p.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const x = f.querySelector('[data-ashlar-upload-action="remove"]');
        x && (x.disabled = !1);
      }
      I(p.dom, "ashlar-upload:error", {
        file: r,
        message: _,
        status: S,
        error: k
      });
    }
    p.uploadUrl ? (h.open("POST", p.uploadUrl), h.setRequestHeader("X-CSRF-TOKEN", d()), h.setRequestHeader("X-Requested-With", "XMLHttpRequest"), h.setRequestHeader("Accept", "application/json"), h.send(l)) : console.warn("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, s.prototype.remove = function(r) {
    const p = this;
    let g = null, m = null;
    if (p.uploadedFiles.has(r))
      g = r, m = p.uploadedFiles.get(r);
    else
      for (const [h, u] of p.uploadedFiles)
        if (String(u.serverId) === String(r)) {
          g = h, m = u;
          break;
        }
    if (!g || !m || V(p.dom, "ashlar-upload:before-remove", {
      localId: g,
      serverId: m.serverId
    }).defaultPrevented) return;
    const l = p.list ? p.list.querySelector('[data-ashlar-upload-local-id="' + g + '"]') : null;
    if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), !m.serverId) {
      l && l.remove(), p.uploadedFiles.delete(g), p._syncHiddenInputs(), I(p.dom, "ashlar-upload:removed", { localId: g, serverId: null });
      return;
    }
    let b = null;
    if (p.deleteUrlPattern ? b = p.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : p.uploadUrl && p.uploadUrl.includes("{id}") && (b = p.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), !b) {
      l && l.remove(), p.uploadedFiles.delete(g), p._syncHiddenInputs(), I(p.dom, "ashlar-upload:removed", { localId: g, serverId: m.serverId });
      return;
    }
    l && (l.setAttribute("data-ashlar-upload-state", "deleting"), st(l, { deleting: !0 })), fetch(b, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": d(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(h) {
      h.ok ? (l && l.remove(), p.uploadedFiles.delete(g), p._syncHiddenInputs(), I(p.dom, "ashlar-upload:removed", {
        localId: g,
        serverId: m.serverId
      })) : (l && (l.removeAttribute("data-ashlar-upload-state"), st(l, { deleting: !1 })), I(p.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: h.status
      }));
    }).catch(function(h) {
      l && (l.removeAttribute("data-ashlar-upload-state"), st(l, { deleting: !1 })), I(p.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: 0,
        error: h
      });
    });
  }, s.prototype.clear = function() {
    const r = this;
    if (!V(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, g] of this.uploadedFiles)
        if (g.xhr && typeof g.xhr.abort == "function" && g.xhr.abort(), g.serverId) {
          let m = null;
          r.deleteUrlPattern ? m = r.deleteUrlPattern.replace("{id}", encodeURIComponent(g.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (m = r.uploadUrl.replace("{id}", encodeURIComponent(g.serverId))), m && fetch(m, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": d(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      r.uploadedFiles.clear(), r.list && (r.list.innerHTML = ""), r._syncHiddenInputs(), I(r.dom, "ashlar-upload:cleared", {});
    }
  }, s.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return r.serverId;
    }).filter(Boolean);
  }, s.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return {
        serverId: r.serverId,
        name: r.name,
        size: r.size
      };
    });
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, r] of this.uploadedFiles)
        r.xhr && typeof r.xhr.abort == "function" && r.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, K(t, e, s, "ashlar-upload", {
    attributes: c
  });
})();
function na(t, e) {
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
function ra(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let i = "";
    const c = n.length;
    for (let o = 0; o < c; o++)
      i += String.fromCharCode(n[o]);
    return btoa(i);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function aa(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), i = new Uint8Array(n.length);
      for (let c = 0; c < n.length; c++)
        i[c] = n.charCodeAt(c);
      return new TextDecoder().decode(i);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function ia(t, e) {
  const n = String(e || "ashlar-ashlar");
  let i;
  typeof TextEncoder < "u" ? i = new TextEncoder().encode(n) : typeof Buffer < "u" ? i = Buffer.from(n, "utf-8") : i = [108, 110];
  const c = i.length || 1, o = new Uint8Array(t.length);
  for (let a = 0; a < t.length; a++)
    o[a] = t[a] ^ i[a % c];
  return o;
}
function sa(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let i;
  if (typeof TextEncoder < "u")
    i = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    i = Buffer.from(n, "utf-8");
  else
    return "";
  const c = ia(i, e);
  let o = "";
  for (let a = 0; a < c.length; a++)
    o += String.fromCharCode(c[a]);
  return typeof btoa < "u" ? btoa(o) : typeof Buffer < "u" ? Buffer.from(c).toString("base64") : "";
}
function oa(t, e = "ashlar-ashlar") {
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
    const c = new Uint8Array(i.length);
    for (let a = 0; a < i.length; a++)
      c[a] = i.charCodeAt(a);
    const o = ia(c, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(o);
    if (typeof Buffer < "u")
      return Buffer.from(o).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function la(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", i = Number(t.shift) || 13, c = t.key || "ashlar-ashlar";
    return { codec: n, shift: i, key: c };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function si(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = la(e);
  return n.codec === "base64" ? ra(t) : n.codec === "xor" ? sa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (i) => na(i, n.shift));
}
function Be(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = la(e);
  return n.codec === "base64" ? aa(t) : n.codec === "xor" ? oa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (i) => na(i, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(a) {
    const d = a[e];
    d && d.deobfuscate();
  }
  const i = {
    "data-ashlar-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ashlar-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ashlar-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function c(a) {
    return a[e] ? a[e] : (a[e] = this, this.dom = a, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  c.prototype.deobfuscate = function() {
    const a = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && a && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((h) => !this.dom.contains(h.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const h = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(u) {
          return u.parentElement && u.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; h.nextNode(); )
        this._originalTextNodes.push({
          node: h.currentNode,
          raw: h.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), r = parseInt(s, 10), p = isNaN(r) ? 13 : r, g = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), m = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let f = "rot";
    g === "xor" || g === "base64" ? f = g : m && (f = "xor");
    const l = m || "ashlar-ashlar", b = { codec: f, shift: p, key: l };
    if (this._originalTextNodes)
      for (let h = 0; h < this._originalTextNodes.length; h++) {
        const u = this._originalTextNodes[h];
        u.node && u.raw && u.raw.length > 0 && (u.node.nodeValue = Be(u.raw, b));
      }
    if (a && this._originalHref) {
      const h = Be(this._originalHref, b);
      this.dom.setAttribute("href", h);
    }
    I(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: f,
      shift: p,
      key: f === "xor" ? l : null
    });
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let a = 0; a < this._originalTextNodes.length; a++) {
          const d = this._originalTextNodes[a];
          d.node && d.raw && (d.node.nodeValue = d.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const o = K(t, e, c, "ashlar-obfuscator", {
    attributes: i
  });
  o.obfuscate = si, o.deobfuscate = Be, o.utf8ToBase64 = ra, o.base64ToUtf8 = aa, o.xorObfuscate = sa, o.xorDeobfuscate = oa;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function i(d) {
    return d.isContentEditable ? !1 : (d.protocol === "http:" || d.protocol === "https:") && d.hostname !== window.location.hostname;
  }
  function c(d) {
    return ((d.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function o(d) {
    return this.dom = d, this._added = null, this.sync(), this;
  }
  o.prototype.sync = function() {
    const d = i(this.dom);
    d && !this._added ? this._decorate() : !d && this._added && this._restore();
  }, o.prototype._decorate = function() {
    const d = this.dom;
    if (d.getAttribute("data-ashlar-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((p) => !d.relList.contains(p)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = c(d), this._added = { target: d.getAttribute("target"), rel: s, hint: r }, d.target = "_blank", d.relList.add(...s), d.appendChild(r), d.setAttribute("data-ashlar-external-link", "processed"), I(d, "ashlar-external-links:processed", {
      link: d,
      href: d.href
    });
  }, o.prototype._restore = function() {
    const d = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? d.removeAttribute("target") : d.setAttribute("target", s.target), d.relList.remove(...s.rel), d.relList.length || d.removeAttribute("rel"), d.removeAttribute("data-ashlar-external-link"));
  }, o.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const a = K(t, e, o, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(d) {
      d[e].sync();
    }
  });
  a.process = function(d) {
    const s = d || document.body;
    a(s);
    for (const r of s.querySelectorAll(t)) r[e].sync();
  }, Gt(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const d of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      d.textContent = c(d.parentElement);
  }), wt(function() {
    document.body.addEventListener("click", function(d) {
      const s = d.target.closest("a, area");
      s && s.getAttribute("data-ashlar-external-link") === "processed" && I(s, "ashlar-external-links:clicked", {
        link: s,
        href: s.href,
        text: s.textContent || s.title || ""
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
  function c(u) {
    n && (n.textContent = u, n.classList.add("ashlar-link-status--visible"));
  }
  function o() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function a(u, _) {
    if (_.target.closest("a, button, input, select, textarea")) return;
    const S = u.querySelector("a");
    if (!S) return;
    const k = S.getAttribute("href");
    if (!k) return;
    if (_.ctrlKey || _.metaKey || _.button === 1) {
      window.open(k, "_blank", "noopener,noreferrer");
      return;
    }
    V(u, "ashlar-link:navigate", { target: u, href: k, link: S }).defaultPrevented || S.click();
  }
  function d(u) {
    const _ = u.querySelector("a");
    if (!_) return;
    const S = _.getAttribute("href");
    S && c(S);
  }
  function s() {
    o();
  }
  function r(u) {
    u[e + "Row"] || !u.querySelector("a") || (u[e + "Row"] = !0, u._ashlarLinkClick = function(S) {
      a(u, S);
    }, u._ashlarLinkEnter = function() {
      d(u);
    }, u.addEventListener("click", u._ashlarLinkClick), u.addEventListener("mouseenter", u._ashlarLinkEnter), u.addEventListener("mouseleave", s));
  }
  function p(u) {
    u[e + "Row"] && (u._ashlarLinkClick && u.removeEventListener("click", u._ashlarLinkClick), u._ashlarLinkEnter && u.removeEventListener("mouseenter", u._ashlarLinkEnter), u.removeEventListener("mouseleave", s), delete u._ashlarLinkClick, delete u._ashlarLinkEnter, delete u[e + "Row"]);
  }
  function g(u) {
    if (!u[e + "Init"]) return;
    const _ = u.tagName;
    if (_ === "TABLE" || _ === "TBODY") {
      const S = _ === "TABLE" && u.querySelector("tbody") || u;
      for (const k of S.querySelectorAll("tr"))
        p(k);
    } else
      p(u);
    delete u[e + "Init"];
  }
  function m(u) {
    if (u[e + "Init"]) return;
    u[e + "Init"] = !0;
    const _ = u.tagName;
    if (_ === "TABLE" || _ === "TBODY") {
      const S = _ === "TABLE" && u.querySelector("tbody") || u;
      for (const k of S.querySelectorAll("tr"))
        r(k);
    } else
      r(u);
  }
  function f(u) {
    u.hasAttribute && u.hasAttribute(t) && m(u);
    const _ = u.querySelectorAll ? u.querySelectorAll("[" + t + "]") : [];
    for (const S of _)
      m(S);
  }
  function l() {
    wt(function() {
      wn({
        query: "[" + t + "]",
        onInit: function(u) {
          f(u);
        },
        onSubtreeChange: function(u, _) {
          for (let S = 0; S < _.addedNodes.length; S++) {
            const k = _.addedNodes[S];
            if (k.nodeType === 1) {
              if (k.tagName === "TR")
                r(k);
              else if (k.querySelectorAll) {
                const x = k.querySelectorAll("tr");
                for (let v = 0; v < x.length; v++)
                  r(x[v]);
              }
            }
          }
        }
      }), $t([t], function(u) {
        u.hasAttribute && u.hasAttribute(t) ? f(u) : g(u);
      });
    }, "ashlar-link");
  }
  function b(u) {
    f(u);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: b, destroy: g });
  function h() {
    i(), l(), b(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", h) : h();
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
  function i(c) {
    if (c[e]) return c[e];
    if (!(!c || c.tagName !== "A" && c.tagName !== "BUTTON"))
      return c[e] = this, this.dom = c, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  i.prototype._handleClick = function(c) {
    if (this.dom.tagName === "A" && (c.ctrlKey || c.metaKey || c.shiftKey || c.altKey || c.button !== 0))
      return;
    let o = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (o || (o = (this.dom.getAttribute("href") || "").trim()), !o || o === "#")
      return;
    !o.startsWith("#") && !o.startsWith(".") && !o.startsWith("[") && (o = "#" + o);
    let a = null;
    try {
      a = document.querySelector(o);
    } catch {
      const l = o.replace(/^#/, "");
      a = document.getElementById(l);
    }
    if (!a) return;
    c.preventDefault();
    const d = this.dom.getAttribute("data-ashlar-scroll-set");
    if (d) {
      const f = d.indexOf(":");
      if (f !== -1) {
        const l = d.slice(0, f).trim(), b = d.slice(f + 1).trim();
        try {
          const h = document.querySelector(l);
          h && (h.value = b, h.dispatchEvent(new Event("input", { bubbles: !0 })), h.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (V(this.dom, "ashlar-scroll:before-scroll", {
      target: a,
      link: this.dom,
      href: o
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", p = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (a.scrollIntoView({ behavior: r, block: p }), qt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", o);
      } catch {
      }
    const m = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (m !== "false" && m !== "0") {
      const f = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), l = isNaN(f) ? 450 : f;
      window.setTimeout(function() {
        let b = null;
        if (m && m !== "true" && m !== "1")
          try {
            b = document.querySelector(m);
          } catch {
          }
        b || (b = a.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !b && a.getAttribute("tabindex") !== null && (b = a), b && typeof b.focus == "function" && b.focus({ preventScroll: !0 });
      }, l);
    }
    I(this.dom, "ashlar-scroll:scrolled", {
      target: a,
      link: this.dom,
      href: o
    });
  }, i.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, K(t, e, i, "ashlar-scroll", {
    attributes: n
  });
})();
function oi(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function li(t) {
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
    "data-ashlar-scrollspy": { effect: d, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, c = "0px 0px -60% 0px";
  function o(s) {
    this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const r = s.querySelectorAll('a[href^="#"]');
    for (let g = 0; g < r.length; g++) {
      const m = li(r[g].getAttribute("href")), f = m ? document.getElementById(m) : null;
      f && (this._links.has(m) || (this._links.set(m, []), this._sections.push(f), this._geometry.set(m, { inZone: !1, fullyVisible: !1 })), this._links.get(m).push(r[g]));
    }
    if (this._sections.sort(function(g, m) {
      return g.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), a(this, this._committed, !0), !this._sections.length) return this;
    const p = this;
    this._zone = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        p._geometry.get(g[m].target.id).inZone = g[m].isIntersecting;
      p._update();
    }, { rootMargin: c, threshold: 0 }), this._end = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        p._geometry.get(g[m].target.id).fullyVisible = g[m].intersectionRatio >= 0.98;
      p._update();
    }, { threshold: [0.98, 1] });
    for (let g = 0; g < this._sections.length; g++) this._zone.observe(this._sections[g]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  o.prototype._update = function() {
    const s = this, r = oi(this._sections.map(function(p) {
      const g = s._geometry.get(p.id);
      return { id: p.id, inZone: g.inZone, fullyVisible: g.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, o.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), a(this, this._committed, !1), delete this.dom[e]);
  };
  function a(s, r, p) {
    const g = r ? s._links.get(r) : null;
    if (g)
      for (let m = 0; m < g.length; m++)
        p ? g[m].setAttribute("aria-current", n) : g[m].removeAttribute("aria-current");
  }
  function d(s) {
    const r = s[e];
    if (!r) return;
    const p = r._committed, g = s.getAttribute(t) || "";
    if (g === p) return;
    if (V(s, "ashlar-scrollspy:before-change", { from: p, to: g }).defaultPrevented) {
      s.setAttribute(t, p);
      return;
    }
    a(r, p, !1), a(r, g, !0), r._committed = g;
    const f = g ? r._links.get(g) : null;
    I(s, "ashlar-scrollspy:change", { from: p, to: g, link: f ? f[0] : null });
  }
  K(t, e, o, "ashlar-scrollspy", {
    attributes: i
  });
})();
function ci(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function di(t, e, n, i) {
  const o = t != null && String(t).trim() !== "" ? String(t).trim() : An(String(e || ""), n, i);
  if (!/^-?\d+(\.\d+)?$/.test(o)) return null;
  const a = o.indexOf(".");
  return {
    value: parseFloat(o),
    decimals: a === -1 ? 0 : o.length - a - 1
  };
}
function ui(t, e, n) {
  const i = Math.pow(10, n);
  return Math.round(t * ci(e) * i) / i;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: l, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, i = Q(n), c = /* @__PURE__ */ new Set();
  let o = null;
  function a(b) {
    for (let h = 0; h < b.length; h++) {
      const u = b[h];
      if (!u.isIntersecting) continue;
      const _ = u.target[e];
      s(_, u.target), _ && _._run();
    }
  }
  function d(b) {
    o || (o = new IntersectionObserver(a, { threshold: 0.4 })), c.add(b), o.observe(b.dom);
  }
  function s(b, h) {
    b && c.delete(b), o && o.unobserve(h), o && c.size === 0 && (o.disconnect(), o = null);
  }
  function r(b) {
    return b.getAttribute(t) === "done" ? "done" : "idle";
  }
  const p = /* @__PURE__ */ new Set();
  let g = !1;
  function m() {
    Gt(), !g && (g = !0, document.addEventListener("ashlar-core:locale-change", function() {
      p.forEach(function(b) {
        b._onLocaleChange();
      });
    }));
  }
  function f(b) {
    return this.dom = b, $(this, b, i), this.isRunning = !1, this._frame = 0, this._authored = b.textContent, this._parsed = this._target(), this._committed = r(b), p.add(this), m(), this._committed === "idle" && this._arm(), this;
  }
  f.prototype._target = function() {
    const b = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), h = oe(X(this.dom));
    return di(b, this._authored, h.groupSep, h.decimalSep);
  }, f.prototype._onLocaleChange = function() {
    const b = this._target() || this._parsed;
    if (!b) return;
    this._parsed = b;
    const h = rt(b.value, X(this.dom), { maxDecimals: b.decimals });
    this._authored = h, this.isRunning || (this.dom.textContent = h);
  }, f.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const b = this._target();
      b && (this._parsed = b);
    }
    d(this);
  }, f.prototype._run = function() {
    const b = this.dom, h = this._target() || this._parsed;
    if (!h) {
      b.setAttribute(t, "done");
      return;
    }
    if (this._parsed = h, V(b, "ashlar-count:before-start", { value: h.value }).defaultPrevented || se() || !(this.duration > 0)) {
      b.setAttribute(t, "done");
      return;
    }
    const _ = this, S = this.duration, k = performance.now();
    this.isRunning = !0, I(b, "ashlar-count:start", { value: h.value });
    function x(v) {
      if (!document.body.contains(b)) {
        _.isRunning = !1, _._frame = 0;
        return;
      }
      const A = (v - k) / S;
      if (A >= 1) {
        _._frame = 0, b.setAttribute(t, "done");
        return;
      }
      b.textContent = rt(ui(h.value, A, h.decimals), X(b), { maxDecimals: h.decimals }), _._frame = requestAnimationFrame(x);
    }
    this._frame = requestAnimationFrame(x);
  }, f.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, f.prototype.destroy = function() {
    this.dom[e] && (p.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function l(b) {
    const h = b[e];
    if (!h) return;
    const u = r(b);
    if (u === h._committed) return;
    if (h._committed = u, u === "idle") {
      h._arm();
      return;
    }
    s(h, b), h._stop(), b.textContent = h._authored;
    const _ = h._target();
    I(b, "ashlar-count:done", { value: _ ? _.value : null });
  }
  K(t, e, f, "ashlar-count", {
    attributes: n
  });
})();
function hi(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function fi(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: l, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, i = 700, c = "cubic-bezier(0.2, 0.7, 0.2, 1)", o = 90, a = 450, d = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let r = null;
  function p(b) {
    let h = 0;
    for (let u = 0; u < b.length; u++) {
      const _ = b[u], S = _.target[e];
      if (S) {
        if (S._committed === "auto") {
          const k = _.boundingClientRect, x = hi(k.top, k.bottom, window.innerHeight);
          x === "shown" && m(S), S._quiet = x === "shown", _.target.setAttribute(t, x);
          continue;
        }
        _.isIntersecting && (S._delay = fi(h++, o, a), _.target.setAttribute(t, "shown"));
      }
    }
  }
  function g(b) {
    r || (r = new IntersectionObserver(p, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(b), r.observe(b.dom);
  }
  function m(b) {
    s.delete(b) && (r && r.unobserve(b.dom), r && s.size === 0 && (r.disconnect(), r = null));
  }
  function f(b) {
    this.dom = b, this._animation = null, this._delay = 0, this._quiet = !1;
    const h = b.getAttribute(t);
    return this._committed = h === "idle" || h === "shown" ? h : "auto", se() && this._committed !== "shown" ? (this._committed = "shown", b.setAttribute(t, "shown"), this) : (this._committed !== "shown" && g(this), this);
  }
  f.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || se()) return;
    const b = this;
    this._animation = this.dom.animate(d, {
      duration: i,
      delay: this._delay,
      easing: c,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      b._animation = null;
    };
  }, f.prototype.destroy = function() {
    this.dom[e] && (m(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function l(b) {
    const h = b[e];
    if (!h) return;
    const u = b.getAttribute(t) === "idle" ? "idle" : "shown";
    if (u === h._committed) return;
    if (u === "idle") {
      h._animation && h._animation.cancel(), h._animation = null, h._committed = "idle", g(h);
      return;
    }
    if (h._quiet) {
      h._quiet = !1, h._committed = "shown";
      return;
    }
    if (V(b, "ashlar-reveal:before-show", { target: b }).defaultPrevented) {
      b.setAttribute(t, "idle");
      return;
    }
    m(h), h._committed = "shown", h._play(), h._delay = 0, I(b, "ashlar-reveal:show", { target: b });
  }
  K(t, e, f, "ashlar-reveal", {
    attributes: n
  });
})();
function pi(t, e, n) {
  const i = t.index;
  if (t.phase === "hold")
    return { state: { index: i, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const o = t.chars - 1;
    return o <= 0 ? { state: { index: (i + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: i, chars: o, phase: "erase" }, wait: n.erase };
  }
  const c = t.chars + 1;
  return c >= e[i] ? { state: { index: i, chars: e[i], phase: "hold" }, wait: n.hold } : { state: { index: i, chars: c, phase: "type" }, wait: n.type };
}
function mi(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, i = Q(n), c = 350, o = 300;
  function a(s) {
    this.dom = s, $(this, s, i), this._items = [];
    for (let p = 0; p < s.children.length; p++)
      s.children[p].tagName === "LI" && this._items.push(s.children[p]);
    if (this._texts = this._items.map(function(p) {
      return p.textContent;
    }), this._lengths = this._texts.map(function(p) {
      return Array.from(p).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || se(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(p) {
      p.type === "focusout" && s.contains(p.relatedTarget) || (r._held = !1);
    }, s.addEventListener("pointerenter", this._onHold), s.addEventListener("pointerleave", this._onRelease), s.addEventListener("focusin", this._onHold), s.addEventListener("focusout", this._onRelease), this._committed = s.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (s.getAttribute(t) !== "running" && s.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  a.prototype._timing = function() {
    const s = this.speed;
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: c };
  }, a.prototype._render = function() {
    const s = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const p = this._items[r];
      r === s.index ? (p.removeAttribute("hidden"), p.textContent = mi(this._texts[r], s.chars)) : (p.setAttribute("hidden", ""), p.textContent = this._texts[r]);
    }
  }, a.prototype._schedule = function(s) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, s);
  }, a.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(o);
      return;
    }
    const s = pi(this._state, this._lengths, this._timing());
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
  function d(s) {
    const r = s[e];
    if (!r || r._inert) return;
    const p = r._committed, g = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (g === p) return;
    const m = g === "paused";
    if ((m ? V(s, "ashlar-typewriter:before-pause", { index: r._state.index }) : V(s, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      s.setAttribute(t, p);
      return;
    }
    r._committed = g, r._complete(), m ? I(s, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), I(s, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  K(t, e, a, "ashlar-typewriter", {
    attributes: n
  });
})();
function gi(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-marquee": { effect: o, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function c(a) {
    this.dom = a, this._originals = [];
    for (let s = 0; s < a.children.length; s++)
      a.children[s].tagName === "LI" && this._originals.push(a.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !a.parentElement || se(), this._inert) return this;
    this._committed = a.getAttribute(t) === "paused" ? "paused" : "running";
    const d = this;
    return this._resize = new ResizeObserver(function() {
      d._fill();
    }), this._resize.observe(a.parentElement), this;
  }
  c.prototype._fill = function() {
    const a = 1 + this._clones.length / this._originals.length, d = this.dom.scrollWidth / a, s = gi(d, this.dom.parentElement.clientWidth);
    for (let r = a; r < s; r++)
      for (let p = 0; p < this._originals.length; p++) {
        const g = this._originals[p].cloneNode(!0);
        g.setAttribute(n, ""), g.setAttribute("aria-hidden", "true"), g.setAttribute("inert", "");
        const m = g.querySelectorAll("[id]");
        for (let f = 0; f < m.length; f++) m[f].removeAttribute("id");
        g.removeAttribute("id"), this.dom.appendChild(g), this._clones.push(g);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let a = 0; a < this._clones.length; a++) this._clones[a].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function o(a) {
    const d = a[e];
    if (!d || d._inert) return;
    const s = d._committed, r = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === s) return;
    const p = r === "paused";
    if ((p ? V(a, "ashlar-marquee:before-pause", { target: a }) : V(a, "ashlar-marquee:before-resume", { target: a })).defaultPrevented) {
      a.setAttribute(t, s);
      return;
    }
    d._committed = r, p ? I(a, "ashlar-marquee:pause", { target: a }) : I(a, "ashlar-marquee:resume", { target: a });
  }
  K(t, e, c, "ashlar-marquee", {
    attributes: i
  });
})();
const ee = ["Ctrl", "Alt", "Shift", "Meta"], _i = {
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
function ca(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = _i[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function da(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), i = /* @__PURE__ */ new Set();
  let c = "";
  for (let a = 0; a < n.length; a++) {
    const d = ca(n[a]);
    if (!d) return "";
    if (ee.indexOf(d) !== -1) {
      i.add(d);
      continue;
    }
    if (c) return "";
    c = d;
  }
  if (!c) return "";
  const o = [];
  for (let a = 0; a < ee.length; a++)
    i.has(ee[a]) && o.push(ee[a]);
  return o.push(c), o.join("+");
}
function bi(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), i = [];
  for (let c = 0; c < n.length; c++) {
    const o = da(n[c]);
    o && i.indexOf(o) === -1 && i.push(o);
  }
  return i;
}
function yi(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const i = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(i) ? "" : da(i ? i + "+" + n : n);
}
function wi(t) {
  if (!t) return "";
  const e = ca(t.key);
  if (!e || ee.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function vi(t) {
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
function Ai(t, e, n, i) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const c = String(e.tagName || "").toLowerCase();
  return c === "button" ? i === "Enter" || i === "Space" : c === "a" && e.hasAttribute && e.hasAttribute("href") && i === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", i = "data-ashlar-key-allow-input", c = "data-ashlar-key-modifier", o = "data-ashlar-key-for", a = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(_) {
    const S = _[e];
    if (S) {
      if (!_.hasAttribute(t)) {
        S.destroy();
        return;
      }
      S.sync();
    }
  }
  function s(_) {
    const S = _[a];
    S && !_.hasAttribute(o) && S.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: d, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: d, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: d, description: "Permits shortcut execution even when focused inside an editable input" }
  }, p = {
    "data-ashlar-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, g = /* @__PURE__ */ new Set();
  let m = null;
  function f() {
    m || (m = function(_) {
      if (_.defaultPrevented || _.isComposing || _.repeat) return;
      const S = wi(_);
      if (!S) return;
      const k = wa(_.target), x = document.querySelectorAll("[" + t + "], [" + o + "]");
      let v = null, A = !1, E = !1;
      for (let T = 0; T < x.length; T++) {
        const L = x[T], C = L[e] || L[a];
        if (!C || !C.matches(S) || k && !C.allowsInput()) continue;
        const q = C.resolveTarget(), D = vi(q);
        if (!(!D || !va(q, D))) {
          if (Ai(_, q, D, S)) {
            E = !0;
            continue;
          }
          v ? A = !0 : v = { host: L, target: q, action: D };
        }
      }
      if (E || !v) return;
      A && console.warn('[ashlar-key] Duplicate active shortcut "' + S + '"; first DOM match wins.');
      const w = {
        source: v.host,
        target: v.target,
        action: v.action,
        key: S,
        event: _
      };
      V(v.host, "ashlar-key:before-trigger", w).defaultPrevented || (_.preventDefault(), v.target[v.action](), I(v.host, "ashlar-key:trigger", w));
    }, document.addEventListener("keydown", m));
  }
  function l() {
    g.size > 0 || !m || (document.removeEventListener("keydown", m), m = null);
  }
  function b(_) {
    return this.dom = _, this.shortcuts = [], g.add(this), this.sync(), f(), this;
  }
  b.prototype.sync = function() {
    this.shortcuts = bi(this.dom.getAttribute(t));
  }, b.prototype.matches = function(_) {
    return this.shortcuts.indexOf(_) !== -1;
  }, b.prototype.allowsInput = function() {
    return this.dom.hasAttribute(i);
  }, b.prototype.resolveTarget = function() {
    const _ = this.dom.getAttribute(n);
    return _ ? u(_, n) : this.dom;
  }, b.prototype.destroy = function() {
    this.dom[e] && (g.delete(this), delete this.dom[e], l());
  };
  function h(_) {
    return this.dom = _, g.add(this), f(), this;
  }
  h.prototype._modifierContext = function() {
    return this.dom.closest("[" + c + "], [data-ashlar-key-map]");
  }, h.prototype.shortcut = function() {
    const _ = this._modifierContext(), S = _ && (_.getAttribute(c) || _.getAttribute("data-ashlar-key-map")) || "";
    return yi(S, this.dom.textContent);
  }, h.prototype.matches = function(_) {
    return this.shortcut() === _;
  }, h.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(i)) return !0;
    const _ = this._modifierContext();
    return !!(_ && _.hasAttribute(i));
  }, h.prototype.resolveTarget = function() {
    return u(this.dom.getAttribute(o), o);
  }, h.prototype.destroy = function() {
    this.dom[a] && (g.delete(this), delete this.dom[a], l());
  };
  function u(_, S) {
    if (!_) return null;
    try {
      const k = document.querySelector(_) || document.getElementById(_);
      return k || console.warn("[ashlar-key] Target not found for " + S + ' selector or ID "' + _ + '".'), k;
    } catch {
      const x = document.getElementById(_);
      return x || (console.warn("[ashlar-key] Invalid " + S + ' selector "' + _ + '".'), null);
    }
  }
  K(t, e, b, "ashlar-key", {
    attributes: r
  }), K(o, a, h, "ashlar-key-for", {
    attributes: p
  });
})();
function Ei(t, e, n = 100) {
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
    const d = a[e];
    d && o.call(d);
  }
  const i = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function c(a) {
    return this.dom = a, this._parentObserver = null, o.call(this), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function o() {
    const a = this.dom.getAttribute("data-ashlar-progress"), d = this.dom.parentElement, s = d ? d.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), p = Ei(r, s, 100), g = Pr(a, p);
    this.dom.style.width = g.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(g.min)), this.dom.setAttribute("aria-valuemax", String(g.max)), this.dom.setAttribute("aria-valuenow", String(g.clampedValue)), I(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: g.value,
      max: g.max,
      percentage: g.percentage
    });
  }
  K(
    t,
    e,
    c,
    "ashlar-progress",
    {
      attributes: i
    }
  ), $t(["data-ashlar-progress-max"], function(a) {
    const d = a.querySelectorAll ? a.querySelectorAll(t) : [];
    for (let s = 0; s < d.length; s++) {
      const r = d[s][e];
      r && o.call(r);
    }
  });
})();
function Si(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function Ti(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const i = Object.keys(e);
  if (i.length === 0) return !0;
  for (let c = 0; c < i.length; c++) {
    const o = e[i[c]];
    let a = "";
    if (o.col !== null && o.col !== void 0 ? a = t[o.col] || "" : o.attr && n && typeof n.getAttribute == "function" && (a = n.getAttribute(o.attr) || ""), !En(a, o.values))
      return !1;
  }
  return !0;
}
function Gn(t, e, n, i) {
  if (i != null && !isNaN(i))
    return parseInt(i, 10);
  if (e && typeof e.getAttribute == "function") {
    const c = e.getAttribute("data-ashlar-filter-col");
    if (c !== null && !isNaN(parseInt(c, 10)))
      return parseInt(c, 10);
    if (typeof e.closest == "function") {
      const o = e.closest("th");
      if (o && typeof o.cellIndex == "number")
        return o.cellIndex;
      const a = e.closest("[data-ashlar-popover], [id]");
      if (a && a.id) {
        const d = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (d && typeof d.querySelector == "function") {
          const s = d.querySelector('[data-ashlar-popover-for="' + a.id + '"]');
          if (s && typeof s.closest == "function") {
            const r = s.closest("th");
            if (r && typeof r.cellIndex == "number")
              return r.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const c = t.querySelectorAll("thead th, tr:first-child th"), o = String(n).trim().toLowerCase();
    for (let a = 0; a < c.length; a++) {
      const d = c[a], s = d.getAttribute("data-ashlar-table-filter-col") || d.getAttribute("data-ashlar-filter-col") || d.getAttribute("data-ashlar-filter-key") || d.getAttribute("data-ashlar-table-col") || d.getAttribute("data-ashlar-col") || d.getAttribute("data-ashlar-field");
      if (s && s.trim().toLowerCase() === o)
        return typeof d.cellIndex == "number" ? d.cellIndex : a;
    }
    if (e) {
      const a = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, d = a && a.id || e.id || null;
      if (d)
        for (let s = 0; s < c.length; s++) {
          const r = c[s];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + d + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : s;
        }
    }
    for (let a = 0; a < c.length; a++) {
      const d = c[a], r = Array.from(d.childNodes || []).filter((g) => g.nodeType === 3), p = (r.length > 0 ? r.map((g) => g.textContent.trim()).join(" ") : d.textContent || "").trim().toLowerCase();
      if (p && p === o)
        return typeof d.cellIndex == "number" ? d.cellIndex : a;
    }
  }
  return null;
}
function ki(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    !e && c.key && (e = c.key), c.checked && !c.isReset && c.value && n.push(c.value);
  }
  return { key: e, values: n };
}
function Ci(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function $n(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", i = "data-ashlar-filter-value", c = "data-ashlar-filter-hide", o = "data-ashlar-filter-reset", a = "data-ashlar-filter-col", d = "data-ashlar-hash", s = "data-ashlar-query", r = "data-ashlar-filter-values", p = "data-ashlar-filter-target", g = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const m = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: G, fallback: null, effect: x, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: x, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: x, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: x, description: "Encoded active filter values" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" }
  }, f = Q(m);
  function l(v) {
    if (!v.hasAttribute(s)) return null;
    const A = v.getAttribute(s);
    if (A && A.trim() !== "") return A.trim();
    const E = v.getAttribute(a);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const w = v.querySelector("[" + n + "]");
    if (w) {
      const y = w.getAttribute(n);
      if (y && y.trim() !== "") return y.trim();
    }
    return Ot(v, "filter");
  }
  function b(v) {
    return v.hasAttribute(o) || !v.getAttribute(i);
  }
  function h(v) {
    const A = v.dom.querySelectorAll("[" + n + "]"), E = [];
    for (let y = 0; y < A.length; y++) {
      const T = A[y];
      E.push({
        key: T.getAttribute(n),
        value: T.getAttribute(i) || "",
        checked: T.checked,
        isReset: b(T)
      });
    }
    const w = ki(E);
    return { key: w.key, values: w.values, targetId: v.targetId };
  }
  function u(v, A, E) {
    const w = v.querySelectorAll("[" + n + "]"), y = Array.isArray(E) && E.length > 0;
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      b(L) ? L.checked = !y : y && L.getAttribute(n) === A && E.indexOf(L.getAttribute(i)) !== -1 ? L.checked = !0 : L.checked = !1;
    }
  }
  function _(v) {
    this.dom = v, $(this, v, f);
    const A = v.getAttribute(a);
    this.colIndex = A !== null ? parseInt(A, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = Tt(v, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = l(v), this.queryEnabled = !!this.queryParam;
    const E = this, w = Ft(function() {
      E._destroyed || E._render();
    });
    this._queueRender = w;
    const y = Ft(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = y;
    function T() {
      if (!E.targetId) return;
      const C = document.getElementById(E.targetId);
      C && !C.hasAttribute(p) && C.setAttribute(p, E.targetId);
    }
    this._ensureTargetMarked = T, T(), pt(function() {
      E._destroyed || T();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const C = dt(E.nsKey), q = Qe(C);
      q && q.key && q.values.length > 0 ? u(E.dom, q.key, q.values) : u(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const C = Pt(E.queryParam), q = Ye(C), D = E.dom.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
      u(E.dom, O, q), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let L = !1;
    if (this.hashEnabled) {
      const C = dt(this.nsKey), q = Qe(C);
      q && q.key && q.values.length > 0 && (u(v, q.key, q.values), pt(function() {
        E._destroyed || E._render();
      }), L = !0);
    } else if (this.queryEnabled) {
      const C = Pt(this.queryParam), q = Ye(C);
      if (q.length > 0) {
        const D = v.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
        u(v, O, q), pt(function() {
          E._destroyed || E._render();
        }), L = !0;
      }
    }
    if (!L) {
      const C = $n(v.getAttribute(r));
      if (C.length > 0) {
        const q = v.querySelector("[" + n + "]"), D = q ? q.getAttribute(n) : null;
        D && (u(v, D, C), pt(function() {
          E._destroyed || E._render();
        }), L = !0);
      }
    }
    if (!L) {
      const C = v.querySelectorAll("[" + n + "]");
      for (let q = 0; q < C.length; q++)
        if (C[q].checked && !b(C[q])) {
          pt(function() {
            E._destroyed || E._render();
          });
          break;
        }
    }
    return this;
  }
  _.prototype._attachHandlers = function() {
    const v = this;
    this._onDomChange = function(A) {
      const E = A.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(n)) return;
      const w = Array.from(v.dom.querySelectorAll("[" + n + "]"));
      if (b(E)) {
        for (let y = 0; y < w.length; y++)
          b(w[y]) || (w[y].checked = !1);
        E.checked = !0, v._queueRender();
        return;
      }
      if (E.checked) {
        for (let T = 0; T < w.length; T++)
          b(w[T]) && (w[T].checked = !1);
        let y = !1;
        for (let T = 0; T < w.length; T++)
          if (b(w[T])) {
            y = !0;
            break;
          }
        if (y) {
          let T = !0;
          for (let L = 0; L < w.length; L++)
            if (!b(w[L]) && !w[L].checked) {
              T = !1;
              break;
            }
          if (T)
            for (let L = 0; L < w.length; L++)
              b(w[L]) ? w[L].checked = !0 : w[L].checked = !1;
        }
      } else {
        let y = !1;
        for (let T = 0; T < w.length; T++)
          if (!b(w[T]) && w[T].checked) {
            y = !0;
            break;
          }
        if (!y)
          for (let T = 0; T < w.length; T++)
            b(w[T]) && (w[T].checked = !0);
      }
      v._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, _.prototype._render = function() {
    const v = this, A = h(this), E = this._lastSnapshot;
    if (!(!E || E.key !== A.key || Si(E.values, A.values))) return;
    A.key === null || A.values.length;
    const y = document.getElementById(v.targetId), T = {
      key: A.key,
      values: A.values.slice(),
      targetId: v.targetId
    };
    I(v.dom, "ashlar-filter:change", T);
    let L = !1;
    y && y !== v.dom && V(y, "ashlar-filter:change", T).defaultPrevented && (L = !0);
    const C = E && E.values.length > 0, q = A.values.length === 0;
    if (C && q) {
      const O = { targetId: v.targetId };
      I(v.dom, "ashlar-filter:reset", O), y && y !== v.dom && I(y, "ashlar-filter:reset", O);
    }
    this._lastSnapshot = { key: A.key, values: A.values.slice() };
    const D = Ci(A.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const O = Or(A.key, A.values);
      bt(this.nsKey, O);
    } else if (this.queryEnabled) {
      const O = Nr(A.values), F = this.queryParam || A.key;
      F && qe(F, O);
    }
    this._delegated = L, !L && v._applyDomFilter(y);
  }, _.prototype._applyDomFilter = function(v) {
    const A = v || document.getElementById(this.targetId);
    if (!A) return;
    const E = h(this), w = E.key === null || E.values.length === 0, y = A.tagName === "TABLE" ? A : A.querySelector ? A.querySelector("table") : null;
    if (y)
      this._filterTableRows(E, y);
    else {
      const T = A.children;
      for (let L = 0; L < T.length; L++) {
        const C = T[L], q = w ? null : C.getAttribute("data-" + E.key), D = !w && q !== null && !En(q, E.values), O = C.hasAttribute(c);
        D && !O ? C.setAttribute(c, "true") : !D && O && C.removeAttribute(c);
      }
    }
  };
  function S(v) {
    if (!v) return "";
    const A = v.querySelector ? v.querySelector("[data-ashlar-value]") : null;
    return St(A || v);
  }
  function k(v) {
    return !!(!v || typeof v != "object" || v.tagName === "TEMPLATE" || typeof v.hasAttribute == "function" && (v.hasAttribute("data-ashlar-sort-exclude") || v.hasAttribute("data-ashlar-table-empty") || v.hasAttribute("hidden")) || v.classList && v.classList.contains("hidden") || v.style && v.style.display === "none");
  }
  _.prototype._filterTableRows = function(v, A) {
    if (!A) {
      const C = document.getElementById(this.targetId);
      if (!C || (A = C.tagName === "TABLE" ? C : C.querySelector ? C.querySelector("table") : null, !A)) return;
    }
    const E = Gn(A, this.dom, v.key, this.colIndex), w = v.key || this.dom.getAttribute("data-ashlar-filter-key") || (E !== null ? "col" + E : "attr-filter"), y = v.values;
    g.has(A) || g.set(A, {});
    const T = g.get(A);
    w && y.length > 0 ? T[w] = {
      col: E,
      values: y.slice(),
      attr: "data-" + w
    } : w && delete T[w];
    const L = A.tBodies;
    for (let C = 0; C < L.length; C++) {
      const q = L[C].rows;
      for (let D = 0; D < q.length; D++) {
        const O = q[D];
        if (k(O)) continue;
        const F = {};
        for (let U = 0; U < O.cells.length; U++)
          F[U] = S(O.cells[U]);
        const P = !Ti(F, T, O), H = O.hasAttribute(c);
        P && !H ? O.setAttribute(c, "true") : !P && H && O.removeAttribute(c);
      }
    }
  }, _.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const v = document.getElementById(this.targetId);
    if (v) {
      const A = v.tagName === "TABLE" ? v : v.querySelector ? v.querySelector("table") : null;
      if (A && g.has(A)) {
        const E = g.get(A), w = Gn(A, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), y = this.dom.getAttribute("data-ashlar-filter-key") || (w !== null ? "col" + w : this.colIndex !== null ? "col" + this.colIndex : null);
        y && E[y] && (delete E[y], this._filterTableRows({ key: null, values: [] }, A)), Object.keys(E).length === 0 && g.delete(A);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && v.removeAttribute(p);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function x(v, A) {
    const E = v[e];
    if (!(!E || E._destroyed))
      if (A === d)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = Tt(v, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (A === s)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = l(v), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (A === r) {
        const w = $n(v.getAttribute(r)), y = v.querySelector("[" + n + "]"), T = y ? y.getAttribute(n) : null;
        T && (u(v, T, w), E._render());
      } else A === t && (E.targetId = v.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  K(t, e, _, "ashlar-filter", {
    attributes: m,
    subtreeQuery: "[" + t + "], [" + p + "]",
    onSubtreeChange: function(v, A) {
      if (A.addedNodes.length === 0 && A.removedNodes.length === 0) return;
      let E = null, w = null;
      if (v.hasAttribute(p) ? (w = v, E = v.getAttribute(p) || v.id) : v.hasAttribute(t) && (E = v.getAttribute(t), w = E ? document.getElementById(E) : null), !E || !w) return;
      const y = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let T = 0; T < y.length; T++) {
        const L = y[T][e];
        L && !L._destroyed && !L._delegated && h(L).values.length > 0 && L._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(v) {
        return !!Tt(v, "filter") || !!l(v);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", i = "ashlarSearchControl", c = "data-ashlar-search-items", o = "data-ashlar-search-fields", a = "data-ashlar-search-exclude", d = "data-ashlar-search-hide", s = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const p = {
    "data-ashlar-search": { type: "string", effect: x, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: x, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: x, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, g = Q(p);
  function m(v) {
    const A = Tt(v, "search");
    if (A) return A;
    if (v.id) {
      const E = document.querySelector("[" + n + '="' + v.id + '"]');
      if (E) {
        const w = Tt(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function f(v) {
    const A = Ot(v, "search");
    if (A) return A;
    if (v.id) {
      const E = document.querySelector("[" + n + '="' + v.id + '"]');
      if (E) {
        const w = Ot(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function l(v) {
    return v.matches("input, textarea") ? v : v.querySelector("input, textarea");
  }
  function b(v, A) {
    const E = v.childNodes;
    for (let w = 0; w < E.length; w++) {
      const y = E[w];
      if (y.nodeType === 3) {
        A.push(y.nodeValue);
        continue;
      }
      y.nodeType === 1 && (y.hasAttribute(a) || b(y, A));
    }
  }
  function h(v) {
    if (v._ashlarSearchText !== void 0) return v._ashlarSearchText;
    const A = [];
    b(v, A);
    const E = Ha(A);
    return v._ashlarSearchText = E, E;
  }
  function u(v, A) {
    if (!v.id) return;
    const E = document.querySelectorAll("[" + n + '="' + v.id + '"]');
    for (const w of E) {
      const y = l(w);
      y && y.value !== A && (y.value = A);
    }
  }
  function _(v) {
    this.dom = v, this.term = v.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const A = this;
    return this.nsKey = m(v), this.hashEnabled = !!this.nsKey, this.queryParam = f(v), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ft(function() {
      !A._destroyed && !A._delegated && A._applyDomFilter();
    }), this._onHashChange = function() {
      if (A._destroyed || !A.hashEnabled) return;
      const E = dt(A.nsKey), w = A.dom.getAttribute(t) || "";
      E !== null && E !== w ? A.dom.setAttribute(t, E) : E === null && w !== "" && A.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (A._destroyed || !A.queryEnabled) return;
      const E = Pt(A.queryParam) || "", w = A.dom.getAttribute(t) || "";
      E !== w && A.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), pt(function() {
      if (!A._destroyed) {
        if (A.hashEnabled) {
          const E = dt(A.nsKey);
          if (E !== null && E !== A.term) {
            A.term = E, A.dom.setAttribute(t, E), u(A.dom, E), A._apply();
            return;
          }
        } else if (A.queryEnabled) {
          const E = Pt(A.queryParam);
          if (E !== null && E !== A.term) {
            A.term = E, A.dom.setAttribute(t, E), u(A.dom, E), A._apply();
            return;
          }
        }
        te(A.term) && (u(A.dom, A.term), A._apply());
      }
    }), this;
  }
  _.prototype._apply = function() {
    const v = this.dom, A = te(this.term), E = tn(A);
    this.hashEnabled ? bt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && qe(this.queryParam, this.term ? this.term : null);
    const w = Ua(v.getAttribute(o)), y = V(v, "ashlar-search:change", {
      term: A,
      tokens: E,
      targetId: v.id,
      fields: w
    });
    this._delegated = y.defaultPrevented, !y.defaultPrevented && this._applyDomFilter(E);
  }, _.prototype._applyDomFilter = function(v) {
    const A = this.dom, E = v !== void 0 ? v : tn(te(this.term)), w = A.getAttribute(c), y = w ? A.querySelectorAll(w) : A.children;
    for (let T = 0; T < y.length; T++) {
      const L = y[T];
      if (L.hasAttribute(a)) {
        L.hasAttribute(d) && L.removeAttribute(d);
        continue;
      }
      const C = E.length > 0 && !Br(h(L), E), q = L.hasAttribute(d);
      C && !q ? L.setAttribute(d, "true") : !C && q && L.removeAttribute(d);
    }
  }, _.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(v) {
    if (this.dom = v, $(this, v, g), this.input = l(v), this._attachHandler(), this.input && this.input.value.trim()) {
      const A = this;
      pt(function() {
        const E = document.getElementById(A.targetId);
        E && ((E.getAttribute(t) || "").trim() || A._write(A.input.value));
      });
    }
    return this;
  }
  S.prototype._write = function(v) {
    const A = document.getElementById(this.targetId);
    A && A.getAttribute(t) !== v && A.setAttribute(t, v);
  }, S.prototype._attachHandler = function() {
    if (!this.input) return;
    const v = this;
    this._onInput = function() {
      v._write(v.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, S.prototype.destroy = function() {
    this.dom[i] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[i]);
  };
  function k(v) {
    const A = v.getAttribute("data-ashlar-search-clear-for");
    if (A) {
      const L = document.getElementById(A), C = document.querySelector("[" + n + '="' + A + '"]'), q = C ? l(C) : null;
      return { target: L, input: q };
    }
    const E = v.closest("[" + t + "]");
    if (E) {
      const L = E.id ? document.querySelector("[" + n + '="' + E.id + '"]') : null, C = L ? l(L) : null;
      return { target: E, input: C };
    }
    const w = v.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (w) {
      const L = w.getAttribute("data-ashlar-table-source") || w.getAttribute("data-ashlar-list-source"), C = L ? document.getElementById(L) : null;
      if (C && C.hasAttribute(t)) {
        const q = document.querySelector("[" + n + '="' + L + '"]'), D = q ? l(q) : null;
        return { target: C, input: D };
      }
    }
    const y = v.closest("[" + n + "]");
    if (y) {
      const L = y.getAttribute(n), C = L ? document.getElementById(L) : null, q = l(y);
      return { target: C, input: q };
    }
    const T = v.parentElement;
    if (T) {
      const L = T.querySelector("[" + n + "]");
      if (L) {
        const C = L.getAttribute(n), q = C ? document.getElementById(C) : null, D = l(L);
        return { target: q, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(v) {
    const A = v.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!A) return;
    const E = k(A);
    !E.target && !E.input || (v.preventDefault(), E.input && (E.input.value = "", E.input.focus()), E.target && E.target.setAttribute(t, ""));
  });
  function x(v, A) {
    const E = v[e];
    if (!E || E._destroyed) return;
    if (A === s) {
      E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = m(v), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      return;
    }
    if (A === r) {
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = f(v), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const w = v.getAttribute(t) || "";
    w !== E.term && (E.term = w, u(v, w), E._apply());
  }
  K(t, e, _, "ashlar-search", {
    attributes: p,
    onSubtreeChange: function(v, A) {
      const E = A.target;
      E && E._ashlarSearchText !== void 0 && delete E._ashlarSearchText, E && E.parentElement && E.parentElement._ashlarSearchText !== void 0 && delete E.parentElement._ashlarSearchText;
      const w = v[e];
      if (w && !w._destroyed && !w._delegated && te(w.term) && (A.addedNodes.length > 0 || A.removedNodes.length > 0)) {
        for (let y = 0; y < A.addedNodes.length; y++) {
          const T = A.addedNodes[y];
          T._ashlarSearchText !== void 0 && delete T._ashlarSearchText;
        }
        w._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(v) {
        return !!m(v) || !!f(v);
      }
    }
  }), K(n, i, S, "ashlar-search-control");
})();
function Lt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Li(t) {
  const e = Lt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function xi(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function qi(t, e, n, i) {
  const c = Lt(t);
  if (c === "none") return () => 0;
  const o = c === "desc" ? -1 : 1, a = typeof i == "function" ? i : (d) => d;
  return function(d, s) {
    const r = a(d), p = a(s);
    return xe(r, p, e, n) * o;
  };
}
function Ue(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Ii(t, e) {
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
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", i = "data-ashlar-sort-state", c = "data-ashlar-sort-dir", o = "data-ashlar-hash", a = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(l, b) {
    return l.getAttribute(b) || null;
  }
  const s = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: d, effect: f, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: d, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: f, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: f, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: f, description: "URL query parameter name for sort state persistence" }
  }, r = Q(s), p = /* @__PURE__ */ new WeakMap();
  function g(l, b, h) {
    if (b) {
      const u = l.querySelector('[data-ashlar-field="' + b + '"]');
      return u ? St(u) : "";
    }
    return h != null && l.cells && l.cells[h] ? St(l.cells[h]) : St(l);
  }
  function m(l) {
    this.dom = l, $(this, l, r);
    const b = l.closest("th");
    this.column = !this.field && b ? b.cellIndex : null, this._state = Lt(l.getAttribute(i)), l.hasAttribute(i) || l.setAttribute(i, this._state), this._destroyed = !1, this.nsKey = Tt(l, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = Ot(l, "sort"), this.queryEnabled = !!this.queryParam;
    const h = this;
    this._onClick = function(_) {
      const S = _.target.closest("[" + c + "]");
      if (!S) return;
      const k = Lt(S.getAttribute(c));
      h._apply(k);
    }, l.addEventListener("click", this._onClick), this._onSortChange = function(_) {
      if (h._destroyed || !_.detail) return;
      const S = h._resolveTarget();
      if (!(S && (_.target === S || S.contains(_.target)) || _.detail.targetId && _.detail.targetId === h.targetId)) return;
      if (xi(
        { field: h.field, column: h.column },
        { field: _.detail.field, column: _.detail.column }
      )) {
        const v = Lt(_.detail.direction);
        v && l.getAttribute(i) !== v && (h._state = v, l.setAttribute(i, v), h._updateAriaSort(v));
        return;
      }
      l.getAttribute(i) !== "none" && (h._state = "none", l.setAttribute(i, "none"), h._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (h._destroyed || !h.hashEnabled) return;
      const _ = dt(h.nsKey), S = $e(_);
      if (S)
        h.field !== null && S.fieldOrColumn === h.field || h.column !== null && String(h.column) === S.fieldOrColumn ? h._state !== S.direction && h._apply(S.direction, !0) : h._state !== "none" && (h._state = "none", l.setAttribute(i, "none"), h._updateAriaSort("none"));
      else if (h._state !== "none") {
        h._state = "none", l.setAttribute(i, "none"), h._updateAriaSort("none");
        const k = h._resolveTarget();
        k && (V(k, "ashlar-sort:change", {
          field: h.field,
          column: h.column,
          direction: "none",
          targetId: h.targetId
        }).defaultPrevented || h._defaultSort(k, "none"));
      }
    }, this._onPopState = function() {
      if (h._destroyed || !h.queryEnabled) return;
      const _ = Pt(h.queryParam), S = Xe(), k = Je(_, S);
      if (k)
        h.field !== null && k.fieldOrColumn === h.field || h.column !== null && String(h.column) === k.fieldOrColumn ? h._state !== k.direction && h._apply(k.direction, !0) : h._state !== "none" && (h._state = "none", l.setAttribute(i, "none"), h._updateAriaSort("none"));
      else if (h._state !== "none") {
        h._state = "none", l.setAttribute(i, "none"), h._updateAriaSort("none");
        const x = h._resolveTarget();
        x && (V(x, "ashlar-sort:change", {
          field: h.field,
          column: h.column,
          direction: "none",
          targetId: h.targetId
        }).defaultPrevented || h._defaultSort(x, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let u = !1;
    if (this.hashEnabled) {
      const _ = dt(this.nsKey), S = $e(_);
      S && ((h.field !== null && S.fieldOrColumn === h.field || h.column !== null && String(h.column) === S.fieldOrColumn) && pt(function() {
        h._destroyed || h._apply(S.direction, !0);
      }), u = !0);
    } else if (this.queryEnabled) {
      const _ = Pt(this.queryParam), S = Xe(), k = Je(_, S);
      k && ((h.field !== null && k.fieldOrColumn === h.field || h.column !== null && String(h.column) === k.fieldOrColumn) && pt(function() {
        h._destroyed || h._apply(k.direction, !0);
      }), u = !0);
    }
    if (!u) {
      const _ = Lt(l.getAttribute(i));
      _ && _ !== "none" && pt(function() {
        h._destroyed || h._apply(_, !0);
      });
    }
    return this;
  }
  m.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, m.prototype._updateAriaSort = function(l) {
    const b = this.dom.closest("th");
    b && b.setAttribute("aria-sort", Li(l));
  }, m.prototype._apply = function(l, b) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const k = this.dom.closest("th");
      k && k.cellIndex !== void 0 && (this.column = k.cellIndex);
    }
    const h = Lt(l);
    this._state = h, this.dom.getAttribute(i) !== h && this.dom.setAttribute(i, h), this._updateAriaSort(h);
    const u = this._resolveTarget();
    if (!u) return;
    const _ = {
      field: this.field,
      column: this.column,
      direction: h,
      targetId: this.targetId
    };
    if (!b) {
      if (this.hashEnabled) {
        const k = Dr(this.field !== null ? this.field : this.column, h);
        bt(this.nsKey, k);
      } else if (this.queryEnabled) {
        const k = Mr(this.field !== null ? this.field : this.column, h);
        qe(this.queryParam, k);
      }
    }
    V(u, "ashlar-sort:change", _).defaultPrevented || this._defaultSort(u, h);
  }, m.prototype._defaultSort = function(l, b) {
    const h = Ii(l, this.itemsSelector);
    if (!h.length) return;
    const u = h[0].parentNode, _ = h.filter(function(k) {
      return !Ue(k);
    });
    if (!_.length) return;
    p.has(l) || p.set(l, _.slice());
    let S;
    if (b === "none") {
      const k = p.get(l) || _;
      p.delete(l), S = k.filter(function(x) {
        return x.parentNode === u && !Ue(x);
      });
    } else {
      const k = this.field, x = this.column, v = _.map(function(y) {
        return { el: y, val: g(y, k, x) };
      }), A = Le(v.map(function(y) {
        return y.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base", numeric: !0 }) : null, w = qi(b, A, E, function(y) {
        return y.val;
      });
      v.sort(w), S = v.map(function(y) {
        return y.el;
      });
    }
    Cr(function() {
      const k = document.createDocumentFragment();
      let x = 0;
      for (let v = 0; v < h.length; v++) {
        const A = h[v];
        Ue(A) ? k.appendChild(A) : x < S.length && k.appendChild(S[x++]);
      }
      u.appendChild(k);
    });
  }, m.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function f(l, b) {
    const h = l[e];
    if (!(!h || h._destroyed))
      if (b === n) {
        const u = l.closest("th");
        h.column = !h.field && u ? u.cellIndex : null;
      } else if (b === i) {
        const u = Lt(l.getAttribute(i));
        u !== h._state && h._apply(u);
      } else b === o ? (h.hashEnabled && h._onHashChange && window.removeEventListener("hashchange", h._onHashChange), h.nsKey = Tt(l, "sort"), h.hashEnabled = !!h.nsKey, h.hashEnabled && window.addEventListener("hashchange", h._onHashChange)) : b === a && (h.queryEnabled && h._onPopState && window.removeEventListener("popstate", h._onPopState), h.queryParam = Ot(l, "sort"), h.queryEnabled = !!h.queryParam, h.queryEnabled && window.addEventListener("popstate", h._onPopState));
  }
  K(t, e, m, "ashlar-sort", {
    attributes: s,
    persist: {
      attr: i,
      hashActive: function(l) {
        return !!Tt(l, "sort") || !!Ot(l, "sort");
      }
    }
  });
})();
function Ri(t, e) {
  const n = Array.isArray(t) ? t.length : 0, i = e instanceof Set ? e : new Set(e || []);
  let c = 0;
  if (Array.isArray(t))
    for (let d = 0; d < t.length; d++)
      i.has(t[d]) && c++;
  else
    c = i.size;
  const o = n > 0 && c === n, a = c > 0 && c < n;
  return { totalCount: n, selectedCount: c, isAllSelected: o, isIndeterminate: a };
}
function Qn(t, e, n) {
  const i = new Set(t);
  return e == null || ((n !== void 0 ? n : !i.has(e)) ? i.add(e) : i.delete(e)), i;
}
function He(t, e, n) {
  const i = new Set(t);
  if (!Array.isArray(e)) return i;
  if (n)
    for (let c = 0; c < e.length; c++)
      e[c] != null && i.add(e[c]);
  else
    for (let c = 0; c < e.length; c++)
      i.delete(e[c]);
  return i;
}
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(w) {
    var y;
    (y = w[e]) == null || y._syncSource();
  }
  function d(w) {
    const y = w[e];
    y && (y._selectable ? y._enableSelection() : y._disableSelection());
  }
  function s(w) {
    const y = w[e];
    if (!y || !y.isDataDriven || w.getAttribute("data-ashlar-table-source") !== y._boundSource) return;
    const T = w.hasAttribute("data-ashlar-table-window");
    T && !y._windowed ? (clearTimeout(y._initialRequestTimer), y._queryGen++, y._data = [], y._filteredData = [], y._hasInitialSeed = !1, y._enterWindowedMode(), y._kickWindowInitial()) : !T && y._windowed ? (clearTimeout(y._initialRequestTimer), y._exitWindowedMode()) : T && y._cache.configure({ windowSize: y._windowSize });
  }
  function r(w) {
    const y = w[e];
    !y || !y._windowed || y._cache.configure({ pageSize: y._windowPage });
  }
  function p(w) {
    const y = w[e];
    !y || !y._windowed || y._cache.configure({ threshold: y._windowThreshold });
  }
  function g(w) {
    const y = w[e];
    !y || !y._windowed || !(y._declaredTotal >= 0) || y._cache.setGrandTotal(y._declaredTotal);
  }
  const m = {
    "data-ashlar-table": { prop: "name", type: "string", read: G, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: G, fallback: "", effect: a, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: qt, effect: d, description: "Enables row selection check controls" },
    "data-ashlar-table-sticky": { type: "boolean", fallback: !0, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
    "data-ashlar-table-row": { type: "marker", description: "Table row template element" },
    "data-ashlar-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ashlar-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ashlar-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ashlar-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ashlar-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ashlar-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ashlar-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ashlar-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ashlar-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Rows requested per page in windowed mode" },
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: p, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Declared unfiltered grand total for a windowed table" }
  }, f = Q(m), l = /* @__PURE__ */ Object.create(null);
  function b(w) {
    if (typeof Intl > "u") return null;
    const y = X(w) || "";
    return l[y] ?? (l[y] = new Intl.Collator(y || void 0, { sensitivity: "base" }));
  }
  function h(w, y) {
    if (!w) return;
    if (y == null || isNaN(y)) {
      w.removeAttribute("data-ashlar-value"), "value" in w && w.tagName === "DATA" && (w.value = ""), w.ashlarNumber ? w.ashlarNumber.value = NaN : w.textContent = "";
      return;
    }
    const T = String(y);
    w.setAttribute("data-ashlar-value", T), "value" in w && w.tagName === "DATA" && (w.value = T), w.ashlarNumber ? w.ashlarNumber.value = y : w.textContent = T;
  }
  function u(w, y, T) {
    if (T === null) {
      if (!w.hasAttribute(y)) return;
      w.removeAttribute(y);
    } else {
      if (w.getAttribute(y) === T) return;
      w.setAttribute(y, T);
    }
    y === "value" && "value" in w && (w.value = T === null ? "" : T);
  }
  function _(w) {
    return w.id == null ? null : String(w.id);
  }
  function S(w) {
    const y = [];
    for (let T = w.firstElementChild; T; T = T.nextElementSibling)
      T._ashlarBindings && T._ashlarRecord && y.push(T);
    return y;
  }
  function k(w) {
    const y = jt();
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      L.style.display !== "none" && y.add(_(L._ashlarRecord), L);
    }
    return y;
  }
  function x(w) {
    const y = jt(), T = /* @__PURE__ */ new Map();
    for (let L = w.firstElementChild; L; L = L.nextElementSibling)
      L._ashlarHtml !== void 0 && (L._ashlarHtmlKey !== null ? y.add(L._ashlarHtmlKey, L) : L._ashlarRecord && T.set(L._ashlarRecord, L));
    return { keyed: y, unkeyed: T };
  }
  function v(w) {
    const y = document.createElement("tbody");
    return y.innerHTML = w.html, y.firstElementChild;
  }
  function A(w) {
    const y = document.createElement("tr");
    y.className = "ashlar-table__spacer", y.setAttribute("aria-hidden", "true");
    const T = document.createElement("td");
    return T.setAttribute("colspan", w), T.style.padding = "0", T.style.border = "none", y.appendChild(T), y;
  }
  function E(w) {
    this.dom = w, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, w, f), this.table = w.querySelector("table"), this.tbody = w.querySelector("[data-ashlar-table-body]") || w.querySelector("tbody"), this.thead = w.querySelector("thead");
    const y = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = y ? Array.from(y.querySelectorAll("th")) : [], this._totalSpan = w.querySelector("[data-ashlar-table-total]"), this._filteredSpan = w.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== w ? this._filteredSpan.parentElement : null), this._selectedSpan = w.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== w ? this._selectedSpan.parentElement : null), this._loadingIndicator = w.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && ct(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = w.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const T = this;
    return this._onSetSearch = function(L) {
      const C = (L.detail && L.detail.query != null ? L.detail.query : L.detail && L.detail.term != null ? L.detail.term : "").trim();
      if (T.isDataDriven)
        T.currentSearch = C, I(w, "ashlar-table:search", {
          table: T.name,
          query: T.currentSearch
        }), T._requestData();
      else {
        const q = C.toLowerCase();
        if (q === T._searchTerm) return;
        T._searchTerm = q, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), I(w, "ashlar-table:filter", {
          term: T._searchTerm,
          matched: T._filteredData.length,
          total: T._data.length
        });
      }
    }, w.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(L) {
      L.preventDefault(), T._onSetSearch(L);
    }, w.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      T.isDataDriven ? (T.currentFilters = {}, T.currentSearch = "", I(w, "ashlar-table:clear-filters", { table: T.name }), T._requestData()) : (T._searchTerm = "", T._columnFilters = {}, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), I(w, "ashlar-table:filter", {
        term: "",
        matched: T._filteredData.length,
        total: T._data.length
      }));
    }, w.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      T._selectableActive && (T.selectedIds = He(T.selectedIds, Array.from(T.selectedIds), !1), T.selectedCount = 0, T._restoreSelection(), T._updateFooter(), I(w, "ashlar-table:select", { table: T.name, selectedIds: T.selectedIds, count: 0 }));
    }, w.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(w) {
    const y = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const C = L.detail || {};
      if (T.getAttribute("data-ashlar-table-source") !== y._boundSource || zt(y, C)) return;
      const q = C.data || [], D = C.total != null ? C.total : q.length;
      if (y._hasInitialSeed && !y.isLoaded && q.length === 0 && D === 0)
        return;
      const O = typeof C.search == "string" ? C.search : y.currentSearch;
      if (y._windowed) {
        y._cache.ingest(C) && (y._resultSearch = O, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !0));
        return;
      }
      y._resultSearch = O, y._data = q, y._lastTotal = D, y._lastFiltered = C.filtered != null ? C.filtered : y._data.length, y.totalCount = y._lastTotal, y.visibleCount = y._lastFiltered, y.isLoaded = !0, y._initialLoaded = !0, y._hasInitialSeed = !1, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !0), y._vStart = -1, y._vEnd = -1, y._applyFilterAndSort(), y._render(), y._updateFooter(), I(T, "ashlar-table:rendered", {
        table: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      });
    }, T.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (T.getAttribute("data-ashlar-table-source") !== y._boundSource || zt(y, L.detail)) return;
      const C = !!(L.detail && L.detail.loading);
      C && y._windowed && y._initialLoaded || (T.classList.toggle("ashlar-table--loading", C), T.setAttribute("aria-busy", C ? "true" : "false"), C && !y._initialLoaded && (y.isLoaded = !1, y._showLoadingState()), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !(C && y._initialLoaded)));
    }, T.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      y._windowed && y._cache.revalidate();
    }, T.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(L) {
      T.getAttribute("data-ashlar-table-source") !== y._boundSource || zt(y, L.detail) || y._windowed && y._cache.release(L.detail && L.detail.offset);
    }, T.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      y._windowed && y._requestData();
    }, T.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), y.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, y._requestData());
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(L) {
      if (L.target.closest("[data-ashlar-table-row-select]") || L.target.closest("[data-ashlar-table-row-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const C = L.target.closest("[data-ashlar-table-row]");
      if (!C) return;
      const q = C.getAttribute("data-ashlar-table-row-id"), D = C._ashlarRecord || {};
      I(T, "ashlar-table:row-click", {
        table: y.name,
        id: q,
        record: D
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(L) {
      const C = L.target.closest("[data-ashlar-table-row-action]");
      if (!C) return;
      const q = C.closest("[data-ashlar-table-row]");
      if (!q) return;
      const D = C.getAttribute("data-ashlar-table-row-action"), O = q.getAttribute("data-ashlar-table-row-id"), F = q._ashlarRecord || {};
      I(T, "ashlar-table:row-action", {
        table: y.name,
        id: O,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), w && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), T.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!y.dom[e] || !document.contains(y.dom) || T.getAttribute("data-ashlar-table-source") !== y._boundSource)) {
        if (y._windowed) {
          y._kickWindowInitial();
          return;
        }
        I(T, "ashlar-table:request-data", {
          queryGen: y._queryGen,
          table: y.name,
          sort: y.currentSort,
          filters: y.currentFilters,
          search: y.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      y.tbody.rows.length > 0 && (y._emptyTbodyObserver.disconnect(), y._emptyTbodyObserver = null, y._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(L) {
      if (!L.detail || L.detail.column == null && L.detail.field == null) return;
      L.preventDefault();
      const C = L.detail.direction === "none" ? null : L.detail.direction;
      let q = L.detail.column;
      if (q == null && L.detail.field != null) {
        for (let D = 0; D < y.ths.length; D++)
          if (y.ths[D].getAttribute("data-ashlar-table-col") === L.detail.field) {
            q = D;
            break;
          }
      }
      y._sortCol = C === null || q == null ? -1 : q, y._sortDir = C, y._applyFilterAndSort(), y._vStart = -1, y._vEnd = -1, y._render(), I(T, "ashlar-table:sorted", {
        column: q,
        direction: L.detail.direction,
        matched: y._filteredData.length,
        total: y._data.length
      });
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const C = L.detail.key, q = L.detail.values || [];
      if (C) {
        if (q.length === 0)
          delete y._columnFilters[C];
        else {
          const D = [];
          for (let O = 0; O < q.length; O++)
            D.push(q[O].toLowerCase());
          y._columnFilters[C] = D;
        }
        y._applyFilterAndSort(), y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), I(T, "ashlar-table:filter", {
          term: y._searchTerm,
          matched: y._filteredData.length,
          total: y._data.length
        });
      }
    }, T.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype._syncSource = function() {
    const w = this.dom.getAttribute("data-ashlar-table-source");
    w !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(y) {
      return y.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = w, this.isDataDriven = w !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), ct(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && At(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, E.prototype._parseRows = function() {
    const w = this.tbody.rows, y = this.ths;
    this._data = [], w.length > 0 && (this._rowHeight = w[0].offsetHeight || 40), this._lockColumnWidths();
    for (let T = 0; T < w.length; T++) {
      const L = w[T], C = [], q = [], D = [];
      for (let H = 0; H < L.cells.length; H++) {
        const U = L.cells[H], W = U.textContent.trim();
        C[H] = St(U), q[H] = W.toLowerCase(), U.querySelector("[data-ashlar-table-row-action]") || D.push(W.toLowerCase());
      }
      let O = null;
      if (this.isDataDriven) {
        O = {};
        const H = L.getAttribute("data-ashlar-table-row-id");
        H != null && (O.id = H);
        for (let U = 0; U < y.length; U++) {
          const W = y[U].getAttribute("data-ashlar-table-col");
          if (W) {
            const J = U;
            if (J < L.cells.length) {
              const Y = L.cells[J];
              O[W] = St(Y);
            }
          }
        }
      }
      const F = {};
      for (let H = 0; H < L.attributes.length; H++) {
        const U = L.attributes[H];
        if (U.name.startsWith("data-") && !U.name.startsWith("data-ashlar-")) {
          const W = U.name.slice(5);
          W && (F[W] = U.value.toLowerCase());
        }
      }
      const P = {
        values: C,
        rawTexts: q,
        attrs: F,
        searchText: D.join(" "),
        id: this.isDataDriven && O ? O.id : void 0,
        ...O,
        el: L,
        html: L.outerHTML
      };
      L._ashlarRecord = P, this._data.push(P);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), I(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const w = this._data || [], y = this._searchTerm, T = y ? y.split(/\s+/).filter(Boolean) : [], L = this._columnFilters || {}, C = Object.keys(L), q = C.length > 0, D = {};
    if (q)
      for (let O = 0; O < C.length; O++) {
        const F = C[O];
        let P = -1;
        for (let H = 0; H < this.ths.length; H++) {
          const U = this.ths[H];
          if ((U.getAttribute("data-ashlar-table-filter-col") || U.getAttribute("data-ashlar-filter-col") || U.getAttribute("data-ashlar-filter-key") || U.getAttribute("data-ashlar-table-col")) === F) {
            P = H;
            break;
          }
        }
        D[F] = P;
      }
    if (T.length === 0 && !q ? this._filteredData = w.slice() : this._filteredData = w.filter(function(O) {
      if (T.length > 0) {
        for (let F = 0; F < T.length; F++)
          if (!O.searchText || O.searchText.indexOf(T[F]) === -1) return !1;
      }
      if (q)
        for (let F = 0; F < C.length; F++) {
          const P = C[F], H = L[P];
          if (!H || H.length === 0) continue;
          const U = D[P];
          let W = !1;
          if (U !== -1) {
            const J = O.rawTexts && O.rawTexts[U] != null ? O.rawTexts[U] : "", Y = O.values && O.values[U] != null ? String(O.values[U]).toLowerCase() : "";
            (H.indexOf(J) !== -1 || H.indexOf(Y) !== -1) && (W = !0);
          }
          if (!W && O.attrs && O.attrs[P] !== void 0 && H.indexOf(O.attrs[P]) !== -1 && (W = !0), !W) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = b(this.dom), H = this._filteredData.map(function(W) {
        return W.values ? W.values[O] : void 0;
      }), U = Le(H);
      this._filteredData.sort(function(W, J) {
        const Y = W.values ? W.values[O] : void 0, ot = J.values ? J.values[O] : void 0;
        return xe(Y, ot, U, P) * F;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, E.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const w = this.table.querySelector(":scope > colgroup");
    if (w) {
      this._colgroup = w;
      return;
    }
    if (getComputedStyle(this.table).tableLayout === "fixed" || this.ths.length && !this.ths[0].offsetWidth) return;
    const y = this.dom ? this.dom.clientWidth : 0, T = this.ths.map(function(D) {
      return D.offsetWidth;
    }), L = T.reduce(function(D, O) {
      return D + O;
    }, 0), C = y > 0 && L > 0 && L <= y + 1, q = document.createElement("colgroup");
    this.ths.forEach(function(D, O) {
      const F = document.createElement("col");
      F.style.width = C ? (T[O] / L * 100).toFixed(3) + "%" : T[O] + "px", q.appendChild(F);
    }), this.table.insertBefore(q, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = q, this._colgroupOwned = !0;
  }, E.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const w = this._lastTotal, y = this.visibleCount;
        if (w === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || y === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > Se ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const w = this._filteredData.length;
        w === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : w > Se ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this, y = this.table && this.table.parentElement || this.tbody, T = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || T.length > 0 && !T[0].html && !T[0].el) {
      const L = this._rowsFor(T);
      Te(y, function() {
        At(w.tbody, L);
      }), this._selectable && this._updateSelectAll();
    } else {
      const L = [];
      for (let C = 0; C < T.length; C++) {
        const q = T[C].el || v(T[C]);
        q && (T[C].el = q, q._ashlarRecord = T[C], L.push(q));
      }
      Te(y, function() {
        At(w.tbody, L);
      }), this._selectable && this._restoreSelection();
    }
  }, E.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const w = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let y = null;
        this.isDataDriven && this._data.length > 0 && (y = this._buildRow(this._data[0])), y && this.tbody && (this.tbody.appendChild(y), this._rowHeight = y.offsetHeight || 40, y.remove());
      }
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = Ir({
      host: this.dom,
      body: this.tbody,
      from: this.table.parentElement,
      onFrame: function() {
        w._windowed ? w._renderWindowed() : w._renderVirtual();
      },
      // A lock deferred while the header row had no box happens here, before the re-measure.
      onResize: function() {
        w._lockColumnWidths(), w._vResized = !0;
      }
    });
  }, E.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null);
  }, E.prototype._compileRowBindings = function(w) {
    const y = [], T = Array.from(w.querySelectorAll("[data-ashlar-table-cell-attr]"));
    w.hasAttribute("data-ashlar-table-cell-attr") && T.push(w);
    for (let L = 0; L < T.length; L++) {
      const C = T[L].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let q = 0; q < C.length; q++) {
        const D = C[q].trim().split(":");
        if (D.length !== 2) continue;
        const O = D[1].trim(), F = T[L].getAttribute(O);
        y.push({ el: T[L], field: D[0].trim(), attr: O, base: F, last: F });
      }
    }
    return w._ashlarBindings = { tokens: pr(w), cellAttrs: y }, w._ashlarBindings;
  }, E.prototype._hasRowTemplate = function() {
    const w = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(w + ", template[data-ashlar-table-row]") || document.querySelector(w));
  }, E.prototype._cloneRow = function() {
    let w = at(this.dom, this.name + "-row", "ashlar-table");
    if (!w) {
      const T = this.dom.querySelector("template[data-ashlar-table-row]");
      T && (w = document.importNode(T.content, !0));
    }
    const y = w ? w.querySelector("[data-ashlar-table-row]") || w.firstElementChild : null;
    return y && this._compileRowBindings(y), y;
  }, E.prototype._createTemplateRow = function() {
    const w = this._cloneRow();
    return !w && xt(this.dom) && console.warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), w;
  }, E.prototype._updateRow = function(w, y) {
    y && (w._ashlarBindings || this._compileRowBindings(w), this._bindRow(w, y));
  }, E.prototype._bindRow = function(w, y) {
    w._ashlarRecord = y;
    const T = w._ashlarBindings;
    if (T) {
      We(T.tokens, y);
      for (let C = 0; C < T.cellAttrs.length; C++) {
        const q = T.cellAttrs[C], D = y[q.field], O = D == null ? q.base : String(D);
        O !== q.last && (q.last = O, u(q.el, q.attr, O));
      }
      if (T.tokens.texts.length === 0 && T.tokens.attrs.length === 0) {
        T.columns ?? (T.columns = this.ths.flatMap(function(C, q) {
          const D = C.getAttribute("data-ashlar-table-col"), O = w.cells[q];
          return D && O ? [{ field: D, cell: O, initial: Array.from(O.childNodes, function(F) {
            return F.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const C of T.columns) {
          const q = y[C.field], D = q == null ? null : String(q);
          D !== C.last && (C.last = D, D !== null ? C.cell.textContent = D : C.cell.replaceChildren(...C.initial.map(function(O) {
            return O.cloneNode(!0);
          })));
        }
      }
    }
    const L = y.id == null ? null : String(y.id);
    if (u(w, "data-ashlar-table-row-id", L), this._selectable) {
      const C = L !== null && this.selectedIds.has(L);
      w.classList.toggle("ashlar-row-selected", C);
      const q = w.querySelector("[data-ashlar-table-row-select]");
      q && q.checked !== C && (q.checked = C);
    }
  }, E.prototype._ensureSpacers = function(w) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(w) && (this._topTd.setAttribute("colspan", w), this._bottomTd.setAttribute("colspan", w));
      return;
    }
    this._topSpacer = A(w), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = A(w), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(w, y) {
    this._topTd.style.height = w > 0 ? w + "px" : "0px", this._topSpacer.style.display = w > 0 ? "" : "none", this._bottomTd.style.height = y > 0 ? y + "px" : "0px", this._bottomSpacer.style.display = y > 0 ? "" : "none";
  }, E.prototype._growPool = function(w) {
    for (; this._rowPool.length < w; ) {
      const y = this._createTemplateRow();
      if (!y) break;
      this._rowPool.push(y), this.tbody.insertBefore(y, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(w, y, T) {
    const L = Math.min(T, w.length - y), C = S(this.tbody), q = k(C), D = [], O = [], F = /* @__PURE__ */ new Set();
    for (let W = 0; W < L; W++) {
      const J = _(w[y + W]);
      D.push(J);
      const Y = q.take(J);
      Y && F.add(Y), O.push(Y);
    }
    ve("ashlar-table", this.name, D, this.tbody);
    const P = C.filter(function(W) {
      return !F.has(W);
    });
    let H = 0;
    const U = [];
    for (let W = 0; W < L; W++) {
      const J = O[W] || P[H++] || this._createTemplateRow();
      if (!J) break;
      U.push(J);
    }
    this._rowPool = U, At(this.tbody, [this._topSpacer].concat(U, [this._bottomSpacer]));
  }, E.prototype._showServerRows = function(w) {
    const y = new Map(this._rowPool.map(function(T) {
      return [T._ashlarRecord, T];
    }));
    this._rowPool = w.map(function(T) {
      const L = T.el || y.get(T) || v(T);
      return L && (T.el = L, L._ashlarRecord = T), L;
    }).filter(Boolean), At(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(w) {
    const y = this._rowPool, T = Math.abs(w);
    if (!(T === 0 || T >= y.length))
      if (w > 0) {
        const L = y.splice(0, T);
        for (let C = 0; C < T; C++) this.tbody.insertBefore(L[C], this._bottomSpacer);
        y.push(...L);
      } else {
        const L = y.splice(y.length - T, T), C = y[0];
        for (let q = 0; q < T; q++) this.tbody.insertBefore(L[q], C);
        y.unshift(...L);
      }
  }, E.prototype._renderVirtual = function() {
    const w = this._filteredData, y = w.length;
    if (!this._rowHeight || !y) return;
    const T = this._scroll.metrics();
    let L = T.offset;
    if (this._vResized) {
      this._vResized = !1;
      const Y = this._vEnd - this._vStart, ot = this._rowPool && this._rowPool[Y - 1], ut = ot ? (ot.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / Y : 0;
      ut && ut !== this._rowHeight && (this._rowHeight = ut, this._vStart = -1, this._vTop > 0 && (L = this._vTop * ut));
    }
    const C = this._rowHeight;
    this._vTop = L / C;
    const q = Ge(L, T.height, C, y), D = q.start, O = q.end;
    if (D === this._vStart && O === this._vEnd) return;
    const F = this._vStart, P = F >= 0;
    this._vStart = D, this._vEnd = O;
    const H = this.ths.length || 1, U = O - D;
    this._ensureSpacers(H), this._rowPool || (this._rowPool = []);
    const W = this._hasInitialSeed, J = !W && !this._hasRowTemplate();
    if (W)
      this._showServerRows(w.slice(D, O)), this._setSpacers(q.topPadding, q.bottomPadding);
    else if (J)
      this._setSpacers(q.topPadding, q.bottomPadding), this._rowPool = this._rowsFor(w.slice(D, O), H), At(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      P ? (this._growPool(U), this._shiftRowPool(D - F)) : this._assignPool(w, D, U), this._setSpacers(q.topPadding, q.bottomPadding);
      for (let Y = 0; Y < this._rowPool.length; Y++) {
        const ot = this._rowPool[Y], ut = D + Y;
        if (Y < U && ut < y) {
          ot.style.display && (ot.style.display = "");
          const ce = w[ut];
          if (P && ot._ashlarRecord === ce) continue;
          this._updateRow(ot, ce);
        } else ot.style.display !== "none" && (ot.style.display = "none");
      }
    }
    this._selectable && (W ? this._restoreSelection() : this._updateSelectAll()), L !== T.offset && this._scroll.scrollBy(L - T.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let y = null, T = at(this.dom, this.name + "-loading", "ashlar-table") || at(this.dom, "table-loading", "ashlar-table");
    if (!T) {
      const L = this.dom.querySelector("template[data-ashlar-table-loading]");
      L && (T = document.importNode(L.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        y = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(w)), L.appendChild(T);
        const C = document.createElement("tr");
        C.appendChild(L), y = C;
      }
    y ? (y.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(y)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let y = null, T = null;
    if (this.isDataDriven) {
      const L = this._lastTotal != null ? this._lastTotal : this._data.length, q = this.visibleCount === 0 && L > 0, D = q ? this.name + "-empty-filtered" : this.name + "-empty";
      if (T = at(this.dom, D, "ashlar-table") || at(this.dom, q ? "table-empty-filtered" : "table-empty", "ashlar-table"), !T) {
        const O = this.dom.querySelector("template[data-ashlar-table-empty]");
        if (O) {
          const F = q ? "search" : "initial", P = O.content.querySelector('[data-ashlar-table-empty-when="' + F + '"]') || O.content.firstElementChild;
          P && (T = document.importNode(P, !0));
        }
      }
    } else if (T = at(this.dom, this.name + "-empty", "ashlar-table") || at(this.dom, "table-empty", "ashlar-table"), !T) {
      const L = this.dom.querySelector("template[data-ashlar-table-empty]");
      L && (T = document.importNode(L.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        y = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(w)), L.appendChild(T);
        const C = document.createElement("tr");
        C.appendChild(L), y = C;
      }
    y ? (y.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(y)) : this.tbody.replaceChildren(), I(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._markHtmlRow = function(w, y) {
    if (w._ashlarRecord = y, y.id != null && u(w, "data-ashlar-table-row-id", String(y.id)), this._selectable) {
      const T = w.getAttribute("data-ashlar-table-row-id"), L = T !== null && this.selectedIds.has(T);
      w.classList.toggle("ashlar-row-selected", L);
      const C = w.querySelector("[data-ashlar-table-row-select]");
      C && C.checked !== L && (C.checked = L);
    }
  }, E.prototype._buildRow = function(w) {
    if (this._hasRowTemplate()) {
      const y = this._cloneRow();
      if (y)
        return this._bindRow(y, w), y;
    }
    if (w && w.html) {
      const y = v(w);
      return y && (y._ashlarHtml = w.html, y._ashlarHtmlKey = Ae(w, "data-ashlar-table-row-id"), this._markHtmlRow(y, w)), y;
    }
    return xt(this.dom) && console.warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, E.prototype._rowsFor = function(w, y) {
    const T = this._hasRowTemplate(), L = T ? k(S(this.tbody)) : null, C = T ? null : x(this.tbody), q = [], D = [];
    let O = !1;
    for (let F = 0; F < w.length; F++) {
      const P = w[F];
      if (P === null) {
        D.push(this._buildPlaceholderRow(y));
        continue;
      }
      if (T) {
        const H = _(P);
        q.push(H);
        let U = L.take(H);
        U ? this._bindRow(U, P) : U = this._buildRow(P), U && D.push(U);
      } else if (P && P.html) {
        const H = Ae(P, "data-ashlar-table-row-id");
        q.push(H);
        let U = null;
        if (H !== null) {
          const W = C.keyed.take(H);
          W && W._ashlarHtml === P.html && (U = W);
        } else {
          const W = C.unkeyed.get(P);
          W && W._ashlarHtml === P.html && (C.unkeyed.delete(P), U = W);
        }
        U || (U = v(P), U && (U._ashlarHtml = P.html, U._ashlarHtmlKey = H)), U && (this._markHtmlRow(U, P), D.push(U));
      } else O || (O = !0, xt(this.dom) && console.warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return ve("ashlar-table", this.name, q, this.tbody), D;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    sr(this, "ashlar-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const w = this, y = this.dom;
    this._onCacheChange = function() {
      w._cache !== T || y.getAttribute("data-ashlar-table-source") !== w._boundSource || (w.totalCount = w._cache.grandTotal, w.visibleCount = w._cache.logicalTotal, w._lastTotal = w._cache.grandTotal, w.isLoaded = !0, w._initialLoaded = !0, w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), I(y, "ashlar-table:rendered", {
        table: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      }));
    }, this._renderBatch = Ft(this._onCacheChange);
    const T = this._cache = Lr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, C, q) {
        y.getAttribute("data-ashlar-table-source") === w._boundSource && I(y, "ashlar-table:request-data", {
          table: w.name,
          sort: L.sort,
          filters: L.filters,
          search: L.search,
          offset: C,
          limit: q,
          queryGen: w._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && ct(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, E.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const w = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: w, filtered: w });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, E.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Wt(this._authoredVisibility, this._selectAllCheckbox);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const w = this._cache.peek(), y = w ? this._buildRow(w) : null;
    if (!y || !this.tbody) return 0;
    this.tbody.appendChild(y);
    const T = y.offsetHeight || 40;
    return y.remove(), T;
  }, E.prototype._buildPlaceholderRow = function(w) {
    const y = document.createElement("tr");
    y.className = "ashlar-table__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._rowHeight + "px";
    const T = document.createElement("td");
    return T.setAttribute("colspan", w), y.appendChild(T), y;
  }, E.prototype._renderWindowed = function() {
    const w = this._cache;
    if (this.isLoaded && w.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const D = this._measureWindowedRow();
      D && D !== this._rowHeight && (this._rowHeight = D, this._vStart = -1);
    }
    const y = w.logicalTotal;
    if (!this._rowHeight || !y) return;
    const T = this._scroll.metrics(), L = Ge(T.offset, T.height, this._rowHeight, y);
    if (L.start === this._vStart && L.end === this._vEnd) return;
    this._vStart = L.start, this._vEnd = L.end;
    const C = this.ths.length || 1, q = [];
    for (let D = L.start; D < L.end; D++) q.push(w.has(D) ? w.get(D) : null);
    this._ensureSpacers(C), this._setSpacers(L.topPadding, L.bottomPadding), At(this.tbody, [this._topSpacer].concat(this._rowsFor(q, C), [this._bottomSpacer])), this._lockColumnWidths(), w.ensure(L.start, L.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ashlar-table-row]"), y = [];
    for (let L = 0; L < w.length; L++) {
      const C = w[L].getAttribute("data-ashlar-table-row-id");
      C != null && y.push(C);
    }
    const T = Ri(y, this.selectedIds);
    this._selectAllCheckbox.checked = T.isAllSelected, this._selectAllCheckbox.indeterminate = T.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let y = 0; y < w.length; y++) {
      const T = w[y].getAttribute("data-ashlar-table-row-id"), L = T != null && this.selectedIds.has(T);
      w[y].classList.toggle("ashlar-row-selected", L);
      const C = w[y].querySelector("[data-ashlar-table-row-select]");
      C && (C.checked = L);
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
    const w = this;
    if (this._onSelectionChange = function(y) {
      const T = y.target.closest("[data-ashlar-table-row-select]");
      if (!T) return;
      const L = T.closest("[data-ashlar-table-row]");
      if (!L) return;
      const C = L.getAttribute("data-ashlar-table-row-id");
      if (C == null) {
        T.checked = !1;
        return;
      }
      w.selectedIds = Qn(w.selectedIds, C, T.checked), L.classList.toggle("ashlar-row-selected", T.checked), w.selectedCount = w.selectedIds.size, w._updateSelectAll(), w._updateFooter(), I(w.dom, "ashlar-table:select", {
        table: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const y = document.createElement("input");
      y.type = "checkbox";
      const T = w.dom.querySelector('[data-ashlar-table-dict="select-all"]'), L = w.dom.getAttribute("data-ashlar-table-select-all-label") || (T ? T.textContent.trim() : null) || "Select all";
      y.setAttribute("aria-label", L), this._selectAllCheckbox.appendChild(y), this._selectAllCheckbox = y, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const y = w._selectAllCheckbox.checked, T = w.tbody ? w.tbody.querySelectorAll("[data-ashlar-table-row]") : [], L = [];
      for (let C = 0; C < T.length; C++) {
        const q = T[C].getAttribute("data-ashlar-table-row-id"), D = T[C].querySelector("[data-ashlar-table-row-select]");
        q != null && (L.push(q), T[C].classList.toggle("ashlar-row-selected", y), D && (D.checked = y));
      }
      w.selectedIds = He(w.selectedIds, L, y), w.selectedCount = w.selectedIds.size, I(w.dom, "ashlar-table:select-all", {
        table: w.name,
        selected: y
      }), I(w.dom, "ashlar-table:select", {
        table: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedCount
      }), w._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ct(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const y = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let T = 0; T < y.length; T++) {
        const L = y[T].querySelector("[data-ashlar-table-row-select]"), C = y[T].getAttribute("data-ashlar-table-row-id");
        L && L.checked && C != null && (w.selectedIds = Qn(w.selectedIds, C, !0), y[T].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Wt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = He(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let y = 0; y < w.length; y++) {
          w[y].classList.remove("ashlar-row-selected");
          const T = w[y].querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      for (let w = 0; w < this._data.length; w++) {
        const y = this._data[w] && this._data[w].el;
        if (y) {
          y.classList.remove("ashlar-row-selected");
          const T = y.querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, E.prototype._updateFooter = function() {
    let w = 0, y = 0;
    this.isDataDriven ? (w = this._lastTotal != null ? this._lastTotal : this._data.length, y = this.visibleCount) : (w = this._data.length, y = this._filteredData.length);
    const T = y < w;
    if (this._totalSpan && h(this._totalSpan, w), this._filteredSpan && h(this._filteredSpan, T ? y : null), this._filteredWrap && ct(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      h(this._selectedSpan, L > 0 ? L : null), this._selectedWrap && ct(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const w = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), w && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const y of Array.from(this._authoredVisibility.keys())) Wt(this._authoredVisibility, y);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, K(t, e, E, "ashlar-table", {
    attributes: m
  });
})();
(function() {
  const t = "data-ashlar-table-coordinator", e = "ashlarTableCoordinator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(g) {
    if (g.key !== "/" || g.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const m = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!m) return;
    const f = m.tagName === "INPUT" || m.tagName === "TEXTAREA" ? m : m.querySelector('input[type="search"], input[type="text"], input');
    f && (g.preventDefault(), f.focus());
  });
  function i(g) {
    return !(g.hasAttribute("data-ashlar-search-hide") || g.hasAttribute("data-ashlar-filter-hide") || g.hidden || g.classList && g.classList.contains("hidden") || g.style && g.style.display === "none");
  }
  function c(g) {
    if (g._emptyEl) return g._emptyEl;
    const m = g.dom.querySelector("template[data-ashlar-table-empty]");
    if (!m) return null;
    const f = m.content.firstElementChild;
    if (!f) return null;
    const l = document.importNode(f, !0);
    l.setAttribute("data-ashlar-table-empty", ""), l.classList.add("hidden"), l.hidden = !0;
    const b = g.dom.querySelector("table");
    return b ? ((b.closest(".table-container") || b).insertAdjacentElement("afterend", l), g._emptyEl = l, l) : null;
  }
  function o(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const l = c(g);
    if (!l) return;
    const b = m.querySelectorAll("tbody tr");
    let h = !1;
    for (let _ = 0; _ < b.length; _++) {
      const S = b[_];
      if (!S.hasAttribute("data-ashlar-table-empty") && i(S)) {
        h = !0;
        break;
      }
    }
    b.length > 0 && !h ? (l.classList.remove("hidden"), l.hidden = !1) : (l.classList.add("hidden"), l.hidden = !0);
  }
  function a(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const l = m.querySelector("tbody") || m, b = new MutationObserver(function() {
      o(g);
    });
    b.observe(l, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), g._emptyObserver = b, o(g);
  }
  function d(g) {
    return this.dom = g, this._emptyEl = null, this._emptyObserver = null, p(this), a(this), this;
  }
  function s(g, m) {
    const f = m ? '[data-ashlar-search-for="' + m + '"]' : "[data-ashlar-search-for]", l = g.querySelector(f) || document.querySelector(f);
    return l ? l.tagName === "INPUT" || l.tagName === "TEXTAREA" ? l : l.querySelector("input, textarea") : null;
  }
  function r(g, m) {
    if (m) {
      const l = g.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (l.length > 0) return l;
      const b = document.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (b.length > 0) return b;
    }
    const f = g.querySelectorAll("[data-ashlar-filter]");
    return f.length > 0 ? f : document.querySelectorAll("[data-ashlar-filter]");
  }
  function p(g) {
    const m = g.dom;
    function f(l) {
      const b = l.target;
      if (b && b.hasAttribute && (b.hasAttribute("data-ashlar-table") || b.tagName === "TABLE")) return b;
      const h = l.detail && l.detail.targetId || b && b.id;
      if (!h) return null;
      const u = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(h) : h.replace(/(["\\])/g, "\\$1");
      return m.querySelector('[data-ashlar-table-source="' + u + '"]') || m.querySelector('[data-ashlar-table="' + u + '"]') || (m.id === h ? m : null) || document.getElementById(h);
    }
    g._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ashlar-table never sets this class itself.
      filter: function(l) {
        if (!l.detail) return;
        const b = f(l);
        if (!b) return;
        const h = l.detail.key, u = l.detail.values || [], _ = b.querySelectorAll("th");
        for (let S = 0; S < _.length; S++)
          if ((_[S].getAttribute("data-ashlar-table-filter-col") || _[S].getAttribute("data-ashlar-filter-col") || _[S].getAttribute("data-ashlar-filter-key") || _[S].getAttribute("data-ashlar-field")) === h) {
            const x = _[S].querySelector("[data-ashlar-table-col-filter]");
            x && x.classList.toggle("ashlar-filter-active", u.length > 0);
            break;
          }
        o(g);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(l) {
        const b = l.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!b) return;
        const h = b.closest("[data-ashlar-table], table") || m.querySelector("[data-ashlar-table], table");
        if (!h) return;
        const u = h.ashlarTable && h.ashlarTable.name || h.id, _ = h.querySelectorAll("th");
        for (let A = 0; A < _.length; A++) {
          const E = _[A].querySelector("[data-ashlar-table-col-filter]");
          E && E.classList.remove("ashlar-filter-active");
        }
        const S = h.getAttribute("data-ashlar-table-source") || h.id, k = S ? document.getElementById(S) || m.querySelector('[data-ashlar-data-coordinator="' + S + '"]') : null;
        if (k && k.hasAttribute("data-ashlar-search"))
          k.setAttribute("data-ashlar-search", "");
        else {
          const A = s(m, S);
          A && A.value !== "" && (A.value = "", A.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const x = k && k.hasAttribute("data-ashlar-data-coordinator") ? k : k && k.closest ? k.closest("[data-ashlar-data-coordinator]") : null;
        x && x.getAttribute("data-ashlar-data-coordinator-search") && x.setAttribute("data-ashlar-data-coordinator-search", "");
        const v = r(m, S);
        for (let A = 0; A < v.length; A++) {
          const E = v[A].querySelector("[data-ashlar-filter-reset]");
          if (!E) continue;
          const w = v[A].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!E.checked || w) && (E.checked = !0, E.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        h.ashlarTable && !h.hasAttribute("data-ashlar-table-source") && I(h, "ashlar-table:request-clear-filters", { table: u }), o(g);
      }
    }, m.addEventListener("ashlar-filter:change", g._handlers.filter), m.addEventListener("click", g._handlers.clear);
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, K(t, e, d, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(v) {
    var A;
    (A = v[e]) == null || A._syncSource();
  }
  function d(v) {
    const A = v[e];
    A && (A._selectable ? A._enableSelection() : A._disableSelection());
  }
  function s(v) {
    const A = v[e];
    if (!A || !A.isDataDriven || v.getAttribute("data-ashlar-list-source") !== A._boundSource) return;
    const E = v.hasAttribute("data-ashlar-list-window");
    E && !A._windowed ? (A._queryGen++, A._data = [], A._filteredData = [], A._hasInitialSeed = !1, A._enterWindowedMode(), A._kickWindowInitial()) : !E && A._windowed ? A._exitWindowedMode() : E && A._windowed && A._cache.configure({ windowSize: A._windowSize });
  }
  function r(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ pageSize: A._windowPage });
  }
  function p(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ threshold: A._windowThreshold });
  }
  function g(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || !(A._declaredTotal >= 0) || A._cache.setGrandTotal(A._declaredTotal);
  }
  const m = {
    "data-ashlar-list": { prop: "name", type: "string", read: G, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: G, fallback: "", effect: a, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: qt, effect: d, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: p, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, f = Q(m);
  function l(v, A) {
    if (v == null || isNaN(v)) return "";
    try {
      return new Intl.NumberFormat(X(A)).format(v);
    } catch {
      return String(v);
    }
  }
  function b(v) {
    if (!v) return 0;
    const A = getComputedStyle(v), E = parseFloat(A.marginTop) || 0, w = parseFloat(A.marginBottom) || 0;
    return v.offsetHeight + E + w;
  }
  function h(v) {
    return Array.from(v.children).filter((A) => A.tagName === "TEMPLATE");
  }
  function u(v) {
    return Array.from(v.children).filter((A) => A.tagName !== "TEMPLATE" && !A.classList.contains("ashlar-list__spacer"));
  }
  function _(v) {
    return v.id == null ? null : String(v.id);
  }
  function S(v, A) {
    let E = null;
    for (const w in A)
      (!(w in v) || v[w] !== A[w]) && (E || (E = {}), E[w] = A[w]);
    for (const w in v)
      if (!(w in A) || A[w] === void 0 && v[w] !== void 0) return !1;
    return E;
  }
  function k(v, A) {
    if (!v || !A || typeof A != "object") return !1;
    for (const E in A)
      if (E !== "html" && A[E] != null != (v[E] != null))
        return !1;
    for (const E in v)
      if (E !== "html" && A[E] != null != (v[E] != null))
        return !1;
    return !0;
  }
  function x(v) {
    this.dom = v, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, v, f), this.tbody = v.querySelector("[data-ashlar-list-body]") || v, this._boundSource = v.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = v.querySelector("[data-ashlar-list-total]"), this._filteredSpan = v.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const A = this;
    return this._onSetSearch = function(E) {
      const w = (E.detail && E.detail.query != null ? E.detail.query : E.detail && E.detail.term != null ? E.detail.term : "").trim();
      if (A.isDataDriven)
        A.currentSearch = w, I(v, "ashlar-list:search", {
          list: A.name,
          query: A.currentSearch
        }), A._requestData();
      else {
        const y = w.toLowerCase();
        if (y === A._searchTerm) return;
        A._searchTerm = y, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), I(v, "ashlar-list:filter", {
          term: A._searchTerm,
          matched: A._filteredData.length,
          total: A._data.length
        });
      }
    }, v.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(E) {
      E.preventDefault(), A._onSetSearch(E);
    }, v.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      A.isDataDriven ? (A.currentFilters = {}, A.currentSearch = "", I(v, "ashlar-list:clear-filters", { list: A.name }), A._requestData()) : (A._searchTerm = "", A._filters = {}, A._sortField = null, A._sortDir = null, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), I(v, "ashlar-list:filter", {
        term: "",
        matched: A._filteredData.length,
        total: A._data.length
      }));
    }, v.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      A._selectableActive && (A.selectedIds.clear(), A._restoreSelection(), A._updateFooter(), I(v, "ashlar-list:select", { list: A.name, selectedIds: A.selectedIds, count: 0 }));
    }, v.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = u(this.tbody)), this._bindSourceMode(!0), this;
  }
  x.prototype._bindSourceMode = function(v) {
    const A = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(w) {
      const y = w.detail || {};
      if (E.getAttribute("data-ashlar-list-source") !== A._boundSource || zt(A, y)) return;
      const T = y.data || [], L = y.total != null ? y.total : T.length;
      if (A._hasInitialSeed && !A.isLoaded && T.length === 0 && L === 0)
        return;
      const C = typeof y.search == "string" ? y.search : A.currentSearch;
      if (A._windowed) {
        A._cache.ingest(y) && (A._resultSearch = C, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"));
        return;
      }
      A._resultSearch = C, A._data = T, A._lastTotal = L, A._lastFiltered = y.filtered != null ? y.filtered : A._data.length, A.totalCount = A._lastTotal, A.visibleCount = A._lastFiltered, A.isLoaded = !0, A._initialLoaded = !0, A._hasInitialSeed = !1, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"), A._vStart = -1, A._vEnd = -1, A._applyFilterAndSort(), A._render(), A._updateFooter(), I(E, "ashlar-list:rendered", {
        list: A.name,
        total: A.totalCount,
        visible: A.visibleCount
      });
    }, E.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(w) {
      if (E.getAttribute("data-ashlar-list-source") !== A._boundSource || zt(A, w.detail)) return;
      const y = !!(w.detail && w.detail.loading);
      y && A._windowed && A._initialLoaded || (E.classList.toggle("ashlar-list--loading", y), E.setAttribute("aria-busy", y ? "true" : "false"), y && !A._initialLoaded && (A.isLoaded = !1));
    }, E.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(w) {
      E.getAttribute("data-ashlar-list-source") !== A._boundSource || zt(A, w.detail) || !A._windowed || !A._cache || A._cache.release(w.detail && w.detail.offset);
    }, E.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !A._windowed || !A._cache || A._cache.revalidate();
    }, E.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !A._windowed || !A._cache || A._requestData();
    }, E.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(w) {
      !w.detail || w.detail.field == null || (w.preventDefault(), A.currentSort = w.detail.direction === "none" ? null : { field: w.detail.field, direction: w.detail.direction }, A._requestData());
    }, E.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(w) {
      if (w.target.closest("[data-ashlar-item-select]") || w.target.closest("[data-ashlar-item-action]") || w.target.closest("a") || w.target.closest("button") || w.ctrlKey || w.metaKey || w.button === 1) return;
      const y = w.target.closest("[data-ashlar-item]");
      if (!y) return;
      const T = y.getAttribute("data-ashlar-item-id"), L = y._ashlarRecord || {};
      I(E, "ashlar-list:item-click", {
        list: A.name,
        id: T,
        record: L
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(w) {
      const y = w.target.closest("[data-ashlar-item-action]");
      if (!y) return;
      const T = y.closest("[data-ashlar-item]");
      if (!T) return;
      const L = y.getAttribute("data-ashlar-item-action"), C = T.getAttribute("data-ashlar-item-id"), q = T._ashlarRecord || {};
      I(E, "ashlar-list:item-action", {
        list: A.name,
        id: C,
        action: L,
        record: q
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), v && u(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : I(E, "ashlar-list:request-data", {
      queryGen: A._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, u(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      u(A.tbody).length > 0 && (A._emptyObserver.disconnect(), A._emptyObserver = null, A._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(w) {
      if (w.preventDefault(), !w.detail) return;
      const y = w.detail.key, T = w.detail.values || [];
      if (y) {
        if (T.length === 0)
          delete A._filters[y];
        else {
          const L = [];
          for (let C = 0; C < T.length; C++)
            L.push(T[C].toLowerCase());
          A._filters[y] = L;
        }
        A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), I(E, "ashlar-list:filter", {
          term: A._searchTerm,
          matched: A._filteredData.length,
          total: A._data.length
        });
      }
    }, E.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(w) {
      if (!w.detail || w.detail.field == null) return;
      w.preventDefault();
      const y = w.detail.direction === "none" ? null : w.detail.direction;
      A._sortField = y === null ? null : w.detail.field, A._sortDir = y, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), I(E, "ashlar-list:sorted", {
        field: A._sortField,
        direction: w.detail && w.detail.direction,
        matched: A._filteredData.length,
        total: A._data.length
      });
    }, E.addEventListener("ashlar-sort:change", this._onSort));
  }, x.prototype._syncSource = function() {
    const v = this.dom.getAttribute("data-ashlar-list-source");
    v !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(A) {
      return A.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = v, this.isDataDriven = v !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, x.prototype._parseChildren = function() {
    const v = u(this.tbody);
    this._data = [], v.length > 0 && (this._itemHeight = b(v[0]) || 50);
    for (let A = 0; A < v.length; A++) {
      const E = v[A], w = E.getAttribute("data-ashlar-item-id") || E.getAttribute("id"), y = E.textContent.trim().toLowerCase();
      let T = null;
      if (this.isDataDriven) {
        T = {}, w != null && (T.id = w);
        const D = E.querySelectorAll("[data-ashlar-list-field]");
        for (let O = 0; O < D.length; O++) {
          const F = D[O], P = F.getAttribute("data-ashlar-list-field");
          P && (T[P] = St(F));
        }
      }
      const L = {}, C = E.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let D = 0; D < C.length; D++) {
        const O = C[D], F = O.getAttribute("data-ashlar-list-field") || O.getAttribute("data-ashlar-field");
        F && (L[F] = St(O));
      }
      for (let D = 0; D < E.attributes.length; D++) {
        const O = E.attributes[D];
        if (O.name.startsWith("data-") && !O.name.startsWith("data-ashlar-")) {
          const F = O.name.slice(5);
          F && (L[F] = O.value);
        }
      }
      const q = {
        id: w,
        searchText: y,
        fields: L,
        ...T || {},
        el: E,
        html: E.outerHTML
      };
      E._ashlarRecord = q, this._data.push(q);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), I(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, x.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const v = this._searchTerm, A = v ? v.split(/\s+/).filter(Boolean) : [], E = this._filters || {}, w = Object.keys(E).length > 0;
      if (A.length === 0 && !w ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(y) {
        if (A.length > 0 && !A.every(function(L) {
          return y.searchText && y.searchText.indexOf(L) !== -1;
        }))
          return !1;
        if (w)
          for (const T in E) {
            const L = E[T];
            if (L && L.length > 0) {
              const C = y.fields && y.fields[T] !== void 0 ? y.fields[T] : y[T] !== void 0 ? y[T] : null, q = C != null ? String(C).toLowerCase() : "";
              if (L.indexOf(q) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const y = this._sortField, T = this._sortDir === "desc" ? -1 : 1, L = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base" }) : null, C = this._filteredData.map(function(D) {
          return D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y];
        }), q = Le(C);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y], P = O.fields && O.fields[y] !== void 0 ? O.fields[y] : O[y];
          return xe(F, P, q, L) * T;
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
        this._filteredData.length > Se ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > Se ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, x.prototype._renderAll = function() {
    const v = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const A = this._itemsFor(this._filteredData);
      Te(this.tbody, function() {
        v._mount(A, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const A = this._filteredData, E = [];
      for (let w = 0; w < A.length; w++) {
        const y = A[w].el || this._parseHtmlItem(A[w].html);
        y && (A[w].el = y, y._ashlarRecord = A[w], E.push(y));
      }
      Te(this.tbody, function() {
        v._mount(E, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, x.prototype._spacer = function(v, A) {
    if (A <= 0) return null;
    let E = this[v];
    return E || (E = this[v] = document.createElement(this.isUl ? "li" : "div"), E.className = "ashlar-list__spacer", E.setAttribute("aria-hidden", "true")), E.style.height = A + "px", E;
  }, x.prototype._mount = function(v, A, E) {
    const w = h(this.tbody), y = this._spacer("_spacerTop", A), T = this._spacer("_spacerBottom", E);
    y && w.push(y);
    for (let L = 0; L < v.length; L++) w.push(v[L]);
    T && w.push(T), At(this.tbody, w);
  }, x.prototype._readGridLayout = function() {
    const v = getComputedStyle(this.tbody), A = v.gridTemplateColumns;
    let E = 1;
    if (A && A !== "none") {
      const y = A.trim().split(/\s+/).filter(Boolean);
      y.length > 0 && (E = y.length);
    }
    const w = parseFloat(v.rowGap);
    return { columns: E, rowGap: isNaN(w) ? 0 : w };
  }, x.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let v = this.tbody.querySelector("[data-ashlar-item]");
      if (v) {
        this._itemHeight = b(v) || 50;
        return;
      }
      const A = this._windowed ? this._cache.peek() : this._data[0];
      A ? v = this._buildItem(A) : this._windowed && (v = this._buildPlaceholderItem()), v && (this._mount([v], 0, 0), this._itemHeight = b(v) || 50, this._mount([], 0, 0));
    } else {
      const v = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      v && (this._itemHeight = b(v) || 50);
    }
  }, x.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const v = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = Ir({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        v._windowed ? v._renderWindowed() : v._renderVirtual();
      },
      onResize: function() {
        v._itemHeight = 0, v._measureItemHeight(), v._vStart = -1, v._vEnd = -1;
      }
    });
  }, x.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, x.prototype._nextWindow = function(v) {
    const A = this._scroll.metrics(), E = this._readGridLayout(), w = Ge(A.offset, A.height, this._itemHeight + E.rowGap, v, xr, E.columns);
    return w.start === this._vStart && w.end === this._vEnd ? null : (this._vStart = w.start, this._vEnd = w.end, w);
  }, x.prototype._renderVirtual = function() {
    const v = this._filteredData;
    if (!this._itemHeight || !v.length) return;
    const A = this._nextWindow(v.length);
    if (A)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(v.slice(A.start, A.end)), A.topPadding, A.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const E = [];
        for (let w = A.start; w < A.end; w++) {
          const y = v[w].el || this._parseHtmlItem(v[w].html);
          y && (v[w].el = y, y._ashlarRecord = v[w], E.push(y));
        }
        this._mount(E, A.topPadding, A.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, x.prototype._buildPlaceholderItem = function() {
    const v = document.createElement(this.isUl ? "li" : "div");
    return v.className = "ashlar-list__placeholder", v.setAttribute("aria-hidden", "true"), v.style.height = this._itemHeight + "px", v;
  }, x.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const v = this._nextWindow(this._cache.logicalTotal);
    if (!v) return;
    const A = [];
    for (let E = v.start; E < v.end; E++) A.push(this._cache.has(E) ? this._cache.get(E) : null);
    this._mount(this._itemsFor(A), v.topPadding, v.bottomPadding), this._cache.ensure(v.start, v.end);
  }, x.prototype._showEmptyState = function() {
    let v = null;
    if (this.isDataDriven) {
      const A = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount === 0 && A > 0, y = w ? this.name + "-empty-filtered" : this.name + "-empty";
      if (v = at(this.dom, y, "ashlar-list"), !v) {
        const T = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (T) {
          const L = w ? "search" : "initial", C = T.content.querySelector(`[data-ashlar-empty-when="${L}"]`) || T.content.firstElementChild;
          C && (v = document.importNode(C, !0));
        }
      }
    } else {
      const A = this.dom.querySelector(`template[${n}]`);
      if (A) {
        const E = A.content.firstElementChild;
        E && (v = document.importNode(E, !0));
      }
    }
    if (v)
      if (v.tagName === "LI" || v.tagName === "TR")
        this._mount([v], 0, 0);
      else {
        const A = document.createElement(this.isUl ? "li" : "div");
        A.appendChild(v), this._mount([A], 0, 0);
      }
    else
      this._mount([], 0, 0);
    I(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, x.prototype._hasRowTemplate = function() {
    const v = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(v + ", template[data-ashlar-item]") || document.querySelector(v));
  }, x.prototype._parseHtmlItem = function(v) {
    if (!v) return null;
    const A = document.createElement(this.isUl ? "ul" : "div");
    return A.innerHTML = v, A.firstElementChild;
  }, x.prototype._itemsFor = function(v) {
    const A = this._hasRowTemplate(), E = jt(), w = jt(), y = /* @__PURE__ */ new Map(), T = jt();
    for (let q = this.tbody.firstElementChild; q; q = q.nextElementSibling)
      q._ashlarTokens ? E.add(_(q._ashlarSeen), q) : q._ashlarHtml !== void 0 ? q._ashlarHtmlKey !== null ? w.add(q._ashlarHtmlKey, q) : q._ashlarRecord && y.set(q._ashlarRecord, q) : q._ashlarGenerated && T.add(_(q._ashlarSeen), q);
    const L = [], C = [];
    for (let q = 0; q < v.length; q++) {
      const D = v[q];
      if (D === null) {
        C.push(this._buildPlaceholderItem());
        continue;
      }
      if (A) {
        const O = _(D);
        L.push(O);
        const F = E.take(O), P = F && this._reuseItem(F, D) || this._buildTemplateItem(D);
        P && C.push(P);
      } else if (D && D.html) {
        const O = Ae(D, "data-ashlar-item-id");
        L.push(O);
        let F = null;
        if (O !== null) {
          const P = w.take(O);
          P && P._ashlarHtml === D.html && (F = P);
        } else {
          const P = y.get(D);
          P && P._ashlarHtml === D.html && (y.delete(D), F = P);
        }
        F || (F = this._parseHtmlItem(D.html), F && (F._ashlarHtml = D.html, F._ashlarHtmlKey = O)), F && (this._markHtmlItem(F, D), C.push(F));
      } else {
        const O = _(D);
        L.push(O);
        const F = T.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && C.push(P);
      }
    }
    return ve("ashlar-list", this.name, L, this.tbody), C;
  }, x.prototype._reuseItem = function(v, A) {
    const E = S(v._ashlarSeen, A);
    return E === !1 ? null : (E !== null && (We(v._ashlarTokens, A), st(v, E)), this._markItem(v, A), v);
  }, x.prototype._reuseGeneratedItem = function(v, A) {
    if (!k(v._ashlarSeen, A)) return null;
    const E = S(v._ashlarSeen, A);
    return E === !1 ? null : (E !== null && st(v, E), this._markItem(v, A), v);
  }, x.prototype._buildTemplateItem = function(v) {
    let A = at(this.dom, this.name + "-row", "ashlar-list");
    if (!A) {
      const w = this.dom.querySelector("template[data-ashlar-item]");
      w && (A = document.importNode(w.content, !0));
    }
    const E = A ? A.querySelector("[data-ashlar-item]") || A.firstElementChild : null;
    return E ? (E._ashlarTokens = pr(E), We(E._ashlarTokens, v), st(E, v), this._markItem(E, v), E) : null;
  }, x.prototype._buildGeneratedItem = function(v) {
    const A = document.createElement(this.isUl ? "li" : "div");
    if (A.setAttribute("data-ashlar-item", ""), A._ashlarGenerated = !0, v && typeof v == "object") {
      for (const E in v)
        if (E !== "html" && v[E] != null) {
          const w = document.createElement("span");
          w.setAttribute("data-ashlar-field", E), w.textContent = String(v[E]), A.appendChild(w);
        }
    }
    return this._markItem(A, v), A;
  }, x.prototype._buildItem = function(v) {
    if (this._hasRowTemplate()) {
      const A = this._buildTemplateItem(v);
      if (A) return A;
    }
    if (v && v.html) {
      const A = this._parseHtmlItem(v.html);
      return A && (A._ashlarHtml = v.html, A._ashlarHtmlKey = Ae(v, "data-ashlar-item-id"), this._markHtmlItem(A, v)), A;
    }
    return this._buildGeneratedItem(v);
  }, x.prototype._markItem = function(v, A) {
    v._ashlarRecord = A, (v._ashlarTokens || v._ashlarGenerated) && (v._ashlarSeen = Object.assign({}, A));
    const E = _(A);
    if (E === null ? v.removeAttribute("data-ashlar-item-id") : v.getAttribute("data-ashlar-item-id") !== E && v.setAttribute("data-ashlar-item-id", E), this._selectable) {
      const w = E !== null && this.selectedIds.has(E);
      v.classList.toggle("ashlar-item-selected", w);
      const y = v.querySelector("[data-ashlar-item-select]");
      y && y.checked !== w && (y.checked = w);
    }
  }, x.prototype._markHtmlItem = function(v, A) {
    if (v._ashlarRecord = A, A.id != null) {
      const E = String(A.id);
      v.getAttribute("data-ashlar-item-id") !== E && v.setAttribute("data-ashlar-item-id", E);
    }
    if (this._selectable) {
      const E = v.getAttribute("data-ashlar-item-id"), w = E !== null && this.selectedIds.has(E);
      v.classList.toggle("ashlar-item-selected", w);
      const y = v.querySelector("[data-ashlar-item-select]");
      y && y.checked !== w && (y.checked = w);
    }
  }, x.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let A = 0; A < v.length; A++) {
      const E = v[A].getAttribute("data-ashlar-item-id"), w = E != null && this.selectedIds.has(String(E));
      v[A].classList.toggle("ashlar-item-selected", w);
      const y = v[A].querySelector("[data-ashlar-item-select]");
      y && (y.checked = w);
    }
    this._updateSelectAll();
  }, x.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const v = this;
    this._onSelectionChange = function(A) {
      const E = A.target.closest("[data-ashlar-item-select]");
      if (!E) return;
      const w = E.closest("[data-ashlar-item]");
      if (!w) return;
      const y = w.getAttribute("data-ashlar-item-id");
      if (y == null) {
        E.checked = !1;
        return;
      }
      E.checked ? (v.selectedIds.add(String(y)), w.classList.add("ashlar-item-selected")) : (v.selectedIds.delete(String(y)), w.classList.remove("ashlar-item-selected")), v._updateSelectAll(), v._updateFooter(), I(v.dom, "ashlar-list:select", {
        list: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const A = v._selectAllCheckbox.checked, E = v.tbody.querySelectorAll("[data-ashlar-item]");
      for (let w = 0; w < E.length; w++) {
        const y = E[w], T = y.getAttribute("data-ashlar-item-id"), L = y.querySelector("[data-ashlar-item-select]");
        T != null && (A ? (v.selectedIds.add(String(T)), y.classList.add("ashlar-item-selected")) : (v.selectedIds.delete(String(T)), y.classList.remove("ashlar-item-selected")), L && (L.checked = A));
      }
      I(v.dom, "ashlar-list:select-all", { list: v.name, selected: A }), I(v.dom, "ashlar-list:select", {
        list: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedIds.size
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ct(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, x.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Wt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const v = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let A = 0; A < v.length; A++) {
          v[A].classList.remove("ashlar-item-selected");
          const E = v[A].querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      for (let v = 0; v < this._data.length; v++) {
        const A = this._data[v] && this._data[v].el;
        if (A) {
          A.classList.remove("ashlar-item-selected");
          const E = A.querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, x.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-item]");
    let A = !0, E = !1;
    for (let w = 0; w < v.length; w++) {
      const y = v[w].getAttribute("data-ashlar-item-id");
      if (y != null && (E = !0, !this.selectedIds.has(y))) {
        A = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = E && A;
  }, x.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    sr(this, "ashlar-list:request-data", "list");
  }, x.prototype._enterWindowedMode = function() {
    const v = this, A = this.dom;
    this._onCacheChange = function() {
      v._cache !== E || A.getAttribute("data-ashlar-list-source") !== v._boundSource || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._initialLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), I(A, "ashlar-list:rendered", {
        list: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = Ft(this._onCacheChange);
    const E = this._cache = Lr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(w, y, T) {
        A.getAttribute("data-ashlar-list-source") === v._boundSource && I(A, "ashlar-list:request-data", {
          list: v.name,
          sort: w.sort,
          filters: w.filters,
          search: w.search,
          offset: y,
          limit: T,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && ct(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, x.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const v = this._declaredTotal, A = v > 0 ? v : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: A,
        filtered: A
      });
    } else
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, x.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Wt(this._authoredVisibility, this._selectAllCheckbox);
  }, x.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, x.prototype._updateFooter = function() {
    let v = 0, A = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, A = this.visibleCount) : (v = this._data.length, A = this._filteredData.length);
    const E = A < v;
    if (this._totalSpan && (this._totalSpan.textContent = l(v, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? l(A, this.dom) : ""), this._filteredWrap && ct(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const w = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = w > 0 ? l(w, this.dom) : "", this._selectedWrap && ct(this._authoredVisibility, this._selectedWrap, w === 0);
    }
  }, x.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, x.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const A of Array.from(this._authoredVisibility.keys())) Wt(this._authoredVisibility, A);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, K(t, e, x, "ashlar-list", {
    attributes: m
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(m) {
    const f = m[e];
    f && g.call(f);
  }
  const i = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, c = "http://www.w3.org/2000/svg", o = 36, a = 16, d = 2 * Math.PI * a;
  function s(m) {
    return this.dom = m, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, p.call(this), g.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(m, f) {
    const l = document.createElementNS(c, m);
    for (const [b, h] of Object.entries(f))
      l.setAttribute(b, h);
    return l;
  }
  function p() {
    this.svg = r("svg", {
      viewBox: "0 0 " + o + " " + o,
      width: o,
      height: o
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: o / 2,
      cy: o / 2,
      r: a,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: o / 2,
      cy: o / 2,
      r: a,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": d,
      "stroke-dashoffset": d,
      transform: "rotate(-90 " + o / 2 + " " + o / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function g() {
    const m = this.dom.getAttribute("data-ashlar-circular-progress"), f = this.dom.getAttribute("data-ashlar-circular-progress-max"), l = Pr(m, f || 100), b = d - l.percentage / 100 * d;
    this.progressCircle.setAttribute("stroke-dashoffset", b);
    const h = this.dom.getAttribute("data-ashlar-circular-progress-label"), u = h !== null ? h : Math.round(l.percentage) + "%";
    this.labelEl.textContent = u, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(l.min)), this.dom.setAttribute("aria-valuemax", String(l.max)), this.dom.setAttribute("aria-valuenow", String(l.clampedValue)), this.dom.setAttribute("aria-valuetext", u), I(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: l.value,
      max: l.max,
      percentage: l.percentage
    });
  }
  K(t, e, s, "ashlar-circular-progress", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-sortable": { effect: o, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function c(a) {
    this.dom = a, this.isEnabled = a.getAttribute(t) !== "disabled", this._dragging = null, a.setAttribute("aria-roledescription", "sortable list");
    const d = this;
    return this._onPointerDown = function(s) {
      d.isEnabled && d._handlePointerDown(s);
    }, a.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(s) {
      const r = s.target.closest("[" + n + "]");
      !r || !a.contains(r) || (s.preventDefault(), s.stopPropagation());
    }, a.addEventListener("click", this._onHandleClick, !0), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, c.prototype._handlePointerDown = function(a) {
    let d = a.target.closest("[" + n + "]"), s;
    if (d) {
      for (s = d; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (s = a.target; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
      d = s;
    }
    const p = Array.from(this.dom.children).indexOf(s);
    if (V(this.dom, "ashlar-sortable:before-drag", {
      item: s,
      index: p
    }).defaultPrevented) return;
    a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation(), d.setPointerCapture(a.pointerId), this._dragging = s, s.classList.add("ashlar-sortable--dragging"), s.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), I(this.dom, "ashlar-sortable:drag-start", {
      item: s,
      index: p
    });
    const m = this;
    let f = null, l = null;
    const b = function(u) {
      l = u, !f && (f = requestAnimationFrame(function() {
        f = null, l && m._handlePointerMove(l);
      }));
    }, h = function(u) {
      f && (cancelAnimationFrame(f), f = null), m._handlePointerEnd(u), d.removeEventListener("pointermove", b), d.removeEventListener("pointerup", h), d.removeEventListener("pointercancel", h);
    };
    d.addEventListener("pointermove", b), d.addEventListener("pointerup", h), d.addEventListener("pointercancel", h);
  }, c.prototype._handlePointerMove = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const d = Array.from(this.dom.children), s = this._dragging;
    let r = null, p = null;
    for (let g = 0; g < d.length; g++) {
      const m = d[g];
      if (m === s) continue;
      const f = m.getBoundingClientRect(), l = f.top + f.height / 2;
      if (a.clientY >= f.top && a.clientY < l) {
        r = m, p = "before";
        break;
      } else if (a.clientY >= l && a.clientY <= f.bottom) {
        r = m, p = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === p)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = p;
      for (let g = 0; g < d.length; g++) {
        const m = d[g];
        m !== r && (m.classList.contains("ashlar-sortable--drop-before") && m.classList.remove("ashlar-sortable--drop-before"), m.classList.contains("ashlar-sortable--drop-after") && m.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const g = p === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", m = p === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(m) && r.classList.remove(m), r.classList.contains(g) || r.classList.add(g);
      }
    }
  }, c.prototype._handlePointerEnd = function(a) {
    if (!this._dragging) return;
    a && (a.preventDefault(), a.stopPropagation(), a.stopImmediatePropagation());
    const d = this._dragging, s = Array.from(this.dom.children), r = s.indexOf(d);
    let p = null, g = null;
    for (const m of s) {
      if (m.classList.contains("ashlar-sortable--drop-before")) {
        p = m, g = "before";
        break;
      }
      if (m.classList.contains("ashlar-sortable--drop-after")) {
        p = m, g = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const m of s)
      m.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (d.classList.remove("ashlar-sortable--dragging"), d.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), p && p !== d) {
      g === "before" ? this.dom.insertBefore(d, p) : this.dom.insertBefore(d, p.nextElementSibling);
      const f = Array.from(this.dom.children).indexOf(d);
      I(this.dom, "ashlar-sortable:reordered", {
        item: d,
        oldIndex: r,
        newIndex: f
      });
    }
    this._dragging = null;
  };
  function o(a) {
    const d = a[e];
    if (!d) return;
    const s = a.getAttribute(t) !== "disabled";
    s !== d.isEnabled && (d.isEnabled = s, I(a, s ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: a }));
  }
  K(t, e, c, "ashlar-sortable", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", i = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: d, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function o(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = a(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const p of [this.available, this.selected])
      for (const g of p.children)
        this._initial.push(g);
    return this.sync(), this._form = r.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, o.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, o.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, o.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let g = 0; g < r.length; g++)
      this._initial.includes(r[g]) || this._initial.push(r[g]);
    let p = 0;
    for (let g = 0; g < this._initial.length; g++) {
      const m = this._initial[g];
      if (!m.isConnected) continue;
      const f = m.querySelector('input[type="checkbox"]');
      if (!f) continue;
      let l;
      f.checked ? this.max === null || p < this.max ? (l = this.selected, p++) : (f.checked = !1, l = this.available) : l = this.available, l.appendChild(m);
    }
  }, o.prototype._onFormReset = function(r) {
    const p = this;
    setTimeout(function() {
      p._destroyed || r.defaultPrevented || p.sync();
    }, 0);
  }, o.prototype._onChange = function(r) {
    const p = r.target.closest('input[type="checkbox"]');
    if (!p) return;
    const g = p.closest("li");
    if (!g) return;
    const m = g.parentElement;
    if (m !== this.available && m !== this.selected) return;
    if (!this.isEnabled) {
      p.checked = !p.checked;
      return;
    }
    const f = p.checked ? this.selected : this.available;
    if (m === f) return;
    if (f === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      p.checked = !p.checked, I(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: g,
        checkbox: p,
        count: this.selected.children.length
      });
      return;
    }
    const l = { item: g, from: m, to: f, checkbox: p };
    if (V(this.dom, "ashlar-picklist:before-move", l).defaultPrevented) {
      p.checked = !p.checked;
      return;
    }
    const b = document.activeElement === p;
    f.appendChild(g), b && p.focus(), I(this.dom, "ashlar-picklist:move", l);
  };
  function a(r) {
    const p = r.getAttribute(i);
    if (p === null || p === "") return null;
    const g = parseInt(p, 10);
    return isNaN(g) || g < 0 ? null : g;
  }
  function d(r) {
    const p = r[e];
    if (!p) return;
    const g = r.getAttribute(t) !== "disabled";
    g !== p.isEnabled && (p.isEnabled = g, I(r, g ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function s(r) {
    const p = r[e];
    p && (p.max = a(r));
  }
  K(t, e, o, "ashlar-picklist", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", i = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function o(g, m, f) {
    return g.getAttribute(m) || f;
  }
  function a(g, m, f) {
    const l = parseFloat(g.getAttribute(m));
    return isNaN(l) || l <= 0 ? f : l;
  }
  function d(g) {
    const m = document.createElement("span");
    return m.setAttribute(i, ""), m.setAttribute("role", "alert"), m.textContent = g, m;
  }
  const s = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: o, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: a, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (g, m) => g.getAttribute(m) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Q(s);
  function p(g) {
    this.dom = g, $(this, g, r), this.revertTimer = null, this._submitted = !1, this.idleEl = g.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = g.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : g.textContent.trim();
    const m = this;
    return this._onClick = function(f) {
      if (!Nt(f))
        if (!m.confirming)
          f.preventDefault(), f.stopImmediatePropagation(), m._enterConfirm();
        else {
          if (m._submitted) return;
          m._submitted = !0, m._reset();
        }
    }, g.addEventListener("click", this._onClick), this;
  }
  p.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const g = this.activeEl ? this.activeEl.textContent.trim() : "";
      g && (this.dom.setAttribute("aria-label", g), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const g = this.dom.querySelector("svg.ashlar-icon use");
      g && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = g.getAttribute("href"), g.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(d(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), I(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, p.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const g = this, m = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      g._reset();
    }, m);
  }, p.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const g = this.dom.querySelector("svg.ashlar-icon use");
      g && this.originalIconHref && g.setAttribute("href", this.originalIconHref);
      const m = this.dom.querySelector("[" + i + "]");
      m && m.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, p.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, K(t, e, p, "ashlar-confirm", {
    attributes: s
  });
})();
function Xn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function me(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function Di(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let i = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(i) && i < n && (i = n), { min: n, max: i };
}
function Jn(t, e) {
  return t < e;
}
function Yn(t, e) {
  return t > e;
}
function Oi(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const c = /\[(\d+)\]/g;
    for (let o = 0; o < t.length; o++) {
      const a = t[o];
      if (typeof a != "string") continue;
      c.lastIndex = 0;
      let d;
      for (; (d = c.exec(a)) !== null; ) {
        const s = parseInt(d[1], 10);
        s > n && (n = s);
      }
    }
  }
  const i = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, i) : i;
}
function Mi(t) {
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
function Ni(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let i = e.length - 1; i >= 0; i--) {
    const c = e[i].slice(1, -1);
    if (c !== "" && !/^\d+$/.test(c))
      return c;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Fi(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const i = "[" + e + "]", c = t.indexOf(i);
  return c === -1 ? t : t.slice(0, c) + "[" + n + "]" + t.slice(c + i.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", i = "data-ashlar-repeater-item", c = "data-ashlar-repeater-add", o = "data-ashlar-repeater-add-for", a = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: g, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: g, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, s = Q(d), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function p(m) {
    this.dom = m, $(this, m, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const f = this;
    return this._onClick = function(l) {
      if (Nt(l)) return;
      const b = l.target.closest("[" + c + "]");
      if (b && f._ownsElement(b)) {
        if (b.disabled) return;
        l.preventDefault(), f.add(null, { focus: !0 });
        return;
      }
      const h = l.target.closest("[" + a + "]");
      if (h && f._ownsElement(h)) {
        if (h.disabled) return;
        l.preventDefault();
        const u = f._resolveItemFromDescendant(h);
        u && f.remove(u, { focusNeighbor: !0 });
      }
    }, m.addEventListener("click", this._onClick), this._onRequestAdd = function(l) {
      if (l.target !== f.dom) return;
      const b = l.detail || {};
      f.add(b.values !== void 0 ? b.values : null, {
        focus: !!b.focus
      });
    }, this._onRequestRemove = function(l) {
      if (l.target !== f.dom || !l.detail) return;
      const b = l.detail.item !== void 0 ? l.detail.item : l.detail.index;
      b != null && f.remove(b, { focusNeighbor: !!l.detail.focusNeighbor });
    }, m.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), m.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(l) {
      l.target === f.listEl && (f.reindex && f._reindexItems(), f._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(l) {
      if (l.target === f.dom) {
        f._handleFill(l.detail);
        return;
      }
      f._form && l.target === f._form && !f.dom.hasAttribute("data-ashlar-fillable") && f._handleFill(l.detail);
    }, m.addEventListener("ashlar-fill", this._onFill), this._form = m.closest("form"), this._form && this._form !== m && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(p.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(p.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), p.prototype._ownsElement = function(m) {
    return !!m && m.closest("[" + t + "]") === this.dom;
  }, p.prototype._getBounds = function() {
    return Di(this._minRaw, this._maxRaw);
  }, p.prototype._resolveList = function() {
    const m = this.dom.querySelectorAll("[" + n + "]");
    for (let f = 0; f < m.length; f++)
      if (this._ownsElement(m[f])) return m[f];
    return this.dom;
  }, p.prototype._getItems = function() {
    const m = this.listEl.children, f = [], l = this.listEl === this.dom;
    for (let b = 0; b < m.length; b++) {
      const h = m[b];
      h.tagName !== "TEMPLATE" && (l && !h.hasAttribute(i) || f.push(h));
    }
    return f;
  }, p.prototype._resolveItemFromDescendant = function(m) {
    let f = m;
    for (; f && f.parentElement !== this.listEl; )
      f = f.parentElement;
    return !f || f.parentElement !== this.listEl || f.tagName === "TEMPLATE" || this.listEl === this.dom && !f.hasAttribute(i) ? null : f;
  }, p.prototype._detectInitialNextIndex = function() {
    const m = this._getItems(), f = [];
    for (let l = 0; l < m.length; l++) {
      const b = m[l];
      b.hasAttribute(i) || b.setAttribute(i, "");
      const h = b.querySelectorAll("[name]");
      for (let u = 0; u < h.length; u++) {
        const _ = h[u].getAttribute("name");
        _ && f.push(_);
      }
      this._itemIndices.set(b, l);
    }
    return Oi(f, m.length);
  }, p.prototype._cloneRow = function() {
    const m = this.templateName;
    if (m) {
      const l = this.dom.querySelectorAll('template[data-ashlar-template="' + m + '"]');
      for (let b = 0; b < l.length; b++)
        if (this._ownsElement(l[b]))
          return l[b].content.cloneNode(!0);
      return at(this.dom, m, "ashlar-repeater");
    }
    const f = this.dom.querySelectorAll("template");
    for (let l = 0; l < f.length; l++)
      if (this._ownsElement(f[l]))
        return f[l].content.cloneNode(!0);
    return ln() && console.warn("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, p.prototype._applyTokens = function(m, f) {
    const l = Array.from(m.querySelectorAll("*"));
    l.unshift(m);
    for (let b = 0; b < l.length; b++) {
      const h = l[b], u = h.attributes;
      let _ = null;
      for (let S = 0; S < u.length; S++) {
        const k = u[S];
        Xn(k.value) && (_ || (_ = /* @__PURE__ */ new Map()), _.set(k.name, k.value), h.setAttribute(k.name, me(k.value, f)));
      }
      _ && this._attrTemplates.set(h, _), h.id && (!_ || !_.has("id")) && document.getElementById(h.id) && h.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const b = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (; b.nextNode(); ) {
        const h = b.currentNode;
        Xn(h.textContent) && (this._textTemplates.set(h, h.textContent), h.textContent = me(h.textContent, f));
      }
    }
    this._itemIndices.set(m, f);
  }, p.prototype._populateRow = function(m, f) {
    if (f == null) return;
    const l = m.querySelectorAll("input, textarea, select");
    if (typeof f != "object") {
      for (let b = 0; b < l.length; b++) {
        const h = l[b];
        if (!(h.type === "hidden" || h.type === "button" || h.type === "submit" || h.type === "file")) {
          h.type === "checkbox" ? h.checked = ye(f) : h.value = String(f);
          break;
        }
      }
      return;
    }
    for (let b = 0; b < l.length; b++) {
      const h = l[b];
      if (h.type === "button" || h.type === "submit" || h.type === "file") continue;
      const u = h.getAttribute("data-ashlar-fill-as");
      let _ = null;
      if (u && u in f)
        _ = u;
      else if (h.name && h.name in f)
        _ = h.name;
      else if (h.name) {
        const k = Ni(h.name);
        k && k in f && (_ = k);
      }
      if (_ === null) continue;
      const S = f[_];
      if (h.type === "checkbox")
        Array.isArray(S) ? h.checked = S.indexOf(h.value) !== -1 : h.checked = ye(S);
      else if (h.type === "radio")
        h.checked = h.value === String(S);
      else if (h.type === "select-multiple" && Array.isArray(S))
        for (let k = 0; k < h.options.length; k++)
          h.options[k].selected = S.indexOf(h.options[k].value) !== -1;
      else
        h.value = S == null ? "" : String(S), h.tagName === "SELECT" && S != null && h.setAttribute("data-ashlar-value", String(S));
    }
    st(m, f);
  }, p.prototype._reindexItems = function() {
    const m = this._getItems();
    for (let f = 0; f < m.length; f++) {
      const l = m[f], b = this._itemIndices.has(l) ? this._itemIndices.get(l) : f, h = Array.from(l.querySelectorAll("*"));
      h.unshift(l);
      for (let u = 0; u < h.length; u++) {
        const _ = h[u], S = this._attrTemplates.get(_);
        if (S)
          S.forEach(function(k, x) {
            _.setAttribute(x, me(k, f));
          });
        else if (b !== f) {
          const k = _.getAttribute("name");
          k && k.indexOf("[" + b + "]") !== -1 && _.setAttribute("name", Fi(k, b, f));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const u = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
        for (; u.nextNode(); ) {
          const _ = u.currentNode, S = this._textTemplates.get(_);
          S !== void 0 && (_.textContent = me(S, f));
        }
      }
      this._itemIndices.set(l, f);
    }
    this._nextIndex = m.length, I(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: m.length
    });
  }, p.prototype._getAddTriggers = function() {
    const m = [], f = this.dom.querySelectorAll("[" + c + "]");
    for (let l = 0; l < f.length; l++)
      this._ownsElement(f[l]) && m.push(f[l]);
    if (this.dom.id) {
      const l = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, b = document.querySelectorAll("[" + o + '="' + l + '"]');
      for (let h = 0; h < b.length; h++)
        m.push(b[h]);
    }
    return m;
  }, p.prototype._snapshotTrigger = function(m) {
    this._triggerSnapshots.has(m) || this._triggerSnapshots.set(m, {
      disabled: m.disabled,
      ariaDisabled: m.getAttribute("aria-disabled")
    });
  }, p.prototype._restoreTrigger = function(m) {
    const f = this._triggerSnapshots.get(m);
    f && (m.disabled = f.disabled, f.ariaDisabled !== null ? m.setAttribute("aria-disabled", f.ariaDisabled) : m.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(m));
  }, p.prototype._syncControls = function() {
    const m = this._getBounds(), f = this._getItems(), l = f.length, b = Jn(l, m.max), h = Yn(l, m.min), u = this._getAddTriggers();
    for (let _ = 0; _ < u.length; _++) {
      const S = u[_];
      this._snapshotTrigger(S), S.disabled = !b, b ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let _ = 0; _ < f.length; _++) {
      const S = f[_].querySelectorAll("[" + a + "]");
      for (let k = 0; k < S.length; k++) {
        const x = S[k];
        this._ownsElement(x) && (this._snapshotTrigger(x), x.disabled = !h, h ? x.removeAttribute("aria-disabled") : x.setAttribute("aria-disabled", "true"));
      }
    }
  }, p.prototype._ensureMin = function() {
    const m = this._getBounds();
    let f = m.min;
    for (; this._getItems().length < m.min && f-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, p.prototype._handleFill = function(m) {
    if (m == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const f = this.templateName;
    if (!f || !(f in m)) return;
    const l = Mi(m[f]);
    if (l === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const b = this._getBounds(), h = Math.min(l.length, b.max);
    for (let u = 0; u < h; u++)
      this.add(l[u], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, p.prototype._focusFirstControl = function(m) {
    if (!m) return;
    const f = m.querySelector(r);
    f && typeof f.focus == "function" && f.focus();
  }, p.prototype._focusAfterRemove = function(m) {
    const f = this._getItems();
    if (f.length > 0) {
      const b = f[Math.min(m, f.length - 1)], h = b.querySelector(r) || b.querySelector("[" + a + "]:not(:disabled)");
      if (h && typeof h.focus == "function") {
        h.focus();
        return;
      }
    }
    const l = this._getAddTriggers();
    for (let b = 0; b < l.length; b++)
      if (!l[b].disabled && typeof l[b].focus == "function") {
        l[b].focus();
        return;
      }
  }, p.prototype.add = function(m, f) {
    if (this._destroyed) return null;
    const l = f || {}, b = this._getBounds(), h = this._getItems().length;
    if (!Jn(h, b.max))
      return I(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: b.max,
        count: h
      }), null;
    const u = this.reindex ? h : this._nextIndex;
    if (!l._silent && V(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: u,
      count: h
    }).defaultPrevented)
      return null;
    const _ = this._cloneRow();
    if (!_) return null;
    const S = _.firstElementChild;
    return S ? (S.hasAttribute(i) || S.setAttribute(i, ""), this._applyTokens(S, u), this._populateRow(S, m), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, u + 1), this._syncControls(), l.focus && this._focusFirstControl(S), l._silent || I(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: S,
      index: u,
      count: this._getItems().length
    }), S) : null;
  }, p.prototype.remove = function(m, f) {
    if (this._destroyed) return !1;
    const l = f || {}, b = this._getBounds(), h = this._getItems();
    let u = null, _ = -1;
    if (typeof m == "number" ? (_ = m, u = h[_] || null) : (u = m, _ = h.indexOf(u)), !u || _ === -1) return !1;
    if (!l.force && !Yn(h.length, b.min))
      return I(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: b.min,
        count: h.length
      }), !1;
    const S = this._itemIndices.has(u) ? this._itemIndices.get(u) : _;
    if (!l._silent && V(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: u,
      index: S,
      count: h.length
    }).defaultPrevented)
      return !1;
    const k = !!(document.activeElement && u.contains(document.activeElement));
    return u.parentNode && u.parentNode.removeChild(u), this.reindex && !l._skipReindex && this._reindexItems(), this._syncControls(), l.focusNeighbor && k && this._focusAfterRemove(_), l._silent || I(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: u,
      index: S,
      count: this._getItems().length
    }), !0;
  }, p.prototype.clear = function(m) {
    if (this._destroyed) return;
    const f = m || {}, l = this._getItems();
    for (let b = l.length - 1; b >= 0 && this.remove(l[b], {
      force: !!f.force,
      _silent: !!f._silent,
      _skipReindex: !0
    }); b--)
      ;
    this.reindex && !f._silent && this._reindexItems(), this._syncControls();
  }, p.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const m of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(m);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function g(m) {
    const f = m[e];
    f && (f._ensureMin(), f._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(m) {
    if (Nt(m)) return;
    const f = m.target.closest("[" + o + "]");
    if (!f || f.disabled) return;
    const l = f.getAttribute(o);
    if (!l) return;
    const b = document.getElementById(l);
    b && (m.preventDefault(), I(b, "ashlar-repeater:request-add", { focus: !0 }));
  }), K(t, e, p, "ashlar-repeater", {
    attributes: d
  });
})();
function Pi(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Bi(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Ui(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function Zn(t, e = {}) {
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
function Ke(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const c = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (c) return c;
    } catch {
    }
  return t;
}
function Hi(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const i = e instanceof Set ? e : new Set(e || []), c = (n || "").toLowerCase().trim(), o = [];
  for (const [a, d] of Object.entries(t)) {
    const s = a.toLowerCase().trim();
    !i.has(a) && !i.has(s) && (!c || s !== c) && o.push([a, d]);
  }
  return o;
}
function Ki(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const i = n.replace(/\]/g, "").split("[").filter(Boolean);
    let c = t;
    for (let d = 0; d < i.length; d++) {
      if (c == null || typeof c != "object") {
        c = void 0;
        break;
      }
      c = c[i[d]];
    }
    if (c && typeof c == "object" && c[e] !== void 0 && c[e] !== null)
      return String(c[e]);
    const o = `${n}[${e}]`;
    if (t[o] !== void 0 && t[o] !== null)
      return String(t[o]);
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
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: _n, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, i = Q(n);
  function c(o) {
    this.dom = o, $(this, o, i), this.dict = mn(o, "data-ashlar-translations-dict"), this.locale = X(o), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = o.querySelector("[data-ashlar-translations-active]"), this.menuEl = o.querySelector("[data-ashlar-translations-menu]") || o.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = Zn(this._localesRaw, {}), this._applyDefaultLang();
    const a = this;
    return this.menuEl && (this._boundMenuClick = function(d) {
      if (Nt(d)) return;
      const s = d.target.closest("button[data-ashlar-translations-lang]");
      if (!s || !a.menuEl.contains(s)) return;
      d.preventDefault(), d.stopPropagation();
      const r = s.getAttribute("data-ashlar-translations-lang");
      a.menuEl.getAttribute("data-ashlar-toggle") === "open" && a.menuEl.setAttribute("data-ashlar-toggle", "close"), r && a.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(d) {
      if (Nt(d)) return;
      const s = d.target.closest("button");
      if (!s || !a.badgesEl.contains(s)) return;
      const r = s.closest("[data-ashlar-translations-lang]"), p = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      p && (d.preventDefault(), d.stopPropagation(), a.removeLanguage(p));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(d) {
      d.detail && d.detail.lang && a.addLanguage(d.detail.lang, d.detail.values);
    }, this._onRequestRemove = function(d) {
      d.detail && d.detail.lang && a.removeLanguage(d.detail.lang);
    }, o.addEventListener("ashlar-translations:request-add", this._onRequestAdd), o.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(d) {
      if (d.target !== a.dom || (a._clearLanguages(), !d.detail)) return;
      const s = Zn(d.detail.trans);
      for (const r of Object.keys(s))
        a.addLanguage(r, s[r]);
    }, o.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  c.prototype._applyDefaultLangToWrapper = function(o) {
    if (!this.defaultLang || !o) return;
    const a = o.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const d of a)
      d.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(d);
  }, c.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const o = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const a of o)
      this._applyDefaultLangToWrapper(a);
  }, c.prototype._cloneForWrapper = function(o, a, d) {
    if (!o || !a || o.querySelector('[data-ashlar-translatable-lang="' + a + '"]')) return;
    const s = o.getAttribute("data-ashlar-translatable"), r = o.getAttribute("data-ashlar-translations-prefix") || "", p = o.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || o.querySelector("input, textarea, select");
    if (!p) return;
    const g = Ke(a, this.locales, this.locale), m = this.dict && this.dict.placeholder || this.placeholderLabel, f = Bi(m, g), l = p.cloneNode(p.tagName === "SELECT");
    l.name = Pi(s, a, r), l.value = d ? Ki(d, s, r) : "", l.removeAttribute("id"), "placeholder" in l && (l.placeholder = f), l.setAttribute("aria-label", f), l.setAttribute("data-ashlar-translatable-lang", a);
    const b = o.querySelectorAll("[data-ashlar-translatable-lang]"), h = b.length > 0 ? b[b.length - 1] : p;
    h.parentNode.insertBefore(l, h.nextSibling), this._clonedFields.add(l);
  }, c.prototype._syncWrapper = function(o) {
    if (o) {
      this._applyDefaultLangToWrapper(o);
      for (const a of this.activeLanguages)
        this._cloneForWrapper(o, a, null);
    }
  }, c.prototype._onSubtreeChange = function(o) {
    if (!(!o || !o.addedNodes || !o.addedNodes.length))
      for (let a = 0; a < o.addedNodes.length; a++) {
        const d = o.addedNodes[a];
        if (d.nodeType === 1 && (d.matches && d.matches("[data-ashlar-translatable]") && this._syncWrapper(d), d.querySelectorAll)) {
          const s = d.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < s.length; r++)
            this._syncWrapper(s[r]);
        }
      }
  }, c.prototype._detectExisting = function() {
    const o = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const a of o) {
      const d = a.getAttribute("data-ashlar-translatable-lang");
      d && d !== this.defaultLang && this.activeLanguages.add(d);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, c.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const o = Hi(this.locales, this.activeLanguages, this.defaultLang);
    for (let d = 0; d < o.length; d++) {
      const [s, r] = o[d], p = at(this.dom, "ashlar-translations-menu-item") || we("ashlar-translations-menu-item", "ashlar-translations");
      if (!p) return;
      const g = p.querySelector("[data-ashlar-translations-lang]");
      g && (g.setAttribute("data-ashlar-translations-lang", s), g.textContent = r, this.menuEl.appendChild(p));
    }
    const a = this.dom.querySelector("[data-ashlar-translations-add]");
    a && (this._triggerHiddenSnapshots.has(a) || this._triggerHiddenSnapshots.set(a, a.hidden), a.hidden = o.length === 0);
  }, c.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const o = this, a = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(d) {
      const s = at(o.dom, "ashlar-translations-badge") || we("ashlar-translations-badge", "ashlar-translations");
      if (!s) return;
      const r = s.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", d);
      const p = Ke(d, o.locales, o.locale), g = r.querySelector("span");
      g && (g.textContent = p);
      const m = r.querySelector("button");
      m && m.setAttribute("aria-label", Ui(a, p)), o.badgesEl.appendChild(s);
    });
  }, c.prototype._removeLanguageFields = function(o) {
    const a = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + o + '"]');
    for (const d of a)
      this._clonedFields.delete(d), d.parentNode.removeChild(d);
    this.activeLanguages.delete(o);
  }, c.prototype._clearLanguages = function() {
    for (const o of Array.from(this.activeLanguages))
      this._removeLanguageFields(o);
    this._updateDropdown(), this._updateBadges();
  }, c.prototype.addLanguage = function(o, a) {
    if (!o || o === this.defaultLang || this.activeLanguages.has(o)) return;
    const d = Ke(o, this.locales, this.locale);
    if (V(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: o,
      langName: d
    }).defaultPrevented) return;
    this.activeLanguages.add(o), a = a || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const p of r)
      this._cloneForWrapper(p, o, a);
    this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: o,
      langName: d
    });
  }, c.prototype.sync = function() {
    const o = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const a of o)
      this._syncWrapper(a);
  }, c.prototype.removeLanguage = function(o) {
    !o || o === this.defaultLang || !this.activeLanguages.has(o) || V(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: o
    }).defaultPrevented || (this._removeLanguageFields(o), this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: o
    }));
  }, c.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, c.prototype.hasLanguage = function(o) {
    return this.activeLanguages.has(o);
  }, c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const a of this._clonedFields)
      a.parentNode && a.parentNode.removeChild(a);
    this._clonedFields.clear();
    for (const a of this._flaggedOriginals)
      a.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const o = this.dom.querySelector("[data-ashlar-translations-add]");
    o && this._triggerHiddenSnapshots.has(o) && (o.hidden = this._triggerHiddenSnapshots.get(o), this._triggerHiddenSnapshots.delete(o)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, K(t, e, c, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(o, a) {
      o[e] && o[e]._onSubtreeChange(a);
    }
  });
})();
const zi = "ashlar-autosave:", Wi = 1e3;
function ji(t, e) {
  return e ? zi + (t || "") + ":" + e : null;
}
function Vi(t, e = Wi) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", i = "data-ashlar-autosave-debounce-input", c = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function a(s) {
    const r = s.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function d(s) {
    const p = s.getAttribute(t) || s.id, g = ji(window.location.pathname, p);
    if (!g) {
      console.warn("ashlar-autosave: form needs an id or data-ashlar-autosave value", s);
      return;
    }
    this.dom = s, this.key = g;
    let m = null;
    function f() {
      const u = dn(s, { exclude: c });
      try {
        localStorage.setItem(g, JSON.stringify(u));
      } catch {
        return;
      }
      I(s, "ashlar-autosave:saved", { target: s, data: u });
    }
    function l() {
      let u;
      try {
        u = localStorage.getItem(g);
      } catch {
        return;
      }
      if (!u) return;
      let _;
      try {
        _ = JSON.parse(u);
      } catch {
        return;
      }
      if (V(s, "ashlar-autosave:before-restore", { target: s, data: _ }).defaultPrevented) return;
      const k = un(s, _);
      for (let x = 0; x < k.length; x++)
        k[x].dispatchEvent(new Event("input", { bubbles: !0 })), k[x].dispatchEvent(new Event("change", { bubbles: !0 }));
      I(s, "ashlar-autosave:restored", { target: s, data: _ });
    }
    function b() {
      try {
        localStorage.removeItem(g);
      } catch {
        return;
      }
      I(s, "ashlar-autosave:cleared", { target: s });
    }
    this._onFocusout = function(u) {
      const _ = u.target;
      a(_) && _.name && !_.matches(c) && f();
    }, this._onChange = function(u) {
      const _ = u.target;
      a(_) && _.name && !_.matches(c) && f();
    }, this._onSubmit = function() {
      b();
    }, this._onReset = function() {
      b();
    }, this._onClearClick = function(u) {
      u.target.closest("[" + n + "]") && b();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const h = Vi(s.getAttribute(i));
    return h > 0 && (this._onInput = function(u) {
      const _ = u.target;
      !a(_) || !_.name || _.matches(c) || (m !== null && clearTimeout(m), m = setTimeout(f, h));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return m;
    }, l(), this;
  }
  d.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const s = this._getInputTimer();
        s !== null && clearTimeout(s);
      }
      delete this.dom[e];
    }
  }, K(t, e, d, "ashlar-autosave", {
    attributes: o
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
  }, c = {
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
  }, a = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let d = 0;
  function s(u) {
    return !!(c[u] || o[u] || a[u] || u === "link");
  }
  function r(u) {
    this.dom = u;
    const _ = this;
    if (this._textarea = u.querySelector("textarea"), !this._textarea)
      return console.warn("[ashlar-editor] No <textarea> found inside", u), this;
    const S = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), S && this._surface.setAttribute("data-ashlar-placeholder", S);
    const k = this._textarea.id;
    if (k) {
      const E = u.querySelector('label[for="' + k + '"]');
      E && (E.id || (E.id = k + "-label"), this._surface.setAttribute("aria-labelledby", E.id));
    }
    this._surface.id = k ? k + "-surface" : "ashlar-editor-surface-" + ++d;
    const x = this._textarea.value.trim();
    x && (this._surface.innerHTML = x);
    const v = u.querySelector('[role="toolbar"]');
    if (v && v.nextSibling ? u.insertBefore(this._surface, v.nextSibling) : u.appendChild(this._surface), v) {
      v.setAttribute("aria-controls", this._surface.id);
      const E = v.querySelectorAll("[data-ashlar-editor-action]");
      for (let w = 0; w < E.length; w++) {
        const y = E[w].getAttribute("data-ashlar-editor-action");
        s(y) && E[w].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      _._syncToTextarea(), I(_.dom, "ashlar-editor:changed", {
        html: _._textarea.value,
        target: _.dom
      });
    }, this._onMousedownToolbar = function(E) {
      E.target.closest("[data-ashlar-editor-action]") && E.preventDefault();
    }, this._onClickToolbar = function(E) {
      const w = E.target.closest("[data-ashlar-editor-action]");
      if (!w) return;
      const y = w.getAttribute("data-ashlar-editor-action");
      _._execAction(y);
    }, this._onPaste = function(E) {
      m(_, E);
    }, this._onKeydown = function(E) {
      b(_, E);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      _._rafSelection || (_._rafSelection = requestAnimationFrame(function() {
        _._rafSelection = null, document.contains(_._surface) && _._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      _._listeningSelection || (_._listeningSelection = !0, document.addEventListener("selectionchange", _._onSelectionChange));
    }, this._detachSelection = function() {
      _._listeningSelection && (_._listeningSelection = !1, document.removeEventListener("selectionchange", _._onSelectionChange)), _._rafSelection && (cancelAnimationFrame(_._rafSelection), _._rafSelection = null);
    }, this._onFocus = function() {
      _._attachSelection(), _._updateActiveStates(), I(_.dom, "ashlar-editor:focus", { target: _.dom });
    }, this._onBlur = function() {
      _._detachSelection(), _._syncToTextarea(), I(_.dom, "ashlar-editor:blur", { target: _.dom });
    }, this._onTextareaInput = function() {
      _._surface.innerHTML !== _._textarea.value && (_._surface.innerHTML = _._textarea.value, I(_.dom, "ashlar-editor:changed", {
        html: _._textarea.value,
        target: _.dom
      }));
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), v && (v.addEventListener("mousedown", this._onMousedownToolbar), v.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(E) {
      const w = E.detail && E.detail.html;
      w !== void 0 && (_._surface.innerHTML = w, _._syncToTextarea(), I(_.dom, "ashlar-editor:changed", {
        html: _._textarea.value,
        target: _.dom
      }));
    }, u.addEventListener("ashlar-editor:set-content", this._onSetContent);
    const A = this._textarea.form;
    return A && (this._onFormReset = function() {
      setTimeout(function() {
        _._surface.innerHTML = _._textarea.value, I(u, "ashlar-editor:changed", {
          html: _._textarea.value,
          target: u
        });
      }, 0);
    }, A.addEventListener("reset", this._onFormReset)), this;
  }
  r.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, r.prototype._execAction = function(u) {
    if (!(!u || V(this.dom, "ashlar-editor:before-change", {
      action: u,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), c[u])
        document.execCommand(c[u], !1, null);
      else if (o[u]) {
        const S = o[u], k = p(this._surface);
        k && k.toLowerCase() === S ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + S + ">");
      } else a[u] ? document.execCommand(a[u], !1, null) : u === "link" ? h(this) : u === "unlink" ? document.execCommand("unlink", !1, null) : u === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, r.prototype._updateActiveStates = function() {
    const u = this.dom.querySelector('[role="toolbar"]');
    if (!u) return;
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return;
    const S = _.anchorNode;
    if (!S || !this._surface.contains(S)) return;
    const k = u.querySelectorAll("[data-ashlar-editor-action]");
    for (let x = 0; x < k.length; x++) {
      const v = k[x], A = v.getAttribute("data-ashlar-editor-action");
      let E = !1;
      if (c[A])
        try {
          E = document.queryCommandState(c[A]);
        } catch {
        }
      else if (o[A]) {
        const w = p(this._surface);
        E = w && w.toLowerCase() === o[A];
      } else if (a[A])
        try {
          E = document.queryCommandState(a[A]);
        } catch {
        }
      else A === "link" && (E = !!g(_.anchorNode, "A", this._surface));
      if (s(A)) {
        const w = String(E);
        v.getAttribute("aria-pressed") !== w && v.setAttribute("aria-pressed", w);
      }
      E ? v.classList.contains("ashlar-editor-active") || v.classList.add("ashlar-editor-active") : v.classList.contains("ashlar-editor-active") && v.classList.remove("ashlar-editor-active");
    }
  }, r.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, r.prototype.setHTML = function(u) {
    this._surface && (this._surface.innerHTML = u, this._syncToTextarea(), I(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, r.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const u = this.dom.querySelector('[role="toolbar"]');
    u && (u.removeEventListener("mousedown", this._onMousedownToolbar), u.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent);
    const _ = this._textarea ? this._textarea.form : null;
    if (_ && this._onFormReset && _.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const S = this.dom.querySelector(".ashlar-editor__link-popover");
      S && S.remove();
    }
    delete this.dom[e];
  };
  function p(u) {
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return null;
    let S = _.anchorNode;
    if (!S) return null;
    for (; S && S !== u; ) {
      if (S.nodeType === 1) {
        const k = S.tagName;
        if (k === "H2" || k === "H3" || k === "H4" || k === "BLOCKQUOTE" || k === "PRE" || k === "P")
          return k;
      }
      S = S.parentNode;
    }
    return null;
  }
  function g(u, _, S) {
    for (; u && u !== S; ) {
      if (u.nodeType === 1 && u.tagName === _)
        return u;
      u = u.parentNode;
    }
    return null;
  }
  function m(u, _) {
    _.preventDefault();
    let S = "";
    if (_.clipboardData && (S = _.clipboardData.getData("text/html"), !S)) {
      const x = _.clipboardData.getData("text/plain");
      x && (S = x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), S = "<p>" + S + "</p>");
    }
    if (!S) return;
    const k = f(S);
    k && document.execCommand("insertHTML", !1, k);
  }
  function f(u) {
    const _ = document.createElement("div");
    return _.innerHTML = u, l(_), _.innerHTML;
  }
  function l(u) {
    const _ = Array.from(u.childNodes);
    for (let S = 0; S < _.length; S++) {
      const k = _[S];
      if (k.nodeType !== 3) {
        if (k.nodeType !== 1) {
          u.removeChild(k);
          continue;
        }
        if (i[k.tagName]) {
          const x = Array.from(k.attributes);
          for (let v = 0; v < x.length; v++) {
            const A = x[v].name;
            if (k.tagName === "A" && A === "href") {
              const E = k.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(E) || k.removeAttribute("href");
            } else
              k.removeAttribute(A);
          }
          k.tagName === "A" && k.setAttribute("rel", "noopener noreferrer"), l(k);
        } else {
          for (; k.firstChild; )
            u.insertBefore(k.firstChild, k);
          u.removeChild(k);
        }
      }
    }
  }
  function b(u, _) {
    if (!(_.ctrlKey || _.metaKey)) return;
    let S = null;
    switch (_.key.toLowerCase()) {
      case "b":
        S = "bold";
        break;
      case "i":
        S = "italic";
        break;
      case "u":
        S = "underline";
        break;
      case "k":
        S = "link";
        break;
    }
    S && (_.preventDefault(), u._execAction(S));
  }
  function h(u) {
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return;
    const S = g(_.anchorNode, "A", u._surface), k = _.getRangeAt(0).cloneRange();
    u._closeLinkPopover && u._closeLinkPopover();
    const x = at(u.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!x) return;
    const v = x.firstElementChild;
    if (!v) return;
    const A = v.querySelector('input[type="url"]'), E = v.querySelector('[data-ashlar-editor-action="confirm-link"]'), w = v.querySelector('[data-ashlar-editor-action="cancel-link"]');
    S && (A.value = S.getAttribute("href") || "");
    const y = u.dom.querySelector('[role="toolbar"]');
    y ? y.after(v) : u.dom.insertBefore(v, u._surface), A.focus();
    function T() {
      const F = window.getSelection();
      F.removeAllRanges(), F.addRange(k);
    }
    function L() {
      document.removeEventListener("mousedown", O), u._closeLinkPopover = null, v.remove();
    }
    function C() {
      const F = A.value.trim();
      if (L(), T(), u._surface.focus(), F)
        if (S)
          S.setAttribute("href", F), S.setAttribute("rel", "noopener noreferrer"), u._syncToTextarea(), I(u.dom, "ashlar-editor:changed", {
            html: u._textarea.value,
            target: u.dom
          });
        else {
          document.execCommand("createLink", !1, F);
          const P = window.getSelection();
          if (P && P.anchorNode) {
            const H = g(P.anchorNode, "A", u._surface);
            H && (H.setAttribute("rel", "noopener noreferrer"), u._syncToTextarea());
          }
        }
      else S && document.execCommand("unlink", !1, null);
    }
    function q() {
      L(), T(), u._surface.focus();
    }
    function D() {
      L();
    }
    function O(F) {
      const P = u.dom.contains(F.target) && F.target.closest('[data-ashlar-editor-action="link"]');
      !v.contains(F.target) && !P && D();
    }
    u._closeLinkPopover = L, E.addEventListener("click", C), w.addEventListener("click", q), A.addEventListener("keydown", function(F) {
      F.key === "Enter" ? (F.preventDefault(), C()) : F.key === "Escape" && (F.preventDefault(), q());
    }), document.addEventListener("mousedown", O);
  }
  K(t, e, r, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(i) {
    const c = {}, o = i.dataset;
    for (const a in o) {
      if (!a.startsWith("ashlarFill") || t[a]) continue;
      const d = a.slice(10);
      d && (c[d.charAt(0).toLowerCase() + d.slice(1)] = o[a]);
    }
    return c;
  }
  function n(i, c) {
    const o = window.CSS && CSS.escape ? CSS.escape(c) : c, a = document.querySelectorAll('[data-ashlar-fill-id="' + o + '"]');
    if (a.length === 0) return null;
    for (let d = 0; d < a.length; d++) {
      const s = a[d].getAttribute("data-ashlar-fill-form");
      if (s) {
        const r = document.getElementById(s);
        if (r && i.contains(r)) return a[d];
      }
    }
    return a[0];
  }
  document.addEventListener("click", function(i) {
    if (i.ctrlKey || i.metaKey || i.button === 1) return;
    const c = i.target.closest("[data-ashlar-fill-form]");
    if (!c) return;
    const o = c.getAttribute("data-ashlar-fill-form"), a = document.getElementById(o);
    if (!a) return;
    const d = e(c), s = Object.keys(d).length > 0;
    window.Ashlar.ashlarFill(a, s ? d : null);
  }), document.addEventListener("ashlar-fill:request", function(i) {
    const c = i.detail;
    if (!c) return;
    const o = i.target, a = c.id;
    if (a == null) {
      window.Ashlar.ashlarFill(o, null);
      return;
    }
    const d = n(o, a);
    if (!d) return;
    const s = e(d);
    window.Ashlar.ashlarFill(o, s);
  });
})();
function Gi(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", i = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${i}+`, "g"), n).replace(new RegExp(`^${i}+|${i}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: G, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, i = Q(n), c = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function o(a) {
    if (a.tagName !== "INPUT")
      return console.warn("[ashlar-slug] Can only be applied to <input>, got:", a.tagName), this;
    const d = a.form;
    if (!d)
      return console.warn("[ashlar-slug] Slug input is not inside a <form>:", a), this;
    $(this, a, i);
    const s = d.elements[this.sourceName];
    if (!s)
      return console.warn('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', a), this;
    if (typeof s.addEventListener != "function")
      return console.warn('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', a), this;
    this.dom = a, this.form = d, this.source = s, this._pristine = a.value === "", this._mirroring = !1;
    const r = this;
    return hn(a, c, {
      get: function() {
        return c.get.call(a);
      },
      set: function(p) {
        c.set.call(a, p), r._mirroring || (r._pristine = p === "" || p === null || p === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = r.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        r._pristine = r.dom.value === "";
      }, 0);
    }, s.addEventListener("input", this._onSource), a.addEventListener("input", this._onSlug), d.addEventListener("reset", this._onFormReset), this._pristine && s.value && s.value.trim() !== "" && this._mirror(), this;
  }
  o.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = Gi(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", c), delete this.dom[e]);
  }, K(t, e, o, "ashlar-slug", {
    attributes: n
  });
})();
function $i(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), i = t.getTime(), c = Math.floor((i - n) / 1e3), o = Math.abs(c);
  return o < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : o < 60 ? { value: c, unit: "second", isOlderThanMonth: !1 } : o < 3600 ? { value: Math.round(c / 60), unit: "minute", isOlderThanMonth: !1 } : o < 86400 ? { value: Math.round(c / 3600), unit: "hour", isOlderThanMonth: !1 } : o < 604800 ? { value: Math.round(c / 86400), unit: "day", isOlderThanMonth: !1 } : o < 2592e3 ? { value: Math.round(c / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(c / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function ge(t, e, n = /* @__PURE__ */ new Date()) {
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
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: A, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: A, description: "BCP 47 language tag override for time formatting" }
  }, i = {}, c = {};
  function o(y) {
    return y.getAttribute("data-ashlar-time-locale") || X(y);
  }
  function a(y, T) {
    const L = (y || "") + "|" + JSON.stringify(T);
    return i[L] || (i[L] = new Intl.DateTimeFormat(y, T)), i[L];
  }
  function d(y) {
    const T = y || "";
    return c[T] || (c[T] = new Intl.RelativeTimeFormat(y, { numeric: "auto", style: "narrow" })), c[T];
  }
  const s = /* @__PURE__ */ new Set();
  let r = null;
  function p() {
    r || (r = setInterval(m, 6e4));
  }
  function g() {
    r && (clearInterval(r), r = null);
  }
  function m() {
    for (const y of s) {
      if (!document.body.contains(y.dom)) {
        s.delete(y);
        continue;
      }
      _(y);
    }
    s.size === 0 && g();
  }
  function f(y, T) {
    const L = Dt(T), C = (T || "").toLowerCase().split("-")[0], q = a(T, ge("full", y)), D = q.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (L && D !== C && L.monthsLong) {
      const O = L.monthsLong[y.getMonth()], F = y.getDate(), P = y.getFullYear(), H = String(y.getHours()).padStart(2, "0"), U = String(y.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${H}:${U}`;
    }
    return q.format(y);
  }
  function l(y, T) {
    const L = ge("short", y), C = Dt(T), q = (T || "").toLowerCase().split("-")[0], D = a(T, L), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (C && O !== q && C.monthsShort) {
      const F = C.monthsShort[y.getMonth()], P = y.getDate(), H = L.year ? " " + y.getFullYear() : "";
      return `${P} ${F}${H}`;
    }
    return D.format(y);
  }
  function b(y, T) {
    return a(T, ge("date", y)).format(y);
  }
  function h(y, T) {
    return a(T, ge("time", y)).format(y);
  }
  function u(y, T) {
    const L = $i(y);
    return L.isOlderThanMonth ? l(y, T) : d(T).format(L.value, L.unit);
  }
  function _(y) {
    const T = y.dom.getAttribute("datetime");
    if (!T) return;
    const L = it(T);
    if (!L) return;
    const C = y.dom.getAttribute(t) || "short", q = o(y.dom);
    let D;
    switch (C) {
      case "relative":
        D = u(L, q);
        break;
      case "full":
        D = f(L, q);
        break;
      case "date":
        D = b(L, q);
        break;
      case "time":
        D = h(L, q);
        break;
      default:
        D = l(L, q);
        break;
    }
    y._formattedText = D, y.dom.textContent !== D && (y.dom.textContent = D), C !== "full" && (y.dom.title = f(L, q));
  }
  const S = /* @__PURE__ */ new Set();
  let k = !1;
  function x() {
    Gt(), !k && (k = !0, document.addEventListener("ashlar-core:locale-change", function() {
      S.forEach(function(y) {
        _(y);
      });
    }));
  }
  function v(y) {
    return this.dom = y, S.add(this), x(), _(this), y.getAttribute(t) === "relative" && (s.add(this), p()), this;
  }
  v.prototype.render = function() {
    _(this);
  }, v.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && g(), delete this.dom[e];
  };
  function A(y) {
    const T = y[e];
    if (!T) return;
    y.getAttribute(t) === "relative" ? (s.add(T), p()) : (s.delete(T), s.size === 0 && g()), _(T);
  }
  function E(y) {
    y.nodeType === 1 && y.hasAttribute && y.hasAttribute(t) && y[e] && _(y[e]);
  }
  function w(y) {
    const T = y[e];
    T && y.textContent !== T._formattedText && _(T);
  }
  K(t, e, v, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: A,
    onSubtreeChange: w,
    onInit: E
  });
})();
function Qi(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: i, direction: c } = e, o = c === "desc", a = t.map((s) => s ? s[i] : void 0), d = Le(a);
  return [...t].sort((s, r) => {
    const p = s ? s[i] : void 0, g = r ? r[i] : void 0, m = xe(p, g, d, n);
    return o ? -m : m;
  });
}
function ua(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((i) => Array.isArray(e[i]) && e[i].length > 0);
  return n.length ? t.filter((i) => i ? n.every((c) => En(i[c], e[c])) : !1) : t;
}
function Xi(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const i = tn(e);
  return i.length ? t.filter((c) => c ? i.every(
    (o) => n.some((a) => {
      const d = c[a];
      return d != null && Br(String(d), [o]);
    })
  ) : !1) : t;
}
function Ji(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const i = t.map((o) => o && o[e] != null ? parseFloat(o[e]) : NaN).filter((o) => Number.isFinite(o)), c = i.reduce((o, a) => o + a, 0);
  return n === "sum" ? c : n === "avg" && i.length ? c / i.length : 0;
}
function Yi(t, e = {}, n = [], i) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const c = t.length;
  let o = t;
  e.filters && (o = ua(o, e.filters)), e.search && (o = Xi(o, e.search, n));
  const a = o.length;
  if (e.sort && (o = Qi(o, e.sort, i)), e.offset || e.limit) {
    const d = e.offset || 0, s = e.limit || o.length;
    o = o.slice(d, d + s);
  }
  return { records: o, total: c, filtered: a };
}
function Zi(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const i = { ...n };
    for (const [c, o] of Object.entries(e))
      if (typeof o == "function")
        try {
          i[c] = o(n);
        } catch {
          i[c] = void 0;
        }
    return i;
  });
}
function ts(t, e, n, i = "_meta") {
  if (!Array.isArray(t) || !t.includes(i)) return !0;
  for (const c of Object.keys(e || {})) {
    if (!t.includes(c)) return !0;
    const o = e[c] && e[c].indexes || [], a = n && n[c] || [];
    if (o.some((d) => !a.includes(d))) return !0;
  }
  return !1;
}
function tr(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function es(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const i = /* @__PURE__ */ new Map();
    for (const c of n) {
      const o = c == null ? void 0 : c.id;
      if (typeof o != "string" && typeof o != "number") return null;
      i.set(o, c);
    }
    return Array.from(i.values()).sort((c, o) => typeof c.id != typeof o.id ? typeof c.id == "number" ? -1 : 1 : c.id < o.id ? -1 : c.id > o.id ? 1 : 0);
  } catch {
    return null;
  }
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(R, M, N) {
    const z = R.getAttribute(M);
    if (z === "never" || z === "-1") return -1;
    const B = parseInt(z, 10);
    return isNaN(B) ? N : B;
  }
  const i = {
    "data-ashlar-data-store": { type: "marker", effect: Ln, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-indexes": { type: "list", effect: Ln, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: gn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: qt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, c = Q(i), o = "ashlar_data_store", a = "_meta", d = "1.0";
  let s = null, r = null;
  const p = /* @__PURE__ */ Object.create(null);
  function g(R) {
    R && R.name === "QuotaExceededError" && I(document, "ashlar-data-store:quota-exceeded", { error: R });
  }
  function m() {
    const R = {};
    for (const M of document.querySelectorAll(`[${t}]`)) {
      const N = M.id;
      if (N) {
        const z = M.getAttribute("data-ashlar-data-store-indexes") || "";
        R[N] = {
          indexes: z.split(",").map((B) => B.trim()).filter(Boolean)
        };
      }
    }
    return R;
  }
  function f() {
    return r || (r = new Promise((R) => {
      if (typeof indexedDB > "u")
        return console.warn("[ashlar-data-store] IndexedDB is not available in this environment"), R(null);
      const M = m(), N = Object.keys(M), z = indexedDB.open(o);
      z.onerror = () => {
        console.warn("[ashlar-data-store] IndexedDB open failed"), R(null);
      }, z.onsuccess = (B) => {
        const j = B.target.result, mt = Array.from(j.objectStoreNames), kt = N.filter((et) => mt.includes(et));
        let vt = {};
        if (kt.length > 0) {
          const et = j.transaction(kt, "readonly");
          for (const nt of kt)
            vt[nt] = Array.from(et.objectStore(nt).indexNames);
        }
        if (!ts(mt, M, vt, a))
          return l(j), s = j, R(j);
        const gt = j.version;
        j.close();
        const It = indexedDB.open(o, gt + 1);
        let tt = !1, ht = null;
        It.onblocked = () => {
          console.warn("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), I(document, "ashlar-data-store:blocked", { db: o }), ht || (ht = setTimeout(() => {
            tt || (console.warn("[ashlar-data-store] Database upgrade timed out while blocked"), tt = !0, r = null, R(null));
          }, 5e3));
        }, It.onerror = () => {
          tt || (ht && clearTimeout(ht), tt = !0, r = null, console.warn("[ashlar-data-store] Database upgrade failed"), R(null));
        }, It.onupgradeneeded = (et) => {
          const nt = et.target.result, Re = et.target.transaction;
          nt.objectStoreNames.contains(a) || nt.createObjectStore(a, { keyPath: "key" });
          for (const Xt of N)
            if (nt.objectStoreNames.contains(Xt)) {
              const ue = Re.objectStore(Xt);
              for (const Bt of M[Xt].indexes)
                ue.indexNames.contains(Bt) || ue.createIndex(Bt, Bt, { unique: !1 });
            } else {
              const ue = nt.createObjectStore(Xt, { keyPath: "id" });
              for (const Bt of M[Xt].indexes)
                ue.createIndex(Bt, Bt, { unique: !1 });
            }
        }, It.onsuccess = (et) => {
          if (tt) {
            et.target.result && et.target.result.close();
            return;
          }
          ht && clearTimeout(ht), tt = !0;
          const nt = et.target.result;
          l(nt), s = nt, R(nt);
        };
      };
    }), r);
  }
  function l(R) {
    R.onversionchange = () => {
      R.close(), s = null, r = null;
    };
  }
  function b() {
    return s ? Promise.resolve(s) : (r = null, f());
  }
  async function h(R) {
    if (!fe() || !R) return R;
    const M = { ...R }, N = M.id, z = await Fa(M);
    return !z || !z.encrypted ? R : {
      ...z,
      id: N
    };
  }
  async function u(R) {
    return !R || !R.encrypted || !fe() ? R : Pa(R, { silent: !0 });
  }
  const _ = (R, M) => b().then((N) => N ? N.transaction(R, M).objectStore(R) : null);
  function S(R) {
    return new Promise((M, N) => {
      R.onsuccess = () => M(R.result), R.onerror = () => N(R.error);
    });
  }
  const k = (R) => _(R, "readonly").then((M) => M ? S(M.getAll()) : []).then((M) => fe() ? Promise.all(M.map((N) => u(N))) : M), x = (R) => {
    if (typeof R == "string" && R.trim() !== "") {
      const M = Number(R);
      return Number.isFinite(M) && String(M) === R.trim() ? M : void 0;
    }
    if (typeof R == "number" && Number.isFinite(R)) return String(R);
  }, v = (R, M) => _(R, "readonly").then((N) => N ? S(N.get(M)).then((z) => {
    if (z !== void 0) return z;
    const B = x(M);
    return B === void 0 ? null : S(N.get(B));
  }) : null).then((N) => N ? u(N) : null), A = (R) => _(R, "readonly").then((M) => M ? S(M.count()) : 0), E = (R) => _(a, "readonly").then((M) => M ? S(M.get(R)) : null);
  function w(R) {
    if (R._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function y(R, {
    records: M = [],
    ids: N = [],
    resolveIds: z = !1,
    reset: B = !1,
    snapshot: j = !0,
    syncedAt: mt = R.lastSyncedAt,
    total: kt
  } = {}) {
    w(R);
    const vt = fe() ? await Promise.all(M.map(h)) : M, Qt = await b();
    if (w(R), !Qt) throw new Error("IndexedDB is unavailable");
    const gt = R._writing = Qt.transaction(j ? [R._name, a] : R._name, "readwrite"), It = new Promise((tt, ht) => {
      gt.oncomplete = tt, gt.onabort = () => ht(gt.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const tt = gt.objectStore(R._name);
      B && tt.clear();
      for (const et of vt) tt.put(et);
      if (z && N.length) {
        const et = await Promise.all(N.map((nt) => S(tt.getKey(nt))));
        N = N.map((nt, Re) => et[Re] === void 0 ? x(nt) : nt);
      }
      for (const et of N) et !== void 0 && tt.delete(et);
      const ht = kt !== void 0 ? kt : await S(tt.count());
      return j && gt.objectStore(a).put({
        key: R._name,
        schema_version: d,
        last_synced_at: mt,
        has_cache: !B || mt !== null,
        record_count: ht
      }), await It, w(R), ht;
    } catch (tt) {
      try {
        gt.abort();
      } catch {
      }
      throw await It.catch(() => {
      }), R._destroyed || g(gt.error || tt), gt.error || tt;
    } finally {
      R._writing = null;
    }
  }
  function T(R) {
    return this.dom = R, this._name = R.id, this._name || console.warn("[ashlar-data-store] missing id — the store cannot be addressed", R), $(this, R, c), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), p[this._name] = this, L(this), this.ready = W(this), this;
  }
  function L(R) {
    R._handlers = {
      create: (M) => q(R, "create", M.detail, () => O(R, M.detail)),
      update: (M) => q(R, "update", M.detail, () => F(R, M.detail)),
      delete: (M) => q(R, "delete", M.detail, () => P(R, M.detail)),
      "bulk-delete": (M) => q(R, "bulk-delete", M.detail, () => H(R, M.detail)),
      "force-sync": () => R.forceSync(),
      "apply-query": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records)) return;
        const z = R.applyQuery(N.records, N.meta);
        typeof N.respondWith == "function" && N.respondWith(z);
      },
      "apply-sync": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records) || !Array.isArray(N.deletedIds)) return;
        const z = R.applySync(N.records, N.deletedIds, N.syncedAt, N.meta);
        typeof N.respondWith == "function" && N.respondWith(z);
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
  function C(R, M) {
    const N = R._mutationChain.then(async () => (w(R), await R.ready, w(R), M()));
    return R._mutationChain = N.then(() => {
    }, () => {
    }), N;
  }
  function q(R, M, N, z) {
    return C(R, async () => {
      if (await R._population, w(R), R.initializationError) throw R.initializationError;
      return z();
    }).catch((B) => {
      R._destroyed || (console.error("[ashlar-data-store] " + M + " failed:", B), I(R.dom, "ashlar-data-store:mutation-error", {
        store: R._name,
        action: M,
        requestId: N && N.requestId,
        error: B
      }));
    });
  }
  async function D(R, M) {
    const N = await y(R, M);
    w(R), R.totalCount = N, R.hasCache = R.isLoaded = R.canServe = !0;
  }
  async function O(R, { tempId: M, data: N = {}, requestId: z } = {}) {
    const B = { ...N, id: M };
    await D(R, { records: [B] }), R._destroyed || I(R.dom, "ashlar-data-store:created", { store: R._name, record: B, tempId: M, requestId: z });
  }
  async function F(R, { id: M, data: N = {}, requestId: z } = {}) {
    const B = await v(R._name, M);
    if (!B) throw new Error(`Record not found: ${M}`);
    const j = { ...B, ...N, id: N.id === void 0 ? B.id : N.id };
    await D(R, { records: [j], ids: j.id !== B.id ? [B.id] : [] }), R._destroyed || I(R.dom, "ashlar-data-store:updated", { store: R._name, record: j, previous: B, requestId: z });
  }
  async function P(R, { id: M, requestId: N } = {}) {
    const z = await v(R._name, M);
    z && await D(R, { ids: [z.id] }), R._destroyed || I(R.dom, "ashlar-data-store:deleted", {
      store: R._name,
      id: z ? z.id : M,
      requestId: N,
      ...!z && { missing: !0 }
    });
  }
  async function H(R, { ids: M = [], requestId: N } = {}) {
    const B = (await Promise.all(M.map((j) => v(R._name, j)))).filter(Boolean).map((j) => j.id);
    B.length && await D(R, { ids: B }), R._destroyed || I(R.dom, "ashlar-data-store:deleted", { store: R._name, ids: B, requestId: N });
  }
  function U(R) {
    let M = null;
    const N = R.dom.getAttribute("data-ashlar-data-store-seed");
    if (N && (M = document.getElementById(N), !M))
      try {
        M = document.querySelector(N);
      } catch {
      }
    return M || (M = R.dom.querySelector('script[type="application/json"]') || R.dom.querySelector("script")), M && M.textContent ? es(M.textContent) : null;
  }
  function W(R) {
    const M = U(R);
    return R._seedRecords = M, R._population = Promise.resolve(), M ? (R.lastSyncedAt = Math.floor(Date.now() / 1e3), R.totalCount = M.length, R.hasCache = !0, R.isLoaded = !0, R.canServe = !0, R.isInitialized = !0, R._readyTimer = setTimeout(() => {
      R._destroyed || (I(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "seed" }), R._destroyed || I(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: !0, lastSyncedAt: R.lastSyncedAt, count: R.totalCount, source: "seed" }));
    }, 0), R._population = f().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return y(R, { records: M, reset: !0 });
    }).then(() => {
      R._destroyed || (R._seedRecords = null);
    }), R._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : f().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return E(R._name);
    }).then(async (N) => {
      if (!R._destroyed) {
        if (N && N.schema_version !== d) {
          if (await y(R, { reset: !0 }), R._destroyed) return;
          N = null;
        }
        R.lastSyncedAt = (N == null ? void 0 : N.last_synced_at) || null, R.totalCount = (N == null ? void 0 : N.record_count) || 0, R.hasCache = (N == null ? void 0 : N.has_cache) === !0 || R.totalCount > 0, !(R.hasCache && (R.isLoaded = R.canServe = !0, I(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "cache" }), R._destroyed)) && (R.isInitialized = !0, I(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: R.hasCache, lastSyncedAt: R.lastSyncedAt, count: R.totalCount }));
      }
    }).catch((N) => {
      if (!R._destroyed)
        return R.isInitialized = !0, R.isLoaded = !1, R.canServe = !1, R.hasCache = !1, R.isSyncing = !1, R.initializationError = N, I(R.dom, "ashlar-data-store:initialization-error", { store: R._name, error: N }), { ok: !1, error: N };
    });
  }
  function J(R) {
    R.isSyncing = !0, I(R.dom, "ashlar-data-store:request-remote-sync", { since: R.lastSyncedAt });
  }
  const Y = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function ot(R, M, N) {
    return Ji(R, M, N);
  }
  function ut(R, M) {
    return Zi(M, R.presenters && R.presenters.computed);
  }
  function ce(R, M, N) {
    return Yi(M, N, R._searchFields, Y);
  }
  const Ie = (R) => R._seedRecords ? Promise.resolve(R._seedRecords) : k(R._name), ma = (R, M) => {
    if (!R._seedRecords) return v(R._name, M);
    const N = x(M), z = R._seedRecords.find((B) => B.id === M) || (N === void 0 ? null : R._seedRecords.find((B) => B.id === N));
    return Promise.resolve(z || null);
  };
  function Cn(R) {
    R._seedRecords = null, R._population = Promise.resolve();
  }
  T.prototype.getAll = function(R = {}) {
    const M = this;
    return Ie(M).then((N) => {
      const z = ce(M, N, R);
      return {
        data: ut(M, z.records),
        total: z.total,
        filtered: z.filtered
      };
    });
  }, T.prototype.getById = function(R) {
    return ma(this, R).then((M) => M ? ut(this, [M])[0] : null);
  }, T.prototype.count = function(R) {
    return !(R && Object.keys(R).length > 0) && !this._seedRecords ? A(this._name) : Ie(this).then((N) => ua(N, R).length);
  }, T.prototype.aggregate = function(R, M) {
    return Ie(this).then((N) => ot(N, R, M));
  }, T.prototype.setPresenters = function(R) {
    this.presenters = R;
  }, Object.defineProperty(T.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), T.prototype.applySync = function(R, M, N, z) {
    z = z || {};
    const B = this;
    return C(B, async () => {
      await B._population;
      const j = await y(B, { records: R, ids: M, resolveIds: !0, syncedAt: N, total: z.total });
      w(B), B.totalCount = j, B.hasCache = !0;
      const mt = !B.isLoaded;
      return B.isLoaded = !0, B.canServe = !0, B.isSyncing = !1, B.lastSyncedAt = N, mt ? (I(B.dom, "ashlar-data-store:loaded", { store: B._name, count: B.totalCount, meta: z }), B._destroyed || I(B.dom, "ashlar-data-store:ready", { store: B._name, count: B.totalCount, source: "server", meta: z })) : I(B.dom, "ashlar-data-store:synced", {
        store: B._name,
        added: R.length,
        deleted: M.length,
        changed: !0,
        meta: z
      }), { ok: !0 };
    }).catch((j) => {
      if (B._destroyed) return tr(j);
      B.isSyncing = !1;
      const mt = j && j.message ? j.message : String(j);
      return console.error("[ashlar-data-store] applySync failed:", j), I(B.dom, "ashlar-data-store:sync-error", {
        store: B._name,
        error: mt
      }), tr(j);
    });
  }, T.prototype.applyQuery = function(R, M) {
    M = M || {};
    const N = this;
    return C(N, async () => {
      try {
        await N._population;
      } catch {
        return N._destroyed ? [] : ut(N, R);
      }
      const z = await y(N, { records: R, snapshot: !1, total: M.total });
      return w(N), N.totalCount = z, R.length > 0 && (N.canServe = !0), ut(N, R);
    }).catch((z) => (N._destroyed || console.error("[ashlar-data-store] applyQuery failed:", z), []));
  }, T.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || J(this);
  }, T.prototype.fullReload = function() {
    const R = this;
    return C(R, async () => {
      await R._population.catch(() => {
      }), await y(R, { reset: !0, syncedAt: null }), Cn(R), R.isLoaded = R.hasCache = R.canServe = !1, R.lastSyncedAt = null, R.totalCount = 0, J(R);
    }).catch((M) => {
      if (!R._destroyed) throw M;
    });
  }, T.prototype.destroy = function() {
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
      p[this._name] === this && delete p[this._name], delete this.dom[e];
    }
  };
  function ga() {
    const R = Object.values(p);
    for (const B of R) clearTimeout(B._readyTimer);
    const M = R.map((B) => Promise.all([B.ready, B._population.catch(() => {
    }), B._mutationChain])), N = Promise.all(M).then(() => b()).then((B) => {
      if (!B) return !1;
      const j = Array.from(B.objectStoreNames);
      return new Promise((mt, kt) => {
        const vt = B.transaction(j, "readwrite");
        j.forEach((Qt) => vt.objectStore(Qt).clear()), vt.oncomplete = () => mt(!0), vt.onabort = () => kt(vt.error);
      });
    }).then((B) => {
      B && R.forEach((j) => {
        j._destroyed || (Cn(j), j.isLoaded = !1, j.canServe = !1, j.isInitialized = !0, j.initializationError = null, j.hasCache = !1, j.isSyncing = !1, j.lastSyncedAt = null, j.totalCount = 0);
      });
    }), z = N.catch(() => {
    });
    for (const B of R) B._mutationChain = z;
    return N;
  }
  const _a = "data-ashlar-data-store-frozen";
  function Ln(R, M) {
    R.setAttribute(_a, M);
  }
  const de = K(t, e, T, "ashlar-data-store", {
    attributes: i
  });
  de.clearAll = ga, de.init = de, de.setStorageKey = Pn, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = Pn);
})();
const ns = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Rt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const i = String(e);
    return n === 0 ? i.replace(/\/+$/, "") : i.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function rs(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, ns);
  if (e && typeof e == "object")
    for (const c in e)
      e[c] !== void 0 && e[c] !== null && e[c] !== "" && (n[c] = e[c]);
  const i = new URLSearchParams();
  return t.search && i.append(n.search, t.search), t.offset != null && i.append(n.offset, t.offset), t.limit != null && i.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (i.append(n.sortField, t.sort.field), i.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((c) => {
    const o = t.filters[c];
    Array.isArray(o) && o.length > 0 && i.append(c, o.join(","));
  }), i.toString();
}
function as(t, e, n) {
  let i = Rt(t, e);
  return n && (i += (i.indexOf("?") !== -1 ? "&" : "?") + n), i;
}
function er(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(f) {
    const l = f[e];
    l && l.refreshConfig();
  }
  function c(f) {
    return f.getAttribute("data-ashlar-api-path") || f.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const o = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: G, type: "string", fallback: "", effect: i, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: c, type: "string", fallback: "", effect: i, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: c, type: "string", fallback: "", effect: i, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: G, type: "json", fallback: null, effect: i, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: i, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: i, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: i, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: i, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: i, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: i, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, a = Q(o);
  function d(f) {
    return f.ok ? f.status === 204 ? null : f.json() : f.json().catch(() => null).then((l) => {
      const b = new Error("HTTP " + f.status + ": " + f.statusText);
      throw b.status = f.status, b.data = l, b;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function p(f, l) {
    return !f || l == null ? f || "query" : (s.has(f) || s.set(f, ++r), "page:" + s.get(f) + ":" + l);
  }
  function g(f) {
    return this.dom = f, $(this, f, a), f[e] = this, f[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, m(this), this;
  }
  g.prototype.refreshConfig = function() {
    const f = this.dom;
    this.credentials = "same-origin", this.headers = cr(this.rawHeaders);
    const l = {}, b = f.getAttribute("data-ashlar-api-param-offset");
    b && (l.offset = b);
    const h = f.getAttribute("data-ashlar-api-param-limit");
    h && (l.limit = h);
    const u = f.getAttribute("data-ashlar-api-param-search");
    u && (l.search = u);
    const _ = f.getAttribute("data-ashlar-api-param-sort-field");
    _ && (l.sortField = _);
    const S = f.getAttribute("data-ashlar-api-param-sort-dir");
    S && (l.sortDir = S), this.paramKeys = l;
    const k = f.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = k !== null ? +k : 200, I(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, g.prototype._reqHeaders = function(f) {
    const l = Object.assign({}, this.headers);
    return !l.Accept && !l.accept && (l.Accept = "application/json"), !l["Content-Type"] && !l["content-type"] && (l["Content-Type"] = "application/json"), f && (l["X-Idempotency-Key"] = f), l;
  }, g.prototype.cancel = function(f) {
    return f && this._inflight.has(f) ? (this._inflight.get(f).abort(), this._inflight.delete(f), !0) : !1;
  }, g.prototype.fetchDelta = function(f, l) {
    const b = this;
    let h = Rt(b.baseUrl, b.path);
    f != null && f !== "" && (h += (h.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(f));
    const u = l || "sync";
    b._inflight.has(u) && b._inflight.get(u).abort();
    const _ = new AbortController();
    return b._inflight.set(u, _), window.fetch(h, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: _.signal
    }).then(d).finally(function() {
      b._inflight.get(u) === _ && b._inflight.delete(u);
    });
  }, g.prototype.query = function(f, l) {
    const b = this, h = rs(f, b.paramKeys), u = as(b.baseUrl, b.path, h), _ = p(l, f && f.offset);
    b._inflight.has(_) && b._inflight.get(_).abort();
    const S = new AbortController();
    return b._inflight.set(_, S), window.fetch(u, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: S.signal
    }).then(d).finally(function() {
      b._inflight.get(_) === S && b._inflight.delete(_);
    });
  }, g.prototype.create = function(f, l, b) {
    const h = this;
    return window.fetch(Rt(h.baseUrl, l || h.path), {
      method: "POST",
      headers: h._reqHeaders(b),
      credentials: h.credentials,
      body: JSON.stringify(f)
    }).then(d);
  }, g.prototype.update = function(f, l, b, h, u) {
    const _ = this;
    b != null && (l = Object.assign({}, l, { expected_version: b }));
    const S = h ? Rt(_.baseUrl, h) : Rt(_.baseUrl, _.path, f);
    return window.fetch(S, {
      method: "PUT",
      headers: _._reqHeaders(u),
      credentials: _.credentials,
      body: JSON.stringify(l)
    }).then(d);
  }, g.prototype.delete = function(f, l, b) {
    const h = this;
    return window.fetch(Rt(h.baseUrl, l || h.path, f), {
      method: "DELETE",
      headers: h._reqHeaders(b),
      credentials: h.credentials
    }).then(d);
  }, g.prototype.bulkDelete = function(f, l, b) {
    const h = this;
    return window.fetch(Rt(h.baseUrl, l || h.path, "bulk-delete"), {
      method: "DELETE",
      headers: h._reqHeaders(b),
      credentials: h.credentials,
      body: JSON.stringify({ ids: f })
    }).then(d);
  };
  function m(f) {
    f._handlers = {
      sync: function(l) {
        const b = l.detail || {}, h = b.meta && b.meta.targetEl ? b.meta.targetEl : null;
        f.fetchDelta(b.since, h).then(function(u) {
          I(f.dom, "ashlar-api-connector:fetched", { data: u, since: b.since, meta: b.meta || null });
        }).catch(function(u) {
          u && u.name === "AbortError" || I(f.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: u.message,
            status: u.status || 0,
            data: u.data || null,
            since: b.since,
            meta: b.meta || null
          });
        });
      },
      query: function(l) {
        const b = l.detail || {}, h = b.query || b, u = b.meta && b.meta.targetEl ? b.meta.targetEl : null, _ = p(u, h.offset), S = f.queryDebounce;
        function k(v, A, E) {
          f.query(A, E).then(function(w) {
            const y = w || {};
            I(f.dom, "ashlar-api-connector:fetched", {
              data: y.data || (Array.isArray(y) ? y : []),
              total: y.total,
              filtered: y.filtered,
              offset: A.offset,
              queryGen: A.queryGen,
              meta: v.meta || null
            });
          }).catch(function(w) {
            w && w.name === "AbortError" || I(f.dom, "ashlar-api-connector:error", {
              action: "query",
              error: w.message,
              status: w.status || 0,
              data: w.data || null,
              meta: v.meta || null
            });
          });
        }
        if (S === 0) {
          k(b, h, u);
          return;
        }
        f._queryTimers.has(_) && clearTimeout(f._queryTimers.get(_));
        const x = setTimeout(function() {
          f._queryTimers.delete(_), k(b, h, u);
        }, S);
        f._queryTimers.set(_, x);
      },
      cancel: function(l) {
        const b = l.detail || {}, h = b.meta && b.meta.targetEl ? b.meta.targetEl : b.targetEl || b.key;
        h && f.cancel(h);
      },
      create: function(l) {
        const b = l.detail || {};
        f.create(b.data, b.url, b.idempotencyKey).then(function(h) {
          const u = er(h);
          I(f.dom, "ashlar-api-connector:created", {
            record: u.record,
            tempId: b.tempId,
            message: u.message,
            meta: b.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || I(f.dom, "ashlar-api-connector:error", {
            action: "create",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            tempId: b.tempId,
            meta: b.meta || null
          });
        });
      },
      update: function(l) {
        const b = l.detail || {};
        f.update(b.id, b.data, b.expected_version, b.url, b.idempotencyKey).then(function(h) {
          const u = er(h);
          I(f.dom, "ashlar-api-connector:updated", {
            record: u.record,
            id: b.id,
            message: u.message,
            meta: b.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || I(f.dom, "ashlar-api-connector:error", {
            action: "update",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            id: b.id,
            conflictData: h.status === 409 ? h.data : null,
            meta: b.meta || null
          });
        });
      },
      delete: function(l) {
        const b = l.detail || {};
        f.delete(b.id, b.url, b.idempotencyKey).then(function(h) {
          const u = h && h.message ? h.message : null;
          I(f.dom, "ashlar-api-connector:deleted", {
            response: h,
            id: b.id,
            message: u,
            meta: b.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || I(f.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            id: b.id,
            meta: b.meta || null
          });
        });
      },
      bulkDelete: function(l) {
        const b = l.detail || {};
        f.bulkDelete(b.ids, b.url, b.idempotencyKey).then(function(h) {
          const u = h && h.message ? h.message : null;
          I(f.dom, "ashlar-api-connector:bulk-deleted", {
            response: h,
            ids: b.ids,
            message: u,
            meta: b.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || I(f.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            ids: b.ids,
            meta: b.meta || null
          });
        });
      }
    }, f.dom.addEventListener("ashlar-api-connector:request-sync", f._handlers.sync), f.dom.addEventListener("ashlar-api-connector:request-query", f._handlers.query), f.dom.addEventListener("ashlar-api-connector:request-cancel", f._handlers.cancel), f.dom.addEventListener("ashlar-api-connector:request-create", f._handlers.create), f.dom.addEventListener("ashlar-api-connector:request-update", f._handlers.update), f.dom.addEventListener("ashlar-api-connector:request-delete", f._handlers.delete), f.dom.addEventListener("ashlar-api-connector:request-bulk-delete", f._handlers.bulkDelete);
  }
  g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const f = this;
    f._inflight && (f._inflight.forEach(function(l) {
      l.abort();
    }), f._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(l) {
      l && clearTimeout(l);
    }), this._queryTimers.clear()), this._handlers && (f.dom.removeEventListener("ashlar-api-connector:request-sync", f._handlers.sync), f.dom.removeEventListener("ashlar-api-connector:request-query", f._handlers.query), f.dom.removeEventListener("ashlar-api-connector:request-cancel", f._handlers.cancel), f.dom.removeEventListener("ashlar-api-connector:request-create", f._handlers.create), f.dom.removeEventListener("ashlar-api-connector:request-update", f._handlers.update), f.dom.removeEventListener("ashlar-api-connector:request-delete", f._handlers.delete), f.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", f._handlers.bulkDelete), f._handlers = null), delete this.dom[e], delete this.dom[n];
  }, K(t, e, g, "ashlar-api-connector", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(l) {
    const b = l[e];
    b && b.refreshConfig();
  }
  const c = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: G, type: "string", fallback: "", effect: i, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: G, type: "string", fallback: "", effect: i, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: G, type: "string", fallback: "", effect: i, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: i, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, o = Q(c);
  function a(l) {
    const b = l && l.content !== void 0 ? l.content : l, h = l && l.message ? l.message : null;
    return { content: b, message: h };
  }
  function d(l) {
    return this.dom = l, $(this, l, o), l[e] = this, l[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, f(this), this;
  }
  d.prototype.refreshConfig = function() {
    const l = this.dom;
    this.credentials = "same-origin";
    const b = l.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = cr(b, "ashlar-couchdb-connector"), this.auth && console.warn("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), b.toLowerCase().includes("authorization") && console.warn("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), I(l, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(l, b, h) {
    const u = Object.assign({}, Jt(l.headers, l.auth), h || {});
    return b && (u["Idempotency-Key"] = b), u;
  }
  d.prototype.fetchDelta = function(l) {
    const b = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const h = this._deltaController.signal, u = ["include_docs=true", "feed=normal"];
    l && u.push("since=" + encodeURIComponent(l));
    const _ = Ct(b.url, b.db, "_changes") + "?" + u.join("&");
    return window.fetch(_, { method: "GET", headers: Jt(b.headers, b.auth), credentials: b.credentials, signal: h }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const k = S.results || [];
      return {
        data: k.filter((x) => !x.deleted && x.doc).map((x) => Object.assign({}, x.doc, { id: x.doc._id })),
        deleted: k.filter((x) => x.deleted).map((x) => x.id),
        synced_at: S.last_seq || l || ""
      };
    }).finally(() => {
      b._deltaController && b._deltaController.signal === h && (b._deltaController = null);
    });
  };
  function r(l, b, h) {
    const u = Object.assign({ _id: b.id }, b);
    return u._id || delete u._id, window.fetch(Ct(l.url, l.db), {
      method: "POST",
      headers: s(l, h),
      credentials: l.credentials,
      body: JSON.stringify(u)
    }).then((_) => {
      if (!_.ok) throw new Error("HTTP " + _.status + ": " + _.statusText);
      return _.json();
    }).then((_) => {
      const S = a(_), k = S.content;
      return { record: Object.assign({}, u, { id: k.id, _id: k.id, _rev: k.rev }), message: S.message };
    });
  }
  d.prototype.create = function(l, b) {
    return r(this, l, b).then((h) => h.record);
  };
  function p(l, b, h, u) {
    const _ = Object.assign({ id: String(b), _id: String(b) }, h), S = _._rev || _.rev;
    return (S ? Promise.resolve(S) : window.fetch(Ct(l.url, l.db, null, b), { method: "GET", headers: Jt(l.headers, l.auth), credentials: l.credentials }).then((x) => {
      if (!x.ok) throw new Error("Could not retrieve document for revision mapping");
      return x.json().then((v) => v._rev);
    })).then((x) => {
      const v = Object.assign({}, _, { _rev: x });
      delete v.rev;
      const A = s(l, u, { "If-Match": x });
      return window.fetch(Ct(l.url, l.db, null, b), {
        method: "PUT",
        headers: A,
        credentials: l.credentials,
        body: JSON.stringify(v)
      }).then((E) => {
        if (E.ok) return E.json().then((w) => {
          const y = a(w);
          return { record: Object.assign({}, v, { _rev: y.content.rev }), message: y.message };
        });
        if (E.status === 409) return E.json().then((w) => {
          const y = new Error("Conflict");
          throw y.status = 409, y.data = w, y;
        });
        throw new Error("HTTP " + E.status + ": " + E.statusText);
      });
    });
  }
  d.prototype.update = function(l, b, h) {
    return p(this, l, b, h).then((u) => u.record);
  };
  function g(l, b, h, u) {
    return (h ? Promise.resolve(h) : window.fetch(Ct(l.url, l.db, null, b), { method: "GET", headers: Jt(l.headers, l.auth), credentials: l.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((k) => k._rev);
    })).then((S) => {
      const k = Ct(l.url, l.db, null, b) + "?rev=" + encodeURIComponent(S);
      return window.fetch(k, { method: "DELETE", headers: s(l, u), credentials: l.credentials }).then((x) => {
        if (!x.ok) throw new Error("HTTP " + x.status + ": " + x.statusText);
        return x.json();
      }).then((x) => {
        const v = a(x);
        return { response: v.content, message: v.message };
      });
    });
  }
  d.prototype.delete = function(l, b, h) {
    return g(this, l, b, h).then((u) => u.response);
  };
  function m(l, b, h) {
    return !b || b.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Ct(l.url, l.db, "_all_docs"), {
      method: "POST",
      headers: Jt(l.headers, l.auth),
      credentials: l.credentials,
      body: JSON.stringify({ keys: b })
    }).then((u) => {
      if (!u.ok) throw new Error("HTTP " + u.status + ": " + u.statusText);
      return u.json();
    }).then((u) => {
      const S = (u.rows || []).filter((k) => !k.error && k.value && k.value.rev).map((k) => ({ _id: k.id, _rev: k.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Ct(l.url, l.db, "_bulk_docs"), {
        method: "POST",
        headers: s(l, h),
        credentials: l.credentials,
        body: JSON.stringify({ docs: S })
      }).then((k) => {
        if (!k.ok) throw new Error("HTTP " + k.status + ": " + k.statusText);
        return k.json();
      }).then((k) => {
        const x = a(k);
        return { response: { ok: !0, results: x.content, deletedCount: S.length }, message: x.message };
      });
    });
  }
  d.prototype.bulkDelete = function(l, b) {
    return m(this, l, b).then((h) => h.response);
  };
  function f(l) {
    l._handlers = {
      sync: function(b) {
        const h = b.detail || {};
        l.fetchDelta(h.since).then(function(u) {
          I(l.dom, "ashlar-couchdb-connector:fetched", { data: u, since: h.since, meta: h.meta || null });
        }).catch(function(u) {
          u && u.name === "AbortError" || I(l.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: u.message,
            status: u.status || 0,
            since: h.since,
            meta: h.meta || null
          });
        });
      },
      create: function(b) {
        const h = b.detail || {};
        r(l, h.data, h.idempotencyKey).then(function(u) {
          I(l.dom, "ashlar-couchdb-connector:created", { record: u.record, tempId: h.tempId, message: u.message, meta: h.meta || null });
        }).catch(function(u) {
          I(l.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: u.message,
            status: u.status || 0,
            tempId: h.tempId,
            meta: h.meta || null
          });
        });
      },
      update: function(b) {
        const h = b.detail || {}, u = Object.assign({}, h.data);
        h.expected_version !== void 0 && (u._rev = h.expected_version), p(l, h.id, u, h.idempotencyKey).then(function(_) {
          I(l.dom, "ashlar-couchdb-connector:updated", { record: _.record, id: h.id, message: _.message, meta: h.meta || null });
        }).catch(function(_) {
          I(l.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: _.message,
            status: _.status || 0,
            id: h.id,
            data: _.status === 409 ? _.data : null,
            conflictData: _.status === 409 ? _.data : null,
            meta: h.meta || null
          });
        });
      },
      delete: function(b) {
        const h = b.detail || {};
        g(l, h.id, h.rev, h.idempotencyKey).then(function(u) {
          I(l.dom, "ashlar-couchdb-connector:deleted", { response: u.response, id: h.id, message: u.message, meta: h.meta || null });
        }).catch(function(u) {
          I(l.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: u.message,
            status: u.status || 0,
            id: h.id,
            meta: h.meta || null
          });
        });
      },
      bulkDelete: function(b) {
        const h = b.detail || {};
        m(l, h.ids, h.idempotencyKey).then(function(u) {
          I(l.dom, "ashlar-couchdb-connector:bulk-deleted", { response: u.response, ids: h.ids, message: u.message, meta: h.meta || null });
        }).catch(function(u) {
          I(l.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: u.message,
            status: u.status || 0,
            ids: h.ids,
            meta: h.meta || null
          });
        });
      }
    }, l.dom.addEventListener("ashlar-couchdb-connector:request-sync", l._handlers.sync), l.dom.addEventListener("ashlar-couchdb-connector:request-create", l._handlers.create), l.dom.addEventListener("ashlar-couchdb-connector:request-update", l._handlers.update), l.dom.addEventListener("ashlar-couchdb-connector:request-delete", l._handlers.delete), l.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", l._handlers.bulkDelete);
  }
  d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const l = this;
    l._deltaController && (l._deltaController.abort(), l._deltaController = null), l._handlers && (l.dom.removeEventListener("ashlar-couchdb-connector:request-sync", l._handlers.sync), l.dom.removeEventListener("ashlar-couchdb-connector:request-create", l._handlers.create), l.dom.removeEventListener("ashlar-couchdb-connector:request-update", l._handlers.update), l.dom.removeEventListener("ashlar-couchdb-connector:request-delete", l._handlers.delete), l.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", l._handlers.bulkDelete), l._handlers = null), delete this.dom[e], delete this.dom[n];
  }, K(t, e, d, "ashlar-couchdb-connector", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = 1e3, c = 3e4;
  function o(m) {
    const f = m[e];
    f && (f.command === "connect" ? f._open() : f._disconnect());
  }
  function a(m) {
    const f = m[e];
    !f || f.command !== "connect" || (f._drop("url-changed"), f._open());
  }
  const d = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: o, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: G, type: "string", fallback: "", effect: a, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = Q(d), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function p(m, f) {
    return m === "sync" ? { since: f.since } : m === "query" ? { query: f.query || {} } : m === "create" ? { data: f.data, idempotencyKey: f.idempotencyKey } : m === "update" ? { id: f.id, data: f.data, expected_version: f.expected_version, idempotencyKey: f.idempotencyKey } : m === "delete" ? { id: f.id, idempotencyKey: f.idempotencyKey } : { ids: f.ids, idempotencyKey: f.idempotencyKey };
  }
  function g(m) {
    this.dom = m, $(this, m, s), m[e] = this, m[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const f = this;
    this._onRequest = function(l) {
      f._request(r[l.type], l.detail || {});
    };
    for (const l in r) m.addEventListener(l, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  g.prototype._open = function() {
    if (this._socket || this._timer) return;
    const m = this, f = this.url;
    this._attempt++, this._status = "connecting", I(this.dom, "ashlar-websocket-connector:connecting", { url: f, attempt: this._attempt });
    let l;
    try {
      l = new WebSocket(f);
    } catch (b) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, b.message), this._held = [], I(this.dom, "ashlar-websocket-connector:disconnected", { url: f, code: 0, reason: b.message, willReconnect: !1 });
      return;
    }
    this._socket = l, l.onopen = function() {
      m._status = "connected", m._attempt = 0, I(m.dom, "ashlar-websocket-connector:connected", { url: f });
      const b = m._held;
      m._held = [];
      for (let h = 0; h < b.length; h++) m._send(b[h]);
    }, l.onmessage = function(b) {
      m._receive(b.data);
    }, l.onclose = function(b) {
      m._socket = null, m._status = "disconnected", m._failPending("connection closed");
      const h = m.command === "connect";
      I(m.dom, "ashlar-websocket-connector:disconnected", { url: f, code: b.code, reason: b.reason, willReconnect: h }), h && m._scheduleReconnect();
    };
  }, g.prototype._scheduleReconnect = function() {
    const m = this, f = Math.min(i * Math.pow(2, Math.max(0, this._attempt - 1)), c);
    this._timer = setTimeout(function() {
      m._timer = null, m._open();
    }, f);
  }, g.prototype._drop = function(m) {
    const f = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, m), this._socket = null), f && (this._status = "disconnected", this._failPending("connection closed"), I(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: m, willReconnect: !1 }));
  }, g.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, g.prototype._request = function(m, f) {
    const l = { ref: String(++this._seq), type: m, detail: f };
    this._status === "connected" ? this._send(l) : this.command === "connect" ? this._held.push(l) : this._fail(l, 0, "disconnected", null);
  }, g.prototype._send = function(m) {
    this._pending.set(m.ref, m), this._socket.send(JSON.stringify(Object.assign({ ref: m.ref, type: m.type }, p(m.type, m.detail))));
  }, g.prototype._receive = function(m) {
    let f;
    try {
      f = JSON.parse(m);
    } catch {
      console.warn("[ashlar-websocket-connector] Ignored a frame that is not JSON:", m);
      return;
    }
    if (f.ref !== void 0) {
      const l = this._pending.get(String(f.ref));
      if (!l) return;
      this._pending.delete(l.ref), f.ok ? this._resolve(l, f.content, f.message || null) : this._fail(l, f.status || 0, f.error, f.data);
      return;
    }
    f.type === "changes" && I(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: f.data || [], deleted: f.deleted || [], synced_at: f.synced_at },
      since: null,
      meta: null
    });
  }, g.prototype._resolve = function(m, f, l) {
    const b = m.detail, h = b.meta || null, u = this.dom;
    if (m.type === "sync")
      I(u, "ashlar-websocket-connector:fetched", { data: f, since: b.since, meta: h });
    else if (m.type === "query") {
      const _ = b.query || {}, S = f || {};
      I(u, "ashlar-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: _.offset,
        queryGen: _.queryGen,
        meta: h
      });
    } else m.type === "create" ? I(u, "ashlar-websocket-connector:created", { record: f, tempId: b.tempId, message: l, meta: h }) : m.type === "update" ? I(u, "ashlar-websocket-connector:updated", { record: f, id: b.id, message: l, meta: h }) : m.type === "delete" ? I(u, "ashlar-websocket-connector:deleted", { response: f, id: b.id, message: l, meta: h }) : I(u, "ashlar-websocket-connector:bulk-deleted", { response: f, ids: b.ids, message: l, meta: h });
  }, g.prototype._fail = function(m, f, l, b) {
    const h = m.detail;
    I(this.dom, "ashlar-websocket-connector:error", {
      action: m.type,
      error: l,
      status: f,
      data: b || null,
      conflictData: f === 409 && b || null,
      since: h.since,
      id: h.id,
      ids: h.ids,
      tempId: h.tempId,
      meta: h.meta || null
    });
  }, g.prototype._failAll = function(m, f) {
    for (let l = 0; l < m.length; l++) this._fail(m[l], 0, f, null);
  }, g.prototype._failPending = function(m) {
    const f = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(f, m);
  }, g.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m in r) this.dom.removeEventListener(m, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, K(t, e, g, "ashlar-websocket-connector", {
    attributes: d
  });
})();
function is(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function ss(t, e) {
  const n = !t || !!t.initializationError, i = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || i) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function os(t, e) {
  const n = t || {}, i = e || {}, c = n.filters && typeof n.filters == "object" ? n.filters : {}, o = i.filters && typeof i.filters == "object" ? i.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, c, o),
    search: i.search || n.search || "",
    sort: i.sort || n.sort || null
  };
}
class ls {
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
    const c = this._pending.get(i);
    return c ? (this._pending.delete(i), n ? c.reject(e.error || new Error("Store mutation failed")) : c.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = "data-ashlar-data-coordinator-search", c = "data-ashlar-data-coordinator-filters", o = "data-ashlar-data-coordinator-sort-field", a = "data-ashlar-data-coordinator-sort-direction", d = {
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
  }, s = Q(d), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function p(u) {
    const _ = u.getAttribute("data-ashlar-data-coordinator-connector");
    if (_) return u.querySelector(_) || document.querySelector(_) || document.getElementById(_);
    const S = u.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (S) return S;
    for (const k of u.querySelectorAll("*")) {
      if (k.ashlarConnector) return k;
      for (const x of k.attributes) if (x.name.startsWith("data-ashlar-") && x.name.endsWith("-connector")) return k;
    }
    return null;
  }
  function g(u) {
    var S;
    if (!u) return "ashlar-connector";
    if ((S = u.ashlarConnector) != null && S.namespace) return u.ashlarConnector.namespace;
    const _ = u.getAttribute("data-ashlar-connector");
    if (_ && _ !== "true") return _.startsWith("ashlar-") ? _ : "ashlar-" + _ + (_.endsWith("-connector") ? "" : "-connector");
    for (const k of u.attributes) if (k.name.startsWith("data-ashlar-") && k.name.endsWith("-connector")) return k.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function m(u) {
    const _ = this;
    return this.dom = u, $(this, u, s), this._name || console.warn("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", u), u[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new ls(), this._delivering = !1, this._queueQueryRefresh = Ft(() => {
      _._destroyed || _._refreshAll(null, !0);
    }), this.refreshMapper(), f(this), this._checkInitialSync(), this;
  }
  m.prototype._noAutosync = function(u) {
    var _;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((_ = u.storeEl) != null && _.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, m.prototype._isStale = function(u) {
    var S, k;
    const _ = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((S = u.storeEl) == null ? void 0 : S.getAttribute("data-ashlar-data-store-stale"));
    return _ === "never" || _ === "-1" ? !1 : !((k = u.store) != null && k.lastSyncedAt) || Date.now() / 1e3 - u.store.lastSyncedAt > (parseInt(_, 10) || 300);
  }, m.prototype._checkInitialSync = function() {
    const u = this, _ = this.findChildren();
    _.store && Promise.resolve(_.store.ready).then(() => {
      if (u._destroyed) return;
      const S = u.findChildren();
      S.store && S.connector && !u._noAutosync(S) && !S.store.isSyncing && (!S.store.hasCache || u._isStale(S)) && I(S.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((S) => u._reportError("store-initialize", S, null));
  }, m.prototype.refreshMapper = function() {
    var S, k;
    const u = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, _ = u && ((k = (S = window.Ashlar) == null ? void 0 : S.getDataMapper) == null ? void 0 : k.call(S, u)) || null;
    this.mapper = { ingress: (_ == null ? void 0 : _.ingress) || ((x) => x), egress: (_ == null ? void 0 : _.egress) || ((x) => x) };
  }, m.prototype.findChildren = function() {
    const u = this.dom.querySelector("[data-ashlar-data-store]"), _ = p(this.dom), S = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: u, connectorEl: _, queueEl: S, store: (u == null ? void 0 : u.ashlarDataStore) || null, connector: (_ == null ? void 0 : _.ashlarConnector) || (_ == null ? void 0 : _.ashlarApiConnector) || (_ == null ? void 0 : _.ashlarCouchDbConnector) || (_ == null ? void 0 : _.ashlarWebsocketConnector) || null, queue: (S == null ? void 0 : S.ashlarApiQueue) || null };
  }, m.prototype._fanOutRemote = function(u, _, S, k) {
    this._destroyed || (this.refreshMapper(), u.queue ? I(u.queueEl, "ashlar-api-queue:request-enqueue", S) : u.connector && I(u.connectorEl, g(u.connectorEl) + ":request-" + _, k));
  }, m.prototype._fanOutCreate = function(u, _, S) {
    const k = "_temp_" + _t(), x = this.mapper.egress(_);
    u.storeEl && I(u.storeEl, "ashlar-data-store:request-create", { tempId: k, data: x }), this._fanOutRemote(u, "create", { chainKey: k, op: "create", targetId: null, payload: x, expectedVersion: null, meta: { tempId: k, action: S } }, { data: x, url: S, meta: { entryId: _t(), queued: !1, op: "create", tempId: k } });
  }, m.prototype._fanOutUpdate = function(u, _, S, k, x) {
    const v = this, A = (E) => {
      if (v._destroyed) return;
      const w = v.mapper.egress(S);
      u.storeEl && I(u.storeEl, "ashlar-data-store:request-update", { id: _, data: w }), v._fanOutRemote(u, "update", { chainKey: _, op: "update", targetId: _, payload: w, expectedVersion: k, meta: { id: _, action: x, snapshot: E } }, { id: _, data: w, expected_version: k, url: x, meta: { entryId: _t(), queued: !1, op: "update", id: _, snapshot: E } });
    };
    u.store && typeof u.store.getById == "function" ? u.store.getById(_).then((E) => A(E ? Object.assign({}, E) : null)).catch(() => A(null)) : A(null);
  }, m.prototype._fanOutDelete = function(u, _) {
    const S = this, k = (x) => {
      S._destroyed || (u.storeEl && I(u.storeEl, "ashlar-data-store:request-delete", { id: _ }), S._fanOutRemote(u, "delete", { chainKey: _, op: "delete", targetId: _, payload: null, expectedVersion: null, meta: { id: _, snapshot: x } }, { id: _, meta: { entryId: _t(), queued: !1, op: "delete", id: _, snapshot: x } }));
    };
    u.store && typeof u.store.getById == "function" ? u.store.getById(_).then((x) => k(x ? Object.assign({}, x) : null)).catch(() => k(null)) : k(null);
  }, m.prototype._fanOutBulkDelete = function(u, _) {
    const S = _.join(",");
    u.storeEl && I(u.storeEl, "ashlar-data-store:request-bulk-delete", { ids: _ }), this._fanOutRemote(u, "bulk-delete", { chainKey: S, op: "bulk-delete", targetId: null, payload: { ids: _ }, expectedVersion: null, meta: { bulkKey: S, ids: _ } }, { ids: _, meta: { entryId: _t(), queued: !1, op: "bulk-delete", bulkKey: S } });
  }, m.prototype._requestStoreMutation = function(u, _, S) {
    if (!u.storeEl) return Promise.reject(new Error("Store element not found"));
    const k = _t(), x = this._mutationReceipts.wait(k);
    return I(u.storeEl, "ashlar-data-store:request-" + _, Object.assign({}, S, { requestId: k })), x;
  }, m.prototype._reportError = function(u, _, S) {
    this._destroyed || I(this.dom, "ashlar-data-coordinator:error", { operation: u, error: _, meta: S || null });
  }, m.prototype._owns = function(u) {
    var S;
    const _ = this._name || ((S = this.findChildren().storeEl) == null ? void 0 : S.id);
    return !!u && u === _;
  }, m.prototype._currentQuery = function() {
    const u = this.dom.getAttribute(o), _ = this.dom.getAttribute(a), S = new URLSearchParams(this.dom.getAttribute(c) || ""), k = {};
    for (const x of new Set(S.keys())) k[x] = S.getAll(x);
    return { search: this.dom.getAttribute(i) || "", filters: k, sort: u && _ ? { field: u, direction: _ } : null };
  }, m.prototype._refreshAll = function(u, _) {
    for (const [S, k, x] of r)
      for (const v of this.dom.ownerDocument.querySelectorAll(S))
        if (this._owns(v.getAttribute(k))) {
          if ((x === "table" || x === "list") && v.hasAttribute(x === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            I(v, "ashlar-" + x + (_ ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(v, x, null, u);
        }
  }, m.prototype._deliverWrites = function() {
    var _;
    if (this._delivering) return;
    this._delivering = !0;
    const u = this;
    Promise.resolve((_ = this.findChildren().store) == null ? void 0 : _.settled).then(() => {
      u._delivering = !1, u._destroyed || u._refreshAll(null, !1);
    });
  }, m.prototype._currentRead = function(u) {
    if (this._destroyed || !u.targetEl) return !1;
    const _ = this._boundQueries.get(u.targetEl);
    return _ && !this._owns(u.targetEl.getAttribute(_.attr)) ? !1 : u.requestId != null ? (_ == null ? void 0 : _.requestId) === u.requestId : u.queryGen == null || (_ == null ? void 0 : _.queryGen) == null || _.queryGen === u.queryGen;
  }, m.prototype._deliverRows = function(u, _, S, k) {
    const { targetEl: x, kind: v, offset: A, queryGen: E } = u;
    if (this._currentRead(u) && (A == null && I(x, "ashlar-" + v + ":set-loading", { loading: !1, queryGen: E }), this._currentRead(u))) {
      const w = { data: _, total: S, filtered: k, offset: A, queryGen: E };
      (v === "list" || v === "table") && typeof u.search == "string" && (w.search = u.search), I(x, "ashlar-" + v + ":set-data", w);
    }
  }, m.prototype._serveElement = function(u, _, S, k) {
    const x = this.findChildren(), v = x.store, A = this._boundQueries.get(u), E = S || A || {}, w = S ? S.queryGen : void 0, T = E.offset != null && (A == null ? void 0 : A.offset) != null && w === A.queryGen ? A.requestId : _t(), L = r.find(([, , F]) => F === _)[1];
    this._boundQueries.set(u, { ...E, queryGen: w, attr: L, requestId: T });
    const C = os(E, this._currentQuery()), q = { targetEl: u, kind: _, offset: E.offset, limit: E.limit, queryGen: w, requestId: T };
    (_ === "list" || _ === "table") && (q.search = C.search);
    const D = () => this._currentRead(q), O = this;
    return Promise.resolve(v == null ? void 0 : v.ready).then(() => {
      if (!D()) return;
      const F = ss(v, x.connector);
      if (_ === "table" || _ === "list" || _ === "chart") {
        if (F === "remote") {
          I(u, "ashlar-" + _ + ":set-loading", { loading: !0, queryGen: q.queryGen }), D() && I(x.connectorEl, g(x.connectorEl) + ":request-query", { query: C, meta: q });
          return;
        }
        return F !== "store" ? I(u, "ashlar-" + _ + ":set-loading", { loading: !1, queryGen: q.queryGen }) : v.getAll(C).then((P) => O._deliverRows(q, P.data, (k == null ? void 0 : k.total) ?? P.total, (k == null ? void 0 : k.filtered) ?? P.filtered));
      }
      if (_ === "options") {
        if (F === "remote") return I(x.connectorEl, g(x.connectorEl) + ":request-query", { query: {}, meta: q });
        if (F === "store") return v.getAll({}).then((P) => D() && I(u, "ashlar-options:set-data", { data: P.data }));
      }
      if (_ === "stat") {
        let P = S == null ? void 0 : S.filters;
        if (!P) {
          const H = u.getAttribute("data-ashlar-stat-filter");
          if (H != null && H.includes(":")) {
            const U = H.split(":");
            P = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (F === "remote") return I(x.connectorEl, g(x.connectorEl) + ":request-query", { query: { filters: P }, meta: q });
        if (F === "store") return v.count(P).then((H) => D() && I(u, "ashlar-stat:set-count", { count: H }));
      }
    }).catch((F) => {
      D() && (l(q), O._reportError(_ + "-query", F, { targetEl: u, kind: _ }));
    });
  };
  function f(u) {
    const _ = u._unsubs = [], S = (C, q, D) => {
      C.addEventListener(q, D), _.push(() => C.removeEventListener(q, D));
    };
    S(u.dom, "ashlar-data-store:request-remote-sync", (C) => {
      var D;
      u.refreshMapper();
      const q = u.findChildren();
      q.store && q.connector && I(q.connectorEl, g(q.connectorEl) + ":request-sync", { since: (D = C.detail) == null ? void 0 : D.since, meta: { op: "sync" } });
    });
    const k = (C) => typeof C == "string" || Number.isFinite(C), x = (C) => C && typeof C == "object" && !Array.isArray(C);
    S(u.dom, "ashlar-data-coordinator:request-create", ({ detail: C }) => {
      x(C == null ? void 0 : C.data) && u._fanOutCreate(u.findChildren(), C.data, C.action);
    }), S(u.dom, "ashlar-data-coordinator:request-update", ({ detail: C }) => {
      k(C == null ? void 0 : C.id) && x(C.data) && u._fanOutUpdate(u.findChildren(), C.id, C.data, C.expected_version, C.action);
    }), S(u.dom, "ashlar-data-coordinator:request-delete", ({ detail: C }) => {
      k(C == null ? void 0 : C.id) && u._fanOutDelete(u.findChildren(), C.id);
    }), S(u.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: C }) => {
      Array.isArray(C == null ? void 0 : C.ids) && C.ids.length && C.ids.every(k) && u._fanOutBulkDelete(u.findChildren(), C.ids);
    }), S(u.dom, "ashlar-api-queue:send", (C) => u._onQueueSend(C.detail || {})), S(u.dom, "ashlar-api-queue:failed", (C) => {
      var q;
      return u._reportError("queue-failed", ((q = C == null ? void 0 : C.detail) == null ? void 0 : q.error) || new Error("Queue failed"), (C == null ? void 0 : C.detail) || null);
    }), S(u.dom, "ashlar-data-store:initialized", (C) => {
      var D;
      const q = u.findChildren();
      q.store && !q.store.initializationError && q.connector && !u._noAutosync(q) && !q.store.isSyncing && (!((D = C.detail) != null && D.hasCache) || u._isStale(q)) && I(q.storeEl, "ashlar-data-store:request-force-sync");
    });
    const v = () => {
      const C = u.findChildren();
      C.store && !C.store.initializationError && C.connector && !u._noAutosync(C) && C.store.isInitialized && !C.store.isSyncing && I(C.storeEl, "ashlar-data-store:request-force-sync");
    };
    S(u.dom, "ashlar-websocket-connector:connected", v), S(document, "submit", (C) => u._onFormSubmit(C));
    const A = (C, q, D) => {
      var O;
      u._owns(C.target.getAttribute(D)) && u._serveElement(C.target, q, q === "stat" ? { filters: ((O = C.detail) == null ? void 0 : O.filters) || null } : q === "options" ? null : is(C.detail || {}), null);
    };
    S(document, "ashlar-table:request-data", (C) => A(C, "table", "data-ashlar-table-source")), S(document, "ashlar-list:request-data", (C) => A(C, "list", "data-ashlar-list-source")), S(document, "ashlar-chart:request-data", (C) => A(C, "chart", "data-ashlar-chart-source")), S(document, "ashlar-options:request-data", (C) => A(C, "options", "data-ashlar-options")), S(document, "ashlar-stat:request-count", (C) => A(C, "stat", "data-ashlar-stat"));
    const E = (C) => {
      u._mutationReceipts.resolve(C.detail), u._refreshAll(null, !1);
    }, w = (C) => {
      u._mutationReceipts.resolve(C.detail), u._deliverWrites();
    };
    S(u.dom, "ashlar-data-store:ready", E), S(u.dom, "ashlar-data-store:created", w), S(u.dom, "ashlar-data-store:updated", w), S(u.dom, "ashlar-data-store:deleted", w), S(u.dom, "ashlar-data-store:mutation-error", (C) => u._mutationReceipts.reject(C.detail)), S(u.dom, "ashlar-data-store:synced", (C) => {
      var q;
      (q = C.detail) != null && q.changed && u._refreshAll(C.detail.meta, !1);
    }), S(u.dom, "ashlar-search:change", (C) => {
      var D;
      C.preventDefault();
      const q = ((D = C.detail) == null ? void 0 : D.term) != null ? C.detail.term : "";
      q !== (u.dom.getAttribute(i) || "") && u.dom.setAttribute(i, q);
    }), S(u.dom, "ashlar-filter:change", (C) => {
      var U;
      C.preventDefault();
      const q = (U = C.detail) == null ? void 0 : U.key;
      if (!q) return;
      const D = (C.detail.values || []).slice(), O = u._currentQuery().filters, F = O[q];
      if (F ? F.length === D.length && F.every((W, J) => W === D[J]) : !D.length) return;
      D.length ? O[q] = D : delete O[q];
      const P = new URLSearchParams();
      Object.keys(O).forEach((W) => O[W].forEach((J) => P.append(W, J)));
      const H = P.toString();
      H ? u.dom.setAttribute(c, H) : u.dom.removeAttribute(c);
    }), S(u.dom, "ashlar-sort:change", (C) => {
      var P, H;
      C.preventDefault();
      const q = (P = C.detail) == null ? void 0 : P.field, D = (H = C.detail) == null ? void 0 : H.direction, O = q && D && D !== "none" ? { field: q, direction: D } : null, F = u._currentQuery().sort;
      !F && !O || F && O && F.field === O.field && F.direction === O.direction || (O ? (u.dom.setAttribute(o, O.field), u.dom.setAttribute(a, O.direction)) : (u.dom.removeAttribute(o), u.dom.removeAttribute(a)));
    });
    const y = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), T = u.findChildren().connectorEl;
    if (T) {
      const C = g(T);
      y.add(C), S(u.dom, C + ":connected", v);
    }
    const L = () => {
      const C = u.findChildren().store;
      (!C || C.initializationError) && u._refreshAll(null, !1);
    };
    y.forEach((C) => {
      S(u.dom, C + ":fetched", (q) => u._reconcileServerFetch(q.detail).catch((D) => {
        var F;
        const O = (F = q.detail) == null ? void 0 : F.meta;
        if (O != null && O.kind) {
          if (!u._currentRead(O)) return;
          l(O);
        }
        u._reportError("connector-fetch", D, O);
      })), S(u.dom, C + ":created", (q) => u._reconcileServerMutation("create", q.detail)), S(u.dom, C + ":updated", (q) => u._reconcileServerMutation("update", q.detail)), S(u.dom, C + ":deleted", (q) => u._reconcileServerMutation("ack", q.detail)), S(u.dom, C + ":bulk-deleted", (q) => u._reconcileServerMutation("ack", q.detail)), S(u.dom, C + ":created", L), S(u.dom, C + ":updated", L), S(u.dom, C + ":deleted", L), S(u.dom, C + ":bulk-deleted", L), S(u.dom, C + ":error", (q) => u._reconcileServerMutation("error", q.detail));
    });
  }
  m.prototype._onQueueSend = function(u) {
    this.refreshMapper();
    const _ = this.findChildren();
    if (!_.connector || !_.queue) return;
    const S = u.meta || {}, k = g(_.connectorEl), x = u.idempotencyKey || u.entryId, v = {
      create: () => I(_.connectorEl, k + ":request-create", { data: u.payload, url: S.action || null, idempotencyKey: x, meta: { entryId: u.entryId, queued: !0, op: "create", tempId: S.tempId } }),
      update: () => I(_.connectorEl, k + ":request-update", { id: u.targetId, data: u.payload, expected_version: u.expectedVersion, url: S.action || null, idempotencyKey: x, meta: { entryId: u.entryId, queued: !0, op: "update", id: u.targetId } }),
      delete: () => I(_.connectorEl, k + ":request-delete", { id: u.targetId, idempotencyKey: x, meta: { entryId: u.entryId, queued: !0, op: "delete", id: u.targetId } }),
      "bulk-delete": () => {
        var A;
        return I(_.connectorEl, k + ":request-bulk-delete", { ids: ((A = u.payload) == null ? void 0 : A.ids) || [], idempotencyKey: x, meta: { entryId: u.entryId, queued: !0, op: "bulk-delete", bulkKey: S.bulkKey } });
      }
    };
    v[u.op] && v[u.op]();
  }, m.prototype._onFormSubmit = function(u) {
    const _ = u.target;
    if (u.defaultPrevented) return;
    const S = _.hasAttribute(n) ? _.getAttribute(n) : null;
    if (S === null || (S ? !this._owns(S) : _.closest("[" + t + "]") !== this.dom)) return;
    const k = lr(_);
    if (k !== "POST" && k !== "PUT" && k !== "PATCH") return;
    u.preventDefault();
    const x = dn(_);
    delete x._method, delete x._token;
    const v = x.id, A = x.expected_version, E = _.getAttribute("action") || "", w = this.findChildren();
    delete x.id, delete x.expected_version, k === "POST" ? this._fanOutCreate(w, x, E) : this._fanOutUpdate(w, v, x, A, E);
  };
  function l({ targetEl: u, kind: _, offset: S, queryGen: k }) {
    _ !== "table" && _ !== "list" && _ !== "chart" || (S != null && I(u, "ashlar-" + _ + ":page-failed", { offset: S, queryGen: k }), I(u, "ashlar-" + _ + ":set-loading", { loading: !1, queryGen: k }));
  }
  m.prototype._reconcileServerFetch = async function(u) {
    if (!u) return;
    const _ = u.meta || {}, S = this.findChildren(), k = u.data;
    if (_.kind && !this._currentRead(_)) return;
    this.refreshMapper();
    const x = Array.isArray(k) ? k : (k == null ? void 0 : k.data) || [];
    if (!Array.isArray(x)) return;
    const v = Array.isArray(k == null ? void 0 : k.deleted) ? k.deleted : [], A = Array.isArray(k) ? Math.floor(Date.now() / 1e3) : (k == null ? void 0 : k.synced_at) ?? (k == null ? void 0 : k.since) ?? Math.floor(Date.now() / 1e3), E = x.map((q) => this.mapper.ingress(q)), w = !S.store || S.store.initializationError;
    if (w && !_.kind) return;
    if (!_.kind) return I(S.storeEl, "ashlar-data-store:request-apply-sync", {
      records: E,
      deletedIds: v,
      syncedAt: A,
      meta: { total: u.total, filtered: u.filtered }
    });
    const { targetEl: y, kind: T } = _;
    let L = E;
    w || I(S.storeEl, "ashlar-data-store:request-apply-query", {
      records: E,
      meta: { total: u.total },
      respondWith: (q) => {
        L = q;
      }
    });
    const C = await L;
    if (this._currentRead(_))
      if (T === "table" || T === "list" || T === "chart")
        this._deliverRows({ ..._, offset: u.offset ?? _.offset }, C, u.total ?? C.length, u.filtered ?? C.length);
      else if (T === "options") {
        const q = w ? C : (await S.store.getAll({})).data;
        this._currentRead(_) && I(y, "ashlar-options:set-data", { data: q });
      } else T === "stat" && I(y, "ashlar-stat:set-count", { count: u.filtered ?? u.total ?? E.length });
  }, m.prototype._reconcileServerMutation = function(u, _) {
    var x;
    if (!_) return;
    const S = this.findChildren(), k = _.meta || {};
    if (u === "create") {
      if (!_.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), k);
      const v = this.mapper.ingress(_.record);
      (S.storeEl ? this._requestStoreMutation(S, "update", { id: k.tempId, data: v }) : Promise.resolve()).then(() => {
        !this._destroyed && k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:resolve-create", { entryId: k.entryId, oldKey: k.tempId, newId: v.id });
      }).catch((A) => this._reportError("create-reconcile", A, k));
    } else if (u === "update") {
      const v = _.record ? this.mapper.ingress(_.record) : null;
      (S.storeEl && v ? this._requestStoreMutation(S, "update", { id: k.id, data: v }) : Promise.resolve()).then(() => {
        !this._destroyed && k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: k.entryId });
      }).catch((A) => this._reportError("update-reconcile", A, k));
    } else if (u === "ack")
      k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: k.entryId });
    else if (u === "error") {
      const v = _.status || ((x = _.error) == null ? void 0 : x.status) || 0;
      if (k.kind)
        return this._currentRead(k) ? (l(k), this._reportError("connector-error", _.error || _, k)) : void 0;
      k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:nack", { entryId: k.entryId, reason: v === 401 || v === 419 ? "auth" : v === 0 || v >= 500 ? "retry" : "drop" }), S.storeEl && (I(S.storeEl, "ashlar-data-store:request-sync-failed", { error: _.error || _, status: v }), k.queued || (k.op === "update" && k.snapshot ? I(S.storeEl, "ashlar-data-store:request-update", { id: k.id, data: k.snapshot }) : k.op === "create" && k.tempId ? I(S.storeEl, "ashlar-data-store:request-delete", { id: k.tempId }) : k.op === "delete" && k.snapshot && I(S.storeEl, "ashlar-data-store:request-create", { tempId: k.id, data: k.snapshot }))), this._reportError("connector-error", _.error || _, k);
    }
  }, m.prototype.destroy = function() {
    var u;
    if (this.dom[e]) {
      for (this._destroyed = !0; (u = this._unsubs) != null && u.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function b(u, _) {
    const S = u[e];
    if (S) {
      if (_ === "data-ashlar-data-coordinator-mapper") S.refreshMapper();
      else if (_ === i || _ === c || _ === o || _ === a) {
        if (_ === i) {
          const k = u.getAttribute(i) || "";
          u.hasAttribute("data-ashlar-search") && u.getAttribute("data-ashlar-search") !== k && u.setAttribute("data-ashlar-search", k);
        }
        S._queueQueryRefresh();
      }
    }
  }
  const h = K(t, e, m, "ashlar-data-coordinator", {
    attributes: d
  });
  h.init = h;
})();
const cs = "ashlar_api_queue", ds = 2, Z = "outbox", lt = "_queue_meta";
function ft(t, e) {
  return t.error || new Error(e);
}
function Ht(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function nr(t) {
  return "seq:" + t;
}
function _e(t) {
  return "paused:" + t;
}
function rr(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function us(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function hs(t, e, n, i) {
  const c = /* @__PURE__ */ new Map(), o = [], a = [];
  for (const d of t || [])
    c.has(d.chainKey) || c.set(d.chainKey, []), c.get(d.chainKey).push(d);
  return c.forEach((d, s) => {
    d.sort((p, g) => p.seq - g.seq);
    const r = d[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > i) {
        a.push({ chainKey: s, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > i) {
        a.push({ chainKey: s, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = i + n, r.updatedAt = i, o.push(r);
    }
  }), { entries: o, wakeups: a };
}
function fs(t, e, n, i, c) {
  const o = [], a = [];
  for (const d of t || []) {
    if (d.entryId === e) {
      a.push(d.entryId);
      continue;
    }
    d.chainKey === n && (d.chainKey = i, d.targetId === n && (d.targetId = i), d.meta && d.meta.id === n && (d.meta.id = i), d.meta && typeof d.meta.action == "string" && (d.meta.action = us(d.meta.action, n, i)), d.updatedAt = c, o.push(d));
  }
  return { changed: o, deleted: a };
}
class ps {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || cs, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const i = this.indexedDB.open(this.dbName, ds);
      i.onupgradeneeded = (c) => {
        const o = c.target.result;
        let a;
        o.objectStoreNames.contains(Z) ? a = c.target.transaction.objectStore(Z) : a = o.createObjectStore(Z, { keyPath: "entryId" }), a.indexNames.contains("by_scope_chain") || a.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), a.indexNames.contains("by_scope_seq") || a.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), o.objectStoreNames.contains(lt) || o.createObjectStore(lt, { keyPath: "key" });
      }, i.onerror = () => n(ft(i, "Queue database open failed")), i.onsuccess = (c) => {
        this._db = c.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const i = this.indexedDB.deleteDatabase(this.dbName);
      i.onsuccess = () => e(), i.onerror = () => n(ft(i, "Queue database delete failed")), i.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((i, c) => {
      const a = n.transaction(Z, "readonly").objectStore(Z).index("by_scope_seq").getAll(Ht(this.keyRange, e));
      a.onsuccess = () => i(a.result || []), a.onerror = () => c(ft(a, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((i) => i ? new Promise((c, o) => {
      const a = i.transaction([lt, Z], "readwrite"), d = a.objectStore(lt), s = a.objectStore(Z), r = nr(e);
      let p = null;
      const g = (f) => {
        const l = f + 1;
        p = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: l,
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
        }, d.put({ key: r, value: l }), s.put(p);
      }, m = d.get(r);
      m.onerror = () => o(ft(m, "Queue sequence read failed")), m.onsuccess = () => {
        const f = m.result;
        if (f && typeof f.value == "number") {
          g(f.value);
          return;
        }
        const l = s.index("by_scope_seq").getAll(Ht(this.keyRange, e));
        l.onerror = () => o(ft(l, "Queue sequence migration failed")), l.onsuccess = () => {
          const b = (l.result || []).reduce((h, u) => Math.max(h, u.seq || 0), 0);
          g(b);
        };
      }, a.oncomplete = () => c(p), a.onerror = () => o(a.error || new Error("Queue enqueue transaction failed")), a.onabort = () => o(a.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, i) {
    return this.open().then((c) => c ? new Promise((o, a) => {
      const d = c.transaction(Z, "readwrite"), s = d.objectStore(Z), r = s.index("by_scope_seq").getAll(Ht(this.keyRange, e)), p = this.now();
      let g = { entries: [], wakeups: [] };
      r.onerror = () => a(ft(r, "Queue claim read failed")), r.onsuccess = () => {
        g = hs(r.result || [], n, i, p);
        for (const m of g.entries) s.put(m);
      }, d.oncomplete = () => o(g), d.onerror = () => a(d.error || new Error("Queue claim transaction failed")), d.onabort = () => a(d.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (i, c) => (c.delete(i.entryId), { status: "acked", entry: i }));
  }
  nack(e, n, i, c) {
    c = c || {};
    const o = c.maxAttempts || 8, a = c.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((d) => d ? new Promise((s, r) => {
      const p = d.transaction([Z, lt], "readwrite"), g = p.objectStore(Z), m = p.objectStore(lt), f = g.get(n);
      let l = null;
      f.onerror = () => r(ft(f, "Queue nack read failed")), f.onsuccess = () => {
        const b = f.result;
        if (!(!b || b.scope !== e)) {
          if (i === "drop") {
            g.delete(b.entryId), l = { status: "dropped", entry: b };
            return;
          }
          if (rr(b), b.updatedAt = this.now(), i === "auth") {
            b.status = "pending", g.put(b), m.put({ key: _e(e), value: "auth" }), l = { status: "auth", entry: b };
            return;
          }
          if (i === "retry") {
            if (b.attempts = (b.attempts || 0) + 1, b.attempts >= o) {
              b.status = "failed", b.nextAttemptAt = 0, g.put(b), l = { status: "failed", entry: b };
              return;
            }
            const h = a[Math.min(b.attempts - 1, a.length - 1)];
            b.status = "pending", b.nextAttemptAt = this.now() + h, g.put(b), l = { status: "retry", entry: b, delay: h };
          }
        }
      }, p.oncomplete = () => s(l), p.onerror = () => r(p.error || new Error("Queue nack transaction failed")), p.onabort = () => r(p.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, i) {
    return this._remapTransaction(e, null, n, i);
  }
  resolveCreate(e, n, i, c) {
    return this._remapTransaction(e, n, i, c);
  }
  _remapTransaction(e, n, i, c) {
    return this.open().then((o) => o ? new Promise((a, d) => {
      const s = o.transaction(Z, "readwrite"), r = s.objectStore(Z), p = r.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let g = { changed: [], deleted: [] };
      p.onerror = () => d(ft(p, "Queue remap read failed")), p.onsuccess = () => {
        g = fs(p.result || [], n, i, c, this.now());
        for (const m of g.deleted) r.delete(m);
        for (const m of g.changed) r.put(m);
      }, s.oncomplete = () => a(g.changed), s.onerror = () => d(s.error || new Error("Queue remap transaction failed")), s.onabort = () => d(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((i, c) => {
      const o = n.transaction(Z, "readwrite"), a = o.objectStore(Z), d = a.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let s = 0;
      d.onerror = () => c(ft(d, "Queue failed-entry read failed")), d.onsuccess = () => {
        for (const r of d.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), rr(r), a.put(r), s++);
      }, o.oncomplete = () => i(s), o.onerror = () => c(o.error || new Error("Queue failed-entry reset failed")), o.onabort = () => c(o.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((i, c) => {
      const a = n.transaction(lt, "readonly").objectStore(lt).get(_e(e));
      a.onsuccess = () => {
        const d = a.result ? a.result.value : !1;
        i(d || !1);
      }, a.onerror = () => c(ft(a, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((i) => {
      if (i)
        return new Promise((c, o) => {
          const a = i.transaction(lt, "readwrite"), d = typeof n == "string" ? n : n ? "manual" : !1;
          a.objectStore(lt).put({ key: _e(e), value: d }), a.oncomplete = () => c(), a.onerror = () => o(a.error || new Error("Queue pause-state write failed")), a.onabort = () => o(a.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((i, c) => {
          const o = n.transaction([Z, lt], "readwrite"), d = o.objectStore(Z).index("by_scope_seq").openCursor(Ht(this.keyRange, e));
          d.onsuccess = (s) => {
            const r = s.target.result;
            r && (r.delete(), r.continue());
          }, d.onerror = () => c(ft(d, "Queue clear failed")), o.objectStore(lt).delete(nr(e)), o.objectStore(lt).delete(_e(e)), o.oncomplete = () => i(), o.onerror = () => c(o.error || new Error("Queue clear transaction failed")), o.onabort = () => c(o.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, i) {
    return this.open().then((c) => c ? new Promise((o, a) => {
      const d = c.transaction(Z, "readwrite"), s = d.objectStore(Z), r = s.get(n);
      let p = null;
      r.onerror = () => a(ft(r, "Queue entry read failed")), r.onsuccess = () => {
        const g = r.result;
        !g || g.scope !== e || (p = i(g, s));
      }, d.oncomplete = () => o(p), d.onerror = () => a(d.error || new Error("Queue entry transaction failed")), d.onabort = () => a(d.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], i = 8, c = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function o(r) {
    const p = r[e];
    p && p._drain();
  }
  const a = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: o, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, d = new ps({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: _t
  });
  function s(r) {
    this.dom = r, r[e] = this;
    const p = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (p ? p.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = _t(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const g = this;
    return d.open().then((m) => m ? d.getPaused(g.scope) : (console.warn("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((m) => {
      if (g._paused = !!m, g._paused) {
        const f = typeof m == "string" ? m : "auth";
        I(g.dom, "ashlar-api-queue:paused", { reason: f, restored: !0 });
      }
      return g._emitPendingCount();
    }).then(() => g._drain()).catch((m) => {
      console.error("[ashlar-api-queue] Initialization failed:", m), I(g.dom, "ashlar-api-queue:error", { operation: "initialize", error: m });
    }), this;
  }
  s.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, s.prototype._emitPendingCount = function() {
    const r = this;
    return d.allForScope(r.scope).then((p) => (I(r.dom, "ashlar-api-queue:pending-count", { count: p.length, scope: r.scope }), p.length === 0 && I(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), p));
  }, s.prototype._clearTimer = function(r) {
    const p = this._timers.get(r);
    p && (clearTimeout(p), this._timers.delete(r));
  }, s.prototype._scheduleTimer = function(r, p) {
    const g = Math.max(0, p), m = this._timers.get(r);
    m && clearTimeout(m);
    const f = this, l = setTimeout(() => {
      f._timers.delete(r), f._drain();
    }, g);
    this._timers.set(r, l);
  }, s.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = d.claimReady(r.scope, r._workerId, c).then((p) => {
      for (const g of p.wakeups)
        r._scheduleTimer(g.chainKey, g.at - Date.now());
      for (const g of p.entries)
        r._clearTimer(g.chainKey), I(r.dom, "ashlar-api-queue:send", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          op: g.op,
          targetId: g.targetId,
          payload: g.payload,
          expectedVersion: g.expectedVersion,
          idempotencyKey: g.entryId,
          meta: g.meta
        });
    }).catch((p) => {
      console.error("[ashlar-api-queue] Drain failed:", p), I(r.dom, "ashlar-api-queue:error", { operation: "drain", error: p });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, s.prototype._onEnqueue = function(r) {
    const p = this;
    return d.enqueue(p.scope, r.detail || {}).then((g) => {
      if (g)
        return p._emitPendingCount().then((m) => (I(p.dom, "ashlar-api-queue:enqueued", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          count: m.length
        }), p._drain()));
    }).catch((g) => {
      I(p.dom, "ashlar-api-queue:error", { operation: "enqueue", error: g });
    });
  }, s.prototype._onAck = function(r) {
    const p = this, g = r.detail || {};
    return d.ack(p.scope, g.entryId).then(() => p._emitPendingCount()).then(() => p._drain()).catch((m) => {
      I(p.dom, "ashlar-api-queue:error", { operation: "ack", entryId: g.entryId, error: m });
    });
  }, s.prototype._onNack = function(r) {
    const p = this, g = r.detail || {};
    return d.nack(p.scope, g.entryId, g.reason, {
      maxAttempts: i,
      backoff: n
    }).then((m) => {
      if (m)
        return m.status === "failed" ? I(p.dom, "ashlar-api-queue:failed", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey,
          attempts: m.entry.attempts
        }) : m.status === "retry" ? p._scheduleTimer(m.entry.chainKey, m.delay) : m.status === "auth" && (p._paused = !0, I(p.dom, "ashlar-api-queue:paused", { reason: "auth" }), I(p.dom, "ashlar-api-queue:auth-required", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey
        })), p._emitPendingCount().then(() => {
          if (m.status === "dropped") return p._drain();
        });
    }).catch((m) => {
      I(p.dom, "ashlar-api-queue:error", { operation: "nack", entryId: g.entryId, error: m });
    });
  }, s.prototype._onRemap = function(r) {
    const p = this, g = r.detail || {};
    return d.remap(p.scope, g.oldKey, g.newId).catch((m) => {
      I(p.dom, "ashlar-api-queue:error", { operation: "remap", error: m });
    });
  }, s.prototype._onResolveCreate = function(r) {
    const p = this, g = r.detail || {};
    return d.resolveCreate(p.scope, g.entryId, g.oldKey, g.newId).then(() => p._emitPendingCount()).then(() => p._drain()).catch((m) => {
      I(p.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: g.entryId,
        error: m
      });
    });
  }, s.prototype._onResume = function() {
    const r = this;
    return d.setPaused(r.scope, !1).then(() => (r._paused = !1, I(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((p) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "resume", error: p });
    });
  }, s.prototype._onPause = function() {
    const r = this;
    return d.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, I(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((p) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "pause", error: p });
    });
  }, s.prototype._onDrain = function() {
    const r = this;
    return d.resetFailed(r.scope).then(() => {
      const p = r._drainPromise;
      return p ? p.then(() => r._drain()) : r._drain();
    }).catch((p) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: p });
    });
  }, s.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((p) => clearTimeout(p)), r._timers.clear(), d.clear(r.scope).then(() => {
      r._paused = !1, I(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), I(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((p) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "clear", error: p });
    });
  }, s.prototype._bindEvents = function() {
    const r = this;
    r._handlers = {
      enqueue: (p) => r._onEnqueue(p),
      ack: (p) => r._onAck(p),
      nack: (p) => r._onNack(p),
      remap: (p) => r._onRemap(p),
      resolveCreate: (p) => r._onResolveCreate(p),
      resume: () => r._onResume(),
      pause: () => r._onPause(),
      drain: () => r._onDrain(),
      clear: () => r._onClear()
    }, r.dom.addEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.addEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.addEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.addEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.addEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.addEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.addEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.addEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.addEventListener("ashlar-api-queue:request-clear", r._handlers.clear);
  }, s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((p) => clearTimeout(p)), r._timers.clear(), delete r.dom[e];
  }, K(t, e, s, "ashlar-api-queue", {
    attributes: a
  });
})();
function ha(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Kt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function ms(t, e, n) {
  const i = ha(t);
  return i === null || i < 0 ? 0 : Math.min(i, Math.min(e, n) / 2);
}
function gs(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function _s(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function bs(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, i = e.xField || "label", c = e.yField || "value", o = e.includeZero !== !1, a = ms(e.padding, n.width, n.height), d = Array.isArray(t) ? t : [], s = [];
  for (let k = 0; k < d.length; k++) {
    const x = d[k] || {}, v = ha(x[c]);
    v !== null && s.push({
      record: x,
      sourceIndex: k,
      label: x[i] == null ? String(k + 1) : String(x[i]),
      value: v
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
  let r = s[0].value, p = s[0].value;
  for (let k = 1; k < s.length; k++)
    s[k].value < r && (r = s[k].value), s[k].value > p && (p = s[k].value);
  let g = r, m = p;
  o && (g = Math.min(0, g), m = Math.max(0, m)), g === m && (m === 0 ? m = 1 : m > 0 ? g = 0 : m = 0);
  const f = Math.max(1, n.width - a * 2), l = Math.max(1, n.height - a * 2), b = m - g, h = n.y + n.height - a - (0 - g) / b * l, u = [];
  for (let k = 0; k < s.length; k++) {
    const x = s[k], v = s.length === 1 ? 0.5 : k / (s.length - 1), A = n.x + a + v * f, E = n.y + n.height - a - (x.value - g) / b * l;
    u.push({
      record: x.record,
      sourceIndex: x.sourceIndex,
      label: x.label,
      value: x.value,
      x: A,
      y: E,
      pointString: Kt(A) + "," + Kt(E)
    });
  }
  const _ = u.map((k) => k.pointString).join(" ");
  let S = "";
  if (u.length > 0) {
    const k = u[0], x = u[u.length - 1], v = Kt(k.x) + "," + Kt(h), A = Kt(x.x) + "," + Kt(h);
    S = v + " " + _ + " " + A;
  }
  return {
    points: u,
    linePoints: _,
    areaPoints: S,
    count: u.length,
    min: r,
    max: p,
    domainMin: g,
    domainMax: m,
    baselineY: h
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(r) {
    const p = r[e];
    p && p.requestData();
  }
  function c(r) {
    const p = r[e];
    p && p._render();
  }
  const o = {
    "data-ashlar-chart": { prop: "name", type: "string", read: G, fallback: "", effect: c, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: i, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: i, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: c, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: c, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: c, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: c, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: c, description: "Forces Y axis scale to start at zero" }
  }, a = Q(o);
  function d(r, p) {
    r && (r.textContent = p);
  }
  function s(r) {
    this.dom = r, $(this, r, a), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const p = this;
    return this._onSetData = function(g) {
      const m = g.detail || {};
      p._data = Array.isArray(m.data) ? m.data : [], p.isLoaded = !0, p._setLoading(!1), p._render();
    }, this._onSetLoading = function(g) {
      p._setLoading(!!(g.detail && g.detail.loading));
    }, this._onRefresh = function() {
      p.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), p = r === null ? NaN : Number(r), g = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(p) && p >= 0 ? p : 16,
      type: g === "area" || g === "polygon" ? "area" : "line",
      viewBox: this.plot && gs(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, s.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const p = this.name + "-label", g = '[data-ashlar-template="' + p + '"]';
    if (!this.dom.querySelector(g) && !document.querySelector(g)) return;
    const m = at(this.dom, p, "ashlar-chart");
    if (!m) return;
    const f = X(this.dom);
    for (const l of r.points) {
      const b = m.cloneNode(!0);
      pn(b, {
        label: l.label,
        value: rt(l.value, f)
      }), this.labels.appendChild(b);
    }
  }, s.prototype._render = function() {
    const r = this._readOptions(), p = bs(this._data, r);
    this.model = p, this.line && (this.line.setAttribute("points", p.linePoints), this.line.toggleAttribute("hidden", p.count === 0)), this.area && (this.area.setAttribute("points", p.areaPoints), this.area.toggleAttribute("hidden", p.count === 0 || r.type !== "area"));
    const g = p.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", g), this.empty && this.empty.toggleAttribute("hidden", !g);
    const m = X(this.dom);
    d(this.minimum, rt(p.min, m)), d(this.maximum, rt(p.max, m)), d(this.count, rt(p.count, m)), this._renderLabels(p), I(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: p.count,
      min: p.min,
      max: p.max
    });
  }, s.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, I(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: _s(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, K(t, e, s, "ashlar-chart", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: G, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: G, fallback: "name", description: "Field name used for option visible label text" }
  }, i = Q(n);
  function c(o) {
    this.dom = o, $(this, o, i);
    const a = this;
    return this._onSetData = function(d) {
      d.detail && a._rebuild(d.detail.data || []);
    }, o.addEventListener("ashlar-options:set-data", this._onSetData), I(o, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  c.prototype._rebuild = function(o) {
    const a = this.dom, d = this._valueField, s = this._labelField, r = a.getAttribute("data-ashlar-value") || a.value, p = a.querySelectorAll("option");
    for (let m = p.length - 1; m >= 0; m--)
      p[m].value !== "" && a.removeChild(p[m]);
    for (let m = 0; m < o.length; m++) {
      const f = o[m], l = document.createElement("option");
      l.value = String(f[d]), l.textContent = f[s] != null ? f[s] : "", a.appendChild(l);
    }
    const g = a.options;
    for (let m = 0; m < g.length; m++)
      if (g[m].value === String(r)) {
        a.value = String(r);
        break;
      }
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, K(t, e, c, "ashlar-options", {
    attributes: n
  });
})();
function ys(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), i = t.slice(e + 1).trim();
  if (!n) return null;
  const c = {};
  return c[n] = [i], c;
}
function ws(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: G, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, i = Q(n);
  function c(o) {
    return this.dom = o, $(this, o, i), this._onSetCount = function(a) {
      o.textContent = ws(a.detail && a.detail.count), o.classList.remove("is-loading");
    }, o.addEventListener("ashlar-stat:set-count", this._onSetCount), I(o, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: ys(this._filterRaw)
    }), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, K(t, e, c, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", i = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set();
  let o = null;
  const a = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), d = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), s = "ashlar_icon:", r = "ashlar_icon:v", p = "1";
  function g() {
    try {
      if (localStorage.getItem(r) !== p) {
        for (let _ = localStorage.length - 1; _ >= 0; _--) {
          const S = localStorage.key(_);
          S && S.indexOf(s) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, p);
      }
    } catch {
    }
  }
  g();
  function m() {
    return o || (o = document.getElementById(t), o || (o = document.createElementNS("http://www.w3.org/2000/svg", "svg"), o.id = t, o.setAttribute("hidden", ""), o.setAttribute("aria-hidden", "true"), o.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(o, document.body.firstChild))), o;
  }
  function f(_) {
    return _.indexOf(n) === 0 ? d + "/" + _.slice(n.length) + ".svg" : a + "/" + _.slice(e.length) + ".svg";
  }
  function l(_, S) {
    const k = S.match(/viewBox="([^"]+)"/), x = k ? k[1] : "0 0 24 24", v = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), A = v ? v[1].trim() : "", E = S.match(/<svg([^>]*)>/i), w = E ? E[1] : "", y = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    y.id = _, y.setAttribute("viewBox", x), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(T) {
      const L = w.match(new RegExp(T + '="([^"]*)"'));
      L && y.setAttribute(T, L[1]);
    }), y.innerHTML = A, m().querySelector("defs").appendChild(y);
  }
  function b(_) {
    if (i.has(_) || c.has(_)) return;
    if (_.indexOf(n) === 0 && !d) {
      console.warn("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", _);
      return;
    }
    const S = _.slice(1);
    try {
      const x = localStorage.getItem(s + S);
      if (x) {
        l(S, x), i.add(_);
        return;
      }
    } catch {
    }
    c.add(_);
    const k = f(_);
    fetch(k).then(function(x) {
      if (!x.ok) throw new Error(x.status);
      return x.text();
    }).then(function(x) {
      l(S, x), i.add(_), c.delete(_);
      try {
        localStorage.setItem(s + S, x);
      } catch {
      }
    }).catch(function(x) {
      console.error("[ashlar-icon] Fetch failed for:", S, x), c.delete(_);
    });
  }
  function h(_) {
    const S = 'use[href^="' + e + '"], use[href^="' + n + '"]', k = _.querySelectorAll ? _.querySelectorAll(S) : [];
    if (_.matches && _.matches(S)) {
      const x = _.getAttribute("href");
      x && b(x);
    }
    Array.prototype.forEach.call(k, function(x) {
      const v = x.getAttribute("href");
      v && b(v);
    });
  }
  function u() {
    h(document), wt(function() {
      wn({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(_) {
          h(_);
        }
      }), $t(["href"], function(_) {
        if ((_.tagName ? _.tagName.toLowerCase() : "") === "use") {
          const k = _.getAttribute("href");
          k && (k.indexOf(e) === 0 || k.indexOf(n) === 0) && b(k);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", u) : u();
})();
const kn = /* @__PURE__ */ new Set([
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
function vs(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let i = 0; i <= e.length; i++) n[i] = [i];
  for (let i = 0; i <= t.length; i++) n[0][i] = i;
  for (let i = 1; i <= e.length; i++)
    for (let c = 1; c <= t.length; c++)
      e.charAt(i - 1) === t.charAt(c - 1) ? n[i][c] = n[i - 1][c - 1] : n[i][c] = Math.min(
        n[i - 1][c - 1] + 1,
        n[i][c - 1] + 1,
        n[i - 1][c] + 1
      );
  return n[e.length][t.length];
}
function As(t, e = kn) {
  if (e.has(t)) return null;
  let n = null, i = 1 / 0;
  const c = Math.max(3, Math.floor(t.length * 0.4));
  for (const o of e) {
    if (Math.abs(t.length - o.length) > 3 || Math.abs(t.length - o.length) >= i) continue;
    const a = vs(t, o);
    a < i && (i = a, n = o);
  }
  return i <= c ? n : null;
}
function fa(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Es(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const i = [], c = [n, ...n.querySelectorAll("*")];
  for (let o = 0; o < c.length; o++) {
    const a = c[o];
    if (a.attributes)
      for (let d = 0; d < a.attributes.length; d++) {
        const s = a.attributes[d];
        if (s.name.startsWith("data-ashlar-") && s.name.endsWith("-for")) {
          const r = (s.value || "").trim();
          if (!r) {
            i.push({
              type: "id-empty",
              element: a,
              attribute: s.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${a.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          e.getElementById(r) || e.querySelector("#" + fa(r)) || i.push({
            type: "id-unresolved",
            element: a,
            attribute: s.name,
            targetId: r,
            message: `[ashlar-debug] Unresolved ID reference: <${a.tagName.toLowerCase()} ${s.name}="${r}"> targets "#${r}", but no element with id="${r}" exists in the document.`
          });
        }
      }
  }
  return i;
}
function Ss(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const i = [], c = [n, ...n.querySelectorAll("*")];
  for (let o = 0; o < c.length; o++) {
    const a = c[o];
    if (a.attributes)
      for (let d = 0; d < a.attributes.length; d++) {
        const s = a.attributes[d];
        if (s.name.startsWith("data-ashlar-") && (s.name.endsWith("-source") || s.name.endsWith("-store")) && s.name !== "data-ashlar-data-store") {
          const p = (s.value || "").trim();
          if (!p) {
            i.push({
              type: "store-empty",
              element: a,
              attribute: s.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${a.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          const g = fa(p), m = e.querySelector(`[data-ashlar-data-store="${g}"], [data-ashlar-store="${g}"]`), f = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(p);
          !m && !f && i.push({
            type: "store-unresolved",
            element: a,
            attribute: s.name,
            storeName: p,
            message: `[ashlar-debug] Unresolved store reference: <${a.tagName.toLowerCase()} ${s.name}="${p}"> targets store "${p}", but no [data-ashlar-data-store="${p}"] exists in the document.`
          });
        }
      }
  }
  return i;
}
function Ts(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], i = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && i.unshift(e);
  const c = /* @__PURE__ */ new Map();
  for (let o = 0; o < i.length; o++) {
    const a = i[o], d = (a.getAttribute("data-ashlar-data-store") || "").trim();
    d && (c.has(d) || c.set(d, []), c.get(d).push(a));
  }
  for (const [o, a] of c.entries())
    a.length > 1 && n.push({
      type: "store-duplicate",
      storeName: o,
      elements: a,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${o}". Store names must be unique across the document.`
    });
  return n;
}
function ks(t = typeof document < "u" ? document : null, e = kn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const i = [], c = [n, ...n.querySelectorAll("*")];
  for (let o = 0; o < c.length; o++) {
    const a = c[o];
    if (a.attributes)
      for (let d = 0; d < a.attributes.length; d++) {
        const s = a.attributes[d];
        if (!s.name.startsWith("data-ashlar-") || e.has(s.name)) continue;
        const r = As(s.name, e);
        i.push({
          type: "attribute-unknown",
          element: a,
          attribute: s.name,
          suggestion: r,
          message: `[ashlar-debug] Unknown attribute "${s.name}" on <${a.tagName.toLowerCase()}>.${r ? ` Did you mean "${r}"?` : ""}`
        });
      }
  }
  return i;
}
function sn(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || kn, i = Es(t), c = Ss(t), o = Ts(t), a = ks(t, n), d = [
    ...i,
    ...c,
    ...o,
    ...a
  ];
  if (!e.silent)
    for (let s = 0; s < d.length; s++)
      console.warn(d[s].message);
  return {
    idIssues: i,
    storeIssues: c,
    uniquenessIssues: o,
    spellingIssues: a,
    total: d.length
  };
}
let ze = null;
function be(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !ln()) return;
  clearTimeout(ze);
  const i = () => {
    ze = setTimeout(() => {
      ze = null;
      const c = sn(t);
      n && n(c);
    }, e);
  };
  if (vr() > 0) return pt(i);
  i();
}
function Cs(t, e, n, i) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", i), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", i.oldValue, "→", i.newValue), console.groupEnd());
}
let Mt = [];
function Ls() {
  Mt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Mt.push(document.body);
}
function pa(t) {
  if (t === window || t === document)
    return Mt.indexOf(document.body) !== -1;
  for (let e = 0; e < Mt.length; e++)
    if (Mt[e].contains(t)) return !0;
  return !1;
}
function xs(t, e, n, i) {
  pa(n) && Cs(t, e, n, i);
}
function on() {
  Ls(), ba(Mt.length > 0 ? xs : null, Mt.length > 0 ? pa : null);
}
function ar() {
  on();
}
function qs() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, wt(function() {
    on(), $t(["data-ashlar-debug"], on);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  qs();
  function i(o) {
    return this.dom = o, be(o), ar(), this;
  }
  i.prototype.verify = function(o, a) {
    return sn(o || (this.dom ? this.dom.ownerDocument || this.dom : document), a);
  }, i.prototype.destroy = function() {
    delete this.dom[e], ar();
  };
  const c = K(t, e, i, "ashlar-debug", {
    attributes: n,
    onInit: (o) => be(o),
    onSubtreeChange: (o) => be(o)
  });
  c.verify = function(o, a) {
    return sn(o || document, a);
  }, c.schedule = function(o, a, d) {
    return be(o || document, a, d);
  };
})();
