function ri() {
  return typeof window > "u" ? !1 : window.lnDebug === !0 ? !0 : !!(window.lnCore && window.lnCore._debugSink);
}
function an() {
  return ri() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ln-debug") || document.body.querySelector("[data-ln-debug]") !== null : !1;
}
function xt(t) {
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
      if (!xt(s))
        return;
    }
    t.apply(console, e);
  };
}
function _r(t, e) {
  window.lnCore = window.lnCore || {}, window.lnCore._debugSink = t, window.lnCore._debugIsContained = e || null;
}
function br(t) {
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
function V(t, e, i) {
  const s = i || {};
  window.lnCore._debugSink && window.lnCore._debugSink("event", e, t, s);
  const u = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: s
  });
  return t.dispatchEvent(u), u;
}
function oi(t, e, i) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const s = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  s[i] = t.name, q(t.dom, e, s);
}
function zt(t, e) {
  const i = e == null ? void 0 : e.queryGen;
  return i == null ? !1 : !Number.isSafeInteger(i) || i < 0 ? !0 : t._windowed ? i !== t._cache.queryGen : i < t._queryGen ? !0 : (t._queryGen = i, !1);
}
function vt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      vt(t, e);
    }), console.warn("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function ee(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Nt(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function yr(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function ln(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function vr(t, e) {
  return !t || !document.contains(t) || ln(t) || e && typeof t[e] != "function" ? !1 : ee(t);
}
function si(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const i = e.getAttribute("href");
  return !(!i || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || i.startsWith("mailto:") || i.startsWith("tel:") || i === "#" || i.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function St(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ln-value") ? t.getAttribute("data-ln-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function ct(t, e, i) {
  if (e) {
    if (!t.has(e)) {
      const s = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: s }), s && e.classList.remove("hidden");
    }
    e.hidden = i;
  }
}
function Wt(t, e) {
  const i = t.get(e);
  i && (i.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", i.hidden), i.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function ai(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function cn(t, e) {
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
function be(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function dn(t, e) {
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
        o.checked = be(a);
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
function un(t, e, { get: i, set: s }) {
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
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.coerceBool = be, window.lnCore.populateForm = dn, window.lnCore.serializeForm = cn, window.lnCore.resolveFormMethod = ai);
function kt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, i) => i === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Xt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function li(t, e = "ln-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (i) {
    return console.error(`[${e}] Invalid headers JSON:`, i), {};
  }
}
const ci = {};
function wr(t, e) {
  ci[t] = e;
}
function Ar(t) {
  return ci[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerDataMapper = wr, window.lnCore.getDataMapper = Ar);
function X(t) {
  const e = t ? t.closest("[lang]") : null, i = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return i ? i.trim() : "en-US";
}
function Gt() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._localeObserverBound && (window.lnCore._localeObserverBound = !0, vt(function() {
    new MutationObserver(function() {
      q(document, "ln-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ln-core")));
}
const di = {};
function ui(t, e) {
  if (!t || typeof e != "object") return;
  const i = t.toLowerCase().split("-")[0];
  di[i] = e;
}
function Dt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return di[e] || null;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerLocaleFallback = ui, window.lnCore.getLocaleFallback = Dt, window.lnCore.ensureLocaleObserver = Gt);
function Er(t) {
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
function Sr(t, e, i) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, i) : t.insertBefore(e, i);
}
function At(t, e) {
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
  const a = new Uint8Array(e.length), r = o ? l : Er(l);
  for (let h = 0; h < r.length; h++) a[r[h]] = 1;
  let f = null, g = null, m = null;
  for (let h = e.length - 1; h >= 0; h--) {
    const c = e[h];
    if (c.parentNode !== t) {
      g || (g = document.createDocumentFragment()), g.insertBefore(c, g.firstChild), m = c;
      continue;
    }
    g && (t.insertBefore(g, f), g = null, f = m), !a[h] && c.nextSibling !== f && Sr(t, c, f), f = c;
  }
  g && t.insertBefore(g, f);
}
const ue = /* @__PURE__ */ new Map();
function ye(t, e) {
  let i = ue.has(t) ? ue.get(t).deref() : void 0;
  return (!i || !i.isConnected || i.getAttribute("data-ln-template") !== t) && (i = document.querySelector('[data-ln-template="' + t + '"]'), i ? ue.set(t, new WeakRef(i)) : ue.delete(t)), i ? i.content.cloneNode(!0) : (console.warn("[" + (e || "ln-core") + '] Template "' + t + '" not found'), null);
}
function rt(t, e, i) {
  if (t) {
    const s = t.querySelector('[data-ln-template="' + e + '"]');
    if (s) return s.content.cloneNode(!0);
  }
  return ye(e, i);
}
const fn = "[data-ln-fillable], [data-ln-render-key]";
function Yt(t, e) {
  const i = e.parentElement, s = i ? i.closest(fn) : null;
  return s !== null && s !== t && t.contains(s);
}
function fi(t, e) {
  const i = e === null ? "" : String(e);
  t.textContent !== i && (t.textContent = i);
}
function st(t, e) {
  if (!t || !e) return t;
  const i = t.querySelector(fn) !== null, s = t.querySelectorAll("[data-ln-field]");
  for (let d = 0; d < s.length; d++) {
    const a = s[d], r = e[a.getAttribute("data-ln-field")];
    r === void 0 || i && Yt(t, a) || fi(a, r);
  }
  const u = t.querySelectorAll("[data-ln-attr]");
  for (let d = 0; d < u.length; d++) {
    const a = u[d];
    if (i && Yt(t, a)) continue;
    const r = a.getAttribute("data-ln-attr").split(",");
    for (let f = 0; f < r.length; f++) {
      const g = r[f].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), h = e[g[1].trim()];
      if (h !== void 0)
        if (h === null)
          a.hasAttribute(m) && a.removeAttribute(m), m === "value" && "value" in a && a.value !== "" && (a.value = "");
        else {
          const c = String(h);
          a.getAttribute(m) !== c && (a.setAttribute(m, c), m === "value" && "value" in a && (a.value = c));
        }
    }
  }
  const l = t.querySelectorAll("[data-ln-show]");
  for (let d = 0; d < l.length; d++) {
    const a = l[d], r = a.getAttribute("data-ln-show");
    r in e && !(i && Yt(t, a)) && a.classList.toggle("hidden", !e[r]);
  }
  const o = t.querySelectorAll("[data-ln-class]");
  for (let d = 0; d < o.length; d++) {
    const a = o[d];
    if (i && Yt(t, a)) continue;
    const r = a.getAttribute("data-ln-class").split(",");
    for (let f = 0; f < r.length; f++) {
      const g = r[f].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), h = g[1].trim();
      h in e && a.classList.toggle(m, !!e[h]);
    }
  }
  return t;
}
function Tr(t, e) {
  t.matches && t.matches("[data-ln-form], [data-ln-fillable]") && (window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 })));
  const i = t.querySelectorAll("[data-ln-form], [data-ln-fillable]");
  for (let s = 0; s < i.length; s++)
    window.lnCore._debugSink && window.lnCore._debugSink("event", "ln-fill", i[s], e ?? null), i[s].dispatchEvent(new CustomEvent("ln-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._fillBound || (window.lnCore._fillBound = !0, document.addEventListener("ln-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ln-fillable]")))
    if (t.detail)
      st(t.target, t.detail);
    else {
      const e = t.target, i = e.querySelector(fn) !== null, s = e.querySelectorAll("[data-ln-field]");
      for (let u = 0; u < s.length; u++)
        i && Yt(e, s[u]) || fi(s[u], null);
    }
})));
function hn(t, e) {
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
const Cr = /\{\{\s*(\w+)\s*\}\}/g;
function Ln(t, e) {
  return t.replace(Cr, function(i, s) {
    const u = e[s];
    return u ?? "";
  });
}
function hi(t) {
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
function ze(t, e) {
  const i = t.texts;
  for (let u = 0; u < i.length; u++) {
    const l = i[u], o = Ln(l.raw, e);
    o !== l.last && (l.last = o, l.el ? l.el.textContent = o : l.node.nodeValue = o);
  }
  const s = t.attrs;
  for (let u = 0; u < s.length; u++) {
    const l = s[u], o = Ln(l.raw, e);
    o !== l.last && (l.last = o, l.el.setAttribute(l.name, o), l.name === "value" && "value" in l.el && (l.el.value = o));
  }
}
function ve(t, e, i, s, u) {
  const l = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  for (let a = 0; a < i.length; a++) {
    const r = i[a];
    r !== null && (l.has(r) ? o.add(r) : l.add(r));
  }
  if (!o.size || !xt(s)) return;
  const d = u ? u + ' "' + e + '"' : '"' + e + '"';
  console.warn(
    "[" + (t || "ln-core") + "] " + d + ": duplicate keys " + Array.from(o).map(function(a) {
      return JSON.stringify(a);
    }).join(", "),
    s
  );
}
const xn = "data-ln-render-key", qn = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function In(t, e) {
  const i = t.indexOf("<");
  if (i === -1) return null;
  const s = t.indexOf(">", i);
  if (s === -1) return null;
  const u = t.slice(i, s), l = e.toLowerCase();
  qn.lastIndex = 0;
  let o;
  for (; (o = qn.exec(u)) !== null; )
    if (o[1].toLowerCase() === l) {
      const d = o[2] !== void 0 ? o[2] : o[3] !== void 0 ? o[3] : o[4] !== void 0 ? o[4] : "";
      return d !== "" ? d : null;
    }
  return null;
}
function we(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && In(t.html, e) || In(t.html, "id") : null : null;
}
function jt() {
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
function kr(t, e, i, s, u, l) {
  const o = jt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const f = r.nodeType === 1 ? r.getAttribute(xn) : null;
    f !== null && o.add(f, r);
  }
  const d = [], a = [];
  for (let r = 0; r < e.length; r++) {
    const f = e[r], g = String(s(f));
    d.push(g);
    let m = o.take(g);
    if (!m) {
      const h = ye(i, l);
      if (!h || (hn(h, f), m = h.firstElementChild, !m)) continue;
      m.setAttribute(xn, g);
    }
    u(m, f, r), a.push(m);
  }
  At(t, a), ve(l || "ln-core", i, d, t, "renderList");
}
function pn(t, e) {
  const i = {}, s = t.querySelectorAll("[" + e + "]");
  for (let u = 0; u < s.length; u++)
    i[s[u].getAttribute(e)] = s[u].textContent, s[u].remove();
  return i;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.fillTemplate = hn, window.lnCore.fill = st, window.lnCore.lnFill = Tr, window.lnCore.renderList = kr);
function G(t, e, i) {
  const s = t.getAttribute(e);
  return s === null ? i : s;
}
function Vt(t, e, i) {
  const s = parseInt(t.getAttribute(e), 10);
  return isNaN(s) ? i : s;
}
function qt(t, e, i = !1) {
  const s = t.getAttribute(e);
  if (s === null) return !!i;
  const u = s.trim().toLowerCase();
  return !(u === "false" || u === "0");
}
function mn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((i) => i.trim()).filter(Boolean);
}
const Re = /* @__PURE__ */ new Map();
function pi(t, e) {
  const i = (t ? t.join("|") : "") + "::" + e;
  if (Re.has(i)) return Re.get(i);
  const s = new Set(t || []), u = function(l, o) {
    const d = l.getAttribute(o);
    return d !== null && s.has(d) ? d : e;
  };
  return Re.set(i, u), u;
}
function mi(t, e, i) {
  const s = parseFloat(t.getAttribute(e));
  return isNaN(s) ? i : s;
}
function gn(t, e, i) {
  const s = t.getAttribute(e);
  if (!s) return i;
  try {
    return JSON.parse(s);
  } catch {
    return i;
  }
}
function gi(t, e, i, s, u) {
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
          u = pi(s.values, s.fallback);
          break;
        case "integer":
          u = Vt;
          break;
        case "float":
          u = mi;
          break;
        case "boolean":
          u = qt;
          break;
        case "list":
          u = mn;
          break;
        case "json":
          u = gn;
          break;
        case "string":
        default:
          u = G;
          break;
      }
    u || (u = G), e[s.prop] = [u, i, s.fallback];
  }
  return e;
}
function Lr(t) {
  const e = {};
  for (const i in t) {
    const s = t[i];
    s && s.effect && (e[i] = s.effect);
  }
  return Object.keys(e).length ? e : null;
}
function xr(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const i in t.effects) e.add(i);
  if (t.onAttrChange && t.declared) for (const i of t.declared) e.add(i);
  return e;
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.defineAttrs = $, window.lnCore.attrSpec = Q, window.lnCore.attrStr = G, window.lnCore.attrInt = Vt, window.lnCore.attrBool = qt, window.lnCore.attrList = mn, window.lnCore.attrEnum = pi, window.lnCore.attrFloat = mi, window.lnCore.attrJson = gn);
const De = 100, We = /* @__PURE__ */ new Map();
let je = !1;
function qr() {
  We.clear(), je = !1;
}
function _i() {
  return ri() ? {} : null;
}
function bi(t, e, i, s) {
  let u = We.get(e);
  u || We.set(e, u = /* @__PURE__ */ new Map());
  let l = u.get(i);
  l || u.set(i, l = { count: 0, round: null }), l.round !== t && (l.round = t, je || (je = !0, setTimeout(qr, 0)), ++l.count === De && console.warn(
    i ? "[ln-core] " + s + ': the effect for "' + i + '" ran ' + De + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ln-core] A render function ran " + De + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Ae(t, e) {
  if (!t[e.attribute]) {
    window.lnCore._persistSink && t.hasAttribute && t.hasAttribute("data-ln-persist") && window.lnCore._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (i) {
      console.error("[" + e.attribute + "] init failed", t, i);
    }
  }
}
function yi(t, e, i, s) {
  if (t.nodeType !== 1) return;
  const l = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", o = { selector: e, attribute: i, ComponentFn: s };
  if (t.matches && t.matches(l) && Ae(t, o), t.querySelectorAll) {
    const d = t.querySelectorAll(l);
    for (let a = 0; a < d.length; a++)
      Ae(d[a], o);
  }
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || []);
function Ir() {
  typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = (window.lnCore._bootHolds || 0) + 1);
}
function Oe() {
  if (typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = Math.max(0, (window.lnCore._bootHolds || 0) - 1), window.lnCore._bootHolds === 0 && window.lnCore._bootQueue)) {
    const t = window.lnCore._bootQueue;
    window.lnCore._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function vi() {
  return typeof window < "u" && window.lnCore && window.lnCore._bootHolds || 0;
}
function pt(t) {
  typeof window < "u" ? (window.lnCore = window.lnCore || {}, window.lnCore._bootHolds = window.lnCore._bootHolds || 0, window.lnCore._bootQueue = window.lnCore._bootQueue || [], window.lnCore._bootHolds > 0 ? window.lnCore._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function wi() {
  window.lnCore = window.lnCore || {};
  const t = window.lnCore._attrRegistry = window.lnCore._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function Ai(t) {
  const e = wi(), i = t.observed || [];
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
    const s = xr(t);
    if (s === null)
      e.reactiveWildcard.push(t);
    else
      for (const u of s)
        e.byReactive.has(u) || e.byReactive.set(u, []), e.byReactive.get(u).push(t);
  }
  t.persist && e.persist.push(t);
}
function Rn(t, e, i, s, u) {
  for (let l = 0; l < t.length; l++) {
    const o = t[l];
    if (!e[o.attribute]) continue;
    const a = o.effects && o.effects[i] || (o.onAttrChange && (!o.declared || o.declared.has(i)) ? o.onAttrChange : null);
    a && (u && bi(u, e, i, o.componentTag), a(e, i, s));
  }
}
function Rr(t, e) {
  const i = t.attributeName, s = i.indexOf("data-ln-") === 0, u = wi(), l = u.byAttr.get(i), o = i.indexOf("data-") === 0 ? u.byReactive.get(i) : void 0, d = !!(u.byDeclaredAttr && u.byDeclaredAttr.has(i));
  if (!s && !l && !o && !(d && xt(t.target)))
    return;
  const a = t.target;
  if (t.oldValue !== a.getAttribute(i)) {
    if (d && xt(a)) {
      const r = u.byDeclaredAttr.get(i), f = a.getAttribute(i);
      for (let g = 0; g < r.length; g++)
        gi(r[g].spec, f, i, r[g].componentTag, a);
    }
    if (window.lnCore._debugSink && (s || l || o) && window.lnCore._debugSink("attr", i, a, { oldValue: t.oldValue, newValue: a.getAttribute(i) }), o && Rn(o, a, i, t.oldValue, e), s && u.reactiveWildcard.length && Rn(u.reactiveWildcard, a, i, t.oldValue, e), !!l)
      for (let r = 0; r < l.length; r++) {
        const f = l[r];
        if (f.handler) {
          f.handler(a, i, t.oldValue);
          continue;
        }
        f.onAttributeChange && a[f.attribute] ? f.onAttributeChange(a, i) : (yi(a, f.selector, f.attribute, f.ComponentFn), f.onInit && f.onInit(a));
      }
  }
}
function Ei() {
  window.lnCore = window.lnCore || {}, !window.lnCore._attrObserverBound && (window.lnCore._attrObserverBound = !0, vt(function() {
    new MutationObserver(function(e) {
      const i = _i();
      for (let s = 0; s < e.length; s++)
        try {
          Rr(e[s], i);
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
function _n() {
  return window.lnCore = window.lnCore || {}, window.lnCore._lifecycleRegistry = window.lnCore._lifecycleRegistry || [];
}
function bn() {
  return window.lnCore = window.lnCore || {}, window.lnCore._subtreeRegistry = window.lnCore._subtreeRegistry || [];
}
function Dn(t, e) {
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
function Si(t) {
  const e = _n();
  if (!e.length) return;
  const i = t.target;
  if (i) {
    const u = i.nodeType === 1 ? i : i.parentElement;
    if (u && (u.isContentEditable || u.closest && u.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const s = bn();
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
      if (r && (l.matches && l.matches(r) && (a.ComponentFn && Ae(l, a), a.onInit && a.onInit(l)), o && l.querySelectorAll)) {
        const f = l.querySelectorAll(r);
        for (let g = 0; g < f.length; g++)
          a.ComponentFn && Ae(f[g], a), a.onInit && a.onInit(f[g]);
      }
    }
  }
  for (let u = 0; u < t.removedNodes.length; u++) {
    const l = t.removedNodes[u];
    if (l.nodeType !== 1 || document.contains(l)) continue;
    const o = !!(l.firstElementChild || l.children && l.children.length);
    for (let d = 0; d < e.length; d++) {
      const a = e[d], r = a.query;
      if (r && (l.matches && l.matches(r) && Dn(l, a), o && l.querySelectorAll)) {
        const f = l.querySelectorAll(r);
        for (let g = 0; g < f.length; g++) Dn(f[g], a);
      }
    }
  }
}
function Ti() {
  window.lnCore = window.lnCore || {}, !window.lnCore._lifecycleObserverBound && (window.lnCore._lifecycleObserverBound = !0, vt(function() {
    const t = new MutationObserver(function(e) {
      for (let i = 0; i < e.length; i++) {
        const s = e[i];
        if (s.type === "childList")
          try {
            Si(s);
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
function Ci(t) {
  if (typeof window > "u") return t();
  window.lnCore = window.lnCore || {};
  const e = window.lnCore._lifecycleObserver;
  if (!e) return t();
  const i = e.takeRecords();
  for (let s = 0; s < i.length; s++) {
    const u = i[s];
    if (u.type === "childList")
      try {
        Si(u);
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
function le(t, e) {
  Ai({ observed: t, handler: e }), Ei();
}
function yn(t) {
  if (!t || !t.query) throw new Error('[ln-core] observeLifecycle requires a "query" selector');
  _n().push(t), t.onSubtreeChange && bn().push(t), Ti();
}
function K(t, e, i, s, u = {}) {
  const l = u.extraAttributes || [], o = u.onAttributeChange || null, d = u.onSubtreeChange || null, a = u.onInit || null, r = u.onAttrChange || null, f = u.effects || null, g = u.attributes || null, m = g ? Lr(g) : f, h = g ? new Set(Object.keys(g)) : null, c = u.persist || null;
  function _(x) {
    const w = x || document.body;
    if (yi(w, t, e, i), g && an())
      for (const A in g) {
        const E = g[A], v = Array.from(w.querySelectorAll("[" + A + "]"));
        w.matches && w.matches("[" + A + "]") && v.push(w);
        for (let y = 0; y < v.length; y++) {
          const C = v[y];
          xt(C) && gi(E, C.getAttribute(A), A, s, C);
        }
      }
    a && a(w);
  }
  const n = [];
  if (t.indexOf("[") !== -1) {
    const x = /\[([\w-]+)/g;
    let w;
    for (; (w = x.exec(t)) !== null; )
      n.push(w[1]);
  } else
    n.push(t);
  Ai({
    selector: t,
    attribute: e,
    componentTag: s,
    attributes: g,
    ComponentFn: i,
    onInit: a,
    observed: n.concat(l),
    onAttributeChange: o,
    onAttrChange: r,
    effects: m,
    declared: h,
    persist: c
  }), Ei();
  const p = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, b = u.subtreeQuery || (p ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: i,
    onInit: a,
    onSubtreeChange: d,
    query: b
  };
  _n().push(S), d && b && bn().push(S), Ti(), window[e] = _, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.registerComponent = K, window.lnCore.observeLifecycle = yn, window.lnCore.withoutLifecycle = Ci);
  function k() {
    vi() > 0 ? pt(function() {
      _(document.body);
    }) : _(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", k) : k(), _;
}
function ke(t) {
  let e = !1;
  for (let i = 0; i < t.length; i++) {
    const s = t[i];
    if (!(s === "" || s == null) && (e = !0, !Number.isFinite(Number(s))))
      return "string";
  }
  return e ? "number" : "string";
}
function Le(t, e, i, s) {
  if (i === "number") {
    const o = parseFloat(t), d = parseFloat(e);
    return (isNaN(o) ? 0 : o) - (isNaN(d) ? 0 : d);
  }
  const u = t != null ? String(t) : "", l = e != null ? String(e) : "";
  return s ? s.compare(u, l) : u < l ? -1 : u > l ? 1 : 0;
}
function Ft(t, e) {
  let i = !1;
  return function() {
    i || (i = !0, queueMicrotask(function() {
      i = !1;
      const u = _i();
      u && bi(u, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.createBatcher = Ft);
function ki(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, i = t.pageSize > 0 ? t.pageSize : 200, s = t.threshold != null ? t.threshold : 25, u = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const l = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, o = typeof t.onChange == "function" ? t.onChange : function() {
  }, d = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let f = 0, g = 0, m = t.queryGen ?? 0, h = { sort: null, filters: {}, search: "" }, c = null, _ = 0, n = 0, p = 0, b = !1;
  function S(E) {
    a.set(E, ++_);
  }
  function k() {
    const E = Math.min(n, f), v = Math.min(p, f);
    if (v <= E) return [E, E];
    const y = Math.min(s, Math.floor(Math.max(0, e - (v - E)) / 2)), C = Math.max(0, E - y), T = Math.min(f, v + y);
    return [C, T];
  }
  function x() {
    return !!(h && (h.search || h.filters && Object.keys(h.filters).length));
  }
  function w() {
    const [E, v] = p > n ? k() : [0, Math.min(e, f)], y = Math.max(e, v - E);
    if (d.size <= y) return;
    const C = Array.from(d.keys()).sort(function(L, R) {
      const D = L >= E && L < v, O = R >= E && R < v;
      return D !== O ? D ? 1 : -1 : (a.get(L) || 0) - (a.get(R) || 0);
    });
    let T = 0;
    for (; d.size > y && T < C.length; )
      d.delete(C[T]), a.delete(C[T]), T++;
  }
  function A(E, v) {
    r.add(E), l(h, E, v);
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
      return f;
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
    ensure: function(E, v) {
      clearTimeout(c), n = E, p = v;
      for (let D = E; D < v; D++)
        d.has(D) && S(D);
      if (w(), f <= 0) return;
      const [y, C] = k();
      if (C <= y) return;
      const T = Math.floor(y / i), L = Math.floor(Math.max(0, C - 1) / i);
      let R = -1;
      for (let D = T; D <= L; D++) {
        const O = D * i, F = Math.min(i, f - O);
        let P = !1;
        const U = Math.max(O, y), H = Math.min(O + F, C);
        for (let W = U; W < H; W++)
          if (!d.has(W)) {
            P = !0;
            break;
          }
        if (P && !r.has(O)) {
          R = O;
          break;
        }
      }
      R !== -1 && (c = setTimeout(function() {
        A(R, i);
      }, u));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== m) return !1;
      const v = E.offset || 0, y = E.data || [];
      let C = 0;
      for (let T = 0; T < y.length; T++)
        y[T] != null && C++;
      if (C === 0 && E.filtered > 0)
        return r.delete(v), !1;
      b && (d.clear(), a.clear(), b = !1), g = E.total != null ? E.total : g, f = E.filtered != null ? E.filtered : E.data ? E.data.length : f;
      for (let T = 0; T < y.length; T++)
        y[T] != null && (d.set(v + T, y[T]), S(v + T));
      return r.delete(v), w(), o(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (h = E), A(0, i);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ln-table--loading is the refresh affordance).
    invalidate: function(E) {
      m++, r.clear(), clearTimeout(c), E && (h = E), b = !0, A(0, i);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      m++, r.clear(), clearTimeout(c), b = !0;
      const E = Math.max(0, Math.floor(n / i) * i);
      A(E, i);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      m++, clearTimeout(c), d.clear(), a.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let v = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const y = E.windowSize < e;
        e = E.windowSize, y && w(), v = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (i = E.pageSize), E.threshold != null && E.threshold >= 0 && (s = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (u = E.fetchDebounce), this.ensure(n, p), v && o();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (g = E, x() || (f = E), o());
    }
  };
}
const Ee = 200, Li = 15;
function Ve(t, e, i, s, u = Li, l = 1) {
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
function xi(t) {
  const e = [];
  for (let i = t; i && i !== document.body && i !== document.documentElement; i = i.parentElement) {
    const s = getComputedStyle(i);
    if ((s.overflowY === "auto" || s.overflowY === "scroll") && e.push(i), s.position === "fixed") break;
  }
  return e;
}
function Se(t, e) {
  const i = xi(t).concat(document.scrollingElement), s = i.map(function(u) {
    return u.scrollTop;
  });
  e(), i.forEach(function(u, l) {
    u.scrollTo({ top: s[l], behavior: "instant" });
  });
}
function qi({ host: t, body: e, from: i = e, onFrame: s, onResize: u }) {
  let l = [], o = [], d = t.offsetWidth, a = !1, r = null;
  const f = new ResizeObserver(g);
  function g() {
    r === null && (r = requestAnimationFrame(h));
  }
  function m() {
    a = !0, g();
  }
  function h() {
    r = null;
    const n = d;
    d = t.offsetWidth, d && ((a || d !== n) && (a = !1, _(), c(), u()), s());
  }
  function c() {
    l = xi(i), l.concat(window).forEach(function(n) {
      n.addEventListener("scroll", g, { passive: !0 });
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
  function _() {
    l.concat(window).forEach(function(n) {
      n.removeEventListener("scroll", g);
    }), f.disconnect(), o.forEach(function(n) {
      n.el.style.overflowAnchor = n.value;
    });
  }
  return c(), window.addEventListener("resize", m, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const n = l.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      n.push({ top: 0, height: window.innerHeight });
      const p = n.reduce(function(S, k) {
        const x = Math.min(S.height, k.height), w = S.top + S.height - x;
        return { top: Math.max(S.top, Math.min(k.top, w)), height: x };
      }), b = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: p.top - b, height: p.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(n) {
      (l.find(function(b) {
        return b.scrollHeight > b.clientHeight;
      }) || window).scrollBy({ top: n, behavior: "instant" });
    },
    destroy: function() {
      _(), window.removeEventListener("resize", m), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Ii(t) {
  return (t || "").replace(/^#/, "");
}
function re(t) {
  const e = t === void 0 ? location.hash : t, i = {}, s = Ii(e);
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
function dt(t) {
  if (!t) return null;
  const e = re();
  return t in e ? e[t] : null;
}
function bt(t, e) {
  if (!t) return;
  const i = re();
  e == null ? delete i[t] : i[t] = String(e);
  const u = Object.keys(i).map(function(l) {
    const o = i[l];
    return o === "" ? l : l + ":" + encodeURIComponent(o);
  }).join("&");
  Ii(location.hash) !== u && (location.hash = u);
}
function vn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function Tt(t, e) {
  if (!t || !t.hasAttribute("data-ln-hash")) return null;
  const i = t.getAttribute("data-ln-hash");
  if (i && i.trim() !== "") return i.trim();
  const s = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return s ? e ? s + "-" + e : s : e || null;
}
function Ri(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ge(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Di(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function $e(t) {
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
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.hashParse = re, window.lnCore.hashGet = dt, window.lnCore.hashSet = bt, window.lnCore.hashLinkClick = vn, window.lnCore.resolveHashNamespace = Tt, window.lnCore.hashSortEncode = Ri, window.lnCore.hashSortDecode = Ge, window.lnCore.hashFilterEncode = Di, window.lnCore.hashFilterDecode = $e);
function Dr(t) {
  return (t || "").replace(/^\?/, "");
}
function Qe(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, i = {}, s = Dr(e);
  if (!s) return i;
  const u = new URLSearchParams(s);
  for (const [l, o] of u.entries())
    i[l] = o;
  return i;
}
function Pt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function xe(t, e) {
  if (!t || typeof window > "u") return;
  const i = new URL(window.location.href);
  if (e == null || e === "" ? i.searchParams.delete(t) : i.searchParams.set(t, String(e)), i.search === window.location.search) return;
  const s = i.pathname + i.search + i.hash;
  window.history.replaceState(window.history.state, "", s);
}
function Ot(t, e) {
  if (!t || !t.hasAttribute("data-ln-query")) return null;
  const i = t.getAttribute("data-ln-query");
  if (i && i.trim() !== "") return i.trim();
  const s = t.getAttribute("data-ln-sort") || t.getAttribute("data-ln-search-for") || t.getAttribute("data-ln-search") || t.getAttribute("data-ln-filter") || t.id;
  return s ? e ? s + "_" + e : s : e || null;
}
function Oi(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Xe(t, e) {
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
function Mi(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Je(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.queryParse = Qe, window.lnCore.queryGet = Pt, window.lnCore.querySet = xe, window.lnCore.resolveQueryParam = Ot, window.lnCore.querySortEncode = Oi, window.lnCore.querySortDecode = Xe, window.lnCore.queryFilterEncode = Mi, window.lnCore.queryFilterDecode = Je);
function Te(t, e, i, s) {
  const u = typeof s == "number" ? s : 4, l = window.innerWidth, o = window.innerHeight, d = e.width, a = e.height, r = (i || "bottom").split("-"), f = r[0], g = r[1] === "start" || r[1] === "end" ? r[1] : "center", m = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, h = m[f] || m.bottom;
  function c(S) {
    return S === "top" || S === "bottom" ? g === "start" ? t.left : g === "end" ? t.right - d : t.left + (t.width - d) / 2 : g === "start" ? t.top : g === "end" ? t.bottom - a : t.top + (t.height - a) / 2;
  }
  function _(S) {
    let k, x, w = !0;
    return S === "top" ? (k = t.top - u - a, x = c(S), k < 0 && (w = !1)) : S === "bottom" ? (k = t.bottom + u, x = c(S), k + a > o && (w = !1)) : S === "left" ? (k = c(S), x = t.left - u - d, x < 0 && (w = !1)) : (k = c(S), x = t.right + u, x + d > l && (w = !1)), { top: k, left: x, side: S, fits: w };
  }
  let n = null;
  for (let S = 0; S < h.length; S++) {
    const k = _(h[S]);
    if (k.fits) {
      n = k;
      break;
    }
  }
  n || (n = _(h[0]));
  let p = n.top, b = n.left;
  return d >= l ? b = 0 : (b < 0 && (b = 0), b + d > l && (b = l - d)), a >= o ? p = 0 : (p < 0 && (p = 0), p + a > o && (p = o - a)), { top: p, left: b, placement: n.side };
}
function Ye(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, i = e.visibility, s = e.display, u = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const l = t.offsetWidth, o = t.offsetHeight;
  return e.visibility = i, e.display = s, e.position = u, { width: l, height: o };
}
let ne = null;
const Or = "ln-ashlar:storage-salt:v1", On = 32768;
function Mn(t) {
  let e = "";
  const i = t.byteLength;
  for (let s = 0; s < i; s += On)
    e += String.fromCharCode.apply(
      null,
      t.subarray(s, Math.min(s + On, i))
    );
  return btoa(e);
}
function Nn(t) {
  const e = atob(t), i = e.length, s = new Uint8Array(i);
  for (let u = 0; u < i; u++)
    s[u] = e.charCodeAt(u);
  return s;
}
function Ni(t, e) {
  let i = ne, s = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? i = t : t && typeof t == "object" && (s = t, typeof CryptoKey < "u" && s.key instanceof CryptoKey && (i = s.key)), { key: i, options: s };
}
async function Mr(t, e = {}) {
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
  const u = e.salt || Or, l = typeof u == "string" ? s.encode(u) : u, o = e.iterations || 1e5, d = await crypto.subtle.importKey(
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
async function Fn(t, e = {}) {
  if (!t) {
    ne = null;
    return;
  }
  try {
    const i = e.method || "sha256";
    ne = await Mr(t, { ...e, method: i });
  } catch (i) {
    throw console.error("[ln-core/crypto] Key derivation failed:", i), ne = null, i;
  }
}
function fe() {
  return ne;
}
async function Nr(t, e, i) {
  const { key: s } = Ni(e);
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
      iv: Mn(l),
      data: Mn(new Uint8Array(d))
    };
  } catch (u) {
    throw console.error("[ln-core/crypto] Encryption failed:", u), new Error("[ln-crypto] Encryption failed: " + (u && u.message ? u.message : String(u)));
  }
}
async function Fr(t, e, i) {
  const { key: s, options: u } = Ni(e), l = u.silent === !0;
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
    const o = new TextDecoder(), d = Nn(t.iv), a = Nn(t.data), r = await crypto.subtle.decrypt(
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
function _t() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.uuid = _t);
function Fi(t, e = 100, i = 0) {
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
function oe() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function ot(t) {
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
function Ht(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), i = String(t.getMonth() + 1).padStart(2, "0"), s = String(t.getDate()).padStart(2, "0");
  return e + "-" + i + "-" + s;
}
const Et = {};
function se(t) {
  const e = t || "default";
  if (!Et[e]) {
    const i = new Intl.NumberFormat(t, { useGrouping: !0 }), s = i.formatToParts(1234.5);
    let u = "", l = ".";
    for (let o = 0; o < s.length; o++)
      s[o].type === "group" && (u = s[o].value), s[o].type === "decimal" && (l = s[o].value);
    Et[e] = { groupSep: u, decimalSep: l, fmt: i };
  }
  return Et[e];
}
function wn(t, e, i) {
  if (t == null || typeof t != "string") return "";
  let s = t.trim();
  return s === "" ? "" : (s = s.replace(/[$€£¥]/g, ""), e && (s = s.split(e).join("")), s = s.replace(/\s/g, ""), i && i !== "." && (s = s.replace(i, ".")), s = s.replace(/[^\d.-]/g, ""), s);
}
function Pr(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const i = t.trim();
  if (i === "" || i === "-") return NaN;
  const s = se(e), u = wn(i, s.groupSep, s.decimalSep);
  if (u === "" || u === "-") return NaN;
  const l = parseFloat(u);
  return isNaN(l) ? NaN : l;
}
function it(t, e, i = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const s = e || "default", u = i.maxDecimals != null ? parseInt(i.maxDecimals, 10) : null, l = i.userDecimals != null ? i.userDecimals : null;
  if (u !== null) {
    const o = s + "|max:" + u;
    return Et[o] || (Et[o] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: u
    })), Et[o].format(t);
  }
  if (l !== null && l > 0) {
    const o = s + "|exact:" + l;
    return Et[o] || (Et[o] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: l,
      maximumFractionDigits: l
    })), Et[o].format(t);
  }
  return se(e).fmt.format(t);
}
function Zt(t) {
  return String(t || "").trim().toLowerCase();
}
function Ze(t) {
  const e = Zt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Br(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((i) => i.trim()).filter(Boolean);
  return e.length ? e : null;
}
function Pi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const i = String(t).toLowerCase();
  for (let s = 0; s < e.length; s++)
    if (i.indexOf(e[s]) === -1) return !1;
  return !0;
}
function Hr(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function An(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const i = String(t).trim().toLowerCase();
  for (let s = 0; s < e.length; s++)
    if (String(e[s]).trim().toLowerCase() === i)
      return !0;
  return !1;
}
function Ur(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Kr(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function zr(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Wr(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (window.lnHttp) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  function s(o, d) {
    d = d || {};
    const a = Ur(o), r = Kr(o, d), f = zr(a, r);
    Wr(r) && e.has(f) && (e.get(f).abort(), e.delete(f));
    const g = new AbortController(), m = d.signal;
    let h = null;
    m && (m.aborted ? g.abort(m.reason) : (h = function() {
      g.abort(m.reason);
    }, m.addEventListener("abort", h, { once: !0 })));
    const c = Object.assign({}, d, { signal: g.signal });
    return e.set(f, g), t(o, c).finally(function() {
      m && h && m.removeEventListener("abort", h), e.get(f) === g && e.delete(f);
    });
  }
  s.toString = function() {
    return "function fetch() { [ln-http wrapped] }";
  }, window.fetch = s;
  function u(o) {
    if (!o.detail || !o.detail.url) return;
    const d = o.target, a = (o.detail.method || (o.detail.body ? "POST" : "GET")).toUpperCase(), r = o.detail.key;
    r && i.has(r) && (i.get(r).abort(), i.delete(r));
    const f = new AbortController(), g = o.detail.signal;
    let m = null;
    g && (g.aborted ? f.abort(g.reason) : (m = function() {
      f.abort(g.reason);
    }, g.addEventListener("abort", m, { once: !0 }))), r && i.set(r, f);
    const h = { method: a, signal: f.signal };
    o.detail.body !== void 0 && (h.body = o.detail.body), window.fetch(o.detail.url, h).then(function(c) {
      g && m && g.removeEventListener("abort", m), r && i.get(r) === f && i.delete(r), q(d, "ln-http:response", {
        ok: c.ok,
        status: c.status,
        response: c
      });
    }).catch(function(c) {
      g && m && g.removeEventListener("abort", m), r && i.get(r) === f && i.delete(r), !(c && c.name === "AbortError") && q(d, "ln-http:error", {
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
    "data-ln-include": { prop: "url", read: G, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, s = Q(i), u = /* @__PURE__ */ new Map();
  function l(o) {
    if (this.dom = o, $(this, o, s), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Ir(), this._held = !0;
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
      const g = document.createElement("template");
      g.innerHTML = f, d.dom.content.appendChild(g.content), q(d.dom, "ln-include:loaded", { target: d.dom, url: d.url }), d._held && (d._held = !1, Oe());
    }).catch(function(f) {
      d._destroyed || (console.error("[ln-include] Failed to fetch template from " + d.url + ":", f), q(d.dom, "ln-include:error", { target: d.dom, url: d.url, error: f }), d._held && (d._held = !1, Oe()));
    }), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Oe()), delete this.dom[e]);
  }, K(t, e, l, "ln-include", {
    attributes: i
  });
})();
(function() {
  const t = "data-ln-form", e = "lnForm";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-form": { type: "marker", description: "Identifies the form element as an enhanced ln-form" },
    "data-ln-form-action-edit": { prop: "_actionEdit", type: "string", read: G, fallback: "", description: "URL template or endpoint used when editing an existing record" },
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
    const o = dn(this.dom, l);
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
  }, K(t, e, u, "ln-form", {
    attributes: i
  });
})();
const Pn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function Bn(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function jr(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Vr(t, e) {
  const i = [];
  if (t) {
    const s = Object.keys(Pn);
    for (let u = 0; u < s.length; u++) {
      const l = s[u], o = Pn[l];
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
    const r = this, f = a.tagName, g = a.type, m = f === "SELECT" || g === "checkbox" || g === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(c) {
      const _ = c.detail && c.detail.error;
      if (!_) return;
      r._customErrors.add(_), r._touched = !0;
      const n = r._getErrorItems();
      if (n)
        for (let p = 0; p < n.length; p++)
          n[p].key === _ && n[p].el.classList.remove("hidden");
      a.classList.remove(u), a.classList.add(l), a.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(c) {
      const _ = c.detail && c.detail.error, n = r._getErrorItems();
      if (_) {
        if (r._customErrors.delete(_), n)
          for (let p = 0; p < n.length; p++)
            n[p].key === _ && n[p].el.classList.add("hidden");
      } else {
        if (n)
          for (let p = 0; p < n.length; p++)
            r._customErrors.has(n[p].key) && n[p].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, m || a.addEventListener("input", this._onInput), a.addEventListener("change", this._onChange), a.addEventListener("ln-validate:set-custom", this._onSetCustom), a.addEventListener("ln-validate:clear-custom", this._onClearCustom);
    const h = a.form;
    return h && (h.hasAttribute("novalidate") || h.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(c) {
      r._touched = !0, !r.validate() && c.detail && c.detail.invalidFields && c.detail.invalidFields.push(r.dom);
    }, h.addEventListener("reset", this._onFormReset), h.addEventListener("ln-validate:request-validate", this._onValidateRequest), h._lnValidateGateBound || (h._lnValidateGateBound = !0, h.addEventListener("submit", function(c) {
      const _ = { invalidFields: [] };
      q(h, "ln-validate:request-validate", _), _.invalidFields.length > 0 && (c.preventDefault(), _.invalidFields.sort((n, p) => n.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), _.invalidFields[0].focus());
    }))), jr(a) && (this._touched = !0, this.validate()), this;
  }
  d.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const a = this.dom.closest(":has(> [" + i + "])");
    if (a) {
      const r = a.querySelector("[" + i + "]");
      if (r) {
        const f = r.querySelectorAll("[" + s + "]");
        this._errorItems = [];
        for (let g = 0; g < f.length; g++)
          this._errorItems.push({
            el: f[g],
            key: f[g].getAttribute(s)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, d.prototype.validate = function() {
    const a = this.dom, r = a.validity, f = Bn(r, this._customErrors.size), g = Vr(r, this._customErrors), m = this._getErrorItems();
    if (m)
      for (let _ = 0; _ < m.length; _++) {
        const n = !g.includes(m[_].key);
        m[_].el.classList.contains("hidden") !== n && m[_].el.classList.toggle("hidden", n);
      }
    a.classList.contains(u) !== f && a.classList.toggle(u, f), a.classList.contains(l) === f && a.classList.toggle(l, !f);
    const h = f ? "false" : "true";
    return a.getAttribute("aria-invalid") !== h && a.setAttribute("aria-invalid", h), q(a, f ? "ln-validate:valid" : "ln-validate:invalid", { target: a, field: a.name, errors: g }), f;
  }, d.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(u) && this.dom.classList.remove(u), this.dom.classList.contains(l) && this.dom.classList.remove(l), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const a = this._getErrorItems();
    if (a)
      for (let r = 0; r < a.length; r++)
        a[r].el.classList.contains("hidden") || a[r].el.classList.add("hidden");
  }, Object.defineProperty(d.prototype, "isValid", {
    get: function() {
      return Bn(this.dom.validity, this._customErrors.size);
    }
  }), d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ln-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ln-validate:clear-custom", this._onClearCustom);
    const a = this.dom.form;
    a && (this._onFormReset && a.removeEventListener("reset", this._onFormReset), this._onValidateRequest && a.removeEventListener("ln-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(u, l), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, K(t, e, d, "ln-validate", {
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
    const _ = m(c);
    a(_.links), r(_.forms);
  }
  function a(c) {
    for (const _ of c) {
      if (_[e + "Trigger"] || _.hostname && _.hostname !== window.location.hostname) continue;
      const n = _.getAttribute("href");
      if (n && n.includes("#")) continue;
      const p = function(b) {
        if (!si(b, _)) return;
        const S = b.target.closest(s);
        if (S && S !== _ && _.contains(S)) return;
        b.preventDefault();
        const k = _.getAttribute("href");
        k && g("GET", k, null, _);
      };
      _.addEventListener("click", p), _[e + "Trigger"] = p;
    }
  }
  function r(c) {
    for (const _ of c) {
      if (_[e + "Trigger"]) continue;
      if (_.hasAttribute(i)) {
        _[e + "ScopeWarned"] || (_[e + "ScopeWarned"] = !0, console.warn("[ln-ajax] Form has data-ln-data-coordinator-scope — the ln-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const n = function(p) {
        if (p.defaultPrevented) return;
        p.preventDefault();
        const b = _.method.toUpperCase(), S = _.action, k = new FormData(_);
        for (const x of _.querySelectorAll('button, input[type="submit"]'))
          x.disabled = !0;
        g(b, S, k, _, function() {
          for (const x of _.querySelectorAll('button, input[type="submit"]'))
            x.disabled = !1;
        });
      };
      _.addEventListener("submit", n), _[e + "Trigger"] = n;
    }
  }
  function f(c) {
    if (!c[e]) return;
    const _ = m(c);
    for (const n of _.links)
      n[e + "Trigger"] && (n.removeEventListener("click", n[e + "Trigger"]), delete n[e + "Trigger"]);
    for (const n of _.forms)
      n[e + "Trigger"] && (n.removeEventListener("submit", n[e + "Trigger"]), delete n[e + "Trigger"]);
    delete c[e];
  }
  function g(c, _, n, p, b) {
    if (V(p, "ln-ajax:before-start", { method: c, url: _ }).defaultPrevented) return;
    c === "GET" && u && u(), q(p, "ln-ajax:start", { method: c, url: _ }), p.classList.add("ln-ajax--loading");
    const k = document.createElement("span");
    k.className = "ln-ajax-spinner", p.appendChild(k);
    function x() {
      p.classList.remove("ln-ajax--loading");
      const C = p.querySelector(".ln-ajax-spinner");
      C && C.remove(), b && b();
    }
    let w = _;
    const A = document.querySelector('meta[name="csrf-token"]'), E = A ? A.getAttribute("content") : null;
    n instanceof FormData && E && n.append("_token", E);
    const v = {
      method: c,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (v.headers["X-CSRF-TOKEN"] = E), c === "GET" && n) {
      const C = new URLSearchParams(n);
      w = _ + (_.includes("?") ? "&" : "?") + C.toString();
    } else c !== "GET" && n && (v.body = n);
    let y = null;
    if (c === "GET") {
      const C = new AbortController();
      v.signal = C.signal, y = function() {
        u = null, C.abort(), x(), q(p, "ln-ajax:aborted", { method: c, url: w });
      }, u = y;
    }
    fetch(w, v).then(function(C) {
      const T = C.ok, L = C.status;
      return C.text().then(function(R) {
        let D = null, O = null;
        if (R && R.trim())
          try {
            D = JSON.parse(R);
          } catch (F) {
            O = F;
          }
        return { ok: T, status: L, data: D, parseError: O };
      });
    }).then(function(C) {
      y && u === y && (u = null);
      const T = C.status, L = C.data, R = C.parseError;
      if (C.ok && !R) {
        if (L && L.title && (document.title = L.title), L && L.content)
          for (const D in L.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = L.content[D]);
          }
        if (p.tagName === "A") {
          const D = p.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else p.tagName === "FORM" && p.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", w);
        q(p, "ln-ajax:success", { method: c, url: w, data: L });
      } else
        q(p, "ln-ajax:error", {
          method: c,
          url: w,
          status: T,
          data: L,
          error: R || null
        });
      x(), q(p, "ln-ajax:complete", { method: c, url: w });
    }).catch(function(C) {
      C && C.name === "AbortError" || (y && u === y && (u = null), q(p, "ln-ajax:error", { method: c, url: w, status: 0, data: null, error: C }), x(), q(p, "ln-ajax:complete", { method: c, url: w }));
    });
  }
  function m(c) {
    const _ = { links: [], forms: [] };
    return c.tagName === "A" && c.getAttribute(t) !== "false" ? _.links.push(c) : c.tagName === "FORM" && c.getAttribute(t) !== "false" ? _.forms.push(c) : (_.links = Array.from(c.querySelectorAll('a:not([data-ln-ajax="false"])')), _.forms = Array.from(c.querySelectorAll('form:not([data-ln-ajax="false"])'))), _;
  }
  const h = K(t, e, o, "ln-ajax", {
    attributes: l,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(c, _) {
      if (c.getAttribute(t) !== "false")
        for (const n of _.addedNodes)
          n.nodeType === 1 && d(n);
    }
  });
  h.destroy = f;
})();
function Gr(t, { isHydration: e = !1, hasPrimaryRegion: i = !1, primaryMatch: s = null } = {}) {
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
function ie(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function $r(t, e) {
  const i = ie(e);
  if (!i) return t && t.replace(/\/+$/, "") || "/";
  const s = (t || "/").replace(/\/+$/, "") || "/";
  return s === i ? "/" : s.startsWith(i + "/") ? s.slice(i.length).replace(/\/+$/, "") || "/" : s;
}
function Bi(t, e) {
  const i = ie(e);
  if (!i) return t || "/";
  const s = t || "/", u = s.indexOf("#"), l = u !== -1 ? s.slice(0, u) : s, o = u !== -1 ? s.slice(u) : "", d = l.indexOf("?"), a = d !== -1 ? l.slice(0, d) : l, r = d !== -1 ? l.slice(d) : "";
  let f;
  if (a === i)
    f = i + "/";
  else if (a.startsWith(i + "/"))
    f = a;
  else {
    const g = a.startsWith("/") ? a : "/" + a;
    f = g === "/" ? i + "/" : i + g;
  }
  return f + r + o;
}
function tn() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ln-outlet]") || document.querySelector("[data-ln-router-base]");
  if (t && t.hasAttribute("data-ln-router-base"))
    return ie(t.getAttribute("data-ln-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const i = new URL(e.getAttribute("href"), window.location.origin);
      return ie(i.pathname);
    } catch {
      return ie(e.getAttribute("href"));
    }
  return "";
}
const Hi = {
  navigate: function(t) {
    ae(t, { historyAction: "push" });
  },
  replace: function(t) {
    ae(t, { historyAction: "replace" });
  },
  base: function() {
    return tn();
  },
  toUrl: function(t) {
    return Bi(t, tn());
  },
  current: function() {
    return Ce === null ? null : {
      path: Ce,
      fullPath: zi,
      base: Wi,
      params: ji,
      query: Vi,
      route: Gi,
      regions: Ki
    };
  }
}, En = "data-ln-route", Ui = "lnRoute";
typeof window < "u" && (window.lnRouter = Hi);
function Me(t) {
  Yi(t), Ji(t), yt.size > 0 && Xi();
}
const Qr = {
  "data-ln-route": { effect: Me, type: "string", description: "URL path pattern matched by this route template" },
  "data-ln-route-target": { effect: Me, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ln-route-title": { effect: Me, type: "string", description: "Document title template set when route is activated" },
  "data-ln-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ln-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ln-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, yt = /* @__PURE__ */ new Map(), Ne = /* @__PURE__ */ new WeakMap();
let Ki = /* @__PURE__ */ new Map(), Hn = !1, Ce = null, zi = null, Wi = "", ji = {}, Vi = {}, Gi = null, en = !1;
function Un(t, e, i) {
  en ? queueMicrotask(function() {
    q(t, e, i);
  }) : q(t, e, i);
}
function Sn(t) {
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
  const l = tn();
  return { path: $r(i, l), query: u, base: l };
}
function $i(t, e) {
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
function Qi(t, e) {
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
function nn(t, e = {}) {
  const i = e.warn !== !1;
  if (t !== "__primary__") {
    const u = document.getElementById(t);
    return !u && i && console.warn(`[ln-router] Explicit target element #${t} not found in DOM`), u;
  }
  const s = document.querySelector("[data-ln-outlet]") || document.querySelector("main");
  return !s && i && console.warn("[ln-router] Default outlet (element with [data-ln-outlet] or <main>) not found in DOM"), s;
}
function Kn(t) {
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
function ae(t, e = {}) {
  const { path: i, query: s, base: u } = Sn(t), l = Bi(t, u), o = /* @__PURE__ */ new Map();
  for (const [c, _] of yt)
    o.set(c, Qi(i, _.sorted));
  const d = o.get("__primary__") || null, a = nn("__primary__", { warn: !!d }), r = yt.has("__primary__"), f = [];
  for (const [c, _] of o) {
    const n = c === "__primary__" ? a : nn(c, { warn: !1 }), p = !n && !!(d && d.route && d.route.templateNode && d.route.templateNode.content && d.route.templateNode.content.querySelector("#" + CSS.escape(c)));
    !n && !p && _ && console.warn(`[ln-router] Explicit target element #${c} not found in DOM`), f.push({
      regionKey: c,
      match: _,
      targetEl: n,
      isPending: p,
      hasKeep: !!n && n.hasAttribute("data-ln-route-keep"),
      hasHydrate: !!n && n.hasAttribute("data-ln-router-hydrate"),
      hasChildren: !!n && n.children.length > 0,
      mountedTemplate: n && Ne.get(n) || null
    });
  }
  const g = Gr(f, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: r,
    primaryMatch: d
  });
  if (g.notFound) {
    Un(document.body, "ln-router:not-found", { path: i });
    return;
  }
  if (V(a || document.body, "ln-router:before-navigate", {
    from: Ce,
    to: l,
    path: i,
    params: d ? d.params : {},
    query: s
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", l) : e.historyAction === "replace" && window.history.replaceState(null, "", l);
  const h = function() {
    for (const c of g.clears)
      Kn(c.targetEl), c.targetEl.replaceChildren(), Ne.delete(c.targetEl);
    for (const c of g.swaps) {
      if ((c.isPending || !c.targetEl || !document.contains(c.targetEl)) && (c.targetEl = c.regionKey === "__primary__" ? a : document.getElementById(c.regionKey)), !c.targetEl) {
        console.warn(`[ln-router] Target element #${c.regionKey} could not be resolved`);
        continue;
      }
      if (c.skipMount || (Kn(c.targetEl), c.targetEl.replaceChildren(c.match.route.templateNode.content.cloneNode(!0))), Ne.set(c.targetEl, c.match.route.templateNode), g.owner && c.regionKey === g.owner.regionKey) {
        if (c.match.route.title) {
          let _ = c.match.route.title;
          if (c.match.params)
            for (const [n, p] of Object.entries(c.match.params))
              _ = _.replace(new RegExp("\\{\\{\\s*" + n + "\\s*\\}\\}", "g"), p);
          document.title = _;
        }
        if (!e.isHydration) {
          c.targetEl.hasAttribute("tabindex") || c.targetEl.setAttribute("tabindex", "-1");
          const _ = c.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          _ ? (_.setAttribute("tabindex", "-1"), _.focus()) : c.targetEl.focus(), c.regionKey === "__primary__" && c.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Un(c.targetEl, "ln-router:navigated", {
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
    Ce = i, zi = l, Wi = u, Vi = s, Gi = d ? d.route : null, ji = d ? d.params : {}, Ki = new Map(
      Array.from(o.entries()).map(([c, _]) => [c, _ ? { route: _.route, params: _.params } : null])
    );
  };
  document.startViewTransition && !e.isHydration ? document.startViewTransition(h) : h();
}
function Xr(t) {
  const e = t.target.closest("a");
  if (!e || !si(t, e)) return;
  const i = e.getAttribute("href"), { path: s } = Sn(i);
  for (const u of yt.values())
    if (Qi(s, u.sorted)) {
      t.preventDefault(), ae(i, { historyAction: "push" });
      return;
    }
}
function Jr(t, e) {
  const i = Object.keys(t), s = Object.keys(e);
  if (i.length !== s.length) return !1;
  for (let u = 0; u < i.length; u++) {
    const l = i[u];
    if (t[l] !== e[l]) return !1;
  }
  return !0;
}
function Yr() {
  const t = window.location.pathname + window.location.search, e = Hi.current();
  if (e && e.path != null) {
    const i = Sn(t);
    if (e.path === i.path && Jr(e.query, i.query))
      return;
  }
  ae(t, { historyAction: "skip" });
}
function Xi() {
  Hn || (Hn = !0, vt(function() {
    document.addEventListener("click", Xr), window.addEventListener("popstate", Yr), en = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    ae(t, { historyAction: "replace", isHydration: !0 }), en = !1;
  }, "ln-router"));
}
function Ji(t) {
  const e = t.getAttribute(En);
  if (!e) return;
  const i = t.getAttribute("data-ln-route-target") || null;
  if (i === "__primary__") {
    console.warn(`[ln-router] "__primary__" is a reserved region key and cannot be used as data-ln-route-target. Route "${e}" rejected.`);
    return;
  }
  const s = i || "__primary__";
  yt.has(s) || yt.set(s, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const u = yt.get(s);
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
  }, a = nn(s);
  a && a.contains(t) && console.warn(`[ln-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), u.routes.set(e, d), u.sorted = Array.from(u.routes.values()).sort($i);
}
function Yi(t) {
  const e = t.getAttribute(En);
  if (!e) return;
  const s = t.getAttribute("data-ln-route-target") || null || "__primary__", u = yt.get(s);
  u && (u.routes.delete(e), u.sorted = Array.from(u.routes.values()).sort($i), u.routes.size === 0 && yt.delete(s));
}
function Zi(t) {
  return this.dom = t, Ji(t), this;
}
Zi.prototype.destroy = function() {
  Yi(this.dom), delete this.dom[Ui];
};
K(En, Ui, Zi, "ln-router", {
  attributes: Qr,
  onInit: function() {
    yt.size > 0 && Xi();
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
    o || (o = function(g) {
      if (Nt(g)) return;
      const m = g.target.closest("[" + i + "]");
      if (!m || ln(m)) return;
      const h = m.getAttribute(i);
      if (!h) return;
      const c = document.getElementById(h);
      !c || !c[e] || (g.preventDefault(), m.hasAttribute("data-ln-modal-mode") ? c.setAttribute("data-ln-modal-mode", m.getAttribute("data-ln-modal-mode")) : c.hasAttribute("data-ln-modal-mode") && c.setAttribute("data-ln-modal-mode", "new"), c.setAttribute(t, "open"));
    }, document.addEventListener("click", o));
  }
  function a() {
    l.size > 0 || !o || (document.removeEventListener("click", o), o = null);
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
      const c = h.target.closest("[" + s + "]");
      c && m.dom.contains(c) && (h.preventDefault(), m.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ln-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), l.add(this), d(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ln-modal-open"), q(this.dom, "ln-modal:open", { modalId: this.dom.id, target: this.dom })), this;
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
      if (this.dom.removeEventListener("ln-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), l.delete(this), a(), this.isOpen) {
        const g = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(h) {
            return h !== g;
          }
        ) || document.body.classList.remove("ln-modal-open");
      }
      delete this.dom[e];
    }
  };
  function f(g) {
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
      if (V(g, "ln-modal:before-open", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "close");
        return;
      }
      m.isOpen = !0, document.body.classList.add("ln-modal-open"), typeof g.showModal == "function" && g.showModal();
      const p = g.querySelector("[autofocus]");
      if (p && ee(p))
        p.focus();
      else {
        const b = g.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(b, ee);
        if (S) S.focus();
        else {
          const k = g.querySelectorAll("a[href], button:not([disabled])"), x = Array.prototype.find.call(k, ee);
          x && x.focus();
        }
      }
      q(g, "ln-modal:open", { modalId: g.id, target: g });
    } else {
      if (!h && V(g, "ln-modal:before-close", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "open");
        return;
      }
      m.isOpen = !1, g.hasAttribute("data-ln-modal-mode") && g.setAttribute("data-ln-modal-mode", "new"), typeof g.close == "function" && g.open && g.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ln-modal-open"), q(g, "ln-modal:close", { modalId: g.id, target: g });
    }
  }
  K(t, e, r, "ln-modal", {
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
    const d = o.getAttribute("href"), a = re(d);
    for (const r in a) {
      const f = document.getElementById(r);
      if (f && f.lnModal) {
        if (!vn(l)) return;
        bt(r, a[r]), f.lnModal.isOpen || q(f, "ln-modal:request-open", {});
        return;
      }
    }
  });
  function s() {
    const l = location.hash;
    if (!l) return;
    const o = re(l);
    for (const d in o) {
      const a = document.getElementById(d);
      a && a.lnModal && !a.lnModal.isOpen && q(a, "ln-modal:request-open", {});
    }
  }
  window.addEventListener("hashchange", s), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", s) : s(), document.addEventListener("ln-modal:close", function(l) {
    const o = l.target;
    o && o.id && dt(o.id) !== null && bt(o.id, null);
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
    a && a.lnModal && (a.id && dt(a.id) !== null && bt(a.id, null), q(a, "ln-modal:request-close", {}));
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
  }, K(t, e, u, "ln-ui-coordinator", {
    attributes: i
  });
})();
function Zr(t, e) {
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
    const g = f[e];
    g && (g.isTextElement ? g._initTextElement() : isNaN(g.value) || g._displayFormatted(g.value));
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
    Gt(), !o && (o = !0, document.addEventListener("ln-core:locale-change", function() {
      l.forEach(function(f) {
        f.isTextElement ? f._formatTextContent() : isNaN(f.value) || f._displayFormatted(f.value);
      });
    }));
  }
  function a(f) {
    if (f[e]) return f[e];
    f[e] = this, this.dom = f;
    const g = this;
    if (l.add(this), d(), f.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(c) {
        c.target === f && (g._animating = !0);
      }, this._onCountDone = function(c) {
        c.target === f && (g._animating = !1, g._formatTextContent());
      }, f.addEventListener("ln-count:start", this._onCountStart), f.addEventListener("ln-count:done", this._onCountDone), this._initTextElement(), this;
    const m = document.createElement("input");
    m.type = "hidden", m.name = f.name, f.removeAttribute("name"), f.hasAttribute("data-ln-fill-as") && m.setAttribute("data-ln-fill-as", f.getAttribute("data-ln-fill-as")), f.type = "text", f.setAttribute("inputmode", "decimal"), f.insertAdjacentElement("afterend", m), this._hidden = m, Object.defineProperty(m, "value", {
      get: function() {
        return u.get.call(m);
      },
      set: function(c) {
        if (u.set.call(m, c), c !== "" && !isNaN(parseFloat(c))) {
          const _ = g.dom.getAttribute("data-ln-number-decimals");
          g._setDisplayRaw(it(parseFloat(c), X(g.dom), { maxDecimals: _ }));
        } else
          g._setDisplayRaw("");
        g.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), un(f, u, {
      get: function() {
        return u.get.call(f);
      },
      set: function(c) {
        if (c === "") {
          g._setDisplayRaw(""), g._setHiddenRaw(""), f.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const _ = typeof c == "number" ? c : parseFloat(String(c));
        if (isNaN(_))
          g._setDisplayRaw(String(c)), g._setHiddenRaw("");
        else {
          g._setHiddenRaw(_);
          const n = f.getAttribute("data-ln-number-decimals");
          g._setDisplayRaw(it(_, X(f), { maxDecimals: n }));
        }
        f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      g._handleInput();
    }, f.addEventListener("input", this._onInput), this._onKeyDown = function(c) {
      if (c.key !== "Backspace") return;
      const _ = f.selectionStart, n = f.selectionEnd;
      if (_ !== n || _ === 0) return;
      const p = se(X(f)), b = u.get.call(f), S = b[_ - 1];
      if (S === p.groupSep || /\s/.test(S)) {
        c.preventDefault();
        const k = _ - 2 >= 0 ? _ - 2 : 0, x = b.slice(0, k) + b.slice(_);
        u.set.call(f, x), f.setSelectionRange(k, k), f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, f.addEventListener("keydown", this._onKeyDown), this._onPaste = function(c) {
      c.preventDefault();
      const _ = (c.clipboardData || window.clipboardData).getData("text"), n = Pr(_, X(f));
      g.value = isNaN(n) ? NaN : n;
    }, f.addEventListener("paste", this._onPaste);
    const h = f.value;
    if (h !== "") {
      const c = parseFloat(h);
      if (!isNaN(c)) {
        const _ = f.getAttribute("data-ln-number-decimals");
        this._setHiddenRaw(c), this._setDisplayRaw(it(c, X(f), { maxDecimals: _ })), f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return f.form && (this._onFormReset = function() {
      setTimeout(function() {
        const c = f.defaultValue;
        if (c !== "") {
          const _ = parseFloat(c);
          if (!isNaN(_)) {
            const n = f.getAttribute("data-ln-number-decimals");
            g._setHiddenRaw(_), g._setDisplayRaw(it(_, X(f), { maxDecimals: n })), f.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        g._setHiddenRaw(""), g._setDisplayRaw(""), f.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, f.form.addEventListener("reset", this._onFormReset)), this;
  }
  a.prototype._initTextElement = function() {
    const f = this.dom;
    let g = f.getAttribute("data-ln-value"), m = f.getAttribute("data-ln-number");
    const h = m !== null && m !== "" && m !== "true", c = this._autoValue && g !== null && g === this._mirrorValue;
    c && (h || f.textContent !== this._formattedText) && (g = null);
    let _ = null;
    const n = f.tagName === "DATA" ? f.getAttribute("value") : null;
    g !== null && g !== "" ? _ = g : n !== null && n !== "" ? _ = n : h ? _ = m : _ = f.textContent.trim();
    const p = parseFloat(_);
    if (isNaN(p))
      this._rawValue = null;
    else {
      if (this._rawValue = p, !f.hasAttribute("data-ln-value") || c) {
        const b = String(p);
        this._autoValue = !0, this._mirrorValue = b, f.getAttribute("data-ln-value") !== b && f.setAttribute("data-ln-value", b);
      }
      this._formatTextContent();
    }
  }, a.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const f = this.dom.getAttribute("data-ln-number-decimals"), g = it(this._rawValue, X(this.dom), { maxDecimals: f });
      this._formattedText = g, this.dom.textContent !== g && (this.dom.textContent = g);
    }
  }, a.prototype._handleInput = function() {
    const f = this.dom, g = u.get.call(f);
    if (g === "") {
      this._setHiddenRaw(""), q(f, "ln-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (g === "-") {
      this._setHiddenRaw(""), q(f, "ln-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const m = f.selectionStart;
    let h = 0;
    for (let v = 0; v < m; v++)
      /[0-9]/.test(g[v]) && h++;
    const c = X(f), _ = se(c);
    let n = g, p = wn(g, _.groupSep, _.decimalSep), b = parseFloat(p);
    if (isNaN(b)) {
      this._setHiddenRaw(""), q(f, "ln-number:input", { value: NaN, formatted: g });
      return;
    }
    const S = f.getAttribute("data-ln-number-decimals"), k = p.indexOf(".");
    if (S !== null && k !== -1) {
      const v = parseInt(S, 10), y = p.slice(k + 1);
      if (v === 0)
        p = p.slice(0, k), n = n.split(_.decimalSep)[0], b = parseFloat(p), this._setDisplayRaw(n);
      else if (y.length > v) {
        p = p.slice(0, k + 1 + v);
        const C = n.split(_.decimalSep);
        n = C[0] + _.decimalSep + C[1].slice(0, v), b = parseFloat(p), this._setDisplayRaw(n);
      }
    }
    const x = f.getAttribute("data-ln-number-max");
    if (x !== null && b > parseFloat(x)) {
      const v = parseFloat(x), y = it(v, c, { maxDecimals: S });
      this._setDisplayRaw(y), this._setHiddenRaw(v), f.setSelectionRange(y.length, y.length), q(f, "ln-number:input", { value: v, formatted: y });
      return;
    }
    if (n.endsWith(_.decimalSep) || _.decimalSep !== "." && n.endsWith(".")) {
      this._setHiddenRaw(b), q(f, "ln-number:input", { value: b, formatted: n });
      return;
    }
    const w = p.indexOf(".");
    if (w !== -1 && p.slice(w + 1).endsWith("0")) {
      this._setHiddenRaw(b), q(f, "ln-number:input", { value: b, formatted: n });
      return;
    }
    let A;
    if (S !== null)
      A = it(b, c, { maxDecimals: S });
    else {
      const v = w !== -1 ? p.slice(w + 1).length : 0;
      A = it(b, c, { userDecimals: v });
    }
    this._setDisplayRaw(A);
    const E = Zr(A, h);
    f.setSelectionRange(E, E), this._setHiddenRaw(b), q(f, "ln-number:input", { value: b, formatted: A });
  }, a.prototype._setHiddenRaw = function(f) {
    this._hidden && u.set.call(this._hidden, String(f));
  }, a.prototype._setDisplayRaw = function(f) {
    this.isTextElement ? this.dom.textContent = String(f) : u.set.call(this.dom, String(f));
  }, a.prototype._displayFormatted = function(f) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const g = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(it(f, X(this.dom), { maxDecimals: g }));
    }
  }, Object.defineProperty(a.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const f = u.get.call(this._hidden);
      return f === "" ? NaN : parseFloat(f);
    },
    set: function(f) {
      const g = typeof f == "number" ? f : parseFloat(f);
      if (this.isTextElement) {
        isNaN(g) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = g, this.dom.setAttribute("data-ln-value", String(g)), this._formatTextContent());
        return;
      }
      if (isNaN(g)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(g);
      const m = this.dom.getAttribute("data-ln-number-decimals");
      this._setDisplayRaw(it(g, X(this.dom), { maxDecimals: m })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(a.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : u.get.call(this.dom);
    }
  }), a.prototype.destroy = function() {
    this.dom[e] && (l.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ln-count:start", this._onCountStart), this.dom.removeEventListener("ln-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(f) {
    const g = f[e];
    !g || !g.isTextElement || g._animating || f.textContent !== g._formattedText && (g._autoValue && f.removeAttribute("data-ln-value"), g._initTextElement());
  }
  K(t, e, a, "ln-number", {
    attributes: s,
    extraAttributes: ["lang"],
    onAttributeChange: i,
    onSubtreeChange: r
  });
})();
const rn = /^(short|medium|long)(\s+datetime)?$/, to = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function eo(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(rn) ? to[t.trim()] : null;
}
function Jt(t) {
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
function Fe(t, e, i, s) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const u = t.getDate(), l = t.getMonth(), o = t.getFullYear(), d = t.getHours(), a = t.getMinutes();
  let r, f;
  const g = (i || "").toLowerCase().split("-")[0];
  let m = !1;
  try {
    const _ = new Intl.DateTimeFormat(i, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    m = !!(s && _ !== g);
  } catch {
    m = !!s;
  }
  if (m && s && s.monthsLong)
    r = s.monthsLong[l];
  else
    try {
      r = new Intl.DateTimeFormat(i, { month: "long" }).format(t);
    } catch {
      r = String(l + 1);
    }
  if (m && s && s.monthsShort)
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
function he(t, e, i, s) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const u = eo(e);
  if (u)
    try {
      const l = new Intl.DateTimeFormat(i, u), o = (i || "").toLowerCase().split("-")[0], d = l.resolvedOptions().locale.toLowerCase().split("-")[0];
      return s && d !== o ? Fe(t, "dd.MM.yyyy", i, s) : l.format(t);
    } catch {
      return Fe(t, "dd.MM.yyyy", i, s);
    }
  return Fe(t, e || "dd.MM.yyyy", i, s);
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
        const _ = ot(c.value);
        _ && c._displayFormatted(_);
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
  function l(h, c, _) {
    q(h.dom, "ln-date:change", {
      value: c,
      formatted: h.dom.value,
      date: _
    }), h.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function o(h, c, _, n) {
    h._setHiddenRaw(c), u.set.call(h._picker, c), h._lastISO = c, n !== void 0 ? (h._isFormatting = !0, h.dom.value = n, h._isFormatting = !1) : _ && h._displayFormatted(_), l(h, c, _);
  }
  function d(h) {
    h._setHiddenRaw(""), u.set.call(h._picker, ""), h._isFormatting = !0, h.dom.value = "", h._isFormatting = !1, h._lastISO = "", l(h, "", null);
  }
  const a = /* @__PURE__ */ new Set();
  let r = !1;
  function f() {
    Gt(), !r && (r = !0, document.addEventListener("ln-core:locale-change", function() {
      a.forEach(function(h) {
        if (h.isTextElement)
          h._formatTextContent();
        else if (h.value) {
          const c = ot(h.value);
          c && h._displayFormatted(c);
        }
      });
    }));
  }
  function g(h) {
    if (h[e]) return h[e];
    h[e] = this, this.dom = h;
    const c = this;
    if (a.add(this), f(), h.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const _ = h.value, n = h.name, p = h.parentNode;
    if (p) {
      const A = p.querySelectorAll("[data-ln-date-dict]");
      for (let E = 0; E < A.length; E++) {
        const v = A[E].getAttribute("data-ln-date-dict");
        if (v) {
          const y = pn(A[E], "data-ln-date-dict-key");
          y["months-long"] && (y.monthsLong = y["months-long"].split(",").map((C) => C.trim())), y["months-short"] && (y.monthsShort = y["months-short"].split(",").map((C) => C.trim())), ui(v, y);
        }
      }
    }
    const b = document.createElement("span");
    b.setAttribute("data-ln-date-field", ""), h.parentNode.insertBefore(b, h), b.appendChild(h), this._wrapper = b;
    const S = document.createElement("input");
    S.type = "hidden", S.name = n, h.removeAttribute("name"), h.hasAttribute("data-ln-fill-as") && S.setAttribute("data-ln-fill-as", h.getAttribute("data-ln-fill-as")), h.insertAdjacentElement("afterend", S), this._hidden = S;
    const k = document.createElement("input");
    k.type = "date", k.tabIndex = -1, k.setAttribute("tabindex", "-1"), k.setAttribute("aria-hidden", "true"), k.setAttribute("aria-label", h.getAttribute("data-ln-date-label") || "Date picker"), k.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", k), this._picker = k, h.type = "text";
    const x = document.createElement("button");
    x.type = "button", x.setAttribute("aria-label", h.getAttribute("data-ln-date-label") || "Open date picker"), x.innerHTML = '<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-calendar"></use></svg>', k.insertAdjacentElement("afterend", x), this._btn = x, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return u.get.call(S);
      },
      set: function(A) {
        if (u.set.call(S, A), A && A !== "") {
          const E = ot(A);
          E && o(c, A, E);
        } else A === "" && d(c);
      }
    }), un(h, u, {
      get: function() {
        return u.get.call(h);
      },
      set: function(A, E) {
        if (c._isFormatting) {
          E(A);
          return;
        }
        if (!A || A === "") {
          E(""), d(c);
          return;
        }
        const v = ot(A) || Jt(A);
        if (v) {
          const y = Ht(v), C = h.getAttribute(t) || "", T = X(h), L = Dt(T), R = he(v, C, T, L);
          E(R), o(c, y, v, R);
        } else
          E(String(A)), d(c);
      }
    }), this._onPickerChange = function() {
      const A = k.value;
      if (A) {
        const E = ot(A);
        E && o(c, A, E);
      } else
        d(c);
    }, k.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const A = c.dom.value.trim();
      if (A === "") {
        c._lastISO !== "" && d(c);
        return;
      }
      if (c._lastISO) {
        const v = ot(c._lastISO);
        if (v) {
          const y = c.dom.getAttribute(t) || "", C = X(c.dom), T = Dt(C);
          if (A === he(v, y, C, T)) return;
        }
      }
      const E = Jt(A);
      if (E) {
        const v = Ht(E);
        o(c, v, E);
      } else if (c._lastISO) {
        const v = ot(c._lastISO);
        v && c._displayFormatted(v);
      } else
        c.dom.value = "";
    }, h.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      c._openPicker();
    }, x.addEventListener("click", this._onBtnClick);
    const w = h.form;
    if (w && (this._form = w, this._onFormReset = function() {
      setTimeout(function() {
        const A = c.dom.value;
        if (A) {
          const E = ot(A) || Jt(A);
          if (E) {
            const v = Ht(E);
            o(c, v, E);
            return;
          }
        }
        d(c);
      }, 0);
    }, w.addEventListener("reset", this._onFormReset)), _ && _ !== "") {
      const A = ot(_);
      A && o(c, _, A);
    }
    return this;
  }
  g.prototype._initTextElement = function() {
    const h = this.dom;
    let c = h.getAttribute("data-ln-value");
    const _ = h.getAttribute("data-ln-date"), n = h.getAttribute("datetime");
    let p = null;
    n !== null && n !== "" ? p = n : _ !== null && _ !== "" && _ !== "true" && !rn.test(_) && (p = _);
    const b = this._autoValue && c !== null && c === this._mirrorValue;
    b && (p !== null || h.textContent !== this._formattedText) && (c = null);
    let S = null;
    h.tagName === "TIME" && n !== null && n !== "" ? S = n : c !== null && c !== "" ? S = c : p !== null ? S = p : S = h.textContent.trim();
    const k = ot(S) || Jt(S);
    if (k && !isNaN(k.getTime())) {
      const x = Ht(k);
      this._rawValue = x, h.tagName !== "TIME" && (!h.hasAttribute("data-ln-value") || b) && (this._autoValue = !0, this._mirrorValue = x, h.getAttribute("data-ln-value") !== x && h.setAttribute("data-ln-value", x)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, g.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const h = ot(this._rawValue);
      if (h) {
        let _ = this.dom.getAttribute("data-ln-date-format");
        if (!_) {
          const S = this.dom.getAttribute("data-ln-date");
          S && rn.test(S) && (_ = S);
        }
        const n = X(this.dom), p = Dt(n), b = he(h, _ || "medium", n, p);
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
    u.set.call(this._hidden, h);
  }, g.prototype._displayFormatted = function(h) {
    const c = this.dom.getAttribute(t) || "", _ = X(this.dom), n = Dt(_);
    this._isFormatting = !0, this.dom.value = he(h, c, _, n), this._isFormatting = !1;
  }, Object.defineProperty(g.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : u.get.call(this._hidden);
    },
    set: function(h) {
      if (this.isTextElement) {
        if (!h || h === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ln-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const _ = ot(h) || Jt(h);
        if (!_) return;
        const n = Ht(_);
        this._rawValue = n, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", n) : this.dom.setAttribute("data-ln-value", n), this._formatTextContent();
        return;
      }
      if (!h || h === "") {
        d(this);
        return;
      }
      const c = ot(h);
      c && o(this, h, c);
    }
  }), Object.defineProperty(g.prototype, "date", {
    get: function() {
      const h = this.value;
      return h ? ot(h) : null;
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
    if (a.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const h = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", h && (this.dom.value = h), delete this.dom[e];
  };
  function m(h) {
    const c = h[e];
    !c || !c.isTextElement || h.textContent !== c._formattedText && (c._autoValue && h.removeAttribute("data-ln-value"), c._initTextElement());
  }
  K(t, e, g, "ln-date", {
    attributes: s,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: i,
    onSubtreeChange: m
  });
})();
(function() {
  const t = "data-ln-nav", e = "lnNav";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-nav": { effect: o, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ln-nav-exact": { prop: "exact", read: qt, effect: o, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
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
    if (!this.activeClass || V(this.dom, "ln-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const a = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, f = l(r), g = [];
    for (const m of a) {
      const h = m.getAttribute("href");
      if (!h || h === "#" || h.startsWith("#") || h.startsWith("javascript:") || h.startsWith("mailto:") || h.startsWith("tel:")) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      if (m.hostname && m.hostname !== window.location.hostname) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      const c = l(h), _ = c === f, n = !this.exact && c !== "/" && f.startsWith(c + "/");
      _ || n ? (m.classList.add(this.activeClass), m.setAttribute("aria-current", "page"), g.push(m)) : (m.classList.remove(this.activeClass), m.removeAttribute("aria-current"));
    }
    q(this.dom, "ln-nav:update", { target: this.dom, activeLinks: g });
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
        const f = r.activeClass, g = d.getAttribute(t) || "active";
        if (f !== g) {
          const m = d.querySelectorAll("a");
          for (const h of m)
            f && h.classList.remove(f);
          r.activeClass = g;
        }
      }
      r.update();
    }
  }
  K(t, e, u, "ln-nav", {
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
    const g = f.persist;
    if (u.has(g.attr) || (u.add(g.attr), le([g.attr], function(c, _) {
      if (!c.hasAttribute("data-ln-persist") || g.hashActive && g.hashActive(c)) return;
      const n = e(c, _);
      if (!n || !s()) return;
      const p = c.getAttribute(_);
      try {
        p === null ? localStorage.removeItem(n) : localStorage.setItem(n, p);
      } catch {
      }
    })), g.hashActive && g.hashActive(o)) return;
    const m = e(o, g.attr);
    if (!m || !s()) return;
    const h = localStorage.getItem(m);
    h !== null && o.setAttribute(g.attr, h);
  }
  br(l);
})();
function zn(t, e, i, s) {
  const u = (t || "").toLowerCase().trim();
  if (u) return u;
  if ((e || "").toUpperCase() !== "A") return "";
  const l = i || "";
  if (!l.startsWith("#")) return "";
  const o = l.slice(1);
  if (!o) return "";
  const d = o.split("&"), a = (s || "").toLowerCase().trim();
  if (a)
    for (const g of d) {
      const m = g.indexOf(":");
      if (m > 0 && g.slice(0, m).toLowerCase().trim() === a)
        return g.slice(m + 1).toLowerCase().trim();
    }
  const r = d[d.length - 1] || "", f = r.indexOf(":");
  return (f > 0 ? r.slice(f + 1) : r).toLowerCase().trim();
}
function Wn(t, e) {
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
function jn(t, e, i) {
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
    "data-ln-tabs-focus": { prop: "autoFocus", read: qt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ln-tabs-key": { prop: "nsKey", read: s, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ln-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ln-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" }
  }, l = Q(u);
  function o(a) {
    return this.dom = a, $(this, a, l), this.activeKey = null, d.call(this), this;
  }
  function d() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ln-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ln-panel]"));
    const a = this.tabs.map((g) => ({
      tagName: g.tagName,
      href: g.getAttribute("href")
    })), r = Wn(a, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? console.warn('[ln-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && console.warn("[ln-tabs] Anchor triggers need a hash namespace — add id or data-ln-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const g of this.tabs) {
      const m = zn(g.getAttribute("data-ln-tab"), g.tagName, g.getAttribute("href"), this.nsKey);
      m ? this.mapTabs[m] = g : console.warn('[ln-tabs] Trigger has no resolvable key — needs `data-ln-tab="key"` or `<a href="#…">`.', g);
    }
    for (const g of this.panels) {
      const m = (g.getAttribute("data-ln-panel") || "").toLowerCase().trim();
      m && (this.mapPanels[m] = g);
    }
    this.defaultKey = (this.dom.getAttribute("data-ln-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const f = this;
    this._clickHandlers = [];
    for (const g of this.tabs) {
      if (g[e + "Trigger"]) continue;
      const m = function(h) {
        const c = g.tagName === "A";
        if (!c && (h.ctrlKey || h.metaKey || h.button === 1)) return;
        const _ = zn(g.getAttribute("data-ln-tab"), g.tagName, g.getAttribute("href"), f.nsKey);
        _ && (c && !vn(h) || (f.hashEnabled ? dt(f.nsKey) === _ ? f.dom.setAttribute("data-ln-tabs-active", _) : bt(f.nsKey, _) : f.dom.setAttribute("data-ln-tabs-active", _)));
      };
      g.addEventListener("click", m), g[e + "Trigger"] = m, f._clickHandlers.push({ el: g, handler: m });
    }
    if (this._onRequestSelect = function(g) {
      const m = g.detail && (g.detail.key || g.detail.tab);
      m && f.select(m);
    }, this.dom.addEventListener("ln-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!f.hashEnabled) return;
      const g = dt(f.nsKey);
      f.dom.setAttribute("data-ln-tabs-active", g !== null ? g : f.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const g = jn(this.dom.getAttribute("data-ln-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ln-tabs-active", g);
    }
  }
  o.prototype.select = function(a) {
    const r = (a + "").toLowerCase().trim();
    r && (this.hashEnabled ? dt(this.nsKey) === r ? this.dom.setAttribute("data-ln-tabs-active", r) : bt(this.nsKey, r) : this.dom.setAttribute("data-ln-tabs-active", r));
  }, o.prototype._applyActive = function(a) {
    var f;
    if (a = jn(a, Object.keys(this.mapPanels), this.defaultKey), a === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && V(this.dom, "ln-tabs:before-change", {
      key: a,
      previousKey: r,
      tab: this.mapTabs[a],
      panel: this.mapPanels[a],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ln-tabs-active", r), this.hashEnabled && dt(this.nsKey) !== r && bt(this.nsKey, r));
      return;
    }
    this.activeKey = a;
    for (const g in this.mapTabs) {
      const m = this.mapTabs[g];
      g === a ? (m.hasAttribute("data-active") || m.setAttribute("data-active", ""), m.getAttribute("aria-selected") !== "true" && m.setAttribute("aria-selected", "true")) : (m.hasAttribute("data-active") && m.removeAttribute("data-active"), m.getAttribute("aria-selected") !== "false" && m.setAttribute("aria-selected", "false"));
    }
    for (const g in this.mapPanels) {
      const m = this.mapPanels[g], h = g === a;
      m.hidden !== !h && (m.hidden = !h), m.classList.contains("hidden") !== !h && m.classList.toggle("hidden", !h);
      const c = h ? "false" : "true";
      m.getAttribute("aria-hidden") !== c && m.setAttribute("aria-hidden", c);
    }
    if (this.autoFocus) {
      const g = (f = this.mapPanels[a]) == null ? void 0 : f.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      g && setTimeout(() => g.focus({ preventScroll: !0 }), 0);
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
  }, K(t, e, o, "ln-tabs", {
    attributes: u,
    persist: {
      attr: "data-ln-tabs-active",
      hashActive: function(a) {
        const r = Array.from(a.querySelectorAll("[data-ln-tab]")).map(function(g) {
          return { tagName: g.tagName, href: g.getAttribute("href") };
        }), f = (a.getAttribute("data-ln-tabs-key") || a.id || "").toLowerCase().trim();
        return Wn(r, f).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ln-toggle", e = "lnToggle", i = "data-ln-toggle-for", s = "data-ln-toggle-action";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-toggle": { effect: m, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ln-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ln-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, l = /* @__PURE__ */ new Set();
  let o = null;
  function d(h, c) {
    return c === "open" ? "open" : c === "close" || h === "open" ? "close" : "open";
  }
  function a() {
    o || (o = function(h) {
      if (Nt(h)) return;
      const c = h.target.closest("[" + i + "]");
      if (!c || ln(c)) return;
      const _ = c.getAttribute(i);
      if (!_) return;
      const n = document.getElementById(_);
      if (!n || !n[e]) return;
      h.preventDefault();
      const p = c.getAttribute(s) || "toggle", b = n.getAttribute(t);
      n.setAttribute(t, d(b, p));
    }, document.addEventListener("click", o));
  }
  function r() {
    l.size > 0 || !o || (document.removeEventListener("click", o), o = null);
  }
  function f(h, c) {
    if (!h || !h.id) return;
    const _ = document.querySelectorAll(
      "[" + i + '="' + h.id + '"]'
    );
    for (let n = 0; n < _.length; n++)
      _[n].setAttribute("aria-expanded", c ? "true" : "false");
  }
  function g(h) {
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
  g.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, g.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, g.prototype.toggle = function() {
    const h = this.dom.getAttribute(t);
    this.dom.setAttribute(t, d(h, "toggle"));
  }, g.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ln-toggle:request-toggle", this._onRequestToggle), l.delete(this), delete this.dom[e], r());
  };
  function m(h) {
    const c = h[e];
    if (!c) return;
    const n = h.getAttribute(t) === "open";
    if (n !== c.isOpen)
      if (n) {
        if (V(h, "ln-toggle:before-open", { target: h }).defaultPrevented) {
          h.setAttribute(t, "close");
          return;
        }
        c.isOpen = !0, h.classList.add("open"), f(h, !0), q(h, "ln-toggle:open", { target: h });
      } else {
        if (V(h, "ln-toggle:before-close", { target: h }).defaultPrevented) {
          h.setAttribute(t, "open");
          return;
        }
        c.isOpen = !1, h.classList.remove("open"), f(h, !1), q(h, "ln-toggle:close", { target: h });
      }
  }
  K(t, e, g, "ln-toggle", {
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
  }, K(t, e, s, "ln-accordion", {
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
          const m = d._getMenuItems();
          m.length > 0 && d._focusItem(m, a.key === "ArrowDown" ? 0 : m.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const g = f.indexOf(document.activeElement);
      if (a.key === "ArrowDown") {
        a.preventDefault();
        const m = g < f.length - 1 ? g + 1 : 0;
        d._focusItem(f, m);
      } else if (a.key === "ArrowUp") {
        a.preventDefault();
        const m = g > 0 ? g - 1 : f.length - 1;
        d._focusItem(f, m);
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
    const o = this.triggerBtn.getBoundingClientRect(), d = Ye(this.toggleEl), a = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || i, f = Te(o, d, r, a), g = f.top + "px", m = f.left + "px";
    this.toggleEl.style.top !== g && (this.toggleEl.style.top = g), this.toggleEl.style.left !== m && (this.toggleEl.style.left = m), this.toggleEl.getAttribute("data-ln-dropdown-placement") !== f.placement && this.toggleEl.setAttribute("data-ln-dropdown-placement", f.placement);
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
  }, K(t, e, l, "ln-dropdown", {
    attributes: s
  });
})();
(function() {
  const t = "data-ln-popover", e = "lnPopover", i = "data-ln-popover-for", s = "data-ln-popover-position";
  if (window[e] !== void 0) return;
  const u = {
    "data-ln-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: g, description: "Control state of the popover" },
    "data-ln-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ln-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ln-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, l = [];
  let o = null;
  function d() {
    o || (o = function(m) {
      if (m.key !== "Escape" || l.length === 0) return;
      l[l.length - 1].close();
    }, document.addEventListener("keydown", o));
  }
  function a() {
    l.length > 0 || o && (document.removeEventListener("keydown", o), o = null);
  }
  function r(m) {
    this.dom = m, this.isOpen = m.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const h = this;
    return this._onRequestOpen = function(c) {
      const _ = c.detail && c.detail.trigger ? c.detail.trigger : null;
      h.open(_);
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function(c) {
      const _ = c.detail && c.detail.trigger ? c.detail.trigger : null;
      h.toggle(_);
    }, this._onNativeToggle = function(c) {
      c.newState === "closed" && h.isOpen && (h._applyClose(), h.dom.setAttribute(t, "closed"));
    }, m.addEventListener("ln-popover:request-open", this._onRequestOpen), m.addEventListener("ln-popover:request-close", this._onRequestClose), m.addEventListener("ln-popover:request-toggle", this._onRequestToggle), m.addEventListener("toggle", this._onNativeToggle), m.hasAttribute("tabindex") || m.setAttribute("tabindex", "-1"), m.hasAttribute("role") || m.setAttribute("role", "dialog"), m.hasAttribute("popover") || m.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  r.prototype.open = function(m) {
    this.isOpen || (this.trigger = m || null, this.dom.setAttribute(t, "open"));
  }, r.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, r.prototype.toggle = function(m) {
    this.isOpen ? this.close() : this.open(m);
  }, r.prototype._applyOpen = function(m) {
    this.isOpen = !0, m && (this.trigger = m), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const h = Ye(this.dom);
    if (this.trigger) {
      const p = this.trigger.getBoundingClientRect(), b = this.dom.getAttribute(s) || "bottom", S = Te(p, h, b, 8);
      this.dom.style.top = S.top + "px", this.dom.style.left = S.left + "px", this.dom.setAttribute("data-ln-popover-placement", S.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const c = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), _ = Array.prototype.find.call(c, ee);
    _ ? _.focus() : this.dom.focus();
    const n = this;
    this._boundDocClick = function(p) {
      n.dom.contains(p.target) || n.trigger && n.trigger.contains(p.target) || n.close();
    }, n._docClickTimeout = setTimeout(function() {
      n._docClickTimeout = null, document.addEventListener("click", n._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!n.trigger || !document.contains(n.dom)) return;
      const p = n.trigger.getBoundingClientRect(), b = Ye(n.dom), S = n.dom.getAttribute(s) || "bottom", k = Te(p, b, S, 8), x = k.top + "px", w = k.left + "px";
      n.dom.style.top !== x && (n.dom.style.top = x), n.dom.style.left !== w && (n.dom.style.left = w), n.dom.getAttribute("data-ln-popover-placement") !== k.placement && n.dom.setAttribute("data-ln-popover-placement", k.placement);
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
    const m = l.indexOf(this);
    m !== -1 && l.splice(m, 1), a(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, q(this.dom, "ln-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ln-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ln-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function f(m) {
    this.dom = m;
    const h = m.getAttribute(i);
    return m.setAttribute("aria-haspopup", "dialog"), m.setAttribute("aria-expanded", "false"), m.setAttribute("aria-controls", h), this._onClick = function(c) {
      if (c.ctrlKey || c.metaKey || c.button === 1) return;
      c.preventDefault();
      const _ = document.getElementById(h);
      if (!_) return;
      _[e] && (_[e].trigger = m);
      const n = _.getAttribute(t);
      _.setAttribute(t, n === "open" ? "closed" : "open");
    }, m.addEventListener("click", this._onClick), this;
  }
  f.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function g(m) {
    const h = m[e];
    if (!h) return;
    const _ = m.getAttribute(t) === "open";
    if (_ !== h.isOpen)
      if (_) {
        if (V(m, "ln-popover:before-open", {
          popoverId: m.id,
          target: m,
          trigger: h.trigger
        }).defaultPrevented) {
          m.setAttribute(t, "closed");
          return;
        }
        h._applyOpen(h.trigger);
      } else {
        if (V(m, "ln-popover:before-close", {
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
  K(t, e, r, "ln-popover", {
    attributes: u
  }), K(i, e + "Trigger", f, "ln-popover-trigger");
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
  let o = 0, d = null, a = null, r = null, f = null, g = null, m = null;
  function h() {
    return d && d.parentNode || (d = document.getElementById(u), d || (d = document.createElement("div"), d.id = u, document.body.appendChild(d)), d.hasAttribute("popover") || d.setAttribute("popover", "manual")), d;
  }
  function c() {
    m || (m = function(S) {
      S.key === "Escape" && p();
    }, document.addEventListener("keydown", m));
  }
  function _() {
    m && (document.removeEventListener("keydown", m), m = null);
  }
  function n(S) {
    if (r === S) return;
    p();
    const k = S.getAttribute(e) || S.getAttribute("title");
    if (!k) return;
    h(), typeof d.showPopover == "function" && d.showPopover(), S.hasAttribute("title") && (f = S.getAttribute("title"), S.removeAttribute("title"));
    const x = S.getAttribute("aria-describedby");
    x ? g = x : g = null;
    const w = document.createElement("div");
    w.className = "ln-tooltip", w.textContent = k, S[s + "Uid"] || (o += 1, S[s + "Uid"] = "ln-tooltip-" + o), w.id = S[s + "Uid"], d.appendChild(w);
    const A = w.offsetWidth, E = w.offsetHeight, v = S.getBoundingClientRect(), y = S.getAttribute(i) || "top", C = Te(v, { width: A, height: E }, y, 6);
    w.style.top = C.top + "px", w.style.left = C.left + "px", w.setAttribute("data-ln-tooltip-placement", C.placement), g ? S.setAttribute("aria-describedby", g + " " + w.id) : S.setAttribute("aria-describedby", w.id), a = w, r = S, c();
  }
  function p() {
    if (!a) {
      _();
      return;
    }
    r && (g !== null ? r.setAttribute("aria-describedby", g) : r.removeAttribute("aria-describedby"), g = null, f !== null && r.setAttribute("title", f)), f = null, a.parentNode && a.parentNode.removeChild(a), a = null, r = null, d && typeof d.hidePopover == "function" && d.matches(":popover-open") && d.hidePopover(), _();
  }
  function b(S) {
    return this.dom = S, S.hasAttribute("data-ln-tooltip-enhanced") || (S.setAttribute("data-ln-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      n(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && p();
    }, this._onFocus = function() {
      n(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && p();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  b.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && p(), this._addedEnhancedAttr && S.removeAttribute("data-ln-tooltip-enhanced"), delete S[s], delete S[s + "Uid"];
  }, K(
    "[" + t + "], [data-ln-tooltip-enhanced], [" + e + "][title]",
    s,
    b,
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
    "data-ln-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Vt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ln-toast-max": { prop: "max", type: "integer", read: Vt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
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
    const p = Array.from(n.querySelectorAll("[data-ln-toast-item]"));
    for (; p.length > this.max; ) n.removeChild(p.shift());
    for (const b of p) h(b, this);
    return p.length > 0 && l(n), this;
  }
  d.prototype.enqueue = function(n) {
    if (!n) return;
    const p = a(n, this.dom);
    if (!p) return;
    const b = Number.isFinite(n.timeout) ? n.timeout : this.timeoutDefault;
    f(this, p), b > 0 && (p._timer = setTimeout(() => g(p), b));
  }, d.prototype.clear = function() {
    for (const n of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
      g(n);
  }, d.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const n of Array.from(this.dom.querySelectorAll("[data-ln-toast-item]")))
        g(n);
      o(this.dom), delete this.dom[e];
    }
  };
  function a(n, p) {
    const b = ((n.type || "") + "").trim().toLowerCase(), S = rt(p, i, "ln-toast");
    if (!S)
      return console.warn('[ln-toast] Template "' + i + '" not found'), null;
    st(S, {
      type: b,
      title: n.title,
      message: typeof n.message == "string" ? n.message : void 0
    });
    const k = S.firstElementChild;
    if (!k) return null;
    k.hasAttribute("data-ln-toast-item") || k.setAttribute("data-ln-toast-item", ""), k.classList.add("ln-enter");
    const x = k.querySelector('[data-ln-field="message"]');
    x && r(x, n);
    const w = k.querySelector("[data-ln-toast-close]");
    return w && w.addEventListener("click", function() {
      g(k);
    }), k;
  }
  function r(n, p) {
    if (Array.isArray(p.message)) {
      const b = document.createElement("ul");
      for (const S of p.message) {
        const k = document.createElement("li");
        k.textContent = S, b.appendChild(k);
      }
      n.appendChild(b);
    }
    if (p.data && p.data.errors) {
      const b = document.createElement("ul");
      for (const S of Object.values(p.data.errors).flat()) {
        const k = document.createElement("li");
        k.textContent = S, b.appendChild(k);
      }
      n.appendChild(b);
    }
  }
  function f(n, p) {
    const b = Array.from(n.dom.querySelectorAll("[data-ln-toast-item]"));
    for (; b.length >= n.max && b.length > 0; ) n.dom.removeChild(b.shift());
    n.dom.appendChild(p), l(n.dom), requestAnimationFrame(() => p.classList.remove("ln-enter"));
  }
  function g(n) {
    if (!n || !n.parentNode) return;
    const p = n.parentNode;
    clearTimeout(n._timer), n.classList.remove("ln-enter"), n.classList.add("ln-out"), setTimeout(() => {
      n.parentNode && (n.parentNode.removeChild(n), o(p));
    }, 200);
  }
  function m(n) {
    let p = n && n.container;
    return typeof p == "string" && (p = document.querySelector(p)), p instanceof HTMLElement || (p = document.querySelector("[" + t + "]") || document.getElementById("ln-toast-container")), p || null;
  }
  function h(n, p) {
    if (n._lnToastHydrated) return;
    n._lnToastHydrated = !0;
    const b = n.querySelector("[data-ln-toast-close]");
    b && b.addEventListener("click", function() {
      g(n);
    });
    const S = +(n.getAttribute("data-ln-toast-timeout") ?? p.timeoutDefault);
    S > 0 && (n._timer = setTimeout(function() {
      g(n);
    }, S));
  }
  function c(n) {
    const p = n.detail || {}, b = m(p);
    if (!b) {
      console.warn("[ln-toast] No toast container found");
      return;
    }
    (b[e] || (b[e] = new d(b))).enqueue(p);
  }
  function _(n) {
    const p = n && n.detail || {};
    if (p.container) {
      const b = m(p);
      b && (b[e] || (b[e] = new d(b))).clear();
    } else {
      const b = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(b))
        (S[e] || (S[e] = new d(S))).clear();
    }
  }
  vt(function() {
    window.addEventListener("ln-toast:enqueue", c), window.addEventListener("ln-toast:clear", _), window.addEventListener("ln-modal:open", function() {
      const n = document.querySelectorAll("[" + t + "], #ln-toast-container");
      for (const p of Array.from(n))
        p.querySelectorAll("[data-ln-toast-item]").length > 0 && l(p);
    });
  }, "ln-toast"), K(t, e, d, "ln-toast", {
    attributes: s
  });
})();
function no(t) {
  if (!t) return null;
  const e = String(t).split(",").map((i) => i.trim().toLowerCase()).filter(Boolean).map((i) => i.startsWith(".") ? i.slice(1) : i);
  return e.length ? e : null;
}
function tr(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function io(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const i = tr(t.name), s = String(t.type || "").toLowerCase();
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
function ro(t, e = "en", i = {}) {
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
    "data-ln-upload": { prop: "uploadUrl", read: G, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ln-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ln-upload-delete": { prop: "deleteUrlPattern", read: G, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ln-upload-max-size": { prop: "maxSize", read: Vt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ln-upload-max-files": { prop: "maxFiles", read: Vt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ln-upload-file-field": { prop: "fileFieldName", read: G, type: "string", fallback: i, description: "Form data field name used for file payloads" },
    "data-ln-upload-ids-field": { prop: "idsFieldName", read: G, type: "string", fallback: s, description: "Form field name for submitting uploaded file IDs" },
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
  function o(r, f, g) {
    return ro(r, f, g);
  }
  function d() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function a(r) {
    this.dom = r, $(this, r, l), this.dict = pn(r, "data-ln-upload-dict"), this.locale = X(r), this.zone = r.querySelector("[data-ln-upload-zone]") || r, this.list = r.querySelector("[data-ln-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || console.warn('[ln-upload] Missing <input type="file"> in container:', r);
    const f = r.getAttribute("data-ln-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = no(f), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  a.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const f = this.list.querySelectorAll("[data-ln-upload-item]");
    for (let m = 0; m < f.length; m++) {
      const h = f[m], c = h.getAttribute("data-ln-upload-id"), _ = "file-" + ++r.fileIdCounter;
      h.setAttribute("data-ln-upload-local-id", _);
      const n = h.querySelector('[data-ln-field="name"]'), p = h.querySelector('[data-ln-field="sizeText"]'), b = h.getAttribute("data-ln-upload-size"), S = b ? parseInt(b, 10) : null;
      r.uploadedFiles.set(_, {
        serverId: c || null,
        name: n ? n.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : p ? p.textContent.trim() : ""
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
  }, a.prototype._syncHiddenInputs = function() {
    const r = this, f = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < f.length; g++)
      f[g].name === r.idsFieldName && f[g].remove();
    for (const [, g] of this.uploadedFiles)
      if (g.serverId) {
        const m = document.createElement("input");
        m.type = "hidden", m.name = r.idsFieldName, m.value = g.serverId, r.dom.appendChild(m);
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
      const g = f.target.closest('[data-ln-upload-action="remove"]');
      if (!g || !r.list || !r.list.contains(g) || g.disabled) return;
      const m = g.closest("[data-ln-upload-item]");
      if (m) {
        const h = m.getAttribute("data-ln-upload-local-id");
        h && r.remove(h);
      }
    }, this._onRequestUpload = function(f) {
      f.detail && f.detail.files && r.upload(f.detail.files);
    }, this._onRequestRemove = function(f) {
      if (f.detail) {
        const g = f.detail.localId !== void 0 ? f.detail.localId : f.detail.serverId;
        g !== void 0 && r.remove(g);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ln-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ln-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ln-upload:request-clear", this._onRequestClear);
  }, a.prototype.upload = function(r) {
    const f = this, g = Array.from(r);
    for (let m = 0; m < g.length; m++) {
      const h = g[m];
      if (f.maxFiles > 0 && f.uploadedFiles.size >= f.maxFiles) {
        q(f.dom, "ln-upload:invalid", {
          file: h,
          reason: "max-files"
        });
        continue;
      }
      if (!io(h, f.allowedExts)) {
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
      V(f.dom, "ln-upload:before-upload", { file: h }).defaultPrevented || f._uploadSingleFile(h);
    }
  }, a.prototype._uploadSingleFile = function(r) {
    const f = this, g = "file-" + ++f.fileIdCounter, m = tr(r.name);
    let h = null;
    if (this.list) {
      const b = rt(this.dom, "ln-upload-item", "ln-upload");
      if (b && (h = b.firstElementChild, h)) {
        h.setAttribute("data-ln-upload-item", ""), h.setAttribute("data-ln-upload-local-id", g), h.setAttribute("data-ln-upload-ext", m), h.setAttribute("data-ln-upload-state", "uploading"), st(h, {
          name: r.name,
          sizeText: "0%",
          removeLabel: f.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = h.querySelector('[data-ln-upload-action="remove"]');
        S && (S.disabled = !0);
        const k = h.querySelector("[data-ln-progress]");
        k && k.setAttribute("data-ln-progress", "0"), f.list.appendChild(h);
      }
    }
    const c = new FormData();
    c.append(f.fileFieldName, r);
    const _ = this.dom.querySelectorAll("input, select, textarea");
    for (let b = 0; b < _.length; b++) {
      const S = _[b];
      !S.name || S.name === f.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || c.append(S.name, S.value);
    }
    const n = new XMLHttpRequest();
    f.uploadedFiles.set(g, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: n
    }), n.upload.addEventListener("progress", function(b) {
      if (b.lengthComputable) {
        const S = Math.round(b.loaded / b.total * 100);
        if (h) {
          const k = h.querySelector("[data-ln-progress]");
          k && k.setAttribute("data-ln-progress", String(S)), st(h, { sizeText: S + "%" });
        }
        q(f.dom, "ln-upload:progress", {
          localId: g,
          file: r,
          percent: S,
          loaded: b.loaded,
          total: b.total
        });
      }
    }), n.addEventListener("load", function() {
      const b = f.uploadedFiles.get(g);
      if (b && delete b.xhr, n.status >= 200 && n.status < 300) {
        let S;
        try {
          S = JSON.parse(n.responseText);
        } catch (x) {
          p(f.dict.error || "Error", n.status, x);
          return;
        }
        const k = S.id || S.serverId;
        if (h) {
          h.removeAttribute("data-ln-upload-state"), k && h.setAttribute("data-ln-upload-id", String(k)), st(h, {
            sizeText: o(S.size || r.size, f.locale, f.dict),
            uploading: !1
          });
          const x = h.querySelector('[data-ln-upload-action="remove"]');
          x && (x.disabled = !1);
        }
        b && (b.serverId = k, b.size = S.size || r.size, b.name = S.name || r.name), f._syncHiddenInputs(), q(f.dom, "ln-upload:uploaded", {
          localId: g,
          serverId: k,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(n.responseText).message || "";
        } catch {
        }
        p(S, n.status, null);
      }
    }), n.addEventListener("error", function() {
      const b = f.uploadedFiles.get(g);
      b && delete b.xhr, p("", 0, null);
    });
    function p(b, S, k) {
      if (h) {
        h.setAttribute("data-ln-upload-state", "error"), st(h, {
          sizeText: f.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const x = h.querySelector('[data-ln-upload-action="remove"]');
        x && (x.disabled = !1);
      }
      q(f.dom, "ln-upload:error", {
        file: r,
        message: b,
        status: S,
        error: k
      });
    }
    f.uploadUrl ? (n.open("POST", f.uploadUrl), n.setRequestHeader("X-CSRF-TOKEN", d()), n.setRequestHeader("X-Requested-With", "XMLHttpRequest"), n.setRequestHeader("Accept", "application/json"), n.send(c)) : console.warn("[ln-upload] No upload URL configured (missing data-ln-upload)");
  }, a.prototype.remove = function(r) {
    const f = this;
    let g = null, m = null;
    if (f.uploadedFiles.has(r))
      g = r, m = f.uploadedFiles.get(r);
    else
      for (const [n, p] of f.uploadedFiles)
        if (String(p.serverId) === String(r)) {
          g = n, m = p;
          break;
        }
    if (!g || !m || V(f.dom, "ln-upload:before-remove", {
      localId: g,
      serverId: m.serverId
    }).defaultPrevented) return;
    const c = f.list ? f.list.querySelector('[data-ln-upload-local-id="' + g + '"]') : null;
    if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), !m.serverId) {
      c && c.remove(), f.uploadedFiles.delete(g), f._syncHiddenInputs(), q(f.dom, "ln-upload:removed", { localId: g, serverId: null });
      return;
    }
    let _ = null;
    if (f.deleteUrlPattern ? _ = f.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : f.uploadUrl && f.uploadUrl.includes("{id}") && (_ = f.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), !_) {
      c && c.remove(), f.uploadedFiles.delete(g), f._syncHiddenInputs(), q(f.dom, "ln-upload:removed", { localId: g, serverId: m.serverId });
      return;
    }
    c && (c.setAttribute("data-ln-upload-state", "deleting"), st(c, { deleting: !0 })), fetch(_, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": d(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(n) {
      n.ok ? (c && c.remove(), f.uploadedFiles.delete(g), f._syncHiddenInputs(), q(f.dom, "ln-upload:removed", {
        localId: g,
        serverId: m.serverId
      })) : (c && (c.removeAttribute("data-ln-upload-state"), st(c, { deleting: !1 })), q(f.dom, "ln-upload:error", {
        file: m,
        message: "",
        status: n.status
      }));
    }).catch(function(n) {
      c && (c.removeAttribute("data-ln-upload-state"), st(c, { deleting: !1 })), q(f.dom, "ln-upload:error", {
        file: m,
        message: "",
        status: 0,
        error: n
      });
    });
  }, a.prototype.clear = function() {
    const r = this;
    if (!V(r.dom, "ln-upload:before-clear", {}).defaultPrevented) {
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
  }, K(t, e, a, "ln-upload", {
    attributes: u
  });
})();
function er(t, e) {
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
function nr(t) {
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
function ir(t) {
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
function rr(t, e) {
  const i = String(e || "ln-ashlar");
  let s;
  typeof TextEncoder < "u" ? s = new TextEncoder().encode(i) : typeof Buffer < "u" ? s = Buffer.from(i, "utf-8") : s = [108, 110];
  const u = s.length || 1, l = new Uint8Array(t.length);
  for (let o = 0; o < t.length; o++)
    l[o] = t[o] ^ s[o % u];
  return l;
}
function or(t, e = "ln-ashlar") {
  if (t == null || t === "") return "";
  const i = String(t);
  let s;
  if (typeof TextEncoder < "u")
    s = new TextEncoder().encode(i);
  else if (typeof Buffer < "u")
    s = Buffer.from(i, "utf-8");
  else
    return "";
  const u = rr(s, e);
  let l = "";
  for (let o = 0; o < u.length; o++)
    l += String.fromCharCode(u[o]);
  return typeof btoa < "u" ? btoa(l) : typeof Buffer < "u" ? Buffer.from(u).toString("base64") : "";
}
function sr(t, e = "ln-ashlar") {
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
    const l = rr(u, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(l);
    if (typeof Buffer < "u")
      return Buffer.from(l).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function ar(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ln-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), i = e === "xor" || e === "base64" ? e : "rot", s = Number(t.shift) || 13, u = t.key || "ln-ashlar";
    return { codec: i, shift: s, key: u };
  }
  return { codec: "rot", shift: 13, key: "ln-ashlar" };
}
function oo(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const i = ar(e);
  return i.codec === "base64" ? nr(t) : i.codec === "xor" ? or(t, i.key) : t.replace(/[a-zA-Z0-9]/g, (s) => er(s, i.shift));
}
function Pe(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const i = ar(e);
  return i.codec === "base64" ? ir(t) : i.codec === "xor" ? sr(t, i.key) : t.replace(/[a-zA-Z0-9]/g, (s) => er(s, -i.shift));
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
        acceptNode: function(p) {
          return p.parentElement && p.parentElement.hasAttribute("data-ln-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; n.nextNode(); )
        this._originalTextNodes.push({
          node: n.currentNode,
          raw: n.currentNode.nodeValue
        });
    }
    const a = this.dom.getAttribute(t), r = parseInt(a, 10), f = isNaN(r) ? 13 : r, g = (this.dom.getAttribute("data-ln-obfuscator-codec") || "").toLowerCase().trim(), m = this.dom.getAttribute("data-ln-obfuscator-key");
    let h = "rot";
    g === "xor" || g === "base64" ? h = g : m && (h = "xor");
    const c = m || "ln-ashlar", _ = { codec: h, shift: f, key: c };
    if (this._originalTextNodes)
      for (let n = 0; n < this._originalTextNodes.length; n++) {
        const p = this._originalTextNodes[n];
        p.node && p.raw && p.raw.length > 0 && (p.node.nodeValue = Pe(p.raw, _));
      }
    if (o && this._originalHref) {
      const n = Pe(this._originalHref, _);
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
  const l = K(t, e, u, "ln-obfuscator", {
    attributes: s
  });
  l.obfuscate = oo, l.deobfuscate = Pe, l.utf8ToBase64 = nr, l.base64ToUtf8 = ir, l.xorObfuscate = or, l.xorDeobfuscate = sr;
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
  const o = K(t, e, l, "ln-external-links", {
    attributes: i,
    onAttributeChange: function(d) {
      d[e].sync();
    }
  });
  o.process = function(d) {
    const a = d || document.body;
    o(a);
    for (const r of a.querySelectorAll(t)) r[e].sync();
  }, Gt(), document.addEventListener("ln-core:locale-change", function() {
    for (const d of document.querySelectorAll("[data-ln-external-links-hint]"))
      d.textContent = u(d.parentElement);
  }), vt(function() {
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
  function u(p) {
    i && (i.textContent = p, i.classList.add("ln-link-status--visible"));
  }
  function l() {
    i && i.classList.remove("ln-link-status--visible");
  }
  function o(p, b) {
    if (b.target.closest("a, button, input, select, textarea")) return;
    const S = p.querySelector("a");
    if (!S) return;
    const k = S.getAttribute("href");
    if (!k) return;
    if (b.ctrlKey || b.metaKey || b.button === 1) {
      window.open(k, "_blank", "noopener,noreferrer");
      return;
    }
    V(p, "ln-link:navigate", { target: p, href: k, link: S }).defaultPrevented || S.click();
  }
  function d(p) {
    const b = p.querySelector("a");
    if (!b) return;
    const S = b.getAttribute("href");
    S && u(S);
  }
  function a() {
    l();
  }
  function r(p) {
    p[e + "Row"] || !p.querySelector("a") || (p[e + "Row"] = !0, p._lnLinkClick = function(S) {
      o(p, S);
    }, p._lnLinkEnter = function() {
      d(p);
    }, p.addEventListener("click", p._lnLinkClick), p.addEventListener("mouseenter", p._lnLinkEnter), p.addEventListener("mouseleave", a));
  }
  function f(p) {
    p[e + "Row"] && (p._lnLinkClick && p.removeEventListener("click", p._lnLinkClick), p._lnLinkEnter && p.removeEventListener("mouseenter", p._lnLinkEnter), p.removeEventListener("mouseleave", a), delete p._lnLinkClick, delete p._lnLinkEnter, delete p[e + "Row"]);
  }
  function g(p) {
    if (!p[e + "Init"]) return;
    const b = p.tagName;
    if (b === "TABLE" || b === "TBODY") {
      const S = b === "TABLE" && p.querySelector("tbody") || p;
      for (const k of S.querySelectorAll("tr"))
        f(k);
    } else
      f(p);
    delete p[e + "Init"];
  }
  function m(p) {
    if (p[e + "Init"]) return;
    p[e + "Init"] = !0;
    const b = p.tagName;
    if (b === "TABLE" || b === "TBODY") {
      const S = b === "TABLE" && p.querySelector("tbody") || p;
      for (const k of S.querySelectorAll("tr"))
        r(k);
    } else
      r(p);
  }
  function h(p) {
    p.hasAttribute && p.hasAttribute(t) && m(p);
    const b = p.querySelectorAll ? p.querySelectorAll("[" + t + "]") : [];
    for (const S of b)
      m(S);
  }
  function c() {
    vt(function() {
      yn({
        query: "[" + t + "]",
        onInit: function(p) {
          h(p);
        },
        onSubtreeChange: function(p, b) {
          for (let S = 0; S < b.addedNodes.length; S++) {
            const k = b.addedNodes[S];
            if (k.nodeType === 1) {
              if (k.tagName === "TR")
                r(k);
              else if (k.querySelectorAll) {
                const x = k.querySelectorAll("tr");
                for (let w = 0; w < x.length; w++)
                  r(x[w]);
              }
            }
          }
        }
      }), le([t], function(p) {
        p.hasAttribute && p.hasAttribute(t) ? h(p) : g(p);
      });
    }, "ln-link");
  }
  function _(p) {
    h(p);
  }
  window[e] = { init: _, destroy: g };
  function n() {
    s(), c(), _(document.body);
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
        const c = d.slice(0, h).trim(), _ = d.slice(h + 1).trim();
        try {
          const n = document.querySelector(c);
          n && (n.value = _, n.dispatchEvent(new Event("input", { bubbles: !0 })), n.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (V(this.dom, "ln-scroll:before-scroll", {
      target: o,
      link: this.dom,
      href: l
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ln-scroll-behavior") || "smooth", f = this.dom.getAttribute("data-ln-scroll-block") || "start";
    if (o.scrollIntoView({ behavior: r, block: f }), qt(this.dom, "data-ln-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", l);
      } catch {
      }
    const m = this.dom.getAttribute("data-ln-scroll-focus");
    if (m !== "false" && m !== "0") {
      const h = parseInt(this.dom.getAttribute("data-ln-scroll-delay"), 10), c = isNaN(h) ? 450 : h;
      window.setTimeout(function() {
        let _ = null;
        if (m && m !== "true" && m !== "1")
          try {
            _ = document.querySelector(m);
          } catch {
          }
        _ || (_ = o.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !_ && o.getAttribute("tabindex") !== null && (_ = o), _ && typeof _.focus == "function" && _.focus({ preventScroll: !0 });
      }, c);
    }
    q(this.dom, "ln-scroll:scrolled", {
      target: o,
      link: this.dom,
      href: l
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, K(t, e, s, "ln-scroll", {
    attributes: i
  });
})();
function so(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let i = t.length - 1; i >= 0; i--)
    if (t[i].inZone) return t[i].id;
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
  const t = "data-ln-scrollspy", e = "lnScrollspy", i = "location";
  if (window[e] !== void 0) return;
  const s = {
    "data-ln-scrollspy": { effect: d, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, u = "0px 0px -60% 0px";
  function l(a) {
    this.dom = a, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = a.getAttribute(t) || "";
    const r = a.querySelectorAll('a[href^="#"]');
    for (let g = 0; g < r.length; g++) {
      const m = ao(r[g].getAttribute("href")), h = m ? document.getElementById(m) : null;
      h && (this._links.has(m) || (this._links.set(m, []), this._sections.push(h), this._geometry.set(m, { inZone: !1, fullyVisible: !1 })), this._links.get(m).push(r[g]));
    }
    if (this._sections.sort(function(g, m) {
      return g.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), o(this, this._committed, !0), !this._sections.length) return this;
    const f = this;
    this._zone = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        f._geometry.get(g[m].target.id).inZone = g[m].isIntersecting;
      f._update();
    }, { rootMargin: u, threshold: 0 }), this._end = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        f._geometry.get(g[m].target.id).fullyVisible = g[m].intersectionRatio >= 0.98;
      f._update();
    }, { threshold: [0.98, 1] });
    for (let g = 0; g < this._sections.length; g++) this._zone.observe(this._sections[g]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  l.prototype._update = function() {
    const a = this, r = so(this._sections.map(function(f) {
      const g = a._geometry.get(f.id);
      return { id: f.id, inZone: g.inZone, fullyVisible: g.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, l.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), o(this, this._committed, !1), delete this.dom[e]);
  };
  function o(a, r, f) {
    const g = r ? a._links.get(r) : null;
    if (g)
      for (let m = 0; m < g.length; m++)
        f ? g[m].setAttribute("aria-current", i) : g[m].removeAttribute("aria-current");
  }
  function d(a) {
    const r = a[e];
    if (!r) return;
    const f = r._committed, g = a.getAttribute(t) || "";
    if (g === f) return;
    if (V(a, "ln-scrollspy:before-change", { from: f, to: g }).defaultPrevented) {
      a.setAttribute(t, f);
      return;
    }
    o(r, f, !1), o(r, g, !0), r._committed = g;
    const h = g ? r._links.get(g) : null;
    q(a, "ln-scrollspy:change", { from: f, to: g, link: h ? h[0] : null });
  }
  K(t, e, l, "ln-scrollspy", {
    attributes: s
  });
})();
function lo(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function co(t, e, i, s) {
  const l = t != null && String(t).trim() !== "" ? String(t).trim() : wn(String(e || ""), i, s);
  if (!/^-?\d+(\.\d+)?$/.test(l)) return null;
  const o = l.indexOf(".");
  return {
    value: parseFloat(l),
    decimals: o === -1 ? 0 : l.length - o - 1
  };
}
function uo(t, e, i) {
  const s = Math.pow(10, i);
  return Math.round(t * lo(e) * s) / s;
}
(function() {
  const t = "data-ln-count", e = "lnCount";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-count": { effect: c, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ln-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, s = Q(i), u = /* @__PURE__ */ new Set();
  let l = null;
  function o(_) {
    for (let n = 0; n < _.length; n++) {
      const p = _[n];
      if (!p.isIntersecting) continue;
      const b = p.target[e];
      a(b, p.target), b && b._run();
    }
  }
  function d(_) {
    l || (l = new IntersectionObserver(o, { threshold: 0.4 })), u.add(_), l.observe(_.dom);
  }
  function a(_, n) {
    _ && u.delete(_), l && l.unobserve(n), l && u.size === 0 && (l.disconnect(), l = null);
  }
  function r(_) {
    return _.getAttribute(t) === "done" ? "done" : "idle";
  }
  const f = /* @__PURE__ */ new Set();
  let g = !1;
  function m() {
    Gt(), !g && (g = !0, document.addEventListener("ln-core:locale-change", function() {
      f.forEach(function(_) {
        _._onLocaleChange();
      });
    }));
  }
  function h(_) {
    return this.dom = _, $(this, _, s), this.isRunning = !1, this._frame = 0, this._authored = _.textContent, this._parsed = this._target(), this._committed = r(_), f.add(this), m(), this._committed === "idle" && this._arm(), this;
  }
  h.prototype._target = function() {
    const _ = this.dom.getAttribute("value") || this.dom.getAttribute("data-ln-value"), n = se(X(this.dom));
    return co(_, this._authored, n.groupSep, n.decimalSep);
  }, h.prototype._onLocaleChange = function() {
    const _ = this._target() || this._parsed;
    if (!_) return;
    this._parsed = _;
    const n = it(_.value, X(this.dom), { maxDecimals: _.decimals });
    this._authored = n, this.isRunning || (this.dom.textContent = n);
  }, h.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const _ = this._target();
      _ && (this._parsed = _);
    }
    d(this);
  }, h.prototype._run = function() {
    const _ = this.dom, n = this._target() || this._parsed;
    if (!n) {
      _.setAttribute(t, "done");
      return;
    }
    if (this._parsed = n, V(_, "ln-count:before-start", { value: n.value }).defaultPrevented || oe() || !(this.duration > 0)) {
      _.setAttribute(t, "done");
      return;
    }
    const b = this, S = this.duration, k = performance.now();
    this.isRunning = !0, q(_, "ln-count:start", { value: n.value });
    function x(w) {
      if (!document.body.contains(_)) {
        b.isRunning = !1, b._frame = 0;
        return;
      }
      const A = (w - k) / S;
      if (A >= 1) {
        b._frame = 0, _.setAttribute(t, "done");
        return;
      }
      _.textContent = it(uo(n.value, A, n.decimals), X(_), { maxDecimals: n.decimals }), b._frame = requestAnimationFrame(x);
    }
    this._frame = requestAnimationFrame(x);
  }, h.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, h.prototype.destroy = function() {
    this.dom[e] && (f.delete(this), this._stop(), a(this, this.dom), delete this.dom[e]);
  };
  function c(_) {
    const n = _[e];
    if (!n) return;
    const p = r(_);
    if (p === n._committed) return;
    if (n._committed = p, p === "idle") {
      n._arm();
      return;
    }
    a(n, _), n._stop(), _.textContent = n._authored;
    const b = n._target();
    q(_, "ln-count:done", { value: b ? b.value : null });
  }
  K(t, e, h, "ln-count", {
    attributes: i
  });
})();
function fo(t, e, i) {
  return e <= 0 || t < i ? "shown" : "idle";
}
function ho(t, e, i) {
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
  function f(_) {
    let n = 0;
    for (let p = 0; p < _.length; p++) {
      const b = _[p], S = b.target[e];
      if (S) {
        if (S._committed === "auto") {
          const k = b.boundingClientRect, x = fo(k.top, k.bottom, window.innerHeight);
          x === "shown" && m(S), S._quiet = x === "shown", b.target.setAttribute(t, x);
          continue;
        }
        b.isIntersecting && (S._delay = ho(n++, l, o), b.target.setAttribute(t, "shown"));
      }
    }
  }
  function g(_) {
    r || (r = new IntersectionObserver(f, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), a.add(_), r.observe(_.dom);
  }
  function m(_) {
    a.delete(_) && (r && r.unobserve(_.dom), r && a.size === 0 && (r.disconnect(), r = null));
  }
  function h(_) {
    this.dom = _, this._animation = null, this._delay = 0, this._quiet = !1;
    const n = _.getAttribute(t);
    return this._committed = n === "idle" || n === "shown" ? n : "auto", oe() && this._committed !== "shown" ? (this._committed = "shown", _.setAttribute(t, "shown"), this) : (this._committed !== "shown" && g(this), this);
  }
  h.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || oe()) return;
    const _ = this;
    this._animation = this.dom.animate(d, {
      duration: s,
      delay: this._delay,
      easing: u,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      _._animation = null;
    };
  }, h.prototype.destroy = function() {
    this.dom[e] && (m(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function c(_) {
    const n = _[e];
    if (!n) return;
    const p = _.getAttribute(t) === "idle" ? "idle" : "shown";
    if (p === n._committed) return;
    if (p === "idle") {
      n._animation && n._animation.cancel(), n._animation = null, n._committed = "idle", g(n);
      return;
    }
    if (n._quiet) {
      n._quiet = !1, n._committed = "shown";
      return;
    }
    if (V(_, "ln-reveal:before-show", { target: _ }).defaultPrevented) {
      _.setAttribute(t, "idle");
      return;
    }
    m(n), n._committed = "shown", n._play(), n._delay = 0, q(_, "ln-reveal:show", { target: _ });
  }
  K(t, e, h, "ln-reveal", {
    attributes: i
  });
})();
function po(t, e, i) {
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
function mo(t, e) {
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
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || oe(), this._inert) return this;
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
      r === a.index ? (f.removeAttribute("hidden"), f.textContent = mo(this._texts[r], a.chars)) : (f.setAttribute("hidden", ""), f.textContent = this._texts[r]);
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
    const a = po(this._state, this._lengths, this._timing());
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
    const f = r._committed, g = a.getAttribute(t) === "paused" ? "paused" : "running";
    if (g === f) return;
    const m = g === "paused";
    if ((m ? V(a, "ln-typewriter:before-pause", { index: r._state.index }) : V(a, "ln-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      a.setAttribute(t, f);
      return;
    }
    r._committed = g, r._complete(), m ? q(a, "ln-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(a, "ln-typewriter:resume", { index: r._state.index }));
  }
  K(t, e, o, "ln-typewriter", {
    attributes: i
  });
})();
function go(t, e) {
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
    if (this._clones = [], this._inert = !this._originals.length || !o.parentElement || oe(), this._inert) return this;
    this._committed = o.getAttribute(t) === "paused" ? "paused" : "running";
    const d = this;
    return this._resize = new ResizeObserver(function() {
      d._fill();
    }), this._resize.observe(o.parentElement), this;
  }
  u.prototype._fill = function() {
    const o = 1 + this._clones.length / this._originals.length, d = this.dom.scrollWidth / o, a = go(d, this.dom.parentElement.clientWidth);
    for (let r = o; r < a; r++)
      for (let f = 0; f < this._originals.length; f++) {
        const g = this._originals[f].cloneNode(!0);
        g.setAttribute(i, ""), g.setAttribute("aria-hidden", "true"), g.setAttribute("inert", "");
        const m = g.querySelectorAll("[id]");
        for (let h = 0; h < m.length; h++) m[h].removeAttribute("id");
        g.removeAttribute("id"), this.dom.appendChild(g), this._clones.push(g);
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
    if ((f ? V(o, "ln-marquee:before-pause", { target: o }) : V(o, "ln-marquee:before-resume", { target: o })).defaultPrevented) {
      o.setAttribute(t, a);
      return;
    }
    d._committed = r, f ? q(o, "ln-marquee:pause", { target: o }) : q(o, "ln-marquee:resume", { target: o });
  }
  K(t, e, u, "ln-marquee", {
    attributes: s
  });
})();
const te = ["Ctrl", "Alt", "Shift", "Meta"], _o = {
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
function lr(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const i = _o[e.toLowerCase()];
  return i || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function cr(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const i = e.split("+"), s = /* @__PURE__ */ new Set();
  let u = "";
  for (let o = 0; o < i.length; o++) {
    const d = lr(i[o]);
    if (!d) return "";
    if (te.indexOf(d) !== -1) {
      s.add(d);
      continue;
    }
    if (u) return "";
    u = d;
  }
  if (!u) return "";
  const l = [];
  for (let o = 0; o < te.length; o++)
    s.has(te[o]) && l.push(te[o]);
  return l.push(u), l.join("+");
}
function bo(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const i = e.split(/[\s,]+/), s = [];
  for (let u = 0; u < i.length; u++) {
    const l = cr(i[u]);
    l && s.indexOf(l) === -1 && s.push(l);
  }
  return s;
}
function yo(t, e) {
  const i = String(e || "").trim();
  if (!i || /[\s,]/.test(i)) return "";
  const s = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(s) ? "" : cr(s ? s + "+" + i : i);
}
function vo(t) {
  if (!t) return "";
  const e = lr(t.key);
  if (!e || te.indexOf(e) !== -1) return "";
  const i = [];
  return t.ctrlKey && i.push("Ctrl"), t.altKey && i.push("Alt"), t.shiftKey && i.push("Shift"), t.metaKey && i.push("Meta"), i.push(e), i.join("+");
}
function wo(t) {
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
function Ao(t, e, i, s) {
  if (!t || !e || i !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const u = String(e.tagName || "").toLowerCase();
  return u === "button" ? s === "Enter" || s === "Space" : u === "a" && e.hasAttribute && e.hasAttribute("href") && s === "Enter";
}
(function() {
  const t = "data-ln-key", e = "lnKey", i = "data-ln-key-target", s = "data-ln-key-allow-input", u = "data-ln-key-modifier", l = "data-ln-key-for", o = "lnKeyFor";
  if (window[e] !== void 0) return;
  function d(b) {
    const S = b[e];
    if (S) {
      if (!b.hasAttribute(t)) {
        S.destroy();
        return;
      }
      S.sync();
    }
  }
  function a(b) {
    const S = b[o];
    S && !b.hasAttribute(l) && S.destroy();
  }
  const r = {
    "data-ln-key": { type: "string", effect: d, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ln-key-target": { type: "string", effect: d, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ln-key-allow-input": { type: "boolean", effect: d, description: "Permits shortcut execution even when focused inside an editable input" }
  }, f = {
    "data-ln-key-for": { type: "string", effect: a, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ln-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ln-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, g = /* @__PURE__ */ new Set();
  let m = null;
  function h() {
    m || (m = function(b) {
      if (b.defaultPrevented || b.isComposing || b.repeat) return;
      const S = vo(b);
      if (!S) return;
      const k = yr(b.target), x = document.querySelectorAll("[" + t + "], [" + l + "]");
      let w = null, A = !1, E = !1;
      for (let C = 0; C < x.length; C++) {
        const T = x[C], L = T[e] || T[o];
        if (!L || !L.matches(S) || k && !L.allowsInput()) continue;
        const R = L.resolveTarget(), D = wo(R);
        if (!(!D || !vr(R, D))) {
          if (Ao(b, R, D, S)) {
            E = !0;
            continue;
          }
          w ? A = !0 : w = { host: T, target: R, action: D };
        }
      }
      if (E || !w) return;
      A && console.warn('[ln-key] Duplicate active shortcut "' + S + '"; first DOM match wins.');
      const v = {
        source: w.host,
        target: w.target,
        action: w.action,
        key: S,
        event: b
      };
      V(w.host, "ln-key:before-trigger", v).defaultPrevented || (b.preventDefault(), w.target[w.action](), q(w.host, "ln-key:trigger", v));
    }, document.addEventListener("keydown", m));
  }
  function c() {
    g.size > 0 || !m || (document.removeEventListener("keydown", m), m = null);
  }
  function _(b) {
    return this.dom = b, this.shortcuts = [], g.add(this), this.sync(), h(), this;
  }
  _.prototype.sync = function() {
    this.shortcuts = bo(this.dom.getAttribute(t));
  }, _.prototype.matches = function(b) {
    return this.shortcuts.indexOf(b) !== -1;
  }, _.prototype.allowsInput = function() {
    return this.dom.hasAttribute(s);
  }, _.prototype.resolveTarget = function() {
    const b = this.dom.getAttribute(i);
    return b ? p(b, i) : this.dom;
  }, _.prototype.destroy = function() {
    this.dom[e] && (g.delete(this), delete this.dom[e], c());
  };
  function n(b) {
    return this.dom = b, g.add(this), h(), this;
  }
  n.prototype._modifierContext = function() {
    return this.dom.closest("[" + u + "], [data-ln-key-map]");
  }, n.prototype.shortcut = function() {
    const b = this._modifierContext(), S = b && (b.getAttribute(u) || b.getAttribute("data-ln-key-map")) || "";
    return yo(S, this.dom.textContent);
  }, n.prototype.matches = function(b) {
    return this.shortcut() === b;
  }, n.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(s)) return !0;
    const b = this._modifierContext();
    return !!(b && b.hasAttribute(s));
  }, n.prototype.resolveTarget = function() {
    return p(this.dom.getAttribute(l), l);
  }, n.prototype.destroy = function() {
    this.dom[o] && (g.delete(this), delete this.dom[o], c());
  };
  function p(b, S) {
    if (!b) return null;
    try {
      const k = document.querySelector(b) || document.getElementById(b);
      return k || console.warn("[ln-key] Target not found for " + S + ' selector or ID "' + b + '".'), k;
    } catch {
      const x = document.getElementById(b);
      return x || (console.warn("[ln-key] Invalid " + S + ' selector "' + b + '".'), null);
    }
  }
  K(t, e, _, "ln-key", {
    attributes: r
  }), K(l, o, n, "ln-key-for", {
    attributes: f
  });
})();
function Eo(t, e, i = 100) {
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
    const o = this.dom.getAttribute("data-ln-progress"), d = this.dom.parentElement, a = d ? d.getAttribute("data-ln-progress-max") : null, r = this.dom.getAttribute("data-ln-progress-max"), f = Eo(r, a, 100), g = Fi(o, f);
    this.dom.style.width = g.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(g.min)), this.dom.setAttribute("aria-valuemax", String(g.max)), this.dom.setAttribute("aria-valuenow", String(g.clampedValue)), q(this.dom, "ln-progress:change", {
      target: this.dom,
      value: g.value,
      max: g.max,
      percentage: g.percentage
    });
  }
  K(
    t,
    e,
    u,
    "ln-progress",
    {
      attributes: s
    }
  ), le(["data-ln-progress-max"], function(o) {
    const d = o.querySelectorAll ? o.querySelectorAll(t) : [];
    for (let a = 0; a < d.length; a++) {
      const r = d[a][e];
      r && l.call(r);
    }
  });
})();
function So(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let i = 0; i < t.length; i++)
    if (t[i] !== e[i]) return !0;
  return !1;
}
function To(t, e, i) {
  if (!e || typeof e != "object") return !0;
  const s = Object.keys(e);
  if (s.length === 0) return !0;
  for (let u = 0; u < s.length; u++) {
    const l = e[s[u]];
    let o = "";
    if (l.col !== null && l.col !== void 0 ? o = t[l.col] || "" : l.attr && i && typeof i.getAttribute == "function" && (o = i.getAttribute(l.attr) || ""), !An(o, l.values))
      return !1;
  }
  return !0;
}
function Vn(t, e, i, s) {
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
      const d = u[o], r = Array.from(d.childNodes || []).filter((g) => g.nodeType === 3), f = (r.length > 0 ? r.map((g) => g.textContent.trim()).join(" ") : d.textContent || "").trim().toLowerCase();
      if (f && f === l)
        return typeof d.cellIndex == "number" ? d.cellIndex : o;
    }
  }
  return null;
}
function Co(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const i = [];
  for (let s = 0; s < t.length; s++) {
    const u = t[s];
    !e && u.key && (e = u.key), u.checked && !u.isReset && u.value && i.push(u.value);
  }
  return { key: e, values: i };
}
function ko(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Gn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ln-filter", e = "lnFilter", i = "data-ln-filter-key", s = "data-ln-filter-value", u = "data-ln-filter-hide", l = "data-ln-filter-reset", o = "data-ln-filter-col", d = "data-ln-hash", a = "data-ln-query", r = "data-ln-filter-values", f = "data-ln-filter-target", g = /* @__PURE__ */ new WeakMap();
  if (window[e] !== void 0) return;
  const m = {
    "data-ln-filter": { prop: "targetId", type: "string", read: G, fallback: null, effect: x, description: "Target table or list element ID to filter" },
    "data-ln-hash": { type: "string", effect: x, description: "URL hash routing key for filter state persistence" },
    "data-ln-query": { type: "string", effect: x, description: "URL query parameter name for filter state synchronization" },
    "data-ln-filter-values": { type: "string", effect: x, description: "Encoded active filter values" },
    "data-ln-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ln-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ln-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ln-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ln-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-filter-target": { type: "marker", description: "Marker on target container or table observed by ln-filter" }
  }, h = Q(m);
  function c(w) {
    if (!w.hasAttribute(a)) return null;
    const A = w.getAttribute(a);
    if (A && A.trim() !== "") return A.trim();
    const E = w.getAttribute(o);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const v = w.querySelector("[" + i + "]");
    if (v) {
      const y = v.getAttribute(i);
      if (y && y.trim() !== "") return y.trim();
    }
    return Ot(w, "filter");
  }
  function _(w) {
    return w.hasAttribute(l) || !w.getAttribute(s);
  }
  function n(w) {
    const A = w.dom.querySelectorAll("[" + i + "]"), E = [];
    for (let y = 0; y < A.length; y++) {
      const C = A[y];
      E.push({
        key: C.getAttribute(i),
        value: C.getAttribute(s) || "",
        checked: C.checked,
        isReset: _(C)
      });
    }
    const v = Co(E);
    return { key: v.key, values: v.values, targetId: w.targetId };
  }
  function p(w, A, E) {
    const v = w.querySelectorAll("[" + i + "]"), y = Array.isArray(E) && E.length > 0;
    for (let C = 0; C < v.length; C++) {
      const T = v[C];
      _(T) ? T.checked = !y : y && T.getAttribute(i) === A && E.indexOf(T.getAttribute(s)) !== -1 ? T.checked = !0 : T.checked = !1;
    }
  }
  function b(w) {
    this.dom = w, $(this, w, h);
    const A = w.getAttribute(o);
    this.colIndex = A !== null ? parseInt(A, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = Tt(w, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = c(w), this.queryEnabled = !!this.queryParam;
    const E = this, v = Ft(function() {
      E._destroyed || E._render();
    });
    this._queueRender = v;
    const y = Ft(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = y;
    function C() {
      if (!E.targetId) return;
      const L = document.getElementById(E.targetId);
      L && !L.hasAttribute(f) && L.setAttribute(f, E.targetId);
    }
    this._ensureTargetMarked = C, C(), pt(function() {
      E._destroyed || C();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const L = dt(E.nsKey), R = $e(L);
      R && R.key && R.values.length > 0 ? p(E.dom, R.key, R.values) : p(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const L = Pt(E.queryParam), R = Je(L), D = E.dom.querySelector("[" + i + "]"), O = D ? D.getAttribute(i) : E.queryParam;
      p(E.dom, O, R), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let T = !1;
    if (this.hashEnabled) {
      const L = dt(this.nsKey), R = $e(L);
      R && R.key && R.values.length > 0 && (p(w, R.key, R.values), pt(function() {
        E._destroyed || E._render();
      }), T = !0);
    } else if (this.queryEnabled) {
      const L = Pt(this.queryParam), R = Je(L);
      if (R.length > 0) {
        const D = w.querySelector("[" + i + "]"), O = D ? D.getAttribute(i) : E.queryParam;
        p(w, O, R), pt(function() {
          E._destroyed || E._render();
        }), T = !0;
      }
    }
    if (!T) {
      const L = Gn(w.getAttribute(r));
      if (L.length > 0) {
        const R = w.querySelector("[" + i + "]"), D = R ? R.getAttribute(i) : null;
        D && (p(w, D, L), pt(function() {
          E._destroyed || E._render();
        }), T = !0);
      }
    }
    if (!T) {
      const L = w.querySelectorAll("[" + i + "]");
      for (let R = 0; R < L.length; R++)
        if (L[R].checked && !_(L[R])) {
          pt(function() {
            E._destroyed || E._render();
          });
          break;
        }
    }
    return this;
  }
  b.prototype._attachHandlers = function() {
    const w = this;
    this._onDomChange = function(A) {
      const E = A.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(i)) return;
      const v = Array.from(w.dom.querySelectorAll("[" + i + "]"));
      if (_(E)) {
        for (let y = 0; y < v.length; y++)
          _(v[y]) || (v[y].checked = !1);
        E.checked = !0, w._queueRender();
        return;
      }
      if (E.checked) {
        for (let C = 0; C < v.length; C++)
          _(v[C]) && (v[C].checked = !1);
        let y = !1;
        for (let C = 0; C < v.length; C++)
          if (_(v[C])) {
            y = !0;
            break;
          }
        if (y) {
          let C = !0;
          for (let T = 0; T < v.length; T++)
            if (!_(v[T]) && !v[T].checked) {
              C = !1;
              break;
            }
          if (C)
            for (let T = 0; T < v.length; T++)
              _(v[T]) ? v[T].checked = !0 : v[T].checked = !1;
        }
      } else {
        let y = !1;
        for (let C = 0; C < v.length; C++)
          if (!_(v[C]) && v[C].checked) {
            y = !0;
            break;
          }
        if (!y)
          for (let C = 0; C < v.length; C++)
            _(v[C]) && (v[C].checked = !0);
      }
      w._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, b.prototype._render = function() {
    const w = this, A = n(this), E = this._lastSnapshot;
    if (!(!E || E.key !== A.key || So(E.values, A.values))) return;
    A.key === null || A.values.length;
    const y = document.getElementById(w.targetId), C = {
      key: A.key,
      values: A.values.slice(),
      targetId: w.targetId
    };
    q(w.dom, "ln-filter:change", C);
    let T = !1;
    y && y !== w.dom && V(y, "ln-filter:change", C).defaultPrevented && (T = !0);
    const L = E && E.values.length > 0, R = A.values.length === 0;
    if (L && R) {
      const O = { targetId: w.targetId };
      q(w.dom, "ln-filter:reset", O), y && y !== w.dom && q(y, "ln-filter:reset", O);
    }
    this._lastSnapshot = { key: A.key, values: A.values.slice() };
    const D = ko(A.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const O = Di(A.key, A.values);
      bt(this.nsKey, O);
    } else if (this.queryEnabled) {
      const O = Mi(A.values), F = this.queryParam || A.key;
      F && xe(F, O);
    }
    this._delegated = T, !T && w._applyDomFilter(y);
  }, b.prototype._applyDomFilter = function(w) {
    const A = w || document.getElementById(this.targetId);
    if (!A) return;
    const E = n(this), v = E.key === null || E.values.length === 0, y = A.tagName === "TABLE" ? A : A.querySelector ? A.querySelector("table") : null;
    if (y)
      this._filterTableRows(E, y);
    else {
      const C = A.children;
      for (let T = 0; T < C.length; T++) {
        const L = C[T], R = v ? null : L.getAttribute("data-" + E.key), D = !v && R !== null && !An(R, E.values), O = L.hasAttribute(u);
        D && !O ? L.setAttribute(u, "true") : !D && O && L.removeAttribute(u);
      }
    }
  };
  function S(w) {
    if (!w) return "";
    const A = w.querySelector ? w.querySelector("[data-ln-value]") : null;
    return St(A || w);
  }
  function k(w) {
    return !!(!w || typeof w != "object" || w.tagName === "TEMPLATE" || typeof w.hasAttribute == "function" && (w.hasAttribute("data-ln-sort-exclude") || w.hasAttribute("data-ln-table-empty") || w.hasAttribute("hidden")) || w.classList && w.classList.contains("hidden") || w.style && w.style.display === "none");
  }
  b.prototype._filterTableRows = function(w, A) {
    if (!A) {
      const L = document.getElementById(this.targetId);
      if (!L || (A = L.tagName === "TABLE" ? L : L.querySelector ? L.querySelector("table") : null, !A)) return;
    }
    const E = Vn(A, this.dom, w.key, this.colIndex), v = w.key || this.dom.getAttribute("data-ln-filter-key") || (E !== null ? "col" + E : "attr-filter"), y = w.values;
    g.has(A) || g.set(A, {});
    const C = g.get(A);
    v && y.length > 0 ? C[v] = {
      col: E,
      values: y.slice(),
      attr: "data-" + v
    } : v && delete C[v];
    const T = A.tBodies;
    for (let L = 0; L < T.length; L++) {
      const R = T[L].rows;
      for (let D = 0; D < R.length; D++) {
        const O = R[D];
        if (k(O)) continue;
        const F = {};
        for (let H = 0; H < O.cells.length; H++)
          F[H] = S(O.cells[H]);
        const P = !To(F, C, O), U = O.hasAttribute(u);
        P && !U ? O.setAttribute(u, "true") : !P && U && O.removeAttribute(u);
      }
    }
  }, b.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const w = document.getElementById(this.targetId);
    if (w) {
      const A = w.tagName === "TABLE" ? w : w.querySelector ? w.querySelector("table") : null;
      if (A && g.has(A)) {
        const E = g.get(A), v = Vn(A, this.dom, this.dom.getAttribute("data-ln-filter-key"), this.colIndex), y = this.dom.getAttribute("data-ln-filter-key") || (v !== null ? "col" + v : this.colIndex !== null ? "col" + this.colIndex : null);
        y && E[y] && (delete E[y], this._filterTableRows({ key: null, values: [] }, A)), Object.keys(E).length === 0 && g.delete(A);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && w.removeAttribute(f);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function x(w, A) {
    const E = w[e];
    if (!(!E || E._destroyed))
      if (A === d)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = Tt(w, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (A === a)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = c(w), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (A === r) {
        const v = Gn(w.getAttribute(r)), y = w.querySelector("[" + i + "]"), C = y ? y.getAttribute(i) : null;
        C && (p(w, C, v), E._render());
      } else A === t && (E.targetId = w.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  K(t, e, b, "ln-filter", {
    attributes: m,
    subtreeQuery: "[" + t + "], [" + f + "]",
    onSubtreeChange: function(w, A) {
      if (A.addedNodes.length === 0 && A.removedNodes.length === 0) return;
      let E = null, v = null;
      if (w.hasAttribute(f) ? (v = w, E = w.getAttribute(f) || w.id) : w.hasAttribute(t) && (E = w.getAttribute(t), v = E ? document.getElementById(E) : null), !E || !v) return;
      const y = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let C = 0; C < y.length; C++) {
        const T = y[C][e];
        T && !T._destroyed && !T._delegated && n(T).values.length > 0 && T._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(w) {
        return !!Tt(w, "filter") || !!c(w);
      }
    }
  });
})();
(function() {
  const t = "data-ln-search", e = "lnSearch", i = "data-ln-search-for", s = "lnSearchControl", u = "data-ln-search-items", l = "data-ln-search-fields", o = "data-ln-search-exclude", d = "data-ln-search-hide", a = "data-ln-hash", r = "data-ln-query";
  if (window[e] !== void 0) return;
  const f = {
    "data-ln-search": { type: "string", effect: x, description: "Active search query term on target element or container" },
    "data-ln-hash": { type: "string", effect: x, description: "URL hash routing key for search state persistence" },
    "data-ln-query": { type: "string", effect: x, description: "URL query parameter name for search query state synchronization" },
    "data-ln-search-for": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ln-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ln-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ln-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ln-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ln-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, g = Q(f);
  function m(w) {
    const A = Tt(w, "search");
    if (A) return A;
    if (w.id) {
      const E = document.querySelector("[" + i + '="' + w.id + '"]');
      if (E) {
        const v = Tt(E, "search");
        if (v) return v;
      }
    }
    return null;
  }
  function h(w) {
    const A = Ot(w, "search");
    if (A) return A;
    if (w.id) {
      const E = document.querySelector("[" + i + '="' + w.id + '"]');
      if (E) {
        const v = Ot(E, "search");
        if (v) return v;
      }
    }
    return null;
  }
  function c(w) {
    return w.matches("input, textarea") ? w : w.querySelector("input, textarea");
  }
  function _(w, A) {
    const E = w.childNodes;
    for (let v = 0; v < E.length; v++) {
      const y = E[v];
      if (y.nodeType === 3) {
        A.push(y.nodeValue);
        continue;
      }
      y.nodeType === 1 && (y.hasAttribute(o) || _(y, A));
    }
  }
  function n(w) {
    if (w._lnSearchText !== void 0) return w._lnSearchText;
    const A = [];
    _(w, A);
    const E = Hr(A);
    return w._lnSearchText = E, E;
  }
  function p(w, A) {
    if (!w.id) return;
    const E = document.querySelectorAll("[" + i + '="' + w.id + '"]');
    for (const v of E) {
      const y = c(v);
      y && y.value !== A && (y.value = A);
    }
  }
  function b(w) {
    this.dom = w, this.term = w.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const A = this;
    return this.nsKey = m(w), this.hashEnabled = !!this.nsKey, this.queryParam = h(w), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ft(function() {
      !A._destroyed && !A._delegated && A._applyDomFilter();
    }), this._onHashChange = function() {
      if (A._destroyed || !A.hashEnabled) return;
      const E = dt(A.nsKey), v = A.dom.getAttribute(t) || "";
      E !== null && E !== v ? A.dom.setAttribute(t, E) : E === null && v !== "" && A.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (A._destroyed || !A.queryEnabled) return;
      const E = Pt(A.queryParam) || "", v = A.dom.getAttribute(t) || "";
      E !== v && A.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), pt(function() {
      if (!A._destroyed) {
        if (A.hashEnabled) {
          const E = dt(A.nsKey);
          if (E !== null && E !== A.term) {
            A.term = E, A.dom.setAttribute(t, E), p(A.dom, E), A._apply();
            return;
          }
        } else if (A.queryEnabled) {
          const E = Pt(A.queryParam);
          if (E !== null && E !== A.term) {
            A.term = E, A.dom.setAttribute(t, E), p(A.dom, E), A._apply();
            return;
          }
        }
        Zt(A.term) && (p(A.dom, A.term), A._apply());
      }
    }), this;
  }
  b.prototype._apply = function() {
    const w = this.dom, A = Zt(this.term), E = Ze(A);
    this.hashEnabled ? bt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && xe(this.queryParam, this.term ? this.term : null);
    const v = Br(w.getAttribute(l)), y = V(w, "ln-search:change", {
      term: A,
      tokens: E,
      targetId: w.id,
      fields: v
    });
    this._delegated = y.defaultPrevented, !y.defaultPrevented && this._applyDomFilter(E);
  }, b.prototype._applyDomFilter = function(w) {
    const A = this.dom, E = w !== void 0 ? w : Ze(Zt(this.term)), v = A.getAttribute(u), y = v ? A.querySelectorAll(v) : A.children;
    for (let C = 0; C < y.length; C++) {
      const T = y[C];
      if (T.hasAttribute(o)) {
        T.hasAttribute(d) && T.removeAttribute(d);
        continue;
      }
      const L = E.length > 0 && !Pi(n(T), E), R = T.hasAttribute(d);
      L && !R ? T.setAttribute(d, "true") : !L && R && T.removeAttribute(d);
    }
  }, b.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(w) {
    if (this.dom = w, $(this, w, g), this.input = c(w), this._attachHandler(), this.input && this.input.value.trim()) {
      const A = this;
      pt(function() {
        const E = document.getElementById(A.targetId);
        E && ((E.getAttribute(t) || "").trim() || A._write(A.input.value));
      });
    }
    return this;
  }
  S.prototype._write = function(w) {
    const A = document.getElementById(this.targetId);
    A && A.getAttribute(t) !== w && A.setAttribute(t, w);
  }, S.prototype._attachHandler = function() {
    if (!this.input) return;
    const w = this;
    this._onInput = function() {
      w._write(w.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, S.prototype.destroy = function() {
    this.dom[s] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[s]);
  };
  function k(w) {
    const A = w.getAttribute("data-ln-search-clear-for");
    if (A) {
      const T = document.getElementById(A), L = document.querySelector("[" + i + '="' + A + '"]'), R = L ? c(L) : null;
      return { target: T, input: R };
    }
    const E = w.closest("[" + t + "]");
    if (E) {
      const T = E.id ? document.querySelector("[" + i + '="' + E.id + '"]') : null, L = T ? c(T) : null;
      return { target: E, input: L };
    }
    const v = w.closest("[data-ln-table-source], [data-ln-list-source]");
    if (v) {
      const T = v.getAttribute("data-ln-table-source") || v.getAttribute("data-ln-list-source"), L = T ? document.getElementById(T) : null;
      if (L && L.hasAttribute(t)) {
        const R = document.querySelector("[" + i + '="' + T + '"]'), D = R ? c(R) : null;
        return { target: L, input: D };
      }
    }
    const y = w.closest("[" + i + "]");
    if (y) {
      const T = y.getAttribute(i), L = T ? document.getElementById(T) : null, R = c(y);
      return { target: L, input: R };
    }
    const C = w.parentElement;
    if (C) {
      const T = C.querySelector("[" + i + "]");
      if (T) {
        const L = T.getAttribute(i), R = L ? document.getElementById(L) : null, D = c(T);
        return { target: R, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(w) {
    const A = w.target.closest("[data-ln-search-clear], [data-ln-search-clear-for]");
    if (!A) return;
    const E = k(A);
    !E.target && !E.input || (w.preventDefault(), E.input && (E.input.value = "", E.input.focus()), E.target && E.target.setAttribute(t, ""));
  });
  function x(w, A) {
    const E = w[e];
    if (!E || E._destroyed) return;
    if (A === a) {
      E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = m(w), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      return;
    }
    if (A === r) {
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = h(w), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const v = w.getAttribute(t) || "";
    v !== E.term && (E.term = v, p(w, v), E._apply());
  }
  K(t, e, b, "ln-search", {
    attributes: f,
    onSubtreeChange: function(w, A) {
      const E = A.target;
      E && E._lnSearchText !== void 0 && delete E._lnSearchText, E && E.parentElement && E.parentElement._lnSearchText !== void 0 && delete E.parentElement._lnSearchText;
      const v = w[e];
      if (v && !v._destroyed && !v._delegated && Zt(v.term) && (A.addedNodes.length > 0 || A.removedNodes.length > 0)) {
        for (let y = 0; y < A.addedNodes.length; y++) {
          const C = A.addedNodes[y];
          C._lnSearchText !== void 0 && delete C._lnSearchText;
        }
        v._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(w) {
        return !!m(w) || !!h(w);
      }
    }
  }), K(i, s, S, "ln-search-control");
})();
function Lt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Lo(t) {
  const e = Lt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function xo(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function qo(t, e, i, s) {
  const u = Lt(t);
  if (u === "none") return () => 0;
  const l = u === "desc" ? -1 : 1, o = typeof s == "function" ? s : (d) => d;
  return function(d, a) {
    const r = o(d), f = o(a);
    return Le(r, f, e, i) * l;
  };
}
function Be(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ln-sort-exclude") || t.hasAttribute("data-ln-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Io(t, e) {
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
  function d(c, _) {
    return c.getAttribute(_) || null;
  }
  const a = {
    "data-ln-sort": { prop: "targetId", type: "string", read: G, fallback: null, description: "Target table or list element ID to sort" },
    "data-ln-sort-field": { prop: "field", type: "string", read: d, effect: h, description: "Field name or column key to sort by" },
    "data-ln-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ln-sort-items": { prop: "itemsSelector", type: "string", read: d, description: "CSS selector matching sortable child items" },
    "data-ln-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: h, description: "Active sort state applied to column or control" },
    "data-ln-hash": { type: "string", effect: h, description: "URL hash routing key for sort state persistence" },
    "data-ln-query": { type: "string", effect: h, description: "URL query parameter name for sort state persistence" }
  }, r = Q(a), f = /* @__PURE__ */ new WeakMap();
  function g(c, _, n) {
    if (_) {
      const p = c.querySelector('[data-ln-field="' + _ + '"]');
      return p ? St(p) : "";
    }
    return n != null && c.cells && c.cells[n] ? St(c.cells[n]) : St(c);
  }
  function m(c) {
    this.dom = c, $(this, c, r);
    const _ = c.closest("th");
    this.column = !this.field && _ ? _.cellIndex : null, this._state = Lt(c.getAttribute(s)), c.hasAttribute(s) || c.setAttribute(s, this._state), this._destroyed = !1, this.nsKey = Tt(c, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = Ot(c, "sort"), this.queryEnabled = !!this.queryParam;
    const n = this;
    this._onClick = function(b) {
      const S = b.target.closest("[" + u + "]");
      if (!S) return;
      const k = Lt(S.getAttribute(u));
      n._apply(k);
    }, c.addEventListener("click", this._onClick), this._onSortChange = function(b) {
      if (n._destroyed || !b.detail) return;
      const S = n._resolveTarget();
      if (!(S && (b.target === S || S.contains(b.target)) || b.detail.targetId && b.detail.targetId === n.targetId)) return;
      if (xo(
        { field: n.field, column: n.column },
        { field: b.detail.field, column: b.detail.column }
      )) {
        const w = Lt(b.detail.direction);
        w && c.getAttribute(s) !== w && (n._state = w, c.setAttribute(s, w), n._updateAriaSort(w));
        return;
      }
      c.getAttribute(s) !== "none" && (n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none"));
    }, document.addEventListener("ln-sort:change", this._onSortChange), this._onHashChange = function() {
      if (n._destroyed || !n.hashEnabled) return;
      const b = dt(n.nsKey), S = Ge(b);
      if (S)
        n.field !== null && S.fieldOrColumn === n.field || n.column !== null && String(n.column) === S.fieldOrColumn ? n._state !== S.direction && n._apply(S.direction, !0) : n._state !== "none" && (n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none"));
      else if (n._state !== "none") {
        n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none");
        const k = n._resolveTarget();
        k && (V(k, "ln-sort:change", {
          field: n.field,
          column: n.column,
          direction: "none",
          targetId: n.targetId
        }).defaultPrevented || n._defaultSort(k, "none"));
      }
    }, this._onPopState = function() {
      if (n._destroyed || !n.queryEnabled) return;
      const b = Pt(n.queryParam), S = Qe(), k = Xe(b, S);
      if (k)
        n.field !== null && k.fieldOrColumn === n.field || n.column !== null && String(n.column) === k.fieldOrColumn ? n._state !== k.direction && n._apply(k.direction, !0) : n._state !== "none" && (n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none"));
      else if (n._state !== "none") {
        n._state = "none", c.setAttribute(s, "none"), n._updateAriaSort("none");
        const x = n._resolveTarget();
        x && (V(x, "ln-sort:change", {
          field: n.field,
          column: n.column,
          direction: "none",
          targetId: n.targetId
        }).defaultPrevented || n._defaultSort(x, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let p = !1;
    if (this.hashEnabled) {
      const b = dt(this.nsKey), S = Ge(b);
      S && ((n.field !== null && S.fieldOrColumn === n.field || n.column !== null && String(n.column) === S.fieldOrColumn) && pt(function() {
        n._destroyed || n._apply(S.direction, !0);
      }), p = !0);
    } else if (this.queryEnabled) {
      const b = Pt(this.queryParam), S = Qe(), k = Xe(b, S);
      k && ((n.field !== null && k.fieldOrColumn === n.field || n.column !== null && String(n.column) === k.fieldOrColumn) && pt(function() {
        n._destroyed || n._apply(k.direction, !0);
      }), p = !0);
    }
    if (!p) {
      const b = Lt(c.getAttribute(s));
      b && b !== "none" && pt(function() {
        n._destroyed || n._apply(b, !0);
      });
    }
    return this;
  }
  m.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, m.prototype._updateAriaSort = function(c) {
    const _ = this.dom.closest("th");
    _ && _.setAttribute("aria-sort", Lo(c));
  }, m.prototype._apply = function(c, _) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const k = this.dom.closest("th");
      k && k.cellIndex !== void 0 && (this.column = k.cellIndex);
    }
    const n = Lt(c);
    this._state = n, this.dom.getAttribute(s) !== n && this.dom.setAttribute(s, n), this._updateAriaSort(n);
    const p = this._resolveTarget();
    if (!p) return;
    const b = {
      field: this.field,
      column: this.column,
      direction: n,
      targetId: this.targetId
    };
    if (!_) {
      if (this.hashEnabled) {
        const k = Ri(this.field !== null ? this.field : this.column, n);
        bt(this.nsKey, k);
      } else if (this.queryEnabled) {
        const k = Oi(this.field !== null ? this.field : this.column, n);
        xe(this.queryParam, k);
      }
    }
    V(p, "ln-sort:change", b).defaultPrevented || this._defaultSort(p, n);
  }, m.prototype._defaultSort = function(c, _) {
    const n = Io(c, this.itemsSelector);
    if (!n.length) return;
    const p = n[0].parentNode, b = n.filter(function(k) {
      return !Be(k);
    });
    if (!b.length) return;
    f.has(c) || f.set(c, b.slice());
    let S;
    if (_ === "none") {
      const k = f.get(c) || b;
      f.delete(c), S = k.filter(function(x) {
        return x.parentNode === p && !Be(x);
      });
    } else {
      const k = this.field, x = this.column, w = b.map(function(y) {
        return { el: y, val: g(y, k, x) };
      }), A = ke(w.map(function(y) {
        return y.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base", numeric: !0 }) : null, v = qo(_, A, E, function(y) {
        return y.val;
      });
      w.sort(v), S = w.map(function(y) {
        return y.el;
      });
    }
    Ci(function() {
      const k = document.createDocumentFragment();
      let x = 0;
      for (let w = 0; w < n.length; w++) {
        const A = n[w];
        Be(A) ? k.appendChild(A) : x < S.length && k.appendChild(S[x++]);
      }
      p.appendChild(k);
    });
  }, m.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ln-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function h(c, _) {
    const n = c[e];
    if (!(!n || n._destroyed))
      if (_ === i) {
        const p = c.closest("th");
        n.column = !n.field && p ? p.cellIndex : null;
      } else if (_ === s) {
        const p = Lt(c.getAttribute(s));
        p !== n._state && n._apply(p);
      } else _ === l ? (n.hashEnabled && n._onHashChange && window.removeEventListener("hashchange", n._onHashChange), n.nsKey = Tt(c, "sort"), n.hashEnabled = !!n.nsKey, n.hashEnabled && window.addEventListener("hashchange", n._onHashChange)) : _ === o && (n.queryEnabled && n._onPopState && window.removeEventListener("popstate", n._onPopState), n.queryParam = Ot(c, "sort"), n.queryEnabled = !!n.queryParam, n.queryEnabled && window.addEventListener("popstate", n._onPopState));
  }
  K(t, e, m, "ln-sort", {
    attributes: a,
    persist: {
      attr: s,
      hashActive: function(c) {
        return !!Tt(c, "sort") || !!Ot(c, "sort");
      }
    }
  });
})();
function Ro(t, e) {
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
function $n(t, e, i) {
  const s = new Set(t);
  return e == null || ((i !== void 0 ? i : !s.has(e)) ? s.add(e) : s.delete(e)), s;
}
function He(t, e, i) {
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
  function o(v) {
    var y;
    (y = v[e]) == null || y._syncSource();
  }
  function d(v) {
    const y = v[e];
    y && (y._selectable ? y._enableSelection() : y._disableSelection());
  }
  function a(v) {
    const y = v[e];
    if (!y || !y.isDataDriven || v.getAttribute("data-ln-table-source") !== y._boundSource) return;
    const C = v.hasAttribute("data-ln-table-window");
    C && !y._windowed ? (clearTimeout(y._initialRequestTimer), y._queryGen++, y._data = [], y._filteredData = [], y._hasInitialSeed = !1, y._enterWindowedMode(), y._kickWindowInitial()) : !C && y._windowed ? (clearTimeout(y._initialRequestTimer), y._exitWindowedMode()) : C && y._cache.configure({ windowSize: y._windowSize });
  }
  function r(v) {
    const y = v[e];
    !y || !y._windowed || y._cache.configure({ pageSize: y._windowPage });
  }
  function f(v) {
    const y = v[e];
    !y || !y._windowed || y._cache.configure({ threshold: y._windowThreshold });
  }
  function g(v) {
    const y = v[e];
    !y || !y._windowed || !(y._declaredTotal >= 0) || y._cache.setGrandTotal(y._declaredTotal);
  }
  const m = {
    "data-ln-table": { prop: "name", type: "string", read: G, fallback: "", description: "Table instance name or identifier" },
    "data-ln-table-source": { prop: "source", type: "string", read: G, fallback: "", effect: o, description: "Source store or coordinator addressing" },
    "data-ln-table-selectable": { prop: "_selectable", type: "boolean", read: qt, effect: d, description: "Enables row selection check controls" },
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
    "data-ln-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Declared unfiltered grand total for a windowed table" }
  }, h = Q(m), c = /* @__PURE__ */ Object.create(null);
  function _(v) {
    if (typeof Intl > "u") return null;
    const y = X(v) || "";
    return c[y] ?? (c[y] = new Intl.Collator(y || void 0, { sensitivity: "base" }));
  }
  function n(v, y) {
    if (!v) return;
    if (y == null || isNaN(y)) {
      v.removeAttribute("data-ln-value"), "value" in v && v.tagName === "DATA" && (v.value = ""), v.lnNumber ? v.lnNumber.value = NaN : v.textContent = "";
      return;
    }
    const C = String(y);
    v.setAttribute("data-ln-value", C), "value" in v && v.tagName === "DATA" && (v.value = C), v.lnNumber ? v.lnNumber.value = y : v.textContent = C;
  }
  function p(v, y, C) {
    if (C === null) {
      if (!v.hasAttribute(y)) return;
      v.removeAttribute(y);
    } else {
      if (v.getAttribute(y) === C) return;
      v.setAttribute(y, C);
    }
    y === "value" && "value" in v && (v.value = C === null ? "" : C);
  }
  function b(v) {
    return v.id == null ? null : String(v.id);
  }
  function S(v) {
    const y = [];
    for (let C = v.firstElementChild; C; C = C.nextElementSibling)
      C._lnBindings && C._lnRecord && y.push(C);
    return y;
  }
  function k(v) {
    const y = jt();
    for (let C = 0; C < v.length; C++) {
      const T = v[C];
      T.style.display !== "none" && y.add(b(T._lnRecord), T);
    }
    return y;
  }
  function x(v) {
    const y = jt(), C = /* @__PURE__ */ new Map();
    for (let T = v.firstElementChild; T; T = T.nextElementSibling)
      T._lnHtml !== void 0 && (T._lnHtmlKey !== null ? y.add(T._lnHtmlKey, T) : T._lnRecord && C.set(T._lnRecord, T));
    return { keyed: y, unkeyed: C };
  }
  function w(v) {
    const y = document.createElement("tbody");
    return y.innerHTML = v.html, y.firstElementChild;
  }
  function A(v) {
    const y = document.createElement("tr");
    y.className = "ln-table__spacer", y.setAttribute("aria-hidden", "true");
    const C = document.createElement("td");
    return C.setAttribute("colspan", v), C.style.padding = "0", C.style.border = "none", y.appendChild(C), y;
  }
  function E(v) {
    this.dom = v, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, v, h), this.table = v.querySelector("table"), this.tbody = v.querySelector("[data-ln-table-body]") || v.querySelector("tbody"), this.thead = v.querySelector("thead");
    const y = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = y ? Array.from(y.querySelectorAll("th")) : [], this._totalSpan = v.querySelector("[data-ln-table-total]"), this._filteredSpan = v.querySelector("[data-ln-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ln-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._loadingIndicator = v.querySelector("[data-ln-table-loading]"), this._loadingIndicator && ct(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = v.getAttribute("data-ln-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const C = this;
    return this._onSetSearch = function(T) {
      const L = (T.detail && T.detail.query != null ? T.detail.query : T.detail && T.detail.term != null ? T.detail.term : "").trim();
      if (C.isDataDriven)
        C.currentSearch = L, q(v, "ln-table:search", {
          table: C.name,
          query: C.currentSearch
        }), C._requestData();
      else {
        const R = L.toLowerCase();
        if (R === C._searchTerm) return;
        C._searchTerm = R, C._applyFilterAndSort(), C._vStart = -1, C._vEnd = -1, C._render(), C._updateFooter(), q(v, "ln-table:filter", {
          term: C._searchTerm,
          matched: C._filteredData.length,
          total: C._data.length
        });
      }
    }, v.addEventListener("ln-table:set-search", this._onSetSearch), this._onSearchChange = function(T) {
      T.preventDefault(), C._onSetSearch(T);
    }, v.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      C.isDataDriven ? (C.currentFilters = {}, C.currentSearch = "", q(v, "ln-table:clear-filters", { table: C.name }), C._requestData()) : (C._searchTerm = "", C._columnFilters = {}, C._applyFilterAndSort(), C._vStart = -1, C._vEnd = -1, C._render(), C._updateFooter(), q(v, "ln-table:filter", {
        term: "",
        matched: C._filteredData.length,
        total: C._data.length
      }));
    }, v.addEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      C._selectableActive && (C.selectedIds = He(C.selectedIds, Array.from(C.selectedIds), !1), C.selectedCount = 0, C._restoreSelection(), C._updateFooter(), q(v, "ln-table:select", { table: C.name, selectedIds: C.selectedIds, count: 0 }));
    }, v.addEventListener("ln-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(v) {
    const y = this, C = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, C.hasAttribute("data-ln-table-window") && this._enterWindowedMode(), this._onSetData = function(T) {
      const L = T.detail || {};
      if (C.getAttribute("data-ln-table-source") !== y._boundSource || zt(y, L)) return;
      const R = L.data || [], D = L.total != null ? L.total : R.length;
      if (y._hasInitialSeed && !y.isLoaded && R.length === 0 && D === 0)
        return;
      const O = typeof L.search == "string" ? L.search : y.currentSearch;
      if (y._windowed) {
        y._cache.ingest(L) && (y._resultSearch = O, C.classList.remove("ln-table--loading"), C.setAttribute("aria-busy", "false"), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !0));
        return;
      }
      y._resultSearch = O, y._data = R, y._lastTotal = D, y._lastFiltered = L.filtered != null ? L.filtered : y._data.length, y.totalCount = y._lastTotal, y.visibleCount = y._lastFiltered, y.isLoaded = !0, y._initialLoaded = !0, y._hasInitialSeed = !1, C.classList.remove("ln-table--loading"), C.setAttribute("aria-busy", "false"), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !0), y._vStart = -1, y._vEnd = -1, y._applyFilterAndSort(), y._render(), y._updateFooter(), q(C, "ln-table:rendered", {
        table: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      });
    }, C.addEventListener("ln-table:set-data", this._onSetData), this._onSetLoading = function(T) {
      if (C.getAttribute("data-ln-table-source") !== y._boundSource || zt(y, T.detail)) return;
      const L = !!(T.detail && T.detail.loading);
      L && y._windowed && y._initialLoaded || (C.classList.toggle("ln-table--loading", L), C.setAttribute("aria-busy", L ? "true" : "false"), L && !y._initialLoaded && (y.isLoaded = !1, y._showLoadingState()), y._loadingIndicator && ct(y._authoredVisibility, y._loadingIndicator, !(L && y._initialLoaded)));
    }, C.addEventListener("ln-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      y._windowed && y._cache.revalidate();
    }, C.addEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(T) {
      C.getAttribute("data-ln-table-source") !== y._boundSource || zt(y, T.detail) || y._windowed && y._cache.release(T.detail && T.detail.offset);
    }, C.addEventListener("ln-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      y._windowed && y._requestData();
    }, C.addEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(T) {
      !T.detail || T.detail.field == null || (T.preventDefault(), y.currentSort = T.detail.direction === "none" ? null : { field: T.detail.field, direction: T.detail.direction }, y._requestData());
    }, C.addEventListener("ln-sort:change", this._onSort), this._onRowClick = function(T) {
      if (T.target.closest("[data-ln-table-row-select]") || T.target.closest("[data-ln-table-row-action]") || T.target.closest("a") || T.target.closest("button") || T.ctrlKey || T.metaKey || T.button === 1) return;
      const L = T.target.closest("[data-ln-table-row]");
      if (!L) return;
      const R = L.getAttribute("data-ln-table-row-id"), D = L._lnRecord || {};
      q(C, "ln-table:row-click", {
        table: y.name,
        id: R,
        record: D
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(T) {
      const L = T.target.closest("[data-ln-table-row-action]");
      if (!L) return;
      const R = L.closest("[data-ln-table-row]");
      if (!R) return;
      const D = L.getAttribute("data-ln-table-row-action"), O = R.getAttribute("data-ln-table-row-id"), F = R._lnRecord || {};
      q(C, "ln-table:row-action", {
        table: y.name,
        id: O,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), v && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), C.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!y.dom[e] || !document.contains(y.dom) || C.getAttribute("data-ln-table-source") !== y._boundSource)) {
        if (y._windowed) {
          y._kickWindowInitial();
          return;
        }
        q(C, "ln-table:request-data", {
          queryGen: y._queryGen,
          table: y.name,
          sort: y.currentSort,
          filters: y.currentFilters,
          search: y.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      y.tbody.rows.length > 0 && (y._emptyTbodyObserver.disconnect(), y._emptyTbodyObserver = null, y._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(T) {
      if (!T.detail || T.detail.column == null && T.detail.field == null) return;
      T.preventDefault();
      const L = T.detail.direction === "none" ? null : T.detail.direction;
      let R = T.detail.column;
      if (R == null && T.detail.field != null) {
        for (let D = 0; D < y.ths.length; D++)
          if (y.ths[D].getAttribute("data-ln-table-col") === T.detail.field) {
            R = D;
            break;
          }
      }
      y._sortCol = L === null || R == null ? -1 : R, y._sortDir = L, y._applyFilterAndSort(), y._vStart = -1, y._vEnd = -1, y._render(), q(C, "ln-table:sorted", {
        column: R,
        direction: T.detail.direction,
        matched: y._filteredData.length,
        total: y._data.length
      });
    }, C.addEventListener("ln-sort:change", this._onSort), this._onFilterChange = function(T) {
      if (T.preventDefault(), !T.detail) return;
      const L = T.detail.key, R = T.detail.values || [];
      if (L) {
        if (R.length === 0)
          delete y._columnFilters[L];
        else {
          const D = [];
          for (let O = 0; O < R.length; O++)
            D.push(R[O].toLowerCase());
          y._columnFilters[L] = D;
        }
        y._applyFilterAndSort(), y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), q(C, "ln-table:filter", {
          term: y._searchTerm,
          matched: y._filteredData.length,
          total: y._data.length
        });
      }
    }, C.addEventListener("ln-filter:change", this._onFilterChange));
  }, E.prototype._syncSource = function() {
    const v = this.dom.getAttribute("data-ln-table-source");
    v !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(y) {
      return y.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = v, this.isDataDriven = v !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), ct(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && At(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, E.prototype._parseRows = function() {
    const v = this.tbody.rows, y = this.ths;
    this._data = [], v.length > 0 && (this._rowHeight = v[0].offsetHeight || 40), this._lockColumnWidths();
    for (let C = 0; C < v.length; C++) {
      const T = v[C], L = [], R = [], D = [];
      for (let U = 0; U < T.cells.length; U++) {
        const H = T.cells[U], W = H.textContent.trim();
        L[U] = St(H), R[U] = W.toLowerCase(), H.querySelector("[data-ln-table-row-action]") || D.push(W.toLowerCase());
      }
      let O = null;
      if (this.isDataDriven) {
        O = {};
        const U = T.getAttribute("data-ln-table-row-id");
        U != null && (O.id = U);
        for (let H = 0; H < y.length; H++) {
          const W = y[H].getAttribute("data-ln-table-col");
          if (W) {
            const Z = H;
            if (Z < T.cells.length) {
              const J = T.cells[Z];
              O[W] = St(J);
            }
          }
        }
      }
      const F = {};
      for (let U = 0; U < T.attributes.length; U++) {
        const H = T.attributes[U];
        if (H.name.startsWith("data-") && !H.name.startsWith("data-ln-")) {
          const W = H.name.slice(5);
          W && (F[W] = H.value.toLowerCase());
        }
      }
      const P = {
        values: L,
        rawTexts: R,
        attrs: F,
        searchText: D.join(" "),
        id: this.isDataDriven && O ? O.id : void 0,
        ...O,
        el: T,
        html: T.outerHTML
      };
      T._lnRecord = P, this._data.push(P);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ln-table:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const v = this._data || [], y = this._searchTerm, C = y ? y.split(/\s+/).filter(Boolean) : [], T = this._columnFilters || {}, L = Object.keys(T), R = L.length > 0, D = {};
    if (R)
      for (let O = 0; O < L.length; O++) {
        const F = L[O];
        let P = -1;
        for (let U = 0; U < this.ths.length; U++) {
          const H = this.ths[U];
          if ((H.getAttribute("data-ln-table-filter-col") || H.getAttribute("data-ln-filter-col") || H.getAttribute("data-ln-filter-key") || H.getAttribute("data-ln-table-col")) === F) {
            P = U;
            break;
          }
        }
        D[F] = P;
      }
    if (C.length === 0 && !R ? this._filteredData = v.slice() : this._filteredData = v.filter(function(O) {
      if (C.length > 0) {
        for (let F = 0; F < C.length; F++)
          if (!O.searchText || O.searchText.indexOf(C[F]) === -1) return !1;
      }
      if (R)
        for (let F = 0; F < L.length; F++) {
          const P = L[F], U = T[P];
          if (!U || U.length === 0) continue;
          const H = D[P];
          let W = !1;
          if (H !== -1) {
            const Z = O.rawTexts && O.rawTexts[H] != null ? O.rawTexts[H] : "", J = O.values && O.values[H] != null ? String(O.values[H]).toLowerCase() : "";
            (U.indexOf(Z) !== -1 || U.indexOf(J) !== -1) && (W = !0);
          }
          if (!W && O.attrs && O.attrs[P] !== void 0 && U.indexOf(O.attrs[P]) !== -1 && (W = !0), !W) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = _(this.dom), U = this._filteredData.map(function(W) {
        return W.values ? W.values[O] : void 0;
      }), H = ke(U);
      this._filteredData.sort(function(W, Z) {
        const J = W.values ? W.values[O] : void 0, at = Z.values ? Z.values[O] : void 0;
        return Le(J, at, H, P) * F;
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
    const y = this.dom ? this.dom.clientWidth : 0, C = this.ths.map(function(D) {
      return D.offsetWidth;
    }), T = C.reduce(function(D, O) {
      return D + O;
    }, 0), L = y > 0 && T > 0 && T <= y + 1, R = document.createElement("colgroup");
    this.ths.forEach(function(D, O) {
      const F = document.createElement("col");
      F.style.width = L ? (C[O] / T * 100).toFixed(3) + "%" : C[O] + "px", R.appendChild(F);
    }), this.table.insertBefore(R, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = R, this._colgroupOwned = !0;
  }, E.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const v = this._lastTotal, y = this.visibleCount;
        if (v === 0) {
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
        this._filteredData.length > Ee ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > Ee ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this, y = this.table && this.table.parentElement || this.tbody, C = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || C.length > 0 && !C[0].html && !C[0].el) {
      const T = this._rowsFor(C);
      Se(y, function() {
        At(v.tbody, T);
      }), this._selectable && this._updateSelectAll();
    } else {
      const T = [];
      for (let L = 0; L < C.length; L++) {
        const R = C[L].el || w(C[L]);
        R && (C[L].el = R, R._lnRecord = C[L], T.push(R));
      }
      Se(y, function() {
        At(v.tbody, T);
      }), this._selectable && this._restoreSelection();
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
        let y = null;
        this.isDataDriven && this._data.length > 0 && (y = this._buildRow(this._data[0])), y && this.tbody && (this.tbody.appendChild(y), this._rowHeight = y.offsetHeight || 40, y.remove());
      }
    this._scroll = qi({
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
    const y = [], C = Array.from(v.querySelectorAll("[data-ln-table-cell-attr]"));
    v.hasAttribute("data-ln-table-cell-attr") && C.push(v);
    for (let T = 0; T < C.length; T++) {
      const L = C[T].getAttribute("data-ln-table-cell-attr").split(",");
      for (let R = 0; R < L.length; R++) {
        const D = L[R].trim().split(":");
        if (D.length !== 2) continue;
        const O = D[1].trim(), F = C[T].getAttribute(O);
        y.push({ el: C[T], field: D[0].trim(), attr: O, base: F, last: F });
      }
    }
    return v._lnBindings = { tokens: hi(v), cellAttrs: y }, v._lnBindings;
  }, E.prototype._hasRowTemplate = function() {
    const v = '[data-ln-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(v + ", template[data-ln-table-row]") || document.querySelector(v));
  }, E.prototype._cloneRow = function() {
    let v = rt(this.dom, this.name + "-row", "ln-table");
    if (!v) {
      const C = this.dom.querySelector("template[data-ln-table-row]");
      C && (v = document.importNode(C.content, !0));
    }
    const y = v ? v.querySelector("[data-ln-table-row]") || v.firstElementChild : null;
    return y && this._compileRowBindings(y), y;
  }, E.prototype._createTemplateRow = function() {
    const v = this._cloneRow();
    return !v && xt(this.dom) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`, this.dom), v;
  }, E.prototype._updateRow = function(v, y) {
    y && (v._lnBindings || this._compileRowBindings(v), this._bindRow(v, y));
  }, E.prototype._bindRow = function(v, y) {
    v._lnRecord = y;
    const C = v._lnBindings;
    if (C) {
      ze(C.tokens, y);
      for (let L = 0; L < C.cellAttrs.length; L++) {
        const R = C.cellAttrs[L], D = y[R.field], O = D == null ? R.base : String(D);
        O !== R.last && (R.last = O, p(R.el, R.attr, O));
      }
      if (C.tokens.texts.length === 0 && C.tokens.attrs.length === 0) {
        C.columns ?? (C.columns = this.ths.flatMap(function(L, R) {
          const D = L.getAttribute("data-ln-table-col"), O = v.cells[R];
          return D && O ? [{ field: D, cell: O, initial: Array.from(O.childNodes, function(F) {
            return F.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const L of C.columns) {
          const R = y[L.field], D = R == null ? null : String(R);
          D !== L.last && (L.last = D, D !== null ? L.cell.textContent = D : L.cell.replaceChildren(...L.initial.map(function(O) {
            return O.cloneNode(!0);
          })));
        }
      }
    }
    const T = y.id == null ? null : String(y.id);
    if (p(v, "data-ln-table-row-id", T), this._selectable) {
      const L = T !== null && this.selectedIds.has(T);
      v.classList.toggle("ln-row-selected", L);
      const R = v.querySelector("[data-ln-table-row-select]");
      R && R.checked !== L && (R.checked = L);
    }
  }, E.prototype._ensureSpacers = function(v) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(v) && (this._topTd.setAttribute("colspan", v), this._bottomTd.setAttribute("colspan", v));
      return;
    }
    this._topSpacer = A(v), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = A(v), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(v, y) {
    this._topTd.style.height = v > 0 ? v + "px" : "0px", this._topSpacer.style.display = v > 0 ? "" : "none", this._bottomTd.style.height = y > 0 ? y + "px" : "0px", this._bottomSpacer.style.display = y > 0 ? "" : "none";
  }, E.prototype._growPool = function(v) {
    for (; this._rowPool.length < v; ) {
      const y = this._createTemplateRow();
      if (!y) break;
      this._rowPool.push(y), this.tbody.insertBefore(y, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(v, y, C) {
    const T = Math.min(C, v.length - y), L = S(this.tbody), R = k(L), D = [], O = [], F = /* @__PURE__ */ new Set();
    for (let W = 0; W < T; W++) {
      const Z = b(v[y + W]);
      D.push(Z);
      const J = R.take(Z);
      J && F.add(J), O.push(J);
    }
    ve("ln-table", this.name, D, this.tbody);
    const P = L.filter(function(W) {
      return !F.has(W);
    });
    let U = 0;
    const H = [];
    for (let W = 0; W < T; W++) {
      const Z = O[W] || P[U++] || this._createTemplateRow();
      if (!Z) break;
      H.push(Z);
    }
    this._rowPool = H, At(this.tbody, [this._topSpacer].concat(H, [this._bottomSpacer]));
  }, E.prototype._showServerRows = function(v) {
    const y = new Map(this._rowPool.map(function(C) {
      return [C._lnRecord, C];
    }));
    this._rowPool = v.map(function(C) {
      const T = C.el || y.get(C) || w(C);
      return T && (C.el = T, T._lnRecord = C), T;
    }).filter(Boolean), At(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(v) {
    const y = this._rowPool, C = Math.abs(v);
    if (!(C === 0 || C >= y.length))
      if (v > 0) {
        const T = y.splice(0, C);
        for (let L = 0; L < C; L++) this.tbody.insertBefore(T[L], this._bottomSpacer);
        y.push(...T);
      } else {
        const T = y.splice(y.length - C, C), L = y[0];
        for (let R = 0; R < C; R++) this.tbody.insertBefore(T[R], L);
        y.unshift(...T);
      }
  }, E.prototype._renderVirtual = function() {
    const v = this._filteredData, y = v.length;
    if (!this._rowHeight || !y) return;
    const C = this._scroll.metrics();
    let T = C.offset;
    if (this._vResized) {
      this._vResized = !1;
      const J = this._vEnd - this._vStart, at = this._rowPool && this._rowPool[J - 1], ut = at ? (at.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / J : 0;
      ut && ut !== this._rowHeight && (this._rowHeight = ut, this._vStart = -1, this._vTop > 0 && (T = this._vTop * ut));
    }
    const L = this._rowHeight;
    this._vTop = T / L;
    const R = Ve(T, C.height, L, y), D = R.start, O = R.end;
    if (D === this._vStart && O === this._vEnd) return;
    const F = this._vStart, P = F >= 0;
    this._vStart = D, this._vEnd = O;
    const U = this.ths.length || 1, H = O - D;
    this._ensureSpacers(U), this._rowPool || (this._rowPool = []);
    const W = this._hasInitialSeed, Z = !W && !this._hasRowTemplate();
    if (W)
      this._showServerRows(v.slice(D, O)), this._setSpacers(R.topPadding, R.bottomPadding);
    else if (Z)
      this._setSpacers(R.topPadding, R.bottomPadding), this._rowPool = this._rowsFor(v.slice(D, O), U), At(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      P ? (this._growPool(H), this._shiftRowPool(D - F)) : this._assignPool(v, D, H), this._setSpacers(R.topPadding, R.bottomPadding);
      for (let J = 0; J < this._rowPool.length; J++) {
        const at = this._rowPool[J], ut = D + J;
        if (J < H && ut < y) {
          at.style.display && (at.style.display = "");
          const ce = v[ut];
          if (P && at._lnRecord === ce) continue;
          this._updateRow(at, ce);
        } else at.style.display !== "none" && (at.style.display = "none");
      }
    }
    this._selectable && (W ? this._restoreSelection() : this._updateSelectAll()), T !== C.offset && this._scroll.scrollBy(T - C.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let y = null, C = rt(this.dom, this.name + "-loading", "ln-table") || rt(this.dom, "table-loading", "ln-table");
    if (!C) {
      const T = this.dom.querySelector("template[data-ln-table-loading]");
      T && (C = document.importNode(T.content, !0));
    }
    if (C)
      if (C.tagName === "TR")
        y = C;
      else {
        const T = document.createElement("td");
        T.setAttribute("colspan", String(v)), T.appendChild(C);
        const L = document.createElement("tr");
        L.appendChild(T), y = L;
      }
    y ? (y.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(y)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let y = null, C = null;
    if (this.isDataDriven) {
      const T = this._lastTotal != null ? this._lastTotal : this._data.length, R = this.visibleCount === 0 && T > 0, D = R ? this.name + "-empty-filtered" : this.name + "-empty";
      if (C = rt(this.dom, D, "ln-table") || rt(this.dom, R ? "table-empty-filtered" : "table-empty", "ln-table"), !C) {
        const O = this.dom.querySelector("template[data-ln-table-empty]");
        if (O) {
          const F = R ? "search" : "initial", P = O.content.querySelector('[data-ln-table-empty-when="' + F + '"]') || O.content.firstElementChild;
          P && (C = document.importNode(P, !0));
        }
      }
    } else if (C = rt(this.dom, this.name + "-empty", "ln-table") || rt(this.dom, "table-empty", "ln-table"), !C) {
      const T = this.dom.querySelector("template[data-ln-table-empty]");
      T && (C = document.importNode(T.content, !0));
    }
    if (C)
      if (C.tagName === "TR")
        y = C;
      else {
        const T = document.createElement("td");
        T.setAttribute("colspan", String(v)), T.appendChild(C);
        const L = document.createElement("tr");
        L.appendChild(T), y = L;
      }
    y ? (y.setAttribute("data-ln-table-empty", ""), this.tbody.replaceChildren(y)) : this.tbody.replaceChildren(), q(this.dom, "ln-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._markHtmlRow = function(v, y) {
    if (v._lnRecord = y, y.id != null && p(v, "data-ln-table-row-id", String(y.id)), this._selectable) {
      const C = v.getAttribute("data-ln-table-row-id"), T = C !== null && this.selectedIds.has(C);
      v.classList.toggle("ln-row-selected", T);
      const L = v.querySelector("[data-ln-table-row-select]");
      L && L.checked !== T && (L.checked = T);
    }
  }, E.prototype._buildRow = function(v) {
    if (this._hasRowTemplate()) {
      const y = this._cloneRow();
      if (y)
        return this._bindRow(y, v), y;
    }
    if (v && v.html) {
      const y = w(v);
      return y && (y._lnHtml = v.html, y._lnHtmlKey = we(v, "data-ln-table-row-id"), this._markHtmlRow(y, v)), y;
    }
    return xt(this.dom) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`, this.dom), null;
  }, E.prototype._rowsFor = function(v, y) {
    const C = this._hasRowTemplate(), T = C ? k(S(this.tbody)) : null, L = C ? null : x(this.tbody), R = [], D = [];
    let O = !1;
    for (let F = 0; F < v.length; F++) {
      const P = v[F];
      if (P === null) {
        D.push(this._buildPlaceholderRow(y));
        continue;
      }
      if (C) {
        const U = b(P);
        R.push(U);
        let H = T.take(U);
        H ? this._bindRow(H, P) : H = this._buildRow(P), H && D.push(H);
      } else if (P && P.html) {
        const U = we(P, "data-ln-table-row-id");
        R.push(U);
        let H = null;
        if (U !== null) {
          const W = L.keyed.take(U);
          W && W._lnHtml === P.html && (H = W);
        } else {
          const W = L.unkeyed.get(P);
          W && W._lnHtml === P.html && (L.unkeyed.delete(P), H = W);
        }
        H || (H = w(P), H && (H._lnHtml = P.html, H._lnHtmlKey = U)), H && (this._markHtmlRow(H, P), D.push(H));
      } else O || (O = !0, xt(this.dom) && console.warn(`[ln-table] Missing row template: <template data-ln-template="${this.name}-row">`, this.dom));
    }
    return ve("ln-table", this.name, R, this.tbody), D;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    oi(this, "ln-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const v = this, y = this.dom;
    this._onCacheChange = function() {
      v._cache !== C || y.getAttribute("data-ln-table-source") !== v._boundSource || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._initialLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(y, "ln-table:rendered", {
        table: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = Ft(this._onCacheChange);
    const C = this._cache = ki({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(T, L, R) {
        y.getAttribute("data-ln-table-source") === v._boundSource && q(y, "ln-table:request-data", {
          table: v.name,
          sort: T.sort,
          filters: T.filters,
          search: T.search,
          offset: L,
          limit: R,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && ct(this._authoredVisibility, this._selectAllCheckbox, !0);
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
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Wt(this._authoredVisibility, this._selectAllCheckbox);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const v = this._cache.peek(), y = v ? this._buildRow(v) : null;
    if (!y || !this.tbody) return 0;
    this.tbody.appendChild(y);
    const C = y.offsetHeight || 40;
    return y.remove(), C;
  }, E.prototype._buildPlaceholderRow = function(v) {
    const y = document.createElement("tr");
    y.className = "ln-table__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._rowHeight + "px";
    const C = document.createElement("td");
    return C.setAttribute("colspan", v), y.appendChild(C), y;
  }, E.prototype._renderWindowed = function() {
    const v = this._cache;
    if (this.isLoaded && v.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const D = this._measureWindowedRow();
      D && D !== this._rowHeight && (this._rowHeight = D, this._vStart = -1);
    }
    const y = v.logicalTotal;
    if (!this._rowHeight || !y) return;
    const C = this._scroll.metrics(), T = Ve(C.offset, C.height, this._rowHeight, y);
    if (T.start === this._vStart && T.end === this._vEnd) return;
    this._vStart = T.start, this._vEnd = T.end;
    const L = this.ths.length || 1, R = [];
    for (let D = T.start; D < T.end; D++) R.push(v.has(D) ? v.get(D) : null);
    this._ensureSpacers(L), this._setSpacers(T.topPadding, T.bottomPadding), At(this.tbody, [this._topSpacer].concat(this._rowsFor(R, L), [this._bottomSpacer])), this._lockColumnWidths(), v.ensure(T.start, T.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ln-table-row]"), y = [];
    for (let T = 0; T < v.length; T++) {
      const L = v[T].getAttribute("data-ln-table-row-id");
      L != null && y.push(L);
    }
    const C = Ro(y, this.selectedIds);
    this._selectAllCheckbox.checked = C.isAllSelected, this._selectAllCheckbox.indeterminate = C.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ln-table-row]");
    for (let y = 0; y < v.length; y++) {
      const C = v[y].getAttribute("data-ln-table-row-id"), T = C != null && this.selectedIds.has(C);
      v[y].classList.toggle("ln-row-selected", T);
      const L = v[y].querySelector("[data-ln-table-row-select]");
      L && (L.checked = T);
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
    if (this._onSelectionChange = function(y) {
      const C = y.target.closest("[data-ln-table-row-select]");
      if (!C) return;
      const T = C.closest("[data-ln-table-row]");
      if (!T) return;
      const L = T.getAttribute("data-ln-table-row-id");
      if (L == null) {
        C.checked = !1;
        return;
      }
      v.selectedIds = $n(v.selectedIds, L, C.checked), T.classList.toggle("ln-row-selected", C.checked), v.selectedCount = v.selectedIds.size, v._updateSelectAll(), v._updateFooter(), q(v.dom, "ln-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ln-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ln-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const y = document.createElement("input");
      y.type = "checkbox";
      const C = v.dom.querySelector('[data-ln-table-dict="select-all"]'), T = v.dom.getAttribute("data-ln-table-select-all-label") || (C ? C.textContent.trim() : null) || "Select all";
      y.setAttribute("aria-label", T), this._selectAllCheckbox.appendChild(y), this._selectAllCheckbox = y, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const y = v._selectAllCheckbox.checked, C = v.tbody ? v.tbody.querySelectorAll("[data-ln-table-row]") : [], T = [];
      for (let L = 0; L < C.length; L++) {
        const R = C[L].getAttribute("data-ln-table-row-id"), D = C[L].querySelector("[data-ln-table-row-select]");
        R != null && (T.push(R), C[L].classList.toggle("ln-row-selected", y), D && (D.checked = y));
      }
      v.selectedIds = He(v.selectedIds, T, y), v.selectedCount = v.selectedIds.size, q(v.dom, "ln-table:select-all", {
        table: v.name,
        selected: y
      }), q(v.dom, "ln-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ct(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const y = this.tbody.querySelectorAll("[data-ln-table-row]");
      for (let C = 0; C < y.length; C++) {
        const T = y[C].querySelector("[data-ln-table-row-select]"), L = y[C].getAttribute("data-ln-table-row-id");
        T && T.checked && L != null && (v.selectedIds = $n(v.selectedIds, L, !0), y[C].classList.add("ln-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Wt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = He(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const v = this.tbody.querySelectorAll("[data-ln-table-row]");
        for (let y = 0; y < v.length; y++) {
          v[y].classList.remove("ln-row-selected");
          const C = v[y].querySelector("[data-ln-table-row-select]");
          C && (C.checked = !1);
        }
      }
      for (let v = 0; v < this._data.length; v++) {
        const y = this._data[v] && this._data[v].el;
        if (y) {
          y.classList.remove("ln-row-selected");
          const C = y.querySelector("[data-ln-table-row-select]");
          C && (C.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, E.prototype._updateFooter = function() {
    let v = 0, y = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, y = this.visibleCount) : (v = this._data.length, y = this._filteredData.length);
    const C = y < v;
    if (this._totalSpan && n(this._totalSpan, v), this._filteredSpan && n(this._filteredSpan, C ? y : null), this._filteredWrap && ct(this._authoredVisibility, this._filteredWrap, !C), this._selectedSpan) {
      const T = this.selectedIds ? this.selectedIds.size : 0;
      n(this._selectedSpan, T > 0 ? T : null), this._selectedWrap && ct(this._authoredVisibility, this._selectedWrap, T === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ln-table:set-data", this._onSetData), this.dom.removeEventListener("ln-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ln-sort:change", this._onSort), this.dom.removeEventListener("ln-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ln-table:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ln-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ln-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const y of Array.from(this._authoredVisibility.keys())) Wt(this._authoredVisibility, y);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, K(t, e, E, "ln-table", {
    attributes: m
  });
})();
(function() {
  const t = "data-ln-table-coordinator", e = "lnTableCoordinator";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(g) {
    if (g.key !== "/" || g.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const m = document.querySelector("[" + t + "] [data-ln-search-for]") || document.querySelector("[data-ln-search-for]");
    if (!m) return;
    const h = m.tagName === "INPUT" || m.tagName === "TEXTAREA" ? m : m.querySelector('input[type="search"], input[type="text"], input');
    h && (g.preventDefault(), h.focus());
  });
  function s(g) {
    return !(g.hasAttribute("data-ln-search-hide") || g.hasAttribute("data-ln-filter-hide") || g.hidden || g.classList && g.classList.contains("hidden") || g.style && g.style.display === "none");
  }
  function u(g) {
    if (g._emptyEl) return g._emptyEl;
    const m = g.dom.querySelector("template[data-ln-table-empty]");
    if (!m) return null;
    const h = m.content.firstElementChild;
    if (!h) return null;
    const c = document.importNode(h, !0);
    c.setAttribute("data-ln-table-empty", ""), c.classList.add("hidden"), c.hidden = !0;
    const _ = g.dom.querySelector("table");
    return _ ? ((_.closest(".table-container") || _).insertAdjacentElement("afterend", c), g._emptyEl = c, c) : null;
  }
  function l(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ln-table") || m.parentElement && m.parentElement.hasAttribute("data-ln-table") || !g.dom.querySelector("template[data-ln-table-empty]")) return;
    const c = u(g);
    if (!c) return;
    const _ = m.querySelectorAll("tbody tr");
    let n = !1;
    for (let b = 0; b < _.length; b++) {
      const S = _[b];
      if (!S.hasAttribute("data-ln-table-empty") && s(S)) {
        n = !0;
        break;
      }
    }
    _.length > 0 && !n ? (c.classList.remove("hidden"), c.hidden = !1) : (c.classList.add("hidden"), c.hidden = !0);
  }
  function o(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ln-table") || m.parentElement && m.parentElement.hasAttribute("data-ln-table") || !g.dom.querySelector("template[data-ln-table-empty]")) return;
    const c = m.querySelector("tbody") || m, _ = new MutationObserver(function() {
      l(g);
    });
    _.observe(c, {
      attributes: !0,
      attributeFilter: ["data-ln-search-hide", "data-ln-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), g._emptyObserver = _, l(g);
  }
  function d(g) {
    return this.dom = g, this._emptyEl = null, this._emptyObserver = null, f(this), o(this), this;
  }
  function a(g, m) {
    const h = m ? '[data-ln-search-for="' + m + '"]' : "[data-ln-search-for]", c = g.querySelector(h) || document.querySelector(h);
    return c ? c.tagName === "INPUT" || c.tagName === "TEXTAREA" ? c : c.querySelector("input, textarea") : null;
  }
  function r(g, m) {
    if (m) {
      const c = g.querySelectorAll('[data-ln-filter="' + m + '"]');
      if (c.length > 0) return c;
      const _ = document.querySelectorAll('[data-ln-filter="' + m + '"]');
      if (_.length > 0) return _;
    }
    const h = g.querySelectorAll("[data-ln-filter]");
    return h.length > 0 ? h : document.querySelectorAll("[data-ln-filter]");
  }
  function f(g) {
    const m = g.dom;
    function h(c) {
      const _ = c.target;
      if (_ && _.hasAttribute && (_.hasAttribute("data-ln-table") || _.tagName === "TABLE")) return _;
      const n = c.detail && c.detail.targetId || _ && _.id;
      if (!n) return null;
      const p = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(n) : n.replace(/(["\\])/g, "\\$1");
      return m.querySelector('[data-ln-table-source="' + p + '"]') || m.querySelector('[data-ln-table="' + p + '"]') || (m.id === n ? m : null) || document.getElementById(n);
    }
    g._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ln-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ln-table never sets this class itself.
      filter: function(c) {
        if (!c.detail) return;
        const _ = h(c);
        if (!_) return;
        const n = c.detail.key, p = c.detail.values || [], b = _.querySelectorAll("th");
        for (let S = 0; S < b.length; S++)
          if ((b[S].getAttribute("data-ln-table-filter-col") || b[S].getAttribute("data-ln-filter-col") || b[S].getAttribute("data-ln-filter-key") || b[S].getAttribute("data-ln-field")) === n) {
            const x = b[S].querySelector("[data-ln-table-col-filter]");
            x && x.classList.toggle("ln-filter-active", p.length > 0);
            break;
          }
        l(g);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(c) {
        const _ = c.target.closest("[data-ln-table-clear], [data-ln-table-clear-all]");
        if (!_) return;
        const n = _.closest("[data-ln-table], table") || m.querySelector("[data-ln-table], table");
        if (!n) return;
        const p = n.lnTable && n.lnTable.name || n.id, b = n.querySelectorAll("th");
        for (let A = 0; A < b.length; A++) {
          const E = b[A].querySelector("[data-ln-table-col-filter]");
          E && E.classList.remove("ln-filter-active");
        }
        const S = n.getAttribute("data-ln-table-source") || n.id, k = S ? document.getElementById(S) || m.querySelector('[data-ln-data-coordinator="' + S + '"]') : null;
        if (k && k.hasAttribute("data-ln-search"))
          k.setAttribute("data-ln-search", "");
        else {
          const A = a(m, S);
          A && A.value !== "" && (A.value = "", A.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const x = k && k.hasAttribute("data-ln-data-coordinator") ? k : k && k.closest ? k.closest("[data-ln-data-coordinator]") : null;
        x && x.getAttribute("data-ln-data-coordinator-search") && x.setAttribute("data-ln-data-coordinator-search", "");
        const w = r(m, S);
        for (let A = 0; A < w.length; A++) {
          const E = w[A].querySelector("[data-ln-filter-reset]");
          if (!E) continue;
          const v = w[A].querySelectorAll("input:not([data-ln-filter-reset]):checked").length > 0;
          (!E.checked || v) && (E.checked = !0, E.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        n.lnTable && !n.hasAttribute("data-ln-table-source") && q(n, "ln-table:request-clear-filters", { table: p }), l(g);
      }
    }, m.addEventListener("ln-filter:change", g._handlers.filter), m.addEventListener("click", g._handlers.clear);
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ln-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, K(t, e, d, "ln-table-coordinator", {
    attributes: i
  });
})();
(function() {
  const t = "data-ln-list", e = "lnList", i = "data-ln-list-empty";
  if (window[e] !== void 0) return;
  function o(w) {
    var A;
    (A = w[e]) == null || A._syncSource();
  }
  function d(w) {
    const A = w[e];
    A && (A._selectable ? A._enableSelection() : A._disableSelection());
  }
  function a(w) {
    const A = w[e];
    if (!A || !A.isDataDriven || w.getAttribute("data-ln-list-source") !== A._boundSource) return;
    const E = w.hasAttribute("data-ln-list-window");
    E && !A._windowed ? (A._queryGen++, A._data = [], A._filteredData = [], A._hasInitialSeed = !1, A._enterWindowedMode(), A._kickWindowInitial()) : !E && A._windowed ? A._exitWindowedMode() : E && A._windowed && A._cache.configure({ windowSize: A._windowSize });
  }
  function r(w) {
    const A = w[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ pageSize: A._windowPage });
  }
  function f(w) {
    const A = w[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || A._cache.configure({ threshold: A._windowThreshold });
  }
  function g(w) {
    const A = w[e];
    !A || !A.isDataDriven || !A._windowed || !A._cache || !(A._declaredTotal >= 0) || A._cache.setGrandTotal(A._declaredTotal);
  }
  const m = {
    "data-ln-list": { prop: "name", type: "string", read: G, fallback: "", description: "List instance name or identifier" },
    "data-ln-list-source": { prop: "source", type: "string", read: G, fallback: "", effect: o, description: "Source store or coordinator addressing" },
    "data-ln-list-selectable": { prop: "_selectable", type: "boolean", read: qt, effect: d, description: "Enables item selection controls" },
    "data-ln-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: a, description: "Virtual scrolling window size in items" },
    "data-ln-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ln-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: f, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ln-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Total item count override for virtual scrollbar calculation" },
    "data-ln-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ln-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, h = Q(m);
  function c(w, A) {
    if (w == null || isNaN(w)) return "";
    try {
      return new Intl.NumberFormat(X(A)).format(w);
    } catch {
      return String(w);
    }
  }
  function _(w) {
    if (!w) return 0;
    const A = getComputedStyle(w), E = parseFloat(A.marginTop) || 0, v = parseFloat(A.marginBottom) || 0;
    return w.offsetHeight + E + v;
  }
  function n(w) {
    return Array.from(w.children).filter((A) => A.tagName === "TEMPLATE");
  }
  function p(w) {
    return Array.from(w.children).filter((A) => A.tagName !== "TEMPLATE" && !A.classList.contains("ln-list__spacer"));
  }
  function b(w) {
    return w.id == null ? null : String(w.id);
  }
  function S(w, A) {
    let E = null;
    for (const v in A)
      (!(v in w) || w[v] !== A[v]) && (E || (E = {}), E[v] = A[v]);
    for (const v in w)
      if (!(v in A) || A[v] === void 0 && w[v] !== void 0) return !1;
    return E;
  }
  function k(w, A) {
    if (!w || !A || typeof A != "object") return !1;
    for (const E in A)
      if (E !== "html" && A[E] != null != (w[E] != null))
        return !1;
    for (const E in w)
      if (E !== "html" && A[E] != null != (w[E] != null))
        return !1;
    return !0;
  }
  function x(w) {
    this.dom = w, this._authoredVisibility = /* @__PURE__ */ new Map(), $(this, w, h), this.tbody = w.querySelector("[data-ln-list-body]") || w, this._boundSource = w.getAttribute("data-ln-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = w.querySelector("[data-ln-list-total]"), this._filteredSpan = w.querySelector("[data-ln-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== w ? this._filteredSpan.parentElement : null), this._selectedSpan = w.querySelector("[data-ln-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== w ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const A = this;
    return this._onSetSearch = function(E) {
      const v = (E.detail && E.detail.query != null ? E.detail.query : E.detail && E.detail.term != null ? E.detail.term : "").trim();
      if (A.isDataDriven)
        A.currentSearch = v, q(w, "ln-list:search", {
          list: A.name,
          query: A.currentSearch
        }), A._requestData();
      else {
        const y = v.toLowerCase();
        if (y === A._searchTerm) return;
        A._searchTerm = y, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(w, "ln-list:filter", {
          term: A._searchTerm,
          matched: A._filteredData.length,
          total: A._data.length
        });
      }
    }, w.addEventListener("ln-list:set-search", this._onSetSearch), this._onSearchChange = function(E) {
      E.preventDefault(), A._onSetSearch(E);
    }, w.addEventListener("ln-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      A.isDataDriven ? (A.currentFilters = {}, A.currentSearch = "", q(w, "ln-list:clear-filters", { list: A.name }), A._requestData()) : (A._searchTerm = "", A._filters = {}, A._sortField = null, A._sortDir = null, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(w, "ln-list:filter", {
        term: "",
        matched: A._filteredData.length,
        total: A._data.length
      }));
    }, w.addEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      A._selectableActive && (A.selectedIds.clear(), A._restoreSelection(), A._updateFooter(), q(w, "ln-list:select", { list: A.name, selectedIds: A.selectedIds, count: 0 }));
    }, w.addEventListener("ln-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = p(this.tbody)), this._bindSourceMode(!0), this;
  }
  x.prototype._bindSourceMode = function(w) {
    const A = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ln-list-window") && this._enterWindowedMode(), this._onSetData = function(v) {
      const y = v.detail || {};
      if (E.getAttribute("data-ln-list-source") !== A._boundSource || zt(A, y)) return;
      const C = y.data || [], T = y.total != null ? y.total : C.length;
      if (A._hasInitialSeed && !A.isLoaded && C.length === 0 && T === 0)
        return;
      const L = typeof y.search == "string" ? y.search : A.currentSearch;
      if (A._windowed) {
        A._cache.ingest(y) && (A._resultSearch = L, E.classList.remove("ln-list--loading"), E.setAttribute("aria-busy", "false"));
        return;
      }
      A._resultSearch = L, A._data = C, A._lastTotal = T, A._lastFiltered = y.filtered != null ? y.filtered : A._data.length, A.totalCount = A._lastTotal, A.visibleCount = A._lastFiltered, A.isLoaded = !0, A._initialLoaded = !0, A._hasInitialSeed = !1, E.classList.remove("ln-list--loading"), E.setAttribute("aria-busy", "false"), A._vStart = -1, A._vEnd = -1, A._applyFilterAndSort(), A._render(), A._updateFooter(), q(E, "ln-list:rendered", {
        list: A.name,
        total: A.totalCount,
        visible: A.visibleCount
      });
    }, E.addEventListener("ln-list:set-data", this._onSetData), this._onSetLoading = function(v) {
      if (E.getAttribute("data-ln-list-source") !== A._boundSource || zt(A, v.detail)) return;
      const y = !!(v.detail && v.detail.loading);
      y && A._windowed && A._initialLoaded || (E.classList.toggle("ln-list--loading", y), E.setAttribute("aria-busy", y ? "true" : "false"), y && !A._initialLoaded && (A.isLoaded = !1));
    }, E.addEventListener("ln-list:set-loading", this._onSetLoading), this._onPageFailed = function(v) {
      E.getAttribute("data-ln-list-source") !== A._boundSource || zt(A, v.detail) || !A._windowed || !A._cache || A._cache.release(v.detail && v.detail.offset);
    }, E.addEventListener("ln-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !A._windowed || !A._cache || A._cache.revalidate();
    }, E.addEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !A._windowed || !A._cache || A._requestData();
    }, E.addEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(v) {
      !v.detail || v.detail.field == null || (v.preventDefault(), A.currentSort = v.detail.direction === "none" ? null : { field: v.detail.field, direction: v.detail.direction }, A._requestData());
    }, E.addEventListener("ln-sort:change", this._onSort), this._onItemClick = function(v) {
      if (v.target.closest("[data-ln-item-select]") || v.target.closest("[data-ln-item-action]") || v.target.closest("a") || v.target.closest("button") || v.ctrlKey || v.metaKey || v.button === 1) return;
      const y = v.target.closest("[data-ln-item]");
      if (!y) return;
      const C = y.getAttribute("data-ln-item-id"), T = y._lnRecord || {};
      q(E, "ln-list:item-click", {
        list: A.name,
        id: C,
        record: T
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(v) {
      const y = v.target.closest("[data-ln-item-action]");
      if (!y) return;
      const C = y.closest("[data-ln-item]");
      if (!C) return;
      const T = y.getAttribute("data-ln-item-action"), L = C.getAttribute("data-ln-item-id"), R = C._lnRecord || {};
      q(E, "ln-list:item-action", {
        list: A.name,
        id: L,
        action: T,
        record: R
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), w && p(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(E, "ln-list:request-data", {
      queryGen: A._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, p(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      p(A.tbody).length > 0 && (A._emptyObserver.disconnect(), A._emptyObserver = null, A._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(v) {
      if (v.preventDefault(), !v.detail) return;
      const y = v.detail.key, C = v.detail.values || [];
      if (y) {
        if (C.length === 0)
          delete A._filters[y];
        else {
          const T = [];
          for (let L = 0; L < C.length; L++)
            T.push(C[L].toLowerCase());
          A._filters[y] = T;
        }
        A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(E, "ln-list:filter", {
          term: A._searchTerm,
          matched: A._filteredData.length,
          total: A._data.length
        });
      }
    }, E.addEventListener("ln-filter:change", this._onFilterChange), this._onSort = function(v) {
      if (!v.detail || v.detail.field == null) return;
      v.preventDefault();
      const y = v.detail.direction === "none" ? null : v.detail.direction;
      A._sortField = y === null ? null : v.detail.field, A._sortDir = y, A._applyFilterAndSort(), A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(E, "ln-list:sorted", {
        field: A._sortField,
        direction: v.detail && v.detail.direction,
        matched: A._filteredData.length,
        total: A._data.length
      });
    }, E.addEventListener("ln-sort:change", this._onSort));
  }, x.prototype._syncSource = function() {
    const w = this.dom.getAttribute("data-ln-list-source");
    w !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(A) {
      return A.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = w, this.isDataDriven = w !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ln-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, x.prototype._parseChildren = function() {
    const w = p(this.tbody);
    this._data = [], w.length > 0 && (this._itemHeight = _(w[0]) || 50);
    for (let A = 0; A < w.length; A++) {
      const E = w[A], v = E.getAttribute("data-ln-item-id") || E.getAttribute("id"), y = E.textContent.trim().toLowerCase();
      let C = null;
      if (this.isDataDriven) {
        C = {}, v != null && (C.id = v);
        const D = E.querySelectorAll("[data-ln-list-field]");
        for (let O = 0; O < D.length; O++) {
          const F = D[O], P = F.getAttribute("data-ln-list-field");
          P && (C[P] = St(F));
        }
      }
      const T = {}, L = E.querySelectorAll("[data-ln-list-field], [data-ln-field]");
      for (let D = 0; D < L.length; D++) {
        const O = L[D], F = O.getAttribute("data-ln-list-field") || O.getAttribute("data-ln-field");
        F && (T[F] = St(O));
      }
      for (let D = 0; D < E.attributes.length; D++) {
        const O = E.attributes[D];
        if (O.name.startsWith("data-") && !O.name.startsWith("data-ln-")) {
          const F = O.name.slice(5);
          F && (T[F] = O.value);
        }
      }
      const R = {
        id: v,
        searchText: y,
        fields: T,
        ...C || {},
        el: E,
        html: E.outerHTML
      };
      E._lnRecord = R, this._data.push(R);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ln-list:ready", {
      total: this._data.length
    });
  }, x.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const w = this._searchTerm, A = w ? w.split(/\s+/).filter(Boolean) : [], E = this._filters || {}, v = Object.keys(E).length > 0;
      if (A.length === 0 && !v ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(y) {
        if (A.length > 0 && !A.every(function(T) {
          return y.searchText && y.searchText.indexOf(T) !== -1;
        }))
          return !1;
        if (v)
          for (const C in E) {
            const T = E[C];
            if (T && T.length > 0) {
              const L = y.fields && y.fields[C] !== void 0 ? y.fields[C] : y[C] !== void 0 ? y[C] : null, R = L != null ? String(L).toLowerCase() : "";
              if (T.indexOf(R) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const y = this._sortField, C = this._sortDir === "desc" ? -1 : 1, T = typeof Intl < "u" ? new Intl.Collator(X(this.dom), { sensitivity: "base" }) : null, L = this._filteredData.map(function(D) {
          return D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y];
        }), R = ke(L);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y], P = O.fields && O.fields[y] !== void 0 ? O.fields[y] : O[y];
          return Le(F, P, R, T) * C;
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
        const w = this._lastTotal, A = this.visibleCount;
        if (w === 0 || this._filteredData.length === 0 || A === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Ee ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const w = this._filteredData.length;
        w === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : w > Ee ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, x.prototype._renderAll = function() {
    const w = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const A = this._itemsFor(this._filteredData);
      Se(this.tbody, function() {
        w._mount(A, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const A = this._filteredData, E = [];
      for (let v = 0; v < A.length; v++) {
        const y = A[v].el || this._parseHtmlItem(A[v].html);
        y && (A[v].el = y, y._lnRecord = A[v], E.push(y));
      }
      Se(this.tbody, function() {
        w._mount(E, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, x.prototype._spacer = function(w, A) {
    if (A <= 0) return null;
    let E = this[w];
    return E || (E = this[w] = document.createElement(this.isUl ? "li" : "div"), E.className = "ln-list__spacer", E.setAttribute("aria-hidden", "true")), E.style.height = A + "px", E;
  }, x.prototype._mount = function(w, A, E) {
    const v = n(this.tbody), y = this._spacer("_spacerTop", A), C = this._spacer("_spacerBottom", E);
    y && v.push(y);
    for (let T = 0; T < w.length; T++) v.push(w[T]);
    C && v.push(C), At(this.tbody, v);
  }, x.prototype._readGridLayout = function() {
    const w = getComputedStyle(this.tbody), A = w.gridTemplateColumns;
    let E = 1;
    if (A && A !== "none") {
      const y = A.trim().split(/\s+/).filter(Boolean);
      y.length > 0 && (E = y.length);
    }
    const v = parseFloat(w.rowGap);
    return { columns: E, rowGap: isNaN(v) ? 0 : v };
  }, x.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let w = this.tbody.querySelector("[data-ln-item]");
      if (w) {
        this._itemHeight = _(w) || 50;
        return;
      }
      const A = this._windowed ? this._cache.peek() : this._data[0];
      A ? w = this._buildItem(A) : this._windowed && (w = this._buildPlaceholderItem()), w && (this._mount([w], 0, 0), this._itemHeight = _(w) || 50, this._mount([], 0, 0));
    } else {
      const w = this.tbody.querySelector(":scope > :not(.ln-list__spacer)");
      w && (this._itemHeight = _(w) || 50);
    }
  }, x.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const w = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = qi({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        w._windowed ? w._renderWindowed() : w._renderVirtual();
      },
      onResize: function() {
        w._itemHeight = 0, w._measureItemHeight(), w._vStart = -1, w._vEnd = -1;
      }
    });
  }, x.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, x.prototype._nextWindow = function(w) {
    const A = this._scroll.metrics(), E = this._readGridLayout(), v = Ve(A.offset, A.height, this._itemHeight + E.rowGap, w, Li, E.columns);
    return v.start === this._vStart && v.end === this._vEnd ? null : (this._vStart = v.start, this._vEnd = v.end, v);
  }, x.prototype._renderVirtual = function() {
    const w = this._filteredData;
    if (!this._itemHeight || !w.length) return;
    const A = this._nextWindow(w.length);
    if (A)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(w.slice(A.start, A.end)), A.topPadding, A.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const E = [];
        for (let v = A.start; v < A.end; v++) {
          const y = w[v].el || this._parseHtmlItem(w[v].html);
          y && (w[v].el = y, y._lnRecord = w[v], E.push(y));
        }
        this._mount(E, A.topPadding, A.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, x.prototype._buildPlaceholderItem = function() {
    const w = document.createElement(this.isUl ? "li" : "div");
    return w.className = "ln-list__placeholder", w.setAttribute("aria-hidden", "true"), w.style.height = this._itemHeight + "px", w;
  }, x.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const w = this._nextWindow(this._cache.logicalTotal);
    if (!w) return;
    const A = [];
    for (let E = w.start; E < w.end; E++) A.push(this._cache.has(E) ? this._cache.get(E) : null);
    this._mount(this._itemsFor(A), w.topPadding, w.bottomPadding), this._cache.ensure(w.start, w.end);
  }, x.prototype._showEmptyState = function() {
    let w = null;
    if (this.isDataDriven) {
      const A = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount === 0 && A > 0, y = v ? this.name + "-empty-filtered" : this.name + "-empty";
      if (w = rt(this.dom, y, "ln-list"), !w) {
        const C = this.dom.querySelector("template[data-ln-empty], template[data-ln-list-empty]");
        if (C) {
          const T = v ? "search" : "initial", L = C.content.querySelector(`[data-ln-empty-when="${T}"]`) || C.content.firstElementChild;
          L && (w = document.importNode(L, !0));
        }
      }
    } else {
      const A = this.dom.querySelector(`template[${i}]`);
      if (A) {
        const E = A.content.firstElementChild;
        E && (w = document.importNode(E, !0));
      }
    }
    if (w)
      if (w.tagName === "LI" || w.tagName === "TR")
        this._mount([w], 0, 0);
      else {
        const A = document.createElement(this.isUl ? "li" : "div");
        A.appendChild(w), this._mount([A], 0, 0);
      }
    else
      this._mount([], 0, 0);
    q(this.dom, "ln-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, x.prototype._hasRowTemplate = function() {
    const w = '[data-ln-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(w + ", template[data-ln-item]") || document.querySelector(w));
  }, x.prototype._parseHtmlItem = function(w) {
    if (!w) return null;
    const A = document.createElement(this.isUl ? "ul" : "div");
    return A.innerHTML = w, A.firstElementChild;
  }, x.prototype._itemsFor = function(w) {
    const A = this._hasRowTemplate(), E = jt(), v = jt(), y = /* @__PURE__ */ new Map(), C = jt();
    for (let R = this.tbody.firstElementChild; R; R = R.nextElementSibling)
      R._lnTokens ? E.add(b(R._lnSeen), R) : R._lnHtml !== void 0 ? R._lnHtmlKey !== null ? v.add(R._lnHtmlKey, R) : R._lnRecord && y.set(R._lnRecord, R) : R._lnGenerated && C.add(b(R._lnSeen), R);
    const T = [], L = [];
    for (let R = 0; R < w.length; R++) {
      const D = w[R];
      if (D === null) {
        L.push(this._buildPlaceholderItem());
        continue;
      }
      if (A) {
        const O = b(D);
        T.push(O);
        const F = E.take(O), P = F && this._reuseItem(F, D) || this._buildTemplateItem(D);
        P && L.push(P);
      } else if (D && D.html) {
        const O = we(D, "data-ln-item-id");
        T.push(O);
        let F = null;
        if (O !== null) {
          const P = v.take(O);
          P && P._lnHtml === D.html && (F = P);
        } else {
          const P = y.get(D);
          P && P._lnHtml === D.html && (y.delete(D), F = P);
        }
        F || (F = this._parseHtmlItem(D.html), F && (F._lnHtml = D.html, F._lnHtmlKey = O)), F && (this._markHtmlItem(F, D), L.push(F));
      } else {
        const O = b(D);
        T.push(O);
        const F = C.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && L.push(P);
      }
    }
    return ve("ln-list", this.name, T, this.tbody), L;
  }, x.prototype._reuseItem = function(w, A) {
    const E = S(w._lnSeen, A);
    return E === !1 ? null : (E !== null && (ze(w._lnTokens, A), st(w, E)), this._markItem(w, A), w);
  }, x.prototype._reuseGeneratedItem = function(w, A) {
    if (!k(w._lnSeen, A)) return null;
    const E = S(w._lnSeen, A);
    return E === !1 ? null : (E !== null && st(w, E), this._markItem(w, A), w);
  }, x.prototype._buildTemplateItem = function(w) {
    let A = rt(this.dom, this.name + "-row", "ln-list");
    if (!A) {
      const v = this.dom.querySelector("template[data-ln-item]");
      v && (A = document.importNode(v.content, !0));
    }
    const E = A ? A.querySelector("[data-ln-item]") || A.firstElementChild : null;
    return E ? (E._lnTokens = hi(E), ze(E._lnTokens, w), st(E, w), this._markItem(E, w), E) : null;
  }, x.prototype._buildGeneratedItem = function(w) {
    const A = document.createElement(this.isUl ? "li" : "div");
    if (A.setAttribute("data-ln-item", ""), A._lnGenerated = !0, w && typeof w == "object") {
      for (const E in w)
        if (E !== "html" && w[E] != null) {
          const v = document.createElement("span");
          v.setAttribute("data-ln-field", E), v.textContent = String(w[E]), A.appendChild(v);
        }
    }
    return this._markItem(A, w), A;
  }, x.prototype._buildItem = function(w) {
    if (this._hasRowTemplate()) {
      const A = this._buildTemplateItem(w);
      if (A) return A;
    }
    if (w && w.html) {
      const A = this._parseHtmlItem(w.html);
      return A && (A._lnHtml = w.html, A._lnHtmlKey = we(w, "data-ln-item-id"), this._markHtmlItem(A, w)), A;
    }
    return this._buildGeneratedItem(w);
  }, x.prototype._markItem = function(w, A) {
    w._lnRecord = A, (w._lnTokens || w._lnGenerated) && (w._lnSeen = Object.assign({}, A));
    const E = b(A);
    if (E === null ? w.removeAttribute("data-ln-item-id") : w.getAttribute("data-ln-item-id") !== E && w.setAttribute("data-ln-item-id", E), this._selectable) {
      const v = E !== null && this.selectedIds.has(E);
      w.classList.toggle("ln-item-selected", v);
      const y = w.querySelector("[data-ln-item-select]");
      y && y.checked !== v && (y.checked = v);
    }
  }, x.prototype._markHtmlItem = function(w, A) {
    if (w._lnRecord = A, A.id != null) {
      const E = String(A.id);
      w.getAttribute("data-ln-item-id") !== E && w.setAttribute("data-ln-item-id", E);
    }
    if (this._selectable) {
      const E = w.getAttribute("data-ln-item-id"), v = E !== null && this.selectedIds.has(E);
      w.classList.toggle("ln-item-selected", v);
      const y = w.querySelector("[data-ln-item-select]");
      y && y.checked !== v && (y.checked = v);
    }
  }, x.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ln-item]");
    for (let A = 0; A < w.length; A++) {
      const E = w[A].getAttribute("data-ln-item-id"), v = E != null && this.selectedIds.has(String(E));
      w[A].classList.toggle("ln-item-selected", v);
      const y = w[A].querySelector("[data-ln-item-select]");
      y && (y.checked = v);
    }
    this._updateSelectAll();
  }, x.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const w = this;
    this._onSelectionChange = function(A) {
      const E = A.target.closest("[data-ln-item-select]");
      if (!E) return;
      const v = E.closest("[data-ln-item]");
      if (!v) return;
      const y = v.getAttribute("data-ln-item-id");
      if (y == null) {
        E.checked = !1;
        return;
      }
      E.checked ? (w.selectedIds.add(String(y)), v.classList.add("ln-item-selected")) : (w.selectedIds.delete(String(y)), v.classList.remove("ln-item-selected")), w._updateSelectAll(), w._updateFooter(), q(w.dom, "ln-list:select", {
        list: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ln-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const A = w._selectAllCheckbox.checked, E = w.tbody.querySelectorAll("[data-ln-item]");
      for (let v = 0; v < E.length; v++) {
        const y = E[v], C = y.getAttribute("data-ln-item-id"), T = y.querySelector("[data-ln-item-select]");
        C != null && (A ? (w.selectedIds.add(String(C)), y.classList.add("ln-item-selected")) : (w.selectedIds.delete(String(C)), y.classList.remove("ln-item-selected")), T && (T.checked = A));
      }
      q(w.dom, "ln-list:select-all", { list: w.name, selected: A }), q(w.dom, "ln-list:select", {
        list: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedIds.size
      }), w._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ct(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, x.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Wt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const w = this.tbody.querySelectorAll("[data-ln-item]");
        for (let A = 0; A < w.length; A++) {
          w[A].classList.remove("ln-item-selected");
          const E = w[A].querySelector("[data-ln-item-select]");
          E && (E.checked = !1);
        }
      }
      for (let w = 0; w < this._data.length; w++) {
        const A = this._data[w] && this._data[w].el;
        if (A) {
          A.classList.remove("ln-item-selected");
          const E = A.querySelector("[data-ln-item-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, x.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const w = this.tbody.querySelectorAll("[data-ln-item]");
    let A = !0, E = !1;
    for (let v = 0; v < w.length; v++) {
      const y = w[v].getAttribute("data-ln-item-id");
      if (y != null && (E = !0, !this.selectedIds.has(y))) {
        A = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = E && A;
  }, x.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ln-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    oi(this, "ln-list:request-data", "list");
  }, x.prototype._enterWindowedMode = function() {
    const w = this, A = this.dom;
    this._onCacheChange = function() {
      w._cache !== E || A.getAttribute("data-ln-list-source") !== w._boundSource || (w.totalCount = w._cache.grandTotal, w.visibleCount = w._cache.logicalTotal, w._lastTotal = w._cache.grandTotal, w.isLoaded = !0, w._initialLoaded = !0, w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(A, "ln-list:rendered", {
        list: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      }));
    }, this._renderBatch = Ft(this._onCacheChange);
    const E = this._cache = ki({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(v, y, C) {
        A.getAttribute("data-ln-list-source") === w._boundSource && q(A, "ln-list:request-data", {
          list: w.name,
          sort: v.sort,
          filters: v.filters,
          search: v.search,
          offset: y,
          limit: C,
          queryGen: w._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && ct(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, x.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const w = this._declaredTotal, A = w > 0 ? w : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: A,
        filtered: A
      });
    } else
      this.dom.classList.add("ln-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, x.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Wt(this._authoredVisibility, this._selectAllCheckbox);
  }, x.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ln-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, x.prototype._updateFooter = function() {
    let w = 0, A = 0;
    this.isDataDriven ? (w = this._lastTotal != null ? this._lastTotal : this._data.length, A = this.visibleCount) : (w = this._data.length, A = this._filteredData.length);
    const E = A < w;
    if (this._totalSpan && (this._totalSpan.textContent = c(w, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? c(A, this.dom) : ""), this._filteredWrap && ct(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const v = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = v > 0 ? c(v, this.dom) : "", this._selectedWrap && ct(this._authoredVisibility, this._selectedWrap, v === 0);
    }
  }, x.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ln-list:set-data", this._onSetData), this.dom.removeEventListener("ln-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ln-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ln-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ln-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ln-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ln-sort:change", this._onSort));
  }, x.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const w = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), w && this._renderAll(), this.dom.removeEventListener("ln-list:set-search", this._onSetSearch), this.dom.removeEventListener("ln-search:change", this._onSearchChange), this.dom.removeEventListener("ln-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ln-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ln-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const A of Array.from(this._authoredVisibility.keys())) Wt(this._authoredVisibility, A);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, K(t, e, x, "ln-list", {
    attributes: m
  });
})();
(function() {
  const t = "data-ln-circular-progress", e = "lnCircularProgress";
  if (window[e] !== void 0) return;
  function i(m) {
    const h = m[e];
    h && g.call(h);
  }
  const s = {
    "data-ln-circular-progress": { type: "float", fallback: 0, min: 0, effect: i, description: "Current circular progress value" },
    "data-ln-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: i, description: "Maximum circular progress scale value" },
    "data-ln-circular-progress-label": { type: "string", effect: i, description: "Text label format or template inside circular progress" }
  }, u = "http://www.w3.org/2000/svg", l = 36, o = 16, d = 2 * Math.PI * o;
  function a(m) {
    return this.dom = m, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, f.call(this), g.call(this), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(m, h) {
    const c = document.createElementNS(u, m);
    for (const [_, n] of Object.entries(h))
      c.setAttribute(_, n);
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
  function g() {
    const m = this.dom.getAttribute("data-ln-circular-progress"), h = this.dom.getAttribute("data-ln-circular-progress-max"), c = Fi(m, h || 100), _ = d - c.percentage / 100 * d;
    this.progressCircle.setAttribute("stroke-dashoffset", _);
    const n = this.dom.getAttribute("data-ln-circular-progress-label"), p = n !== null ? n : Math.round(c.percentage) + "%";
    this.labelEl.textContent = p, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(c.min)), this.dom.setAttribute("aria-valuemax", String(c.max)), this.dom.setAttribute("aria-valuenow", String(c.clampedValue)), this.dom.setAttribute("aria-valuetext", p), q(this.dom, "ln-circular-progress:change", {
      target: this.dom,
      value: c.value,
      max: c.max,
      percentage: c.percentage
    });
  }
  K(t, e, a, "ln-circular-progress", {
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
    if (V(this.dom, "ln-sortable:before-drag", {
      item: a,
      index: f
    }).defaultPrevented) return;
    o.preventDefault(), o.stopPropagation(), o.stopImmediatePropagation(), d.setPointerCapture(o.pointerId), this._dragging = a, a.classList.add("ln-sortable--dragging"), a.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ln-sortable--active"), q(this.dom, "ln-sortable:drag-start", {
      item: a,
      index: f
    });
    const m = this;
    let h = null, c = null;
    const _ = function(p) {
      c = p, !h && (h = requestAnimationFrame(function() {
        h = null, c && m._handlePointerMove(c);
      }));
    }, n = function(p) {
      h && (cancelAnimationFrame(h), h = null), m._handlePointerEnd(p), d.removeEventListener("pointermove", _), d.removeEventListener("pointerup", n), d.removeEventListener("pointercancel", n);
    };
    d.addEventListener("pointermove", _), d.addEventListener("pointerup", n), d.addEventListener("pointercancel", n);
  }, u.prototype._handlePointerMove = function(o) {
    if (!this._dragging) return;
    o && (o.preventDefault(), o.stopPropagation(), o.stopImmediatePropagation());
    const d = Array.from(this.dom.children), a = this._dragging;
    let r = null, f = null;
    for (let g = 0; g < d.length; g++) {
      const m = d[g];
      if (m === a) continue;
      const h = m.getBoundingClientRect(), c = h.top + h.height / 2;
      if (o.clientY >= h.top && o.clientY < c) {
        r = m, f = "before";
        break;
      } else if (o.clientY >= c && o.clientY <= h.bottom) {
        r = m, f = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === f)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = f;
      for (let g = 0; g < d.length; g++) {
        const m = d[g];
        m !== r && (m.classList.contains("ln-sortable--drop-before") && m.classList.remove("ln-sortable--drop-before"), m.classList.contains("ln-sortable--drop-after") && m.classList.remove("ln-sortable--drop-after"));
      }
      if (r) {
        const g = f === "before" ? "ln-sortable--drop-before" : "ln-sortable--drop-after", m = f === "before" ? "ln-sortable--drop-after" : "ln-sortable--drop-before";
        r.classList.contains(m) && r.classList.remove(m), r.classList.contains(g) || r.classList.add(g);
      }
    }
  }, u.prototype._handlePointerEnd = function(o) {
    if (!this._dragging) return;
    o && (o.preventDefault(), o.stopPropagation(), o.stopImmediatePropagation());
    const d = this._dragging, a = Array.from(this.dom.children), r = a.indexOf(d);
    let f = null, g = null;
    for (const m of a) {
      if (m.classList.contains("ln-sortable--drop-before")) {
        f = m, g = "before";
        break;
      }
      if (m.classList.contains("ln-sortable--drop-after")) {
        f = m, g = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const m of a)
      m.classList.remove("ln-sortable--drop-before", "ln-sortable--drop-after");
    if (d.classList.remove("ln-sortable--dragging"), d.removeAttribute("aria-grabbed"), this.dom.classList.remove("ln-sortable--active"), f && f !== d) {
      g === "before" ? this.dom.insertBefore(d, f) : this.dom.insertBefore(d, f.nextElementSibling);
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
  K(t, e, u, "ln-sortable", {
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
      for (const g of f.children)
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
    let f = 0;
    for (let g = 0; g < this._initial.length; g++) {
      const m = this._initial[g];
      if (!m.isConnected) continue;
      const h = m.querySelector('input[type="checkbox"]');
      if (!h) continue;
      let c;
      h.checked ? this.max === null || f < this.max ? (c = this.selected, f++) : (h.checked = !1, c = this.available) : c = this.available, c.appendChild(m);
    }
  }, l.prototype._onFormReset = function(r) {
    const f = this;
    setTimeout(function() {
      f._destroyed || r.defaultPrevented || f.sync();
    }, 0);
  }, l.prototype._onChange = function(r) {
    const f = r.target.closest('input[type="checkbox"]');
    if (!f) return;
    const g = f.closest("li");
    if (!g) return;
    const m = g.parentElement;
    if (m !== this.available && m !== this.selected) return;
    if (!this.isEnabled) {
      f.checked = !f.checked;
      return;
    }
    const h = f.checked ? this.selected : this.available;
    if (m === h) return;
    if (h === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      f.checked = !f.checked, q(this.dom, "ln-picklist:max-reached", {
        max: this.max,
        item: g,
        checkbox: f,
        count: this.selected.children.length
      });
      return;
    }
    const c = { item: g, from: m, to: h, checkbox: f };
    if (V(this.dom, "ln-picklist:before-move", c).defaultPrevented) {
      f.checked = !f.checked;
      return;
    }
    const _ = document.activeElement === f;
    h.appendChild(g), _ && f.focus(), q(this.dom, "ln-picklist:move", c);
  };
  function o(r) {
    const f = r.getAttribute(s);
    if (f === null || f === "") return null;
    const g = parseInt(f, 10);
    return isNaN(g) || g < 0 ? null : g;
  }
  function d(r) {
    const f = r[e];
    if (!f) return;
    const g = r.getAttribute(t) !== "disabled";
    g !== f.isEnabled && (f.isEnabled = g, q(r, g ? "ln-picklist:enabled" : "ln-picklist:disabled", { target: r }));
  }
  function a(r) {
    const f = r[e];
    f && (f.max = o(r));
  }
  K(t, e, l, "ln-picklist", {
    attributes: u
  });
})();
(function() {
  const t = "data-ln-confirm", e = "lnConfirm", i = "data-ln-confirm-state", s = "data-ln-confirm-announcer";
  if (window[e] !== void 0) return;
  function l(g, m, h) {
    return g.getAttribute(m) || h;
  }
  function o(g, m, h) {
    const c = parseFloat(g.getAttribute(m));
    return isNaN(c) || c <= 0 ? h : c;
  }
  function d(g) {
    const m = document.createElement("span");
    return m.setAttribute(s, ""), m.setAttribute("role", "alert"), m.textContent = g, m;
  }
  const a = {
    "data-ln-confirm": { prop: "confirmText", type: "string", read: l, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ln-confirm-timeout": { prop: "timeout", type: "float", read: o, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ln-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (g, m) => g.getAttribute(m) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Q(a);
  function f(g) {
    this.dom = g, $(this, g, r), this.revertTimer = null, this._submitted = !1, this.idleEl = g.querySelector("[data-ln-confirm-idle]"), this.activeEl = g.querySelector("[data-ln-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : g.textContent.trim();
    const m = this;
    return this._onClick = function(h) {
      if (!Nt(h))
        if (!m.confirming)
          h.preventDefault(), h.stopImmediatePropagation(), m._enterConfirm();
        else {
          if (m._submitted) return;
          m._submitted = !0, m._reset();
        }
    }, g.addEventListener("click", this._onClick), this;
  }
  f.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(i, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const g = this.activeEl ? this.activeEl.textContent.trim() : "";
      g && (this.dom.setAttribute("aria-label", g), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const g = this.dom.querySelector("svg.ln-icon use");
      g && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = g.getAttribute("href"), g.setAttribute("href", "#ln-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(d(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ln-confirm:waiting", { target: this.dom });
  }, f.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const g = this, m = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      g._reset();
    }, m);
  }, f.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(i), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const g = this.dom.querySelector("svg.ln-icon use");
      g && this.originalIconHref && g.setAttribute("href", this.originalIconHref);
      const m = this.dom.querySelector("[" + s + "]");
      m && m.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, K(t, e, f, "ln-confirm", {
    attributes: a
  });
})();
function Qn(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function pe(t, e) {
  if (typeof t != "string") return "";
  const i = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(i + 1)).replaceAll("{index}", String(i));
}
function Do(t, e) {
  const i = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let s = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(s) && s < i && (s = i), { min: i, max: s };
}
function Xn(t, e) {
  return t < e;
}
function Jn(t, e) {
  return t > e;
}
function Oo(t, e = 0) {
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
function Mo(t) {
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
function No(t) {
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
function Fo(t, e, i) {
  if (typeof t != "string" || e === i) return t || "";
  const s = "[" + e + "]", u = t.indexOf(s);
  return u === -1 ? t : t.slice(0, u) + "[" + i + "]" + t.slice(u + s.length);
}
(function() {
  const t = "data-ln-repeater", e = "lnRepeater", i = "data-ln-repeater-list", s = "data-ln-repeater-item", u = "data-ln-repeater-add", l = "data-ln-repeater-add-for", o = "data-ln-repeater-remove";
  if (window[e] !== void 0) return;
  const d = {
    "data-ln-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ln-fill array field key" },
    "data-ln-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: g, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ln-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: g, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ln-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ln-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ln-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ln-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ln-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ln-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, a = Q(d), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function f(m) {
    this.dom = m, $(this, m, a), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const h = this;
    return this._onClick = function(c) {
      if (Nt(c)) return;
      const _ = c.target.closest("[" + u + "]");
      if (_ && h._ownsElement(_)) {
        if (_.disabled) return;
        c.preventDefault(), h.add(null, { focus: !0 });
        return;
      }
      const n = c.target.closest("[" + o + "]");
      if (n && h._ownsElement(n)) {
        if (n.disabled) return;
        c.preventDefault();
        const p = h._resolveItemFromDescendant(n);
        p && h.remove(p, { focusNeighbor: !0 });
      }
    }, m.addEventListener("click", this._onClick), this._onRequestAdd = function(c) {
      if (c.target !== h.dom) return;
      const _ = c.detail || {};
      h.add(_.values !== void 0 ? _.values : null, {
        focus: !!_.focus
      });
    }, this._onRequestRemove = function(c) {
      if (c.target !== h.dom || !c.detail) return;
      const _ = c.detail.item !== void 0 ? c.detail.item : c.detail.index;
      _ != null && h.remove(_, { focusNeighbor: !!c.detail.focusNeighbor });
    }, m.addEventListener("ln-repeater:request-add", this._onRequestAdd), m.addEventListener("ln-repeater:request-remove", this._onRequestRemove), this._onReordered = function(c) {
      c.target === h.listEl && (h.reindex && h._reindexItems(), h._syncControls());
    }, this.listEl.addEventListener("ln-sortable:reordered", this._onReordered), this._onFill = function(c) {
      if (c.target === h.dom) {
        h._handleFill(c.detail);
        return;
      }
      h._form && c.target === h._form && !h.dom.hasAttribute("data-ln-fillable") && h._handleFill(c.detail);
    }, m.addEventListener("ln-fill", this._onFill), this._form = m.closest("form"), this._form && this._form !== m && this._form.addEventListener("ln-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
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
  }), f.prototype._ownsElement = function(m) {
    return !!m && m.closest("[" + t + "]") === this.dom;
  }, f.prototype._getBounds = function() {
    return Do(this._minRaw, this._maxRaw);
  }, f.prototype._resolveList = function() {
    const m = this.dom.querySelectorAll("[" + i + "]");
    for (let h = 0; h < m.length; h++)
      if (this._ownsElement(m[h])) return m[h];
    return this.dom;
  }, f.prototype._getItems = function() {
    const m = this.listEl.children, h = [], c = this.listEl === this.dom;
    for (let _ = 0; _ < m.length; _++) {
      const n = m[_];
      n.tagName !== "TEMPLATE" && (c && !n.hasAttribute(s) || h.push(n));
    }
    return h;
  }, f.prototype._resolveItemFromDescendant = function(m) {
    let h = m;
    for (; h && h.parentElement !== this.listEl; )
      h = h.parentElement;
    return !h || h.parentElement !== this.listEl || h.tagName === "TEMPLATE" || this.listEl === this.dom && !h.hasAttribute(s) ? null : h;
  }, f.prototype._detectInitialNextIndex = function() {
    const m = this._getItems(), h = [];
    for (let c = 0; c < m.length; c++) {
      const _ = m[c];
      _.hasAttribute(s) || _.setAttribute(s, "");
      const n = _.querySelectorAll("[name]");
      for (let p = 0; p < n.length; p++) {
        const b = n[p].getAttribute("name");
        b && h.push(b);
      }
      this._itemIndices.set(_, c);
    }
    return Oo(h, m.length);
  }, f.prototype._cloneRow = function() {
    const m = this.templateName;
    if (m) {
      const c = this.dom.querySelectorAll('template[data-ln-template="' + m + '"]');
      for (let _ = 0; _ < c.length; _++)
        if (this._ownsElement(c[_]))
          return c[_].content.cloneNode(!0);
      return rt(this.dom, m, "ln-repeater");
    }
    const h = this.dom.querySelectorAll("template");
    for (let c = 0; c < h.length; c++)
      if (this._ownsElement(h[c]))
        return h[c].content.cloneNode(!0);
    return an() && console.warn("[ln-repeater] No <template> found for repeater", this.dom), null;
  }, f.prototype._applyTokens = function(m, h) {
    const c = Array.from(m.querySelectorAll("*"));
    c.unshift(m);
    for (let _ = 0; _ < c.length; _++) {
      const n = c[_], p = n.attributes;
      let b = null;
      for (let S = 0; S < p.length; S++) {
        const k = p[S];
        Qn(k.value) && (b || (b = /* @__PURE__ */ new Map()), b.set(k.name, k.value), n.setAttribute(k.name, pe(k.value, h)));
      }
      b && this._attrTemplates.set(n, b), n.id && (!b || !b.has("id")) && document.getElementById(n.id) && n.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const _ = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (; _.nextNode(); ) {
        const n = _.currentNode;
        Qn(n.textContent) && (this._textTemplates.set(n, n.textContent), n.textContent = pe(n.textContent, h));
      }
    }
    this._itemIndices.set(m, h);
  }, f.prototype._populateRow = function(m, h) {
    if (h == null) return;
    const c = m.querySelectorAll("input, textarea, select");
    if (typeof h != "object") {
      for (let _ = 0; _ < c.length; _++) {
        const n = c[_];
        if (!(n.type === "hidden" || n.type === "button" || n.type === "submit" || n.type === "file")) {
          n.type === "checkbox" ? n.checked = be(h) : n.value = String(h);
          break;
        }
      }
      return;
    }
    for (let _ = 0; _ < c.length; _++) {
      const n = c[_];
      if (n.type === "button" || n.type === "submit" || n.type === "file") continue;
      const p = n.getAttribute("data-ln-fill-as");
      let b = null;
      if (p && p in h)
        b = p;
      else if (n.name && n.name in h)
        b = n.name;
      else if (n.name) {
        const k = No(n.name);
        k && k in h && (b = k);
      }
      if (b === null) continue;
      const S = h[b];
      if (n.type === "checkbox")
        Array.isArray(S) ? n.checked = S.indexOf(n.value) !== -1 : n.checked = be(S);
      else if (n.type === "radio")
        n.checked = n.value === String(S);
      else if (n.type === "select-multiple" && Array.isArray(S))
        for (let k = 0; k < n.options.length; k++)
          n.options[k].selected = S.indexOf(n.options[k].value) !== -1;
      else
        n.value = S == null ? "" : String(S), n.tagName === "SELECT" && S != null && n.setAttribute("data-ln-value", String(S));
    }
    st(m, h);
  }, f.prototype._reindexItems = function() {
    const m = this._getItems();
    for (let h = 0; h < m.length; h++) {
      const c = m[h], _ = this._itemIndices.has(c) ? this._itemIndices.get(c) : h, n = Array.from(c.querySelectorAll("*"));
      n.unshift(c);
      for (let p = 0; p < n.length; p++) {
        const b = n[p], S = this._attrTemplates.get(b);
        if (S)
          S.forEach(function(k, x) {
            b.setAttribute(x, pe(k, h));
          });
        else if (_ !== h) {
          const k = b.getAttribute("name");
          k && k.indexOf("[" + _ + "]") !== -1 && b.setAttribute("name", Fo(k, _, h));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const p = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        for (; p.nextNode(); ) {
          const b = p.currentNode, S = this._textTemplates.get(b);
          S !== void 0 && (b.textContent = pe(S, h));
        }
      }
      this._itemIndices.set(c, h);
    }
    this._nextIndex = m.length, q(this.dom, "ln-repeater:reindexed", {
      target: this.dom,
      count: m.length
    });
  }, f.prototype._getAddTriggers = function() {
    const m = [], h = this.dom.querySelectorAll("[" + u + "]");
    for (let c = 0; c < h.length; c++)
      this._ownsElement(h[c]) && m.push(h[c]);
    if (this.dom.id) {
      const c = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, _ = document.querySelectorAll("[" + l + '="' + c + '"]');
      for (let n = 0; n < _.length; n++)
        m.push(_[n]);
    }
    return m;
  }, f.prototype._snapshotTrigger = function(m) {
    this._triggerSnapshots.has(m) || this._triggerSnapshots.set(m, {
      disabled: m.disabled,
      ariaDisabled: m.getAttribute("aria-disabled")
    });
  }, f.prototype._restoreTrigger = function(m) {
    const h = this._triggerSnapshots.get(m);
    h && (m.disabled = h.disabled, h.ariaDisabled !== null ? m.setAttribute("aria-disabled", h.ariaDisabled) : m.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(m));
  }, f.prototype._syncControls = function() {
    const m = this._getBounds(), h = this._getItems(), c = h.length, _ = Xn(c, m.max), n = Jn(c, m.min), p = this._getAddTriggers();
    for (let b = 0; b < p.length; b++) {
      const S = p[b];
      this._snapshotTrigger(S), S.disabled = !_, _ ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let b = 0; b < h.length; b++) {
      const S = h[b].querySelectorAll("[" + o + "]");
      for (let k = 0; k < S.length; k++) {
        const x = S[k];
        this._ownsElement(x) && (this._snapshotTrigger(x), x.disabled = !n, n ? x.removeAttribute("aria-disabled") : x.setAttribute("aria-disabled", "true"));
      }
    }
  }, f.prototype._ensureMin = function() {
    const m = this._getBounds();
    let h = m.min;
    for (; this._getItems().length < m.min && h-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, f.prototype._handleFill = function(m) {
    if (m == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const h = this.templateName;
    if (!h || !(h in m)) return;
    const c = Mo(m[h]);
    if (c === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const _ = this._getBounds(), n = Math.min(c.length, _.max);
    for (let p = 0; p < n; p++)
      this.add(c[p], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, f.prototype._focusFirstControl = function(m) {
    if (!m) return;
    const h = m.querySelector(r);
    h && typeof h.focus == "function" && h.focus();
  }, f.prototype._focusAfterRemove = function(m) {
    const h = this._getItems();
    if (h.length > 0) {
      const _ = h[Math.min(m, h.length - 1)], n = _.querySelector(r) || _.querySelector("[" + o + "]:not(:disabled)");
      if (n && typeof n.focus == "function") {
        n.focus();
        return;
      }
    }
    const c = this._getAddTriggers();
    for (let _ = 0; _ < c.length; _++)
      if (!c[_].disabled && typeof c[_].focus == "function") {
        c[_].focus();
        return;
      }
  }, f.prototype.add = function(m, h) {
    if (this._destroyed) return null;
    const c = h || {}, _ = this._getBounds(), n = this._getItems().length;
    if (!Xn(n, _.max))
      return q(this.dom, "ln-repeater:max-reached", {
        target: this.dom,
        max: _.max,
        count: n
      }), null;
    const p = this.reindex ? n : this._nextIndex;
    if (!c._silent && V(this.dom, "ln-repeater:before-add", {
      target: this.dom,
      index: p,
      count: n
    }).defaultPrevented)
      return null;
    const b = this._cloneRow();
    if (!b) return null;
    const S = b.firstElementChild;
    return S ? (S.hasAttribute(s) || S.setAttribute(s, ""), this._applyTokens(S, p), this._populateRow(S, m), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, p + 1), this._syncControls(), c.focus && this._focusFirstControl(S), c._silent || q(this.dom, "ln-repeater:added", {
      target: this.dom,
      item: S,
      index: p,
      count: this._getItems().length
    }), S) : null;
  }, f.prototype.remove = function(m, h) {
    if (this._destroyed) return !1;
    const c = h || {}, _ = this._getBounds(), n = this._getItems();
    let p = null, b = -1;
    if (typeof m == "number" ? (b = m, p = n[b] || null) : (p = m, b = n.indexOf(p)), !p || b === -1) return !1;
    if (!c.force && !Jn(n.length, _.min))
      return q(this.dom, "ln-repeater:min-reached", {
        target: this.dom,
        min: _.min,
        count: n.length
      }), !1;
    const S = this._itemIndices.has(p) ? this._itemIndices.get(p) : b;
    if (!c._silent && V(this.dom, "ln-repeater:before-remove", {
      target: this.dom,
      item: p,
      index: S,
      count: n.length
    }).defaultPrevented)
      return !1;
    const k = !!(document.activeElement && p.contains(document.activeElement));
    return p.parentNode && p.parentNode.removeChild(p), this.reindex && !c._skipReindex && this._reindexItems(), this._syncControls(), c.focusNeighbor && k && this._focusAfterRemove(b), c._silent || q(this.dom, "ln-repeater:removed", {
      target: this.dom,
      item: p,
      index: S,
      count: this._getItems().length
    }), !0;
  }, f.prototype.clear = function(m) {
    if (this._destroyed) return;
    const h = m || {}, c = this._getItems();
    for (let _ = c.length - 1; _ >= 0 && this.remove(c[_], {
      force: !!h.force,
      _silent: !!h._silent,
      _skipReindex: !0
    }); _--)
      ;
    this.reindex && !h._silent && this._reindexItems(), this._syncControls();
  }, f.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ln-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ln-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ln-fill", this._onFill), this.listEl.removeEventListener("ln-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ln-fill", this._onFill);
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
    if (Nt(m)) return;
    const h = m.target.closest("[" + l + "]");
    if (!h || h.disabled) return;
    const c = h.getAttribute(l);
    if (!c) return;
    const _ = document.getElementById(c);
    _ && (m.preventDefault(), q(_, "ln-repeater:request-add", { focus: !0 }));
  }), K(t, e, f, "ln-repeater", {
    attributes: d
  });
})();
function Po(t, e, i = "") {
  return !t || !e ? "" : i ? `${i}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Bo(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Ho(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function Yn(t, e = {}) {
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
function Ue(t, e = {}, i = "") {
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
function Uo(t, e, i = "") {
  if (!t || typeof t != "object") return [];
  const s = e instanceof Set ? e : new Set(e || []), u = (i || "").toLowerCase().trim(), l = [];
  for (const [o, d] of Object.entries(t)) {
    const a = o.toLowerCase().trim();
    !s.has(o) && !s.has(a) && (!u || a !== u) && l.push([o, d]);
  }
  return l;
}
function Ko(t, e, i = "") {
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
    "data-ln-translations-default": { prop: "defaultLang", read: G, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ln-translations-placeholder": { prop: "placeholderLabel", read: G, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ln-translations-remove-label": { prop: "removeLabel", read: G, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ln-translations-locales": { prop: "_localesRaw", read: gn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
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
    this.dom = l, $(this, l, s), this.dict = pn(l, "data-ln-translations-dict"), this.locale = X(l), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = l.querySelector("[data-ln-translations-active]"), this.menuEl = l.querySelector("[data-ln-translations-menu]") || l.querySelector("[data-ln-dropdown] > [data-ln-toggle]"), this.locales = Yn(this._localesRaw, {}), this._applyDefaultLang();
    const o = this;
    return this.menuEl && (this._boundMenuClick = function(d) {
      if (Nt(d)) return;
      const a = d.target.closest("button[data-ln-translations-lang]");
      if (!a || !o.menuEl.contains(a)) return;
      d.preventDefault(), d.stopPropagation();
      const r = a.getAttribute("data-ln-translations-lang");
      o.menuEl.getAttribute("data-ln-toggle") === "open" && o.menuEl.setAttribute("data-ln-toggle", "close"), r && o.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(d) {
      if (Nt(d)) return;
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
      const a = Yn(d.detail.trans);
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
    const g = Ue(o, this.locales, this.locale), m = this.dict && this.dict.placeholder || this.placeholderLabel, h = Bo(m, g), c = f.cloneNode(f.tagName === "SELECT");
    c.name = Po(a, o, r), c.value = d ? Ko(d, a, r) : "", c.removeAttribute("id"), "placeholder" in c && (c.placeholder = h), c.setAttribute("aria-label", h), c.setAttribute("data-ln-translatable-lang", o);
    const _ = l.querySelectorAll("[data-ln-translatable-lang]"), n = _.length > 0 ? _[_.length - 1] : f;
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
    const l = Uo(this.locales, this.activeLanguages, this.defaultLang);
    for (let d = 0; d < l.length; d++) {
      const [a, r] = l[d], f = rt(this.dom, "ln-translations-menu-item") || ye("ln-translations-menu-item", "ln-translations");
      if (!f) return;
      const g = f.querySelector("[data-ln-translations-lang]");
      g && (g.setAttribute("data-ln-translations-lang", a), g.textContent = r, this.menuEl.appendChild(f));
    }
    const o = this.dom.querySelector("[data-ln-translations-add]");
    o && (this._triggerHiddenSnapshots.has(o) || this._triggerHiddenSnapshots.set(o, o.hidden), o.hidden = l.length === 0);
  }, u.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const l = this, o = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(d) {
      const a = rt(l.dom, "ln-translations-badge") || ye("ln-translations-badge", "ln-translations");
      if (!a) return;
      const r = a.querySelector("[data-ln-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ln-translations-lang", d);
      const f = Ue(d, l.locales, l.locale), g = r.querySelector("span");
      g && (g.textContent = f);
      const m = r.querySelector("button");
      m && m.setAttribute("aria-label", Ho(o, f)), l.badgesEl.appendChild(a);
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
    const d = Ue(l, this.locales, this.locale);
    if (V(this.dom, "ln-translations:before-add", {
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
    !l || l === this.defaultLang || !this.activeLanguages.has(l) || V(this.dom, "ln-translations:before-remove", {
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
  }, K(t, e, u, "ln-translations", {
    attributes: i,
    onSubtreeChange: function(l, o) {
      l[e] && l[e]._onSubtreeChange(o);
    }
  });
})();
const zo = "ln-autosave:", Wo = 1e3;
function jo(t, e) {
  return e ? zo + (t || "") + ":" + e : null;
}
function Vo(t, e = Wo) {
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
    const f = a.getAttribute(t) || a.id, g = jo(window.location.pathname, f);
    if (!g) {
      console.warn("ln-autosave: form needs an id or data-ln-autosave value", a);
      return;
    }
    this.dom = a, this.key = g;
    let m = null;
    function h() {
      const p = cn(a, { exclude: u });
      try {
        localStorage.setItem(g, JSON.stringify(p));
      } catch {
        return;
      }
      q(a, "ln-autosave:saved", { target: a, data: p });
    }
    function c() {
      let p;
      try {
        p = localStorage.getItem(g);
      } catch {
        return;
      }
      if (!p) return;
      let b;
      try {
        b = JSON.parse(p);
      } catch {
        return;
      }
      if (V(a, "ln-autosave:before-restore", { target: a, data: b }).defaultPrevented) return;
      const k = dn(a, b);
      for (let x = 0; x < k.length; x++)
        k[x].dispatchEvent(new Event("input", { bubbles: !0 })), k[x].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(a, "ln-autosave:restored", { target: a, data: b });
    }
    function _() {
      try {
        localStorage.removeItem(g);
      } catch {
        return;
      }
      q(a, "ln-autosave:cleared", { target: a });
    }
    this._onFocusout = function(p) {
      const b = p.target;
      o(b) && b.name && !b.matches(u) && h();
    }, this._onChange = function(p) {
      const b = p.target;
      o(b) && b.name && !b.matches(u) && h();
    }, this._onSubmit = function() {
      _();
    }, this._onReset = function() {
      _();
    }, this._onClearClick = function(p) {
      p.target.closest("[" + i + "]") && _();
    }, a.addEventListener("focusout", this._onFocusout), a.addEventListener("change", this._onChange), a.addEventListener("submit", this._onSubmit), a.addEventListener("reset", this._onReset), a.addEventListener("click", this._onClearClick);
    const n = Vo(a.getAttribute(s));
    return n > 0 && (this._onInput = function(p) {
      const b = p.target;
      !o(b) || !b.name || b.matches(u) || (m !== null && clearTimeout(m), m = setTimeout(h, n));
    }, a.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return m;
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
  }, K(t, e, d, "ln-autosave", {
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
  function a(p) {
    return !!(u[p] || l[p] || o[p] || p === "link");
  }
  function r(p) {
    this.dom = p;
    const b = this;
    if (this._textarea = p.querySelector("textarea"), !this._textarea)
      return console.warn("[ln-editor] No <textarea> found inside", p), this;
    const S = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ln-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ln-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), S && this._surface.setAttribute("data-placeholder", S);
    const k = this._textarea.id;
    if (k) {
      const E = p.querySelector('label[for="' + k + '"]');
      E && (E.id || (E.id = k + "-label"), this._surface.setAttribute("aria-labelledby", E.id));
    }
    this._surface.id = k ? k + "-surface" : "ln-editor-surface-" + ++d;
    const x = this._textarea.value.trim();
    x && (this._surface.innerHTML = x);
    const w = p.querySelector('[role="toolbar"]');
    if (w && w.nextSibling ? p.insertBefore(this._surface, w.nextSibling) : p.appendChild(this._surface), w) {
      w.setAttribute("aria-controls", this._surface.id);
      const E = w.querySelectorAll("[data-ln-editor-action]");
      for (let v = 0; v < E.length; v++) {
        const y = E[v].getAttribute("data-ln-editor-action");
        a(y) && E[v].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      b._syncToTextarea(), q(b.dom, "ln-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      });
    }, this._onMousedownToolbar = function(E) {
      E.target.closest("[data-ln-editor-action]") && E.preventDefault();
    }, this._onClickToolbar = function(E) {
      const v = E.target.closest("[data-ln-editor-action]");
      if (!v) return;
      const y = v.getAttribute("data-ln-editor-action");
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
      b._attachSelection(), b._updateActiveStates(), q(b.dom, "ln-editor:focus", { target: b.dom });
    }, this._onBlur = function() {
      b._detachSelection(), b._syncToTextarea(), q(b.dom, "ln-editor:blur", { target: b.dom });
    }, this._onTextareaInput = function() {
      b._surface.innerHTML !== b._textarea.value && (b._surface.innerHTML = b._textarea.value, q(b.dom, "ln-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      }));
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), w && (w.addEventListener("mousedown", this._onMousedownToolbar), w.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(E) {
      const v = E.detail && E.detail.html;
      v !== void 0 && (b._surface.innerHTML = v, b._syncToTextarea(), q(b.dom, "ln-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      }));
    }, p.addEventListener("ln-editor:set-content", this._onSetContent);
    const A = this._textarea.form;
    return A && (this._onFormReset = function() {
      setTimeout(function() {
        b._surface.innerHTML = b._textarea.value, q(p, "ln-editor:changed", {
          html: b._textarea.value,
          target: p
        });
      }, 0);
    }, A.addEventListener("reset", this._onFormReset)), this;
  }
  r.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, r.prototype._execAction = function(p) {
    if (!(!p || V(this.dom, "ln-editor:before-change", {
      action: p,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), u[p])
        document.execCommand(u[p], !1, null);
      else if (l[p]) {
        const S = l[p], k = f(this._surface);
        k && k.toLowerCase() === S ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + S + ">");
      } else o[p] ? document.execCommand(o[p], !1, null) : p === "link" ? n(this) : p === "unlink" ? document.execCommand("unlink", !1, null) : p === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, r.prototype._updateActiveStates = function() {
    const p = this.dom.querySelector('[role="toolbar"]');
    if (!p) return;
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return;
    const S = b.anchorNode;
    if (!S || !this._surface.contains(S)) return;
    const k = p.querySelectorAll("[data-ln-editor-action]");
    for (let x = 0; x < k.length; x++) {
      const w = k[x], A = w.getAttribute("data-ln-editor-action");
      let E = !1;
      if (u[A])
        try {
          E = document.queryCommandState(u[A]);
        } catch {
        }
      else if (l[A]) {
        const v = f(this._surface);
        E = v && v.toLowerCase() === l[A];
      } else if (o[A])
        try {
          E = document.queryCommandState(o[A]);
        } catch {
        }
      else A === "link" && (E = !!g(b.anchorNode, "A", this._surface));
      if (a(A)) {
        const v = String(E);
        w.getAttribute("aria-pressed") !== v && w.setAttribute("aria-pressed", v);
      }
      E ? w.classList.contains("ln-editor-active") || w.classList.add("ln-editor-active") : w.classList.contains("ln-editor-active") && w.classList.remove("ln-editor-active");
    }
  }, r.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, r.prototype.setHTML = function(p) {
    this._surface && (this._surface.innerHTML = p, this._syncToTextarea(), q(this.dom, "ln-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, r.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const p = this.dom.querySelector('[role="toolbar"]');
    p && (p.removeEventListener("mousedown", this._onMousedownToolbar), p.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ln-editor:set-content", this._onSetContent);
    const b = this._textarea ? this._textarea.form : null;
    if (b && this._onFormReset && b.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ln-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const S = this.dom.querySelector(".ln-editor__link-popover");
      S && S.remove();
    }
    delete this.dom[e];
  };
  function f(p) {
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return null;
    let S = b.anchorNode;
    if (!S) return null;
    for (; S && S !== p; ) {
      if (S.nodeType === 1) {
        const k = S.tagName;
        if (k === "H2" || k === "H3" || k === "H4" || k === "BLOCKQUOTE" || k === "PRE" || k === "P")
          return k;
      }
      S = S.parentNode;
    }
    return null;
  }
  function g(p, b, S) {
    for (; p && p !== S; ) {
      if (p.nodeType === 1 && p.tagName === b)
        return p;
      p = p.parentNode;
    }
    return null;
  }
  function m(p, b) {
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
  function h(p) {
    const b = document.createElement("div");
    return b.innerHTML = p, c(b), b.innerHTML;
  }
  function c(p) {
    const b = Array.from(p.childNodes);
    for (let S = 0; S < b.length; S++) {
      const k = b[S];
      if (k.nodeType !== 3) {
        if (k.nodeType !== 1) {
          p.removeChild(k);
          continue;
        }
        if (s[k.tagName]) {
          const x = Array.from(k.attributes);
          for (let w = 0; w < x.length; w++) {
            const A = x[w].name;
            if (k.tagName === "A" && A === "href") {
              const E = k.getAttribute("href") || "";
              /^(https?:|mailto:|\/|#)/.test(E) || k.removeAttribute("href");
            } else
              k.removeAttribute(A);
          }
          k.tagName === "A" && k.setAttribute("rel", "noopener noreferrer"), c(k);
        } else {
          for (; k.firstChild; )
            p.insertBefore(k.firstChild, k);
          p.removeChild(k);
        }
      }
    }
  }
  function _(p, b) {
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
    S && (b.preventDefault(), p._execAction(S));
  }
  function n(p) {
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return;
    const S = g(b.anchorNode, "A", p._surface), k = b.getRangeAt(0).cloneRange();
    p._closeLinkPopover && p._closeLinkPopover();
    const x = rt(p.dom, "ln-editor-link-popover", "ln-editor");
    if (!x) return;
    const w = x.firstElementChild;
    if (!w) return;
    const A = w.querySelector('input[type="url"]'), E = w.querySelector('[data-ln-editor-action="confirm-link"]'), v = w.querySelector('[data-ln-editor-action="cancel-link"]');
    S && (A.value = S.getAttribute("href") || "");
    const y = p.dom.querySelector('[role="toolbar"]');
    y ? y.after(w) : p.dom.insertBefore(w, p._surface), A.focus();
    function C() {
      const F = window.getSelection();
      F.removeAllRanges(), F.addRange(k);
    }
    function T() {
      document.removeEventListener("mousedown", O), p._closeLinkPopover = null, w.remove();
    }
    function L() {
      const F = A.value.trim();
      if (T(), C(), p._surface.focus(), F)
        if (S)
          S.setAttribute("href", F), S.setAttribute("rel", "noopener noreferrer"), p._syncToTextarea(), q(p.dom, "ln-editor:changed", {
            html: p._textarea.value,
            target: p.dom
          });
        else {
          document.execCommand("createLink", !1, F);
          const P = window.getSelection();
          if (P && P.anchorNode) {
            const U = g(P.anchorNode, "A", p._surface);
            U && (U.setAttribute("rel", "noopener noreferrer"), p._syncToTextarea());
          }
        }
      else S && document.execCommand("unlink", !1, null);
    }
    function R() {
      T(), C(), p._surface.focus();
    }
    function D() {
      T();
    }
    function O(F) {
      const P = p.dom.contains(F.target) && F.target.closest('[data-ln-editor-action="link"]');
      !w.contains(F.target) && !P && D();
    }
    p._closeLinkPopover = T, E.addEventListener("click", L), v.addEventListener("click", R), A.addEventListener("keydown", function(F) {
      F.key === "Enter" ? (F.preventDefault(), L()) : F.key === "Escape" && (F.preventDefault(), R());
    }), document.addEventListener("mousedown", O);
  }
  K(t, e, r, "ln-editor", {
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
function Go(t, e = "-") {
  if (t == null) return "";
  const i = e || "-", s = i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, i).replace(new RegExp(`${s}+`, "g"), i).replace(new RegExp(`^${s}+|${s}+$`, "g"), "");
}
(function() {
  const t = "data-ln-slug-from", e = "lnSlug";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-slug-from": { prop: "sourceName", type: "string", read: G, fallback: "", description: "Name of the source input field to derive URL slug from" }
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
    return un(o, u, {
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
    this._mirroring = !0, this.dom.value = Go(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", u), delete this.dom[e]);
  }, K(t, e, l, "ln-slug", {
    attributes: i
  });
})();
function $o(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const i = typeof e == "number" ? e : e.getTime(), s = t.getTime(), u = Math.floor((s - i) / 1e3), l = Math.abs(u);
  return l < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : l < 60 ? { value: u, unit: "second", isOlderThanMonth: !1 } : l < 3600 ? { value: Math.round(u / 60), unit: "minute", isOlderThanMonth: !1 } : l < 86400 ? { value: Math.round(u / 3600), unit: "hour", isOlderThanMonth: !1 } : l < 604800 ? { value: Math.round(u / 86400), unit: "day", isOlderThanMonth: !1 } : l < 2592e3 ? { value: Math.round(u / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(u / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function me(t, e, i = /* @__PURE__ */ new Date()) {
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
    "data-ln-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: A, description: "Time format style preset or activator" },
    "data-ln-time-locale": { type: "string", effect: A, description: "BCP 47 language tag override for time formatting" }
  }, s = {}, u = {};
  function l(y) {
    return y.getAttribute("data-ln-time-locale") || X(y);
  }
  function o(y, C) {
    const T = (y || "") + "|" + JSON.stringify(C);
    return s[T] || (s[T] = new Intl.DateTimeFormat(y, C)), s[T];
  }
  function d(y) {
    const C = y || "";
    return u[C] || (u[C] = new Intl.RelativeTimeFormat(y, { numeric: "auto", style: "narrow" })), u[C];
  }
  const a = /* @__PURE__ */ new Set();
  let r = null;
  function f() {
    r || (r = setInterval(m, 6e4));
  }
  function g() {
    r && (clearInterval(r), r = null);
  }
  function m() {
    for (const y of a) {
      if (!document.body.contains(y.dom)) {
        a.delete(y);
        continue;
      }
      b(y);
    }
    a.size === 0 && g();
  }
  function h(y, C) {
    const T = Dt(C), L = (C || "").toLowerCase().split("-")[0], R = o(C, me("full", y)), D = R.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (T && D !== L && T.monthsLong) {
      const O = T.monthsLong[y.getMonth()], F = y.getDate(), P = y.getFullYear(), U = String(y.getHours()).padStart(2, "0"), H = String(y.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${U}:${H}`;
    }
    return R.format(y);
  }
  function c(y, C) {
    const T = me("short", y), L = Dt(C), R = (C || "").toLowerCase().split("-")[0], D = o(C, T), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (L && O !== R && L.monthsShort) {
      const F = L.monthsShort[y.getMonth()], P = y.getDate(), U = T.year ? " " + y.getFullYear() : "";
      return `${P} ${F}${U}`;
    }
    return D.format(y);
  }
  function _(y, C) {
    return o(C, me("date", y)).format(y);
  }
  function n(y, C) {
    return o(C, me("time", y)).format(y);
  }
  function p(y, C) {
    const T = $o(y);
    return T.isOlderThanMonth ? c(y, C) : d(C).format(T.value, T.unit);
  }
  function b(y) {
    const C = y.dom.getAttribute("datetime");
    if (!C) return;
    const T = ot(C);
    if (!T) return;
    const L = y.dom.getAttribute(t) || "short", R = l(y.dom);
    let D;
    switch (L) {
      case "relative":
        D = p(T, R);
        break;
      case "full":
        D = h(T, R);
        break;
      case "date":
        D = _(T, R);
        break;
      case "time":
        D = n(T, R);
        break;
      default:
        D = c(T, R);
        break;
    }
    y._formattedText = D, y.dom.textContent !== D && (y.dom.textContent = D), L !== "full" && (y.dom.title = h(T, R));
  }
  const S = /* @__PURE__ */ new Set();
  let k = !1;
  function x() {
    Gt(), !k && (k = !0, document.addEventListener("ln-core:locale-change", function() {
      S.forEach(function(y) {
        b(y);
      });
    }));
  }
  function w(y) {
    return this.dom = y, S.add(this), x(), b(this), y.getAttribute(t) === "relative" && (a.add(this), f()), this;
  }
  w.prototype.render = function() {
    b(this);
  }, w.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ln-core:locale-change", this._onLocaleChange), a.delete(this), a.size === 0 && g(), delete this.dom[e];
  };
  function A(y) {
    const C = y[e];
    if (!C) return;
    y.getAttribute(t) === "relative" ? (a.add(C), f()) : (a.delete(C), a.size === 0 && g()), b(C);
  }
  function E(y) {
    y.nodeType === 1 && y.hasAttribute && y.hasAttribute(t) && y[e] && b(y[e]);
  }
  function v(y) {
    const C = y[e];
    C && y.textContent !== C._formattedText && b(C);
  }
  K(t, e, w, "ln-time", {
    attributes: i,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: A,
    onSubtreeChange: v,
    onInit: E
  });
})();
function Qo(t, e, i) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: s, direction: u } = e, l = u === "desc", o = t.map((a) => a ? a[s] : void 0), d = ke(o);
  return [...t].sort((a, r) => {
    const f = a ? a[s] : void 0, g = r ? r[s] : void 0, m = Le(f, g, d, i);
    return l ? -m : m;
  });
}
function dr(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const i = Object.keys(e).filter((s) => Array.isArray(e[s]) && e[s].length > 0);
  return i.length ? t.filter((s) => s ? i.every((u) => An(s[u], e[u])) : !1) : t;
}
function Xo(t, e, i) {
  if (!Array.isArray(t) || !e || !i || !i.length) return t;
  const s = Ze(e);
  return s.length ? t.filter((u) => u ? s.every(
    (l) => i.some((o) => {
      const d = u[o];
      return d != null && Pi(String(d), [l]);
    })
  ) : !1) : t;
}
function Jo(t, e, i) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (i === "count") return t.length;
  const s = t.map((l) => l && l[e] != null ? parseFloat(l[e]) : NaN).filter((l) => Number.isFinite(l)), u = s.reduce((l, o) => l + o, 0);
  return i === "sum" ? u : i === "avg" && s.length ? u / s.length : 0;
}
function Yo(t, e = {}, i = [], s) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const u = t.length;
  let l = t;
  e.filters && (l = dr(l, e.filters)), e.search && (l = Xo(l, e.search, i));
  const o = l.length;
  if (e.sort && (l = Qo(l, e.sort, s)), e.offset || e.limit) {
    const d = e.offset || 0, a = e.limit || l.length;
    l = l.slice(d, d + a);
  }
  return { records: l, total: u, filtered: o };
}
function Zo(t, e) {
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
function ts(t, e, i, s = "_meta") {
  if (!Array.isArray(t) || !t.includes(s)) return !0;
  for (const u of Object.keys(e || {})) {
    if (!t.includes(u)) return !0;
    const l = e[u] && e[u].indexes || [], o = i && i[u] || [];
    if (l.some((d) => !o.includes(d))) return !0;
  }
  return !1;
}
function Zn(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function es(t) {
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
  function i(I, M, N) {
    const z = I.getAttribute(M);
    if (z === "never" || z === "-1") return -1;
    const B = parseInt(z, 10);
    return isNaN(B) ? N : B;
  }
  const s = {
    "data-ln-data-store": { type: "marker", effect: kn, description: "Identifies the element as a data-store definition container" },
    "data-ln-data-store-indexes": { type: "list", effect: kn, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ln-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ln-data-store-stale": { prop: "_staleThreshold", type: "integer", read: i, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ln-data-store-search-fields": { prop: "_searchFields", type: "list", read: mn, description: "Record fields to index for client-side search" },
    "data-ln-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: qt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ln-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, u = Q(s), l = "ln_app_cache", o = "_meta", d = "1.0";
  let a = null, r = null;
  const f = /* @__PURE__ */ Object.create(null);
  function g(I) {
    I && I.name === "QuotaExceededError" && q(document, "ln-data-store:quota-exceeded", { error: I });
  }
  function m() {
    const I = {};
    for (const M of document.querySelectorAll(`[${t}]`)) {
      const N = M.id;
      if (N) {
        const z = M.getAttribute("data-ln-data-store-indexes") || "";
        I[N] = {
          indexes: z.split(",").map((B) => B.trim()).filter(Boolean)
        };
      }
    }
    return I;
  }
  function h() {
    return r || (r = new Promise((I) => {
      if (typeof indexedDB > "u")
        return console.warn("[ln-data-store] IndexedDB is not available in this environment"), I(null);
      const M = m(), N = Object.keys(M), z = indexedDB.open(l);
      z.onerror = () => {
        console.warn("[ln-data-store] IndexedDB open failed"), I(null);
      }, z.onsuccess = (B) => {
        const j = B.target.result, mt = Array.from(j.objectStoreNames), Ct = N.filter((et) => mt.includes(et));
        let wt = {};
        if (Ct.length > 0) {
          const et = j.transaction(Ct, "readonly");
          for (const nt of Ct)
            wt[nt] = Array.from(et.objectStore(nt).indexNames);
        }
        if (!ts(mt, M, wt, o))
          return c(j), a = j, I(j);
        const gt = j.version;
        j.close();
        const It = indexedDB.open(l, gt + 1);
        let tt = !1, ft = null;
        It.onblocked = () => {
          console.warn("[ln-data-store] Database upgrade blocked — waiting for other tabs to close connection"), q(document, "ln-data-store:blocked", { db: l }), ft || (ft = setTimeout(() => {
            tt || (console.warn("[ln-data-store] Database upgrade timed out while blocked"), tt = !0, r = null, I(null));
          }, 5e3));
        }, It.onerror = () => {
          tt || (ft && clearTimeout(ft), tt = !0, r = null, console.warn("[ln-data-store] Database upgrade failed"), I(null));
        }, It.onupgradeneeded = (et) => {
          const nt = et.target.result, Ie = et.target.transaction;
          nt.objectStoreNames.contains(o) || nt.createObjectStore(o, { keyPath: "key" });
          for (const Qt of N)
            if (nt.objectStoreNames.contains(Qt)) {
              const de = Ie.objectStore(Qt);
              for (const Bt of M[Qt].indexes)
                de.indexNames.contains(Bt) || de.createIndex(Bt, Bt, { unique: !1 });
            } else {
              const de = nt.createObjectStore(Qt, { keyPath: "id" });
              for (const Bt of M[Qt].indexes)
                de.createIndex(Bt, Bt, { unique: !1 });
            }
        }, It.onsuccess = (et) => {
          if (tt) {
            et.target.result && et.target.result.close();
            return;
          }
          ft && clearTimeout(ft), tt = !0;
          const nt = et.target.result;
          c(nt), a = nt, I(nt);
        };
      };
    }), r);
  }
  function c(I) {
    I.onversionchange = () => {
      I.close(), a = null, r = null;
    };
  }
  function _() {
    return a ? Promise.resolve(a) : (r = null, h());
  }
  async function n(I) {
    if (!fe() || !I) return I;
    const M = { ...I }, N = M.id, z = await Nr(M);
    return !z || !z.encrypted ? I : {
      ...z,
      id: N
    };
  }
  async function p(I) {
    return !I || !I.encrypted || !fe() ? I : Fr(I, { silent: !0 });
  }
  const b = (I, M) => _().then((N) => N ? N.transaction(I, M).objectStore(I) : null);
  function S(I) {
    return new Promise((M, N) => {
      I.onsuccess = () => M(I.result), I.onerror = () => N(I.error);
    });
  }
  const k = (I) => b(I, "readonly").then((M) => M ? S(M.getAll()) : []).then((M) => fe() ? Promise.all(M.map((N) => p(N))) : M), x = (I) => {
    if (typeof I == "string" && I.trim() !== "") {
      const M = Number(I);
      return Number.isFinite(M) && String(M) === I.trim() ? M : void 0;
    }
    if (typeof I == "number" && Number.isFinite(I)) return String(I);
  }, w = (I, M) => b(I, "readonly").then((N) => N ? S(N.get(M)).then((z) => {
    if (z !== void 0) return z;
    const B = x(M);
    return B === void 0 ? null : S(N.get(B));
  }) : null).then((N) => N ? p(N) : null), A = (I) => b(I, "readonly").then((M) => M ? S(M.count()) : 0), E = (I) => b(o, "readonly").then((M) => M ? S(M.get(I)) : null);
  function v(I) {
    if (I._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function y(I, {
    records: M = [],
    ids: N = [],
    resolveIds: z = !1,
    reset: B = !1,
    snapshot: j = !0,
    syncedAt: mt = I.lastSyncedAt,
    total: Ct
  } = {}) {
    v(I);
    const wt = fe() ? await Promise.all(M.map(n)) : M, $t = await _();
    if (v(I), !$t) throw new Error("IndexedDB is unavailable");
    const gt = I._writing = $t.transaction(j ? [I._name, o] : I._name, "readwrite"), It = new Promise((tt, ft) => {
      gt.oncomplete = tt, gt.onabort = () => ft(gt.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const tt = gt.objectStore(I._name);
      B && tt.clear();
      for (const et of wt) tt.put(et);
      if (z && N.length) {
        const et = await Promise.all(N.map((nt) => S(tt.getKey(nt))));
        N = N.map((nt, Ie) => et[Ie] === void 0 ? x(nt) : nt);
      }
      for (const et of N) et !== void 0 && tt.delete(et);
      const ft = Ct !== void 0 ? Ct : await S(tt.count());
      return j && gt.objectStore(o).put({
        key: I._name,
        schema_version: d,
        last_synced_at: mt,
        has_cache: !B || mt !== null,
        record_count: ft
      }), await It, v(I), ft;
    } catch (tt) {
      try {
        gt.abort();
      } catch {
      }
      throw await It.catch(() => {
      }), I._destroyed || g(gt.error || tt), gt.error || tt;
    } finally {
      I._writing = null;
    }
  }
  function C(I) {
    return this.dom = I, this._name = I.id, this._name || console.warn("[ln-data-store] missing id — the store cannot be addressed", I), $(this, I, u), this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), f[this._name] = this, T(this), this.ready = W(this), this;
  }
  function T(I) {
    I._handlers = {
      create: (M) => R(I, "create", M.detail, () => O(I, M.detail)),
      update: (M) => R(I, "update", M.detail, () => F(I, M.detail)),
      delete: (M) => R(I, "delete", M.detail, () => P(I, M.detail)),
      "bulk-delete": (M) => R(I, "bulk-delete", M.detail, () => U(I, M.detail)),
      "force-sync": () => I.forceSync(),
      "apply-query": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records)) return;
        const z = I.applyQuery(N.records, N.meta);
        typeof N.respondWith == "function" && N.respondWith(z);
      },
      "apply-sync": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records) || !Array.isArray(N.deletedIds)) return;
        const z = I.applySync(N.records, N.deletedIds, N.syncedAt, N.meta);
        typeof N.respondWith == "function" && N.respondWith(z);
      },
      "sync-failed": (M) => {
        I.isSyncing = !1, q(I.dom, "ln-data-store:sync-error", {
          store: I._name,
          error: M.detail && M.detail.error,
          status: M.detail && M.detail.status
        });
      }
    };
    for (const [M, N] of Object.entries(I._handlers))
      I.dom.addEventListener(`ln-data-store:request-${M}`, N);
  }
  function L(I, M) {
    const N = I._mutationChain.then(async () => (v(I), await I.ready, v(I), M()));
    return I._mutationChain = N.then(() => {
    }, () => {
    }), N;
  }
  function R(I, M, N, z) {
    return L(I, async () => {
      if (await I._population, v(I), I.initializationError) throw I.initializationError;
      return z();
    }).catch((B) => {
      I._destroyed || (console.error("[ln-data-store] " + M + " failed:", B), q(I.dom, "ln-data-store:mutation-error", {
        store: I._name,
        action: M,
        requestId: N && N.requestId,
        error: B
      }));
    });
  }
  async function D(I, M) {
    const N = await y(I, M);
    v(I), I.totalCount = N, I.hasCache = I.isLoaded = I.canServe = !0;
  }
  async function O(I, { tempId: M, data: N = {}, requestId: z } = {}) {
    const B = { ...N, id: M };
    await D(I, { records: [B] }), I._destroyed || q(I.dom, "ln-data-store:created", { store: I._name, record: B, tempId: M, requestId: z });
  }
  async function F(I, { id: M, data: N = {}, requestId: z } = {}) {
    const B = await w(I._name, M);
    if (!B) throw new Error(`Record not found: ${M}`);
    const j = { ...B, ...N, id: N.id === void 0 ? B.id : N.id };
    await D(I, { records: [j], ids: j.id !== B.id ? [B.id] : [] }), I._destroyed || q(I.dom, "ln-data-store:updated", { store: I._name, record: j, previous: B, requestId: z });
  }
  async function P(I, { id: M, requestId: N } = {}) {
    const z = await w(I._name, M);
    z && await D(I, { ids: [z.id] }), I._destroyed || q(I.dom, "ln-data-store:deleted", {
      store: I._name,
      id: z ? z.id : M,
      requestId: N,
      ...!z && { missing: !0 }
    });
  }
  async function U(I, { ids: M = [], requestId: N } = {}) {
    const B = (await Promise.all(M.map((j) => w(I._name, j)))).filter(Boolean).map((j) => j.id);
    B.length && await D(I, { ids: B }), I._destroyed || q(I.dom, "ln-data-store:deleted", { store: I._name, ids: B, requestId: N });
  }
  function H(I) {
    let M = null;
    const N = I.dom.getAttribute("data-ln-data-store-seed");
    if (N && (M = document.getElementById(N), !M))
      try {
        M = document.querySelector(N);
      } catch {
      }
    return M || (M = I.dom.querySelector('script[type="application/json"]') || I.dom.querySelector("script")), M && M.textContent ? es(M.textContent) : null;
  }
  function W(I) {
    const M = H(I);
    return I._seedRecords = M, I._population = Promise.resolve(), M ? (I.lastSyncedAt = Math.floor(Date.now() / 1e3), I.totalCount = M.length, I.hasCache = !0, I.isLoaded = !0, I.canServe = !0, I.isInitialized = !0, I._readyTimer = setTimeout(() => {
      I._destroyed || (q(I.dom, "ln-data-store:ready", { store: I._name, count: I.totalCount, source: "seed" }), I._destroyed || q(I.dom, "ln-data-store:initialized", { store: I._name, hasCache: !0, lastSyncedAt: I.lastSyncedAt, count: I.totalCount, source: "seed" }));
    }, 0), I._population = h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return y(I, { records: M, reset: !0 });
    }).then(() => {
      I._destroyed || (I._seedRecords = null);
    }), I._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return E(I._name);
    }).then(async (N) => {
      if (!I._destroyed) {
        if (N && N.schema_version !== d) {
          if (await y(I, { reset: !0 }), I._destroyed) return;
          N = null;
        }
        I.lastSyncedAt = (N == null ? void 0 : N.last_synced_at) || null, I.totalCount = (N == null ? void 0 : N.record_count) || 0, I.hasCache = (N == null ? void 0 : N.has_cache) === !0 || I.totalCount > 0, !(I.hasCache && (I.isLoaded = I.canServe = !0, q(I.dom, "ln-data-store:ready", { store: I._name, count: I.totalCount, source: "cache" }), I._destroyed)) && (I.isInitialized = !0, q(I.dom, "ln-data-store:initialized", { store: I._name, hasCache: I.hasCache, lastSyncedAt: I.lastSyncedAt, count: I.totalCount }));
      }
    }).catch((N) => {
      if (!I._destroyed)
        return I.isInitialized = !0, I.isLoaded = !1, I.canServe = !1, I.hasCache = !1, I.isSyncing = !1, I.initializationError = N, q(I.dom, "ln-data-store:initialization-error", { store: I._name, error: N }), { ok: !1, error: N };
    });
  }
  function Z(I) {
    I.isSyncing = !0, q(I.dom, "ln-data-store:request-remote-sync", { since: I.lastSyncedAt });
  }
  const J = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function at(I, M, N) {
    return Jo(I, M, N);
  }
  function ut(I, M) {
    return Zo(M, I.presenters && I.presenters.computed);
  }
  function ce(I, M, N) {
    return Yo(M, N, I._searchFields, J);
  }
  const qe = (I) => I._seedRecords ? Promise.resolve(I._seedRecords) : k(I._name), pr = (I, M) => {
    if (!I._seedRecords) return w(I._name, M);
    const N = x(M), z = I._seedRecords.find((B) => B.id === M) || (N === void 0 ? null : I._seedRecords.find((B) => B.id === N));
    return Promise.resolve(z || null);
  };
  function Cn(I) {
    I._seedRecords = null, I._population = Promise.resolve();
  }
  C.prototype.getAll = function(I = {}) {
    const M = this;
    return qe(M).then((N) => {
      const z = ce(M, N, I);
      return {
        data: ut(M, z.records),
        total: z.total,
        filtered: z.filtered
      };
    });
  }, C.prototype.getById = function(I) {
    return pr(this, I).then((M) => M ? ut(this, [M])[0] : null);
  }, C.prototype.count = function(I) {
    return !(I && Object.keys(I).length > 0) && !this._seedRecords ? A(this._name) : qe(this).then((N) => dr(N, I).length);
  }, C.prototype.aggregate = function(I, M) {
    return qe(this).then((N) => at(N, I, M));
  }, C.prototype.setPresenters = function(I) {
    this.presenters = I;
  }, Object.defineProperty(C.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), C.prototype.applySync = function(I, M, N, z) {
    z = z || {};
    const B = this;
    return L(B, async () => {
      await B._population;
      const j = await y(B, { records: I, ids: M, resolveIds: !0, syncedAt: N, total: z.total });
      v(B), B.totalCount = j, B.hasCache = !0;
      const mt = !B.isLoaded;
      return B.isLoaded = !0, B.canServe = !0, B.isSyncing = !1, B.lastSyncedAt = N, mt ? (q(B.dom, "ln-data-store:loaded", { store: B._name, count: B.totalCount, meta: z }), B._destroyed || q(B.dom, "ln-data-store:ready", { store: B._name, count: B.totalCount, source: "server", meta: z })) : q(B.dom, "ln-data-store:synced", {
        store: B._name,
        added: I.length,
        deleted: M.length,
        changed: !0,
        meta: z
      }), { ok: !0 };
    }).catch((j) => {
      if (B._destroyed) return Zn(j);
      B.isSyncing = !1;
      const mt = j && j.message ? j.message : String(j);
      return console.error("[ln-data-store] applySync failed:", j), q(B.dom, "ln-data-store:sync-error", {
        store: B._name,
        error: mt
      }), Zn(j);
    });
  }, C.prototype.applyQuery = function(I, M) {
    M = M || {};
    const N = this;
    return L(N, async () => {
      try {
        await N._population;
      } catch {
        return N._destroyed ? [] : ut(N, I);
      }
      const z = await y(N, { records: I, snapshot: !1, total: M.total });
      return v(N), N.totalCount = z, I.length > 0 && (N.canServe = !0), ut(N, I);
    }).catch((z) => (N._destroyed || console.error("[ln-data-store] applyQuery failed:", z), []));
  }, C.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || Z(this);
  }, C.prototype.fullReload = function() {
    const I = this;
    return L(I, async () => {
      await I._population.catch(() => {
      }), await y(I, { reset: !0, syncedAt: null }), Cn(I), I.isLoaded = I.hasCache = I.canServe = !1, I.lastSyncedAt = null, I.totalCount = 0, Z(I);
    }).catch((M) => {
      if (!I._destroyed) throw M;
    });
  }, C.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [I, M] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ln-data-store:request-${I}`, M);
        this._handlers = null;
      }
      f[this._name] === this && delete f[this._name], delete this.dom[e];
    }
  };
  function mr() {
    const I = Object.values(f);
    for (const B of I) clearTimeout(B._readyTimer);
    const M = I.map((B) => Promise.all([B.ready, B._population.catch(() => {
    }), B._mutationChain])), N = Promise.all(M).then(() => _()).then((B) => {
      if (!B) return !1;
      const j = Array.from(B.objectStoreNames);
      return new Promise((mt, Ct) => {
        const wt = B.transaction(j, "readwrite");
        j.forEach(($t) => wt.objectStore($t).clear()), wt.oncomplete = () => mt(!0), wt.onabort = () => Ct(wt.error);
      });
    }).then((B) => {
      B && I.forEach((j) => {
        j._destroyed || (Cn(j), j.isLoaded = !1, j.canServe = !1, j.isInitialized = !0, j.initializationError = null, j.hasCache = !1, j.isSyncing = !1, j.lastSyncedAt = null, j.totalCount = 0);
      });
    }), z = N.catch(() => {
    });
    for (const B of I) B._mutationChain = z;
    return N;
  }
  const gr = "data-ln-data-store-frozen";
  function kn(I, M) {
    I.setAttribute(gr, M);
  }
  K(t, e, C, "ln-data-store", {
    attributes: s
  }), window[e].clearAll = mr, window[e].init = window[e], window[e].setStorageKey = Fn, typeof window < "u" && (window.lnCore = window.lnCore || {}, window.lnCore.setStorageKey = Fn);
})();
const ns = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Rt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, i) => {
    const s = String(e);
    return i === 0 ? s.replace(/\/+$/, "") : s.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function is(t, e) {
  if (!t || typeof t != "object") return "";
  const i = Object.assign({}, ns);
  if (e && typeof e == "object")
    for (const u in e)
      e[u] !== void 0 && e[u] !== null && e[u] !== "" && (i[u] = e[u]);
  const s = new URLSearchParams();
  return t.search && s.append(i.search, t.search), t.offset != null && s.append(i.offset, t.offset), t.limit != null && s.append(i.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (s.append(i.sortField, t.sort.field), s.append(i.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((u) => {
    const l = t.filters[u];
    Array.isArray(l) && l.length > 0 && s.append(u, l.join(","));
  }), s.toString();
}
function rs(t, e, i) {
  let s = Rt(t, e);
  return i && (s += (s.indexOf("?") !== -1 ? "&" : "?") + i), s;
}
function ti(t) {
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
    "data-ln-api-base-url": { prop: "baseUrl", read: G, type: "string", fallback: "", effect: s, description: "Base URL endpoint for API requests" },
    "data-ln-api-path": { prop: "path", read: u, type: "string", fallback: "", effect: s, description: "Resource path appended to base URL" },
    "data-ln-api-endpoint": { read: u, type: "string", fallback: "", effect: s, description: "Alias for data-ln-api-path" },
    "data-ln-api-headers": { prop: "rawHeaders", read: G, type: "json", fallback: null, effect: s, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ln-api-param-offset": { effect: s, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ln-api-param-limit": { effect: s, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ln-api-param-search": { effect: s, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ln-api-param-sort-field": { effect: s, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ln-api-param-sort-dir": { effect: s, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ln-api-connector-query-debounce": { effect: s, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, o = Q(l);
  function d(h) {
    return h.ok ? h.status === 204 ? null : h.json() : h.json().catch(() => null).then((c) => {
      const _ = new Error("HTTP " + h.status + ": " + h.statusText);
      throw _.status = h.status, _.data = c, _;
    });
  }
  const a = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function f(h, c) {
    return !h || c == null ? h || "query" : (a.has(h) || a.set(h, ++r), "page:" + a.get(h) + ":" + c);
  }
  function g(h) {
    return this.dom = h, $(this, h, o), h[e] = this, h[i] = this, this.namespace = "ln-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, m(this), this;
  }
  g.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin", this.headers = li(this.rawHeaders);
    const c = {}, _ = h.getAttribute("data-ln-api-param-offset");
    _ && (c.offset = _);
    const n = h.getAttribute("data-ln-api-param-limit");
    n && (c.limit = n);
    const p = h.getAttribute("data-ln-api-param-search");
    p && (c.search = p);
    const b = h.getAttribute("data-ln-api-param-sort-field");
    b && (c.sortField = b);
    const S = h.getAttribute("data-ln-api-param-sort-dir");
    S && (c.sortDir = S), this.paramKeys = c;
    const k = h.getAttribute("data-ln-api-connector-query-debounce");
    this.queryDebounce = k !== null ? +k : 200, q(this.dom, "ln-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, g.prototype._reqHeaders = function(h) {
    const c = Object.assign({}, this.headers);
    return !c.Accept && !c.accept && (c.Accept = "application/json"), !c["Content-Type"] && !c["content-type"] && (c["Content-Type"] = "application/json"), h && (c["X-Idempotency-Key"] = h), c;
  }, g.prototype.cancel = function(h) {
    return h && this._inflight.has(h) ? (this._inflight.get(h).abort(), this._inflight.delete(h), !0) : !1;
  }, g.prototype.fetchDelta = function(h, c) {
    const _ = this;
    let n = Rt(_.baseUrl, _.path);
    h != null && h !== "" && (n += (n.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(h));
    const p = c || "sync";
    _._inflight.has(p) && _._inflight.get(p).abort();
    const b = new AbortController();
    return _._inflight.set(p, b), window.fetch(n, {
      method: "GET",
      headers: _._reqHeaders(),
      credentials: _.credentials,
      signal: b.signal
    }).then(d).finally(function() {
      _._inflight.get(p) === b && _._inflight.delete(p);
    });
  }, g.prototype.query = function(h, c) {
    const _ = this, n = is(h, _.paramKeys), p = rs(_.baseUrl, _.path, n), b = f(c, h && h.offset);
    _._inflight.has(b) && _._inflight.get(b).abort();
    const S = new AbortController();
    return _._inflight.set(b, S), window.fetch(p, {
      method: "GET",
      headers: _._reqHeaders(),
      credentials: _.credentials,
      signal: S.signal
    }).then(d).finally(function() {
      _._inflight.get(b) === S && _._inflight.delete(b);
    });
  }, g.prototype.create = function(h, c, _) {
    const n = this;
    return window.fetch(Rt(n.baseUrl, c || n.path), {
      method: "POST",
      headers: n._reqHeaders(_),
      credentials: n.credentials,
      body: JSON.stringify(h)
    }).then(d);
  }, g.prototype.update = function(h, c, _, n, p) {
    const b = this;
    _ != null && (c = Object.assign({}, c, { expected_version: _ }));
    const S = n ? Rt(b.baseUrl, n) : Rt(b.baseUrl, b.path, h);
    return window.fetch(S, {
      method: "PUT",
      headers: b._reqHeaders(p),
      credentials: b.credentials,
      body: JSON.stringify(c)
    }).then(d);
  }, g.prototype.delete = function(h, c, _) {
    const n = this;
    return window.fetch(Rt(n.baseUrl, c || n.path, h), {
      method: "DELETE",
      headers: n._reqHeaders(_),
      credentials: n.credentials
    }).then(d);
  }, g.prototype.bulkDelete = function(h, c, _) {
    const n = this;
    return window.fetch(Rt(n.baseUrl, c || n.path, "bulk-delete"), {
      method: "DELETE",
      headers: n._reqHeaders(_),
      credentials: n.credentials,
      body: JSON.stringify({ ids: h })
    }).then(d);
  };
  function m(h) {
    h._handlers = {
      sync: function(c) {
        const _ = c.detail || {}, n = _.meta && _.meta.targetEl ? _.meta.targetEl : null;
        h.fetchDelta(_.since, n).then(function(p) {
          q(h.dom, "ln-api-connector:fetched", { data: p, since: _.since, meta: _.meta || null });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "sync",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            since: _.since,
            meta: _.meta || null
          });
        });
      },
      query: function(c) {
        const _ = c.detail || {}, n = _.query || _, p = _.meta && _.meta.targetEl ? _.meta.targetEl : null, b = f(p, n.offset), S = h.queryDebounce;
        function k(w, A, E) {
          h.query(A, E).then(function(v) {
            const y = v || {};
            q(h.dom, "ln-api-connector:fetched", {
              data: y.data || (Array.isArray(y) ? y : []),
              total: y.total,
              filtered: y.filtered,
              offset: A.offset,
              queryGen: A.queryGen,
              meta: w.meta || null
            });
          }).catch(function(v) {
            v && v.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
              action: "query",
              error: v.message,
              status: v.status || 0,
              data: v.data || null,
              meta: w.meta || null
            });
          });
        }
        if (S === 0) {
          k(_, n, p);
          return;
        }
        h._queryTimers.has(b) && clearTimeout(h._queryTimers.get(b));
        const x = setTimeout(function() {
          h._queryTimers.delete(b), k(_, n, p);
        }, S);
        h._queryTimers.set(b, x);
      },
      cancel: function(c) {
        const _ = c.detail || {}, n = _.meta && _.meta.targetEl ? _.meta.targetEl : _.targetEl || _.key;
        n && h.cancel(n);
      },
      create: function(c) {
        const _ = c.detail || {};
        h.create(_.data, _.url, _.idempotencyKey).then(function(n) {
          const p = ti(n);
          q(h.dom, "ln-api-connector:created", {
            record: p.record,
            tempId: _.tempId,
            message: p.message,
            meta: _.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "create",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            tempId: _.tempId,
            meta: _.meta || null
          });
        });
      },
      update: function(c) {
        const _ = c.detail || {};
        h.update(_.id, _.data, _.expected_version, _.url, _.idempotencyKey).then(function(n) {
          const p = ti(n);
          q(h.dom, "ln-api-connector:updated", {
            record: p.record,
            id: _.id,
            message: p.message,
            meta: _.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "update",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            id: _.id,
            conflictData: n.status === 409 ? n.data : null,
            meta: _.meta || null
          });
        });
      },
      delete: function(c) {
        const _ = c.detail || {};
        h.delete(_.id, _.url, _.idempotencyKey).then(function(n) {
          const p = n && n.message ? n.message : null;
          q(h.dom, "ln-api-connector:deleted", {
            response: n,
            id: _.id,
            message: p,
            meta: _.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "delete",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            id: _.id,
            meta: _.meta || null
          });
        });
      },
      bulkDelete: function(c) {
        const _ = c.detail || {};
        h.bulkDelete(_.ids, _.url, _.idempotencyKey).then(function(n) {
          const p = n && n.message ? n.message : null;
          q(h.dom, "ln-api-connector:bulk-deleted", {
            response: n,
            ids: _.ids,
            message: p,
            meta: _.meta || null
          });
        }).catch(function(n) {
          n && n.name === "AbortError" || q(h.dom, "ln-api-connector:error", {
            action: "bulk-delete",
            error: n.message,
            status: n.status || 0,
            data: n.data || null,
            ids: _.ids,
            meta: _.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ln-api-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ln-api-connector:request-query", h._handlers.query), h.dom.addEventListener("ln-api-connector:request-cancel", h._handlers.cancel), h.dom.addEventListener("ln-api-connector:request-create", h._handlers.create), h.dom.addEventListener("ln-api-connector:request-update", h._handlers.update), h.dom.addEventListener("ln-api-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ln-api-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._inflight && (h._inflight.forEach(function(c) {
      c.abort();
    }), h._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(c) {
      c && clearTimeout(c);
    }), this._queryTimers.clear()), this._handlers && (h.dom.removeEventListener("ln-api-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ln-api-connector:request-query", h._handlers.query), h.dom.removeEventListener("ln-api-connector:request-cancel", h._handlers.cancel), h.dom.removeEventListener("ln-api-connector:request-create", h._handlers.create), h.dom.removeEventListener("ln-api-connector:request-update", h._handlers.update), h.dom.removeEventListener("ln-api-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ln-api-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[i];
  }, K(t, e, g, "ln-api-connector", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-couchdb-connector", e = "lnCouchDbConnector", i = "lnConnector";
  if (window[e] !== void 0) return;
  function s(c) {
    const _ = c[e];
    _ && _.refreshConfig();
  }
  const u = {
    "data-ln-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ln-couchdb-url": { prop: "url", read: G, type: "string", fallback: "", effect: s, description: "CouchDB server base endpoint URL" },
    "data-ln-couchdb-db": { prop: "db", read: G, type: "string", fallback: "", effect: s, description: "Target CouchDB database name" },
    "data-ln-couchdb-auth": { prop: "auth", read: G, type: "string", fallback: "", effect: s, description: "Authentication credentials for CouchDB requests" },
    "data-ln-couchdb-headers": { effect: s, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, l = Q(u);
  function o(c) {
    const _ = c && c.content !== void 0 ? c.content : c, n = c && c.message ? c.message : null;
    return { content: _, message: n };
  }
  function d(c) {
    return this.dom = c, $(this, c, l), c[e] = this, c[i] = this, this.namespace = "ln-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, h(this), this;
  }
  d.prototype.refreshConfig = function() {
    const c = this.dom;
    this.credentials = "same-origin";
    const _ = c.getAttribute("data-ln-couchdb-headers") || "";
    this.headers = li(_, "ln-couchdb-connector"), this.auth && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), _.toLowerCase().includes("authorization") && console.warn("[ln-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ln-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(c, "ln-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function a(c, _, n) {
    const p = Object.assign({}, Xt(c.headers, c.auth), n || {});
    return _ && (p["Idempotency-Key"] = _), p;
  }
  d.prototype.fetchDelta = function(c) {
    const _ = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const n = this._deltaController.signal, p = ["include_docs=true", "feed=normal"];
    c && p.push("since=" + encodeURIComponent(c));
    const b = kt(_.url, _.db, "_changes") + "?" + p.join("&");
    return window.fetch(b, { method: "GET", headers: Xt(_.headers, _.auth), credentials: _.credentials, signal: n }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const k = S.results || [];
      return {
        data: k.filter((x) => !x.deleted && x.doc).map((x) => Object.assign({}, x.doc, { id: x.doc._id })),
        deleted: k.filter((x) => x.deleted).map((x) => x.id),
        synced_at: S.last_seq || c || ""
      };
    }).finally(() => {
      _._deltaController && _._deltaController.signal === n && (_._deltaController = null);
    });
  };
  function r(c, _, n) {
    const p = Object.assign({ _id: _.id }, _);
    return p._id || delete p._id, window.fetch(kt(c.url, c.db), {
      method: "POST",
      headers: a(c, n),
      credentials: c.credentials,
      body: JSON.stringify(p)
    }).then((b) => {
      if (!b.ok) throw new Error("HTTP " + b.status + ": " + b.statusText);
      return b.json();
    }).then((b) => {
      const S = o(b), k = S.content;
      return { record: Object.assign({}, p, { id: k.id, _id: k.id, _rev: k.rev }), message: S.message };
    });
  }
  d.prototype.create = function(c, _) {
    return r(this, c, _).then((n) => n.record);
  };
  function f(c, _, n, p) {
    const b = Object.assign({ id: String(_), _id: String(_) }, n), S = b._rev || b.rev;
    return (S ? Promise.resolve(S) : window.fetch(kt(c.url, c.db, null, _), { method: "GET", headers: Xt(c.headers, c.auth), credentials: c.credentials }).then((x) => {
      if (!x.ok) throw new Error("Could not retrieve document for revision mapping");
      return x.json().then((w) => w._rev);
    })).then((x) => {
      const w = Object.assign({}, b, { _rev: x });
      delete w.rev;
      const A = a(c, p, { "If-Match": x });
      return window.fetch(kt(c.url, c.db, null, _), {
        method: "PUT",
        headers: A,
        credentials: c.credentials,
        body: JSON.stringify(w)
      }).then((E) => {
        if (E.ok) return E.json().then((v) => {
          const y = o(v);
          return { record: Object.assign({}, w, { _rev: y.content.rev }), message: y.message };
        });
        if (E.status === 409) return E.json().then((v) => {
          const y = new Error("Conflict");
          throw y.status = 409, y.data = v, y;
        });
        throw new Error("HTTP " + E.status + ": " + E.statusText);
      });
    });
  }
  d.prototype.update = function(c, _, n) {
    return f(this, c, _, n).then((p) => p.record);
  };
  function g(c, _, n, p) {
    return (n ? Promise.resolve(n) : window.fetch(kt(c.url, c.db, null, _), { method: "GET", headers: Xt(c.headers, c.auth), credentials: c.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((k) => k._rev);
    })).then((S) => {
      const k = kt(c.url, c.db, null, _) + "?rev=" + encodeURIComponent(S);
      return window.fetch(k, { method: "DELETE", headers: a(c, p), credentials: c.credentials }).then((x) => {
        if (!x.ok) throw new Error("HTTP " + x.status + ": " + x.statusText);
        return x.json();
      }).then((x) => {
        const w = o(x);
        return { response: w.content, message: w.message };
      });
    });
  }
  d.prototype.delete = function(c, _, n) {
    return g(this, c, _, n).then((p) => p.response);
  };
  function m(c, _, n) {
    return !_ || _.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(kt(c.url, c.db, "_all_docs"), {
      method: "POST",
      headers: Xt(c.headers, c.auth),
      credentials: c.credentials,
      body: JSON.stringify({ keys: _ })
    }).then((p) => {
      if (!p.ok) throw new Error("HTTP " + p.status + ": " + p.statusText);
      return p.json();
    }).then((p) => {
      const S = (p.rows || []).filter((k) => !k.error && k.value && k.value.rev).map((k) => ({ _id: k.id, _rev: k.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(kt(c.url, c.db, "_bulk_docs"), {
        method: "POST",
        headers: a(c, n),
        credentials: c.credentials,
        body: JSON.stringify({ docs: S })
      }).then((k) => {
        if (!k.ok) throw new Error("HTTP " + k.status + ": " + k.statusText);
        return k.json();
      }).then((k) => {
        const x = o(k);
        return { response: { ok: !0, results: x.content, deletedCount: S.length }, message: x.message };
      });
    });
  }
  d.prototype.bulkDelete = function(c, _) {
    return m(this, c, _).then((n) => n.response);
  };
  function h(c) {
    c._handlers = {
      sync: function(_) {
        const n = _.detail || {};
        c.fetchDelta(n.since).then(function(p) {
          q(c.dom, "ln-couchdb-connector:fetched", { data: p, since: n.since, meta: n.meta || null });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(c.dom, "ln-couchdb-connector:error", {
            action: "sync",
            error: p.message,
            status: p.status || 0,
            since: n.since,
            meta: n.meta || null
          });
        });
      },
      create: function(_) {
        const n = _.detail || {};
        r(c, n.data, n.idempotencyKey).then(function(p) {
          q(c.dom, "ln-couchdb-connector:created", { record: p.record, tempId: n.tempId, message: p.message, meta: n.meta || null });
        }).catch(function(p) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "create",
            error: p.message,
            status: p.status || 0,
            tempId: n.tempId,
            meta: n.meta || null
          });
        });
      },
      update: function(_) {
        const n = _.detail || {}, p = Object.assign({}, n.data);
        n.expected_version !== void 0 && (p._rev = n.expected_version), f(c, n.id, p, n.idempotencyKey).then(function(b) {
          q(c.dom, "ln-couchdb-connector:updated", { record: b.record, id: n.id, message: b.message, meta: n.meta || null });
        }).catch(function(b) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "update",
            error: b.message,
            status: b.status || 0,
            id: n.id,
            data: b.status === 409 ? b.data : null,
            conflictData: b.status === 409 ? b.data : null,
            meta: n.meta || null
          });
        });
      },
      delete: function(_) {
        const n = _.detail || {};
        g(c, n.id, n.rev, n.idempotencyKey).then(function(p) {
          q(c.dom, "ln-couchdb-connector:deleted", { response: p.response, id: n.id, message: p.message, meta: n.meta || null });
        }).catch(function(p) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "delete",
            error: p.message,
            status: p.status || 0,
            id: n.id,
            meta: n.meta || null
          });
        });
      },
      bulkDelete: function(_) {
        const n = _.detail || {};
        m(c, n.ids, n.idempotencyKey).then(function(p) {
          q(c.dom, "ln-couchdb-connector:bulk-deleted", { response: p.response, ids: n.ids, message: p.message, meta: n.meta || null });
        }).catch(function(p) {
          q(c.dom, "ln-couchdb-connector:error", {
            action: "bulk-delete",
            error: p.message,
            status: p.status || 0,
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
  }, K(t, e, d, "ln-couchdb-connector", {
    attributes: u
  });
})();
(function() {
  const t = "data-ln-websocket-connector", e = "lnWebsocketConnector", i = "lnConnector";
  if (window[e] !== void 0) return;
  const s = 1e3, u = 3e4;
  function l(m) {
    const h = m[e];
    h && (h.command === "connect" ? h._open() : h._disconnect());
  }
  function o(m) {
    const h = m[e];
    !h || h.command !== "connect" || (h._drop("url-changed"), h._open());
  }
  const d = {
    "data-ln-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: l, description: "Connection command set from outside: connect or disconnect" },
    "data-ln-websocket-connector-url": { prop: "url", read: G, type: "string", fallback: "", effect: o, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, a = Q(d), r = {
    "ln-websocket-connector:request-sync": "sync",
    "ln-websocket-connector:request-query": "query",
    "ln-websocket-connector:request-create": "create",
    "ln-websocket-connector:request-update": "update",
    "ln-websocket-connector:request-delete": "delete",
    "ln-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function f(m, h) {
    return m === "sync" ? { since: h.since } : m === "query" ? { query: h.query || {} } : m === "create" ? { data: h.data, idempotencyKey: h.idempotencyKey } : m === "update" ? { id: h.id, data: h.data, expected_version: h.expected_version, idempotencyKey: h.idempotencyKey } : m === "delete" ? { id: h.id, idempotencyKey: h.idempotencyKey } : { ids: h.ids, idempotencyKey: h.idempotencyKey };
  }
  function g(m) {
    this.dom = m, $(this, m, a), m[e] = this, m[i] = this, this.namespace = "ln-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const h = this;
    this._onRequest = function(c) {
      h._request(r[c.type], c.detail || {});
    };
    for (const c in r) m.addEventListener(c, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  g.prototype._open = function() {
    if (this._socket || this._timer) return;
    const m = this, h = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ln-websocket-connector:connecting", { url: h, attempt: this._attempt });
    let c;
    try {
      c = new WebSocket(h);
    } catch (_) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, _.message), this._held = [], q(this.dom, "ln-websocket-connector:disconnected", { url: h, code: 0, reason: _.message, willReconnect: !1 });
      return;
    }
    this._socket = c, c.onopen = function() {
      m._status = "connected", m._attempt = 0, q(m.dom, "ln-websocket-connector:connected", { url: h });
      const _ = m._held;
      m._held = [];
      for (let n = 0; n < _.length; n++) m._send(_[n]);
    }, c.onmessage = function(_) {
      m._receive(_.data);
    }, c.onclose = function(_) {
      m._socket = null, m._status = "disconnected", m._failPending("connection closed");
      const n = m.command === "connect";
      q(m.dom, "ln-websocket-connector:disconnected", { url: h, code: _.code, reason: _.reason, willReconnect: n }), n && m._scheduleReconnect();
    };
  }, g.prototype._scheduleReconnect = function() {
    const m = this, h = Math.min(s * Math.pow(2, Math.max(0, this._attempt - 1)), u);
    this._timer = setTimeout(function() {
      m._timer = null, m._open();
    }, h);
  }, g.prototype._drop = function(m) {
    const h = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, m), this._socket = null), h && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ln-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: m, willReconnect: !1 }));
  }, g.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, g.prototype._request = function(m, h) {
    const c = { ref: String(++this._seq), type: m, detail: h };
    this._status === "connected" ? this._send(c) : this.command === "connect" ? this._held.push(c) : this._fail(c, 0, "disconnected", null);
  }, g.prototype._send = function(m) {
    this._pending.set(m.ref, m), this._socket.send(JSON.stringify(Object.assign({ ref: m.ref, type: m.type }, f(m.type, m.detail))));
  }, g.prototype._receive = function(m) {
    let h;
    try {
      h = JSON.parse(m);
    } catch {
      console.warn("[ln-websocket-connector] Ignored a frame that is not JSON:", m);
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
  }, g.prototype._resolve = function(m, h, c) {
    const _ = m.detail, n = _.meta || null, p = this.dom;
    if (m.type === "sync")
      q(p, "ln-websocket-connector:fetched", { data: h, since: _.since, meta: n });
    else if (m.type === "query") {
      const b = _.query || {}, S = h || {};
      q(p, "ln-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: b.offset,
        queryGen: b.queryGen,
        meta: n
      });
    } else m.type === "create" ? q(p, "ln-websocket-connector:created", { record: h, tempId: _.tempId, message: c, meta: n }) : m.type === "update" ? q(p, "ln-websocket-connector:updated", { record: h, id: _.id, message: c, meta: n }) : m.type === "delete" ? q(p, "ln-websocket-connector:deleted", { response: h, id: _.id, message: c, meta: n }) : q(p, "ln-websocket-connector:bulk-deleted", { response: h, ids: _.ids, message: c, meta: n });
  }, g.prototype._fail = function(m, h, c, _) {
    const n = m.detail;
    q(this.dom, "ln-websocket-connector:error", {
      action: m.type,
      error: c,
      status: h,
      data: _ || null,
      conflictData: h === 409 && _ || null,
      since: n.since,
      id: n.id,
      ids: n.ids,
      tempId: n.tempId,
      meta: n.meta || null
    });
  }, g.prototype._failAll = function(m, h) {
    for (let c = 0; c < m.length; c++) this._fail(m[c], 0, h, null);
  }, g.prototype._failPending = function(m) {
    const h = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(h, m);
  }, g.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m in r) this.dom.removeEventListener(m, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[i];
    }
  }, K(t, e, g, "ln-websocket-connector", {
    attributes: d
  });
})();
function os(t) {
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
  const i = !t || !!t.initializationError, s = !!(t && t.noLocalQuery);
  return e && (i || !t.canServe || s) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function as(t, e) {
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
class ls {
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
    "data-ln-data-coordinator-mapper": { type: "string", effect: _, description: "Name of the registered data mapper transform" },
    "data-ln-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: _, description: "Active search query term" },
    "data-ln-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: _, description: "Active encoded filter parameters" },
    "data-ln-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: _, description: "Sort field name" },
    "data-ln-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: _, description: "Sort direction" },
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
    const p = n.getAttribute("data-ln-data-coordinator-connector");
    if (p) return n.querySelector(p) || document.querySelector(p) || document.getElementById(p);
    const b = n.querySelector("[data-ln-connector], [data-ln-api-connector], [data-ln-couchdb-connector], [data-ln-websocket-connector]");
    if (b) return b;
    for (const S of n.querySelectorAll("*")) {
      if (S.lnConnector) return S;
      for (const k of S.attributes) if (k.name.startsWith("data-ln-") && k.name.endsWith("-connector")) return S;
    }
    return null;
  }
  function g(n) {
    var b;
    if (!n) return "ln-connector";
    if ((b = n.lnConnector) != null && b.namespace) return n.lnConnector.namespace;
    const p = n.getAttribute("data-ln-connector");
    if (p && p !== "true") return p.startsWith("ln-") ? p : "ln-" + p + (p.endsWith("-connector") ? "" : "-connector");
    for (const S of n.attributes) if (S.name.startsWith("data-ln-") && S.name.endsWith("-connector")) return S.name.replace(/^data-/, "");
    return "ln-connector";
  }
  function m(n) {
    const p = this;
    return this.dom = n, $(this, n, a), this._name || console.warn("[ln-data-coordinator] missing id — the coordinator cannot be addressed", n), n[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new ls(), this._delivering = !1, this._queueQueryRefresh = Ft(() => {
      p._destroyed || p._refreshAll(null, !0);
    }), this.refreshMapper(), h(this), this._checkInitialSync(), this;
  }
  m.prototype._noAutosync = function(n) {
    var p;
    return this.dom.hasAttribute("data-ln-data-coordinator-no-autosync") || !!((p = n.storeEl) != null && p.hasAttribute("data-ln-data-store-no-autosync"));
  }, m.prototype._isStale = function(n) {
    var b, S;
    const p = this.dom.getAttribute("data-ln-data-coordinator-stale") || ((b = n.storeEl) == null ? void 0 : b.getAttribute("data-ln-data-store-stale"));
    return p === "never" || p === "-1" ? !1 : !((S = n.store) != null && S.lastSyncedAt) || Date.now() / 1e3 - n.store.lastSyncedAt > (parseInt(p, 10) || 300);
  }, m.prototype._checkInitialSync = function() {
    const n = this, p = this.findChildren();
    p.store && Promise.resolve(p.store.ready).then(() => {
      if (n._destroyed) return;
      const b = n.findChildren();
      b.store && b.connector && !n._noAutosync(b) && !b.store.isSyncing && (!b.store.hasCache || n._isStale(b)) && q(b.storeEl, "ln-data-store:request-force-sync");
    }).catch((b) => n._reportError("store-initialize", b, null));
  }, m.prototype.refreshMapper = function() {
    var b, S;
    const n = this.dom.getAttribute("data-ln-data-coordinator-mapper") || this.dom.id, p = n && ((S = (b = window.lnCore) == null ? void 0 : b.getDataMapper) == null ? void 0 : S.call(b, n)) || null;
    this.mapper = { ingress: (p == null ? void 0 : p.ingress) || ((k) => k), egress: (p == null ? void 0 : p.egress) || ((k) => k) };
  }, m.prototype.findChildren = function() {
    const n = this.dom.querySelector("[data-ln-data-store]"), p = f(this.dom), b = this.dom.querySelector("[data-ln-api-queue]");
    return { storeEl: n, connectorEl: p, queueEl: b, store: (n == null ? void 0 : n.lnDataStore) || null, connector: (p == null ? void 0 : p.lnConnector) || (p == null ? void 0 : p.lnApiConnector) || (p == null ? void 0 : p.lnCouchDbConnector) || (p == null ? void 0 : p.lnWebsocketConnector) || null, queue: (b == null ? void 0 : b.lnApiQueue) || null };
  }, m.prototype._fanOutRemote = function(n, p, b, S) {
    this._destroyed || (this.refreshMapper(), n.queue ? q(n.queueEl, "ln-api-queue:request-enqueue", b) : n.connector && q(n.connectorEl, g(n.connectorEl) + ":request-" + p, S));
  }, m.prototype._fanOutCreate = function(n, p, b) {
    const S = "_temp_" + _t(), k = this.mapper.egress(p);
    n.storeEl && q(n.storeEl, "ln-data-store:request-create", { tempId: S, data: k }), this._fanOutRemote(n, "create", { chainKey: S, op: "create", targetId: null, payload: k, expectedVersion: null, meta: { tempId: S, action: b } }, { data: k, url: b, meta: { entryId: _t(), queued: !1, op: "create", tempId: S } });
  }, m.prototype._fanOutUpdate = function(n, p, b, S, k) {
    const x = this, w = (A) => {
      if (x._destroyed) return;
      const E = x.mapper.egress(b);
      n.storeEl && q(n.storeEl, "ln-data-store:request-update", { id: p, data: E }), x._fanOutRemote(n, "update", { chainKey: p, op: "update", targetId: p, payload: E, expectedVersion: S, meta: { id: p, action: k, snapshot: A } }, { id: p, data: E, expected_version: S, url: k, meta: { entryId: _t(), queued: !1, op: "update", id: p, snapshot: A } });
    };
    n.store && typeof n.store.getById == "function" ? n.store.getById(p).then((A) => w(A ? Object.assign({}, A) : null)).catch(() => w(null)) : w(null);
  }, m.prototype._fanOutDelete = function(n, p) {
    const b = this, S = (k) => {
      b._destroyed || (n.storeEl && q(n.storeEl, "ln-data-store:request-delete", { id: p }), b._fanOutRemote(n, "delete", { chainKey: p, op: "delete", targetId: p, payload: null, expectedVersion: null, meta: { id: p, snapshot: k } }, { id: p, meta: { entryId: _t(), queued: !1, op: "delete", id: p, snapshot: k } }));
    };
    n.store && typeof n.store.getById == "function" ? n.store.getById(p).then((k) => S(k ? Object.assign({}, k) : null)).catch(() => S(null)) : S(null);
  }, m.prototype._fanOutBulkDelete = function(n, p) {
    const b = p.join(",");
    n.storeEl && q(n.storeEl, "ln-data-store:request-bulk-delete", { ids: p }), this._fanOutRemote(n, "bulk-delete", { chainKey: b, op: "bulk-delete", targetId: null, payload: { ids: p }, expectedVersion: null, meta: { bulkKey: b, ids: p } }, { ids: p, meta: { entryId: _t(), queued: !1, op: "bulk-delete", bulkKey: b } });
  }, m.prototype._requestStoreMutation = function(n, p, b) {
    if (!n.storeEl) return Promise.reject(new Error("Store element not found"));
    const S = _t(), k = this._mutationReceipts.wait(S);
    return q(n.storeEl, "ln-data-store:request-" + p, Object.assign({}, b, { requestId: S })), k;
  }, m.prototype._reportError = function(n, p, b) {
    this._destroyed || q(this.dom, "ln-data-coordinator:error", { operation: n, error: p, meta: b || null });
  }, m.prototype._owns = function(n) {
    var b;
    const p = this._name || ((b = this.findChildren().storeEl) == null ? void 0 : b.id);
    return !!n && n === p;
  }, m.prototype._currentQuery = function() {
    const n = this.dom.getAttribute(l), p = this.dom.getAttribute(o), b = new URLSearchParams(this.dom.getAttribute(u) || ""), S = {};
    for (const k of new Set(b.keys())) S[k] = b.getAll(k);
    return { search: this.dom.getAttribute(s) || "", filters: S, sort: n && p ? { field: n, direction: p } : null };
  }, m.prototype._refreshAll = function(n, p) {
    for (const [b, S, k] of r)
      for (const x of this.dom.ownerDocument.querySelectorAll(b))
        if (this._owns(x.getAttribute(S))) {
          if ((k === "table" || k === "list") && x.hasAttribute(k === "table" ? "data-ln-table-window" : "data-ln-list-window")) {
            q(x, "ln-" + k + (p ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(x, k, null, n);
        }
  }, m.prototype._deliverWrites = function() {
    var p;
    if (this._delivering) return;
    this._delivering = !0;
    const n = this;
    Promise.resolve((p = this.findChildren().store) == null ? void 0 : p.settled).then(() => {
      n._delivering = !1, n._destroyed || n._refreshAll(null, !1);
    });
  }, m.prototype._currentRead = function(n) {
    if (this._destroyed || !n.targetEl) return !1;
    const p = this._boundQueries.get(n.targetEl);
    return p && !this._owns(n.targetEl.getAttribute(p.attr)) ? !1 : n.requestId != null ? (p == null ? void 0 : p.requestId) === n.requestId : n.queryGen == null || (p == null ? void 0 : p.queryGen) == null || p.queryGen === n.queryGen;
  }, m.prototype._deliverRows = function(n, p, b, S) {
    const { targetEl: k, kind: x, offset: w, queryGen: A } = n;
    if (this._currentRead(n) && (w == null && q(k, "ln-" + x + ":set-loading", { loading: !1, queryGen: A }), this._currentRead(n))) {
      const E = { data: p, total: b, filtered: S, offset: w, queryGen: A };
      (x === "list" || x === "table") && typeof n.search == "string" && (E.search = n.search), q(k, "ln-" + x + ":set-data", E);
    }
  }, m.prototype._serveElement = function(n, p, b, S) {
    const k = this.findChildren(), x = k.store, w = this._boundQueries.get(n), A = b || w || {}, E = b ? b.queryGen : void 0, y = A.offset != null && (w == null ? void 0 : w.offset) != null && E === w.queryGen ? w.requestId : _t(), C = r.find(([, , O]) => O === p)[1];
    this._boundQueries.set(n, { ...A, queryGen: E, attr: C, requestId: y });
    const T = as(A, this._currentQuery()), L = { targetEl: n, kind: p, offset: A.offset, limit: A.limit, queryGen: E, requestId: y };
    (p === "list" || p === "table") && (L.search = T.search);
    const R = () => this._currentRead(L), D = this;
    return Promise.resolve(x == null ? void 0 : x.ready).then(() => {
      if (!R()) return;
      const O = ss(x, k.connector);
      if (p === "table" || p === "list" || p === "chart") {
        if (O === "remote") {
          q(n, "ln-" + p + ":set-loading", { loading: !0, queryGen: L.queryGen }), R() && q(k.connectorEl, g(k.connectorEl) + ":request-query", { query: T, meta: L });
          return;
        }
        return O !== "store" ? q(n, "ln-" + p + ":set-loading", { loading: !1, queryGen: L.queryGen }) : x.getAll(T).then((F) => D._deliverRows(L, F.data, (S == null ? void 0 : S.total) ?? F.total, (S == null ? void 0 : S.filtered) ?? F.filtered));
      }
      if (p === "options") {
        if (O === "remote") return q(k.connectorEl, g(k.connectorEl) + ":request-query", { query: {}, meta: L });
        if (O === "store") return x.getAll({}).then((F) => R() && q(n, "ln-options:set-data", { data: F.data }));
      }
      if (p === "stat") {
        let F = b == null ? void 0 : b.filters;
        if (!F) {
          const P = n.getAttribute("data-ln-stat-filter");
          if (P != null && P.includes(":")) {
            const U = P.split(":");
            F = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (O === "remote") return q(k.connectorEl, g(k.connectorEl) + ":request-query", { query: { filters: F }, meta: L });
        if (O === "store") return x.count(F).then((P) => R() && q(n, "ln-stat:set-count", { count: P }));
      }
    }).catch((O) => {
      R() && (c(L), D._reportError(p + "-query", O, { targetEl: n, kind: p }));
    });
  };
  function h(n) {
    const p = n._unsubs = [], b = (T, L, R) => {
      T.addEventListener(L, R), p.push(() => T.removeEventListener(L, R));
    };
    b(n.dom, "ln-data-store:request-remote-sync", (T) => {
      var R;
      n.refreshMapper();
      const L = n.findChildren();
      L.store && L.connector && q(L.connectorEl, g(L.connectorEl) + ":request-sync", { since: (R = T.detail) == null ? void 0 : R.since, meta: { op: "sync" } });
    });
    const S = (T) => typeof T == "string" || Number.isFinite(T), k = (T) => T && typeof T == "object" && !Array.isArray(T);
    b(n.dom, "ln-data-coordinator:request-create", ({ detail: T }) => {
      k(T == null ? void 0 : T.data) && n._fanOutCreate(n.findChildren(), T.data, T.action);
    }), b(n.dom, "ln-data-coordinator:request-update", ({ detail: T }) => {
      S(T == null ? void 0 : T.id) && k(T.data) && n._fanOutUpdate(n.findChildren(), T.id, T.data, T.expected_version, T.action);
    }), b(n.dom, "ln-data-coordinator:request-delete", ({ detail: T }) => {
      S(T == null ? void 0 : T.id) && n._fanOutDelete(n.findChildren(), T.id);
    }), b(n.dom, "ln-data-coordinator:request-bulk-delete", ({ detail: T }) => {
      Array.isArray(T == null ? void 0 : T.ids) && T.ids.length && T.ids.every(S) && n._fanOutBulkDelete(n.findChildren(), T.ids);
    }), b(n.dom, "ln-api-queue:send", (T) => n._onQueueSend(T.detail || {})), b(n.dom, "ln-api-queue:failed", (T) => {
      var L;
      return n._reportError("queue-failed", ((L = T == null ? void 0 : T.detail) == null ? void 0 : L.error) || new Error("Queue failed"), (T == null ? void 0 : T.detail) || null);
    }), b(n.dom, "ln-data-store:initialized", (T) => {
      var R;
      const L = n.findChildren();
      L.store && !L.store.initializationError && L.connector && !n._noAutosync(L) && !L.store.isSyncing && (!((R = T.detail) != null && R.hasCache) || n._isStale(L)) && q(L.storeEl, "ln-data-store:request-force-sync");
    });
    const x = () => {
      const T = n.findChildren();
      T.store && !T.store.initializationError && T.connector && !n._noAutosync(T) && T.store.isInitialized && !T.store.isSyncing && q(T.storeEl, "ln-data-store:request-force-sync");
    };
    b(n.dom, "ln-websocket-connector:connected", x), b(document, "submit", (T) => n._onFormSubmit(T));
    const w = (T, L, R) => {
      var D;
      n._owns(T.target.getAttribute(R)) && n._serveElement(T.target, L, L === "stat" ? { filters: ((D = T.detail) == null ? void 0 : D.filters) || null } : L === "options" ? null : os(T.detail || {}), null);
    };
    b(document, "ln-table:request-data", (T) => w(T, "table", "data-ln-table-source")), b(document, "ln-list:request-data", (T) => w(T, "list", "data-ln-list-source")), b(document, "ln-chart:request-data", (T) => w(T, "chart", "data-ln-chart-source")), b(document, "ln-options:request-data", (T) => w(T, "options", "data-ln-options")), b(document, "ln-stat:request-count", (T) => w(T, "stat", "data-ln-stat"));
    const A = (T) => {
      n._mutationReceipts.resolve(T.detail), n._refreshAll(null, !1);
    }, E = (T) => {
      n._mutationReceipts.resolve(T.detail), n._deliverWrites();
    };
    b(n.dom, "ln-data-store:ready", A), b(n.dom, "ln-data-store:created", E), b(n.dom, "ln-data-store:updated", E), b(n.dom, "ln-data-store:deleted", E), b(n.dom, "ln-data-store:mutation-error", (T) => n._mutationReceipts.reject(T.detail)), b(n.dom, "ln-data-store:synced", (T) => {
      var L;
      (L = T.detail) != null && L.changed && n._refreshAll(T.detail.meta, !1);
    }), b(n.dom, "ln-search:change", (T) => {
      var R;
      T.preventDefault();
      const L = ((R = T.detail) == null ? void 0 : R.term) != null ? T.detail.term : "";
      L !== (n.dom.getAttribute(s) || "") && n.dom.setAttribute(s, L);
    }), b(n.dom, "ln-filter:change", (T) => {
      var U;
      T.preventDefault();
      const L = (U = T.detail) == null ? void 0 : U.key;
      if (!L) return;
      const R = (T.detail.values || []).slice(), D = n._currentQuery().filters, O = D[L];
      if (O ? O.length === R.length && O.every((H, W) => H === R[W]) : !R.length) return;
      R.length ? D[L] = R : delete D[L];
      const F = new URLSearchParams();
      Object.keys(D).forEach((H) => D[H].forEach((W) => F.append(H, W)));
      const P = F.toString();
      P ? n.dom.setAttribute(u, P) : n.dom.removeAttribute(u);
    }), b(n.dom, "ln-sort:change", (T) => {
      var F, P;
      T.preventDefault();
      const L = (F = T.detail) == null ? void 0 : F.field, R = (P = T.detail) == null ? void 0 : P.direction, D = L && R && R !== "none" ? { field: L, direction: R } : null, O = n._currentQuery().sort;
      !O && !D || O && D && O.field === D.field && O.direction === D.direction || (D ? (n.dom.setAttribute(l, D.field), n.dom.setAttribute(o, D.direction)) : (n.dom.removeAttribute(l), n.dom.removeAttribute(o)));
    });
    const v = /* @__PURE__ */ new Set(["ln-api-connector", "ln-couchdb-connector", "ln-websocket-connector", "ln-connector"]), y = n.findChildren().connectorEl;
    if (y) {
      const T = g(y);
      v.add(T), b(n.dom, T + ":connected", x);
    }
    const C = () => {
      const T = n.findChildren().store;
      (!T || T.initializationError) && n._refreshAll(null, !1);
    };
    v.forEach((T) => {
      b(n.dom, T + ":fetched", (L) => n._reconcileServerFetch(L.detail).catch((R) => {
        var O;
        const D = (O = L.detail) == null ? void 0 : O.meta;
        if (D != null && D.kind) {
          if (!n._currentRead(D)) return;
          c(D);
        }
        n._reportError("connector-fetch", R, D);
      })), b(n.dom, T + ":created", (L) => n._reconcileServerMutation("create", L.detail)), b(n.dom, T + ":updated", (L) => n._reconcileServerMutation("update", L.detail)), b(n.dom, T + ":deleted", (L) => n._reconcileServerMutation("ack", L.detail)), b(n.dom, T + ":bulk-deleted", (L) => n._reconcileServerMutation("ack", L.detail)), b(n.dom, T + ":created", C), b(n.dom, T + ":updated", C), b(n.dom, T + ":deleted", C), b(n.dom, T + ":bulk-deleted", C), b(n.dom, T + ":error", (L) => n._reconcileServerMutation("error", L.detail));
    });
  }
  m.prototype._onQueueSend = function(n) {
    this.refreshMapper();
    const p = this.findChildren();
    if (!p.connector || !p.queue) return;
    const b = n.meta || {}, S = g(p.connectorEl), k = n.idempotencyKey || n.entryId, x = {
      create: () => q(p.connectorEl, S + ":request-create", { data: n.payload, url: b.action || null, idempotencyKey: k, meta: { entryId: n.entryId, queued: !0, op: "create", tempId: b.tempId } }),
      update: () => q(p.connectorEl, S + ":request-update", { id: n.targetId, data: n.payload, expected_version: n.expectedVersion, url: b.action || null, idempotencyKey: k, meta: { entryId: n.entryId, queued: !0, op: "update", id: n.targetId } }),
      delete: () => q(p.connectorEl, S + ":request-delete", { id: n.targetId, idempotencyKey: k, meta: { entryId: n.entryId, queued: !0, op: "delete", id: n.targetId } }),
      "bulk-delete": () => {
        var w;
        return q(p.connectorEl, S + ":request-bulk-delete", { ids: ((w = n.payload) == null ? void 0 : w.ids) || [], idempotencyKey: k, meta: { entryId: n.entryId, queued: !0, op: "bulk-delete", bulkKey: b.bulkKey } });
      }
    };
    x[n.op] && x[n.op]();
  }, m.prototype._onFormSubmit = function(n) {
    const p = n.target;
    if (n.defaultPrevented) return;
    const b = p.hasAttribute(i) ? p.getAttribute(i) : null;
    if (b === null || (b ? !this._owns(b) : p.closest("[" + t + "]") !== this.dom)) return;
    const S = ai(p);
    if (S !== "POST" && S !== "PUT" && S !== "PATCH") return;
    n.preventDefault();
    const k = cn(p);
    delete k._method, delete k._token;
    const x = k.id, w = k.expected_version, A = p.getAttribute("action") || "", E = this.findChildren();
    delete k.id, delete k.expected_version, S === "POST" ? this._fanOutCreate(E, k, A) : this._fanOutUpdate(E, x, k, w, A);
  };
  function c({ targetEl: n, kind: p, offset: b, queryGen: S }) {
    p !== "table" && p !== "list" && p !== "chart" || (b != null && q(n, "ln-" + p + ":page-failed", { offset: b, queryGen: S }), q(n, "ln-" + p + ":set-loading", { loading: !1, queryGen: S }));
  }
  m.prototype._reconcileServerFetch = async function(n) {
    if (!n) return;
    const p = n.meta || {}, b = this.findChildren(), S = n.data;
    if (p.kind && !this._currentRead(p)) return;
    this.refreshMapper();
    const k = Array.isArray(S) ? S : (S == null ? void 0 : S.data) || [];
    if (!Array.isArray(k)) return;
    const x = Array.isArray(S == null ? void 0 : S.deleted) ? S.deleted : [], w = Array.isArray(S) ? Math.floor(Date.now() / 1e3) : (S == null ? void 0 : S.synced_at) ?? (S == null ? void 0 : S.since) ?? Math.floor(Date.now() / 1e3), A = k.map((L) => this.mapper.ingress(L)), E = !b.store || b.store.initializationError;
    if (E && !p.kind) return;
    if (!p.kind) return q(b.storeEl, "ln-data-store:request-apply-sync", {
      records: A,
      deletedIds: x,
      syncedAt: w,
      meta: { total: n.total, filtered: n.filtered }
    });
    const { targetEl: v, kind: y } = p;
    let C = A;
    E || q(b.storeEl, "ln-data-store:request-apply-query", {
      records: A,
      meta: { total: n.total },
      respondWith: (L) => {
        C = L;
      }
    });
    const T = await C;
    if (this._currentRead(p))
      if (y === "table" || y === "list" || y === "chart")
        this._deliverRows({ ...p, offset: n.offset ?? p.offset }, T, n.total ?? T.length, n.filtered ?? T.length);
      else if (y === "options") {
        const L = E ? T : (await b.store.getAll({})).data;
        this._currentRead(p) && q(v, "ln-options:set-data", { data: L });
      } else y === "stat" && q(v, "ln-stat:set-count", { count: n.filtered ?? n.total ?? A.length });
  }, m.prototype._reconcileServerMutation = function(n, p) {
    var k;
    if (!p) return;
    const b = this.findChildren(), S = p.meta || {};
    if (n === "create") {
      if (!p.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), S);
      const x = this.mapper.ingress(p.record);
      (b.storeEl ? this._requestStoreMutation(b, "update", { id: S.tempId, data: x }) : Promise.resolve()).then(() => {
        !this._destroyed && S.queued && b.queue && q(b.queueEl, "ln-api-queue:resolve-create", { entryId: S.entryId, oldKey: S.tempId, newId: x.id });
      }).catch((w) => this._reportError("create-reconcile", w, S));
    } else if (n === "update") {
      const x = p.record ? this.mapper.ingress(p.record) : null;
      (b.storeEl && x ? this._requestStoreMutation(b, "update", { id: S.id, data: x }) : Promise.resolve()).then(() => {
        !this._destroyed && S.queued && b.queue && q(b.queueEl, "ln-api-queue:ack", { entryId: S.entryId });
      }).catch((w) => this._reportError("update-reconcile", w, S));
    } else if (n === "ack")
      S.queued && b.queue && q(b.queueEl, "ln-api-queue:ack", { entryId: S.entryId });
    else if (n === "error") {
      const x = p.status || ((k = p.error) == null ? void 0 : k.status) || 0;
      if (S.kind)
        return this._currentRead(S) ? (c(S), this._reportError("connector-error", p.error || p, S)) : void 0;
      S.queued && b.queue && q(b.queueEl, "ln-api-queue:nack", { entryId: S.entryId, reason: x === 401 || x === 419 ? "auth" : x === 0 || x >= 500 ? "retry" : "drop" }), b.storeEl && (q(b.storeEl, "ln-data-store:request-sync-failed", { error: p.error || p, status: x }), S.queued || (S.op === "update" && S.snapshot ? q(b.storeEl, "ln-data-store:request-update", { id: S.id, data: S.snapshot }) : S.op === "create" && S.tempId ? q(b.storeEl, "ln-data-store:request-delete", { id: S.tempId }) : S.op === "delete" && S.snapshot && q(b.storeEl, "ln-data-store:request-create", { tempId: S.id, data: S.snapshot }))), this._reportError("connector-error", p.error || p, S);
    }
  }, m.prototype.destroy = function() {
    var n;
    if (this.dom[e]) {
      for (this._destroyed = !0; (n = this._unsubs) != null && n.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function _(n, p) {
    const b = n[e];
    if (b) {
      if (p === "data-ln-data-coordinator-mapper") b.refreshMapper();
      else if (p === s || p === u || p === l || p === o) {
        if (p === s) {
          const S = n.getAttribute(s) || "";
          n.hasAttribute("data-ln-search") && n.getAttribute("data-ln-search") !== S && n.setAttribute("data-ln-search", S);
        }
        b._queueQueryRefresh();
      }
    }
  }
  K(t, e, m, "ln-data-coordinator", {
    attributes: d
  }), window[e].init = window[e];
})();
const cs = "ln_api_queue", ds = 2, Y = "outbox", lt = "_queue_meta";
function ht(t, e) {
  return t.error || new Error(e);
}
function Ut(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function ei(t) {
  return "seq:" + t;
}
function ge(t) {
  return "paused:" + t;
}
function ni(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function us(t, e, i) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(i);
}
function fs(t, e, i, s) {
  const u = /* @__PURE__ */ new Map(), l = [], o = [];
  for (const d of t || [])
    u.has(d.chainKey) || u.set(d.chainKey, []), u.get(d.chainKey).push(d);
  return u.forEach((d, a) => {
    d.sort((f, g) => f.seq - g.seq);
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
function hs(t, e, i, s, u) {
  const l = [], o = [];
  for (const d of t || []) {
    if (d.entryId === e) {
      o.push(d.entryId);
      continue;
    }
    d.chainKey === i && (d.chainKey = s, d.targetId === i && (d.targetId = s), d.meta && d.meta.id === i && (d.meta.id = s), d.meta && typeof d.meta.action == "string" && (d.meta.action = us(d.meta.action, i, s)), d.updatedAt = u, l.push(d));
  }
  return { changed: l, deleted: o };
}
class ps {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || cs, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, i) => {
      const s = this.indexedDB.open(this.dbName, ds);
      s.onupgradeneeded = (u) => {
        const l = u.target.result;
        let o;
        l.objectStoreNames.contains(Y) ? o = u.target.transaction.objectStore(Y) : o = l.createObjectStore(Y, { keyPath: "entryId" }), o.indexNames.contains("by_scope_chain") || o.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), o.indexNames.contains("by_scope_seq") || o.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), l.objectStoreNames.contains(lt) || l.createObjectStore(lt, { keyPath: "key" });
      }, s.onerror = () => i(ht(s, "Queue database open failed")), s.onsuccess = (u) => {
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
      s.onsuccess = () => e(), s.onerror = () => i(ht(s, "Queue database delete failed")), s.onblocked = () => i(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((i) => i ? new Promise((s, u) => {
      const o = i.transaction(Y, "readonly").objectStore(Y).index("by_scope_seq").getAll(Ut(this.keyRange, e));
      o.onsuccess = () => s(o.result || []), o.onerror = () => u(ht(o, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, i) {
    return i = i || {}, this.open().then((s) => s ? new Promise((u, l) => {
      const o = s.transaction([lt, Y], "readwrite"), d = o.objectStore(lt), a = o.objectStore(Y), r = ei(e);
      let f = null;
      const g = (h) => {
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
      }, m = d.get(r);
      m.onerror = () => l(ht(m, "Queue sequence read failed")), m.onsuccess = () => {
        const h = m.result;
        if (h && typeof h.value == "number") {
          g(h.value);
          return;
        }
        const c = a.index("by_scope_seq").getAll(Ut(this.keyRange, e));
        c.onerror = () => l(ht(c, "Queue sequence migration failed")), c.onsuccess = () => {
          const _ = (c.result || []).reduce((n, p) => Math.max(n, p.seq || 0), 0);
          g(_);
        };
      }, o.oncomplete = () => u(f), o.onerror = () => l(o.error || new Error("Queue enqueue transaction failed")), o.onabort = () => l(o.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, i, s) {
    return this.open().then((u) => u ? new Promise((l, o) => {
      const d = u.transaction(Y, "readwrite"), a = d.objectStore(Y), r = a.index("by_scope_seq").getAll(Ut(this.keyRange, e)), f = this.now();
      let g = { entries: [], wakeups: [] };
      r.onerror = () => o(ht(r, "Queue claim read failed")), r.onsuccess = () => {
        g = fs(r.result || [], i, s, f);
        for (const m of g.entries) a.put(m);
      }, d.oncomplete = () => l(g), d.onerror = () => o(d.error || new Error("Queue claim transaction failed")), d.onabort = () => o(d.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, i) {
    return this._updateEntry(e, i, (s, u) => (u.delete(s.entryId), { status: "acked", entry: s }));
  }
  nack(e, i, s, u) {
    u = u || {};
    const l = u.maxAttempts || 8, o = u.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((d) => d ? new Promise((a, r) => {
      const f = d.transaction([Y, lt], "readwrite"), g = f.objectStore(Y), m = f.objectStore(lt), h = g.get(i);
      let c = null;
      h.onerror = () => r(ht(h, "Queue nack read failed")), h.onsuccess = () => {
        const _ = h.result;
        if (!(!_ || _.scope !== e)) {
          if (s === "drop") {
            g.delete(_.entryId), c = { status: "dropped", entry: _ };
            return;
          }
          if (ni(_), _.updatedAt = this.now(), s === "auth") {
            _.status = "pending", g.put(_), m.put({ key: ge(e), value: "auth" }), c = { status: "auth", entry: _ };
            return;
          }
          if (s === "retry") {
            if (_.attempts = (_.attempts || 0) + 1, _.attempts >= l) {
              _.status = "failed", _.nextAttemptAt = 0, g.put(_), c = { status: "failed", entry: _ };
              return;
            }
            const n = o[Math.min(_.attempts - 1, o.length - 1)];
            _.status = "pending", _.nextAttemptAt = this.now() + n, g.put(_), c = { status: "retry", entry: _, delay: n };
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
      const a = l.transaction(Y, "readwrite"), r = a.objectStore(Y), f = r.index("by_scope_seq").getAll(Ut(this.keyRange, e));
      let g = { changed: [], deleted: [] };
      f.onerror = () => d(ht(f, "Queue remap read failed")), f.onsuccess = () => {
        g = hs(f.result || [], i, s, u, this.now());
        for (const m of g.deleted) r.delete(m);
        for (const m of g.changed) r.put(m);
      }, a.oncomplete = () => o(g.changed), a.onerror = () => d(a.error || new Error("Queue remap transaction failed")), a.onabort = () => d(a.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((i) => i ? new Promise((s, u) => {
      const l = i.transaction(Y, "readwrite"), o = l.objectStore(Y), d = o.index("by_scope_seq").getAll(Ut(this.keyRange, e));
      let a = 0;
      d.onerror = () => u(ht(d, "Queue failed-entry read failed")), d.onsuccess = () => {
        for (const r of d.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), ni(r), o.put(r), a++);
      }, l.oncomplete = () => s(a), l.onerror = () => u(l.error || new Error("Queue failed-entry reset failed")), l.onabort = () => u(l.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((i) => i ? new Promise((s, u) => {
      const o = i.transaction(lt, "readonly").objectStore(lt).get(ge(e));
      o.onsuccess = () => {
        const d = o.result ? o.result.value : !1;
        s(d || !1);
      }, o.onerror = () => u(ht(o, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, i) {
    return this.open().then((s) => {
      if (s)
        return new Promise((u, l) => {
          const o = s.transaction(lt, "readwrite"), d = typeof i == "string" ? i : i ? "manual" : !1;
          o.objectStore(lt).put({ key: ge(e), value: d }), o.oncomplete = () => u(), o.onerror = () => l(o.error || new Error("Queue pause-state write failed")), o.onabort = () => l(o.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((i) => {
      if (i)
        return new Promise((s, u) => {
          const l = i.transaction([Y, lt], "readwrite"), d = l.objectStore(Y).index("by_scope_seq").openCursor(Ut(this.keyRange, e));
          d.onsuccess = (a) => {
            const r = a.target.result;
            r && (r.delete(), r.continue());
          }, d.onerror = () => u(ht(d, "Queue clear failed")), l.objectStore(lt).delete(ei(e)), l.objectStore(lt).delete(ge(e)), l.oncomplete = () => s(), l.onerror = () => u(l.error || new Error("Queue clear transaction failed")), l.onabort = () => u(l.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, i, s) {
    return this.open().then((u) => u ? new Promise((l, o) => {
      const d = u.transaction(Y, "readwrite"), a = d.objectStore(Y), r = a.get(i);
      let f = null;
      r.onerror = () => o(ht(r, "Queue entry read failed")), r.onsuccess = () => {
        const g = r.result;
        !g || g.scope !== e || (f = s(g, a));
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
  }, d = new ps({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: _t
  });
  function a(r) {
    this.dom = r, r[e] = this;
    const f = r.closest("[data-ln-data-coordinator]");
    this.scope = r.id || (f ? f.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = _t(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const g = this;
    return d.open().then((m) => m ? d.getPaused(g.scope) : (console.warn("[ln-api-queue] IndexedDB not available — queue disabled"), !1)).then((m) => {
      if (g._paused = !!m, g._paused) {
        const h = typeof m == "string" ? m : "auth";
        q(g.dom, "ln-api-queue:paused", { reason: h, restored: !0 });
      }
      return g._emitPendingCount();
    }).then(() => g._drain()).catch((m) => {
      console.error("[ln-api-queue] Initialization failed:", m), q(g.dom, "ln-api-queue:error", { operation: "initialize", error: m });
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
    const g = Math.max(0, f), m = this._timers.get(r);
    m && clearTimeout(m);
    const h = this, c = setTimeout(() => {
      h._timers.delete(r), h._drain();
    }, g);
    this._timers.set(r, c);
  }, a.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = d.claimReady(r.scope, r._workerId, u).then((f) => {
      for (const g of f.wakeups)
        r._scheduleTimer(g.chainKey, g.at - Date.now());
      for (const g of f.entries)
        r._clearTimer(g.chainKey), q(r.dom, "ln-api-queue:send", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          op: g.op,
          targetId: g.targetId,
          payload: g.payload,
          expectedVersion: g.expectedVersion,
          idempotencyKey: g.entryId,
          meta: g.meta
        });
    }).catch((f) => {
      console.error("[ln-api-queue] Drain failed:", f), q(r.dom, "ln-api-queue:error", { operation: "drain", error: f });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, a.prototype._onEnqueue = function(r) {
    const f = this;
    return d.enqueue(f.scope, r.detail || {}).then((g) => {
      if (g)
        return f._emitPendingCount().then((m) => (q(f.dom, "ln-api-queue:enqueued", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          count: m.length
        }), f._drain()));
    }).catch((g) => {
      q(f.dom, "ln-api-queue:error", { operation: "enqueue", error: g });
    });
  }, a.prototype._onAck = function(r) {
    const f = this, g = r.detail || {};
    return d.ack(f.scope, g.entryId).then(() => f._emitPendingCount()).then(() => f._drain()).catch((m) => {
      q(f.dom, "ln-api-queue:error", { operation: "ack", entryId: g.entryId, error: m });
    });
  }, a.prototype._onNack = function(r) {
    const f = this, g = r.detail || {};
    return d.nack(f.scope, g.entryId, g.reason, {
      maxAttempts: s,
      backoff: i
    }).then((m) => {
      if (m)
        return m.status === "failed" ? q(f.dom, "ln-api-queue:failed", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey,
          attempts: m.entry.attempts
        }) : m.status === "retry" ? f._scheduleTimer(m.entry.chainKey, m.delay) : m.status === "auth" && (f._paused = !0, q(f.dom, "ln-api-queue:paused", { reason: "auth" }), q(f.dom, "ln-api-queue:auth-required", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey
        })), f._emitPendingCount().then(() => {
          if (m.status === "dropped") return f._drain();
        });
    }).catch((m) => {
      q(f.dom, "ln-api-queue:error", { operation: "nack", entryId: g.entryId, error: m });
    });
  }, a.prototype._onRemap = function(r) {
    const f = this, g = r.detail || {};
    return d.remap(f.scope, g.oldKey, g.newId).catch((m) => {
      q(f.dom, "ln-api-queue:error", { operation: "remap", error: m });
    });
  }, a.prototype._onResolveCreate = function(r) {
    const f = this, g = r.detail || {};
    return d.resolveCreate(f.scope, g.entryId, g.oldKey, g.newId).then(() => f._emitPendingCount()).then(() => f._drain()).catch((m) => {
      q(f.dom, "ln-api-queue:error", {
        operation: "resolve-create",
        entryId: g.entryId,
        error: m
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
  }, K(t, e, a, "ln-api-queue", {
    attributes: o
  });
})();
function ur(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Kt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function ms(t, e, i) {
  const s = ur(t);
  return s === null || s < 0 ? 0 : Math.min(s, Math.min(e, i) / 2);
}
function gs(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((i) => !Number.isFinite(i)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function _s(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), i = e[0].trim();
  return i ? {
    field: i,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function bs(t, e) {
  e = e || {};
  const i = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, s = e.xField || "label", u = e.yField || "value", l = e.includeZero !== !1, o = ms(e.padding, i.width, i.height), d = Array.isArray(t) ? t : [], a = [];
  for (let k = 0; k < d.length; k++) {
    const x = d[k] || {}, w = ur(x[u]);
    w !== null && a.push({
      record: x,
      sourceIndex: k,
      label: x[s] == null ? String(k + 1) : String(x[s]),
      value: w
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
  for (let k = 1; k < a.length; k++)
    a[k].value < r && (r = a[k].value), a[k].value > f && (f = a[k].value);
  let g = r, m = f;
  l && (g = Math.min(0, g), m = Math.max(0, m)), g === m && (m === 0 ? m = 1 : m > 0 ? g = 0 : m = 0);
  const h = Math.max(1, i.width - o * 2), c = Math.max(1, i.height - o * 2), _ = m - g, n = i.y + i.height - o - (0 - g) / _ * c, p = [];
  for (let k = 0; k < a.length; k++) {
    const x = a[k], w = a.length === 1 ? 0.5 : k / (a.length - 1), A = i.x + o + w * h, E = i.y + i.height - o - (x.value - g) / _ * c;
    p.push({
      record: x.record,
      sourceIndex: x.sourceIndex,
      label: x.label,
      value: x.value,
      x: A,
      y: E,
      pointString: Kt(A) + "," + Kt(E)
    });
  }
  const b = p.map((k) => k.pointString).join(" ");
  let S = "";
  if (p.length > 0) {
    const k = p[0], x = p[p.length - 1], w = Kt(k.x) + "," + Kt(n), A = Kt(x.x) + "," + Kt(n);
    S = w + " " + b + " " + A;
  }
  return {
    points: p,
    linePoints: b,
    areaPoints: S,
    count: p.length,
    min: r,
    max: f,
    domainMin: g,
    domainMax: m,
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
    "data-ln-chart": { prop: "name", type: "string", read: G, fallback: "", effect: u, description: "Chart instance name or identifier" },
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
    return this._onSetData = function(g) {
      const m = g.detail || {};
      f._data = Array.isArray(m.data) ? m.data : [], f.isLoaded = !0, f._setLoading(!1), f._render();
    }, this._onSetLoading = function(g) {
      f._setLoading(!!(g.detail && g.detail.loading));
    }, this._onRefresh = function() {
      f.requestData();
    }, r.addEventListener("ln-chart:set-data", this._onSetData), r.addEventListener("ln-chart:set-loading", this._onSetLoading), r.addEventListener("ln-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  a.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ln-chart-padding"), f = r === null ? NaN : Number(r), g = (this.dom.getAttribute("data-ln-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ln-chart-x") || "label",
      yField: this.dom.getAttribute("data-ln-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ln-chart-zero") !== "false",
      padding: Number.isFinite(f) && f >= 0 ? f : 16,
      type: g === "area" || g === "polygon" ? "area" : "line",
      viewBox: this.plot && gs(this.plot.getAttribute("viewBox")) || i
    };
  }, a.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ln-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, a.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const f = this.name + "-label", g = '[data-ln-template="' + f + '"]';
    if (!this.dom.querySelector(g) && !document.querySelector(g)) return;
    const m = rt(this.dom, f, "ln-chart");
    if (!m) return;
    const h = X(this.dom);
    for (const c of r.points) {
      const _ = m.cloneNode(!0);
      hn(_, {
        label: c.label,
        value: it(c.value, h)
      }), this.labels.appendChild(_);
    }
  }, a.prototype._render = function() {
    const r = this._readOptions(), f = bs(this._data, r);
    this.model = f, this.line && (this.line.setAttribute("points", f.linePoints), this.line.toggleAttribute("hidden", f.count === 0)), this.area && (this.area.setAttribute("points", f.areaPoints), this.area.toggleAttribute("hidden", f.count === 0 || r.type !== "area"));
    const g = f.count === 0;
    this.dom.classList.toggle("ln-chart--empty", g), this.empty && this.empty.toggleAttribute("hidden", !g);
    const m = X(this.dom);
    d(this.minimum, it(f.min, m)), d(this.maximum, it(f.max, m)), d(this.count, it(f.count, m)), this._renderLabels(f), q(this.dom, "ln-chart:rendered", {
      chart: this.name,
      count: f.count,
      min: f.min,
      max: f.max
    });
  }, a.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ln-chart-source") || this.name, q(this.dom, "ln-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: _s(this.dom.getAttribute("data-ln-chart-sort")),
      filters: {},
      search: ""
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-chart:set-data", this._onSetData), this.dom.removeEventListener("ln-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ln-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, K(t, e, a, "ln-chart", {
    attributes: l
  });
})();
(function() {
  const t = "data-ln-options", e = "lnOptions";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-options": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ln-options-value": { prop: "_valueField", type: "string", read: G, fallback: "id", description: "Field name used for option value attribute" },
    "data-ln-options-label": { prop: "_labelField", type: "string", read: G, fallback: "name", description: "Field name used for option visible label text" }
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
    for (let m = f.length - 1; m >= 0; m--)
      f[m].value !== "" && o.removeChild(f[m]);
    for (let m = 0; m < l.length; m++) {
      const h = l[m], c = document.createElement("option");
      c.value = String(h[d]), c.textContent = h[a] != null ? h[a] : "", o.appendChild(c);
    }
    const g = o.options;
    for (let m = 0; m < g.length; m++)
      if (g[m].value === String(r)) {
        o.value = String(r);
        break;
      }
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-options:set-data", this._onSetData), delete this.dom[e]);
  }, K(t, e, u, "ln-options", {
    attributes: i
  });
})();
function ys(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const i = t.slice(0, e).trim(), s = t.slice(e + 1).trim();
  if (!i) return null;
  const u = {};
  return u[i] = [s], u;
}
function vs(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ln-stat", e = "lnStat";
  if (window[e] !== void 0) return;
  const i = {
    "data-ln-stat": { prop: "_storeName", type: "string", read: G, fallback: "", description: "Store or entity name to count" },
    "data-ln-stat-filter": { prop: "_filterRaw", type: "string", read: G, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, s = Q(i);
  function u(l) {
    return this.dom = l, $(this, l, s), this._onSetCount = function(o) {
      l.textContent = vs(o.detail && o.detail.count), l.classList.remove("is-loading");
    }, l.addEventListener("ln-stat:set-count", this._onSetCount), q(l, "ln-stat:request-count", {
      stat: this._storeName,
      filters: ys(this._filterRaw)
    }), this;
  }
  u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ln-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, K(t, e, u, "ln-stat", {
    attributes: i
  });
})();
(function() {
  const t = "ln-icon-sprite", e = "#ln-icon-", i = "#ln-icon-custom-", s = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set();
  let l = null;
  const o = (window.LN_ICON_CDN || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), d = (window.LN_ICON_CUSTOM_CDN || "").replace(/\/$/, ""), a = "lni:", r = "lni:v", f = "1";
  function g() {
    try {
      if (localStorage.getItem(r) !== f) {
        for (let b = localStorage.length - 1; b >= 0; b--) {
          const S = localStorage.key(b);
          S && S.indexOf(a) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, f);
      }
    } catch {
    }
  }
  g();
  function m() {
    return l || (l = document.getElementById(t), l || (l = document.createElementNS("http://www.w3.org/2000/svg", "svg"), l.id = t, l.setAttribute("hidden", ""), l.setAttribute("aria-hidden", "true"), l.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(l, document.body.firstChild))), l;
  }
  function h(b) {
    return b.indexOf(i) === 0 ? d + "/" + b.slice(i.length) + ".svg" : o + "/" + b.slice(e.length) + ".svg";
  }
  function c(b, S) {
    const k = S.match(/viewBox="([^"]+)"/), x = k ? k[1] : "0 0 24 24", w = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), A = w ? w[1].trim() : "", E = S.match(/<svg([^>]*)>/i), v = E ? E[1] : "", y = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    y.id = b, y.setAttribute("viewBox", x), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(C) {
      const T = v.match(new RegExp(C + '="([^"]*)"'));
      T && y.setAttribute(C, T[1]);
    }), y.innerHTML = A, m().querySelector("defs").appendChild(y);
  }
  function _(b) {
    if (s.has(b) || u.has(b)) return;
    if (b.indexOf(i) === 0 && !d) {
      console.warn("[ln-icon] Custom icon requested but no CUSTOM_CDN configured:", b);
      return;
    }
    const S = b.slice(1);
    try {
      const x = localStorage.getItem(a + S);
      if (x) {
        c(S, x), s.add(b);
        return;
      }
    } catch {
    }
    u.add(b);
    const k = h(b);
    fetch(k).then(function(x) {
      if (!x.ok) throw new Error(x.status);
      return x.text();
    }).then(function(x) {
      c(S, x), s.add(b), u.delete(b);
      try {
        localStorage.setItem(a + S, x);
      } catch {
      }
    }).catch(function(x) {
      console.error("[ln-icon] Fetch failed for:", S, x), u.delete(b);
    });
  }
  function n(b) {
    const S = 'use[href^="' + e + '"], use[href^="' + i + '"]', k = b.querySelectorAll ? b.querySelectorAll(S) : [];
    if (b.matches && b.matches(S)) {
      const x = b.getAttribute("href");
      x && _(x);
    }
    Array.prototype.forEach.call(k, function(x) {
      const w = x.getAttribute("href");
      w && _(w);
    });
  }
  function p() {
    n(document), vt(function() {
      yn({
        query: 'use[href^="#ln-icon-"]',
        onInit: function(b) {
          n(b);
        }
      }), le(["href"], function(b) {
        if ((b.tagName ? b.tagName.toLowerCase() : "") === "use") {
          const k = b.getAttribute("href");
          k && (k.indexOf(e) === 0 || k.indexOf(i) === 0) && _(k);
        }
      });
    }, "ln-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", p) : p();
})();
const Tn = /* @__PURE__ */ new Set([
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
function ws(t, e) {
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
function As(t, e = Tn) {
  if (e.has(t)) return null;
  let i = null, s = 1 / 0;
  const u = Math.max(3, Math.floor(t.length * 0.4));
  for (const l of e) {
    if (Math.abs(t.length - l.length) > 3 || Math.abs(t.length - l.length) >= s) continue;
    const o = ws(t, l);
    o < s && (s = o, i = l);
  }
  return s <= u ? i : null;
}
function fr(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Es(t = document) {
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
          e.getElementById(r) || e.querySelector("#" + fr(r)) || s.push({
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
function Ss(t = document) {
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
          const g = fr(f), m = e.querySelector(`[data-ln-data-store="${g}"], [data-ln-store="${g}"]`), h = typeof window < "u" && window.lnDataStore && typeof window.lnDataStore.getStore == "function" && window.lnDataStore.getStore(f);
          !m && !h && s.push({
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
function Ts(t = document) {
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
function Cs(t = typeof document < "u" ? document : null, e = Tn) {
  const i = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!i) return [];
  const s = [], u = [i, ...i.querySelectorAll("*")];
  for (let l = 0; l < u.length; l++) {
    const o = u[l];
    if (o.attributes)
      for (let d = 0; d < o.attributes.length; d++) {
        const a = o.attributes[d];
        if (!a.name.startsWith("data-ln-") || e.has(a.name)) continue;
        const r = As(a.name, e);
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
function on(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const i = e.validAttributes || Tn, s = Es(t), u = Ss(t), l = Ts(t), o = Cs(t, i), d = [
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
let Ke = null;
function _e(t = typeof document < "u" ? document : null, e = 50, i = null) {
  if (!t || !an()) return;
  clearTimeout(Ke);
  const s = () => {
    Ke = setTimeout(() => {
      Ke = null;
      const u = on(t);
      i && i(u);
    }, e);
  };
  if (vi() > 0) return pt(s);
  s();
}
function ks(t, e, i, s) {
  t === "event" ? (console.groupCollapsed("[ln-debug] event", e), console.log("target", i), console.log("detail", s), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ln-debug] attr", e), console.log("target", i), console.log("old → new", s.oldValue, "→", s.newValue), console.groupEnd());
}
let Mt = [];
function Ls() {
  Mt = Array.from(document.body.querySelectorAll("[data-ln-debug]")), document.body.hasAttribute("data-ln-debug") && Mt.push(document.body);
}
function hr(t) {
  if (t === window || t === document)
    return Mt.indexOf(document.body) !== -1;
  for (let e = 0; e < Mt.length; e++)
    if (Mt[e].contains(t)) return !0;
  return !1;
}
function xs(t, e, i, s) {
  hr(i) && ks(t, e, i, s);
}
function sn() {
  Ls(), _r(Mt.length > 0 ? xs : null, Mt.length > 0 ? hr : null);
}
function ii() {
  sn();
}
function qs() {
  typeof window > "u" || (window.lnCore = window.lnCore || {}, !window.lnCore._debugGateBound && (window.lnCore._debugGateBound = !0, vt(function() {
    sn(), le(["data-ln-debug"], sn);
  }, "ln-debug")));
}
(function() {
  const t = "data-ln-debug", e = "lnDebug";
  if (typeof window < "u" && window[e] !== void 0) return;
  const i = {
    "data-ln-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  qs();
  function s(l) {
    return this.dom = l, _e(l), ii(), this;
  }
  s.prototype.verify = function(l, o) {
    return on(l || (this.dom ? this.dom.ownerDocument || this.dom : document), o);
  }, s.prototype.destroy = function() {
    delete this.dom[e], ii();
  };
  const u = K(t, e, s, "ln-debug", {
    attributes: i,
    onInit: (l) => _e(l),
    onSubtreeChange: (l) => _e(l)
  });
  u.verify = function(l, o) {
    return on(l || document, o);
  }, u.schedule = function(l, o, d) {
    return _e(l || document, o, d);
  };
})();
