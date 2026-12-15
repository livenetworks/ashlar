function ir() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function cn() {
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
      let a = null;
      for (let o = 1; o < e.length; o++)
        if (e[o] && e[o].nodeType === 1) {
          a = e[o];
          break;
        }
      if (!xt(a))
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
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: a
  }));
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.dispatch = I);
function V(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a);
  const o = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(o), o;
}
function sr(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, I(t.dom, e, a);
}
function Wt(t, e) {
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
function re(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Ft(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function wa(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function dn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function va(t, e) {
  return !t || !document.contains(t) || dn(t) || e && typeof t[e] != "function" ? !1 : re(t);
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
      const a = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: a }), a && e.classList.remove("hidden");
    }
    e.hidden = n;
  }
}
function jt(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function lr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function un(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, o = {}, l = t.elements, i = {};
  if (n)
    for (let c = 0; c < l.length; c++) {
      const s = l[c];
      s.name && s.type === "checkbox" && !s.disabled && (i[s.name] = (i[s.name] || 0) + 1);
    }
  for (let c = 0; c < l.length; c++) {
    const s = l[c];
    if (!(!s.name || s.disabled || s.type === "file" || s.type === "submit" || s.type === "button") && !(a && s.matches && s.matches(a)))
      if (s.type === "checkbox")
        n && i[s.name] === 1 ? o[s.name] = s.checked : (o[s.name] || (o[s.name] = []), s.checked && o[s.name].push(s.value));
      else if (s.type === "radio")
        s.checked && (o[s.name] = s.value);
      else if (s.type === "select-multiple") {
        o[s.name] = [];
        for (let r = 0; r < s.options.length; r++)
          s.options[r].selected && o[s.name].push(s.options[r].value);
      } else if (n && s.type === "hidden")
        o[s.name] = s.value;
      else if (n && (s.type === "number" || s.type === "range")) {
        const r = Number(s.value);
        o[s.name] = s.value === "" || isNaN(r) ? null : r;
      } else
        o[s.name] = s.value;
  }
  return o;
}
function ye(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function hn(t, e) {
  const n = t.elements, a = [], o = {};
  for (let l = 0; l < n.length; l++) {
    const i = n[l];
    i.name && i.type === "checkbox" && (o[i.name] = (o[i.name] || 0) + 1);
  }
  for (let l = 0; l < n.length; l++) {
    const i = n[l];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const c = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!c || !(c in e)) continue;
    const s = e[c];
    if (i.type === "checkbox") {
      if (Array.isArray(s))
        i.checked = s.indexOf(i.value) !== -1;
      else if (o[i.name] > 1) {
        const r = String(s).split(",").map(function(u) {
          return u.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = ye(s);
      a.push(i);
    } else if (i.type === "radio")
      i.checked = i.value === String(s), a.push(i);
    else if (i.type === "select-multiple") {
      if (Array.isArray(s))
        for (let r = 0; r < i.options.length; r++)
          i.options[r].selected = s.indexOf(i.options[r].value) !== -1;
      a.push(i);
    } else
      i.value = s, i.tagName === "SELECT" && s != null && i.setAttribute("data-ashlar-value", s), a.push(i);
  }
  return a;
}
function fn(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(o) {
      a ? a.call(this, o, (l) => e.set.call(this, l)) : e.set.call(this, o);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = ye, window.Ashlar.populateForm = hn, window.Ashlar.serializeForm = un, window.Ashlar.resolveFormMethod = lr);
function Ct(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Yt(t, e) {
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
function $t() {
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
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = hr, window.Ashlar.getLocaleFallback = Dt, window.Ashlar.ensureLocaleObserver = $t);
function Sa(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const c = t[i];
    let s = 0, r = a.length;
    for (; s < r; ) {
      const u = s + r >> 1;
      t[a[u]] < c ? s = u + 1 : r = u;
    }
    n[i] = s > 0 ? a[s - 1] : -1, a[s] = i;
  }
  const o = new Array(a.length);
  let l = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    o[i] = t[l], l = n[l];
  return o;
}
function Ta(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function At(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const o = /* @__PURE__ */ new Map();
  for (let h = 0; h < e.length; h++) o.set(e[h], h);
  const l = [];
  let i = !0, c = !1;
  for (let h = t.firstChild; h; h = h.nextSibling) {
    const p = o.get(h);
    if (p === void 0) {
      c = !0;
      continue;
    }
    l.length && p < l[l.length - 1] && (i = !1), l.push(p);
  }
  if (c)
    if (!l.length)
      t.textContent = "";
    else
      for (let h = t.firstChild; h; ) {
        const p = h.nextSibling;
        o.has(h) || t.removeChild(h), h = p;
      }
  const s = new Uint8Array(e.length), r = i ? l : Sa(l);
  for (let h = 0; h < r.length; h++) s[r[h]] = 1;
  let u = null, g = null, m = null;
  for (let h = e.length - 1; h >= 0; h--) {
    const p = e[h];
    if (p.parentNode !== t) {
      g || (g = document.createDocumentFragment()), g.insertBefore(p, g.firstChild), m = p;
      continue;
    }
    g && (t.insertBefore(g, u), g = null, u = m), !s[h] && p.nextSibling !== u && Ta(t, p, u), u = p;
  }
  g && t.insertBefore(g, u);
}
const he = /* @__PURE__ */ new Map();
function we(t, e) {
  let n = he.has(t) ? he.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? he.set(t, new WeakRef(n)) : he.delete(t)), n ? n.content.cloneNode(!0) : (console.warn("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function at(t, e, n) {
  if (t) {
    const a = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (a) return a.content.cloneNode(!0);
  }
  return we(e, n);
}
const pn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function te(t, e) {
  const n = e.parentElement, a = n ? n.closest(pn) : null;
  return a !== null && a !== t && t.contains(a);
}
function fr(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function st(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(pn) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let c = 0; c < a.length; c++) {
    const s = a[c], r = e[s.getAttribute("data-ashlar-field")];
    r === void 0 || n && te(t, s) || fr(s, r);
  }
  const o = t.querySelectorAll("[data-ashlar-attr]");
  for (let c = 0; c < o.length; c++) {
    const s = o[c];
    if (n && te(t, s)) continue;
    const r = s.getAttribute("data-ashlar-attr").split(",");
    for (let u = 0; u < r.length; u++) {
      const g = r[u].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), h = e[g[1].trim()];
      if (h !== void 0)
        if (h === null)
          s.hasAttribute(m) && s.removeAttribute(m), m === "value" && "value" in s && s.value !== "" && (s.value = "");
        else {
          const p = String(h);
          s.getAttribute(m) !== p && (s.setAttribute(m, p), m === "value" && "value" in s && (s.value = p));
        }
    }
  }
  const l = t.querySelectorAll("[data-ashlar-show]");
  for (let c = 0; c < l.length; c++) {
    const s = l[c], r = s.getAttribute("data-ashlar-show");
    r in e && !(n && te(t, s)) && s.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let c = 0; c < i.length; c++) {
    const s = i[c];
    if (n && te(t, s)) continue;
    const r = s.getAttribute("data-ashlar-class").split(",");
    for (let u = 0; u < r.length; u++) {
      const g = r[u].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), h = g[1].trim();
      h in e && s.classList.toggle(m, !!e[h]);
    }
  }
  return t;
}
function ka(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let a = 0; a < n.length; a++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[a], e ?? null), n[a].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      st(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(pn) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let o = 0; o < a.length; o++)
        n && te(e, a[o]) || fr(a[o], null);
    }
})));
function mn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const l = n.currentNode;
    l.textContent.indexOf("{{") !== -1 && (l.textContent = l.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, c) {
        return e[c] != null ? e[c] : "";
      }
    ));
  }
  const a = function(l, i) {
    return e[i] != null ? e[i] : "";
  }, o = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && o.push(t);
  for (let l = 0; l < o.length; l++) {
    const i = o[l], c = i.attributes;
    for (let s = 0; s < c.length; s++) {
      const r = c[s];
      r.value.indexOf("{{") !== -1 && i.setAttribute(r.name, r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a));
    }
  }
  return t;
}
const Ca = /\{\{\s*(\w+)\s*\}\}/g;
function xn(t, e) {
  return t.replace(Ca, function(n, a) {
    const o = e[a];
    return o ?? "";
  });
}
function pr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const l = n.currentNode;
    if (l.nodeValue.indexOf("{{") === -1) continue;
    const i = l.parentNode;
    e.push({ node: l, el: i.childNodes.length === 1 ? i : null, raw: l.nodeValue, last: l.nodeValue });
  }
  const a = [], o = Array.from(t.querySelectorAll("*"));
  o.push(t);
  for (let l = 0; l < o.length; l++) {
    const i = o[l].attributes;
    for (let c = 0; c < i.length; c++)
      i[c].value.indexOf("{{") !== -1 && a.push({ el: o[l], name: i[c].name, raw: i[c].value, last: i[c].value });
  }
  return { texts: e, attrs: a };
}
function je(t, e) {
  const n = t.texts;
  for (let o = 0; o < n.length; o++) {
    const l = n[o], i = xn(l.raw, e);
    i !== l.last && (l.last = i, l.el ? l.el.textContent = i : l.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let o = 0; o < a.length; o++) {
    const l = a[o], i = xn(l.raw, e);
    i !== l.last && (l.last = i, l.el.setAttribute(l.name, i), l.name === "value" && "value" in l.el && (l.el.value = i));
  }
}
function ve(t, e, n, a, o) {
  const l = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const r = n[s];
    r !== null && (l.has(r) ? i.add(r) : l.add(r));
  }
  if (!i.size || !xt(a)) return;
  const c = o ? o + ' "' + e + '"' : '"' + e + '"';
  console.warn(
    "[" + (t || "ashlar-core") + "] " + c + ": duplicate keys " + Array.from(i).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    a
  );
}
const qn = "data-ashlar-render-key", In = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function Rn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const o = t.slice(n, a), l = e.toLowerCase();
  In.lastIndex = 0;
  let i;
  for (; (i = In.exec(o)) !== null; )
    if (i[1].toLowerCase() === l) {
      const c = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return c !== "" ? c : null;
    }
  return null;
}
function Ae(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && Rn(t.html, e) || Rn(t.html, "id") : null : null;
}
function Vt() {
  const t = /* @__PURE__ */ new Map();
  return {
    add: function(e, n) {
      const a = t.get(e);
      a === void 0 ? t.set(e, n) : Array.isArray(a) ? a.push(n) : t.set(e, [1, a, n]);
    },
    take: function(e) {
      const n = t.get(e);
      if (n === void 0) return;
      if (!Array.isArray(n))
        return t.delete(e), n;
      const a = n[n[0]++];
      return n[0] >= n.length && t.delete(e), a;
    }
  };
}
function La(t, e, n, a, o, l) {
  const i = Vt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const u = r.nodeType === 1 ? r.getAttribute(qn) : null;
    u !== null && i.add(u, r);
  }
  const c = [], s = [];
  for (let r = 0; r < e.length; r++) {
    const u = e[r], g = String(a(u));
    c.push(g);
    let m = i.take(g);
    if (!m) {
      const h = we(n, l);
      if (!h || (mn(h, u), m = h.firstElementChild, !m)) continue;
      m.setAttribute(qn, g);
    }
    o(m, u, r), s.push(m);
  }
  At(t, s), ve(l || "ashlar-core", n, c, t, "renderList");
}
function gn(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let o = 0; o < a.length; o++)
    n[a[o].getAttribute(e)] = a[o].textContent, a[o].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = mn, window.Ashlar.fill = st, window.Ashlar.ashlarFill = ka, window.Ashlar.renderList = La);
function G(t, e, n) {
  const a = t.getAttribute(e);
  return a === null ? n : a;
}
function Gt(t, e, n) {
  const a = parseInt(t.getAttribute(e), 10);
  return isNaN(a) ? n : a;
}
function qt(t, e, n = !1) {
  const a = t.getAttribute(e);
  if (a === null) return !!n;
  const o = a.trim().toLowerCase();
  return !(o === "false" || o === "0");
}
function _n(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Oe = /* @__PURE__ */ new Map();
function mr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Oe.has(n)) return Oe.get(n);
  const a = new Set(t || []), o = function(l, i) {
    const c = l.getAttribute(i);
    return c !== null && a.has(c) ? c : e;
  };
  return Oe.set(n, o), o;
}
function gr(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function bn(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function _r(t, e, n, a, o) {
  if (!t || e === null) return !0;
  const l = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const c = (s) => {
    o ? console.warn(s, o) : console.warn(s);
  };
  if (i === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (c(`[${l}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (c(`[${l}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return c(`[${l}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (c(`[${l}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (c(`[${l}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (c(`[${l}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return c(`[${l}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function $(t, e, n) {
  for (const a in n) {
    const [o, l, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return o(e, l, i);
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
    const a = t[n];
    if (!a || !a.prop) continue;
    let o = a.read;
    if (!o && a.type)
      switch (a.type) {
        case "enum":
          o = mr(a.values, a.fallback);
          break;
        case "integer":
          o = Gt;
          break;
        case "float":
          o = gr;
          break;
        case "boolean":
          o = qt;
          break;
        case "list":
          o = _n;
          break;
        case "json":
          o = bn;
          break;
        case "string":
        default:
          o = G;
          break;
      }
    o || (o = G), e[a.prop] = [o, n, a.fallback];
  }
  return e;
}
function xa(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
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
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = $, window.Ashlar.attrSpec = Q, window.Ashlar.attrStr = G, window.Ashlar.attrInt = Gt, window.Ashlar.attrBool = qt, window.Ashlar.attrList = _n, window.Ashlar.attrEnum = mr, window.Ashlar.attrFloat = gr, window.Ashlar.attrJson = bn);
const Me = 100, Ve = /* @__PURE__ */ new Map();
let Ge = !1;
function Ia() {
  Ve.clear(), Ge = !1;
}
function br() {
  return ir() ? {} : null;
}
function yr(t, e, n, a) {
  let o = Ve.get(e);
  o || Ve.set(e, o = /* @__PURE__ */ new Map());
  let l = o.get(n);
  l || o.set(n, l = { count: 0, round: null }), l.round !== t && (l.round = t, Ge || (Ge = !0, setTimeout(Ia, 0)), ++l.count === Me && console.warn(
    n ? "[ashlar-core] " + a + ': the effect for "' + n + '" ran ' + Me + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + Me + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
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
function wr(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const l = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(l) && Ee(t, i), t.querySelectorAll) {
    const c = t.querySelectorAll(l);
    for (let s = 0; s < c.length; s++)
      Ee(c[s], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function Ra() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function Ne() {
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
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    e.byAttr.has(o) || e.byAttr.set(o, []), e.byAttr.get(o).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const o = e.byDeclaredAttr.get(a);
      o.some((l) => l.componentTag === t.componentTag) || o.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = qa(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const o of a)
        e.byReactive.has(o) || e.byReactive.set(o, []), e.byReactive.get(o).push(t);
  }
  t.persist && e.persist.push(t);
}
function Dn(t, e, n, a, o) {
  for (let l = 0; l < t.length; l++) {
    const i = t[l];
    if (!e[i.attribute]) continue;
    const s = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    s && (o && yr(o, e, n, i.componentTag), s(e, n, a));
  }
}
function Da(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, o = Ar(), l = o.byAttr.get(n), i = n.indexOf("data-") === 0 ? o.byReactive.get(n) : void 0, c = !!(o.byDeclaredAttr && o.byDeclaredAttr.has(n));
  if (!a && !l && !i && !(c && xt(t.target)))
    return;
  const s = t.target;
  if (t.oldValue !== s.getAttribute(n)) {
    if (c && xt(s)) {
      const r = o.byDeclaredAttr.get(n), u = s.getAttribute(n);
      for (let g = 0; g < r.length; g++)
        _r(r[g].spec, u, n, r[g].componentTag, s);
    }
    if (window.Ashlar._debugSink && (a || l || i) && window.Ashlar._debugSink("attr", n, s, { oldValue: t.oldValue, newValue: s.getAttribute(n) }), i && Dn(i, s, n, t.oldValue, e), a && o.reactiveWildcard.length && Dn(o.reactiveWildcard, s, n, t.oldValue, e), !!l)
      for (let r = 0; r < l.length; r++) {
        const u = l[r];
        if (u.handler) {
          u.handler(s, n, t.oldValue);
          continue;
        }
        u.onAttributeChange && s[u.attribute] ? u.onAttributeChange(s, n) : (wr(s, u.selector, u.attribute, u.ComponentFn), u.onInit && u.onInit(s));
      }
  }
}
function Sr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, wt(function() {
    new MutationObserver(function(e) {
      const n = br();
      for (let a = 0; a < e.length; a++)
        try {
          Da(e[a], n);
        } catch (o) {
          console.error("[ashlar-core] mutation handler failed", e[a].target, o);
        }
    }).observe(document.body, {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    });
  }, "ashlar-core"));
}
function yn() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function wn() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function On(t, e) {
  if (!document.contains(t))
    if (e.attribute) {
      const n = t[e.attribute];
      if (n && typeof n.destroy == "function")
        try {
          n.destroy();
        } catch (a) {
          console.error("[" + e.attribute + "] destroy failed", t, a);
        }
      delete t[e.attribute];
    } else e.onDestroy && e.onDestroy(t);
}
function Tr(t) {
  const e = yn();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const o = n.nodeType === 1 ? n : n.parentElement;
    if (o && (o.isContentEditable || o.closest && o.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = wn();
  if (t.target && a.length)
    for (let o = 0; o < a.length; o++) {
      const l = a[o], i = l.query, c = t.target.nodeType === 1 ? t.target.matches && t.target.matches(i) ? t.target : t.target.closest ? t.target.closest(i) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(i) : null;
      c && l.onSubtreeChange(c, t);
    }
  for (let o = 0; o < t.addedNodes.length; o++) {
    const l = t.addedNodes[o];
    if (l.nodeType !== 1) continue;
    const i = !!(l.firstElementChild || l.children && l.children.length);
    for (let c = 0; c < e.length; c++) {
      const s = e[c], r = s.query;
      if (r && (l.matches && l.matches(r) && (s.ComponentFn && Ee(l, s), s.onInit && s.onInit(l)), i && l.querySelectorAll)) {
        const u = l.querySelectorAll(r);
        for (let g = 0; g < u.length; g++)
          s.ComponentFn && Ee(u[g], s), s.onInit && s.onInit(u[g]);
      }
    }
  }
  for (let o = 0; o < t.removedNodes.length; o++) {
    const l = t.removedNodes[o];
    if (l.nodeType !== 1 || document.contains(l)) continue;
    const i = !!(l.firstElementChild || l.children && l.children.length);
    for (let c = 0; c < e.length; c++) {
      const s = e[c], r = s.query;
      if (r && (l.matches && l.matches(r) && On(l, s), i && l.querySelectorAll)) {
        const u = l.querySelectorAll(r);
        for (let g = 0; g < u.length; g++) On(u[g], s);
      }
    }
  }
}
function kr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, wt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            Tr(a);
          } catch (o) {
            console.error("[ashlar-core] lifecycle handler failed", a.target, o);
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
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (o.type === "childList")
      try {
        Tr(o);
      } catch (l) {
        console.error("[ashlar-core] lifecycle handler failed", o.target, l);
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
function Qt(t, e) {
  Er({ observed: t, handler: e }), Sr();
}
function Le(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  yn().push(t), t.onSubtreeChange && wn().push(t), kr();
}
function K(t, e, n, a, o = {}) {
  const l = o.extraAttributes || [], i = o.onAttributeChange || null, c = o.onSubtreeChange || null, s = o.onInit || null, r = o.onAttrChange || null, u = o.effects || null, g = o.attributes || null, m = g ? xa(g) : u, h = g ? new Set(Object.keys(g)) : null, p = o.persist || null;
  function _(x) {
    const v = x || document.body;
    if (wr(v, t, e, n), g && cn())
      for (const A in g) {
        const E = g[A], w = Array.from(v.querySelectorAll("[" + A + "]"));
        v.matches && v.matches("[" + A + "]") && w.push(v);
        for (let y = 0; y < w.length; y++) {
          const T = w[y];
          xt(T) && _r(E, T.getAttribute(A), A, a, T);
        }
      }
    s && s(v);
  }
  const f = [];
  if (t.indexOf("[") !== -1) {
    const x = /\[([\w-]+)/g;
    let v;
    for (; (v = x.exec(t)) !== null; )
      f.push(v[1]);
  } else
    f.push(t);
  Er({
    selector: t,
    attribute: e,
    componentTag: a,
    attributes: g,
    ComponentFn: n,
    onInit: s,
    observed: f.concat(l),
    onAttributeChange: i,
    onAttrChange: r,
    effects: m,
    declared: h,
    persist: p
  }), Sr();
  const d = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, b = o.subtreeQuery || (d ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: c,
    query: b
  };
  yn().push(S), c && b && wn().push(S), kr(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = _, window.Ashlar.registerComponent = K, window.Ashlar.observeLifecycle = Le, window.Ashlar.observeAttributes = Qt, window.Ashlar.withoutLifecycle = Cr);
  function k() {
    vr() > 0 ? pt(function() {
      _(document.body);
    }) : _(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", k) : k(), _;
}
function xe(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    if (!(a === "" || a == null) && (e = !0, !Number.isFinite(Number(a))))
      return "string";
  }
  return e ? "number" : "string";
}
function qe(t, e, n, a) {
  if (n === "number") {
    const i = parseFloat(t), c = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(c) ? 0 : c);
  }
  const o = t != null ? String(t) : "", l = e != null ? String(e) : "";
  return a ? a.compare(o, l) : o < l ? -1 : o > l ? 1 : 0;
}
function Pt(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const o = br();
      o && yr(o, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Pt);
function Lr(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, o = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const l = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, c = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let u = 0, g = 0, m = t.queryGen ?? 0, h = { sort: null, filters: {}, search: "" }, p = null, _ = 0, f = 0, d = 0, b = !1;
  function S(E) {
    s.set(E, ++_);
  }
  function k() {
    const E = Math.min(f, u), w = Math.min(d, u);
    if (w <= E) return [E, E];
    const y = Math.min(a, Math.floor(Math.max(0, e - (w - E)) / 2)), T = Math.max(0, E - y), L = Math.min(u, w + y);
    return [T, L];
  }
  function x() {
    return !!(h && (h.search || h.filters && Object.keys(h.filters).length));
  }
  function v() {
    const [E, w] = d > f ? k() : [0, Math.min(e, u)], y = Math.max(e, w - E);
    if (c.size <= y) return;
    const T = Array.from(c.keys()).sort(function(C, q) {
      const D = C >= E && C < w, O = q >= E && q < w;
      return D !== O ? D ? 1 : -1 : (s.get(C) || 0) - (s.get(q) || 0);
    });
    let L = 0;
    for (; c.size > y && L < T.length; )
      c.delete(T[L]), s.delete(T[L]), L++;
  }
  function A(E, w) {
    r.add(E), l(h, E, w);
  }
  return {
    get: function(E) {
      return c.get(E);
    },
    has: function(E) {
      return c.has(E);
    },
    peek: function() {
      return c.size ? c.values().next().value : void 0;
    },
    get logicalTotal() {
      return u;
    },
    get grandTotal() {
      return g;
    },
    get queryGen() {
      return m;
    },
    get size() {
      return c.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, w) {
      clearTimeout(p), f = E, d = w;
      for (let D = E; D < w; D++)
        c.has(D) && S(D);
      if (v(), u <= 0) return;
      const [y, T] = k();
      if (T <= y) return;
      const L = Math.floor(y / n), C = Math.floor(Math.max(0, T - 1) / n);
      let q = -1;
      for (let D = L; D <= C; D++) {
        const O = D * n, F = Math.min(n, u - O);
        let P = !1;
        const H = Math.max(O, y), U = Math.min(O + F, T);
        for (let W = H; W < U; W++)
          if (!c.has(W)) {
            P = !0;
            break;
          }
        if (P && !r.has(O)) {
          q = O;
          break;
        }
      }
      q !== -1 && (p = setTimeout(function() {
        A(q, n);
      }, o));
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
      b && (c.clear(), s.clear(), b = !1), g = E.total != null ? E.total : g, u = E.filtered != null ? E.filtered : E.data ? E.data.length : u;
      for (let L = 0; L < y.length; L++)
        y[L] != null && (c.set(w + L, y[L]), S(w + L));
      return r.delete(w), v(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (h = E), A(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(E) {
      m++, r.clear(), clearTimeout(p), E && (h = E), b = !0, A(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      m++, r.clear(), clearTimeout(p), b = !0;
      const E = Math.max(0, Math.floor(f / n) * n);
      A(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      m++, clearTimeout(p), c.clear(), s.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let w = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const y = E.windowSize < e;
        e = E.windowSize, y && v(), w = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (a = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (o = E.fetchDebounce), this.ensure(f, d), w && i();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (g = E, x() || (u = E), i());
    }
  };
}
const Se = 200, xr = 15;
function $e(t, e, n, a, o = xr, l = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / l), c = Math.min(i, Math.floor(Math.max(0, t) / n)), s = Math.max(0, c - o), r = Math.min(i, s + Math.ceil(e / n) + 2 * o);
  return {
    start: s * l,
    end: Math.min(a, r * l),
    topPadding: s * n,
    bottomPadding: (i - r) * n
  };
}
function qr(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const a = getComputedStyle(n);
    if ((a.overflowY === "auto" || a.overflowY === "scroll") && e.push(n), a.position === "fixed") break;
  }
  return e;
}
function Te(t, e) {
  const n = qr(t).concat(document.scrollingElement), a = n.map(function(o) {
    return o.scrollTop;
  });
  e(), n.forEach(function(o, l) {
    o.scrollTo({ top: a[l], behavior: "instant" });
  });
}
function Ir({ host: t, body: e, from: n = e, onFrame: a, onResize: o }) {
  let l = [], i = [], c = t.offsetWidth, s = !1, r = null;
  const u = new ResizeObserver(g);
  function g() {
    r === null && (r = requestAnimationFrame(h));
  }
  function m() {
    s = !0, g();
  }
  function h() {
    r = null;
    const f = c;
    c = t.offsetWidth, c && ((s || c !== f) && (s = !1, _(), p(), o()), a());
  }
  function p() {
    l = qr(n), l.concat(window).forEach(function(f) {
      f.addEventListener("scroll", g, { passive: !0 });
    }), l.concat(t).forEach(function(f) {
      u.observe(f);
    }), i = l.filter(function(f) {
      return f !== t && t.contains(f);
    }).concat(t).map(function(f) {
      return { el: f, value: f.style.overflowAnchor };
    }), i.forEach(function(f) {
      f.el.style.overflowAnchor = "none";
    });
  }
  function _() {
    l.concat(window).forEach(function(f) {
      f.removeEventListener("scroll", g);
    }), u.disconnect(), i.forEach(function(f) {
      f.el.style.overflowAnchor = f.value;
    });
  }
  return p(), window.addEventListener("resize", m, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const f = l.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      f.push({ top: 0, height: window.innerHeight });
      const d = f.reduce(function(S, k) {
        const x = Math.min(S.height, k.height), v = S.top + S.height - x;
        return { top: Math.max(S.top, Math.min(k.top, v)), height: x };
      }), b = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: d.top - b, height: d.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(f) {
      (l.find(function(b) {
        return b.scrollHeight > b.clientHeight;
      }) || window).scrollBy({ top: f, behavior: "instant" });
    },
    destroy: function() {
      _(), window.removeEventListener("resize", m), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Rr(t) {
  return (t || "").replace(/^#/, "");
}
function Ot(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = Rr(e);
  if (!a) return n;
  const o = a.split("&");
  for (let l = 0; l < o.length; l++) {
    const i = o[l];
    if (!i) continue;
    const c = i.indexOf(":"), s = c > -1 ? i.slice(0, c) : i, r = c > -1 ? i.slice(c + 1) : "";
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
  const e = Ot();
  return t in e ? e[t] : null;
}
function bt(t, e) {
  if (!t) return;
  const n = Ot();
  e == null ? delete n[t] : n[t] = String(e);
  const o = Object.keys(n).map(function(l) {
    const i = n[l];
    return i === "" ? l : l + ":" + encodeURIComponent(i);
  }).join("&");
  Rr(location.hash) !== o && (location.hash = o);
}
function vn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function Tt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function Dr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Qe(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Or(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function Xe(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), o = a ? a.split(",").map(function(l) {
    try {
      return decodeURIComponent(l);
    } catch {
      return l;
    }
  }).filter(Boolean) : [];
  return { key: n, values: o };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = Ot, window.Ashlar.hashGet = dt, window.Ashlar.hashSet = bt, window.Ashlar.hashLinkClick = vn, window.Ashlar.resolveHashNamespace = Tt, window.Ashlar.hashSortEncode = Dr, window.Ashlar.hashSortDecode = Qe, window.Ashlar.hashFilterEncode = Or, window.Ashlar.hashFilterDecode = Xe);
function Oa(t) {
  return (t || "").replace(/^\?/, "");
}
function Je(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = Oa(e);
  if (!a) return n;
  const o = new URLSearchParams(a);
  for (const [l, i] of o.entries())
    n[l] = i;
  return n;
}
function Bt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function Ie(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function Mt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "_" + e : a : e || null;
}
function Mr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ye(t, e) {
  if (t && typeof t == "string") {
    if (t.endsWith(".asc"))
      return { fieldOrColumn: t.slice(0, -4), direction: "asc" };
    if (t.endsWith(".desc"))
      return { fieldOrColumn: t.slice(0, -5), direction: "desc" };
  }
  if (e && typeof e == "object") {
    const n = e.sort_field || e.sort_by;
    if (n) {
      const a = e.sort_dir && String(e.sort_dir).toLowerCase() === "desc" ? "desc" : "asc";
      return { fieldOrColumn: n, direction: a };
    }
  }
  return null;
}
function Nr(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Ze(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = Je, window.Ashlar.queryGet = Bt, window.Ashlar.querySet = Ie, window.Ashlar.resolveQueryParam = Mt, window.Ashlar.querySortEncode = Mr, window.Ashlar.querySortDecode = Ye, window.Ashlar.queryFilterEncode = Nr, window.Ashlar.queryFilterDecode = Ze);
function ke(t, e, n, a) {
  const o = typeof a == "number" ? a : 4, l = window.innerWidth, i = window.innerHeight, c = e.width, s = e.height, r = (n || "bottom").split("-"), u = r[0], g = r[1] === "start" || r[1] === "end" ? r[1] : "center", m = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, h = m[u] || m.bottom;
  function p(S) {
    return S === "top" || S === "bottom" ? g === "start" ? t.left : g === "end" ? t.right - c : t.left + (t.width - c) / 2 : g === "start" ? t.top : g === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function _(S) {
    let k, x, v = !0;
    return S === "top" ? (k = t.top - o - s, x = p(S), k < 0 && (v = !1)) : S === "bottom" ? (k = t.bottom + o, x = p(S), k + s > i && (v = !1)) : S === "left" ? (k = p(S), x = t.left - o - c, x < 0 && (v = !1)) : (k = p(S), x = t.right + o, x + c > l && (v = !1)), { top: k, left: x, side: S, fits: v };
  }
  let f = null;
  for (let S = 0; S < h.length; S++) {
    const k = _(h[S]);
    if (k.fits) {
      f = k;
      break;
    }
  }
  f || (f = _(h[0]));
  let d = f.top, b = f.left;
  return c >= l ? b = 0 : (b < 0 && (b = 0), b + c > l && (b = l - c)), s >= i ? d = 0 : (d < 0 && (d = 0), d + s > i && (d = i - s)), { top: d, left: b, placement: f.side };
}
function tn(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, o = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const l = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = o, { width: l, height: i };
}
let ae = null;
const Ma = "ashlar:storage-salt:v1", Mn = 32768;
function Nn(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += Mn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + Mn, n))
    );
  return btoa(e);
}
function Fn(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let o = 0; o < n; o++)
    a[o] = e.charCodeAt(o);
  return a;
}
function Fr(t, e) {
  let n = ae, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function Na(t, e = {}) {
  if (!t)
    throw new Error("[ashlar-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", a = new TextEncoder();
  if (n === "sha256") {
    const s = await crypto.subtle.digest("SHA-256", a.encode(t));
    return crypto.subtle.importKey(
      "raw",
      s,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const o = e.salt || Ma, l = typeof o == "string" ? a.encode(o) : o, i = e.iterations || 1e5, c = await crypto.subtle.importKey(
    "raw",
    a.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: l,
      iterations: i,
      hash: "SHA-256"
    },
    c,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function Pn(t, e = {}) {
  if (!t) {
    ae = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    ae = await Na(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), ae = null, n;
  }
}
function fe() {
  return ae;
}
async function Fa(t, e, n) {
  const { key: a } = Fr(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const o = new TextEncoder(), l = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), c = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: l },
      a,
      o.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Nn(l),
      data: Nn(new Uint8Array(c))
    };
  } catch (o) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", o), new Error("[ashlar-crypto] Encryption failed: " + (o && o.message ? o.message : String(o)));
  }
}
async function Pa(t, e, n) {
  const { key: a, options: o } = Fr(e), l = o.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!a) {
    if (l)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (l)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const i = new TextDecoder(), c = Fn(t.iv), s = Fn(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: c },
      a,
      s
    ), u = i.decode(r);
    try {
      return JSON.parse(u);
    } catch {
      return u;
    }
  } catch (i) {
    if (l)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", i), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (i && i.message ? i.message : String(i)));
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
  const a = parseFloat(String(t)) || 0, o = parseFloat(String(e)) || 100, l = parseFloat(String(n)) || 0, i = Math.max(l, Math.min(a, o)), c = o - l;
  let s = 0;
  return c > 0 && (s = (i - l) / c * 100), s = Math.max(0, Math.min(100, s)), {
    value: a,
    min: l,
    max: o,
    clampedValue: i,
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
    const n = e < 1e11 ? e * 1e3 : e, a = new Date(n);
    return isNaN(a.getTime()) ? null : a;
  }
  if (typeof t == "string") {
    const n = t.trim();
    if (!n) return null;
    const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
    if (a) {
      const l = +a[1], i = +a[2], c = +a[3], s = new Date(l, i - 1, c);
      return s.getFullYear() !== l || s.getMonth() !== i - 1 || s.getDate() !== c ? null : s;
    }
    const o = new Date(n);
    return isNaN(o.getTime()) ? null : o;
  }
  return null;
}
function Ht(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), a = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + a;
}
const Et = {};
function oe(t) {
  const e = t || "default";
  if (!Et[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), a = n.formatToParts(1234.5);
    let o = "", l = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (o = a[i].value), a[i].type === "decimal" && (l = a[i].value);
    Et[e] = { groupSep: o, decimalSep: l, fmt: n };
  }
  return Et[e];
}
function An(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function Ba(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = oe(e), o = An(n, a.groupSep, a.decimalSep);
  if (o === "" || o === "-") return NaN;
  const l = parseFloat(o);
  return isNaN(l) ? NaN : l;
}
function rt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", o = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, l = n.userDecimals != null ? n.userDecimals : null;
  if (o !== null) {
    const i = a + "|max:" + o;
    return Et[i] || (Et[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: o
    })), Et[i].format(t);
  }
  if (l !== null && l > 0) {
    const i = a + "|exact:" + l;
    return Et[i] || (Et[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: l,
      maximumFractionDigits: l
    })), Et[i].format(t);
  }
  return oe(e).fmt.format(t);
}
function ee(t) {
  return String(t || "").trim().toLowerCase();
}
function en(t) {
  const e = ee(t);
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
  for (let a = 0; a < e.length; a++)
    if (n.indexOf(e[a]) === -1) return !1;
  return !0;
}
function Ha(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function En(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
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
  function a(i, c) {
    c = c || {};
    const s = Ka(i), r = za(i, c), u = Wa(s, r);
    ja(r) && e.has(u) && (e.get(u).abort(), e.delete(u));
    const g = new AbortController(), m = c.signal;
    let h = null;
    m && (m.aborted ? g.abort(m.reason) : (h = function() {
      g.abort(m.reason);
    }, m.addEventListener("abort", h, { once: !0 })));
    const p = Object.assign({}, c, { signal: g.signal });
    return e.set(u, g), t(i, p).finally(function() {
      m && h && m.removeEventListener("abort", h), e.get(u) === g && e.delete(u);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function o(i) {
    if (!i.detail || !i.detail.url) return;
    const c = i.target, s = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const u = new AbortController(), g = i.detail.signal;
    let m = null;
    g && (g.aborted ? u.abort(g.reason) : (m = function() {
      u.abort(g.reason);
    }, g.addEventListener("abort", m, { once: !0 }))), r && n.set(r, u);
    const h = { method: s, signal: u.signal };
    i.detail.body !== void 0 && (h.body = i.detail.body), window.fetch(i.detail.url, h).then(function(p) {
      g && m && g.removeEventListener("abort", m), r && n.get(r) === u && n.delete(r), I(c, "ashlar-http:response", {
        ok: p.ok,
        status: p.status,
        response: p
      });
    }).catch(function(p) {
      g && m && g.removeEventListener("abort", m), r && n.get(r) === u && n.delete(r), !(p && p.name === "AbortError") && I(c, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: p
      });
    });
  }
  function l(i) {
    const c = i.detail || {};
    c.all ? window.Ashlar.http.cancelAll() : c.key ? window.Ashlar.http.cancelByKey(c.key) : c.url && window.Ashlar.http.cancel(c.url);
  }
  document.addEventListener("ashlar-http:request", o), document.addEventListener("ashlar-http:cancel", l), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(i) {
      let c = !1;
      return e.forEach(function(s, r) {
        r.endsWith(" " + i) && (s.abort(), e.delete(r), c = !0);
      }), c;
    },
    cancelByKey: function(i) {
      return n.has(i) ? (n.get(i).abort(), n.delete(i), !0) : !1;
    },
    cancelAll: function() {
      e.forEach(function(i) {
        i.abort();
      }), e.clear(), n.forEach(function(i) {
        i.abort();
      }), n.clear();
    },
    get inflight() {
      const i = [];
      return e.forEach(function(c, s) {
        const r = s.indexOf(" ");
        i.push({ method: s.slice(0, r), url: s.slice(r + 1) });
      }), n.forEach(function(c, s) {
        i.push({ key: s });
      }), i;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", o), document.removeEventListener("ashlar-http:cancel", l), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: G, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = Q(n), o = /* @__PURE__ */ new Map();
  function l(i) {
    if (this.dom = i, $(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Ra(), this._held = !0;
    const c = this, s = this.url;
    let r = o.get(s);
    return r || (r = fetch(s).then(function(u) {
      if (!u.ok)
        throw new Error("HTTP error! status: " + u.status);
      return u.text();
    }).catch(function(u) {
      throw o.delete(s), u;
    }), o.set(s, r)), r.then(function(u) {
      if (c._destroyed) return;
      const g = document.createElement("template");
      g.innerHTML = u, c.dom.content.appendChild(g.content), I(c.dom, "ashlar-include:loaded", { target: c.dom, url: c.url }), c._held && (c._held = !1, Ne());
    }).catch(function(u) {
      c._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + c.url + ":", u), I(c.dom, "ashlar-include:error", { target: c.dom, url: c.url, error: u }), c._held && (c._held = !1, Ne()));
    }), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Ne()), delete this.dom[e]);
  }, K(t, e, l, "ashlar-include", {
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
  }, a = Q(n);
  function o(l) {
    this.dom = l, $(this, l, a), this._baseAction = l.getAttribute("action") || "";
    const i = this;
    function c() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let u = 0; u < r.length; u++)
        r[u].hasAttribute("data-ashlar-initial-value") || r[u].setAttribute("data-ashlar-initial-value", r[u].getAttribute("value") || "");
    }
    function s() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let u = 0; u < r.length; u++)
        r[u].value = r[u].getAttribute("data-ashlar-initial-value") || "";
    }
    return c(), this._onLnFill = function(r) {
      r.target === i.dom && (r.detail ? (c(), i.fill(r.detail), i._applyActionMode(r.detail)) : (i.dom.reset(), s()));
    }, this._onReset = function() {
      i._applyActionMode(null), s();
    }, l.addEventListener("ashlar-fill", this._onLnFill), l.addEventListener("reset", this._onReset), this;
  }
  o.prototype.fill = function(l) {
    const i = hn(this.dom, l);
    for (let c = 0; c < i.length; c++) {
      const s = i[c], r = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, o.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const l = this.dom.elements;
    for (let i = 0; i < l.length; i++) {
      const c = l[i], s = c.tagName === "SELECT" || c.type === "checkbox" || c.type === "radio";
      c.dispatchEvent(new Event(s ? "change" : "input", { bubbles: !0 }));
    }
  }, o.prototype._ensureMethodInput = function() {
    let l = this.dom.querySelector('input[name="_method"]');
    return l || (l = document.createElement("input"), l.type = "hidden", l.name = "_method", l.value = "", this.dom.appendChild(l)), l;
  }, o.prototype._applyActionMode = function(l) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const i = l && l.id != null && l.id !== "" ? l.id : null, c = this._ensureMethodInput();
    if (i !== null) {
      const s = this._actionEdit;
      s ? this.dom.setAttribute("action", s.replace(":id", encodeURIComponent(i))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(i)), c.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), c.value = "";
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, K(t, e, o, "ashlar-form", {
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
    const a = Object.keys(Bn);
    for (let o = 0; o < a.length; o++) {
      const l = a[o], i = Bn[l];
      t[i] && n.push(l);
    }
  }
  if (e) {
    const a = Array.from(e);
    for (let o = 0; o < a.length; o++)
      a[o] && n.indexOf(a[o]) === -1 && n.push(a[o]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", o = "ashlar-validate-valid", l = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function c(s) {
    this.dom = s, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, u = s.tagName, g = s.type, m = u === "SELECT" || g === "checkbox" || g === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(p) {
      const _ = p.detail && p.detail.error;
      if (!_) return;
      r._customErrors.add(_), r._touched = !0;
      const f = r._getErrorItems();
      if (f)
        for (let d = 0; d < f.length; d++)
          f[d].key === _ && f[d].el.classList.remove("hidden");
      s.classList.remove(o), s.classList.add(l), s.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(p) {
      const _ = p.detail && p.detail.error, f = r._getErrorItems();
      if (_) {
        if (r._customErrors.delete(_), f)
          for (let d = 0; d < f.length; d++)
            f[d].key === _ && f[d].el.classList.add("hidden");
      } else {
        if (f)
          for (let d = 0; d < f.length; d++)
            r._customErrors.has(f[d].key) && f[d].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, m || s.addEventListener("input", this._onInput), s.addEventListener("change", this._onChange), s.addEventListener("ashlar-validate:set-custom", this._onSetCustom), s.addEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const h = s.form;
    return h && (h.hasAttribute("novalidate") || h.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(p) {
      r._touched = !0, !r.validate() && p.detail && p.detail.invalidFields && p.detail.invalidFields.push(r.dom);
    }, h.addEventListener("reset", this._onFormReset), h.addEventListener("ashlar-validate:request-validate", this._onValidateRequest), h._ashlarValidateGateBound || (h._ashlarValidateGateBound = !0, h.addEventListener("submit", function(p) {
      const _ = { invalidFields: [] };
      I(h, "ashlar-validate:request-validate", _), _.invalidFields.length > 0 && (p.preventDefault(), _.invalidFields.sort((f, d) => f.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), _.invalidFields[0].focus());
    }))), Va(s) && (this._touched = !0, this.validate()), this;
  }
  c.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const s = this.dom.closest(":has(> [" + n + "])");
    if (s) {
      const r = s.querySelector("[" + n + "]");
      if (r) {
        const u = r.querySelectorAll("[" + a + "]");
        this._errorItems = [];
        for (let g = 0; g < u.length; g++)
          this._errorItems.push({
            el: u[g],
            key: u[g].getAttribute(a)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, c.prototype.validate = function() {
    const s = this.dom, r = s.validity, u = Un(r, this._customErrors.size), g = Ga(r, this._customErrors), m = this._getErrorItems();
    if (m)
      for (let _ = 0; _ < m.length; _++) {
        const f = !g.includes(m[_].key);
        m[_].el.classList.contains("hidden") !== f && m[_].el.classList.toggle("hidden", f);
      }
    s.classList.contains(o) !== u && s.classList.toggle(o, u), s.classList.contains(l) === u && s.classList.toggle(l, !u);
    const h = u ? "false" : "true";
    return s.getAttribute("aria-invalid") !== h && s.setAttribute("aria-invalid", h), I(s, u ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: s, field: s.name, errors: g }), u;
  }, c.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(o) && this.dom.classList.remove(o), this.dom.classList.contains(l) && this.dom.classList.remove(l), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const s = this._getErrorItems();
    if (s)
      for (let r = 0; r < s.length; r++)
        s[r].el.classList.contains("hidden") || s[r].el.classList.add("hidden");
  }, Object.defineProperty(c.prototype, "isValid", {
    get: function() {
      return Un(this.dom.validity, this._customErrors.size);
    }
  }), c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const s = this.dom.form;
    s && (this._onFormReset && s.removeEventListener("reset", this._onFormReset), this._onValidateRequest && s.removeEventListener("ashlar-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(o, l), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, K(t, e, c, "ashlar-validate", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let o = null;
  const l = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(p) {
    return this.dom = p, c(p), this;
  }
  i.prototype.destroy = function() {
    u(this.dom);
  };
  function c(p) {
    const _ = m(p);
    s(_.links), r(_.forms);
  }
  function s(p) {
    for (const _ of p) {
      if (_[e + "Trigger"] || _.hostname && _.hostname !== window.location.hostname) continue;
      const f = _.getAttribute("href");
      if (f && f.includes("#")) continue;
      const d = function(b) {
        if (!or(b, _)) return;
        const S = b.target.closest(a);
        if (S && S !== _ && _.contains(S)) return;
        b.preventDefault();
        const k = _.getAttribute("href");
        k && g("GET", k, null, _);
      };
      _.addEventListener("click", d), _[e + "Trigger"] = d;
    }
  }
  function r(p) {
    for (const _ of p) {
      if (_[e + "Trigger"]) continue;
      if (_.hasAttribute(n)) {
        _[e + "ScopeWarned"] || (_[e + "ScopeWarned"] = !0, console.warn("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const f = function(d) {
        if (d.defaultPrevented) return;
        d.preventDefault();
        const b = _.method.toUpperCase(), S = _.action, k = new FormData(_);
        for (const x of _.querySelectorAll('button, input[type="submit"]'))
          x.disabled = !0;
        g(b, S, k, _, function() {
          for (const x of _.querySelectorAll('button, input[type="submit"]'))
            x.disabled = !1;
        });
      };
      _.addEventListener("submit", f), _[e + "Trigger"] = f;
    }
  }
  function u(p) {
    if (!p[e]) return;
    const _ = m(p);
    for (const f of _.links)
      f[e + "Trigger"] && (f.removeEventListener("click", f[e + "Trigger"]), delete f[e + "Trigger"]);
    for (const f of _.forms)
      f[e + "Trigger"] && (f.removeEventListener("submit", f[e + "Trigger"]), delete f[e + "Trigger"]);
    delete p[e];
  }
  function g(p, _, f, d, b) {
    if (V(d, "ashlar-ajax:before-start", { method: p, url: _ }).defaultPrevented) return;
    p === "GET" && o && o(), I(d, "ashlar-ajax:start", { method: p, url: _ }), d.classList.add("ashlar-ajax--loading");
    const k = document.createElement("span");
    k.className = "ashlar-ajax-spinner", d.appendChild(k);
    function x() {
      d.classList.remove("ashlar-ajax--loading");
      const T = d.querySelector(".ashlar-ajax-spinner");
      T && T.remove(), b && b();
    }
    let v = _;
    const A = document.querySelector('meta[name="csrf-token"]'), E = A ? A.getAttribute("content") : null;
    f instanceof FormData && E && f.append("_token", E);
    const w = {
      method: p,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (w.headers["X-CSRF-TOKEN"] = E), p === "GET" && f) {
      const T = new URLSearchParams(f);
      v = _ + (_.includes("?") ? "&" : "?") + T.toString();
    } else p !== "GET" && f && (w.body = f);
    let y = null;
    if (p === "GET") {
      const T = new AbortController();
      w.signal = T.signal, y = function() {
        o = null, T.abort(), x(), I(d, "ashlar-ajax:aborted", { method: p, url: v });
      }, o = y;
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
      y && o === y && (o = null);
      const L = T.status, C = T.data, q = T.parseError;
      if (T.ok && !q) {
        if (C && C.title && (document.title = C.title), C && C.content)
          for (const D in C.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = C.content[D]);
          }
        if (d.tagName === "A") {
          const D = d.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else d.tagName === "FORM" && d.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", v);
        I(d, "ashlar-ajax:success", { method: p, url: v, data: C });
      } else
        I(d, "ashlar-ajax:error", {
          method: p,
          url: v,
          status: L,
          data: C,
          error: q || null
        });
      x(), I(d, "ashlar-ajax:complete", { method: p, url: v });
    }).catch(function(T) {
      T && T.name === "AbortError" || (y && o === y && (o = null), I(d, "ashlar-ajax:error", { method: p, url: v, status: 0, data: null, error: T }), x(), I(d, "ashlar-ajax:complete", { method: p, url: v }));
    });
  }
  function m(p) {
    const _ = { links: [], forms: [] };
    return p.tagName === "A" && p.getAttribute(t) !== "false" ? _.links.push(p) : p.tagName === "FORM" && p.getAttribute(t) !== "false" ? _.forms.push(p) : (_.links = Array.from(p.querySelectorAll('a:not([data-ashlar-ajax="false"])')), _.forms = Array.from(p.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), _;
  }
  const h = K(t, e, i, "ashlar-ajax", {
    attributes: l,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(p, _) {
      if (p.getAttribute(t) !== "false")
        for (const f of _.addedNodes)
          f.nodeType === 1 && c(f);
    }
  });
  h.destroy = u;
})();
function $a(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const o = n ? !a : !t.some((r) => r.match), l = [], i = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const u = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !u && r.targetEl && l.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || i.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  i.sort((r, u) => r.regionKey === "__primary__" ? -1 : u.regionKey === "__primary__" ? 1 : 0);
  const s = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: o, clears: l, swaps: i, owner: s };
}
function ie(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Qa(t, e) {
  const n = ie(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function Ur(t, e) {
  const n = ie(e);
  if (!n) return t || "/";
  const a = t || "/", o = a.indexOf("#"), l = o !== -1 ? a.slice(0, o) : a, i = o !== -1 ? a.slice(o) : "", c = l.indexOf("?"), s = c !== -1 ? l.slice(0, c) : l, r = c !== -1 ? l.slice(c) : "";
  let u;
  if (s === n)
    u = n + "/";
  else if (s.startsWith(n + "/"))
    u = s;
  else {
    const g = s.startsWith("/") ? s : "/" + s;
    u = g === "/" ? n + "/" : n + g;
  }
  return u + r + i;
}
function nn() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return ie(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return ie(n.pathname);
    } catch {
      return ie(e.getAttribute("href"));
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
    return nn();
  },
  toUrl: function(t) {
    return Ur(t, nn());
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
function Fe(t) {
  Zr(t), Yr(t), yt.size > 0 && Jr();
}
const Xa = {
  "data-ashlar-route": { effect: Fe, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: Fe, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: Fe, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, yt = /* @__PURE__ */ new Map(), Pe = /* @__PURE__ */ new WeakMap();
let zr = /* @__PURE__ */ new Map(), Hn = !1, Ce = null, Wr = null, jr = "", Vr = {}, Gr = {}, $r = null, rn = !1;
function Kn(t, e, n) {
  rn ? queueMicrotask(function() {
    I(t, e, n);
  }) : I(t, e, n);
}
function Tn(t) {
  try {
    const c = new URL(t, window.location.origin);
    t = c.pathname + c.search + c.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const o = {};
  if (a) {
    const c = new URLSearchParams(a);
    for (const [s, r] of c.entries())
      o[s] = r;
  }
  const l = nn();
  return { path: Qa(n, l), query: o, base: l };
}
function Qr(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, o = Math.max(n.length, a.length);
  for (let l = 0; l < o; l++) {
    const i = n[l], c = a[l];
    if (i === void 0) return 1;
    if (c === void 0) return -1;
    if (i === "*") return 1;
    if (c === "*") return -1;
    const s = i.startsWith(":"), r = c.startsWith(":");
    if (s && !r) return 1;
    if (!s && r) return -1;
  }
  return 0;
}
function Xr(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const o = a.segments, l = {};
    let i = !0;
    if (!(n.length > o.length && o[o.length - 1] !== "*")) {
      for (let c = 0; c < o.length; c++) {
        const s = o[c], r = n[c];
        if (s === "*") {
          l.wildcard = n.slice(c).join("/");
          break;
        }
        if (r === void 0) {
          i = !1;
          break;
        }
        if (s.startsWith(":"))
          l[s.slice(1)] = decodeURIComponent(r);
        else if (s !== r) {
          i = !1;
          break;
        }
      }
      if (i && (o.indexOf("*") !== -1 || n.length <= o.length))
        return { route: a, params: l };
    }
  }
  return null;
}
function an(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const o = document.getElementById(t);
    return !o && n && console.warn(`[ashlar-router] Explicit target element #${t} not found in DOM`), o;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && console.warn("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function zn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const o of n)
    for (const l of Object.keys(o))
      if (l.startsWith("ashlar") && o[l] && typeof o[l].destroy == "function")
        try {
          o[l].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${l} on element:`, o, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const o of a) {
    const l = o.ashlarPopover;
    if (l && l.trigger && t.contains(l.trigger))
      try {
        l.destroy();
      } catch (i) {
        console.error("[ashlar-router] Error destroying open popover:", i);
      }
  }
}
function le(t, e = {}) {
  const { path: n, query: a, base: o } = Tn(t), l = Ur(t, o), i = /* @__PURE__ */ new Map();
  for (const [_, f] of yt)
    i.set(_, Xr(n, f.sorted));
  const c = i.get("__primary__") || null, s = an("__primary__", { warn: !!c }), r = yt.has("__primary__"), u = [];
  for (const [_, f] of i) {
    const d = _ === "__primary__" ? s : an(_, { warn: !1 }), b = !d && !!(c && c.route && c.route.templateNode && c.route.templateNode.content && c.route.templateNode.content.querySelector("#" + CSS.escape(_)));
    !d && !b && f && console.warn(`[ashlar-router] Explicit target element #${_} not found in DOM`), u.push({
      regionKey: _,
      match: f,
      targetEl: d,
      isPending: b,
      hasKeep: !!d && d.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!d && d.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!d && d.children.length > 0,
      mountedTemplate: d && Pe.get(d) || null
    });
  }
  const g = $a(u, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: r,
    primaryMatch: c
  });
  if (g.notFound) {
    Kn(document.body, "ashlar-router:not-found", { path: n });
    return;
  }
  if (V(s || document.body, "ashlar-router:before-navigate", {
    from: Ce,
    to: l,
    path: n,
    params: c ? c.params : {},
    query: a
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", l) : e.historyAction === "replace" && window.history.replaceState(null, "", l);
  const h = function() {
    for (const _ of g.clears)
      zn(_.targetEl), _.targetEl.replaceChildren(), Pe.delete(_.targetEl);
    for (const _ of g.swaps) {
      if ((_.isPending || !_.targetEl || !document.contains(_.targetEl)) && (_.targetEl = _.regionKey === "__primary__" ? s : document.getElementById(_.regionKey)), !_.targetEl) {
        console.warn(`[ashlar-router] Target element #${_.regionKey} could not be resolved`);
        continue;
      }
      if (_.skipMount || (zn(_.targetEl), _.targetEl.replaceChildren(_.match.route.templateNode.content.cloneNode(!0))), Pe.set(_.targetEl, _.match.route.templateNode), g.owner && _.regionKey === g.owner.regionKey) {
        if (_.match.route.title) {
          let f = _.match.route.title;
          if (_.match.params)
            for (const [d, b] of Object.entries(_.match.params))
              f = f.replace(new RegExp("\\{\\{\\s*" + d + "\\s*\\}\\}", "g"), b);
          document.title = f;
        }
        if (!e.isHydration) {
          _.targetEl.hasAttribute("tabindex") || _.targetEl.setAttribute("tabindex", "-1");
          const f = _.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          f ? (f.setAttribute("tabindex", "-1"), f.focus()) : _.targetEl.focus(), _.regionKey === "__primary__" && _.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Kn(_.targetEl, "ashlar-router:navigated", {
        path: n,
        fullPath: l,
        base: o,
        params: _.match.params,
        query: a,
        route: _.match.route,
        target: _.targetEl,
        region: _.regionKey,
        isHydration: !!e.isHydration
      });
    }
    Ce = n, Wr = l, jr = o, Gr = a, $r = c ? c.route : null, Vr = c ? c.params : {}, zr = new Map(
      Array.from(i.entries()).map(([_, f]) => [_, f ? { route: f.route, params: f.params } : null])
    );
  }, p = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !p ? document.startViewTransition(h) : h();
}
function Ja(t) {
  const e = t.target.closest("a");
  if (!e || !or(t, e)) return;
  const n = e.getAttribute("href"), { path: a } = Tn(n);
  for (const o of yt.values())
    if (Xr(a, o.sorted)) {
      t.preventDefault(), le(n, { historyAction: "push" });
      return;
    }
}
function Ya(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let o = 0; o < n.length; o++) {
    const l = n[o];
    if (t[l] !== e[l]) return !1;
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
    document.addEventListener("click", Ja), window.addEventListener("popstate", Za), rn = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    le(t, { historyAction: "replace", isHydration: !0 }), rn = !1;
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
  const a = n || "__primary__";
  yt.has(a) || yt.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const o = yt.get(a);
  if (o.routes.has(e)) {
    console.warn(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const l = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), c = {
    pattern: e,
    segments: i,
    target: n,
    title: l,
    templateNode: t
  }, s = an(a);
  s && s.contains(t) && console.warn(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), o.routes.set(e, c), o.sorted = Array.from(o.routes.values()).sort(Qr);
}
function Zr(t) {
  const e = t.getAttribute(Sn);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", o = yt.get(a);
  o && (o.routes.delete(e), o.sorted = Array.from(o.routes.values()).sort(Qr), o.routes.size === 0 && yt.delete(a));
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
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", a = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: u,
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
  }, l = /* @__PURE__ */ new Set();
  let i = null;
  function c() {
    i || (i = function(g) {
      if (Ft(g)) return;
      const m = g.target.closest("[" + n + "]");
      if (!m || dn(m)) return;
      const h = m.getAttribute(n);
      if (!h) return;
      const p = document.getElementById(h);
      !p || !p[e] || (g.preventDefault(), m.hasAttribute("data-ashlar-modal-mode") ? p.setAttribute("data-ashlar-modal-mode", m.getAttribute("data-ashlar-modal-mode")) : p.hasAttribute("data-ashlar-modal-mode") && p.setAttribute("data-ashlar-modal-mode", "new"), p.setAttribute(t, "open"));
    }, document.addEventListener("click", i));
  }
  function s() {
    l.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function r(g) {
    this.dom = g, this.isOpen = g.getAttribute(t) === "open";
    const m = this;
    return this._onRequestOpen = function() {
      m.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      m.dom.setAttribute(t, "close");
    }, this._onCancel = function(h) {
      h.preventDefault(), m.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !m.isOpen || m.dom.getAttribute(t) !== "open" || m.dom.open || (m._isNativeClosing = !0, m.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(h) {
      const p = h.target.closest("[" + a + "]");
      p && m.dom.contains(p) && (h.preventDefault(), m.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), l.add(this), c(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), I(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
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
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), l.delete(this), s(), this.isOpen) {
        const g = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(h) {
            return h !== g;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function u(g) {
    const m = g[e];
    if (!m) return;
    const h = !!m._isNativeClosing;
    m._isNativeClosing = !1;
    const _ = g.getAttribute(t) === "open";
    if (_ === m.isOpen) {
      _ && g.isConnected && !g.open && typeof g.showModal == "function" && g.showModal();
      return;
    }
    if (_) {
      if (V(g, "ashlar-modal:before-open", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "close");
        return;
      }
      m.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof g.showModal == "function" && g.showModal();
      const d = g.querySelector("[autofocus]");
      if (d && re(d))
        d.focus();
      else {
        const b = g.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(b, re);
        if (S) S.focus();
        else {
          const k = g.querySelectorAll("a[href], button:not([disabled])"), x = Array.prototype.find.call(k, re);
          x && x.focus();
        }
      }
      I(g, "ashlar-modal:open", { modalId: g.id, target: g });
    } else {
      if (!h && V(g, "ashlar-modal:before-close", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "open");
        return;
      }
      m.isOpen = !1, g.hasAttribute("data-ashlar-modal-mode") && g.setAttribute("data-ashlar-modal-mode", "new"), typeof g.close == "function" && g.open && g.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), I(g, "ashlar-modal:close", { modalId: g.id, target: g });
    }
  }
  K(t, e, r, "ashlar-modal", {
    attributes: o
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
    const u = r.target.closest('a[href^="#"]');
    if (!u) return;
    const g = u.getAttribute("href"), m = Ot(g);
    for (const h in m) {
      const p = document.getElementById(h);
      if (p && p.ashlarModal) {
        if (!vn(r)) return;
        bt(h, m[h]), p.ashlarModal.isOpen || I(p, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && I(r, "ashlar-modal:request-open", {});
  }
  function o(r) {
    if (!r || !r.id || !location.hash) return;
    const u = Ot(location.hash);
    r.id in u && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in Ot(location.hash) && a(r);
    }));
  }
  function l() {
    const r = location.hash;
    if (!r) return;
    const u = Ot(r);
    for (const g in u) {
      const m = document.getElementById(g);
      m && o(m);
    }
  }
  function i(r) {
    const u = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let m = 0; m < u.length; m++) {
      const h = u[m];
      r && r.contains(h) || h.querySelector('[data-ashlar-toggle="open"]') && h.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const g = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let m = 0; m < g.length; m++) {
      const h = g[m];
      r && r.contains(h) || h.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function c() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let u = 0; u < r.length; u++) {
      const g = r[u], m = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(g.id) : g.id;
      (g.classList.contains("app-sidebar") || g.parentElement && g.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + m + '"][data-ashlar-toggle-action="close"]')) && g.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", l), document.addEventListener("ashlar-router:navigated", function(r) {
    l(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && c());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), Le({
    query: "[data-ashlar-modal]",
    onInit: o
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const u = r.target;
    u && u.id && dt(u.id) !== null && bt(u.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const g = (r.detail || {}).data;
    if (g && g.message) {
      const h = g.message;
      I(window, "ashlar-toast:enqueue", {
        type: h.type || "success",
        title: h.title || "",
        message: typeof h == "string" ? h : h.body || ""
      });
    }
    const m = r.target.closest("[data-ashlar-modal]");
    m && m.ashlarModal && (m.id && dt(m.id) !== null && bt(m.id, null), I(m, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const g = (r.detail || {}).data;
    if (g && g.message) {
      const m = g.message;
      I(window, "ashlar-toast:enqueue", {
        type: m.type || "error",
        title: m.title || "",
        message: typeof m == "string" ? m : m.body || ""
      });
    }
  }), document.addEventListener("ashlar-upload:error", function(r) {
    const u = r.detail || {};
    u.message && I(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: u.message
    });
  });
  function s(r) {
    return this.dom = r, this;
  }
  s.prototype.destroy = function() {
    delete this.dom[e];
  }, K(t, e, s, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: l
  });
})();
function ti(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, a = 0;
  for (let o = 0; o < t.length && n > 0; o++)
    a = o + 1, /[0-9]/.test(t[o]) && n--;
  return n > 0 && (a = t.length), a;
}
(function() {
  const t = "data-ashlar-number", e = "ashlarNumber";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(u) {
    const g = u[e];
    g && (g.isTextElement ? g._initTextElement() : isNaN(g.value) || g._displayFormatted(g.value));
  }
  const a = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), l = /* @__PURE__ */ new Set();
  let i = !1;
  function c() {
    $t(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      l.forEach(function(u) {
        u.isTextElement ? u._formatTextContent() : isNaN(u.value) || u._displayFormatted(u.value);
      });
    }));
  }
  function s(u) {
    if (u[e]) return u[e];
    u[e] = this, this.dom = u;
    const g = this;
    if (l.add(this), c(), u.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(p) {
        p.target === u && (g._animating = !0);
      }, this._onCountDone = function(p) {
        p.target === u && (g._animating = !1, g._formatTextContent());
      }, u.addEventListener("ashlar-count:start", this._onCountStart), u.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const m = document.createElement("input");
    m.type = "hidden", m.name = u.name, u.removeAttribute("name"), u.hasAttribute("data-ashlar-fill-as") && m.setAttribute("data-ashlar-fill-as", u.getAttribute("data-ashlar-fill-as")), u.type = "text", u.setAttribute("inputmode", "decimal"), u.insertAdjacentElement("afterend", m), this._hidden = m, Object.defineProperty(m, "value", {
      get: function() {
        return o.get.call(m);
      },
      set: function(p) {
        if (o.set.call(m, p), p !== "" && !isNaN(parseFloat(p))) {
          const _ = g.dom.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(rt(parseFloat(p), X(g.dom), { maxDecimals: _ }));
        } else
          g._setDisplayRaw("");
        g.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), fn(u, o, {
      get: function() {
        return o.get.call(u);
      },
      set: function(p) {
        if (p === "") {
          g._setDisplayRaw(""), g._setHiddenRaw(""), u.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const _ = typeof p == "number" ? p : parseFloat(String(p));
        if (isNaN(_))
          g._setDisplayRaw(String(p)), g._setHiddenRaw("");
        else {
          g._setHiddenRaw(_);
          const f = u.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(rt(_, X(u), { maxDecimals: f }));
        }
        u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      g._handleInput();
    }, u.addEventListener("input", this._onInput), this._onKeyDown = function(p) {
      if (p.key !== "Backspace") return;
      const _ = u.selectionStart, f = u.selectionEnd;
      if (_ !== f || _ === 0) return;
      const d = oe(X(u)), b = o.get.call(u), S = b[_ - 1];
      if (S === d.groupSep || /\s/.test(S)) {
        p.preventDefault();
        const k = _ - 2 >= 0 ? _ - 2 : 0, x = b.slice(0, k) + b.slice(_);
        o.set.call(u, x), u.setSelectionRange(k, k), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, u.addEventListener("keydown", this._onKeyDown), this._onPaste = function(p) {
      p.preventDefault();
      const _ = (p.clipboardData || window.clipboardData).getData("text"), f = Ba(_, X(u));
      g.value = isNaN(f) ? NaN : f;
    }, u.addEventListener("paste", this._onPaste);
    const h = u.value;
    if (h !== "") {
      const p = parseFloat(h);
      if (!isNaN(p)) {
        const _ = u.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(p), this._setDisplayRaw(rt(p, X(u), { maxDecimals: _ })), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return u.form && (this._onFormReset = function() {
      setTimeout(function() {
        const p = u.defaultValue;
        if (p !== "") {
          const _ = parseFloat(p);
          if (!isNaN(_)) {
            const f = u.getAttribute("data-ashlar-number-decimals");
            g._setHiddenRaw(_), g._setDisplayRaw(rt(_, X(u), { maxDecimals: f })), u.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        g._setHiddenRaw(""), g._setDisplayRaw(""), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, u.form.addEventListener("reset", this._onFormReset)), this;
  }
  s.prototype._initTextElement = function() {
    const u = this.dom;
    let g = u.getAttribute("data-ashlar-value"), m = u.getAttribute("data-ashlar-number");
    const h = m !== null && m !== "" && m !== "true", p = this._autoValue && g !== null && g === this._mirrorValue;
    p && (h || u.textContent !== this._formattedText) && (g = null);
    let _ = null;
    const f = u.tagName === "DATA" ? u.getAttribute("value") : null;
    g !== null && g !== "" ? _ = g : f !== null && f !== "" ? _ = f : h ? _ = m : _ = u.textContent.trim();
    const d = parseFloat(_);
    if (isNaN(d))
      this._rawValue = null;
    else {
      if (this._rawValue = d, !u.hasAttribute("data-ashlar-value") || p) {
        const b = String(d);
        this._autoValue = !0, this._mirrorValue = b, u.getAttribute("data-ashlar-value") !== b && u.setAttribute("data-ashlar-value", b);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const u = this.dom.getAttribute("data-ashlar-number-decimals"), g = rt(this._rawValue, X(this.dom), { maxDecimals: u });
      this._formattedText = g, this.dom.textContent !== g && (this.dom.textContent = g);
    }
  }, s.prototype._handleInput = function() {
    const u = this.dom, g = o.get.call(u);
    if (g === "") {
      this._setHiddenRaw(""), I(u, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (g === "-") {
      this._setHiddenRaw(""), I(u, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const m = u.selectionStart;
    let h = 0;
    for (let w = 0; w < m; w++)
      /[0-9]/.test(g[w]) && h++;
    const p = X(u), _ = oe(p);
    let f = g, d = An(g, _.groupSep, _.decimalSep), b = parseFloat(d);
    if (isNaN(b)) {
      this._setHiddenRaw(""), I(u, "ashlar-number:input", { value: NaN, formatted: g });
      return;
    }
    const S = u.getAttribute("data-ashlar-number-decimals"), k = d.indexOf(".");
    if (S !== null && k !== -1) {
      const w = parseInt(S, 10), y = d.slice(k + 1);
      if (w === 0)
        d = d.slice(0, k), f = f.split(_.decimalSep)[0], b = parseFloat(d), this._setDisplayRaw(f);
      else if (y.length > w) {
        d = d.slice(0, k + 1 + w);
        const T = f.split(_.decimalSep);
        f = T[0] + _.decimalSep + T[1].slice(0, w), b = parseFloat(d), this._setDisplayRaw(f);
      }
    }
    const x = u.getAttribute("data-ashlar-number-max");
    if (x !== null && b > parseFloat(x)) {
      const w = parseFloat(x), y = rt(w, p, { maxDecimals: S });
      this._setDisplayRaw(y), this._setHiddenRaw(w), u.setSelectionRange(y.length, y.length), I(u, "ashlar-number:input", { value: w, formatted: y });
      return;
    }
    if (f.endsWith(_.decimalSep) || _.decimalSep !== "." && f.endsWith(".")) {
      this._setHiddenRaw(b), I(u, "ashlar-number:input", { value: b, formatted: f });
      return;
    }
    const v = d.indexOf(".");
    if (v !== -1 && d.slice(v + 1).endsWith("0")) {
      this._setHiddenRaw(b), I(u, "ashlar-number:input", { value: b, formatted: f });
      return;
    }
    let A;
    if (S !== null)
      A = rt(b, p, { maxDecimals: S });
    else {
      const w = v !== -1 ? d.slice(v + 1).length : 0;
      A = rt(b, p, { userDecimals: w });
    }
    this._setDisplayRaw(A);
    const E = ti(A, h);
    u.setSelectionRange(E, E), this._setHiddenRaw(b), I(u, "ashlar-number:input", { value: b, formatted: A });
  }, s.prototype._setHiddenRaw = function(u) {
    this._hidden && o.set.call(this._hidden, String(u));
  }, s.prototype._setDisplayRaw = function(u) {
    this.isTextElement ? this.dom.textContent = String(u) : o.set.call(this.dom, String(u));
  }, s.prototype._displayFormatted = function(u) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const g = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(rt(u, X(this.dom), { maxDecimals: g }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const u = o.get.call(this._hidden);
      return u === "" ? NaN : parseFloat(u);
    },
    set: function(u) {
      const g = typeof u == "number" ? u : parseFloat(u);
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
      return this.isTextElement ? this.dom.textContent : o.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    this.dom[e] && (l.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(u) {
    const g = u[e];
    !g || !g.isTextElement || g._animating || u.textContent !== g._formattedText && (g._autoValue && u.removeAttribute("data-ashlar-value"), g._initTextElement());
  }
  K(t, e, s, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const sn = /^(short|medium|long)(\s+datetime)?$/, ei = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function ni(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(sn) ? ei[t.trim()] : null;
}
function Zt(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (e.length < 6) return null;
  let n, a;
  if (e.indexOf(".") !== -1)
    n = ".", a = e.split(".");
  else if (e.indexOf("/") !== -1)
    n = "/", a = e.split("/");
  else if (e.indexOf("-") !== -1)
    n = "-", a = e.split("-");
  else
    return null;
  if (a.length !== 3) return null;
  const o = [];
  for (let r = 0; r < 3; r++) {
    const u = parseInt(a[r], 10);
    if (isNaN(u)) return null;
    o.push(u);
  }
  let l, i, c;
  n === "." ? (l = o[0], i = o[1], c = o[2]) : n === "/" ? (i = o[0], l = o[1], c = o[2]) : a[0].length === 4 ? (c = o[0], i = o[1], l = o[2]) : (l = o[0], i = o[1], c = o[2]), c < 100 && (c += c < 50 ? 2e3 : 1900);
  const s = new Date(c, i - 1, l);
  return s.getFullYear() !== c || s.getMonth() !== i - 1 || s.getDate() !== l ? null : s;
}
function Be(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const o = t.getDate(), l = t.getMonth(), i = t.getFullYear(), c = t.getHours(), s = t.getMinutes();
  let r, u;
  const g = (n || "").toLowerCase().split("-")[0];
  let m = !1;
  try {
    const _ = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    m = !!(a && _ !== g);
  } catch {
    m = !!a;
  }
  if (m && a && a.monthsLong)
    r = a.monthsLong[l];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(l + 1);
    }
  if (m && a && a.monthsShort)
    u = a.monthsShort[l];
  else
    try {
      u = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      u = String(l + 1);
    }
  const h = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: u,
    MM: String(l + 1).padStart(2, "0"),
    M: String(l + 1),
    dd: String(o).padStart(2, "0"),
    d: String(o),
    HH: String(c).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(p) {
    return h[p] !== void 0 ? h[p] : p;
  });
}
function pe(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const o = ni(e);
  if (o)
    try {
      const l = new Intl.DateTimeFormat(n, o), i = (n || "").toLowerCase().split("-")[0], c = l.resolvedOptions().locale.toLowerCase().split("-")[0];
      return a && c !== i ? Be(t, "dd.MM.yyyy", n, a) : l.format(t);
    } catch {
      return Be(t, "dd.MM.yyyy", n, a);
    }
  return Be(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(h) {
    const p = h[e];
    if (p) {
      if (p.isTextElement)
        p._initTextElement();
      else if (p.value) {
        const _ = it(p.value);
        _ && p._displayFormatted(_);
      }
    }
  }
  const a = {
    "data-ashlar-date": { type: "enum", values: ["short", "medium", "long", "full", "iso"], fallback: "medium", effect: n, description: "Date display style preset or activator" },
    "data-ashlar-date-format": { type: "string", effect: n, description: "Custom Intl.DateTimeFormat pattern or options" },
    "data-ashlar-date-locale": { type: "string", effect: n, description: "BCP 47 language tag override for date formatting" },
    "data-ashlar-value": { type: "string", effect: n, description: "Raw ISO date string or timestamp for non-time elements (td, span)" },
    "data-ashlar-date-dict": { type: "marker", description: "Container for date translation dictionary" },
    "data-ashlar-date-dict-key": { type: "string", description: "Dictionary key for relative time or custom date formatting" },
    "data-ashlar-date-field": { type: "string", description: "Field name mapping for date record binding" },
    "data-ashlar-date-label": { type: "string", description: "Accessible label text for the date input" }
  }, o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function l(h, p, _) {
    I(h.dom, "ashlar-date:change", {
      value: p,
      formatted: h.dom.value,
      date: _
    }), h.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function i(h, p, _, f) {
    h._setHiddenRaw(p), o.set.call(h._picker, p), h._lastISO = p, f !== void 0 ? (h._isFormatting = !0, h.dom.value = f, h._isFormatting = !1) : _ && h._displayFormatted(_), l(h, p, _);
  }
  function c(h) {
    h._setHiddenRaw(""), o.set.call(h._picker, ""), h._isFormatting = !0, h.dom.value = "", h._isFormatting = !1, h._lastISO = "", l(h, "", null);
  }
  const s = /* @__PURE__ */ new Set();
  let r = !1;
  function u() {
    $t(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      s.forEach(function(h) {
        if (h.isTextElement)
          h._formatTextContent();
        else if (h.value) {
          const p = it(h.value);
          p && h._displayFormatted(p);
        }
      });
    }));
  }
  function g(h) {
    if (h[e]) return h[e];
    h[e] = this, this.dom = h;
    const p = this;
    if (s.add(this), u(), h.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const _ = h.value, f = h.name, d = h.parentNode;
    if (d) {
      const A = d.querySelectorAll("[data-ashlar-date-dict]");
      for (let E = 0; E < A.length; E++) {
        const w = A[E].getAttribute("data-ashlar-date-dict");
        if (w) {
          const y = gn(A[E], "data-ashlar-date-dict-key");
          y["months-long"] && (y.monthsLong = y["months-long"].split(",").map((T) => T.trim())), y["months-short"] && (y.monthsShort = y["months-short"].split(",").map((T) => T.trim())), hr(w, y);
        }
      }
    }
    const b = document.createElement("span");
    b.setAttribute("data-ashlar-date-field", ""), h.parentNode.insertBefore(b, h), b.appendChild(h), this._wrapper = b;
    const S = document.createElement("input");
    S.type = "hidden", S.name = f, h.removeAttribute("name"), h.hasAttribute("data-ashlar-fill-as") && S.setAttribute("data-ashlar-fill-as", h.getAttribute("data-ashlar-fill-as")), h.insertAdjacentElement("afterend", S), this._hidden = S;
    const k = document.createElement("input");
    k.type = "date", k.tabIndex = -1, k.setAttribute("tabindex", "-1"), k.setAttribute("aria-hidden", "true"), k.setAttribute("aria-label", h.getAttribute("data-ashlar-date-label") || "Date picker"), k.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", k), this._picker = k, h.type = "text";
    const x = document.createElement("button");
    x.type = "button", x.setAttribute("aria-label", h.getAttribute("data-ashlar-date-label") || "Open date picker"), x.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', k.insertAdjacentElement("afterend", x), this._btn = x, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return o.get.call(S);
      },
      set: function(A) {
        if (o.set.call(S, A), A && A !== "") {
          const E = it(A);
          E && i(p, A, E);
        } else A === "" && c(p);
      }
    }), fn(h, o, {
      get: function() {
        return o.get.call(h);
      },
      set: function(A, E) {
        if (p._isFormatting) {
          E(A);
          return;
        }
        if (!A || A === "") {
          E(""), c(p);
          return;
        }
        const w = it(A) || Zt(A);
        if (w) {
          const y = Ht(w), T = h.getAttribute(t) || "", L = X(h), C = Dt(L), q = pe(w, T, L, C);
          E(q), i(p, y, w, q);
        } else
          E(String(A)), c(p);
      }
    }), this._onPickerChange = function() {
      const A = k.value;
      if (A) {
        const E = it(A);
        E && i(p, A, E);
      } else
        c(p);
    }, k.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const A = p.dom.value.trim();
      if (A === "") {
        p._lastISO !== "" && c(p);
        return;
      }
      if (p._lastISO) {
        const w = it(p._lastISO);
        if (w) {
          const y = p.dom.getAttribute(t) || "", T = X(p.dom), L = Dt(T);
          if (A === pe(w, y, T, L)) return;
        }
      }
      const E = Zt(A);
      if (E) {
        const w = Ht(E);
        i(p, w, E);
      } else if (p._lastISO) {
        const w = it(p._lastISO);
        w && p._displayFormatted(w);
      } else
        p.dom.value = "";
    }, h.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      p._openPicker();
    }, x.addEventListener("click", this._onBtnClick);
    const v = h.form;
    if (v && (this._form = v, this._onFormReset = function() {
      setTimeout(function() {
        const A = p.dom.value;
        if (A) {
          const E = it(A) || Zt(A);
          if (E) {
            const w = Ht(E);
            i(p, w, E);
            return;
          }
        }
        c(p);
      }, 0);
    }, v.addEventListener("reset", this._onFormReset)), _ && _ !== "") {
      const A = it(_);
      A && i(p, _, A);
    }
    return this;
  }
  g.prototype._initTextElement = function() {
    const h = this.dom;
    let p = h.getAttribute("data-ashlar-value");
    const _ = h.getAttribute("data-ashlar-date"), f = h.getAttribute("datetime");
    let d = null;
    f !== null && f !== "" ? d = f : _ !== null && _ !== "" && _ !== "true" && !sn.test(_) && (d = _);
    const b = this._autoValue && p !== null && p === this._mirrorValue;
    b && (d !== null || h.textContent !== this._formattedText) && (p = null);
    let S = null;
    h.tagName === "TIME" && f !== null && f !== "" ? S = f : p !== null && p !== "" ? S = p : d !== null ? S = d : S = h.textContent.trim();
    const k = it(S) || Zt(S);
    if (k && !isNaN(k.getTime())) {
      const x = Ht(k);
      this._rawValue = x, h.tagName !== "TIME" && (!h.hasAttribute("data-ashlar-value") || b) && (this._autoValue = !0, this._mirrorValue = x, h.getAttribute("data-ashlar-value") !== x && h.setAttribute("data-ashlar-value", x)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, g.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const h = it(this._rawValue);
      if (h) {
        let _ = this.dom.getAttribute("data-ashlar-date-format");
        if (!_) {
          const S = this.dom.getAttribute("data-ashlar-date");
          S && sn.test(S) && (_ = S);
        }
        const f = X(this.dom), d = Dt(f), b = pe(h, _ || "medium", f, d);
        this._formattedText = b, this.dom.textContent !== b && (this.dom.textContent = b);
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
  }, g.prototype._setHiddenRaw = function(h) {
    o.set.call(this._hidden, h);
  }, g.prototype._displayFormatted = function(h) {
    const p = this.dom.getAttribute(t) || "", _ = X(this.dom), f = Dt(_);
    this._isFormatting = !0, this.dom.value = pe(h, p, _, f), this._isFormatting = !1;
  }, Object.defineProperty(g.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : o.get.call(this._hidden);
    },
    set: function(h) {
      if (this.isTextElement) {
        if (!h || h === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const _ = it(h) || Zt(h);
        if (!_) return;
        const f = Ht(_);
        this._rawValue = f, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", f) : this.dom.setAttribute("data-ashlar-value", f), this._formatTextContent();
        return;
      }
      if (!h || h === "") {
        c(this);
        return;
      }
      const p = it(h);
      p && i(this, h, p);
    }
  }), Object.defineProperty(g.prototype, "date", {
    get: function() {
      const h = this.value;
      return h ? it(h) : null;
    },
    set: function(h) {
      if (!h || !(h instanceof Date) || isNaN(h.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ht(h);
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
    const h = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", h && (this.dom.value = h), delete this.dom[e];
  };
  function m(h) {
    const p = h[e];
    !p || !p.isTextElement || h.textContent !== p._formattedText && (p._autoValue && h.removeAttribute("data-ashlar-value"), p._initTextElement());
  }
  K(t, e, g, "ashlar-date", {
    attributes: a,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: m
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: i, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: qt, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = Q(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const c = history.pushState;
    history.pushState = function() {
      c.apply(history, arguments);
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
  function o(c) {
    return this.dom = c, $(this, c, a), this.activeClass = c.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  o.prototype.update = function() {
    if (!this.activeClass || V(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, u = l(r), g = [];
    for (const m of s) {
      const h = m.getAttribute("href");
      if (!h || h === "#" || h.startsWith("#") || h.startsWith("javascript:") || h.startsWith("mailto:") || h.startsWith("tel:")) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      if (m.hostname && m.hostname !== window.location.hostname) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      const p = l(h), _ = p === u, f = !this.exact && p !== "/" && u.startsWith(p + "/");
      _ || f ? (m.classList.add(this.activeClass), m.setAttribute("aria-current", "page"), g.push(m)) : (m.classList.remove(this.activeClass), m.removeAttribute("aria-current"));
    }
    I(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: g });
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const c = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    c !== -1 && history._ashlarNavCallbacks.splice(c, 1), delete this.dom[e];
  };
  function l(c) {
    try {
      return new URL(c, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return c.replace(/\/$/, "") || "/";
    }
  }
  function i(c, s) {
    const r = c[e];
    if (r) {
      if (s === t) {
        if (!c.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const u = r.activeClass, g = c.getAttribute(t) || "active";
        if (u !== g) {
          const m = c.querySelectorAll("a");
          for (const h of m)
            u && h.classList.remove(u);
          r.activeClass = g;
        }
      }
      r.update();
    }
  }
  K(t, e, o, "ashlar-nav", {
    attributes: n,
    onSubtreeChange: function(c) {
      c[e] && c[e].update();
    }
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._persistBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._persistBound = !0);
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(i, c) {
    const s = i.getAttribute("data-ashlar-persist"), r = s !== null && s !== "" ? s : i.id;
    return r ? i.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + c : "ashlar:" + r + ":" + c : (console.warn('[ashlar-persist] Element requires id or data-ashlar-persist="key"', i), null);
  }
  let n = null;
  function a() {
    if (n !== null) return n;
    try {
      if (typeof localStorage > "u") return n = !1;
      const i = "__ashlar_persist_test__";
      return localStorage.setItem(i, i), localStorage.removeItem(i), n = !0;
    } catch {
      return n = !1;
    }
  }
  const o = /* @__PURE__ */ new Set();
  function l(i, c) {
    const s = window.Ashlar && window.Ashlar._attrRegistry, r = s && s.persist || [];
    let u = null;
    for (let p = 0; p < r.length; p++)
      if (r[p].selector === c) {
        u = r[p];
        break;
      }
    if (!u) return;
    const g = u.persist;
    if (o.has(g.attr) || (o.add(g.attr), Qt([g.attr], function(p, _) {
      if (!p.hasAttribute("data-ashlar-persist") || g.hashActive && g.hashActive(p)) return;
      const f = e(p, _);
      if (!f || !a()) return;
      const d = p.getAttribute(_);
      try {
        d === null ? localStorage.removeItem(f) : localStorage.setItem(f, d);
      } catch {
      }
    })), g.hashActive && g.hashActive(i)) return;
    const m = e(i, g.attr);
    if (!m || !a()) return;
    const h = localStorage.getItem(m);
    h !== null && i.setAttribute(g.attr, h);
  }
  ya(l);
})();
function Wn(t, e, n, a) {
  const o = (t || "").toLowerCase().trim();
  if (o) return o;
  if ((e || "").toUpperCase() !== "A") return "";
  const l = n || "";
  if (!l.startsWith("#")) return "";
  const i = l.slice(1);
  if (!i) return "";
  const c = i.split("&"), s = (a || "").toLowerCase().trim();
  if (s)
    for (const g of c) {
      const m = g.indexOf(":");
      if (m > 0 && g.slice(0, m).toLowerCase().trim() === s)
        return g.slice(m + 1).toLowerCase().trim();
    }
  const r = c[c.length - 1] || "", u = r.indexOf(":");
  return (u > 0 ? r.slice(u + 1) : r).toLowerCase().trim();
}
function jn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (l) => (l.tagName || "").toUpperCase() === "A" && (l.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, o = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !o ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!o,
    warning: null
  };
}
function Vn(t, e, n) {
  const a = (t || "").toLowerCase().trim();
  return a && Array.isArray(e) && e.includes(a) ? a : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ashlar-tabs", e = "ashlarTabs";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(s) {
    const r = s.getAttribute("data-ashlar-tabs-active");
    s[e] && s[e]._applyActive(r);
  }
  function a(s, r) {
    return (s.getAttribute(r) || s.id || "").toLowerCase().trim();
  }
  const o = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: qt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, l = Q(o);
  function i(s) {
    return this.dom = s, $(this, s, l), this.activeKey = null, c.call(this), this;
  }
  function c() {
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
    const u = this;
    this._clickHandlers = [];
    for (const g of this.tabs) {
      if (g[e + "Trigger"]) continue;
      const m = function(h) {
        const p = g.tagName === "A";
        if (!p && (h.ctrlKey || h.metaKey || h.button === 1)) return;
        const _ = Wn(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), u.nsKey);
        _ && (p && !vn(h) || (u.hashEnabled ? dt(u.nsKey) === _ ? u.dom.setAttribute("data-ashlar-tabs-active", _) : bt(u.nsKey, _) : u.dom.setAttribute("data-ashlar-tabs-active", _)));
      };
      g.addEventListener("click", m), g[e + "Trigger"] = m, u._clickHandlers.push({ el: g, handler: m });
    }
    if (this._onRequestSelect = function(g) {
      const m = g.detail && (g.detail.key || g.detail.tab);
      m && u.select(m);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!u.hashEnabled) return;
      const g = dt(u.nsKey);
      u.dom.setAttribute("data-ashlar-tabs-active", g !== null ? g : u.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const g = Vn(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", g);
    }
  }
  i.prototype.select = function(s) {
    const r = (s + "").toLowerCase().trim();
    r && (this.hashEnabled ? dt(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : bt(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(s) {
    var u;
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
      const m = this.mapPanels[g], h = g === s;
      m.hidden !== !h && (m.hidden = !h), m.classList.contains("hidden") !== !h && m.classList.toggle("hidden", !h);
      const p = h ? "false" : "true";
      m.getAttribute("aria-hidden") !== p && m.setAttribute("aria-hidden", p);
    }
    if (this.autoFocus) {
      const g = (u = this.mapPanels[s]) == null ? void 0 : u.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      g && setTimeout(() => g.focus({ preventScroll: !0 }), 0);
    }
    I(this.dom, "ashlar-tabs:change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    });
  }, i.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ashlar-tabs:request-select", this._onRequestSelect);
      for (const { el: s, handler: r } of this._clickHandlers)
        s.removeEventListener("click", r), delete s[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, K(t, e, i, "ashlar-tabs", {
    attributes: o,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(s) {
        const r = Array.from(s.querySelectorAll("[data-ashlar-tab]")).map(function(g) {
          return { tagName: g.tagName, href: g.getAttribute("href") };
        }), u = (s.getAttribute("data-ashlar-tabs-key") || s.id || "").toLowerCase().trim();
        return jn(r, u).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", a = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-toggle": { effect: m, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, l = /* @__PURE__ */ new Set();
  let i = null;
  function c(h, p) {
    return p === "open" ? "open" : p === "close" || h === "open" ? "close" : "open";
  }
  function s() {
    i || (i = function(h) {
      if (Ft(h)) return;
      const p = h.target.closest("[" + n + "]");
      if (!p || dn(p)) return;
      const _ = p.getAttribute(n);
      if (!_) return;
      const f = document.getElementById(_);
      if (!f || !f[e]) return;
      h.preventDefault();
      const d = p.getAttribute(a) || "toggle", b = f.getAttribute(t);
      f.setAttribute(t, c(b, d));
    }, document.addEventListener("click", i));
  }
  function r() {
    l.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function u(h, p) {
    if (!h || !h.id) return;
    const _ = document.querySelectorAll(
      "[" + n + '="' + h.id + '"]'
    );
    for (let f = 0; f < _.length; f++)
      _[f].setAttribute("aria-expanded", p ? "true" : "false");
  }
  function g(h) {
    this.dom = h;
    const p = this;
    return this._onRequestOpen = function() {
      p.open();
    }, this._onRequestClose = function() {
      p.close();
    }, this._onRequestToggle = function() {
      p.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = h.getAttribute(t) === "open", this.isOpen && h.classList.add("open"), u(h, this.isOpen), l.add(this), s(), this;
  }
  g.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, g.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, g.prototype.toggle = function() {
    const h = this.dom.getAttribute(t);
    this.dom.setAttribute(t, c(h, "toggle"));
  }, g.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), l.delete(this), delete this.dom[e], r());
  };
  function m(h) {
    const p = h[e];
    if (!p) return;
    const f = h.getAttribute(t) === "open";
    if (f !== p.isOpen)
      if (f) {
        if (V(h, "ashlar-toggle:before-open", { target: h }).defaultPrevented) {
          h.setAttribute(t, "close");
          return;
        }
        p.isOpen = !0, h.classList.add("open"), u(h, !0), I(h, "ashlar-toggle:open", { target: h });
      } else {
        if (V(h, "ashlar-toggle:before-close", { target: h }).defaultPrevented) {
          h.setAttribute(t, "open");
          return;
        }
        p.isOpen = !1, h.classList.remove("open"), u(h, !1), I(h, "ashlar-toggle:close", { target: h });
      }
  }
  K(t, e, g, "ashlar-toggle", {
    attributes: o,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-accordion", e = "ashlarAccordion";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function a(o) {
    return this.dom = o, this._onToggleOpen = function(l) {
      if (!l.detail || !l.detail.target || l.detail.target.closest("[data-ashlar-accordion]") !== o) return;
      const i = o.querySelectorAll("[data-ashlar-toggle]");
      for (const c of i)
        c !== l.detail.target && c.closest("[data-ashlar-accordion]") === o && c.getAttribute("data-ashlar-toggle") === "open" && c.setAttribute("data-ashlar-toggle", "close");
      I(o, "ashlar-accordion:change", { target: l.detail.target });
    }, o.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, K(t, e, a, "ashlar-accordion", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-dropdown", e = "ashlarDropdown", n = "bottom-end";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ashlar-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: n, description: "Preferred positioning anchor" },
    "data-ashlar-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" }
  }, o = Q(a);
  function l(i) {
    this.dom = i, $(this, i, o), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const c = this;
    return this._onRequestOpen = function() {
      c.toggleEl && c.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      c.toggleEl && c.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (c.toggleEl) {
        const s = c.toggleEl.getAttribute("data-ashlar-toggle");
        c.toggleEl.setAttribute("data-ashlar-toggle", s === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(s) {
      const r = c.toggleEl && c.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (s.key === "Escape") {
        r && (s.preventDefault(), s.stopPropagation(), c.toggleEl.setAttribute("data-ashlar-toggle", "close"), c.triggerBtn && c.triggerBtn.focus());
        return;
      }
      if (s.key === "Tab") {
        r && (c.triggerBtn && c.triggerBtn.focus(), c.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const u = c._getMenuItems();
      if (u.length === 0) return;
      if (!r && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        s.preventDefault(), c.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const m = c._getMenuItems();
          m.length > 0 && c._focusItem(m, s.key === "ArrowDown" ? 0 : m.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const g = u.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const m = g < u.length - 1 ? g + 1 : 0;
        c._focusItem(u, m);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const m = g > 0 ? g - 1 : u.length - 1;
        c._focusItem(u, m);
      } else s.key === "Home" ? (s.preventDefault(), c._focusItem(u, 0)) : s.key === "End" && (s.preventDefault(), c._focusItem(u, u.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== c.toggleEl || (c.triggerBtn && c.triggerBtn.setAttribute("aria-expanded", "true"), typeof c.toggleEl.showPopover == "function" && c.toggleEl.showPopover(), c._initMenuAria(), c._reposition(), c._addOutsideClickListener(), c._addScrollRepositionListener(), c._addResizeCloseListener(), I(i, "ashlar-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      !s.detail || s.detail.target !== c.toggleEl || (c.triggerBtn && c.triggerBtn.setAttribute("aria-expanded", "false"), c._removeOutsideClickListener(), c._removeScrollRepositionListener(), c._removeResizeCloseListener(), c.toggleEl.style.top = "", c.toggleEl.style.left = "", c.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof c.toggleEl.hidePopover == "function" && c.toggleEl.matches(":popover-open") && c.toggleEl.hidePopover(), I(i, "ashlar-dropdown:close", { target: s.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose)), this;
  }
  l.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const s of i)
      s.setAttribute("role", "none");
    const c = this._getMenuItems();
    for (let s = 0; s < c.length; s++)
      c[s].setAttribute("role", "menuitem"), c[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, l.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, l.prototype._focusItem = function(i, c) {
    for (let s = 0; s < i.length; s++)
      i[s].setAttribute("tabindex", s === c ? "0" : "-1");
    i[c] && i[c].focus();
  }, l.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), c = tn(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, u = ke(i, c, r, s), g = u.top + "px", m = u.left + "px";
    this.toggleEl.style.top !== g && (this.toggleEl.style.top = g), this.toggleEl.style.left !== m && (this.toggleEl.style.left = m), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== u.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", u.placement);
  }, l.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(c) {
      i.dom.contains(c.target) || i.toggleEl && i.toggleEl.contains(c.target) || i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && i.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0);
  }, l.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, l.prototype._addScrollRepositionListener = function() {
    const i = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      i._scrollRepositionRaf || (i._scrollRepositionRaf = requestAnimationFrame(function() {
        i._scrollRepositionRaf = null, i._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, l.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, l.prototype._addResizeCloseListener = function() {
    const i = this;
    this._boundResizeClose = function() {
      i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && i.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, l.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, K(t, e, l, "ashlar-dropdown", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", a = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: g, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, l = [];
  let i = null;
  function c() {
    i || (i = function(m) {
      if (m.key !== "Escape" || l.length === 0) return;
      l[l.length - 1].close();
    }, document.addEventListener("keydown", i));
  }
  function s() {
    l.length > 0 || i && (document.removeEventListener("keydown", i), i = null);
  }
  function r(m) {
    this.dom = m, this.isOpen = m.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const h = this;
    return this._onRequestOpen = function(p) {
      const _ = p.detail && p.detail.trigger ? p.detail.trigger : null;
      h.open(_);
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function(p) {
      const _ = p.detail && p.detail.trigger ? p.detail.trigger : null;
      h.toggle(_);
    }, this._onNativeToggle = function(p) {
      p.newState === "closed" && h.isOpen && (h._applyClose(), h.dom.setAttribute(t, "closed"));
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
    const h = tn(this.dom);
    if (this.trigger) {
      const d = this.trigger.getBoundingClientRect(), b = this.dom.getAttribute(a) || "bottom", S = ke(d, h, b, 8);
      this.dom.style.top = S.top + "px", this.dom.style.left = S.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", S.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const p = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), _ = Array.prototype.find.call(p, re);
    _ ? _.focus() : this.dom.focus();
    const f = this;
    this._boundDocClick = function(d) {
      f.dom.contains(d.target) || f.trigger && f.trigger.contains(d.target) || f.close();
    }, f._docClickTimeout = setTimeout(function() {
      f._docClickTimeout = null, document.addEventListener("click", f._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!f.trigger || !document.contains(f.dom)) return;
      const d = f.trigger.getBoundingClientRect(), b = tn(f.dom), S = f.dom.getAttribute(a) || "bottom", k = ke(d, b, S, 8), x = k.top + "px", v = k.left + "px";
      f.dom.style.top !== x && (f.dom.style.top = x), f.dom.style.left !== v && (f.dom.style.left = v), f.dom.getAttribute("data-ashlar-popover-placement") !== k.placement && f.dom.setAttribute("data-ashlar-popover-placement", k.placement);
    }, this._boundReposition = function() {
      f._repositionRaf || (f._repositionRaf = requestAnimationFrame(function() {
        f._repositionRaf = null, f._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), l.push(this), c(), I(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, r.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const m = l.indexOf(this);
    m !== -1 && l.splice(m, 1), s(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, I(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function u(m) {
    this.dom = m;
    const h = m.getAttribute(n);
    return m.setAttribute("aria-haspopup", "dialog"), m.setAttribute("aria-expanded", "false"), m.setAttribute("aria-controls", h), this._onClick = function(p) {
      if (p.ctrlKey || p.metaKey || p.button === 1) return;
      p.preventDefault();
      const _ = document.getElementById(h);
      if (!_) return;
      _[e] && (_[e].trigger = m);
      const f = _.getAttribute(t);
      _.setAttribute(t, f === "open" ? "closed" : "open");
    }, m.addEventListener("click", this._onClick), this;
  }
  u.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function g(m) {
    const h = m[e];
    if (!h) return;
    const _ = m.getAttribute(t) === "open";
    if (_ !== h.isOpen)
      if (_) {
        if (V(m, "ashlar-popover:before-open", {
          popoverId: m.id,
          target: m,
          trigger: h.trigger
        }).defaultPrevented) {
          m.setAttribute(t, "closed");
          return;
        }
        h._applyOpen(h.trigger);
      } else {
        if (V(m, "ashlar-popover:before-close", {
          popoverId: m.id,
          target: m,
          trigger: h.trigger
        }).defaultPrevented) {
          m.setAttribute(t, "open");
          return;
        }
        h._applyClose();
      }
  }
  K(t, e, r, "ashlar-popover", {
    attributes: o
  }), K(n, e + "Trigger", u, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", o = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const l = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, c = null, s = null, r = null, u = null, g = null, m = null;
  function h() {
    return c && c.parentNode || (c = document.getElementById(o), c || (c = document.createElement("div"), c.id = o, document.body.appendChild(c)), c.hasAttribute("popover") || c.setAttribute("popover", "manual")), c;
  }
  function p() {
    m || (m = function(S) {
      S.key === "Escape" && d();
    }, document.addEventListener("keydown", m));
  }
  function _() {
    m && (document.removeEventListener("keydown", m), m = null);
  }
  function f(S) {
    if (r === S) return;
    d();
    const k = S.getAttribute(e) || S.getAttribute("title");
    if (!k) return;
    h(), typeof c.showPopover == "function" && c.showPopover(), S.hasAttribute("title") && (u = S.getAttribute("title"), S.removeAttribute("title"));
    const x = S.getAttribute("aria-describedby");
    x ? g = x : g = null;
    const v = document.createElement("div");
    v.className = "ashlar-tooltip", v.textContent = k, S[a + "Uid"] || (i += 1, S[a + "Uid"] = "ashlar-tooltip-" + i), v.id = S[a + "Uid"], c.appendChild(v);
    const A = v.offsetWidth, E = v.offsetHeight, w = S.getBoundingClientRect(), y = S.getAttribute(n) || "top", T = ke(w, { width: A, height: E }, y, 6);
    v.style.top = T.top + "px", v.style.left = T.left + "px", v.setAttribute("data-ashlar-tooltip-placement", T.placement), g ? S.setAttribute("aria-describedby", g + " " + v.id) : S.setAttribute("aria-describedby", v.id), s = v, r = S, p();
  }
  function d() {
    if (!s) {
      _();
      return;
    }
    r && (g !== null ? r.setAttribute("aria-describedby", g) : r.removeAttribute("aria-describedby"), g = null, u !== null && r.setAttribute("title", u)), u = null, s.parentNode && s.parentNode.removeChild(s), s = null, r = null, c && typeof c.hidePopover == "function" && c.matches(":popover-open") && c.hidePopover(), _();
  }
  function b(S) {
    return this.dom = S, S.hasAttribute("data-ashlar-tooltip-enhanced") || (S.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      f(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && d();
    }, this._onFocus = function() {
      f(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && d();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  b.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && d(), this._addedEnhancedAttr && S.removeAttribute("data-ashlar-tooltip-enhanced"), delete S[a], delete S[a + "Uid"];
  }, K(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    a,
    b,
    "ashlar-tooltip",
    {
      attributes: l
    }
  );
})();
(function() {
  const t = "data-ashlar-toast", e = "ashlarToast", n = "ashlar-toast-item";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Gt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Gt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, o = Q(a);
  function l(f) {
    if (!(!f || !(f instanceof HTMLElement)) && (f.hasAttribute("popover") || f.setAttribute("popover", "manual"), typeof f.showPopover == "function")) {
      if (f.matches(":popover-open"))
        try {
          f.hidePopover();
        } catch {
        }
      try {
        f.showPopover();
      } catch {
      }
    }
  }
  function i(f) {
    if (!f || !(f instanceof HTMLElement)) return;
    if (f.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof f.hidePopover == "function" && f.matches(":popover-open"))
      try {
        f.hidePopover();
      } catch {
      }
  }
  function c(f) {
    this.dom = f, $(this, f, o);
    const d = Array.from(f.querySelectorAll("[data-ashlar-toast-item]"));
    for (; d.length > this.max; ) f.removeChild(d.shift());
    for (const b of d) h(b, this);
    return d.length > 0 && l(f), this;
  }
  c.prototype.enqueue = function(f) {
    if (!f) return;
    const d = s(f, this.dom);
    if (!d) return;
    const b = Number.isFinite(f.timeout) ? f.timeout : this.timeoutDefault;
    u(this, d), b > 0 && (d._timer = setTimeout(() => g(d), b));
  }, c.prototype.clear = function() {
    for (const f of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      g(f);
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const f of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        g(f);
      i(this.dom), delete this.dom[e];
    }
  };
  function s(f, d) {
    const b = ((f.type || "") + "").trim().toLowerCase(), S = at(d, n, "ashlar-toast");
    if (!S)
      return console.warn('[ashlar-toast] Template "' + n + '" not found'), null;
    st(S, {
      type: b,
      title: f.title,
      message: typeof f.message == "string" ? f.message : void 0
    });
    const k = S.firstElementChild;
    if (!k) return null;
    k.hasAttribute("data-ashlar-toast-item") || k.setAttribute("data-ashlar-toast-item", ""), k.classList.add("ashlar-enter");
    const x = k.querySelector('[data-ashlar-field="message"]');
    x && r(x, f);
    const v = k.querySelector("[data-ashlar-toast-close]");
    return v && v.addEventListener("click", function() {
      g(k);
    }), k;
  }
  function r(f, d) {
    if (Array.isArray(d.message)) {
      const b = document.createElement("ul");
      for (const S of d.message) {
        const k = document.createElement("li");
        k.textContent = S, b.appendChild(k);
      }
      f.appendChild(b);
    }
    if (d.data && d.data.errors) {
      const b = document.createElement("ul");
      for (const S of Object.values(d.data.errors).flat()) {
        const k = document.createElement("li");
        k.textContent = S, b.appendChild(k);
      }
      f.appendChild(b);
    }
  }
  function u(f, d) {
    const b = Array.from(f.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; b.length >= f.max && b.length > 0; ) f.dom.removeChild(b.shift());
    f.dom.appendChild(d), l(f.dom), requestAnimationFrame(() => d.classList.remove("ashlar-enter"));
  }
  function g(f) {
    if (!f || !f.parentNode) return;
    const d = f.parentNode;
    clearTimeout(f._timer), f.classList.remove("ashlar-enter"), f.classList.add("ashlar-out"), setTimeout(() => {
      f.parentNode && (f.parentNode.removeChild(f), i(d));
    }, 200);
  }
  function m(f) {
    let d = f && f.container;
    return typeof d == "string" && (d = document.querySelector(d)), d instanceof HTMLElement || (d = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), d || null;
  }
  function h(f, d) {
    if (f._ashlarToastHydrated) return;
    f._ashlarToastHydrated = !0;
    const b = f.querySelector("[data-ashlar-toast-close]");
    b && b.addEventListener("click", function() {
      g(f);
    });
    const S = +(f.getAttribute("data-ashlar-toast-timeout") ?? d.timeoutDefault);
    S > 0 && (f._timer = setTimeout(function() {
      g(f);
    }, S));
  }
  function p(f) {
    const d = f.detail || {}, b = m(d);
    if (!b) {
      console.warn("[ashlar-toast] No toast container found");
      return;
    }
    (b[e] || (b[e] = new c(b))).enqueue(d);
  }
  function _(f) {
    const d = f && f.detail || {};
    if (d.container) {
      const b = m(d);
      b && (b[e] || (b[e] = new c(b))).clear();
    } else {
      const b = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(b))
        (S[e] || (S[e] = new c(S))).clear();
    }
  }
  wt(function() {
    window.addEventListener("ashlar-toast:enqueue", p), window.addEventListener("ashlar-toast:clear", _), window.addEventListener("ashlar-modal:open", function() {
      const f = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const d of Array.from(f))
        d.querySelectorAll("[data-ashlar-toast-item]").length > 0 && l(d);
    });
  }, "ashlar-toast"), K(t, e, c, "ashlar-toast", {
    attributes: a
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
  const n = ea(t.name), a = String(t.type || "").toLowerCase();
  return e.some((o) => {
    if (o.includes("/")) {
      if (o.endsWith("/*")) {
        const l = o.slice(0, -1);
        return a.startsWith(l);
      }
      return a === o;
    }
    return n === o;
  });
}
function ii(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, o = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], l = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(l, o.length - 1), c = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(c) + " " + o[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-upload": { prop: "uploadUrl", read: G, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: G, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Gt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Gt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ashlar-upload-file-field": { prop: "fileFieldName", read: G, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ashlar-upload-ids-field": { prop: "idsFieldName", read: G, type: "string", fallback: a, description: "Form field name for submitting uploaded file IDs" },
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
  }, l = Q(o);
  function i(r, u, g) {
    return ii(r, u, g);
  }
  function c() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function s(r) {
    this.dom = r, $(this, r, l), this.dict = gn(r, "data-ashlar-upload-dict"), this.locale = X(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || console.warn('[ashlar-upload] Missing <input type="file"> in container:', r);
    const u = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = ri(u), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const u = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let m = 0; m < u.length; m++) {
      const h = u[m], p = h.getAttribute("data-ashlar-upload-id"), _ = "file-" + ++r.fileIdCounter;
      h.setAttribute("data-ashlar-upload-local-id", _);
      const f = h.querySelector('[data-ashlar-field="name"]'), d = h.querySelector('[data-ashlar-field="sizeText"]'), b = h.getAttribute("data-ashlar-upload-size"), S = b ? parseInt(b, 10) : null;
      r.uploadedFiles.set(_, {
        serverId: p || null,
        name: f ? f.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : d ? d.textContent.trim() : ""
      });
    }
    const g = this.dom.querySelectorAll('input[type="hidden"]');
    for (let m = 0; m < g.length; m++) {
      const h = g[m];
      if (h.name === r.idsFieldName && h.value && !Array.from(r.uploadedFiles.values()).some(function(_) {
        return String(_.serverId) === String(h.value);
      })) {
        const _ = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(_, {
          serverId: h.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const r = this, u = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < u.length; g++)
      u[g].name === r.idsFieldName && u[g].remove();
    for (const [, g] of this.uploadedFiles)
      if (g.serverId) {
        const m = document.createElement("input");
        m.type = "hidden", m.name = r.idsFieldName, m.value = g.serverId, r.dom.appendChild(m);
      }
  }, s.prototype._bindEvents = function() {
    const r = this;
    this._onZoneClick = function(u) {
      r.zone === r.dom && u.target.closest("[data-ashlar-upload-list], [data-ashlar-upload-action], input, button, a") || r.input && u.target !== r.input && r.input.click();
    }, this._onInputChange = function() {
      r.input && r.input.files && (r.upload(r.input.files), r.input.value = "");
    }, this._onDragEnter = function(u) {
      u.preventDefault(), u.stopPropagation(), r._dragDepth++, r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragOver = function(u) {
      u.preventDefault(), u.stopPropagation(), r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragLeave = function(u) {
      u.preventDefault(), u.stopPropagation(), r._dragDepth--, r._dragDepth <= 0 && (r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"));
    }, this._onDrop = function(u) {
      u.preventDefault(), u.stopPropagation(), r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"), u.dataTransfer && u.dataTransfer.files && r.upload(u.dataTransfer.files);
    }, this._onListClick = function(u) {
      const g = u.target.closest('[data-ashlar-upload-action="remove"]');
      if (!g || !r.list || !r.list.contains(g) || g.disabled) return;
      const m = g.closest("[data-ashlar-upload-item]");
      if (m) {
        const h = m.getAttribute("data-ashlar-upload-local-id");
        h && r.remove(h);
      }
    }, this._onRequestUpload = function(u) {
      u.detail && u.detail.files && r.upload(u.detail.files);
    }, this._onRequestRemove = function(u) {
      if (u.detail) {
        const g = u.detail.localId !== void 0 ? u.detail.localId : u.detail.serverId;
        g !== void 0 && r.remove(g);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(r) {
    const u = this, g = Array.from(r);
    for (let m = 0; m < g.length; m++) {
      const h = g[m];
      if (u.maxFiles > 0 && u.uploadedFiles.size >= u.maxFiles) {
        I(u.dom, "ashlar-upload:invalid", {
          file: h,
          reason: "max-files"
        });
        continue;
      }
      if (!ai(h, u.allowedExts)) {
        I(u.dom, "ashlar-upload:invalid", {
          file: h,
          reason: "accept"
        });
        continue;
      }
      if (u.maxSize > 0 && h.size > u.maxSize) {
        I(u.dom, "ashlar-upload:invalid", {
          file: h,
          reason: "max-size"
        });
        continue;
      }
      V(u.dom, "ashlar-upload:before-upload", { file: h }).defaultPrevented || u._uploadSingleFile(h);
    }
  }, s.prototype._uploadSingleFile = function(r) {
    const u = this, g = "file-" + ++u.fileIdCounter, m = ea(r.name);
    let h = null;
    if (this.list) {
      const b = at(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (b && (h = b.firstElementChild, h)) {
        h.setAttribute("data-ashlar-upload-item", ""), h.setAttribute("data-ashlar-upload-local-id", g), h.setAttribute("data-ashlar-upload-ext", m), h.setAttribute("data-ashlar-upload-state", "uploading"), st(h, {
          name: r.name,
          sizeText: "0%",
          removeLabel: u.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = h.querySelector('[data-ashlar-upload-action="remove"]');
        S && (S.disabled = !0);
        const k = h.querySelector("[data-ashlar-progress]");
        k && k.setAttribute("data-ashlar-progress", "0"), u.list.appendChild(h);
      }
    }
    const p = new FormData();
    p.append(u.fileFieldName, r);
    const _ = this.dom.querySelectorAll("input, select, textarea");
    for (let b = 0; b < _.length; b++) {
      const S = _[b];
      !S.name || S.name === u.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || p.append(S.name, S.value);
    }
    const f = new XMLHttpRequest();
    u.uploadedFiles.set(g, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: f
    }), f.upload.addEventListener("progress", function(b) {
      if (b.lengthComputable) {
        const S = Math.round(b.loaded / b.total * 100);
        if (h) {
          const k = h.querySelector("[data-ashlar-progress]");
          k && k.setAttribute("data-ashlar-progress", String(S)), st(h, { sizeText: S + "%" });
        }
        I(u.dom, "ashlar-upload:progress", {
          localId: g,
          file: r,
          percent: S,
          loaded: b.loaded,
          total: b.total
        });
      }
    }), f.addEventListener("load", function() {
      const b = u.uploadedFiles.get(g);
      if (b && delete b.xhr, f.status >= 200 && f.status < 300) {
        let S;
        try {
          S = JSON.parse(f.responseText);
        } catch (x) {
          d(u.dict.error || "Error", f.status, x);
          return;
        }
        const k = S.id || S.serverId;
        if (h) {
          h.removeAttribute("data-ashlar-upload-state"), k && h.setAttribute("data-ashlar-upload-id", String(k)), st(h, {
            sizeText: i(S.size || r.size, u.locale, u.dict),
            uploading: !1
          });
          const x = h.querySelector('[data-ashlar-upload-action="remove"]');
          x && (x.disabled = !1);
        }
        b && (b.serverId = k, b.size = S.size || r.size, b.name = S.name || r.name), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:uploaded", {
          localId: g,
          serverId: k,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(f.responseText).message || "";
        } catch {
        }
        d(S, f.status, null);
      }
    }), f.addEventListener("error", function() {
      const b = u.uploadedFiles.get(g);
      b && delete b.xhr, d("", 0, null);
    });
    function d(b, S, k) {
      if (h) {
        h.setAttribute("data-ashlar-upload-state", "error"), st(h, {
          sizeText: u.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const x = h.querySelector('[data-ashlar-upload-action="remove"]');
        x && (x.disabled = !1);
      }
      I(u.dom, "ashlar-upload:error", {
        file: r,
        message: b,
        status: S,
        error: k
      });
    }
    u.uploadUrl ? (f.open("POST", u.uploadUrl), f.setRequestHeader("X-CSRF-TOKEN", c()), f.setRequestHeader("X-Requested-With", "XMLHttpRequest"), f.setRequestHeader("Accept", "application/json"), f.send(p)) : console.warn("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, s.prototype.remove = function(r) {
    const u = this;
    let g = null, m = null;
    if (u.uploadedFiles.has(r))
      g = r, m = u.uploadedFiles.get(r);
    else
      for (const [f, d] of u.uploadedFiles)
        if (String(d.serverId) === String(r)) {
          g = f, m = d;
          break;
        }
    if (!g || !m || V(u.dom, "ashlar-upload:before-remove", {
      localId: g,
      serverId: m.serverId
    }).defaultPrevented) return;
    const p = u.list ? u.list.querySelector('[data-ashlar-upload-local-id="' + g + '"]') : null;
    if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), !m.serverId) {
      p && p.remove(), u.uploadedFiles.delete(g), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:removed", { localId: g, serverId: null });
      return;
    }
    let _ = null;
    if (u.deleteUrlPattern ? _ = u.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : u.uploadUrl && u.uploadUrl.includes("{id}") && (_ = u.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), !_) {
      p && p.remove(), u.uploadedFiles.delete(g), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:removed", { localId: g, serverId: m.serverId });
      return;
    }
    p && (p.setAttribute("data-ashlar-upload-state", "deleting"), st(p, { deleting: !0 })), fetch(_, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": c(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(f) {
      f.ok ? (p && p.remove(), u.uploadedFiles.delete(g), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:removed", {
        localId: g,
        serverId: m.serverId
      })) : (p && (p.removeAttribute("data-ashlar-upload-state"), st(p, { deleting: !1 })), I(u.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: f.status
      }));
    }).catch(function(f) {
      p && (p.removeAttribute("data-ashlar-upload-state"), st(p, { deleting: !1 })), I(u.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: 0,
        error: f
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
              "X-CSRF-TOKEN": c(),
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
    attributes: o
  });
})();
function na(t, e) {
  if (t.length !== 1) return t;
  const n = t.charCodeAt(0);
  if (n >= 65 && n <= 90) {
    const a = ((n - 65 + e) % 26 + 26) % 26;
    return String.fromCharCode(65 + a);
  }
  if (n >= 97 && n <= 122) {
    const a = ((n - 97 + e) % 26 + 26) % 26;
    return String.fromCharCode(97 + a);
  }
  if (n >= 48 && n <= 57) {
    const a = ((n - 48 + e) % 10 + 10) % 10;
    return String.fromCharCode(48 + a);
  }
  return t;
}
function ra(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const o = n.length;
    for (let l = 0; l < o; l++)
      a += String.fromCharCode(n[l]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function aa(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), a = new Uint8Array(n.length);
      for (let o = 0; o < n.length; o++)
        a[o] = n.charCodeAt(o);
      return new TextDecoder().decode(a);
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
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const o = a.length || 1, l = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    l[i] = t[i] ^ a[i % o];
  return l;
}
function sa(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const o = ia(a, e);
  let l = "";
  for (let i = 0; i < o.length; i++)
    l += String.fromCharCode(o[i]);
  return typeof btoa < "u" ? btoa(l) : typeof Buffer < "u" ? Buffer.from(o).toString("base64") : "";
}
function oa(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  try {
    const n = String(t).trim();
    let a = "";
    if (typeof atob < "u")
      a = atob(n);
    else if (typeof Buffer < "u")
      a = Buffer.from(n, "base64").toString("binary");
    else
      return t;
    const o = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++)
      o[i] = a.charCodeAt(i);
    const l = ia(o, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(l);
    if (typeof Buffer < "u")
      return Buffer.from(l).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function la(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, o = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: o };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function si(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = la(e);
  return n.codec === "base64" ? ra(t) : n.codec === "xor" ? sa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => na(a, n.shift));
}
function Ue(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = la(e);
  return n.codec === "base64" ? aa(t) : n.codec === "xor" ? oa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => na(a, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const c = i[e];
    c && c.deobfuscate();
  }
  const a = {
    "data-ashlar-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ashlar-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ashlar-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function o(i) {
    return i[e] ? i[e] : (i[e] = this, this.dom = i, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  o.prototype.deobfuscate = function() {
    const i = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((f) => !this.dom.contains(f.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const f = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(d) {
          return d.parentElement && d.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; f.nextNode(); )
        this._originalTextNodes.push({
          node: f.currentNode,
          raw: f.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), r = parseInt(s, 10), u = isNaN(r) ? 13 : r, g = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), m = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let h = "rot";
    g === "xor" || g === "base64" ? h = g : m && (h = "xor");
    const p = m || "ashlar-ashlar", _ = { codec: h, shift: u, key: p };
    if (this._originalTextNodes)
      for (let f = 0; f < this._originalTextNodes.length; f++) {
        const d = this._originalTextNodes[f];
        d.node && d.raw && d.raw.length > 0 && (d.node.nodeValue = Ue(d.raw, _));
      }
    if (i && this._originalHref) {
      const f = Ue(this._originalHref, _);
      this.dom.setAttribute("href", f);
    }
    I(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: h,
      shift: u,
      key: h === "xor" ? p : null
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const c = this._originalTextNodes[i];
          c.node && c.raw && (c.node.nodeValue = c.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const l = K(t, e, o, "ashlar-obfuscator", {
    attributes: a
  });
  l.obfuscate = si, l.deobfuscate = Ue, l.utf8ToBase64 = ra, l.base64ToUtf8 = aa, l.xorObfuscate = sa, l.xorDeobfuscate = oa;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function a(c) {
    return c.isContentEditable ? !1 : (c.protocol === "http:" || c.protocol === "https:") && c.hostname !== window.location.hostname;
  }
  function o(c) {
    return ((c.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function l(c) {
    return this.dom = c, this._added = null, this.sync(), this;
  }
  l.prototype.sync = function() {
    const c = a(this.dom);
    c && !this._added ? this._decorate() : !c && this._added && this._restore();
  }, l.prototype._decorate = function() {
    const c = this.dom;
    if (c.getAttribute("data-ashlar-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((u) => !c.relList.contains(u)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = o(c), this._added = { target: c.getAttribute("target"), rel: s, hint: r }, c.target = "_blank", c.relList.add(...s), c.appendChild(r), c.setAttribute("data-ashlar-external-link", "processed"), I(c, "ashlar-external-links:processed", {
      link: c,
      href: c.href
    });
  }, l.prototype._restore = function() {
    const c = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? c.removeAttribute("target") : c.setAttribute("target", s.target), c.relList.remove(...s.rel), c.relList.length || c.removeAttribute("rel"), c.removeAttribute("data-ashlar-external-link"));
  }, l.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = K(t, e, l, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(c) {
      c[e].sync();
    }
  });
  i.process = function(c) {
    const s = c || document.body;
    i(s);
    for (const r of s.querySelectorAll(t)) r[e].sync();
  }, $t(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const c of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      c.textContent = o(c.parentElement);
  }), wt(function() {
    document.body.addEventListener("click", function(c) {
      const s = c.target.closest("a, area");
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
  function a() {
    n = document.createElement("div"), n.className = "ashlar-link-status", document.body.appendChild(n);
  }
  function o(d) {
    n && (n.textContent = d, n.classList.add("ashlar-link-status--visible"));
  }
  function l() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(d, b) {
    if (b.target.closest("a, button, input, select, textarea")) return;
    const S = d.querySelector("a");
    if (!S) return;
    const k = S.getAttribute("href");
    if (!k) return;
    if (b.ctrlKey || b.metaKey || b.button === 1) {
      window.open(k, "_blank", "noopener,noreferrer");
      return;
    }
    V(d, "ashlar-link:navigate", { target: d, href: k, link: S }).defaultPrevented || S.click();
  }
  function c(d) {
    const b = d.querySelector("a");
    if (!b) return;
    const S = b.getAttribute("href");
    S && o(S);
  }
  function s() {
    l();
  }
  function r(d) {
    d[e + "Row"] || !d.querySelector("a") || (d[e + "Row"] = !0, d._ashlarLinkClick = function(S) {
      i(d, S);
    }, d._ashlarLinkEnter = function() {
      c(d);
    }, d.addEventListener("click", d._ashlarLinkClick), d.addEventListener("mouseenter", d._ashlarLinkEnter), d.addEventListener("mouseleave", s));
  }
  function u(d) {
    d[e + "Row"] && (d._ashlarLinkClick && d.removeEventListener("click", d._ashlarLinkClick), d._ashlarLinkEnter && d.removeEventListener("mouseenter", d._ashlarLinkEnter), d.removeEventListener("mouseleave", s), delete d._ashlarLinkClick, delete d._ashlarLinkEnter, delete d[e + "Row"]);
  }
  function g(d) {
    if (!d[e + "Init"]) return;
    const b = d.tagName;
    if (b === "TABLE" || b === "TBODY") {
      const S = b === "TABLE" && d.querySelector("tbody") || d;
      for (const k of S.querySelectorAll("tr"))
        u(k);
    } else
      u(d);
    delete d[e + "Init"];
  }
  function m(d) {
    if (d[e + "Init"]) return;
    d[e + "Init"] = !0;
    const b = d.tagName;
    if (b === "TABLE" || b === "TBODY") {
      const S = b === "TABLE" && d.querySelector("tbody") || d;
      for (const k of S.querySelectorAll("tr"))
        r(k);
    } else
      r(d);
  }
  function h(d) {
    d.hasAttribute && d.hasAttribute(t) && m(d);
    const b = d.querySelectorAll ? d.querySelectorAll("[" + t + "]") : [];
    for (const S of b)
      m(S);
  }
  function p() {
    wt(function() {
      Le({
        query: "[" + t + "]",
        onInit: function(d) {
          h(d);
        },
        onSubtreeChange: function(d, b) {
          for (let S = 0; S < b.addedNodes.length; S++) {
            const k = b.addedNodes[S];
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
      }), Qt([t], function(d) {
        d.hasAttribute && d.hasAttribute(t) ? h(d) : g(d);
      });
    }, "ashlar-link");
  }
  function _(d) {
    h(d);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: _, destroy: g });
  function f() {
    a(), p(), _(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f();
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
  function a(o) {
    if (o[e]) return o[e];
    if (!(!o || o.tagName !== "A" && o.tagName !== "BUTTON"))
      return o[e] = this, this.dom = o, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(o) {
    if (this.dom.tagName === "A" && (o.ctrlKey || o.metaKey || o.shiftKey || o.altKey || o.button !== 0))
      return;
    let l = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (l || (l = (this.dom.getAttribute("href") || "").trim()), !l || l === "#")
      return;
    !l.startsWith("#") && !l.startsWith(".") && !l.startsWith("[") && (l = "#" + l);
    let i = null;
    try {
      i = document.querySelector(l);
    } catch {
      const p = l.replace(/^#/, "");
      i = document.getElementById(p);
    }
    if (!i) return;
    o.preventDefault();
    const c = this.dom.getAttribute("data-ashlar-scroll-set");
    if (c) {
      const h = c.indexOf(":");
      if (h !== -1) {
        const p = c.slice(0, h).trim(), _ = c.slice(h + 1).trim();
        try {
          const f = document.querySelector(p);
          f && (f.value = _, f.dispatchEvent(new Event("input", { bubbles: !0 })), f.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (V(this.dom, "ashlar-scroll:before-scroll", {
      target: i,
      link: this.dom,
      href: l
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", u = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (i.scrollIntoView({ behavior: r, block: u }), qt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", l);
      } catch {
      }
    const m = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (m !== "false" && m !== "0") {
      const h = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), p = isNaN(h) ? 450 : h;
      window.setTimeout(function() {
        let _ = null;
        if (m && m !== "true" && m !== "1")
          try {
            _ = document.querySelector(m);
          } catch {
          }
        _ || (_ = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !_ && i.getAttribute("tabindex") !== null && (_ = i), _ && typeof _.focus == "function" && _.focus({ preventScroll: !0 });
      }, p);
    }
    I(this.dom, "ashlar-scroll:scrolled", {
      target: i,
      link: this.dom,
      href: l
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, K(t, e, a, "ashlar-scroll", {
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
  const a = {
    "data-ashlar-scrollspy": { effect: c, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, o = "0px 0px -60% 0px";
  function l(s) {
    this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const r = s.querySelectorAll('a[href^="#"]');
    for (let g = 0; g < r.length; g++) {
      const m = li(r[g].getAttribute("href")), h = m ? document.getElementById(m) : null;
      h && (this._links.has(m) || (this._links.set(m, []), this._sections.push(h), this._geometry.set(m, { inZone: !1, fullyVisible: !1 })), this._links.get(m).push(r[g]));
    }
    if (this._sections.sort(function(g, m) {
      return g.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), i(this, this._committed, !0), !this._sections.length) return this;
    const u = this;
    this._zone = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        u._geometry.get(g[m].target.id).inZone = g[m].isIntersecting;
      u._update();
    }, { rootMargin: o, threshold: 0 }), this._end = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        u._geometry.get(g[m].target.id).fullyVisible = g[m].intersectionRatio >= 0.98;
      u._update();
    }, { threshold: [0.98, 1] });
    for (let g = 0; g < this._sections.length; g++) this._zone.observe(this._sections[g]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  l.prototype._update = function() {
    const s = this, r = oi(this._sections.map(function(u) {
      const g = s._geometry.get(u.id);
      return { id: u.id, inZone: g.inZone, fullyVisible: g.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, l.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(s, r, u) {
    const g = r ? s._links.get(r) : null;
    if (g)
      for (let m = 0; m < g.length; m++)
        u ? g[m].setAttribute("aria-current", n) : g[m].removeAttribute("aria-current");
  }
  function c(s) {
    const r = s[e];
    if (!r) return;
    const u = r._committed, g = s.getAttribute(t) || "";
    if (g === u) return;
    if (V(s, "ashlar-scrollspy:before-change", { from: u, to: g }).defaultPrevented) {
      s.setAttribute(t, u);
      return;
    }
    i(r, u, !1), i(r, g, !0), r._committed = g;
    const h = g ? r._links.get(g) : null;
    I(s, "ashlar-scrollspy:change", { from: u, to: g, link: h ? h[0] : null });
  }
  K(t, e, l, "ashlar-scrollspy", {
    attributes: a
  });
})();
function ci(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function di(t, e, n, a) {
  const l = t != null && String(t).trim() !== "" ? String(t).trim() : An(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(l)) return null;
  const i = l.indexOf(".");
  return {
    value: parseFloat(l),
    decimals: i === -1 ? 0 : l.length - i - 1
  };
}
function ui(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * ci(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: p, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = Q(n), o = /* @__PURE__ */ new Set();
  let l = null;
  function i(_) {
    for (let f = 0; f < _.length; f++) {
      const d = _[f];
      if (!d.isIntersecting) continue;
      const b = d.target[e];
      s(b, d.target), b && b._run();
    }
  }
  function c(_) {
    l || (l = new IntersectionObserver(i, { threshold: 0.4 })), o.add(_), l.observe(_.dom);
  }
  function s(_, f) {
    _ && o.delete(_), l && l.unobserve(f), l && o.size === 0 && (l.disconnect(), l = null);
  }
  function r(_) {
    return _.getAttribute(t) === "done" ? "done" : "idle";
  }
  const u = /* @__PURE__ */ new Set();
  let g = !1;
  function m() {
    $t(), !g && (g = !0, document.addEventListener("ashlar-core:locale-change", function() {
      u.forEach(function(_) {
        _._onLocaleChange();
      });
    }));
  }
  function h(_) {
    return this.dom = _, $(this, _, a), this.isRunning = !1, this._frame = 0, this._authored = _.textContent, this._parsed = this._target(), this._committed = r(_), u.add(this), m(), this._committed === "idle" && this._arm(), this;
  }
  h.prototype._target = function() {
    const _ = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), f = oe(X(this.dom));
    return di(_, this._authored, f.groupSep, f.decimalSep);
  }, h.prototype._onLocaleChange = function() {
    const _ = this._target() || this._parsed;
    if (!_) return;
    this._parsed = _;
    const f = rt(_.value, X(this.dom), { maxDecimals: _.decimals });
    this._authored = f, this.isRunning || (this.dom.textContent = f);
  }, h.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const _ = this._target();
      _ && (this._parsed = _);
    }
    c(this);
  }, h.prototype._run = function() {
    const _ = this.dom, f = this._target() || this._parsed;
    if (!f) {
      _.setAttribute(t, "done");
      return;
    }
    if (this._parsed = f, V(_, "ashlar-count:before-start", { value: f.value }).defaultPrevented || se() || !(this.duration > 0)) {
      _.setAttribute(t, "done");
      return;
    }
    const b = this, S = this.duration, k = performance.now();
    this.isRunning = !0, I(_, "ashlar-count:start", { value: f.value });
    function x(v) {
      if (!document.body.contains(_)) {
        b.isRunning = !1, b._frame = 0;
        return;
      }
      const A = (v - k) / S;
      if (A >= 1) {
        b._frame = 0, _.setAttribute(t, "done");
        return;
      }
      _.textContent = rt(ui(f.value, A, f.decimals), X(_), { maxDecimals: f.decimals }), b._frame = requestAnimationFrame(x);
    }
    this._frame = requestAnimationFrame(x);
  }, h.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, h.prototype.destroy = function() {
    this.dom[e] && (u.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function p(_) {
    const f = _[e];
    if (!f) return;
    const d = r(_);
    if (d === f._committed) return;
    if (f._committed = d, d === "idle") {
      f._arm();
      return;
    }
    s(f, _), f._stop(), _.textContent = f._authored;
    const b = f._target();
    I(_, "ashlar-count:done", { value: b ? b.value : null });
  }
  K(t, e, h, "ashlar-count", {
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
    "data-ashlar-reveal": { effect: p, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, o = "cubic-bezier(0.2, 0.7, 0.2, 1)", l = 90, i = 450, c = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let r = null;
  function u(_) {
    let f = 0;
    for (let d = 0; d < _.length; d++) {
      const b = _[d], S = b.target[e];
      if (S) {
        if (S._committed === "auto") {
          const k = b.boundingClientRect, x = hi(k.top, k.bottom, window.innerHeight);
          x === "shown" && m(S), S._quiet = x === "shown", b.target.setAttribute(t, x);
          continue;
        }
        b.isIntersecting && (S._delay = fi(f++, l, i), b.target.setAttribute(t, "shown"));
      }
    }
  }
  function g(_) {
    r || (r = new IntersectionObserver(u, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(_), r.observe(_.dom);
  }
  function m(_) {
    s.delete(_) && (r && r.unobserve(_.dom), r && s.size === 0 && (r.disconnect(), r = null));
  }
  function h(_) {
    this.dom = _, this._animation = null, this._delay = 0, this._quiet = !1;
    const f = _.getAttribute(t);
    return this._committed = f === "idle" || f === "shown" ? f : "auto", se() && this._committed !== "shown" ? (this._committed = "shown", _.setAttribute(t, "shown"), this) : (this._committed !== "shown" && g(this), this);
  }
  h.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || se()) return;
    const _ = this;
    this._animation = this.dom.animate(c, {
      duration: a,
      delay: this._delay,
      easing: o,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      _._animation = null;
    };
  }, h.prototype.destroy = function() {
    this.dom[e] && (m(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function p(_) {
    const f = _[e];
    if (!f) return;
    const d = _.getAttribute(t) === "idle" ? "idle" : "shown";
    if (d === f._committed) return;
    if (d === "idle") {
      f._animation && f._animation.cancel(), f._animation = null, f._committed = "idle", g(f);
      return;
    }
    if (f._quiet) {
      f._quiet = !1, f._committed = "shown";
      return;
    }
    if (V(_, "ashlar-reveal:before-show", { target: _ }).defaultPrevented) {
      _.setAttribute(t, "idle");
      return;
    }
    m(f), f._committed = "shown", f._play(), f._delay = 0, I(_, "ashlar-reveal:show", { target: _ });
  }
  K(t, e, h, "ashlar-reveal", {
    attributes: n
  });
})();
function pi(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const l = t.chars - 1;
    return l <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: l, phase: "erase" }, wait: n.erase };
  }
  const o = t.chars + 1;
  return o >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: o, phase: "type" }, wait: n.type };
}
function mi(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: c, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = Q(n), o = 350, l = 300;
  function i(s) {
    this.dom = s, $(this, s, a), this._items = [];
    for (let u = 0; u < s.children.length; u++)
      s.children[u].tagName === "LI" && this._items.push(s.children[u]);
    if (this._texts = this._items.map(function(u) {
      return u.textContent;
    }), this._lengths = this._texts.map(function(u) {
      return Array.from(u).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || se(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(u) {
      u.type === "focusout" && s.contains(u.relatedTarget) || (r._held = !1);
    }, s.addEventListener("pointerenter", this._onHold), s.addEventListener("pointerleave", this._onRelease), s.addEventListener("focusin", this._onHold), s.addEventListener("focusout", this._onRelease), this._committed = s.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (s.getAttribute(t) !== "running" && s.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  i.prototype._timing = function() {
    const s = this.speed;
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: o };
  }, i.prototype._render = function() {
    const s = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const u = this._items[r];
      r === s.index ? (u.removeAttribute("hidden"), u.textContent = mi(this._texts[r], s.chars)) : (u.setAttribute("hidden", ""), u.textContent = this._texts[r]);
    }
  }, i.prototype._schedule = function(s) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, s);
  }, i.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(l);
      return;
    }
    const s = pi(this._state, this._lengths, this._timing());
    this._state = s.state, this._render(), this._schedule(s.wait);
  }, i.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const s = this._state.index;
    this._state = { index: s, chars: this._lengths[s], phase: "hold" }, this._render();
  }, i.prototype.destroy = function() {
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
    const r = s[e];
    if (!r || r._inert) return;
    const u = r._committed, g = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (g === u) return;
    const m = g === "paused";
    if ((m ? V(s, "ashlar-typewriter:before-pause", { index: r._state.index }) : V(s, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      s.setAttribute(t, u);
      return;
    }
    r._committed = g, r._complete(), m ? I(s, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), I(s, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  K(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function gi(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: l, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function o(i) {
    this.dom = i, this._originals = [];
    for (let s = 0; s < i.children.length; s++)
      i.children[s].tagName === "LI" && this._originals.push(i.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || se(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const c = this;
    return this._resize = new ResizeObserver(function() {
      c._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  o.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, c = this.dom.scrollWidth / i, s = gi(c, this.dom.parentElement.clientWidth);
    for (let r = i; r < s; r++)
      for (let u = 0; u < this._originals.length; u++) {
        const g = this._originals[u].cloneNode(!0);
        g.setAttribute(n, ""), g.setAttribute("aria-hidden", "true"), g.setAttribute("inert", "");
        const m = g.querySelectorAll("[id]");
        for (let h = 0; h < m.length; h++) m[h].removeAttribute("id");
        g.removeAttribute("id"), this.dom.appendChild(g), this._clones.push(g);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let i = 0; i < this._clones.length; i++) this._clones[i].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function l(i) {
    const c = i[e];
    if (!c || c._inert) return;
    const s = c._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === s) return;
    const u = r === "paused";
    if ((u ? V(i, "ashlar-marquee:before-pause", { target: i }) : V(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, s);
      return;
    }
    c._committed = r, u ? I(i, "ashlar-marquee:pause", { target: i }) : I(i, "ashlar-marquee:resume", { target: i });
  }
  K(t, e, o, "ashlar-marquee", {
    attributes: a
  });
})();
const ne = ["Ctrl", "Alt", "Shift", "Meta"], _i = {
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
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let o = "";
  for (let i = 0; i < n.length; i++) {
    const c = ca(n[i]);
    if (!c) return "";
    if (ne.indexOf(c) !== -1) {
      a.add(c);
      continue;
    }
    if (o) return "";
    o = c;
  }
  if (!o) return "";
  const l = [];
  for (let i = 0; i < ne.length; i++)
    a.has(ne[i]) && l.push(ne[i]);
  return l.push(o), l.join("+");
}
function bi(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let o = 0; o < n.length; o++) {
    const l = da(n[o]);
    l && a.indexOf(l) === -1 && a.push(l);
  }
  return a;
}
function yi(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : da(a ? a + "+" + n : n);
}
function wi(t) {
  if (!t) return "";
  const e = ca(t.key);
  if (!e || ne.indexOf(e) !== -1) return "";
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
function Ai(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const o = String(e.tagName || "").toLowerCase();
  return o === "button" ? a === "Enter" || a === "Space" : o === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", o = "data-ashlar-key-modifier", l = "data-ashlar-key-for", i = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function c(b) {
    const S = b[e];
    if (S) {
      if (!b.hasAttribute(t)) {
        S.destroy();
        return;
      }
      S.sync();
    }
  }
  function s(b) {
    const S = b[i];
    S && !b.hasAttribute(l) && S.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: c, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: c, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: c, description: "Permits shortcut execution even when focused inside an editable input" }
  }, u = {
    "data-ashlar-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, g = /* @__PURE__ */ new Set();
  let m = null;
  function h() {
    m || (m = function(b) {
      if (b.defaultPrevented || b.isComposing || b.repeat) return;
      const S = wi(b);
      if (!S) return;
      const k = wa(b.target), x = document.querySelectorAll("[" + t + "], [" + l + "]");
      let v = null, A = !1, E = !1;
      for (let T = 0; T < x.length; T++) {
        const L = x[T], C = L[e] || L[i];
        if (!C || !C.matches(S) || k && !C.allowsInput()) continue;
        const q = C.resolveTarget(), D = vi(q);
        if (!(!D || !va(q, D))) {
          if (Ai(b, q, D, S)) {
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
        event: b
      };
      V(v.host, "ashlar-key:before-trigger", w).defaultPrevented || (b.preventDefault(), v.target[v.action](), I(v.host, "ashlar-key:trigger", w));
    }, document.addEventListener("keydown", m));
  }
  function p() {
    g.size > 0 || !m || (document.removeEventListener("keydown", m), m = null);
  }
  function _(b) {
    return this.dom = b, this.shortcuts = [], g.add(this), this.sync(), h(), this;
  }
  _.prototype.sync = function() {
    this.shortcuts = bi(this.dom.getAttribute(t));
  }, _.prototype.matches = function(b) {
    return this.shortcuts.indexOf(b) !== -1;
  }, _.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, _.prototype.resolveTarget = function() {
    const b = this.dom.getAttribute(n);
    return b ? d(b, n) : this.dom;
  }, _.prototype.destroy = function() {
    this.dom[e] && (g.delete(this), delete this.dom[e], p());
  };
  function f(b) {
    return this.dom = b, g.add(this), h(), this;
  }
  f.prototype._modifierContext = function() {
    return this.dom.closest("[" + o + "], [data-ashlar-key-map]");
  }, f.prototype.shortcut = function() {
    const b = this._modifierContext(), S = b && (b.getAttribute(o) || b.getAttribute("data-ashlar-key-map")) || "";
    return yi(S, this.dom.textContent);
  }, f.prototype.matches = function(b) {
    return this.shortcut() === b;
  }, f.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const b = this._modifierContext();
    return !!(b && b.hasAttribute(a));
  }, f.prototype.resolveTarget = function() {
    return d(this.dom.getAttribute(l), l);
  }, f.prototype.destroy = function() {
    this.dom[i] && (g.delete(this), delete this.dom[i], p());
  };
  function d(b, S) {
    if (!b) return null;
    try {
      const k = document.querySelector(b) || document.getElementById(b);
      return k || console.warn("[ashlar-key] Target not found for " + S + ' selector or ID "' + b + '".'), k;
    } catch {
      const x = document.getElementById(b);
      return x || (console.warn("[ashlar-key] Invalid " + S + ' selector "' + b + '".'), null);
    }
  }
  K(t, e, _, "ashlar-key", {
    attributes: r
  }), K(l, i, f, "ashlar-key-for", {
    attributes: u
  });
})();
function Ei(t, e, n = 100) {
  if (e != null && e !== "") {
    const a = parseFloat(String(e));
    if (!isNaN(a) && a > 0) return a;
  }
  if (t != null && t !== "") {
    const a = parseFloat(String(t));
    if (!isNaN(a) && a > 0) return a;
  }
  return n;
}
(function() {
  const t = "[data-ashlar-progress]", e = "ashlarProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const c = i[e];
    c && l.call(c);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function o(i) {
    return this.dom = i, this._parentObserver = null, l.call(this), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function l() {
    const i = this.dom.getAttribute("data-ashlar-progress"), c = this.dom.parentElement, s = c ? c.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), u = Ei(r, s, 100), g = Pr(i, u);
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
    o,
    "ashlar-progress",
    {
      attributes: a
    }
  ), Qt(["data-ashlar-progress-max"], function(i) {
    const c = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let s = 0; s < c.length; s++) {
      const r = c[s][e];
      r && l.call(r);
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
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let o = 0; o < a.length; o++) {
    const l = e[a[o]];
    let i = "";
    if (l.col !== null && l.col !== void 0 ? i = t[l.col] || "" : l.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(l.attr) || ""), !En(i, l.values))
      return !1;
  }
  return !0;
}
function Gn(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const o = e.getAttribute("data-ashlar-filter-col");
    if (o !== null && !isNaN(parseInt(o, 10)))
      return parseInt(o, 10);
    if (typeof e.closest == "function") {
      const l = e.closest("th");
      if (l && typeof l.cellIndex == "number")
        return l.cellIndex;
      const i = e.closest("[data-ashlar-popover], [id]");
      if (i && i.id) {
        const c = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (c && typeof c.querySelector == "function") {
          const s = c.querySelector('[data-ashlar-popover-for="' + i.id + '"]');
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
    const o = t.querySelectorAll("thead th, tr:first-child th"), l = String(n).trim().toLowerCase();
    for (let i = 0; i < o.length; i++) {
      const c = o[i], s = c.getAttribute("data-ashlar-table-filter-col") || c.getAttribute("data-ashlar-filter-col") || c.getAttribute("data-ashlar-filter-key") || c.getAttribute("data-ashlar-table-col") || c.getAttribute("data-ashlar-col") || c.getAttribute("data-ashlar-field");
      if (s && s.trim().toLowerCase() === l)
        return typeof c.cellIndex == "number" ? c.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, c = i && i.id || e.id || null;
      if (c)
        for (let s = 0; s < o.length; s++) {
          const r = o[s];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + c + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : s;
        }
    }
    for (let i = 0; i < o.length; i++) {
      const c = o[i], r = Array.from(c.childNodes || []).filter((g) => g.nodeType === 3), u = (r.length > 0 ? r.map((g) => g.textContent.trim()).join(" ") : c.textContent || "").trim().toLowerCase();
      if (u && u === l)
        return typeof c.cellIndex == "number" ? c.cellIndex : i;
    }
  }
  return null;
}
function ki(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    !e && o.key && (e = o.key), o.checked && !o.isReset && o.value && n.push(o.value);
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
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", o = "data-ashlar-filter-hide", l = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", c = "data-ashlar-hash", s = "data-ashlar-query", r = "data-ashlar-filter-values", u = "data-ashlar-filter-target", g = /* @__PURE__ */ new WeakMap();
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
  }, h = Q(m);
  function p(v) {
    if (!v.hasAttribute(s)) return null;
    const A = v.getAttribute(s);
    if (A && A.trim() !== "") return A.trim();
    const E = v.getAttribute(i);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const w = v.querySelector("[" + n + "]");
    if (w) {
      const y = w.getAttribute(n);
      if (y && y.trim() !== "") return y.trim();
    }
    return Mt(v, "filter");
  }
  function _(v) {
    return v.hasAttribute(l) || !v.getAttribute(a);
  }
  function f(v) {
    const A = v.dom.querySelectorAll("[" + n + "]"), E = [];
    for (let y = 0; y < A.length; y++) {
      const T = A[y];
      E.push({
        key: T.getAttribute(n),
        value: T.getAttribute(a) || "",
        checked: T.checked,
        isReset: _(T)
      });
    }
    const w = ki(E);
    return { key: w.key, values: w.values, targetId: v.targetId };
  }
  function d(v, A, E) {
    const w = v.querySelectorAll("[" + n + "]"), y = Array.isArray(E) && E.length > 0;
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      _(L) ? L.checked = !y : y && L.getAttribute(n) === A && E.indexOf(L.getAttribute(a)) !== -1 ? L.checked = !0 : L.checked = !1;
    }
  }
  function b(v) {
    this.dom = v, $(this, v, h);
    const A = v.getAttribute(i);
    this.colIndex = A !== null ? parseInt(A, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = Tt(v, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = p(v), this.queryEnabled = !!this.queryParam;
    const E = this, w = Pt(function() {
      E._destroyed || E._render();
    });
    this._queueRender = w;
    const y = Pt(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = y;
    function T() {
      if (!E.targetId) return;
      const C = document.getElementById(E.targetId);
      C && !C.hasAttribute(u) && C.setAttribute(u, E.targetId);
    }
    this._ensureTargetMarked = T, T(), pt(function() {
      E._destroyed || T();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const C = dt(E.nsKey), q = Xe(C);
      q && q.key && q.values.length > 0 ? d(E.dom, q.key, q.values) : d(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const C = Bt(E.queryParam), q = Ze(C), D = E.dom.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
      d(E.dom, O, q), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let L = !1;
    if (this.hashEnabled) {
      const C = dt(this.nsKey), q = Xe(C);
      q && q.key && q.values.length > 0 && (d(v, q.key, q.values), pt(function() {
        E._destroyed || E._render();
      }), L = !0);
    } else if (this.queryEnabled) {
      const C = Bt(this.queryParam), q = Ze(C);
      if (q.length > 0) {
        const D = v.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
        d(v, O, q), pt(function() {
          E._destroyed || E._render();
        }), L = !0;
      }
    }
    if (!L) {
      const C = $n(v.getAttribute(r));
      if (C.length > 0) {
        const q = v.querySelector("[" + n + "]"), D = q ? q.getAttribute(n) : null;
        D && (d(v, D, C), pt(function() {
          E._destroyed || E._render();
        }), L = !0);
      }
    }
    if (!L) {
      const C = v.querySelectorAll("[" + n + "]");
      for (let q = 0; q < C.length; q++)
        if (C[q].checked && !_(C[q])) {
          pt(function() {
            E._destroyed || E._render();
          });
          break;
        }
    }
    return this;
  }
  b.prototype._attachHandlers = function() {
    const v = this;
    this._onDomChange = function(A) {
      const E = A.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(n)) return;
      const w = Array.from(v.dom.querySelectorAll("[" + n + "]"));
      if (_(E)) {
        for (let y = 0; y < w.length; y++)
          _(w[y]) || (w[y].checked = !1);
        E.checked = !0, v._queueRender();
        return;
      }
      if (E.checked) {
        for (let T = 0; T < w.length; T++)
          _(w[T]) && (w[T].checked = !1);
        let y = !1;
        for (let T = 0; T < w.length; T++)
          if (_(w[T])) {
            y = !0;
            break;
          }
        if (y) {
          let T = !0;
          for (let L = 0; L < w.length; L++)
            if (!_(w[L]) && !w[L].checked) {
              T = !1;
              break;
            }
          if (T)
            for (let L = 0; L < w.length; L++)
              _(w[L]) ? w[L].checked = !0 : w[L].checked = !1;
        }
      } else {
        let y = !1;
        for (let T = 0; T < w.length; T++)
          if (!_(w[T]) && w[T].checked) {
            y = !0;
            break;
          }
        if (!y)
          for (let T = 0; T < w.length; T++)
            _(w[T]) && (w[T].checked = !0);
      }
      v._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, b.prototype._render = function() {
    const v = this, A = f(this), E = this._lastSnapshot;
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
      F && Ie(F, O);
    }
    this._delegated = L, !L && v._applyDomFilter(y);
  }, b.prototype._applyDomFilter = function(v) {
    const A = v || document.getElementById(this.targetId);
    if (!A) return;
    const E = f(this), w = E.key === null || E.values.length === 0, y = A.tagName === "TABLE" ? A : A.querySelector ? A.querySelector("table") : null;
    if (y)
      this._filterTableRows(E, y);
    else {
      const T = A.children;
      for (let L = 0; L < T.length; L++) {
        const C = T[L], q = w ? null : C.getAttribute("data-" + E.key), D = !w && q !== null && !En(q, E.values), O = C.hasAttribute(o);
        D && !O ? C.setAttribute(o, "true") : !D && O && C.removeAttribute(o);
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
  b.prototype._filterTableRows = function(v, A) {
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
        const P = !Ti(F, T, O), H = O.hasAttribute(o);
        P && !H ? O.setAttribute(o, "true") : !P && H && O.removeAttribute(o);
      }
    }
  }, b.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const v = document.getElementById(this.targetId);
    if (v) {
      const A = v.tagName === "TABLE" ? v : v.querySelector ? v.querySelector("table") : null;
      if (A && g.has(A)) {
        const E = g.get(A), w = Gn(A, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), y = this.dom.getAttribute("data-ashlar-filter-key") || (w !== null ? "col" + w : this.colIndex !== null ? "col" + this.colIndex : null);
        y && E[y] && (delete E[y], this._filterTableRows({ key: null, values: [] }, A)), Object.keys(E).length === 0 && g.delete(A);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && v.removeAttribute(u);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function x(v, A) {
    const E = v[e];
    if (!(!E || E._destroyed))
      if (A === c)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = Tt(v, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (A === s)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = p(v), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (A === r) {
        const w = $n(v.getAttribute(r)), y = v.querySelector("[" + n + "]"), T = y ? y.getAttribute(n) : null;
        T && (d(v, T, w), E._render());
      } else A === t && (E.targetId = v.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  K(t, e, b, "ashlar-filter", {
    attributes: m,
    subtreeQuery: "[" + t + "], [" + u + "]",
    onSubtreeChange: function(v, A) {
      if (A.addedNodes.length === 0 && A.removedNodes.length === 0) return;
      let E = null, w = null;
      if (v.hasAttribute(u) ? (w = v, E = v.getAttribute(u) || v.id) : v.hasAttribute(t) && (E = v.getAttribute(t), w = E ? document.getElementById(E) : null), !E || !w) return;
      const y = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let T = 0; T < y.length; T++) {
        const L = y[T][e];
        L && !L._destroyed && !L._delegated && f(L).values.length > 0 && L._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(v) {
        return !!Tt(v, "filter") || !!p(v);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", o = "data-ashlar-search-items", l = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", c = "data-ashlar-search-hide", s = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const u = {
    "data-ashlar-search": { type: "string", effect: x, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: x, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: x, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, g = Q(u);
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
  function h(v) {
    const A = Mt(v, "search");
    if (A) return A;
    if (v.id) {
      const E = document.querySelector("[" + n + '="' + v.id + '"]');
      if (E) {
        const w = Mt(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function p(v) {
    return v.matches("input, textarea") ? v : v.querySelector("input, textarea");
  }
  function _(v, A) {
    const E = v.childNodes;
    for (let w = 0; w < E.length; w++) {
      const y = E[w];
      if (y.nodeType === 3) {
        A.push(y.nodeValue);
        continue;
      }
      y.nodeType === 1 && (y.hasAttribute(i) || _(y, A));
    }
  }
  function f(v) {
    if (v._ashlarSearchText !== void 0) return v._ashlarSearchText;
    const A = [];
    _(v, A);
    const E = Ha(A);
    return v._ashlarSearchText = E, E;
  }
  function d(v, A) {
    if (!v.id) return;
    const E = document.querySelectorAll("[" + n + '="' + v.id + '"]');
    for (const w of E) {
      const y = p(w);
      y && y.value !== A && (y.value = A);
    }
  }
  function b(v) {
    this.dom = v, this.term = v.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const A = this;
    return this.nsKey = m(v), this.hashEnabled = !!this.nsKey, this.queryParam = h(v), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Pt(function() {
      !A._destroyed && !A._delegated && A._applyDomFilter();
    }), this._onHashChange = function() {
      if (A._destroyed || !A.hashEnabled) return;
      const E = dt(A.nsKey), w = A.dom.getAttribute(t) || "";
      E !== null && E !== w ? A.dom.setAttribute(t, E) : E === null && w !== "" && A.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (A._destroyed || !A.queryEnabled) return;
      const E = Bt(A.queryParam) || "", w = A.dom.getAttribute(t) || "";
      E !== w && A.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), pt(function() {
      if (!A._destroyed) {
        if (A.hashEnabled) {
          const E = dt(A.nsKey);
          if (E !== null && E !== A.term) {
            A.term = E, A.dom.setAttribute(t, E), d(A.dom, E), A._apply();
            return;
          }
        } else if (A.queryEnabled) {
          const E = Bt(A.queryParam);
          if (E !== null && E !== A.term) {
            A.term = E, A.dom.setAttribute(t, E), d(A.dom, E), A._apply();
            return;
          }
        }
        ee(A.term) && (d(A.dom, A.term), A._apply());
      }
    }), this;
  }
  b.prototype._apply = function() {
    const v = this.dom, A = ee(this.term), E = en(A);
    this.hashEnabled ? bt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && Ie(this.queryParam, this.term ? this.term : null);
    const w = Ua(v.getAttribute(l)), y = V(v, "ashlar-search:change", {
      term: A,
      tokens: E,
      targetId: v.id,
      fields: w
    });
    this._delegated = y.defaultPrevented, !y.defaultPrevented && this._applyDomFilter(E);
  }, b.prototype._applyDomFilter = function(v) {
    const A = this.dom, E = v !== void 0 ? v : en(ee(this.term)), w = A.getAttribute(o), y = w ? A.querySelectorAll(w) : A.children;
    for (let T = 0; T < y.length; T++) {
      const L = y[T];
      if (L.hasAttribute(i)) {
        L.hasAttribute(c) && L.removeAttribute(c);
        continue;
      }
      const C = E.length > 0 && !Br(f(L), E), q = L.hasAttribute(c);
      C && !q ? L.setAttribute(c, "true") : !C && q && L.removeAttribute(c);
    }
  }, b.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(v) {
    if (this.dom = v, $(this, v, g), this.input = p(v), this._attachHandler(), this.input && this.input.value.trim()) {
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
    this.dom[a] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[a]);
  };
  function k(v) {
    const A = v.getAttribute("data-ashlar-search-clear-for");
    if (A) {
      const L = document.getElementById(A), C = document.querySelector("[" + n + '="' + A + '"]'), q = C ? p(C) : null;
      return { target: L, input: q };
    }
    const E = v.closest("[" + t + "]");
    if (E) {
      const L = E.id ? document.querySelector("[" + n + '="' + E.id + '"]') : null, C = L ? p(L) : null;
      return { target: E, input: C };
    }
    const w = v.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (w) {
      const L = w.getAttribute("data-ashlar-table-source") || w.getAttribute("data-ashlar-list-source"), C = L ? document.getElementById(L) : null;
      if (C && C.hasAttribute(t)) {
        const q = document.querySelector("[" + n + '="' + L + '"]'), D = q ? p(q) : null;
        return { target: C, input: D };
      }
    }
    const y = v.closest("[" + n + "]");
    if (y) {
      const L = y.getAttribute(n), C = L ? document.getElementById(L) : null, q = p(y);
      return { target: C, input: q };
    }
    const T = v.parentElement;
    if (T) {
      const L = T.querySelector("[" + n + "]");
      if (L) {
        const C = L.getAttribute(n), q = C ? document.getElementById(C) : null, D = p(L);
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
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = h(v), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const w = v.getAttribute(t) || "";
    w !== E.term && (E.term = w, d(v, w), E._apply());
  }
  K(t, e, b, "ashlar-search", {
    attributes: u,
    onSubtreeChange: function(v, A) {
      const E = A.target;
      E && E._ashlarSearchText !== void 0 && delete E._ashlarSearchText, E && E.parentElement && E.parentElement._ashlarSearchText !== void 0 && delete E.parentElement._ashlarSearchText;
      const w = v[e];
      if (w && !w._destroyed && !w._delegated && ee(w.term) && (A.addedNodes.length > 0 || A.removedNodes.length > 0)) {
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
        return !!m(v) || !!h(v);
      }
    }
  }), K(n, a, S, "ashlar-search-control");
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
function qi(t, e, n, a) {
  const o = Lt(t);
  if (o === "none") return () => 0;
  const l = o === "desc" ? -1 : 1, i = typeof a == "function" ? a : (c) => c;
  return function(c, s) {
    const r = i(c), u = i(s);
    return qe(r, u, e, n) * l;
  };
}
function He(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Ii(t, e) {
  if (!t || typeof t != "object" || t.nodeType !== 1) return [];
  const n = e || (typeof t.getAttribute == "function" ? t.getAttribute("data-ashlar-sort-items") : null) || null;
  if (n && typeof t.querySelectorAll == "function")
    return Array.from(t.querySelectorAll(n));
  if (t.tagName === "TABLE") {
    const a = t.tBodies && t.tBodies.length ? t.tBodies[0] : typeof t.querySelector == "function" ? t.querySelector("tbody") : null;
    if (a)
      return Array.from(a.children || []);
    if (typeof t.querySelectorAll == "function")
      return Array.from(t.querySelectorAll("tbody tr, tr"));
  }
  return Array.from(t.children || []);
}
(function() {
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", o = "data-ashlar-sort-dir", l = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function c(p, _) {
    return p.getAttribute(_) || null;
  }
  const s = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: c, effect: h, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: c, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: h, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: h, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: h, description: "URL query parameter name for sort state persistence" }
  }, r = Q(s), u = /* @__PURE__ */ new WeakMap();
  function g(p, _, f) {
    if (_) {
      const d = p.querySelector('[data-ashlar-field="' + _ + '"]');
      return d ? St(d) : "";
    }
    return f != null && p.cells && p.cells[f] ? St(p.cells[f]) : St(p);
  }
  function m(p) {
    this.dom = p, $(this, p, r);
    const _ = p.closest("th");
    this.column = !this.field && _ ? _.cellIndex : null, this._state = Lt(p.getAttribute(a)), p.hasAttribute(a) || p.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = Tt(p, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = Mt(p, "sort"), this.queryEnabled = !!this.queryParam;
    const f = this;
    this._onClick = function(b) {
      const S = b.target.closest("[" + o + "]");
      if (!S) return;
      const k = Lt(S.getAttribute(o));
      f._apply(k);
    }, p.addEventListener("click", this._onClick), this._onSortChange = function(b) {
      if (f._destroyed || !b.detail) return;
      const S = f._resolveTarget();
      if (!(S && (b.target === S || S.contains(b.target)) || b.detail.targetId && b.detail.targetId === f.targetId)) return;
      if (xi(
        { field: f.field, column: f.column },
        { field: b.detail.field, column: b.detail.column }
      )) {
        const v = Lt(b.detail.direction);
        v && p.getAttribute(a) !== v && (f._state = v, p.setAttribute(a, v), f._updateAriaSort(v));
        return;
      }
      p.getAttribute(a) !== "none" && (f._state = "none", p.setAttribute(a, "none"), f._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (f._destroyed || !f.hashEnabled) return;
      const b = dt(f.nsKey), S = Qe(b);
      if (S)
        f.field !== null && S.fieldOrColumn === f.field || f.column !== null && String(f.column) === S.fieldOrColumn ? f._state !== S.direction && f._apply(S.direction, !0) : f._state !== "none" && (f._state = "none", p.setAttribute(a, "none"), f._updateAriaSort("none"));
      else if (f._state !== "none") {
        f._state = "none", p.setAttribute(a, "none"), f._updateAriaSort("none");
        const k = f._resolveTarget();
        k && (V(k, "ashlar-sort:change", {
          field: f.field,
          column: f.column,
          direction: "none",
          targetId: f.targetId
        }).defaultPrevented || f._defaultSort(k, "none"));
      }
    }, this._onPopState = function() {
      if (f._destroyed || !f.queryEnabled) return;
      const b = Bt(f.queryParam), S = Je(), k = Ye(b, S);
      if (k)
        f.field !== null && k.fieldOrColumn === f.field || f.column !== null && String(f.column) === k.fieldOrColumn ? f._state !== k.direction && f._apply(k.direction, !0) : f._state !== "none" && (f._state = "none", p.setAttribute(a, "none"), f._updateAriaSort("none"));
      else if (f._state !== "none") {
        f._state = "none", p.setAttribute(a, "none"), f._updateAriaSort("none");
        const x = f._resolveTarget();
        x && (V(x, "ashlar-sort:change", {
          field: f.field,
          column: f.column,
          direction: "none",
          targetId: f.targetId
        }).defaultPrevented || f._defaultSort(x, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let d = !1;
    if (this.hashEnabled) {
      const b = dt(this.nsKey), S = Qe(b);
      S && ((f.field !== null && S.fieldOrColumn === f.field || f.column !== null && String(f.column) === S.fieldOrColumn) && pt(function() {
        f._destroyed || f._apply(S.direction, !0);
      }), d = !0);
    } else if (this.queryEnabled) {
      const b = Bt(this.queryParam), S = Je(), k = Ye(b, S);
      k && ((f.field !== null && k.fieldOrColumn === f.field || f.column !== null && String(f.column) === k.fieldOrColumn) && pt(function() {
        f._destroyed || f._apply(k.direction, !0);
      }), d = !0);
    }
    if (!d) {
      const b = Lt(p.getAttribute(a));
      b && b !== "none" && pt(function() {
        f._destroyed || f._apply(b, !0);
      });
    }
    return this;
  }
  m.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, m.prototype._updateAriaSort = function(p) {
    const _ = this.dom.closest("th");
    _ && _.setAttribute("aria-sort", Li(p));
  }, m.prototype._apply = function(p, _) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const k = this.dom.closest("th");
      k && k.cellIndex !== void 0 && (this.column = k.cellIndex);
    }
    const f = Lt(p);
    this._state = f, this.dom.getAttribute(a) !== f && this.dom.setAttribute(a, f), this._updateAriaSort(f);
    const d = this._resolveTarget();
    if (!d) return;
    const b = {
      field: this.field,
      column: this.column,
      direction: f,
      targetId: this.targetId
    };
    if (!_) {
      if (this.hashEnabled) {
        const k = Dr(this.field !== null ? this.field : this.column, f);
        bt(this.nsKey, k);
      } else if (this.queryEnabled) {
        const k = Mr(this.field !== null ? this.field : this.column, f);
        Ie(this.queryParam, k);
      }
    }
    V(d, "ashlar-sort:change", b).defaultPrevented || this._defaultSort(d, f);
  }, m.prototype._defaultSort = function(p, _) {
    const f = Ii(p, this.itemsSelector);
    if (!f.length) return;
    const d = f[0].parentNode, b = f.filter(function(k) {
      return !He(k);
    });
    if (!b.length) return;
    u.has(p) || u.set(p, b.slice());
    let S;
    if (_ === "none") {
      const k = u.get(p) || b;
      u.delete(p), S = k.filter(function(x) {
        return x.parentNode === d && !He(x);
      });
    } else {
      const k = this.field, x = this.column, v = b.map(function(y) {
        return { el: y, val: g(y, k, x) };
      }), A = xe(v.map(function(y) {
        return y.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base", numeric: !0 }) : null, w = qi(_, A, E, function(y) {
        return y.val;
      });
      v.sort(w), S = v.map(function(y) {
        return y.el;
      });
    }
    Cr(function() {
      const k = document.createDocumentFragment();
      let x = 0;
      for (let v = 0; v < f.length; v++) {
        const A = f[v];
        He(A) ? k.appendChild(A) : x < S.length && k.appendChild(S[x++]);
      }
      d.appendChild(k);
    });
  }, m.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function h(p, _) {
    const f = p[e];
    if (!(!f || f._destroyed))
      if (_ === n) {
        const d = p.closest("th");
        f.column = !f.field && d ? d.cellIndex : null;
      } else if (_ === a) {
        const d = Lt(p.getAttribute(a));
        d !== f._state && f._apply(d);
      } else _ === l ? (f.hashEnabled && f._onHashChange && window.removeEventListener("hashchange", f._onHashChange), f.nsKey = Tt(p, "sort"), f.hashEnabled = !!f.nsKey, f.hashEnabled && window.addEventListener("hashchange", f._onHashChange)) : _ === i && (f.queryEnabled && f._onPopState && window.removeEventListener("popstate", f._onPopState), f.queryParam = Mt(p, "sort"), f.queryEnabled = !!f.queryParam, f.queryEnabled && window.addEventListener("popstate", f._onPopState));
  }
  K(t, e, m, "ashlar-sort", {
    attributes: s,
    persist: {
      attr: a,
      hashActive: function(p) {
        return !!Tt(p, "sort") || !!Mt(p, "sort");
      }
    }
  });
})();
function Ri(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let o = 0;
  if (Array.isArray(t))
    for (let c = 0; c < t.length; c++)
      a.has(t[c]) && o++;
  else
    o = a.size;
  const l = n > 0 && o === n, i = o > 0 && o < n;
  return { totalCount: n, selectedCount: o, isAllSelected: l, isIndeterminate: i };
}
function Qn(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function Ke(t, e, n) {
  const a = new Set(t);
  if (!Array.isArray(e)) return a;
  if (n)
    for (let o = 0; o < e.length; o++)
      e[o] != null && a.add(e[o]);
  else
    for (let o = 0; o < e.length; o++)
      a.delete(e[o]);
  return a;
}
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(w) {
    var y;
    (y = w[e]) == null || y._syncSource();
  }
  function c(w) {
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
  function u(w) {
    const y = w[e];
    !y || !y._windowed || y._cache.configure({ threshold: y._windowThreshold });
  }
  function g(w) {
    const y = w[e];
    !y || !y._windowed || !(y._declaredTotal >= 0) || y._cache.setGrandTotal(y._declaredTotal);
  }
  const m = {
    "data-ashlar-table": { prop: "name", type: "string", read: G, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: G, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: qt, effect: c, description: "Enables row selection check controls" },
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
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: u, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Declared unfiltered grand total for a windowed table" }
  }, h = Q(m), p = /* @__PURE__ */ Object.create(null);
  function _(w) {
    if (typeof Intl > "u") return null;
    const y = X(w) || "";
    return p[y] ?? (p[y] = new Intl.Collator(y || void 0, { sensitivity: "base" }));
  }
  function f(w, y) {
    if (!w) return;
    if (y == null || isNaN(y)) {
      w.removeAttribute("data-ashlar-value"), "value" in w && w.tagName === "DATA" && (w.value = ""), w.ashlarNumber ? w.ashlarNumber.value = NaN : w.textContent = "";
      return;
    }
    const T = String(y);
    w.setAttribute("data-ashlar-value", T), "value" in w && w.tagName === "DATA" && (w.value = T), w.ashlarNumber ? w.ashlarNumber.value = y : w.textContent = T;
  }
  function d(w, y, T) {
    if (T === null) {
      if (!w.hasAttribute(y)) return;
      w.removeAttribute(y);
    } else {
      if (w.getAttribute(y) === T) return;
      w.setAttribute(y, T);
    }
    y === "value" && "value" in w && (w.value = T === null ? "" : T);
  }
  function b(w) {
    return w.id == null ? null : String(w.id);
  }
  function S(w) {
    const y = [];
    for (let T = w.firstElementChild; T; T = T.nextElementSibling)
      T._ashlarBindings && T._ashlarRecord && y.push(T);
    return y;
  }
  function k(w) {
    const y = Vt();
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      L.style.display !== "none" && y.add(b(L._ashlarRecord), L);
    }
    return y;
  }
  function x(w) {
    const y = Vt(), T = /* @__PURE__ */ new Map();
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
    this.dom = w, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, w, h), this.table = w.querySelector("table"), this.tbody = w.querySelector("[data-ashlar-table-body]") || w.querySelector("tbody"), this.thead = w.querySelector("thead");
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
      T._selectableActive && (T.selectedIds = Ke(T.selectedIds, Array.from(T.selectedIds), !1), T.selectedCount = 0, T._restoreSelection(), T._updateFooter(), I(w, "ashlar-table:select", { table: T.name, selectedIds: T.selectedIds, count: 0 }));
    }, w.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(w) {
    const y = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const C = L.detail || {};
      if (T.getAttribute("data-ashlar-table-source") !== y._boundSource || Wt(y, C)) return;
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
      if (T.getAttribute("data-ashlar-table-source") !== y._boundSource || Wt(y, L.detail)) return;
      const C = !!(L.detail && L.detail.loading);
      C && y._windowed && y._initialLoaded || (T.classList.toggle("ashlar-table--loading", C), T.setAttribute("aria-busy", C ? "true" : "false"), C && !y._initialLoaded && (y.isLoaded = !1, y._showLoadingState()), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !(C && y._initialLoaded)));
    }, T.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      y._windowed && y._cache.revalidate();
    }, T.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(L) {
      T.getAttribute("data-ashlar-table-source") !== y._boundSource || Wt(y, L.detail) || y._windowed && y._cache.release(L.detail && L.detail.offset);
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
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = _(this.dom), H = this._filteredData.map(function(W) {
        return W.values ? W.values[O] : void 0;
      }), U = xe(H);
      this._filteredData.sort(function(W, J) {
        const Y = W.values ? W.values[O] : void 0, ot = J.values ? J.values[O] : void 0;
        return qe(Y, ot, U, P) * F;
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
      je(T.tokens, y);
      for (let C = 0; C < T.cellAttrs.length; C++) {
        const q = T.cellAttrs[C], D = y[q.field], O = D == null ? q.base : String(D);
        O !== q.last && (q.last = O, d(q.el, q.attr, O));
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
    if (d(w, "data-ashlar-table-row-id", L), this._selectable) {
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
      const J = b(w[y + W]);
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
    const q = $e(L, T.height, C, y), D = q.start, O = q.end;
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
    if (w._ashlarRecord = y, y.id != null && d(w, "data-ashlar-table-row-id", String(y.id)), this._selectable) {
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
        const H = b(P);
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
    }, this._renderBatch = Pt(this._onCacheChange);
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
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && jt(this._authoredVisibility, this._selectAllCheckbox);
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
    const T = this._scroll.metrics(), L = $e(T.offset, T.height, this._rowHeight, y);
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
      w.selectedIds = Ke(w.selectedIds, L, y), w.selectedCount = w.selectedIds.size, I(w.dom, "ashlar-table:select-all", {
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
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), jt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = Ke(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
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
    if (this._totalSpan && f(this._totalSpan, w), this._filteredSpan && f(this._filteredSpan, T ? y : null), this._filteredWrap && ct(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      f(this._selectedSpan, L > 0 ? L : null), this._selectedWrap && ct(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const w = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), w && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const y of Array.from(this._authoredVisibility.keys())) jt(this._authoredVisibility, y);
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
    const h = m.tagName === "INPUT" || m.tagName === "TEXTAREA" ? m : m.querySelector('input[type="search"], input[type="text"], input');
    h && (g.preventDefault(), h.focus());
  });
  function a(g) {
    return !(g.hasAttribute("data-ashlar-search-hide") || g.hasAttribute("data-ashlar-filter-hide") || g.hidden || g.classList && g.classList.contains("hidden") || g.style && g.style.display === "none");
  }
  function o(g) {
    if (g._emptyEl) return g._emptyEl;
    const m = g.dom.querySelector("template[data-ashlar-table-empty]");
    if (!m) return null;
    const h = m.content.firstElementChild;
    if (!h) return null;
    const p = document.importNode(h, !0);
    p.setAttribute("data-ashlar-table-empty", ""), p.classList.add("hidden"), p.hidden = !0;
    const _ = g.dom.querySelector("table");
    return _ ? ((_.closest(".table-container") || _).insertAdjacentElement("afterend", p), g._emptyEl = p, p) : null;
  }
  function l(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const p = o(g);
    if (!p) return;
    const _ = m.querySelectorAll("tbody tr");
    let f = !1;
    for (let b = 0; b < _.length; b++) {
      const S = _[b];
      if (!S.hasAttribute("data-ashlar-table-empty") && a(S)) {
        f = !0;
        break;
      }
    }
    _.length > 0 && !f ? (p.classList.remove("hidden"), p.hidden = !1) : (p.classList.add("hidden"), p.hidden = !0);
  }
  function i(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const p = m.querySelector("tbody") || m, _ = new MutationObserver(function() {
      l(g);
    });
    _.observe(p, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), g._emptyObserver = _, l(g);
  }
  function c(g) {
    return this.dom = g, this._emptyEl = null, this._emptyObserver = null, u(this), i(this), this;
  }
  function s(g, m) {
    const h = m ? '[data-ashlar-search-for="' + m + '"]' : "[data-ashlar-search-for]", p = g.querySelector(h) || document.querySelector(h);
    return p ? p.tagName === "INPUT" || p.tagName === "TEXTAREA" ? p : p.querySelector("input, textarea") : null;
  }
  function r(g, m) {
    if (m) {
      const p = g.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (p.length > 0) return p;
      const _ = document.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (_.length > 0) return _;
    }
    const h = g.querySelectorAll("[data-ashlar-filter]");
    return h.length > 0 ? h : document.querySelectorAll("[data-ashlar-filter]");
  }
  function u(g) {
    const m = g.dom;
    function h(p) {
      const _ = p.target;
      if (_ && _.hasAttribute && (_.hasAttribute("data-ashlar-table") || _.tagName === "TABLE")) return _;
      const f = p.detail && p.detail.targetId || _ && _.id;
      if (!f) return null;
      const d = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(f) : f.replace(/(["\\])/g, "\\$1");
      return m.querySelector('[data-ashlar-table-source="' + d + '"]') || m.querySelector('[data-ashlar-table="' + d + '"]') || (m.id === f ? m : null) || document.getElementById(f);
    }
    g._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ashlar-table never sets this class itself.
      filter: function(p) {
        if (!p.detail) return;
        const _ = h(p);
        if (!_) return;
        const f = p.detail.key, d = p.detail.values || [], b = _.querySelectorAll("th");
        for (let S = 0; S < b.length; S++)
          if ((b[S].getAttribute("data-ashlar-table-filter-col") || b[S].getAttribute("data-ashlar-filter-col") || b[S].getAttribute("data-ashlar-filter-key") || b[S].getAttribute("data-ashlar-field")) === f) {
            const x = b[S].querySelector("[data-ashlar-table-col-filter]");
            x && x.classList.toggle("ashlar-filter-active", d.length > 0);
            break;
          }
        l(g);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(p) {
        const _ = p.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!_) return;
        const f = _.closest("[data-ashlar-table], table") || m.querySelector("[data-ashlar-table], table");
        if (!f) return;
        const d = f.ashlarTable && f.ashlarTable.name || f.id, b = f.querySelectorAll("th");
        for (let A = 0; A < b.length; A++) {
          const E = b[A].querySelector("[data-ashlar-table-col-filter]");
          E && E.classList.remove("ashlar-filter-active");
        }
        const S = f.getAttribute("data-ashlar-table-source") || f.id, k = S ? document.getElementById(S) || m.querySelector('[data-ashlar-data-coordinator="' + S + '"]') : null;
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
        f.ashlarTable && !f.hasAttribute("data-ashlar-table-source") && I(f, "ashlar-table:request-clear-filters", { table: d }), l(g);
      }
    }, m.addEventListener("ashlar-filter:change", g._handlers.filter), m.addEventListener("click", g._handlers.clear);
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, K(t, e, c, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(v) {
    var A;
    (A = v[e]) == null || A._syncSource();
  }
  function c(v) {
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
  function u(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ threshold: A._windowThreshold });
  }
  function g(v) {
    const A = v[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || !(A._declaredTotal >= 0) || A._cache.setGrandTotal(A._declaredTotal);
  }
  const m = {
    "data-ashlar-list": { prop: "name", type: "string", read: G, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: G, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: qt, effect: c, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: u, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, h = Q(m);
  function p(v, A) {
    if (v == null || isNaN(v)) return "";
    try {
      return new Intl.NumberFormat(X(A)).format(v);
    } catch {
      return String(v);
    }
  }
  function _(v) {
    if (!v) return 0;
    const A = getComputedStyle(v), E = parseFloat(A.marginTop) || 0, w = parseFloat(A.marginBottom) || 0;
    return v.offsetHeight + E + w;
  }
  function f(v) {
    return Array.from(v.children).filter((A) => A.tagName === "TEMPLATE");
  }
  function d(v) {
    return Array.from(v.children).filter((A) => A.tagName !== "TEMPLATE" && !A.classList.contains("ashlar-list__spacer"));
  }
  function b(v) {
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
    this.dom = v, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, v, h), this.tbody = v.querySelector("[data-ashlar-list-body]") || v, this._boundSource = v.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = v.querySelector("[data-ashlar-list-total]"), this._filteredSpan = v.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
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
    }, v.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = d(this.tbody)), this._bindSourceMode(!0), this;
  }
  x.prototype._bindSourceMode = function(v) {
    const A = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(w) {
      const y = w.detail || {};
      if (E.getAttribute("data-ashlar-list-source") !== A._boundSource || Wt(A, y)) return;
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
      if (E.getAttribute("data-ashlar-list-source") !== A._boundSource || Wt(A, w.detail)) return;
      const y = !!(w.detail && w.detail.loading);
      y && A._windowed && A._initialLoaded || (E.classList.toggle("ashlar-list--loading", y), E.setAttribute("aria-busy", y ? "true" : "false"), y && !A._initialLoaded && (A.isLoaded = !1));
    }, E.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(w) {
      E.getAttribute("data-ashlar-list-source") !== A._boundSource || Wt(A, w.detail) || !A._windowed || !A._cache || A._cache.release(w.detail && w.detail.offset);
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
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), v && d(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : I(E, "ashlar-list:request-data", {
      queryGen: A._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, d(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      d(A.tbody).length > 0 && (A._emptyObserver.disconnect(), A._emptyObserver = null, A._parseChildren());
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
    const v = d(this.tbody);
    this._data = [], v.length > 0 && (this._itemHeight = _(v[0]) || 50);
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
        }), q = xe(C);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y], P = O.fields && O.fields[y] !== void 0 ? O.fields[y] : O[y];
          return qe(F, P, q, L) * T;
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
    const w = f(this.tbody), y = this._spacer("_spacerTop", A), T = this._spacer("_spacerBottom", E);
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
        this._itemHeight = _(v) || 50;
        return;
      }
      const A = this._windowed ? this._cache.peek() : this._data[0];
      A ? v = this._buildItem(A) : this._windowed && (v = this._buildPlaceholderItem()), v && (this._mount([v], 0, 0), this._itemHeight = _(v) || 50, this._mount([], 0, 0));
    } else {
      const v = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      v && (this._itemHeight = _(v) || 50);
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
    const A = this._scroll.metrics(), E = this._readGridLayout(), w = $e(A.offset, A.height, this._itemHeight + E.rowGap, v, xr, E.columns);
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
    const A = this._hasRowTemplate(), E = Vt(), w = Vt(), y = /* @__PURE__ */ new Map(), T = Vt();
    for (let q = this.tbody.firstElementChild; q; q = q.nextElementSibling)
      q._ashlarTokens ? E.add(b(q._ashlarSeen), q) : q._ashlarHtml !== void 0 ? q._ashlarHtmlKey !== null ? w.add(q._ashlarHtmlKey, q) : q._ashlarRecord && y.set(q._ashlarRecord, q) : q._ashlarGenerated && T.add(b(q._ashlarSeen), q);
    const L = [], C = [];
    for (let q = 0; q < v.length; q++) {
      const D = v[q];
      if (D === null) {
        C.push(this._buildPlaceholderItem());
        continue;
      }
      if (A) {
        const O = b(D);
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
        const O = b(D);
        L.push(O);
        const F = T.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && C.push(P);
      }
    }
    return ve("ashlar-list", this.name, L, this.tbody), C;
  }, x.prototype._reuseItem = function(v, A) {
    const E = S(v._ashlarSeen, A);
    return E === !1 ? null : (E !== null && (je(v._ashlarTokens, A), st(v, E)), this._markItem(v, A), v);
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
    return E ? (E._ashlarTokens = pr(E), je(E._ashlarTokens, v), st(E, v), this._markItem(E, v), E) : null;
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
    const E = b(A);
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
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), jt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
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
    }, this._renderBatch = Pt(this._onCacheChange);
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
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && jt(this._authoredVisibility, this._selectAllCheckbox);
  }, x.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, x.prototype._updateFooter = function() {
    let v = 0, A = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, A = this.visibleCount) : (v = this._data.length, A = this._filteredData.length);
    const E = A < v;
    if (this._totalSpan && (this._totalSpan.textContent = p(v, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? p(A, this.dom) : ""), this._filteredWrap && ct(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const w = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = w > 0 ? p(w, this.dom) : "", this._selectedWrap && ct(this._authoredVisibility, this._selectedWrap, w === 0);
    }
  }, x.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, x.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const A of Array.from(this._authoredVisibility.keys())) jt(this._authoredVisibility, A);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, K(t, e, x, "ashlar-list", {
    attributes: m
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(m) {
    const h = m[e];
    h && g.call(h);
  }
  const a = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, o = "http://www.w3.org/2000/svg", l = 36, i = 16, c = 2 * Math.PI * i;
  function s(m) {
    return this.dom = m, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, u.call(this), g.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(m, h) {
    const p = document.createElementNS(o, m);
    for (const [_, f] of Object.entries(h))
      p.setAttribute(_, f);
    return p;
  }
  function u() {
    this.svg = r("svg", {
      viewBox: "0 0 " + l + " " + l,
      width: l,
      height: l
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: l / 2,
      cy: l / 2,
      r: i,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: l / 2,
      cy: l / 2,
      r: i,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": c,
      "stroke-dashoffset": c,
      transform: "rotate(-90 " + l / 2 + " " + l / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function g() {
    const m = this.dom.getAttribute("data-ashlar-circular-progress"), h = this.dom.getAttribute("data-ashlar-circular-progress-max"), p = Pr(m, h || 100), _ = c - p.percentage / 100 * c;
    this.progressCircle.setAttribute("stroke-dashoffset", _);
    const f = this.dom.getAttribute("data-ashlar-circular-progress-label"), d = f !== null ? f : Math.round(p.percentage) + "%";
    this.labelEl.textContent = d, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(p.min)), this.dom.setAttribute("aria-valuemax", String(p.max)), this.dom.setAttribute("aria-valuenow", String(p.clampedValue)), this.dom.setAttribute("aria-valuetext", d), I(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: p.value,
      max: p.max,
      percentage: p.percentage
    });
  }
  K(t, e, s, "ashlar-circular-progress", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-sortable": { effect: l, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function o(i) {
    this.dom = i, this.isEnabled = i.getAttribute(t) !== "disabled", this._dragging = null, i.setAttribute("aria-roledescription", "sortable list");
    const c = this;
    return this._onPointerDown = function(s) {
      c.isEnabled && c._handlePointerDown(s);
    }, i.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(s) {
      const r = s.target.closest("[" + n + "]");
      !r || !i.contains(r) || (s.preventDefault(), s.stopPropagation());
    }, i.addEventListener("click", this._onHandleClick, !0), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, o.prototype._handlePointerDown = function(i) {
    let c = i.target.closest("[" + n + "]"), s;
    if (c) {
      for (s = c; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (s = i.target; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
      c = s;
    }
    const u = Array.from(this.dom.children).indexOf(s);
    if (V(this.dom, "ashlar-sortable:before-drag", {
      item: s,
      index: u
    }).defaultPrevented) return;
    i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation(), c.setPointerCapture(i.pointerId), this._dragging = s, s.classList.add("ashlar-sortable--dragging"), s.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), I(this.dom, "ashlar-sortable:drag-start", {
      item: s,
      index: u
    });
    const m = this;
    let h = null, p = null;
    const _ = function(d) {
      p = d, !h && (h = requestAnimationFrame(function() {
        h = null, p && m._handlePointerMove(p);
      }));
    }, f = function(d) {
      h && (cancelAnimationFrame(h), h = null), m._handlePointerEnd(d), c.removeEventListener("pointermove", _), c.removeEventListener("pointerup", f), c.removeEventListener("pointercancel", f);
    };
    c.addEventListener("pointermove", _), c.addEventListener("pointerup", f), c.addEventListener("pointercancel", f);
  }, o.prototype._handlePointerMove = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const c = Array.from(this.dom.children), s = this._dragging;
    let r = null, u = null;
    for (let g = 0; g < c.length; g++) {
      const m = c[g];
      if (m === s) continue;
      const h = m.getBoundingClientRect(), p = h.top + h.height / 2;
      if (i.clientY >= h.top && i.clientY < p) {
        r = m, u = "before";
        break;
      } else if (i.clientY >= p && i.clientY <= h.bottom) {
        r = m, u = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === u)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = u;
      for (let g = 0; g < c.length; g++) {
        const m = c[g];
        m !== r && (m.classList.contains("ashlar-sortable--drop-before") && m.classList.remove("ashlar-sortable--drop-before"), m.classList.contains("ashlar-sortable--drop-after") && m.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const g = u === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", m = u === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(m) && r.classList.remove(m), r.classList.contains(g) || r.classList.add(g);
      }
    }
  }, o.prototype._handlePointerEnd = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const c = this._dragging, s = Array.from(this.dom.children), r = s.indexOf(c);
    let u = null, g = null;
    for (const m of s) {
      if (m.classList.contains("ashlar-sortable--drop-before")) {
        u = m, g = "before";
        break;
      }
      if (m.classList.contains("ashlar-sortable--drop-after")) {
        u = m, g = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const m of s)
      m.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (c.classList.remove("ashlar-sortable--dragging"), c.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), u && u !== c) {
      g === "before" ? this.dom.insertBefore(c, u) : this.dom.insertBefore(c, u.nextElementSibling);
      const h = Array.from(this.dom.children).indexOf(c);
      I(this.dom, "ashlar-sortable:reordered", {
        item: c,
        oldIndex: r,
        newIndex: h
      });
    }
    this._dragging = null;
  };
  function l(i) {
    const c = i[e];
    if (!c) return;
    const s = i.getAttribute(t) !== "disabled";
    s !== c.isEnabled && (c.isEnabled = s, I(i, s ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: i }));
  }
  K(t, e, o, "ashlar-sortable", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: c, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function l(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return console.warn("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const u of [this.available, this.selected])
      for (const g of u.children)
        this._initial.push(g);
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
    for (let g = 0; g < r.length; g++)
      this._initial.includes(r[g]) || this._initial.push(r[g]);
    let u = 0;
    for (let g = 0; g < this._initial.length; g++) {
      const m = this._initial[g];
      if (!m.isConnected) continue;
      const h = m.querySelector('input[type="checkbox"]');
      if (!h) continue;
      let p;
      h.checked ? this.max === null || u < this.max ? (p = this.selected, u++) : (h.checked = !1, p = this.available) : p = this.available, p.appendChild(m);
    }
  }, l.prototype._onFormReset = function(r) {
    const u = this;
    setTimeout(function() {
      u._destroyed || r.defaultPrevented || u.sync();
    }, 0);
  }, l.prototype._onChange = function(r) {
    const u = r.target.closest('input[type="checkbox"]');
    if (!u) return;
    const g = u.closest("li");
    if (!g) return;
    const m = g.parentElement;
    if (m !== this.available && m !== this.selected) return;
    if (!this.isEnabled) {
      u.checked = !u.checked;
      return;
    }
    const h = u.checked ? this.selected : this.available;
    if (m === h) return;
    if (h === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      u.checked = !u.checked, I(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: g,
        checkbox: u,
        count: this.selected.children.length
      });
      return;
    }
    const p = { item: g, from: m, to: h, checkbox: u };
    if (V(this.dom, "ashlar-picklist:before-move", p).defaultPrevented) {
      u.checked = !u.checked;
      return;
    }
    const _ = document.activeElement === u;
    h.appendChild(g), _ && u.focus(), I(this.dom, "ashlar-picklist:move", p);
  };
  function i(r) {
    const u = r.getAttribute(a);
    if (u === null || u === "") return null;
    const g = parseInt(u, 10);
    return isNaN(g) || g < 0 ? null : g;
  }
  function c(r) {
    const u = r[e];
    if (!u) return;
    const g = r.getAttribute(t) !== "disabled";
    g !== u.isEnabled && (u.isEnabled = g, I(r, g ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function s(r) {
    const u = r[e];
    u && (u.max = i(r));
  }
  K(t, e, l, "ashlar-picklist", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function l(g, m, h) {
    return g.getAttribute(m) || h;
  }
  function i(g, m, h) {
    const p = parseFloat(g.getAttribute(m));
    return isNaN(p) || p <= 0 ? h : p;
  }
  function c(g) {
    const m = document.createElement("span");
    return m.setAttribute(a, ""), m.setAttribute("role", "alert"), m.textContent = g, m;
  }
  const s = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: l, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (g, m) => g.getAttribute(m) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Q(s);
  function u(g) {
    this.dom = g, $(this, g, r), this.revertTimer = null, this._submitted = !1, this.idleEl = g.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = g.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : g.textContent.trim();
    const m = this;
    return this._onClick = function(h) {
      if (!Ft(h))
        if (!m.confirming)
          h.preventDefault(), h.stopImmediatePropagation(), m._enterConfirm();
        else {
          if (m._submitted) return;
          m._submitted = !0, m._reset();
        }
    }, g.addEventListener("click", this._onClick), this;
  }
  u.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const g = this.activeEl ? this.activeEl.textContent.trim() : "";
      g && (this.dom.setAttribute("aria-label", g), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const g = this.dom.querySelector("svg.ashlar-icon use");
      g && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = g.getAttribute("href"), g.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(c(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), I(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, u.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const g = this, m = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      g._reset();
    }, m);
  }, u.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const g = this.dom.querySelector("svg.ashlar-icon use");
      g && this.originalIconHref && g.setAttribute("href", this.originalIconHref);
      const m = this.dom.querySelector("[" + a + "]");
      m && m.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, K(t, e, u, "ashlar-confirm", {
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
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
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
    const o = /\[(\d+)\]/g;
    for (let l = 0; l < t.length; l++) {
      const i = t[l];
      if (typeof i != "string") continue;
      o.lastIndex = 0;
      let c;
      for (; (c = o.exec(i)) !== null; ) {
        const s = parseInt(c[1], 10);
        s > n && (n = s);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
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
  for (let a = e.length - 1; a >= 0; a--) {
    const o = e[a].slice(1, -1);
    if (o !== "" && !/^\d+$/.test(o))
      return o;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Fi(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", o = t.indexOf(a);
  return o === -1 ? t : t.slice(0, o) + "[" + n + "]" + t.slice(o + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", o = "data-ashlar-repeater-add", l = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: g, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: g, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, s = Q(c), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function u(m) {
    this.dom = m, $(this, m, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const h = this;
    return this._onClick = function(p) {
      if (Ft(p)) return;
      const _ = p.target.closest("[" + o + "]");
      if (_ && h._ownsElement(_)) {
        if (_.disabled) return;
        p.preventDefault(), h.add(null, { focus: !0 });
        return;
      }
      const f = p.target.closest("[" + i + "]");
      if (f && h._ownsElement(f)) {
        if (f.disabled) return;
        p.preventDefault();
        const d = h._resolveItemFromDescendant(f);
        d && h.remove(d, { focusNeighbor: !0 });
      }
    }, m.addEventListener("click", this._onClick), this._onRequestAdd = function(p) {
      if (p.target !== h.dom) return;
      const _ = p.detail || {};
      h.add(_.values !== void 0 ? _.values : null, {
        focus: !!_.focus
      });
    }, this._onRequestRemove = function(p) {
      if (p.target !== h.dom || !p.detail) return;
      const _ = p.detail.item !== void 0 ? p.detail.item : p.detail.index;
      _ != null && h.remove(_, { focusNeighbor: !!p.detail.focusNeighbor });
    }, m.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), m.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(p) {
      p.target === h.listEl && (h.reindex && h._reindexItems(), h._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(p) {
      if (p.target === h.dom) {
        h._handleFill(p.detail);
        return;
      }
      h._form && p.target === h._form && !h.dom.hasAttribute("data-ashlar-fillable") && h._handleFill(p.detail);
    }, m.addEventListener("ashlar-fill", this._onFill), this._form = m.closest("form"), this._form && this._form !== m && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(u.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(u.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), u.prototype._ownsElement = function(m) {
    return !!m && m.closest("[" + t + "]") === this.dom;
  }, u.prototype._getBounds = function() {
    return Di(this._minRaw, this._maxRaw);
  }, u.prototype._resolveList = function() {
    const m = this.dom.querySelectorAll("[" + n + "]");
    for (let h = 0; h < m.length; h++)
      if (this._ownsElement(m[h])) return m[h];
    return this.dom;
  }, u.prototype._getItems = function() {
    const m = this.listEl.children, h = [], p = this.listEl === this.dom;
    for (let _ = 0; _ < m.length; _++) {
      const f = m[_];
      f.tagName !== "TEMPLATE" && (p && !f.hasAttribute(a) || h.push(f));
    }
    return h;
  }, u.prototype._resolveItemFromDescendant = function(m) {
    let h = m;
    for (; h && h.parentElement !== this.listEl; )
      h = h.parentElement;
    return !h || h.parentElement !== this.listEl || h.tagName === "TEMPLATE" || this.listEl === this.dom && !h.hasAttribute(a) ? null : h;
  }, u.prototype._detectInitialNextIndex = function() {
    const m = this._getItems(), h = [];
    for (let p = 0; p < m.length; p++) {
      const _ = m[p];
      _.hasAttribute(a) || _.setAttribute(a, "");
      const f = _.querySelectorAll("[name]");
      for (let d = 0; d < f.length; d++) {
        const b = f[d].getAttribute("name");
        b && h.push(b);
      }
      this._itemIndices.set(_, p);
    }
    return Oi(h, m.length);
  }, u.prototype._cloneRow = function() {
    const m = this.templateName;
    if (m) {
      const p = this.dom.querySelectorAll('template[data-ashlar-template="' + m + '"]');
      for (let _ = 0; _ < p.length; _++)
        if (this._ownsElement(p[_]))
          return p[_].content.cloneNode(!0);
      return at(this.dom, m, "ashlar-repeater");
    }
    const h = this.dom.querySelectorAll("template");
    for (let p = 0; p < h.length; p++)
      if (this._ownsElement(h[p]))
        return h[p].content.cloneNode(!0);
    return cn() && console.warn("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, u.prototype._applyTokens = function(m, h) {
    const p = Array.from(m.querySelectorAll("*"));
    p.unshift(m);
    for (let _ = 0; _ < p.length; _++) {
      const f = p[_], d = f.attributes;
      let b = null;
      for (let S = 0; S < d.length; S++) {
        const k = d[S];
        Xn(k.value) && (b || (b = /* @__PURE__ */ new Map()), b.set(k.name, k.value), f.setAttribute(k.name, me(k.value, h)));
      }
      b && this._attrTemplates.set(f, b), f.id && (!b || !b.has("id")) && document.getElementById(f.id) && f.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const _ = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (; _.nextNode(); ) {
        const f = _.currentNode;
        Xn(f.textContent) && (this._textTemplates.set(f, f.textContent), f.textContent = me(f.textContent, h));
      }
    }
    this._itemIndices.set(m, h);
  }, u.prototype._populateRow = function(m, h) {
    if (h == null) return;
    const p = m.querySelectorAll("input, textarea, select");
    if (typeof h != "object") {
      for (let _ = 0; _ < p.length; _++) {
        const f = p[_];
        if (!(f.type === "hidden" || f.type === "button" || f.type === "submit" || f.type === "file")) {
          f.type === "checkbox" ? f.checked = ye(h) : f.value = String(h);
          break;
        }
      }
      return;
    }
    for (let _ = 0; _ < p.length; _++) {
      const f = p[_];
      if (f.type === "button" || f.type === "submit" || f.type === "file") continue;
      const d = f.getAttribute("data-ashlar-fill-as");
      let b = null;
      if (d && d in h)
        b = d;
      else if (f.name && f.name in h)
        b = f.name;
      else if (f.name) {
        const k = Ni(f.name);
        k && k in h && (b = k);
      }
      if (b === null) continue;
      const S = h[b];
      if (f.type === "checkbox")
        Array.isArray(S) ? f.checked = S.indexOf(f.value) !== -1 : f.checked = ye(S);
      else if (f.type === "radio")
        f.checked = f.value === String(S);
      else if (f.type === "select-multiple" && Array.isArray(S))
        for (let k = 0; k < f.options.length; k++)
          f.options[k].selected = S.indexOf(f.options[k].value) !== -1;
      else
        f.value = S == null ? "" : String(S), f.tagName === "SELECT" && S != null && f.setAttribute("data-ashlar-value", String(S));
    }
    st(m, h);
  }, u.prototype._reindexItems = function() {
    const m = this._getItems();
    for (let h = 0; h < m.length; h++) {
      const p = m[h], _ = this._itemIndices.has(p) ? this._itemIndices.get(p) : h, f = Array.from(p.querySelectorAll("*"));
      f.unshift(p);
      for (let d = 0; d < f.length; d++) {
        const b = f[d], S = this._attrTemplates.get(b);
        if (S)
          S.forEach(function(k, x) {
            b.setAttribute(x, me(k, h));
          });
        else if (_ !== h) {
          const k = b.getAttribute("name");
          k && k.indexOf("[" + _ + "]") !== -1 && b.setAttribute("name", Fi(k, _, h));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const d = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        for (; d.nextNode(); ) {
          const b = d.currentNode, S = this._textTemplates.get(b);
          S !== void 0 && (b.textContent = me(S, h));
        }
      }
      this._itemIndices.set(p, h);
    }
    this._nextIndex = m.length, I(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: m.length
    });
  }, u.prototype._getAddTriggers = function() {
    const m = [], h = this.dom.querySelectorAll("[" + o + "]");
    for (let p = 0; p < h.length; p++)
      this._ownsElement(h[p]) && m.push(h[p]);
    if (this.dom.id) {
      const p = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, _ = document.querySelectorAll("[" + l + '="' + p + '"]');
      for (let f = 0; f < _.length; f++)
        m.push(_[f]);
    }
    return m;
  }, u.prototype._snapshotTrigger = function(m) {
    this._triggerSnapshots.has(m) || this._triggerSnapshots.set(m, {
      disabled: m.disabled,
      ariaDisabled: m.getAttribute("aria-disabled")
    });
  }, u.prototype._restoreTrigger = function(m) {
    const h = this._triggerSnapshots.get(m);
    h && (m.disabled = h.disabled, h.ariaDisabled !== null ? m.setAttribute("aria-disabled", h.ariaDisabled) : m.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(m));
  }, u.prototype._syncControls = function() {
    const m = this._getBounds(), h = this._getItems(), p = h.length, _ = Jn(p, m.max), f = Yn(p, m.min), d = this._getAddTriggers();
    for (let b = 0; b < d.length; b++) {
      const S = d[b];
      this._snapshotTrigger(S), S.disabled = !_, _ ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let b = 0; b < h.length; b++) {
      const S = h[b].querySelectorAll("[" + i + "]");
      for (let k = 0; k < S.length; k++) {
        const x = S[k];
        this._ownsElement(x) && (this._snapshotTrigger(x), x.disabled = !f, f ? x.removeAttribute("aria-disabled") : x.setAttribute("aria-disabled", "true"));
      }
    }
  }, u.prototype._ensureMin = function() {
    const m = this._getBounds();
    let h = m.min;
    for (; this._getItems().length < m.min && h-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, u.prototype._handleFill = function(m) {
    if (m == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const h = this.templateName;
    if (!h || !(h in m)) return;
    const p = Mi(m[h]);
    if (p === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const _ = this._getBounds(), f = Math.min(p.length, _.max);
    for (let d = 0; d < f; d++)
      this.add(p[d], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, u.prototype._focusFirstControl = function(m) {
    if (!m) return;
    const h = m.querySelector(r);
    h && typeof h.focus == "function" && h.focus();
  }, u.prototype._focusAfterRemove = function(m) {
    const h = this._getItems();
    if (h.length > 0) {
      const _ = h[Math.min(m, h.length - 1)], f = _.querySelector(r) || _.querySelector("[" + i + "]:not(:disabled)");
      if (f && typeof f.focus == "function") {
        f.focus();
        return;
      }
    }
    const p = this._getAddTriggers();
    for (let _ = 0; _ < p.length; _++)
      if (!p[_].disabled && typeof p[_].focus == "function") {
        p[_].focus();
        return;
      }
  }, u.prototype.add = function(m, h) {
    if (this._destroyed) return null;
    const p = h || {}, _ = this._getBounds(), f = this._getItems().length;
    if (!Jn(f, _.max))
      return I(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: _.max,
        count: f
      }), null;
    const d = this.reindex ? f : this._nextIndex;
    if (!p._silent && V(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: d,
      count: f
    }).defaultPrevented)
      return null;
    const b = this._cloneRow();
    if (!b) return null;
    const S = b.firstElementChild;
    return S ? (S.hasAttribute(a) || S.setAttribute(a, ""), this._applyTokens(S, d), this._populateRow(S, m), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, d + 1), this._syncControls(), p.focus && this._focusFirstControl(S), p._silent || I(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: S,
      index: d,
      count: this._getItems().length
    }), S) : null;
  }, u.prototype.remove = function(m, h) {
    if (this._destroyed) return !1;
    const p = h || {}, _ = this._getBounds(), f = this._getItems();
    let d = null, b = -1;
    if (typeof m == "number" ? (b = m, d = f[b] || null) : (d = m, b = f.indexOf(d)), !d || b === -1) return !1;
    if (!p.force && !Yn(f.length, _.min))
      return I(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: _.min,
        count: f.length
      }), !1;
    const S = this._itemIndices.has(d) ? this._itemIndices.get(d) : b;
    if (!p._silent && V(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: d,
      index: S,
      count: f.length
    }).defaultPrevented)
      return !1;
    const k = !!(document.activeElement && d.contains(document.activeElement));
    return d.parentNode && d.parentNode.removeChild(d), this.reindex && !p._skipReindex && this._reindexItems(), this._syncControls(), p.focusNeighbor && k && this._focusAfterRemove(b), p._silent || I(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: d,
      index: S,
      count: this._getItems().length
    }), !0;
  }, u.prototype.clear = function(m) {
    if (this._destroyed) return;
    const h = m || {}, p = this._getItems();
    for (let _ = p.length - 1; _ >= 0 && this.remove(p[_], {
      force: !!h.force,
      _silent: !!h._silent,
      _skipReindex: !0
    }); _--)
      ;
    this.reindex && !h._silent && this._reindexItems(), this._syncControls();
  }, u.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const m of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(m);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function g(m) {
    const h = m[e];
    h && (h._ensureMin(), h._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(m) {
    if (Ft(m)) return;
    const h = m.target.closest("[" + l + "]");
    if (!h || h.disabled) return;
    const p = h.getAttribute(l);
    if (!p) return;
    const _ = document.getElementById(p);
    _ && (m.preventDefault(), I(_, "ashlar-repeater:request-add", { focus: !0 }));
  }), K(t, e, u, "ashlar-repeater", {
    attributes: c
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
function ze(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const o = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (o) return o;
    } catch {
    }
  return t;
}
function Hi(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), o = (n || "").toLowerCase().trim(), l = [];
  for (const [i, c] of Object.entries(t)) {
    const s = i.toLowerCase().trim();
    !a.has(i) && !a.has(s) && (!o || s !== o) && l.push([i, c]);
  }
  return l;
}
function Ki(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let o = t;
    for (let c = 0; c < a.length; c++) {
      if (o == null || typeof o != "object") {
        o = void 0;
        break;
      }
      o = o[a[c]];
    }
    if (o && typeof o == "object" && o[e] !== void 0 && o[e] !== null)
      return String(o[e]);
    const l = `${n}[${e}]`;
    if (t[l] !== void 0 && t[l] !== null)
      return String(t[l]);
    const i = `${n}.${e}`;
    return t[i] !== void 0 && t[i] !== null ? String(t[i]) : "";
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
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: bn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = Q(n);
  function o(l) {
    this.dom = l, $(this, l, a), this.dict = gn(l, "data-ashlar-translations-dict"), this.locale = X(l), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = l.querySelector("[data-ashlar-translations-active]"), this.menuEl = l.querySelector("[data-ashlar-translations-menu]") || l.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = Zn(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(c) {
      if (Ft(c)) return;
      const s = c.target.closest("button[data-ashlar-translations-lang]");
      if (!s || !i.menuEl.contains(s)) return;
      c.preventDefault(), c.stopPropagation();
      const r = s.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(c) {
      if (Ft(c)) return;
      const s = c.target.closest("button");
      if (!s || !i.badgesEl.contains(s)) return;
      const r = s.closest("[data-ashlar-translations-lang]"), u = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      u && (c.preventDefault(), c.stopPropagation(), i.removeLanguage(u));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(c) {
      c.detail && c.detail.lang && i.addLanguage(c.detail.lang, c.detail.values);
    }, this._onRequestRemove = function(c) {
      c.detail && c.detail.lang && i.removeLanguage(c.detail.lang);
    }, l.addEventListener("ashlar-translations:request-add", this._onRequestAdd), l.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(c) {
      if (c.target !== i.dom || (i._clearLanguages(), !c.detail)) return;
      const s = Zn(c.detail.trans);
      for (const r of Object.keys(s))
        i.addLanguage(r, s[r]);
    }, l.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  o.prototype._applyDefaultLangToWrapper = function(l) {
    if (!this.defaultLang || !l) return;
    const i = l.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const c of i)
      c.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(c);
  }, o.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const l = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of l)
      this._applyDefaultLangToWrapper(i);
  }, o.prototype._cloneForWrapper = function(l, i, c) {
    if (!l || !i || l.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const s = l.getAttribute("data-ashlar-translatable"), r = l.getAttribute("data-ashlar-translations-prefix") || "", u = l.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || l.querySelector("input, textarea, select");
    if (!u) return;
    const g = ze(i, this.locales, this.locale), m = this.dict && this.dict.placeholder || this.placeholderLabel, h = Bi(m, g), p = u.cloneNode(u.tagName === "SELECT");
    p.name = Pi(s, i, r), p.value = c ? Ki(c, s, r) : "", p.removeAttribute("id"), "placeholder" in p && (p.placeholder = h), p.setAttribute("aria-label", h), p.setAttribute("data-ashlar-translatable-lang", i);
    const _ = l.querySelectorAll("[data-ashlar-translatable-lang]"), f = _.length > 0 ? _[_.length - 1] : u;
    f.parentNode.insertBefore(p, f.nextSibling), this._clonedFields.add(p);
  }, o.prototype._syncWrapper = function(l) {
    if (l) {
      this._applyDefaultLangToWrapper(l);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(l, i, null);
    }
  }, o.prototype._onSubtreeChange = function(l) {
    if (!(!l || !l.addedNodes || !l.addedNodes.length))
      for (let i = 0; i < l.addedNodes.length; i++) {
        const c = l.addedNodes[i];
        if (c.nodeType === 1 && (c.matches && c.matches("[data-ashlar-translatable]") && this._syncWrapper(c), c.querySelectorAll)) {
          const s = c.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < s.length; r++)
            this._syncWrapper(s[r]);
        }
      }
  }, o.prototype._detectExisting = function() {
    const l = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of l) {
      const c = i.getAttribute("data-ashlar-translatable-lang");
      c && c !== this.defaultLang && this.activeLanguages.add(c);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, o.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const l = Hi(this.locales, this.activeLanguages, this.defaultLang);
    for (let c = 0; c < l.length; c++) {
      const [s, r] = l[c], u = at(this.dom, "ashlar-translations-menu-item") || we("ashlar-translations-menu-item", "ashlar-translations");
      if (!u) return;
      const g = u.querySelector("[data-ashlar-translations-lang]");
      g && (g.setAttribute("data-ashlar-translations-lang", s), g.textContent = r, this.menuEl.appendChild(u));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = l.length === 0);
  }, o.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const l = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(c) {
      const s = at(l.dom, "ashlar-translations-badge") || we("ashlar-translations-badge", "ashlar-translations");
      if (!s) return;
      const r = s.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", c);
      const u = ze(c, l.locales, l.locale), g = r.querySelector("span");
      g && (g.textContent = u);
      const m = r.querySelector("button");
      m && m.setAttribute("aria-label", Ui(i, u)), l.badgesEl.appendChild(s);
    });
  }, o.prototype._removeLanguageFields = function(l) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + l + '"]');
    for (const c of i)
      this._clonedFields.delete(c), c.parentNode.removeChild(c);
    this.activeLanguages.delete(l);
  }, o.prototype._clearLanguages = function() {
    for (const l of Array.from(this.activeLanguages))
      this._removeLanguageFields(l);
    this._updateDropdown(), this._updateBadges();
  }, o.prototype.addLanguage = function(l, i) {
    if (!l || l === this.defaultLang || this.activeLanguages.has(l)) return;
    const c = ze(l, this.locales, this.locale);
    if (V(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: l,
      langName: c
    }).defaultPrevented) return;
    this.activeLanguages.add(l), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const u of r)
      this._cloneForWrapper(u, l, i);
    this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: l,
      langName: c
    });
  }, o.prototype.sync = function() {
    const l = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of l)
      this._syncWrapper(i);
  }, o.prototype.removeLanguage = function(l) {
    !l || l === this.defaultLang || !this.activeLanguages.has(l) || V(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: l
    }).defaultPrevented || (this._removeLanguageFields(l), this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: l
    }));
  }, o.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, o.prototype.hasLanguage = function(l) {
    return this.activeLanguages.has(l);
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const l = this.dom.querySelector("[data-ashlar-translations-add]");
    l && this._triggerHiddenSnapshots.has(l) && (l.hidden = this._triggerHiddenSnapshots.get(l), this._triggerHiddenSnapshots.delete(l)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, K(t, e, o, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(l, i) {
      l[e] && l[e]._onSubtreeChange(i);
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
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", o = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function i(s) {
    const r = s.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function c(s) {
    const u = s.getAttribute(t) || s.id, g = ji(window.location.pathname, u);
    if (!g) {
      console.warn("ashlar-autosave: form needs an id or data-ashlar-autosave value", s);
      return;
    }
    this.dom = s, this.key = g;
    let m = null;
    function h() {
      const d = un(s, { exclude: o });
      try {
        localStorage.setItem(g, JSON.stringify(d));
      } catch {
        return;
      }
      I(s, "ashlar-autosave:saved", { target: s, data: d });
    }
    function p() {
      let d;
      try {
        d = localStorage.getItem(g);
      } catch {
        return;
      }
      if (!d) return;
      let b;
      try {
        b = JSON.parse(d);
      } catch {
        return;
      }
      if (V(s, "ashlar-autosave:before-restore", { target: s, data: b }).defaultPrevented) return;
      const k = hn(s, b);
      for (let x = 0; x < k.length; x++)
        k[x].dispatchEvent(new Event("input", { bubbles: !0 })), k[x].dispatchEvent(new Event("change", { bubbles: !0 }));
      I(s, "ashlar-autosave:restored", { target: s, data: b });
    }
    function _() {
      try {
        localStorage.removeItem(g);
      } catch {
        return;
      }
      I(s, "ashlar-autosave:cleared", { target: s });
    }
    this._onFocusout = function(d) {
      const b = d.target;
      i(b) && b.name && !b.matches(o) && h();
    }, this._onChange = function(d) {
      const b = d.target;
      i(b) && b.name && !b.matches(o) && h();
    }, this._onSubmit = function() {
      _();
    }, this._onReset = function() {
      _();
    }, this._onClearClick = function(d) {
      d.target.closest("[" + n + "]") && _();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const f = Vi(s.getAttribute(a));
    return f > 0 && (this._onInput = function(d) {
      const b = d.target;
      !i(b) || !b.name || b.matches(o) || (m !== null && clearTimeout(m), m = setTimeout(h, f));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return m;
    }, p(), this;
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
  }, K(t, e, c, "ashlar-autosave", {
    attributes: l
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
  }, a = {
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
  }, o = {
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
  }, i = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let c = 0;
  function s(d) {
    return !!(o[d] || l[d] || i[d] || d === "link");
  }
  function r(d) {
    this.dom = d;
    const b = this;
    if (this._textarea = d.querySelector("textarea"), !this._textarea)
      return console.warn("[ashlar-editor] No <textarea> found inside", d), this;
    const S = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), S && this._surface.setAttribute("data-ashlar-placeholder", S);
    const k = this._textarea.id;
    if (k) {
      const E = d.querySelector('label[for="' + k + '"]');
      E && (E.id || (E.id = k + "-label"), this._surface.setAttribute("aria-labelledby", E.id));
    }
    this._surface.id = k ? k + "-surface" : "ashlar-editor-surface-" + ++c;
    const x = this._textarea.value.trim();
    x && (this._surface.innerHTML = x);
    const v = d.querySelector('[role="toolbar"]');
    if (v && v.nextSibling ? d.insertBefore(this._surface, v.nextSibling) : d.appendChild(this._surface), v) {
      v.setAttribute("aria-controls", this._surface.id);
      const E = v.querySelectorAll("[data-ashlar-editor-action]");
      for (let w = 0; w < E.length; w++) {
        const y = E[w].getAttribute("data-ashlar-editor-action");
        s(y) && E[w].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      b._syncToTextarea(), I(b.dom, "ashlar-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      });
    }, this._onMousedownToolbar = function(E) {
      E.target.closest("[data-ashlar-editor-action]") && E.preventDefault();
    }, this._onClickToolbar = function(E) {
      const w = E.target.closest("[data-ashlar-editor-action]");
      if (!w) return;
      const y = w.getAttribute("data-ashlar-editor-action");
      b._execAction(y);
    }, this._onPaste = function(E) {
      m(b, E);
    }, this._onKeydown = function(E) {
      _(b, E);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      b._rafSelection || (b._rafSelection = requestAnimationFrame(function() {
        b._rafSelection = null, document.contains(b._surface) && b._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      b._listeningSelection || (b._listeningSelection = !0, document.addEventListener("selectionchange", b._onSelectionChange));
    }, this._detachSelection = function() {
      b._listeningSelection && (b._listeningSelection = !1, document.removeEventListener("selectionchange", b._onSelectionChange)), b._rafSelection && (cancelAnimationFrame(b._rafSelection), b._rafSelection = null);
    }, this._onFocus = function() {
      b._attachSelection(), b._updateActiveStates(), I(b.dom, "ashlar-editor:focus", { target: b.dom });
    }, this._onBlur = function() {
      b._detachSelection(), b._syncToTextarea(), I(b.dom, "ashlar-editor:blur", { target: b.dom });
    }, this._onTextareaInput = function() {
      b._surface.innerHTML !== b._textarea.value && (b._surface.innerHTML = b._textarea.value, I(b.dom, "ashlar-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      }));
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), v && (v.addEventListener("mousedown", this._onMousedownToolbar), v.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(E) {
      const w = E.detail && E.detail.html;
      w !== void 0 && (b._surface.innerHTML = w, b._syncToTextarea(), I(b.dom, "ashlar-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      }));
    }, d.addEventListener("ashlar-editor:set-content", this._onSetContent);
    const A = this._textarea.form;
    return A && (this._onFormReset = function() {
      setTimeout(function() {
        b._surface.innerHTML = b._textarea.value, I(d, "ashlar-editor:changed", {
          html: b._textarea.value,
          target: d
        });
      }, 0);
    }, A.addEventListener("reset", this._onFormReset)), this;
  }
  r.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, r.prototype._execAction = function(d) {
    if (!(!d || V(this.dom, "ashlar-editor:before-change", {
      action: d,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), o[d])
        document.execCommand(o[d], !1, null);
      else if (l[d]) {
        const S = l[d], k = u(this._surface);
        k && k.toLowerCase() === S ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + S + ">");
      } else i[d] ? document.execCommand(i[d], !1, null) : d === "link" ? f(this) : d === "unlink" ? document.execCommand("unlink", !1, null) : d === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, r.prototype._updateActiveStates = function() {
    const d = this.dom.querySelector('[role="toolbar"]');
    if (!d) return;
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return;
    const S = b.anchorNode;
    if (!S || !this._surface.contains(S)) return;
    const k = d.querySelectorAll("[data-ashlar-editor-action]");
    for (let x = 0; x < k.length; x++) {
      const v = k[x], A = v.getAttribute("data-ashlar-editor-action");
      let E = !1;
      if (o[A])
        try {
          E = document.queryCommandState(o[A]);
        } catch {
        }
      else if (l[A]) {
        const w = u(this._surface);
        E = w && w.toLowerCase() === l[A];
      } else if (i[A])
        try {
          E = document.queryCommandState(i[A]);
        } catch {
        }
      else A === "link" && (E = !!g(b.anchorNode, "A", this._surface));
      if (s(A)) {
        const w = String(E);
        v.getAttribute("aria-pressed") !== w && v.setAttribute("aria-pressed", w);
      }
      E ? v.classList.contains("ashlar-editor-active") || v.classList.add("ashlar-editor-active") : v.classList.contains("ashlar-editor-active") && v.classList.remove("ashlar-editor-active");
    }
  }, r.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, r.prototype.setHTML = function(d) {
    this._surface && (this._surface.innerHTML = d, this._syncToTextarea(), I(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, r.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const d = this.dom.querySelector('[role="toolbar"]');
    d && (d.removeEventListener("mousedown", this._onMousedownToolbar), d.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent);
    const b = this._textarea ? this._textarea.form : null;
    if (b && this._onFormReset && b.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const S = this.dom.querySelector(".ashlar-editor__link-popover");
      S && S.remove();
    }
    delete this.dom[e];
  };
  function u(d) {
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return null;
    let S = b.anchorNode;
    if (!S) return null;
    for (; S && S !== d; ) {
      if (S.nodeType === 1) {
        const k = S.tagName;
        if (k === "H2" || k === "H3" || k === "H4" || k === "BLOCKQUOTE" || k === "PRE" || k === "P")
          return k;
      }
      S = S.parentNode;
    }
    return null;
  }
  function g(d, b, S) {
    for (; d && d !== S; ) {
      if (d.nodeType === 1 && d.tagName === b)
        return d;
      d = d.parentNode;
    }
    return null;
  }
  function m(d, b) {
    b.preventDefault();
    let S = "";
    if (b.clipboardData && (S = b.clipboardData.getData("text/html"), !S)) {
      const x = b.clipboardData.getData("text/plain");
      x && (S = x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>"), S = "<p>" + S + "</p>");
    }
    if (!S) return;
    const k = h(S);
    k && document.execCommand("insertHTML", !1, k);
  }
  function h(d) {
    const b = document.createElement("div");
    return b.innerHTML = d, p(b), b.innerHTML;
  }
  function p(d) {
    const b = Array.from(d.childNodes);
    for (let S = 0; S < b.length; S++) {
      const k = b[S];
      if (k.nodeType !== 3) {
        if (k.nodeType !== 1) {
          d.removeChild(k);
          continue;
        }
        if (a[k.tagName]) {
          const x = Array.from(k.attributes);
          for (let v = 0; v < x.length; v++) {
            const A = x[v].name;
            if (k.tagName === "A" && A === "href") {
              const E = k.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(E) || k.removeAttribute("href");
            } else
              k.removeAttribute(A);
          }
          k.tagName === "A" && k.setAttribute("rel", "noopener noreferrer"), p(k);
        } else {
          for (; k.firstChild; )
            d.insertBefore(k.firstChild, k);
          d.removeChild(k);
        }
      }
    }
  }
  function _(d, b) {
    if (!(b.ctrlKey || b.metaKey)) return;
    let S = null;
    switch (b.key.toLowerCase()) {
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
    S && (b.preventDefault(), d._execAction(S));
  }
  function f(d) {
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return;
    const S = g(b.anchorNode, "A", d._surface), k = b.getRangeAt(0).cloneRange();
    d._closeLinkPopover && d._closeLinkPopover();
    const x = at(d.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!x) return;
    const v = x.firstElementChild;
    if (!v) return;
    const A = v.querySelector('input[type="url"]'), E = v.querySelector('[data-ashlar-editor-action="confirm-link"]'), w = v.querySelector('[data-ashlar-editor-action="cancel-link"]');
    S && (A.value = S.getAttribute("href") || "");
    const y = d.dom.querySelector('[role="toolbar"]');
    y ? y.after(v) : d.dom.insertBefore(v, d._surface), A.focus();
    function T() {
      const F = window.getSelection();
      F.removeAllRanges(), F.addRange(k);
    }
    function L() {
      document.removeEventListener("mousedown", O), d._closeLinkPopover = null, v.remove();
    }
    function C() {
      const F = A.value.trim();
      if (L(), T(), d._surface.focus(), F)
        if (S)
          S.setAttribute("href", F), S.setAttribute("rel", "noopener noreferrer"), d._syncToTextarea(), I(d.dom, "ashlar-editor:changed", {
            html: d._textarea.value,
            target: d.dom
          });
        else {
          document.execCommand("createLink", !1, F);
          const P = window.getSelection();
          if (P && P.anchorNode) {
            const H = g(P.anchorNode, "A", d._surface);
            H && (H.setAttribute("rel", "noopener noreferrer"), d._syncToTextarea());
          }
        }
      else S && document.execCommand("unlink", !1, null);
    }
    function q() {
      L(), T(), d._surface.focus();
    }
    function D() {
      L();
    }
    function O(F) {
      const P = d.dom.contains(F.target) && F.target.closest('[data-ashlar-editor-action="link"]');
      !v.contains(F.target) && !P && D();
    }
    d._closeLinkPopover = L, E.addEventListener("click", C), w.addEventListener("click", q), A.addEventListener("keydown", function(F) {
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
  function e(a) {
    const o = {}, l = a.dataset;
    for (const i in l) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const c = i.slice(10);
      c && (o[c.charAt(0).toLowerCase() + c.slice(1)] = l[i]);
    }
    return o;
  }
  function n(a, o) {
    const l = window.CSS && CSS.escape ? CSS.escape(o) : o, i = document.querySelectorAll('[data-ashlar-fill-id="' + l + '"]');
    if (i.length === 0) return null;
    for (let c = 0; c < i.length; c++) {
      const s = i[c].getAttribute("data-ashlar-fill-form");
      if (s) {
        const r = document.getElementById(s);
        if (r && a.contains(r)) return i[c];
      }
    }
    return i[0];
  }
  document.addEventListener("click", function(a) {
    if (a.ctrlKey || a.metaKey || a.button === 1) return;
    const o = a.target.closest("[data-ashlar-fill-form]");
    if (!o) return;
    const l = o.getAttribute("data-ashlar-fill-form"), i = document.getElementById(l);
    if (!i) return;
    const c = e(o), s = Object.keys(c).length > 0;
    window.Ashlar.ashlarFill(i, s ? c : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const o = a.detail;
    if (!o) return;
    const l = a.target, i = o.id;
    if (i == null) {
      window.Ashlar.ashlarFill(l, null);
      return;
    }
    const c = n(l, i);
    if (!c) return;
    const s = e(c);
    window.Ashlar.ashlarFill(l, s);
  });
})();
function Gi(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: G, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = Q(n), o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function l(i) {
    if (i.tagName !== "INPUT")
      return console.warn("[ashlar-slug] Can only be applied to <input>, got:", i.tagName), this;
    const c = i.form;
    if (!c)
      return console.warn("[ashlar-slug] Slug input is not inside a <form>:", i), this;
    $(this, i, a);
    const s = c.elements[this.sourceName];
    if (!s)
      return console.warn('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', i), this;
    if (typeof s.addEventListener != "function")
      return console.warn('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', i), this;
    this.dom = i, this.form = c, this.source = s, this._pristine = i.value === "", this._mirroring = !1;
    const r = this;
    return fn(i, o, {
      get: function() {
        return o.get.call(i);
      },
      set: function(u) {
        o.set.call(i, u), r._mirroring || (r._pristine = u === "" || u === null || u === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = r.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        r._pristine = r.dom.value === "";
      }, 0);
    }, s.addEventListener("input", this._onSource), i.addEventListener("input", this._onSlug), c.addEventListener("reset", this._onFormReset), this._pristine && s.value && s.value.trim() !== "" && this._mirror(), this;
  }
  l.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = Gi(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", o), delete this.dom[e]);
  }, K(t, e, l, "ashlar-slug", {
    attributes: n
  });
})();
function $i(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), o = Math.floor((a - n) / 1e3), l = Math.abs(o);
  return l < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : l < 60 ? { value: o, unit: "second", isOlderThanMonth: !1 } : l < 3600 ? { value: Math.round(o / 60), unit: "minute", isOlderThanMonth: !1 } : l < 86400 ? { value: Math.round(o / 3600), unit: "hour", isOlderThanMonth: !1 } : l < 604800 ? { value: Math.round(o / 86400), unit: "day", isOlderThanMonth: !1 } : l < 2592e3 ? { value: Math.round(o / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(o / 2592e3), unit: "month", isOlderThanMonth: !0 };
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
      const a = { month: "short", day: "numeric" };
      return e && e.getFullYear() !== n.getFullYear() && (a.year = "numeric"), a;
    }
  }
}
(function() {
  const t = "data-ashlar-time", e = "ashlarTime";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: A, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: A, description: "BCP 47 language tag override for time formatting" }
  }, a = {}, o = {};
  function l(y) {
    return y.getAttribute("data-ashlar-time-locale") || X(y);
  }
  function i(y, T) {
    const L = (y || "") + "|" + JSON.stringify(T);
    return a[L] || (a[L] = new Intl.DateTimeFormat(y, T)), a[L];
  }
  function c(y) {
    const T = y || "";
    return o[T] || (o[T] = new Intl.RelativeTimeFormat(y, { numeric: "auto", style: "narrow" })), o[T];
  }
  const s = /* @__PURE__ */ new Set();
  let r = null;
  function u() {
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
      b(y);
    }
    s.size === 0 && g();
  }
  function h(y, T) {
    const L = Dt(T), C = (T || "").toLowerCase().split("-")[0], q = i(T, ge("full", y)), D = q.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (L && D !== C && L.monthsLong) {
      const O = L.monthsLong[y.getMonth()], F = y.getDate(), P = y.getFullYear(), H = String(y.getHours()).padStart(2, "0"), U = String(y.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${H}:${U}`;
    }
    return q.format(y);
  }
  function p(y, T) {
    const L = ge("short", y), C = Dt(T), q = (T || "").toLowerCase().split("-")[0], D = i(T, L), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (C && O !== q && C.monthsShort) {
      const F = C.monthsShort[y.getMonth()], P = y.getDate(), H = L.year ? " " + y.getFullYear() : "";
      return `${P} ${F}${H}`;
    }
    return D.format(y);
  }
  function _(y, T) {
    return i(T, ge("date", y)).format(y);
  }
  function f(y, T) {
    return i(T, ge("time", y)).format(y);
  }
  function d(y, T) {
    const L = $i(y);
    return L.isOlderThanMonth ? p(y, T) : c(T).format(L.value, L.unit);
  }
  function b(y) {
    const T = y.dom.getAttribute("datetime");
    if (!T) return;
    const L = it(T);
    if (!L) return;
    const C = y.dom.getAttribute(t) || "short", q = l(y.dom);
    let D;
    switch (C) {
      case "relative":
        D = d(L, q);
        break;
      case "full":
        D = h(L, q);
        break;
      case "date":
        D = _(L, q);
        break;
      case "time":
        D = f(L, q);
        break;
      default:
        D = p(L, q);
        break;
    }
    y._formattedText = D, y.dom.textContent !== D && (y.dom.textContent = D), C !== "full" && (y.dom.title = h(L, q));
  }
  const S = /* @__PURE__ */ new Set();
  let k = !1;
  function x() {
    $t(), !k && (k = !0, document.addEventListener("ashlar-core:locale-change", function() {
      S.forEach(function(y) {
        b(y);
      });
    }));
  }
  function v(y) {
    return this.dom = y, S.add(this), x(), b(this), y.getAttribute(t) === "relative" && (s.add(this), u()), this;
  }
  v.prototype.render = function() {
    b(this);
  }, v.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && g(), delete this.dom[e];
  };
  function A(y) {
    const T = y[e];
    if (!T) return;
    y.getAttribute(t) === "relative" ? (s.add(T), u()) : (s.delete(T), s.size === 0 && g()), b(T);
  }
  function E(y) {
    y.nodeType === 1 && y.hasAttribute && y.hasAttribute(t) && y[e] && b(y[e]);
  }
  function w(y) {
    const T = y[e];
    T && y.textContent !== T._formattedText && b(T);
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
  const { field: a, direction: o } = e, l = o === "desc", i = t.map((s) => s ? s[a] : void 0), c = xe(i);
  return [...t].sort((s, r) => {
    const u = s ? s[a] : void 0, g = r ? r[a] : void 0, m = qe(u, g, c, n);
    return l ? -m : m;
  });
}
function ua(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((a) => Array.isArray(e[a]) && e[a].length > 0);
  return n.length ? t.filter((a) => a ? n.every((o) => En(a[o], e[o])) : !1) : t;
}
function Xi(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = en(e);
  return a.length ? t.filter((o) => o ? a.every(
    (l) => n.some((i) => {
      const c = o[i];
      return c != null && Br(String(c), [l]);
    })
  ) : !1) : t;
}
function Ji(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((l) => l && l[e] != null ? parseFloat(l[e]) : NaN).filter((l) => Number.isFinite(l)), o = a.reduce((l, i) => l + i, 0);
  return n === "sum" ? o : n === "avg" && a.length ? o / a.length : 0;
}
function Yi(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const o = t.length;
  let l = t;
  e.filters && (l = ua(l, e.filters)), e.search && (l = Xi(l, e.search, n));
  const i = l.length;
  if (e.sort && (l = Qi(l, e.sort, a)), e.offset || e.limit) {
    const c = e.offset || 0, s = e.limit || l.length;
    l = l.slice(c, c + s);
  }
  return { records: l, total: o, filtered: i };
}
function Zi(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [o, l] of Object.entries(e))
      if (typeof l == "function")
        try {
          a[o] = l(n);
        } catch {
          a[o] = void 0;
        }
    return a;
  });
}
function ts(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const o of Object.keys(e || {})) {
    if (!t.includes(o)) return !0;
    const l = e[o] && e[o].indexes || [], i = n && n[o] || [];
    if (l.some((c) => !i.includes(c))) return !0;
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
    const a = /* @__PURE__ */ new Map();
    for (const o of n) {
      const l = o == null ? void 0 : o.id;
      if (typeof l != "string" && typeof l != "number") return null;
      a.set(l, o);
    }
    return Array.from(a.values()).sort((o, l) => typeof o.id != typeof l.id ? typeof o.id == "number" ? -1 : 1 : o.id < l.id ? -1 : o.id > l.id ? 1 : 0);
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
  const a = {
    "data-ashlar-data-store": { type: "marker", effect: Ln, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-indexes": { type: "list", effect: Ln, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: _n, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: qt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, o = Q(a), l = "ashlar_data_store", i = "_meta", c = "1.0";
  let s = null, r = null;
  const u = /* @__PURE__ */ Object.create(null);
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
  function h() {
    return r || (r = new Promise((R) => {
      if (typeof indexedDB > "u")
        return console.warn("[ashlar-data-store] IndexedDB is not available in this environment"), R(null);
      const M = m(), N = Object.keys(M), z = indexedDB.open(l);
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
        if (!ts(mt, M, vt, i))
          return p(j), s = j, R(j);
        const gt = j.version;
        j.close();
        const It = indexedDB.open(l, gt + 1);
        let tt = !1, ht = null;
        It.onblocked = () => {
          console.warn("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), I(document, "ashlar-data-store:blocked", { db: l }), ht || (ht = setTimeout(() => {
            tt || (console.warn("[ashlar-data-store] Database upgrade timed out while blocked"), tt = !0, r = null, R(null));
          }, 5e3));
        }, It.onerror = () => {
          tt || (ht && clearTimeout(ht), tt = !0, r = null, console.warn("[ashlar-data-store] Database upgrade failed"), R(null));
        }, It.onupgradeneeded = (et) => {
          const nt = et.target.result, De = et.target.transaction;
          nt.objectStoreNames.contains(i) || nt.createObjectStore(i, { keyPath: "key" });
          for (const Jt of N)
            if (nt.objectStoreNames.contains(Jt)) {
              const ue = De.objectStore(Jt);
              for (const Ut of M[Jt].indexes)
                ue.indexNames.contains(Ut) || ue.createIndex(Ut, Ut, { unique: !1 });
            } else {
              const ue = nt.createObjectStore(Jt, { keyPath: "id" });
              for (const Ut of M[Jt].indexes)
                ue.createIndex(Ut, Ut, { unique: !1 });
            }
        }, It.onsuccess = (et) => {
          if (tt) {
            et.target.result && et.target.result.close();
            return;
          }
          ht && clearTimeout(ht), tt = !0;
          const nt = et.target.result;
          p(nt), s = nt, R(nt);
        };
      };
    }), r);
  }
  function p(R) {
    R.onversionchange = () => {
      R.close(), s = null, r = null;
    };
  }
  function _() {
    return s ? Promise.resolve(s) : (r = null, h());
  }
  async function f(R) {
    if (!fe() || !R) return R;
    const M = { ...R }, N = M.id, z = await Fa(M);
    return !z || !z.encrypted ? R : {
      ...z,
      id: N
    };
  }
  async function d(R) {
    return !R || !R.encrypted || !fe() ? R : Pa(R, { silent: !0 });
  }
  const b = (R, M) => _().then((N) => N ? N.transaction(R, M).objectStore(R) : null);
  function S(R) {
    return new Promise((M, N) => {
      R.onsuccess = () => M(R.result), R.onerror = () => N(R.error);
    });
  }
  const k = (R) => b(R, "readonly").then((M) => M ? S(M.getAll()) : []).then((M) => fe() ? Promise.all(M.map((N) => d(N))) : M), x = (R) => {
    if (typeof R == "string" && R.trim() !== "") {
      const M = Number(R);
      return Number.isFinite(M) && String(M) === R.trim() ? M : void 0;
    }
    if (typeof R == "number" && Number.isFinite(R)) return String(R);
  }, v = (R, M) => b(R, "readonly").then((N) => N ? S(N.get(M)).then((z) => {
    if (z !== void 0) return z;
    const B = x(M);
    return B === void 0 ? null : S(N.get(B));
  }) : null).then((N) => N ? d(N) : null), A = (R) => b(R, "readonly").then((M) => M ? S(M.count()) : 0), E = (R) => b(i, "readonly").then((M) => M ? S(M.get(R)) : null);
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
    const vt = fe() ? await Promise.all(M.map(f)) : M, Xt = await _();
    if (w(R), !Xt) throw new Error("IndexedDB is unavailable");
    const gt = R._writing = Xt.transaction(j ? [R._name, i] : R._name, "readwrite"), It = new Promise((tt, ht) => {
      gt.oncomplete = tt, gt.onabort = () => ht(gt.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const tt = gt.objectStore(R._name);
      B && tt.clear();
      for (const et of vt) tt.put(et);
      if (z && N.length) {
        const et = await Promise.all(N.map((nt) => S(tt.getKey(nt))));
        N = N.map((nt, De) => et[De] === void 0 ? x(nt) : nt);
      }
      for (const et of N) et !== void 0 && tt.delete(et);
      const ht = kt !== void 0 ? kt : await S(tt.count());
      return j && gt.objectStore(i).put({
        key: R._name,
        schema_version: c,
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
    return this.dom = R, this._name = R.id, this._name || console.warn("[ashlar-data-store] missing id — the store cannot be addressed", R), $(this, R, o), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), u[this._name] = this, L(this), this.ready = W(this), this;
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
    }, 0), R._population = h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return y(R, { records: M, reset: !0 });
    }).then(() => {
      R._destroyed || (R._seedRecords = null);
    }), R._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return E(R._name);
    }).then(async (N) => {
      if (!R._destroyed) {
        if (N && N.schema_version !== c) {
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
  const Re = (R) => R._seedRecords ? Promise.resolve(R._seedRecords) : k(R._name), ma = (R, M) => {
    if (!R._seedRecords) return v(R._name, M);
    const N = x(M), z = R._seedRecords.find((B) => B.id === M) || (N === void 0 ? null : R._seedRecords.find((B) => B.id === N));
    return Promise.resolve(z || null);
  };
  function Cn(R) {
    R._seedRecords = null, R._population = Promise.resolve();
  }
  T.prototype.getAll = function(R = {}) {
    const M = this;
    return Re(M).then((N) => {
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
    return !(R && Object.keys(R).length > 0) && !this._seedRecords ? A(this._name) : Re(this).then((N) => ua(N, R).length);
  }, T.prototype.aggregate = function(R, M) {
    return Re(this).then((N) => ot(N, R, M));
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
      u[this._name] === this && delete u[this._name], delete this.dom[e];
    }
  };
  function ga() {
    const R = Object.values(u);
    for (const B of R) clearTimeout(B._readyTimer);
    const M = R.map((B) => Promise.all([B.ready, B._population.catch(() => {
    }), B._mutationChain])), N = Promise.all(M).then(() => _()).then((B) => {
      if (!B) return !1;
      const j = Array.from(B.objectStoreNames);
      return new Promise((mt, kt) => {
        const vt = B.transaction(j, "readwrite");
        j.forEach((Xt) => vt.objectStore(Xt).clear()), vt.oncomplete = () => mt(!0), vt.onabort = () => kt(vt.error);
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
    attributes: a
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
    const a = String(e);
    return n === 0 ? a.replace(/\/+$/, "") : a.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function rs(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, ns);
  if (e && typeof e == "object")
    for (const o in e)
      e[o] !== void 0 && e[o] !== null && e[o] !== "" && (n[o] = e[o]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((o) => {
    const l = t.filters[o];
    Array.isArray(l) && l.length > 0 && a.append(o, l.join(","));
  }), a.toString();
}
function as(t, e, n) {
  let a = Rt(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function er(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(h) {
    const p = h[e];
    p && p.refreshConfig();
  }
  function o(h) {
    return h.getAttribute("data-ashlar-api-path") || h.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const l = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: G, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: o, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: o, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: G, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = Q(l);
  function c(h) {
    return h.ok ? h.status === 204 ? null : h.json() : h.json().catch(() => null).then((p) => {
      const _ = new Error("HTTP " + h.status + ": " + h.statusText);
      throw _.status = h.status, _.data = p, _;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function u(h, p) {
    return !h || p == null ? h || "query" : (s.has(h) || s.set(h, ++r), "page:" + s.get(h) + ":" + p);
  }
  function g(h) {
    return this.dom = h, $(this, h, i), h[e] = this, h[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, m(this), this;
  }
  g.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin", this.headers = cr(this.rawHeaders);
    const p = {}, _ = h.getAttribute("data-ashlar-api-param-offset");
    _ && (p.offset = _);
    const f = h.getAttribute("data-ashlar-api-param-limit");
    f && (p.limit = f);
    const d = h.getAttribute("data-ashlar-api-param-search");
    d && (p.search = d);
    const b = h.getAttribute("data-ashlar-api-param-sort-field");
    b && (p.sortField = b);
    const S = h.getAttribute("data-ashlar-api-param-sort-dir");
    S && (p.sortDir = S), this.paramKeys = p;
    const k = h.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = k !== null ? +k : 200, I(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, g.prototype._reqHeaders = function(h) {
    const p = Object.assign({}, this.headers);
    return !p.Accept && !p.accept && (p.Accept = "application/json"), !p["Content-Type"] && !p["content-type"] && (p["Content-Type"] = "application/json"), h && (p["X-Idempotency-Key"] = h), p;
  }, g.prototype.cancel = function(h) {
    return h && this._inflight.has(h) ? (this._inflight.get(h).abort(), this._inflight.delete(h), !0) : !1;
  }, g.prototype.fetchDelta = function(h, p) {
    const _ = this;
    let f = Rt(_.baseUrl, _.path);
    h != null && h !== "" && (f += (f.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(h));
    const d = p || "sync";
    _._inflight.has(d) && _._inflight.get(d).abort();
    const b = new AbortController();
    return _._inflight.set(d, b), window.fetch(f, {
      method: "GET",
      headers: _._reqHeaders(),
      credentials: _.credentials,
      signal: b.signal
    }).then(c).finally(function() {
      _._inflight.get(d) === b && _._inflight.delete(d);
    });
  }, g.prototype.query = function(h, p) {
    const _ = this, f = rs(h, _.paramKeys), d = as(_.baseUrl, _.path, f), b = u(p, h && h.offset);
    _._inflight.has(b) && _._inflight.get(b).abort();
    const S = new AbortController();
    return _._inflight.set(b, S), window.fetch(d, {
      method: "GET",
      headers: _._reqHeaders(),
      credentials: _.credentials,
      signal: S.signal
    }).then(c).finally(function() {
      _._inflight.get(b) === S && _._inflight.delete(b);
    });
  }, g.prototype.create = function(h, p, _) {
    const f = this;
    return window.fetch(Rt(f.baseUrl, p || f.path), {
      method: "POST",
      headers: f._reqHeaders(_),
      credentials: f.credentials,
      body: JSON.stringify(h)
    }).then(c);
  }, g.prototype.update = function(h, p, _, f, d) {
    const b = this;
    _ != null && (p = Object.assign({}, p, { expected_version: _ }));
    const S = f ? Rt(b.baseUrl, f) : Rt(b.baseUrl, b.path, h);
    return window.fetch(S, {
      method: "PUT",
      headers: b._reqHeaders(d),
      credentials: b.credentials,
      body: JSON.stringify(p)
    }).then(c);
  }, g.prototype.delete = function(h, p, _) {
    const f = this;
    return window.fetch(Rt(f.baseUrl, p || f.path, h), {
      method: "DELETE",
      headers: f._reqHeaders(_),
      credentials: f.credentials
    }).then(c);
  }, g.prototype.bulkDelete = function(h, p, _) {
    const f = this;
    return window.fetch(Rt(f.baseUrl, p || f.path, "bulk-delete"), {
      method: "DELETE",
      headers: f._reqHeaders(_),
      credentials: f.credentials,
      body: JSON.stringify({ ids: h })
    }).then(c);
  };
  function m(h) {
    h._handlers = {
      sync: function(p) {
        const _ = p.detail || {}, f = _.meta && _.meta.targetEl ? _.meta.targetEl : null;
        h.fetchDelta(_.since, f).then(function(d) {
          I(h.dom, "ashlar-api-connector:fetched", { data: d, since: _.since, meta: _.meta || null });
        }).catch(function(d) {
          d && d.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: d.message,
            status: d.status || 0,
            data: d.data || null,
            since: _.since,
            meta: _.meta || null
          });
        });
      },
      query: function(p) {
        const _ = p.detail || {}, f = _.query || _, d = _.meta && _.meta.targetEl ? _.meta.targetEl : null, b = u(d, f.offset), S = h.queryDebounce;
        function k(v, A, E) {
          h.query(A, E).then(function(w) {
            const y = w || {};
            I(h.dom, "ashlar-api-connector:fetched", {
              data: y.data || (Array.isArray(y) ? y : []),
              total: y.total,
              filtered: y.filtered,
              offset: A.offset,
              queryGen: A.queryGen,
              meta: v.meta || null
            });
          }).catch(function(w) {
            w && w.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
              action: "query",
              error: w.message,
              status: w.status || 0,
              data: w.data || null,
              meta: v.meta || null
            });
          });
        }
        if (S === 0) {
          k(_, f, d);
          return;
        }
        h._queryTimers.has(b) && clearTimeout(h._queryTimers.get(b));
        const x = setTimeout(function() {
          h._queryTimers.delete(b), k(_, f, d);
        }, S);
        h._queryTimers.set(b, x);
      },
      cancel: function(p) {
        const _ = p.detail || {}, f = _.meta && _.meta.targetEl ? _.meta.targetEl : _.targetEl || _.key;
        f && h.cancel(f);
      },
      create: function(p) {
        const _ = p.detail || {};
        h.create(_.data, _.url, _.idempotencyKey).then(function(f) {
          const d = er(f);
          I(h.dom, "ashlar-api-connector:created", {
            record: d.record,
            tempId: _.tempId,
            message: d.message,
            meta: _.meta || null
          });
        }).catch(function(f) {
          f && f.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "create",
            error: f.message,
            status: f.status || 0,
            data: f.data || null,
            tempId: _.tempId,
            meta: _.meta || null
          });
        });
      },
      update: function(p) {
        const _ = p.detail || {};
        h.update(_.id, _.data, _.expected_version, _.url, _.idempotencyKey).then(function(f) {
          const d = er(f);
          I(h.dom, "ashlar-api-connector:updated", {
            record: d.record,
            id: _.id,
            message: d.message,
            meta: _.meta || null
          });
        }).catch(function(f) {
          f && f.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "update",
            error: f.message,
            status: f.status || 0,
            data: f.data || null,
            id: _.id,
            conflictData: f.status === 409 ? f.data : null,
            meta: _.meta || null
          });
        });
      },
      delete: function(p) {
        const _ = p.detail || {};
        h.delete(_.id, _.url, _.idempotencyKey).then(function(f) {
          const d = f && f.message ? f.message : null;
          I(h.dom, "ashlar-api-connector:deleted", {
            response: f,
            id: _.id,
            message: d,
            meta: _.meta || null
          });
        }).catch(function(f) {
          f && f.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: f.message,
            status: f.status || 0,
            data: f.data || null,
            id: _.id,
            meta: _.meta || null
          });
        });
      },
      bulkDelete: function(p) {
        const _ = p.detail || {};
        h.bulkDelete(_.ids, _.url, _.idempotencyKey).then(function(f) {
          const d = f && f.message ? f.message : null;
          I(h.dom, "ashlar-api-connector:bulk-deleted", {
            response: f,
            ids: _.ids,
            message: d,
            meta: _.meta || null
          });
        }).catch(function(f) {
          f && f.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: f.message,
            status: f.status || 0,
            data: f.data || null,
            ids: _.ids,
            meta: _.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ashlar-api-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ashlar-api-connector:request-query", h._handlers.query), h.dom.addEventListener("ashlar-api-connector:request-cancel", h._handlers.cancel), h.dom.addEventListener("ashlar-api-connector:request-create", h._handlers.create), h.dom.addEventListener("ashlar-api-connector:request-update", h._handlers.update), h.dom.addEventListener("ashlar-api-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ashlar-api-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._inflight && (h._inflight.forEach(function(p) {
      p.abort();
    }), h._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(p) {
      p && clearTimeout(p);
    }), this._queryTimers.clear()), this._handlers && (h.dom.removeEventListener("ashlar-api-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ashlar-api-connector:request-query", h._handlers.query), h.dom.removeEventListener("ashlar-api-connector:request-cancel", h._handlers.cancel), h.dom.removeEventListener("ashlar-api-connector:request-create", h._handlers.create), h.dom.removeEventListener("ashlar-api-connector:request-update", h._handlers.update), h.dom.removeEventListener("ashlar-api-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[n];
  }, K(t, e, g, "ashlar-api-connector", {
    attributes: l
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(p) {
    const _ = p[e];
    _ && _.refreshConfig();
  }
  const o = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: G, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: G, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: G, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, l = Q(o);
  function i(p) {
    const _ = p && p.content !== void 0 ? p.content : p, f = p && p.message ? p.message : null;
    return { content: _, message: f };
  }
  function c(p) {
    return this.dom = p, $(this, p, l), p[e] = this, p[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, h(this), this;
  }
  c.prototype.refreshConfig = function() {
    const p = this.dom;
    this.credentials = "same-origin";
    const _ = p.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = cr(_, "ashlar-couchdb-connector"), this.auth && console.warn("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), _.toLowerCase().includes("authorization") && console.warn("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), I(p, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(p, _, f) {
    const d = Object.assign({}, Yt(p.headers, p.auth), f || {});
    return _ && (d["Idempotency-Key"] = _), d;
  }
  c.prototype.fetchDelta = function(p) {
    const _ = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const f = this._deltaController.signal, d = ["include_docs=true", "feed=normal"];
    p && d.push("since=" + encodeURIComponent(p));
    const b = Ct(_.url, _.db, "_changes") + "?" + d.join("&");
    return window.fetch(b, { method: "GET", headers: Yt(_.headers, _.auth), credentials: _.credentials, signal: f }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const k = S.results || [];
      return {
        data: k.filter((x) => !x.deleted && x.doc).map((x) => Object.assign({}, x.doc, { id: x.doc._id })),
        deleted: k.filter((x) => x.deleted).map((x) => x.id),
        synced_at: S.last_seq || p || ""
      };
    }).finally(() => {
      _._deltaController && _._deltaController.signal === f && (_._deltaController = null);
    });
  };
  function r(p, _, f) {
    const d = Object.assign({ _id: _.id }, _);
    return d._id || delete d._id, window.fetch(Ct(p.url, p.db), {
      method: "POST",
      headers: s(p, f),
      credentials: p.credentials,
      body: JSON.stringify(d)
    }).then((b) => {
      if (!b.ok) throw new Error("HTTP " + b.status + ": " + b.statusText);
      return b.json();
    }).then((b) => {
      const S = i(b), k = S.content;
      return { record: Object.assign({}, d, { id: k.id, _id: k.id, _rev: k.rev }), message: S.message };
    });
  }
  c.prototype.create = function(p, _) {
    return r(this, p, _).then((f) => f.record);
  };
  function u(p, _, f, d) {
    const b = Object.assign({ id: String(_), _id: String(_) }, f), S = b._rev || b.rev;
    return (S ? Promise.resolve(S) : window.fetch(Ct(p.url, p.db, null, _), { method: "GET", headers: Yt(p.headers, p.auth), credentials: p.credentials }).then((x) => {
      if (!x.ok) throw new Error("Could not retrieve document for revision mapping");
      return x.json().then((v) => v._rev);
    })).then((x) => {
      const v = Object.assign({}, b, { _rev: x });
      delete v.rev;
      const A = s(p, d, { "If-Match": x });
      return window.fetch(Ct(p.url, p.db, null, _), {
        method: "PUT",
        headers: A,
        credentials: p.credentials,
        body: JSON.stringify(v)
      }).then((E) => {
        if (E.ok) return E.json().then((w) => {
          const y = i(w);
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
  c.prototype.update = function(p, _, f) {
    return u(this, p, _, f).then((d) => d.record);
  };
  function g(p, _, f, d) {
    return (f ? Promise.resolve(f) : window.fetch(Ct(p.url, p.db, null, _), { method: "GET", headers: Yt(p.headers, p.auth), credentials: p.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((k) => k._rev);
    })).then((S) => {
      const k = Ct(p.url, p.db, null, _) + "?rev=" + encodeURIComponent(S);
      return window.fetch(k, { method: "DELETE", headers: s(p, d), credentials: p.credentials }).then((x) => {
        if (!x.ok) throw new Error("HTTP " + x.status + ": " + x.statusText);
        return x.json();
      }).then((x) => {
        const v = i(x);
        return { response: v.content, message: v.message };
      });
    });
  }
  c.prototype.delete = function(p, _, f) {
    return g(this, p, _, f).then((d) => d.response);
  };
  function m(p, _, f) {
    return !_ || _.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Ct(p.url, p.db, "_all_docs"), {
      method: "POST",
      headers: Yt(p.headers, p.auth),
      credentials: p.credentials,
      body: JSON.stringify({ keys: _ })
    }).then((d) => {
      if (!d.ok) throw new Error("HTTP " + d.status + ": " + d.statusText);
      return d.json();
    }).then((d) => {
      const S = (d.rows || []).filter((k) => !k.error && k.value && k.value.rev).map((k) => ({ _id: k.id, _rev: k.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Ct(p.url, p.db, "_bulk_docs"), {
        method: "POST",
        headers: s(p, f),
        credentials: p.credentials,
        body: JSON.stringify({ docs: S })
      }).then((k) => {
        if (!k.ok) throw new Error("HTTP " + k.status + ": " + k.statusText);
        return k.json();
      }).then((k) => {
        const x = i(k);
        return { response: { ok: !0, results: x.content, deletedCount: S.length }, message: x.message };
      });
    });
  }
  c.prototype.bulkDelete = function(p, _) {
    return m(this, p, _).then((f) => f.response);
  };
  function h(p) {
    p._handlers = {
      sync: function(_) {
        const f = _.detail || {};
        p.fetchDelta(f.since).then(function(d) {
          I(p.dom, "ashlar-couchdb-connector:fetched", { data: d, since: f.since, meta: f.meta || null });
        }).catch(function(d) {
          d && d.name === "AbortError" || I(p.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: d.message,
            status: d.status || 0,
            since: f.since,
            meta: f.meta || null
          });
        });
      },
      create: function(_) {
        const f = _.detail || {};
        r(p, f.data, f.idempotencyKey).then(function(d) {
          I(p.dom, "ashlar-couchdb-connector:created", { record: d.record, tempId: f.tempId, message: d.message, meta: f.meta || null });
        }).catch(function(d) {
          I(p.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: d.message,
            status: d.status || 0,
            tempId: f.tempId,
            meta: f.meta || null
          });
        });
      },
      update: function(_) {
        const f = _.detail || {}, d = Object.assign({}, f.data);
        f.expected_version !== void 0 && (d._rev = f.expected_version), u(p, f.id, d, f.idempotencyKey).then(function(b) {
          I(p.dom, "ashlar-couchdb-connector:updated", { record: b.record, id: f.id, message: b.message, meta: f.meta || null });
        }).catch(function(b) {
          I(p.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: b.message,
            status: b.status || 0,
            id: f.id,
            data: b.status === 409 ? b.data : null,
            conflictData: b.status === 409 ? b.data : null,
            meta: f.meta || null
          });
        });
      },
      delete: function(_) {
        const f = _.detail || {};
        g(p, f.id, f.rev, f.idempotencyKey).then(function(d) {
          I(p.dom, "ashlar-couchdb-connector:deleted", { response: d.response, id: f.id, message: d.message, meta: f.meta || null });
        }).catch(function(d) {
          I(p.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: d.message,
            status: d.status || 0,
            id: f.id,
            meta: f.meta || null
          });
        });
      },
      bulkDelete: function(_) {
        const f = _.detail || {};
        m(p, f.ids, f.idempotencyKey).then(function(d) {
          I(p.dom, "ashlar-couchdb-connector:bulk-deleted", { response: d.response, ids: f.ids, message: d.message, meta: f.meta || null });
        }).catch(function(d) {
          I(p.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: d.message,
            status: d.status || 0,
            ids: f.ids,
            meta: f.meta || null
          });
        });
      }
    }, p.dom.addEventListener("ashlar-couchdb-connector:request-sync", p._handlers.sync), p.dom.addEventListener("ashlar-couchdb-connector:request-create", p._handlers.create), p.dom.addEventListener("ashlar-couchdb-connector:request-update", p._handlers.update), p.dom.addEventListener("ashlar-couchdb-connector:request-delete", p._handlers.delete), p.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", p._handlers.bulkDelete);
  }
  c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const p = this;
    p._deltaController && (p._deltaController.abort(), p._deltaController = null), p._handlers && (p.dom.removeEventListener("ashlar-couchdb-connector:request-sync", p._handlers.sync), p.dom.removeEventListener("ashlar-couchdb-connector:request-create", p._handlers.create), p.dom.removeEventListener("ashlar-couchdb-connector:request-update", p._handlers.update), p.dom.removeEventListener("ashlar-couchdb-connector:request-delete", p._handlers.delete), p.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", p._handlers.bulkDelete), p._handlers = null), delete this.dom[e], delete this.dom[n];
  }, K(t, e, c, "ashlar-couchdb-connector", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, o = 3e4;
  function l(m) {
    const h = m[e];
    h && (h.command === "connect" ? h._open() : h._disconnect());
  }
  function i(m) {
    const h = m[e];
    !h || h.command !== "connect" || (h._drop("url-changed"), h._open());
  }
  const c = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: l, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: G, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = Q(c), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function u(m, h) {
    return m === "sync" ? { since: h.since } : m === "query" ? { query: h.query || {} } : m === "create" ? { data: h.data, idempotencyKey: h.idempotencyKey } : m === "update" ? { id: h.id, data: h.data, expected_version: h.expected_version, idempotencyKey: h.idempotencyKey } : m === "delete" ? { id: h.id, idempotencyKey: h.idempotencyKey } : { ids: h.ids, idempotencyKey: h.idempotencyKey };
  }
  function g(m) {
    this.dom = m, $(this, m, s), m[e] = this, m[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const h = this;
    this._onRequest = function(p) {
      h._request(r[p.type], p.detail || {});
    };
    for (const p in r) m.addEventListener(p, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  g.prototype._open = function() {
    if (this._socket || this._timer) return;
    const m = this, h = this.url;
    this._attempt++, this._status = "connecting", I(this.dom, "ashlar-websocket-connector:connecting", { url: h, attempt: this._attempt });
    let p;
    try {
      p = new WebSocket(h);
    } catch (_) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, _.message), this._held = [], I(this.dom, "ashlar-websocket-connector:disconnected", { url: h, code: 0, reason: _.message, willReconnect: !1 });
      return;
    }
    this._socket = p, p.onopen = function() {
      m._status = "connected", m._attempt = 0, I(m.dom, "ashlar-websocket-connector:connected", { url: h });
      const _ = m._held;
      m._held = [];
      for (let f = 0; f < _.length; f++) m._send(_[f]);
    }, p.onmessage = function(_) {
      m._receive(_.data);
    }, p.onclose = function(_) {
      m._socket = null, m._status = "disconnected", m._failPending("connection closed");
      const f = m.command === "connect";
      I(m.dom, "ashlar-websocket-connector:disconnected", { url: h, code: _.code, reason: _.reason, willReconnect: f }), f && m._scheduleReconnect();
    };
  }, g.prototype._scheduleReconnect = function() {
    const m = this, h = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), o);
    this._timer = setTimeout(function() {
      m._timer = null, m._open();
    }, h);
  }, g.prototype._drop = function(m) {
    const h = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, m), this._socket = null), h && (this._status = "disconnected", this._failPending("connection closed"), I(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: m, willReconnect: !1 }));
  }, g.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, g.prototype._request = function(m, h) {
    const p = { ref: String(++this._seq), type: m, detail: h };
    this._status === "connected" ? this._send(p) : this.command === "connect" ? this._held.push(p) : this._fail(p, 0, "disconnected", null);
  }, g.prototype._send = function(m) {
    this._pending.set(m.ref, m), this._socket.send(JSON.stringify(Object.assign({ ref: m.ref, type: m.type }, u(m.type, m.detail))));
  }, g.prototype._receive = function(m) {
    let h;
    try {
      h = JSON.parse(m);
    } catch {
      console.warn("[ashlar-websocket-connector] Ignored a frame that is not JSON:", m);
      return;
    }
    if (h.ref !== void 0) {
      const p = this._pending.get(String(h.ref));
      if (!p) return;
      this._pending.delete(p.ref), h.ok ? this._resolve(p, h.content, h.message || null) : this._fail(p, h.status || 0, h.error, h.data);
      return;
    }
    h.type === "changes" && I(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: h.data || [], deleted: h.deleted || [], synced_at: h.synced_at },
      since: null,
      meta: null
    });
  }, g.prototype._resolve = function(m, h, p) {
    const _ = m.detail, f = _.meta || null, d = this.dom;
    if (m.type === "sync")
      I(d, "ashlar-websocket-connector:fetched", { data: h, since: _.since, meta: f });
    else if (m.type === "query") {
      const b = _.query || {}, S = h || {};
      I(d, "ashlar-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: b.offset,
        queryGen: b.queryGen,
        meta: f
      });
    } else m.type === "create" ? I(d, "ashlar-websocket-connector:created", { record: h, tempId: _.tempId, message: p, meta: f }) : m.type === "update" ? I(d, "ashlar-websocket-connector:updated", { record: h, id: _.id, message: p, meta: f }) : m.type === "delete" ? I(d, "ashlar-websocket-connector:deleted", { response: h, id: _.id, message: p, meta: f }) : I(d, "ashlar-websocket-connector:bulk-deleted", { response: h, ids: _.ids, message: p, meta: f });
  }, g.prototype._fail = function(m, h, p, _) {
    const f = m.detail;
    I(this.dom, "ashlar-websocket-connector:error", {
      action: m.type,
      error: p,
      status: h,
      data: _ || null,
      conflictData: h === 409 && _ || null,
      since: f.since,
      id: f.id,
      ids: f.ids,
      tempId: f.tempId,
      meta: f.meta || null
    });
  }, g.prototype._failAll = function(m, h) {
    for (let p = 0; p < m.length; p++) this._fail(m[p], 0, h, null);
  }, g.prototype._failPending = function(m) {
    const h = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(h, m);
  }, g.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m in r) this.dom.removeEventListener(m, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, K(t, e, g, "ashlar-websocket-connector", {
    attributes: c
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
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function os(t, e) {
  const n = t || {}, a = e || {}, o = n.filters && typeof n.filters == "object" ? n.filters : {}, l = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, o, l),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class ls {
  constructor() {
    this._pending = /* @__PURE__ */ new Map();
  }
  wait(e) {
    return new Promise((n, a) => {
      this._pending.set(e, { resolve: n, reject: a });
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
    for (const a of this._pending.values()) a.reject(n);
    this._pending.clear();
  }
  _settle(e, n) {
    const a = e && e.requestId;
    if (!a) return !1;
    const o = this._pending.get(a);
    return o ? (this._pending.delete(a), n ? o.reject(e.error || new Error("Store mutation failed")) : o.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = "data-ashlar-data-coordinator-search", o = "data-ashlar-data-coordinator-filters", l = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", c = {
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
  }, s = Q(c), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function u(d) {
    const b = d.getAttribute("data-ashlar-data-coordinator-connector");
    if (b) return d.querySelector(b) || document.querySelector(b) || document.getElementById(b);
    const S = d.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (S) return S;
    for (const k of d.querySelectorAll("*")) {
      if (k.ashlarConnector) return k;
      for (const x of k.attributes) if (x.name.startsWith("data-ashlar-") && x.name.endsWith("-connector")) return k;
    }
    return null;
  }
  function g(d) {
    var S;
    if (!d) return "ashlar-connector";
    if ((S = d.ashlarConnector) != null && S.namespace) return d.ashlarConnector.namespace;
    const b = d.getAttribute("data-ashlar-connector");
    if (b && b !== "true") return b.startsWith("ashlar-") ? b : "ashlar-" + b + (b.endsWith("-connector") ? "" : "-connector");
    for (const k of d.attributes) if (k.name.startsWith("data-ashlar-") && k.name.endsWith("-connector")) return k.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function m(d) {
    const b = this;
    return this.dom = d, $(this, d, s), this._name || console.warn("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", d), d[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new ls(), this._delivering = !1, this._queueQueryRefresh = Pt(() => {
      b._destroyed || b._refreshAll(null, !0);
    }), this.refreshMapper(), h(this), this._checkInitialSync(), this;
  }
  m.prototype._noAutosync = function(d) {
    var b;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((b = d.storeEl) != null && b.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, m.prototype._isStale = function(d) {
    var S, k;
    const b = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((S = d.storeEl) == null ? void 0 : S.getAttribute("data-ashlar-data-store-stale"));
    return b === "never" || b === "-1" ? !1 : !((k = d.store) != null && k.lastSyncedAt) || Date.now() / 1e3 - d.store.lastSyncedAt > (parseInt(b, 10) || 300);
  }, m.prototype._checkInitialSync = function() {
    const d = this, b = this.findChildren();
    b.store && Promise.resolve(b.store.ready).then(() => {
      if (d._destroyed) return;
      const S = d.findChildren();
      S.store && S.connector && !d._noAutosync(S) && !S.store.isSyncing && (!S.store.hasCache || d._isStale(S)) && I(S.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((S) => d._reportError("store-initialize", S, null));
  }, m.prototype.refreshMapper = function() {
    var S, k;
    const d = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, b = d && ((k = (S = window.Ashlar) == null ? void 0 : S.getDataMapper) == null ? void 0 : k.call(S, d)) || null;
    this.mapper = { ingress: (b == null ? void 0 : b.ingress) || ((x) => x), egress: (b == null ? void 0 : b.egress) || ((x) => x) };
  }, m.prototype.findChildren = function() {
    const d = this.dom.querySelector("[data-ashlar-data-store]"), b = u(this.dom), S = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: d, connectorEl: b, queueEl: S, store: (d == null ? void 0 : d.ashlarDataStore) || null, connector: (b == null ? void 0 : b.ashlarConnector) || (b == null ? void 0 : b.ashlarApiConnector) || (b == null ? void 0 : b.ashlarCouchDbConnector) || (b == null ? void 0 : b.ashlarWebsocketConnector) || null, queue: (S == null ? void 0 : S.ashlarApiQueue) || null };
  }, m.prototype._fanOutRemote = function(d, b, S, k) {
    this._destroyed || (this.refreshMapper(), d.queue ? I(d.queueEl, "ashlar-api-queue:request-enqueue", S) : d.connector && I(d.connectorEl, g(d.connectorEl) + ":request-" + b, k));
  }, m.prototype._fanOutCreate = function(d, b, S) {
    const k = "_temp_" + _t(), x = this.mapper.egress(b);
    d.storeEl && I(d.storeEl, "ashlar-data-store:request-create", { tempId: k, data: x }), this._fanOutRemote(d, "create", { chainKey: k, op: "create", targetId: null, payload: x, expectedVersion: null, meta: { tempId: k, action: S } }, { data: x, url: S, meta: { entryId: _t(), queued: !1, op: "create", tempId: k } });
  }, m.prototype._fanOutUpdate = function(d, b, S, k, x) {
    const v = this, A = (E) => {
      if (v._destroyed) return;
      const w = v.mapper.egress(S);
      d.storeEl && I(d.storeEl, "ashlar-data-store:request-update", { id: b, data: w }), v._fanOutRemote(d, "update", { chainKey: b, op: "update", targetId: b, payload: w, expectedVersion: k, meta: { id: b, action: x, snapshot: E } }, { id: b, data: w, expected_version: k, url: x, meta: { entryId: _t(), queued: !1, op: "update", id: b, snapshot: E } });
    };
    d.store && typeof d.store.getById == "function" ? d.store.getById(b).then((E) => A(E ? Object.assign({}, E) : null)).catch(() => A(null)) : A(null);
  }, m.prototype._fanOutDelete = function(d, b) {
    const S = this, k = (x) => {
      S._destroyed || (d.storeEl && I(d.storeEl, "ashlar-data-store:request-delete", { id: b }), S._fanOutRemote(d, "delete", { chainKey: b, op: "delete", targetId: b, payload: null, expectedVersion: null, meta: { id: b, snapshot: x } }, { id: b, meta: { entryId: _t(), queued: !1, op: "delete", id: b, snapshot: x } }));
    };
    d.store && typeof d.store.getById == "function" ? d.store.getById(b).then((x) => k(x ? Object.assign({}, x) : null)).catch(() => k(null)) : k(null);
  }, m.prototype._fanOutBulkDelete = function(d, b) {
    const S = b.join(",");
    d.storeEl && I(d.storeEl, "ashlar-data-store:request-bulk-delete", { ids: b }), this._fanOutRemote(d, "bulk-delete", { chainKey: S, op: "bulk-delete", targetId: null, payload: { ids: b }, expectedVersion: null, meta: { bulkKey: S, ids: b } }, { ids: b, meta: { entryId: _t(), queued: !1, op: "bulk-delete", bulkKey: S } });
  }, m.prototype._requestStoreMutation = function(d, b, S) {
    if (!d.storeEl) return Promise.reject(new Error("Store element not found"));
    const k = _t(), x = this._mutationReceipts.wait(k);
    return I(d.storeEl, "ashlar-data-store:request-" + b, Object.assign({}, S, { requestId: k })), x;
  }, m.prototype._reportError = function(d, b, S) {
    this._destroyed || I(this.dom, "ashlar-data-coordinator:error", { operation: d, error: b, meta: S || null });
  }, m.prototype._owns = function(d) {
    var S;
    const b = this._name || ((S = this.findChildren().storeEl) == null ? void 0 : S.id);
    return !!d && d === b;
  }, m.prototype._currentQuery = function() {
    const d = this.dom.getAttribute(l), b = this.dom.getAttribute(i), S = new URLSearchParams(this.dom.getAttribute(o) || ""), k = {};
    for (const x of new Set(S.keys())) k[x] = S.getAll(x);
    return { search: this.dom.getAttribute(a) || "", filters: k, sort: d && b ? { field: d, direction: b } : null };
  }, m.prototype._refreshAll = function(d, b) {
    for (const [S, k, x] of r)
      for (const v of this.dom.ownerDocument.querySelectorAll(S))
        if (this._owns(v.getAttribute(k))) {
          if ((x === "table" || x === "list") && v.hasAttribute(x === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            I(v, "ashlar-" + x + (b ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(v, x, null, d);
        }
  }, m.prototype._deliverWrites = function() {
    var b;
    if (this._delivering) return;
    this._delivering = !0;
    const d = this;
    Promise.resolve((b = this.findChildren().store) == null ? void 0 : b.settled).then(() => {
      d._delivering = !1, d._destroyed || d._refreshAll(null, !1);
    });
  }, m.prototype._currentRead = function(d) {
    if (this._destroyed || !d.targetEl) return !1;
    const b = this._boundQueries.get(d.targetEl);
    return b && !this._owns(d.targetEl.getAttribute(b.attr)) ? !1 : d.requestId != null ? (b == null ? void 0 : b.requestId) === d.requestId : d.queryGen == null || (b == null ? void 0 : b.queryGen) == null || b.queryGen === d.queryGen;
  }, m.prototype._deliverRows = function(d, b, S, k) {
    const { targetEl: x, kind: v, offset: A, queryGen: E } = d;
    if (this._currentRead(d) && (A == null && I(x, "ashlar-" + v + ":set-loading", { loading: !1, queryGen: E }), this._currentRead(d))) {
      const w = { data: b, total: S, filtered: k, offset: A, queryGen: E };
      (v === "list" || v === "table") && typeof d.search == "string" && (w.search = d.search), I(x, "ashlar-" + v + ":set-data", w);
    }
  }, m.prototype._serveElement = function(d, b, S, k) {
    const x = this.findChildren(), v = x.store, A = this._boundQueries.get(d), E = S || A || {}, w = S ? S.queryGen : void 0, T = E.offset != null && (A == null ? void 0 : A.offset) != null && w === A.queryGen ? A.requestId : _t(), L = r.find(([, , F]) => F === b)[1];
    this._boundQueries.set(d, { ...E, queryGen: w, attr: L, requestId: T });
    const C = os(E, this._currentQuery()), q = { targetEl: d, kind: b, offset: E.offset, limit: E.limit, queryGen: w, requestId: T };
    (b === "list" || b === "table") && (q.search = C.search);
    const D = () => this._currentRead(q), O = this;
    return Promise.resolve(v == null ? void 0 : v.ready).then(() => {
      if (!D()) return;
      const F = ss(v, x.connector);
      if (b === "table" || b === "list" || b === "chart") {
        if (F === "remote") {
          I(d, "ashlar-" + b + ":set-loading", { loading: !0, queryGen: q.queryGen }), D() && I(x.connectorEl, g(x.connectorEl) + ":request-query", { query: C, meta: q });
          return;
        }
        return F !== "store" ? I(d, "ashlar-" + b + ":set-loading", { loading: !1, queryGen: q.queryGen }) : v.getAll(C).then((P) => O._deliverRows(q, P.data, (k == null ? void 0 : k.total) ?? P.total, (k == null ? void 0 : k.filtered) ?? P.filtered));
      }
      if (b === "options") {
        if (F === "remote") return I(x.connectorEl, g(x.connectorEl) + ":request-query", { query: {}, meta: q });
        if (F === "store") return v.getAll({}).then((P) => D() && I(d, "ashlar-options:set-data", { data: P.data }));
      }
      if (b === "stat") {
        let P = S == null ? void 0 : S.filters;
        if (!P) {
          const H = d.getAttribute("data-ashlar-stat-filter");
          if (H != null && H.includes(":")) {
            const U = H.split(":");
            P = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (F === "remote") return I(x.connectorEl, g(x.connectorEl) + ":request-query", { query: { filters: P }, meta: q });
        if (F === "store") return v.count(P).then((H) => D() && I(d, "ashlar-stat:set-count", { count: H }));
      }
    }).catch((F) => {
      D() && (p(q), O._reportError(b + "-query", F, { targetEl: d, kind: b }));
    });
  };
  function h(d) {
    const b = d._unsubs = [], S = (C, q, D) => {
      C.addEventListener(q, D), b.push(() => C.removeEventListener(q, D));
    };
    S(d.dom, "ashlar-data-store:request-remote-sync", (C) => {
      var D;
      d.refreshMapper();
      const q = d.findChildren();
      q.store && q.connector && I(q.connectorEl, g(q.connectorEl) + ":request-sync", { since: (D = C.detail) == null ? void 0 : D.since, meta: { op: "sync" } });
    });
    const k = (C) => typeof C == "string" || Number.isFinite(C), x = (C) => C && typeof C == "object" && !Array.isArray(C);
    S(d.dom, "ashlar-data-coordinator:request-create", ({ detail: C }) => {
      x(C == null ? void 0 : C.data) && d._fanOutCreate(d.findChildren(), C.data, C.action);
    }), S(d.dom, "ashlar-data-coordinator:request-update", ({ detail: C }) => {
      k(C == null ? void 0 : C.id) && x(C.data) && d._fanOutUpdate(d.findChildren(), C.id, C.data, C.expected_version, C.action);
    }), S(d.dom, "ashlar-data-coordinator:request-delete", ({ detail: C }) => {
      k(C == null ? void 0 : C.id) && d._fanOutDelete(d.findChildren(), C.id);
    }), S(d.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: C }) => {
      Array.isArray(C == null ? void 0 : C.ids) && C.ids.length && C.ids.every(k) && d._fanOutBulkDelete(d.findChildren(), C.ids);
    }), S(d.dom, "ashlar-api-queue:send", (C) => d._onQueueSend(C.detail || {})), S(d.dom, "ashlar-api-queue:failed", (C) => {
      var q;
      return d._reportError("queue-failed", ((q = C == null ? void 0 : C.detail) == null ? void 0 : q.error) || new Error("Queue failed"), (C == null ? void 0 : C.detail) || null);
    }), S(d.dom, "ashlar-data-store:initialized", (C) => {
      var D;
      const q = d.findChildren();
      q.store && !q.store.initializationError && q.connector && !d._noAutosync(q) && !q.store.isSyncing && (!((D = C.detail) != null && D.hasCache) || d._isStale(q)) && I(q.storeEl, "ashlar-data-store:request-force-sync");
    });
    const v = () => {
      const C = d.findChildren();
      C.store && !C.store.initializationError && C.connector && !d._noAutosync(C) && C.store.isInitialized && !C.store.isSyncing && I(C.storeEl, "ashlar-data-store:request-force-sync");
    };
    S(d.dom, "ashlar-websocket-connector:connected", v), S(document, "submit", (C) => d._onFormSubmit(C));
    const A = (C, q, D) => {
      var O;
      d._owns(C.target.getAttribute(D)) && d._serveElement(C.target, q, q === "stat" ? { filters: ((O = C.detail) == null ? void 0 : O.filters) || null } : q === "options" ? null : is(C.detail || {}), null);
    };
    S(document, "ashlar-table:request-data", (C) => A(C, "table", "data-ashlar-table-source")), S(document, "ashlar-list:request-data", (C) => A(C, "list", "data-ashlar-list-source")), S(document, "ashlar-chart:request-data", (C) => A(C, "chart", "data-ashlar-chart-source")), S(document, "ashlar-options:request-data", (C) => A(C, "options", "data-ashlar-options")), S(document, "ashlar-stat:request-count", (C) => A(C, "stat", "data-ashlar-stat"));
    const E = (C) => {
      d._mutationReceipts.resolve(C.detail), d._refreshAll(null, !1);
    }, w = (C) => {
      d._mutationReceipts.resolve(C.detail), d._deliverWrites();
    };
    S(d.dom, "ashlar-data-store:ready", E), S(d.dom, "ashlar-data-store:created", w), S(d.dom, "ashlar-data-store:updated", w), S(d.dom, "ashlar-data-store:deleted", w), S(d.dom, "ashlar-data-store:mutation-error", (C) => d._mutationReceipts.reject(C.detail)), S(d.dom, "ashlar-data-store:synced", (C) => {
      var q;
      (q = C.detail) != null && q.changed && d._refreshAll(C.detail.meta, !1);
    }), S(d.dom, "ashlar-search:change", (C) => {
      var D;
      C.preventDefault();
      const q = ((D = C.detail) == null ? void 0 : D.term) != null ? C.detail.term : "";
      q !== (d.dom.getAttribute(a) || "") && d.dom.setAttribute(a, q);
    }), S(d.dom, "ashlar-filter:change", (C) => {
      var U;
      C.preventDefault();
      const q = (U = C.detail) == null ? void 0 : U.key;
      if (!q) return;
      const D = (C.detail.values || []).slice(), O = d._currentQuery().filters, F = O[q];
      if (F ? F.length === D.length && F.every((W, J) => W === D[J]) : !D.length) return;
      D.length ? O[q] = D : delete O[q];
      const P = new URLSearchParams();
      Object.keys(O).forEach((W) => O[W].forEach((J) => P.append(W, J)));
      const H = P.toString();
      H ? d.dom.setAttribute(o, H) : d.dom.removeAttribute(o);
    }), S(d.dom, "ashlar-sort:change", (C) => {
      var P, H;
      C.preventDefault();
      const q = (P = C.detail) == null ? void 0 : P.field, D = (H = C.detail) == null ? void 0 : H.direction, O = q && D && D !== "none" ? { field: q, direction: D } : null, F = d._currentQuery().sort;
      !F && !O || F && O && F.field === O.field && F.direction === O.direction || (O ? (d.dom.setAttribute(l, O.field), d.dom.setAttribute(i, O.direction)) : (d.dom.removeAttribute(l), d.dom.removeAttribute(i)));
    });
    const y = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), T = d.findChildren().connectorEl;
    if (T) {
      const C = g(T);
      y.add(C), S(d.dom, C + ":connected", v);
    }
    const L = () => {
      const C = d.findChildren().store;
      (!C || C.initializationError) && d._refreshAll(null, !1);
    };
    y.forEach((C) => {
      S(d.dom, C + ":fetched", (q) => d._reconcileServerFetch(q.detail).catch((D) => {
        var F;
        const O = (F = q.detail) == null ? void 0 : F.meta;
        if (O != null && O.kind) {
          if (!d._currentRead(O)) return;
          p(O);
        }
        d._reportError("connector-fetch", D, O);
      })), S(d.dom, C + ":created", (q) => d._reconcileServerMutation("create", q.detail)), S(d.dom, C + ":updated", (q) => d._reconcileServerMutation("update", q.detail)), S(d.dom, C + ":deleted", (q) => d._reconcileServerMutation("ack", q.detail)), S(d.dom, C + ":bulk-deleted", (q) => d._reconcileServerMutation("ack", q.detail)), S(d.dom, C + ":created", L), S(d.dom, C + ":updated", L), S(d.dom, C + ":deleted", L), S(d.dom, C + ":bulk-deleted", L), S(d.dom, C + ":error", (q) => d._reconcileServerMutation("error", q.detail));
    });
  }
  m.prototype._onQueueSend = function(d) {
    this.refreshMapper();
    const b = this.findChildren();
    if (!b.connector || !b.queue) return;
    const S = d.meta || {}, k = g(b.connectorEl), x = d.idempotencyKey || d.entryId, v = {
      create: () => I(b.connectorEl, k + ":request-create", { data: d.payload, url: S.action || null, idempotencyKey: x, meta: { entryId: d.entryId, queued: !0, op: "create", tempId: S.tempId } }),
      update: () => I(b.connectorEl, k + ":request-update", { id: d.targetId, data: d.payload, expected_version: d.expectedVersion, url: S.action || null, idempotencyKey: x, meta: { entryId: d.entryId, queued: !0, op: "update", id: d.targetId } }),
      delete: () => I(b.connectorEl, k + ":request-delete", { id: d.targetId, idempotencyKey: x, meta: { entryId: d.entryId, queued: !0, op: "delete", id: d.targetId } }),
      "bulk-delete": () => {
        var A;
        return I(b.connectorEl, k + ":request-bulk-delete", { ids: ((A = d.payload) == null ? void 0 : A.ids) || [], idempotencyKey: x, meta: { entryId: d.entryId, queued: !0, op: "bulk-delete", bulkKey: S.bulkKey } });
      }
    };
    v[d.op] && v[d.op]();
  }, m.prototype._onFormSubmit = function(d) {
    const b = d.target;
    if (d.defaultPrevented) return;
    const S = b.hasAttribute(n) ? b.getAttribute(n) : null;
    if (S === null || (S ? !this._owns(S) : b.closest("[" + t + "]") !== this.dom)) return;
    const k = lr(b);
    if (k !== "POST" && k !== "PUT" && k !== "PATCH") return;
    d.preventDefault();
    const x = un(b);
    delete x._method, delete x._token;
    const v = x.id, A = x.expected_version, E = b.getAttribute("action") || "", w = this.findChildren();
    delete x.id, delete x.expected_version, k === "POST" ? this._fanOutCreate(w, x, E) : this._fanOutUpdate(w, v, x, A, E);
  };
  function p({ targetEl: d, kind: b, offset: S, queryGen: k }) {
    b !== "table" && b !== "list" && b !== "chart" || (S != null && I(d, "ashlar-" + b + ":page-failed", { offset: S, queryGen: k }), I(d, "ashlar-" + b + ":set-loading", { loading: !1, queryGen: k }));
  }
  m.prototype._reconcileServerFetch = async function(d) {
    if (!d) return;
    const b = d.meta || {}, S = this.findChildren(), k = d.data;
    if (b.kind && !this._currentRead(b)) return;
    this.refreshMapper();
    const x = Array.isArray(k) ? k : (k == null ? void 0 : k.data) || [];
    if (!Array.isArray(x)) return;
    const v = Array.isArray(k == null ? void 0 : k.deleted) ? k.deleted : [], A = Array.isArray(k) ? Math.floor(Date.now() / 1e3) : (k == null ? void 0 : k.synced_at) ?? (k == null ? void 0 : k.since) ?? Math.floor(Date.now() / 1e3), E = x.map((q) => this.mapper.ingress(q)), w = !S.store || S.store.initializationError;
    if (w && !b.kind) return;
    if (!b.kind) return I(S.storeEl, "ashlar-data-store:request-apply-sync", {
      records: E,
      deletedIds: v,
      syncedAt: A,
      meta: { total: d.total, filtered: d.filtered }
    });
    const { targetEl: y, kind: T } = b;
    let L = E;
    w || I(S.storeEl, "ashlar-data-store:request-apply-query", {
      records: E,
      meta: { total: d.total },
      respondWith: (q) => {
        L = q;
      }
    });
    const C = await L;
    if (this._currentRead(b))
      if (T === "table" || T === "list" || T === "chart")
        this._deliverRows({ ...b, offset: d.offset ?? b.offset }, C, d.total ?? C.length, d.filtered ?? C.length);
      else if (T === "options") {
        const q = w ? C : (await S.store.getAll({})).data;
        this._currentRead(b) && I(y, "ashlar-options:set-data", { data: q });
      } else T === "stat" && I(y, "ashlar-stat:set-count", { count: d.filtered ?? d.total ?? E.length });
  }, m.prototype._reconcileServerMutation = function(d, b) {
    var x;
    if (!b) return;
    const S = this.findChildren(), k = b.meta || {};
    if (d === "create") {
      if (!b.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), k);
      const v = this.mapper.ingress(b.record);
      (S.storeEl ? this._requestStoreMutation(S, "update", { id: k.tempId, data: v }) : Promise.resolve()).then(() => {
        !this._destroyed && k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:resolve-create", { entryId: k.entryId, oldKey: k.tempId, newId: v.id });
      }).catch((A) => this._reportError("create-reconcile", A, k));
    } else if (d === "update") {
      const v = b.record ? this.mapper.ingress(b.record) : null;
      (S.storeEl && v ? this._requestStoreMutation(S, "update", { id: k.id, data: v }) : Promise.resolve()).then(() => {
        !this._destroyed && k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: k.entryId });
      }).catch((A) => this._reportError("update-reconcile", A, k));
    } else if (d === "ack")
      k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: k.entryId });
    else if (d === "error") {
      const v = b.status || ((x = b.error) == null ? void 0 : x.status) || 0;
      if (k.kind)
        return this._currentRead(k) ? (p(k), this._reportError("connector-error", b.error || b, k)) : void 0;
      k.queued && S.queue && I(S.queueEl, "ashlar-api-queue:nack", { entryId: k.entryId, reason: v === 401 || v === 419 ? "auth" : v === 0 || v >= 500 ? "retry" : "drop" }), S.storeEl && (I(S.storeEl, "ashlar-data-store:request-sync-failed", { error: b.error || b, status: v }), k.queued || (k.op === "update" && k.snapshot ? I(S.storeEl, "ashlar-data-store:request-update", { id: k.id, data: k.snapshot }) : k.op === "create" && k.tempId ? I(S.storeEl, "ashlar-data-store:request-delete", { id: k.tempId }) : k.op === "delete" && k.snapshot && I(S.storeEl, "ashlar-data-store:request-create", { tempId: k.id, data: k.snapshot }))), this._reportError("connector-error", b.error || b, k);
    }
  }, m.prototype.destroy = function() {
    var d;
    if (this.dom[e]) {
      for (this._destroyed = !0; (d = this._unsubs) != null && d.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function _(d, b) {
    const S = d[e];
    if (S) {
      if (b === "data-ashlar-data-coordinator-mapper") S.refreshMapper();
      else if (b === a || b === o || b === l || b === i) {
        if (b === a) {
          const k = d.getAttribute(a) || "";
          d.hasAttribute("data-ashlar-search") && d.getAttribute("data-ashlar-search") !== k && d.setAttribute("data-ashlar-search", k);
        }
        S._queueQueryRefresh();
      }
    }
  }
  const f = K(t, e, m, "ashlar-data-coordinator", {
    attributes: c
  });
  f.init = f;
})();
const cs = "ashlar_api_queue", ds = 2, Z = "outbox", lt = "_queue_meta";
function ft(t, e) {
  return t.error || new Error(e);
}
function Kt(t, e) {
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
function hs(t, e, n, a) {
  const o = /* @__PURE__ */ new Map(), l = [], i = [];
  for (const c of t || [])
    o.has(c.chainKey) || o.set(c.chainKey, []), o.get(c.chainKey).push(c);
  return o.forEach((c, s) => {
    c.sort((u, g) => u.seq - g.seq);
    const r = c[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > a) {
        i.push({ chainKey: s, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > a) {
        i.push({ chainKey: s, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = a + n, r.updatedAt = a, l.push(r);
    }
  }), { entries: l, wakeups: i };
}
function fs(t, e, n, a, o) {
  const l = [], i = [];
  for (const c of t || []) {
    if (c.entryId === e) {
      i.push(c.entryId);
      continue;
    }
    c.chainKey === n && (c.chainKey = a, c.targetId === n && (c.targetId = a), c.meta && c.meta.id === n && (c.meta.id = a), c.meta && typeof c.meta.action == "string" && (c.meta.action = us(c.meta.action, n, a)), c.updatedAt = o, l.push(c));
  }
  return { changed: l, deleted: i };
}
class ps {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || cs, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, ds);
      a.onupgradeneeded = (o) => {
        const l = o.target.result;
        let i;
        l.objectStoreNames.contains(Z) ? i = o.target.transaction.objectStore(Z) : i = l.createObjectStore(Z, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), l.objectStoreNames.contains(lt) || l.createObjectStore(lt, { keyPath: "key" });
      }, a.onerror = () => n(ft(a, "Queue database open failed")), a.onsuccess = (o) => {
        this._db = o.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const a = this.indexedDB.deleteDatabase(this.dbName);
      a.onsuccess = () => e(), a.onerror = () => n(ft(a, "Queue database delete failed")), a.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(Z, "readonly").objectStore(Z).index("by_scope_seq").getAll(Kt(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => o(ft(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((o, l) => {
      const i = a.transaction([lt, Z], "readwrite"), c = i.objectStore(lt), s = i.objectStore(Z), r = nr(e);
      let u = null;
      const g = (h) => {
        const p = h + 1;
        u = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: p,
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
        }, c.put({ key: r, value: p }), s.put(u);
      }, m = c.get(r);
      m.onerror = () => l(ft(m, "Queue sequence read failed")), m.onsuccess = () => {
        const h = m.result;
        if (h && typeof h.value == "number") {
          g(h.value);
          return;
        }
        const p = s.index("by_scope_seq").getAll(Kt(this.keyRange, e));
        p.onerror = () => l(ft(p, "Queue sequence migration failed")), p.onsuccess = () => {
          const _ = (p.result || []).reduce((f, d) => Math.max(f, d.seq || 0), 0);
          g(_);
        };
      }, i.oncomplete = () => o(u), i.onerror = () => l(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => l(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((o) => o ? new Promise((l, i) => {
      const c = o.transaction(Z, "readwrite"), s = c.objectStore(Z), r = s.index("by_scope_seq").getAll(Kt(this.keyRange, e)), u = this.now();
      let g = { entries: [], wakeups: [] };
      r.onerror = () => i(ft(r, "Queue claim read failed")), r.onsuccess = () => {
        g = hs(r.result || [], n, a, u);
        for (const m of g.entries) s.put(m);
      }, c.oncomplete = () => l(g), c.onerror = () => i(c.error || new Error("Queue claim transaction failed")), c.onabort = () => i(c.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, o) => (o.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, o) {
    o = o || {};
    const l = o.maxAttempts || 8, i = o.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((c) => c ? new Promise((s, r) => {
      const u = c.transaction([Z, lt], "readwrite"), g = u.objectStore(Z), m = u.objectStore(lt), h = g.get(n);
      let p = null;
      h.onerror = () => r(ft(h, "Queue nack read failed")), h.onsuccess = () => {
        const _ = h.result;
        if (!(!_ || _.scope !== e)) {
          if (a === "drop") {
            g.delete(_.entryId), p = { status: "dropped", entry: _ };
            return;
          }
          if (rr(_), _.updatedAt = this.now(), a === "auth") {
            _.status = "pending", g.put(_), m.put({ key: _e(e), value: "auth" }), p = { status: "auth", entry: _ };
            return;
          }
          if (a === "retry") {
            if (_.attempts = (_.attempts || 0) + 1, _.attempts >= l) {
              _.status = "failed", _.nextAttemptAt = 0, g.put(_), p = { status: "failed", entry: _ };
              return;
            }
            const f = i[Math.min(_.attempts - 1, i.length - 1)];
            _.status = "pending", _.nextAttemptAt = this.now() + f, g.put(_), p = { status: "retry", entry: _, delay: f };
          }
        }
      }, u.oncomplete = () => s(p), u.onerror = () => r(u.error || new Error("Queue nack transaction failed")), u.onabort = () => r(u.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, o) {
    return this._remapTransaction(e, n, a, o);
  }
  _remapTransaction(e, n, a, o) {
    return this.open().then((l) => l ? new Promise((i, c) => {
      const s = l.transaction(Z, "readwrite"), r = s.objectStore(Z), u = r.index("by_scope_seq").getAll(Kt(this.keyRange, e));
      let g = { changed: [], deleted: [] };
      u.onerror = () => c(ft(u, "Queue remap read failed")), u.onsuccess = () => {
        g = fs(u.result || [], n, a, o, this.now());
        for (const m of g.deleted) r.delete(m);
        for (const m of g.changed) r.put(m);
      }, s.oncomplete = () => i(g.changed), s.onerror = () => c(s.error || new Error("Queue remap transaction failed")), s.onabort = () => c(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const l = n.transaction(Z, "readwrite"), i = l.objectStore(Z), c = i.index("by_scope_seq").getAll(Kt(this.keyRange, e));
      let s = 0;
      c.onerror = () => o(ft(c, "Queue failed-entry read failed")), c.onsuccess = () => {
        for (const r of c.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), rr(r), i.put(r), s++);
      }, l.oncomplete = () => a(s), l.onerror = () => o(l.error || new Error("Queue failed-entry reset failed")), l.onabort = () => o(l.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(lt, "readonly").objectStore(lt).get(_e(e));
      i.onsuccess = () => {
        const c = i.result ? i.result.value : !1;
        a(c || !1);
      }, i.onerror = () => o(ft(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((o, l) => {
          const i = a.transaction(lt, "readwrite"), c = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(lt).put({ key: _e(e), value: c }), i.oncomplete = () => o(), i.onerror = () => l(i.error || new Error("Queue pause-state write failed")), i.onabort = () => l(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, o) => {
          const l = n.transaction([Z, lt], "readwrite"), c = l.objectStore(Z).index("by_scope_seq").openCursor(Kt(this.keyRange, e));
          c.onsuccess = (s) => {
            const r = s.target.result;
            r && (r.delete(), r.continue());
          }, c.onerror = () => o(ft(c, "Queue clear failed")), l.objectStore(lt).delete(nr(e)), l.objectStore(lt).delete(_e(e)), l.oncomplete = () => a(), l.onerror = () => o(l.error || new Error("Queue clear transaction failed")), l.onabort = () => o(l.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((o) => o ? new Promise((l, i) => {
      const c = o.transaction(Z, "readwrite"), s = c.objectStore(Z), r = s.get(n);
      let u = null;
      r.onerror = () => i(ft(r, "Queue entry read failed")), r.onsuccess = () => {
        const g = r.result;
        !g || g.scope !== e || (u = a(g, s));
      }, c.oncomplete = () => l(u), c.onerror = () => i(c.error || new Error("Queue entry transaction failed")), c.onabort = () => i(c.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, o = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function l(r) {
    const u = r[e];
    u && u._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: l, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, c = new ps({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: _t
  });
  function s(r) {
    this.dom = r, r[e] = this;
    const u = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (u ? u.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = _t(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const g = this;
    return c.open().then((m) => m ? c.getPaused(g.scope) : (console.warn("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((m) => {
      if (g._paused = !!m, g._paused) {
        const h = typeof m == "string" ? m : "auth";
        I(g.dom, "ashlar-api-queue:paused", { reason: h, restored: !0 });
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
    return c.allForScope(r.scope).then((u) => (I(r.dom, "ashlar-api-queue:pending-count", { count: u.length, scope: r.scope }), u.length === 0 && I(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), u));
  }, s.prototype._clearTimer = function(r) {
    const u = this._timers.get(r);
    u && (clearTimeout(u), this._timers.delete(r));
  }, s.prototype._scheduleTimer = function(r, u) {
    const g = Math.max(0, u), m = this._timers.get(r);
    m && clearTimeout(m);
    const h = this, p = setTimeout(() => {
      h._timers.delete(r), h._drain();
    }, g);
    this._timers.set(r, p);
  }, s.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = c.claimReady(r.scope, r._workerId, o).then((u) => {
      for (const g of u.wakeups)
        r._scheduleTimer(g.chainKey, g.at - Date.now());
      for (const g of u.entries)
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
    }).catch((u) => {
      console.error("[ashlar-api-queue] Drain failed:", u), I(r.dom, "ashlar-api-queue:error", { operation: "drain", error: u });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, s.prototype._onEnqueue = function(r) {
    const u = this;
    return c.enqueue(u.scope, r.detail || {}).then((g) => {
      if (g)
        return u._emitPendingCount().then((m) => (I(u.dom, "ashlar-api-queue:enqueued", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          count: m.length
        }), u._drain()));
    }).catch((g) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "enqueue", error: g });
    });
  }, s.prototype._onAck = function(r) {
    const u = this, g = r.detail || {};
    return c.ack(u.scope, g.entryId).then(() => u._emitPendingCount()).then(() => u._drain()).catch((m) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "ack", entryId: g.entryId, error: m });
    });
  }, s.prototype._onNack = function(r) {
    const u = this, g = r.detail || {};
    return c.nack(u.scope, g.entryId, g.reason, {
      maxAttempts: a,
      backoff: n
    }).then((m) => {
      if (m)
        return m.status === "failed" ? I(u.dom, "ashlar-api-queue:failed", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey,
          attempts: m.entry.attempts
        }) : m.status === "retry" ? u._scheduleTimer(m.entry.chainKey, m.delay) : m.status === "auth" && (u._paused = !0, I(u.dom, "ashlar-api-queue:paused", { reason: "auth" }), I(u.dom, "ashlar-api-queue:auth-required", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey
        })), u._emitPendingCount().then(() => {
          if (m.status === "dropped") return u._drain();
        });
    }).catch((m) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "nack", entryId: g.entryId, error: m });
    });
  }, s.prototype._onRemap = function(r) {
    const u = this, g = r.detail || {};
    return c.remap(u.scope, g.oldKey, g.newId).catch((m) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "remap", error: m });
    });
  }, s.prototype._onResolveCreate = function(r) {
    const u = this, g = r.detail || {};
    return c.resolveCreate(u.scope, g.entryId, g.oldKey, g.newId).then(() => u._emitPendingCount()).then(() => u._drain()).catch((m) => {
      I(u.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: g.entryId,
        error: m
      });
    });
  }, s.prototype._onResume = function() {
    const r = this;
    return c.setPaused(r.scope, !1).then(() => (r._paused = !1, I(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "resume", error: u });
    });
  }, s.prototype._onPause = function() {
    const r = this;
    return c.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, I(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "pause", error: u });
    });
  }, s.prototype._onDrain = function() {
    const r = this;
    return c.resetFailed(r.scope).then(() => {
      const u = r._drainPromise;
      return u ? u.then(() => r._drain()) : r._drain();
    }).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: u });
    });
  }, s.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((u) => clearTimeout(u)), r._timers.clear(), c.clear(r.scope).then(() => {
      r._paused = !1, I(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), I(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "clear", error: u });
    });
  }, s.prototype._bindEvents = function() {
    const r = this;
    r._handlers = {
      enqueue: (u) => r._onEnqueue(u),
      ack: (u) => r._onAck(u),
      nack: (u) => r._onNack(u),
      remap: (u) => r._onRemap(u),
      resolveCreate: (u) => r._onResolveCreate(u),
      resume: () => r._onResume(),
      pause: () => r._onPause(),
      drain: () => r._onDrain(),
      clear: () => r._onClear()
    }, r.dom.addEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.addEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.addEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.addEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.addEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.addEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.addEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.addEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.addEventListener("ashlar-api-queue:request-clear", r._handlers.clear);
  }, s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((u) => clearTimeout(u)), r._timers.clear(), delete r.dom[e];
  }, K(t, e, s, "ashlar-api-queue", {
    attributes: i
  });
})();
function ha(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function zt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function ms(t, e, n) {
  const a = ha(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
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
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", o = e.yField || "value", l = e.includeZero !== !1, i = ms(e.padding, n.width, n.height), c = Array.isArray(t) ? t : [], s = [];
  for (let k = 0; k < c.length; k++) {
    const x = c[k] || {}, v = ha(x[o]);
    v !== null && s.push({
      record: x,
      sourceIndex: k,
      label: x[a] == null ? String(k + 1) : String(x[a]),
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
      baselineY: n.y + n.height - i
    };
  let r = s[0].value, u = s[0].value;
  for (let k = 1; k < s.length; k++)
    s[k].value < r && (r = s[k].value), s[k].value > u && (u = s[k].value);
  let g = r, m = u;
  l && (g = Math.min(0, g), m = Math.max(0, m)), g === m && (m === 0 ? m = 1 : m > 0 ? g = 0 : m = 0);
  const h = Math.max(1, n.width - i * 2), p = Math.max(1, n.height - i * 2), _ = m - g, f = n.y + n.height - i - (0 - g) / _ * p, d = [];
  for (let k = 0; k < s.length; k++) {
    const x = s[k], v = s.length === 1 ? 0.5 : k / (s.length - 1), A = n.x + i + v * h, E = n.y + n.height - i - (x.value - g) / _ * p;
    d.push({
      record: x.record,
      sourceIndex: x.sourceIndex,
      label: x.label,
      value: x.value,
      x: A,
      y: E,
      pointString: zt(A) + "," + zt(E)
    });
  }
  const b = d.map((k) => k.pointString).join(" ");
  let S = "";
  if (d.length > 0) {
    const k = d[0], x = d[d.length - 1], v = zt(k.x) + "," + zt(f), A = zt(x.x) + "," + zt(f);
    S = v + " " + b + " " + A;
  }
  return {
    points: d,
    linePoints: b,
    areaPoints: S,
    count: d.length,
    min: r,
    max: u,
    domainMin: g,
    domainMax: m,
    baselineY: f
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const u = r[e];
    u && u.requestData();
  }
  function o(r) {
    const u = r[e];
    u && u._render();
  }
  const l = {
    "data-ashlar-chart": { prop: "name", type: "string", read: G, fallback: "", effect: o, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: o, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: o, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: o, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: o, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: o, description: "Forces Y axis scale to start at zero" }
  }, i = Q(l);
  function c(r, u) {
    r && (r.textContent = u);
  }
  function s(r) {
    this.dom = r, $(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const u = this;
    return this._onSetData = function(g) {
      const m = g.detail || {};
      u._data = Array.isArray(m.data) ? m.data : [], u.isLoaded = !0, u._setLoading(!1), u._render();
    }, this._onSetLoading = function(g) {
      u._setLoading(!!(g.detail && g.detail.loading));
    }, this._onRefresh = function() {
      u.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), u = r === null ? NaN : Number(r), g = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(u) && u >= 0 ? u : 16,
      type: g === "area" || g === "polygon" ? "area" : "line",
      viewBox: this.plot && gs(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, s.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const u = this.name + "-label", g = '[data-ashlar-template="' + u + '"]';
    if (!this.dom.querySelector(g) && !document.querySelector(g)) return;
    const m = at(this.dom, u, "ashlar-chart");
    if (!m) return;
    const h = X(this.dom);
    for (const p of r.points) {
      const _ = m.cloneNode(!0);
      mn(_, {
        label: p.label,
        value: rt(p.value, h)
      }), this.labels.appendChild(_);
    }
  }, s.prototype._render = function() {
    const r = this._readOptions(), u = bs(this._data, r);
    this.model = u, this.line && (this.line.setAttribute("points", u.linePoints), this.line.toggleAttribute("hidden", u.count === 0)), this.area && (this.area.setAttribute("points", u.areaPoints), this.area.toggleAttribute("hidden", u.count === 0 || r.type !== "area"));
    const g = u.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", g), this.empty && this.empty.toggleAttribute("hidden", !g);
    const m = X(this.dom);
    c(this.minimum, rt(u.min, m)), c(this.maximum, rt(u.max, m)), c(this.count, rt(u.count, m)), this._renderLabels(u), I(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: u.count,
      min: u.min,
      max: u.max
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
    attributes: l
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: G, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: G, fallback: "name", description: "Field name used for option visible label text" }
  }, a = Q(n);
  function o(l) {
    this.dom = l, $(this, l, a);
    const i = this;
    return this._onSetData = function(c) {
      c.detail && i._rebuild(c.detail.data || []);
    }, l.addEventListener("ashlar-options:set-data", this._onSetData), I(l, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  o.prototype._rebuild = function(l) {
    const i = this.dom, c = this._valueField, s = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, u = i.querySelectorAll("option");
    for (let m = u.length - 1; m >= 0; m--)
      u[m].value !== "" && i.removeChild(u[m]);
    for (let m = 0; m < l.length; m++) {
      const h = l[m], p = document.createElement("option");
      p.value = String(h[c]), p.textContent = h[s] != null ? h[s] : "", i.appendChild(p);
    }
    const g = i.options;
    for (let m = 0; m < g.length; m++)
      if (g[m].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, K(t, e, o, "ashlar-options", {
    attributes: n
  });
})();
function ys(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const o = {};
  return o[n] = [a], o;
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
  }, a = Q(n);
  function o(l) {
    return this.dom = l, $(this, l, a), this._onSetCount = function(i) {
      l.textContent = ws(i.detail && i.detail.count), l.classList.remove("is-loading");
    }, l.addEventListener("ashlar-stat:set-count", this._onSetCount), I(l, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: ys(this._filterRaw)
    }), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, K(t, e, o, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  let l = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), c = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), s = "ashlar_icon:", r = "ashlar_icon:v", u = "1";
  function g() {
    try {
      if (localStorage.getItem(r) !== u) {
        for (let b = localStorage.length - 1; b >= 0; b--) {
          const S = localStorage.key(b);
          S && S.indexOf(s) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, u);
      }
    } catch {
    }
  }
  g();
  function m() {
    return l || (l = document.getElementById(t), l || (l = document.createElementNS("http://www.w3.org/2000/svg", "svg"), l.id = t, l.setAttribute("hidden", ""), l.setAttribute("aria-hidden", "true"), l.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(l, document.body.firstChild))), l;
  }
  function h(b) {
    return b.indexOf(n) === 0 ? c + "/" + b.slice(n.length) + ".svg" : i + "/" + b.slice(e.length) + ".svg";
  }
  function p(b, S) {
    const k = S.match(/viewBox="([^"]+)"/), x = k ? k[1] : "0 0 24 24", v = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), A = v ? v[1].trim() : "", E = S.match(/<svg([^>]*)>/i), w = E ? E[1] : "", y = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    y.id = b, y.setAttribute("viewBox", x), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(T) {
      const L = w.match(new RegExp(T + '="([^"]*)"'));
      L && y.setAttribute(T, L[1]);
    }), y.innerHTML = A, m().querySelector("defs").appendChild(y);
  }
  function _(b) {
    if (a.has(b) || o.has(b)) return;
    if (b.indexOf(n) === 0 && !c) {
      console.warn("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", b);
      return;
    }
    const S = b.slice(1);
    try {
      const x = localStorage.getItem(s + S);
      if (x) {
        p(S, x), a.add(b);
        return;
      }
    } catch {
    }
    o.add(b);
    const k = h(b);
    fetch(k).then(function(x) {
      if (!x.ok) throw new Error(x.status);
      return x.text();
    }).then(function(x) {
      p(S, x), a.add(b), o.delete(b);
      try {
        localStorage.setItem(s + S, x);
      } catch {
      }
    }).catch(function(x) {
      console.error("[ashlar-icon] Fetch failed for:", S, x), o.delete(b);
    });
  }
  function f(b) {
    const S = 'use[href^="' + e + '"], use[href^="' + n + '"]', k = b.querySelectorAll ? b.querySelectorAll(S) : [];
    if (b.matches && b.matches(S)) {
      const x = b.getAttribute("href");
      x && _(x);
    }
    Array.prototype.forEach.call(k, function(x) {
      const v = x.getAttribute("href");
      v && _(v);
    });
  }
  function d() {
    f(document), wt(function() {
      Le({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(b) {
          f(b);
        }
      }), Qt(["href"], function(b) {
        if ((b.tagName ? b.tagName.toLowerCase() : "") === "use") {
          const k = b.getAttribute("href");
          k && (k.indexOf(e) === 0 || k.indexOf(n) === 0) && _(k);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", d) : d();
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
function vs(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let a = 0; a <= e.length; a++) n[a] = [a];
  for (let a = 0; a <= t.length; a++) n[0][a] = a;
  for (let a = 1; a <= e.length; a++)
    for (let o = 1; o <= t.length; o++)
      e.charAt(a - 1) === t.charAt(o - 1) ? n[a][o] = n[a - 1][o - 1] : n[a][o] = Math.min(
        n[a - 1][o - 1] + 1,
        n[a][o - 1] + 1,
        n[a - 1][o] + 1
      );
  return n[e.length][t.length];
}
function As(t, e = kn) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const o = Math.max(3, Math.floor(t.length * 0.4));
  for (const l of e) {
    if (Math.abs(t.length - l.length) > 3 || Math.abs(t.length - l.length) >= a) continue;
    const i = vs(t, l);
    i < a && (a = i, n = l);
  }
  return a <= o ? n : null;
}
function fa(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Es(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let l = 0; l < o.length; l++) {
    const i = o[l];
    if (i.attributes)
      for (let c = 0; c < i.attributes.length; c++) {
        const s = i.attributes[c];
        if (s.name.startsWith("data-ashlar-") && s.name.endsWith("-for")) {
          const r = (s.value || "").trim();
          if (!r) {
            a.push({
              type: "id-empty",
              element: i,
              attribute: s.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${i.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          e.getElementById(r) || e.querySelector("#" + fa(r)) || a.push({
            type: "id-unresolved",
            element: i,
            attribute: s.name,
            targetId: r,
            message: `[ashlar-debug] Unresolved ID reference: <${i.tagName.toLowerCase()} ${s.name}="${r}"> targets "#${r}", but no element with id="${r}" exists in the document.`
          });
        }
      }
  }
  return a;
}
function Ss(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let l = 0; l < o.length; l++) {
    const i = o[l];
    if (i.attributes)
      for (let c = 0; c < i.attributes.length; c++) {
        const s = i.attributes[c];
        if (s.name.startsWith("data-ashlar-") && (s.name.endsWith("-source") || s.name.endsWith("-store")) && s.name !== "data-ashlar-data-store") {
          const u = (s.value || "").trim();
          if (!u) {
            a.push({
              type: "store-empty",
              element: i,
              attribute: s.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${i.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          const g = fa(u), m = e.querySelector(`[data-ashlar-data-store="${g}"], [data-ashlar-store="${g}"]`), h = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(u);
          !m && !h && a.push({
            type: "store-unresolved",
            element: i,
            attribute: s.name,
            storeName: u,
            message: `[ashlar-debug] Unresolved store reference: <${i.tagName.toLowerCase()} ${s.name}="${u}"> targets store "${u}", but no [data-ashlar-data-store="${u}"] exists in the document.`
          });
        }
      }
  }
  return a;
}
function Ts(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const o = /* @__PURE__ */ new Map();
  for (let l = 0; l < a.length; l++) {
    const i = a[l], c = (i.getAttribute("data-ashlar-data-store") || "").trim();
    c && (o.has(c) || o.set(c, []), o.get(c).push(i));
  }
  for (const [l, i] of o.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: l,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${l}". Store names must be unique across the document.`
    });
  return n;
}
function ks(t = typeof document < "u" ? document : null, e = kn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let l = 0; l < o.length; l++) {
    const i = o[l];
    if (i.attributes)
      for (let c = 0; c < i.attributes.length; c++) {
        const s = i.attributes[c];
        if (!s.name.startsWith("data-ashlar-") || e.has(s.name)) continue;
        const r = As(s.name, e);
        a.push({
          type: "attribute-unknown",
          element: i,
          attribute: s.name,
          suggestion: r,
          message: `[ashlar-debug] Unknown attribute "${s.name}" on <${i.tagName.toLowerCase()}>.${r ? ` Did you mean "${r}"?` : ""}`
        });
      }
  }
  return a;
}
function on(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || kn, a = Es(t), o = Ss(t), l = Ts(t), i = ks(t, n), c = [
    ...a,
    ...o,
    ...l,
    ...i
  ];
  if (!e.silent)
    for (let s = 0; s < c.length; s++)
      console.warn(c[s].message);
  return {
    idIssues: a,
    storeIssues: o,
    uniquenessIssues: l,
    spellingIssues: i,
    total: c.length
  };
}
let We = null;
function be(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !cn()) return;
  clearTimeout(We);
  const a = () => {
    We = setTimeout(() => {
      We = null;
      const o = on(t);
      n && n(o);
    }, e);
  };
  if (vr() > 0) return pt(a);
  a();
}
function Cs(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Nt = [];
function Ls() {
  Nt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Nt.push(document.body);
}
function pa(t) {
  if (t === window || t === document)
    return Nt.indexOf(document.body) !== -1;
  for (let e = 0; e < Nt.length; e++)
    if (Nt[e].contains(t)) return !0;
  return !1;
}
function xs(t, e, n, a) {
  pa(n) && Cs(t, e, n, a);
}
function ln() {
  Ls(), ba(Nt.length > 0 ? xs : null, Nt.length > 0 ? pa : null);
}
function ar() {
  ln();
}
function qs() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, wt(function() {
    ln(), Qt(["data-ashlar-debug"], ln);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  qs();
  function a(l) {
    return this.dom = l, be(l), ar(), this;
  }
  a.prototype.verify = function(l, i) {
    return on(l || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], ar();
  };
  const o = K(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (l) => be(l),
    onSubtreeChange: (l) => be(l)
  });
  o.verify = function(l, i) {
    return on(l || document, i);
  }, o.schedule = function(l, i, c) {
    return be(l || document, i, c);
  };
})();
